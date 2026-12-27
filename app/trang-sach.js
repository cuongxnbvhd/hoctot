// TRANG SÁCH CỦA NHÀ MÌNH. Bài còn bản quyền thì kho công khai không có chữ, không có ảnh, chỉ ghi "đoạn này ở trang nào, chỗ nào".
//   Bố mẹ chọn file PDF của cuốn sách, app lấy đúng các trang cần, gửi lên kho gia đình: sach/<mã trang>, sach/muc là danh sách trang đã có.
//   iPad của con tự tải về, cất trong IndexedDB, đủ trang của chặng nào thì chặng ấy hiện ra trên bản đồ (kho().sach), từ đó học không cần mạng.
//   Mã trang: "v6t1-012" là Ngữ văn 6, tập một, trang 12. Mỗi chặng khai các trang cần dùng ở "sach" trong muc-luc.json.
import { dangXem, kho, luu } from './kho.js';
import { docNhieu, docTep, ghiTep, taiKhoan } from './dong-bo.js';
import { anhTrongMay, cat, maTrongMay, thuAnh } from './bai-viet.js';
import { changRieng } from './hoc-lieu.js';
import { tachAnh } from './doc-pdf.js';

// Số ảnh trong file (kể cả hai bìa), để không lấy nhầm trang của bản in khác
const SO_ANH = { v6t1: 138, v6t2: 122, v7t1: 142, v7t2: 138, v8t1: 134, v8t2: 142, v9t1: 154, v9t2: 150 };
export const tenCuon = (q) => `Ngữ văn ${q[1]}, tập ${q[3] === '1' ? 'một' : 'hai'}`;
export const trangCua = (c) => Object.entries(c.sach).flatMap(([q, ds]) => ds.map((t) => `${q}-${String(t).padStart(3, '0')}`));
export const trangCan = () => [...new Set(changRieng().flatMap(trangCua))];
const khoa = (id) => 'sach/' + id;

/* Hiện trang */
const daMo = {};
async function lay(id) {
  let s = await anhTrongMay(khoa(id));
  if (!s) { if (!taiKhoan()) throw new Error('Trang này chưa có trong máy.'); s = await docTep('sach', id); }
  return URL.createObjectURL(await (await fetch(s)).blob());
}
export const anhTrang = (id) => (daMo[id] = daMo[id] || lay(id).catch((e) => { delete daMo[id]; throw e; }));

/* Máy của con: tải các trang còn thiếu */
export const trangDaGui = async () => JSON.parse((await docNhieu('sach', ['muc'])).muc || '[]');
function ghiCo(co) {
  const moi = Object.fromEntries(changRieng().filter((c) => trangCua(c).every((id) => co.has(id))).map((c) => [c.id, 1])), cu = kho().sach;
  if (JSON.stringify(moi) === JSON.stringify(cu)) return;
  kho().sach = moi; luu();
  if (Object.keys(moi).some((id) => !cu[id])) dispatchEvent(new Event('them-bai'));
}
let dangTai = false;
export async function taiSach() {
  if (dangTai || dangXem() || (taiKhoan() && taiKhoan().vai !== 'hoc')) return;
  dangTai = true;
  try {
    const co = new Set((await maTrongMay()).filter((k) => String(k).startsWith('sach/')).map((k) => k.slice(5))), thieu = trangCan().filter((id) => !co.has(id));
    ghiCo(co);
    if (!thieu.length || !taiKhoan() || taiKhoan().cho) return;
    const tren = new Set(await trangDaGui());
    for (const id of thieu) if (tren.has(id)) { await cat(khoa(id), await docTep('sach', id)); co.add(id); ghiCo(co); }
  } catch (e) { /* mất mạng thì lần sau tải tiếp phần còn thiếu */ } finally { dangTai = false; }
}
export function khoiDongSach() {
  if (!trangCan().length) return;
  const di = () => { if (!document.hidden) taiSach(); };
  addEventListener('online', di); document.addEventListener('visibilitychange', di);
  setInterval(di, 120000); di();
}

/* Máy bố mẹ: lấy trang từ file PDF rồi gửi lên kho gia đình */
function cuonNao(ten) {
  const s = ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), m = /van\s*([6-9]).*?tap\s*(mot|hai|1|2)/.exec(s);
  return m ? `v${m[1]}t${/mot|1/.test(m[2]) ? 1 : 2}` : null;
}
const thanhChuoi = (b) => new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => loi(r.error); r.readAsDataURL(b); });
// bao(số trang đã gửi, tổng số trang phải gửi). Trả về tên cuốn sách
export async function napSach(file, bao) {
  const q = cuonNao(file.name);
  if (!q) throw new Error(`Tên file "${file.name}" không cho biết là lớp mấy, tập mấy. Đặt tên kiểu "Ngữ văn 6 - tập một".`);
  const can = trangCan().filter((id) => id.startsWith(q + '-'));
  if (!can.length) throw new Error(`${tenCuon(q)}: hiện chưa có bài nào cần cuốn này.`);
  const co = new Set(await trangDaGui()), thieu = can.filter((id) => !co.has(id));
  if (!thieu.length) return tenCuon(q);
  const anh = tachAnh(new Uint8Array(await file.arrayBuffer()));
  if (anh.length !== SO_ANH[q]) throw new Error(`File này không khớp với cuốn ${tenCuon(q)} mà app đang dùng.`);
  try {
    for (const [i, id] of thieu.entries()) {
      bao(i, thieu.length);
      const b = new Blob([anh[Number(id.slice(5))]], { type: 'image/jpeg' });
      let s = await thanhChuoi(b);
      if (s.length > 900000) s = await thuAnh(b);
      await ghiTep('sach', id, s); co.add(id);
    }
  } finally { await ghiTep('sach', 'muc', JSON.stringify([...co].sort())); }
  return tenCuon(q);
}
