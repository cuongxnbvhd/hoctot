// BÀI VIẾT TAY: danh sách bài em đã nộp, ảnh trang vở, nhận xét của bố mẹ, gửi ảnh đi và lấy nhận xét về.
//   kho().viet.bai: [{ id, y: "cd1/a", luc, de, phe, li, anh: số trang, gui: đã gửi đủ ảnh, nx: nhận xét, xem: "sau" | "xong" }]
//   nx.lai: bố mẹ bảo viết lại cả bài. Bài viết lại là một bài mới, có lai: mã bài cũ
//   kho().viet.do:  bài đang viết dở (xem man-hinh/viet-vo.js);  viet.gac: { mã ý: bài dở để lại lúc em sang viết bài khác }
//   Bài dài có điểm thì nx.dat là true, 0.5 (một nửa) hoặc false theo từng mục
// Ảnh nặng nên để riêng trong IndexedDB, không nằm chung với tiến độ.
import { dangXem, kho, luu, homNay, ngayISO } from './kho.js';
import { docTep, docNhieu, ghiTep, taiKhoan } from './dong-bo.js';

export const MET_VIET = { nop: 20, sua: 10 };
const KHOA_CHAM = 'hoctot.cham';
let cham = {};             // máy bố mẹ: nhận xét đã gửi mà máy của con chưa kịp nhận
try { cham = JSON.parse(localStorage.getItem(KHOA_CHAM) || '{}'); } catch (e) { /* lấy lại từ kho */ }

/* Ảnh */
const mo = () => new Promise((ok, loi) => { const r = indexedDB.open('hoctot', 1); r.onupgradeneeded = () => r.result.createObjectStore('anh'); r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error); });
async function trongKhoAnh(kieu, lam) {
  const db = await mo();
  try { return await new Promise((ok, loi) => { const t = db.transaction('anh', kieu), r = lam(t.objectStore('anh')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => loi(t.error); }); } finally { db.close(); }
}
export const cat = (id, anh) => trongKhoAnh('readwrite', (k) => k.put(anh, id));
export const xoaAnh = (id) => trongKhoAnh('readwrite', (k) => (id ? k.delete(id) : k.clear())).catch(() => {});
export const maTrongMay = () => trongKhoAnh('readonly', (k) => k.getAllKeys());
export const anhTrongMay = (id) => trongKhoAnh('readonly', (k) => k.get(id)).catch(() => null);

// Thu ảnh lại cho vừa một tệp của kho gia đình (dưới 1 MB) mà chữ vẫn đọc được
const TOI_DA = 700000;
export async function thuAnh(file) {
  const u = URL.createObjectURL(file);
  try {
    const a = await new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => loi(new Error('Ảnh này không mở được.')); i.src = u; });
    for (const [canh, net] of [[1600, 0.72], [1600, 0.55], [1280, 0.55], [1000, 0.45]]) {
      const k = Math.min(1, canh / Math.max(a.naturalWidth, a.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(a.naturalWidth * k); c.height = Math.round(a.naturalHeight * k);
      c.getContext('2d').drawImage(a, 0, 0, c.width, c.height);
      const s = c.toDataURL('image/jpeg', net);
      if (s.length <= TOI_DA) return s;
    }
    throw new Error('Ảnh này nặng quá.');
  } finally { URL.revokeObjectURL(u); }
}

/* Bài và nhận xét */
// Trang đầu mang mã của bài, các trang sau thêm số. Bài nộp từ bản cũ ghi anh: true, tức là một trang
export const soTrang = (b) => Number(b.anh || 0);
const maTrang = (b, i) => (i ? `${b.id}-${i}` : b.id);
export const khoaDo = (d) => (d && (d.anh === true ? ['do'] : d.anh)) || [];      // ảnh của bài đang viết dở
// Điểm của bài dài, null nếu bài không chấm điểm
export const diemBai = (viet, dat) => (viet.muc[0].diem ? viet.muc.reduce((x, m, i) => x + m.diem * Number(dat[i] || 0), 0) : null);
export const tongDiem = (viet) => viet.muc.reduce((x, m) => x + (m.diem || 0), 0);      // bài văn 4 điểm, bài Toán tuỳ bài
export const nhanXet = (b) => b.nx || cham[b.id] || null;
export const baiCua = (y) => kho().viet.bai.filter((b) => b.y === y).reverse();
export const baiCho = () => kho().viet.bai.filter((b) => !nhanXet(b));

// Nộp bài: cất ảnh xong mới tính là đã nộp. Bố mẹ làm thử thì không cất, không gửi
// rieng: phần tự luận của bài kiểm tra, không đụng bài đang viết dở; việc trong ấy được ghi vào kho cùng một lúc với bài nộp
export async function nop(b, anh, rieng) {
  b.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); b.luc = new Date().toISOString(); b.anh = anh.length;
  if (!dangXem()) { try { for (const [i, a] of anh.entries()) await cat(maTrang(b, i), a); } catch (e) { anh.forEach((a, i) => xoaAnh(maTrang(b, i))); throw e; } if (!rieng) khoaDo(kho().viet.do).forEach(xoaAnh); }
  kho().viet.bai.push(b);
  if (rieng) rieng(); else { kho().viet.do = null; if (kho().viet.gac) delete kho().viet.gac[b.y]; }
  const cu = b.lai && kho().viet.bai.find((x) => x.id === b.lai), met = cu ? MET_VIET.sua : MET_VIET.nop;      // viết lại thì tính như sửa bài
  if (cu) cu.xem = 'xong';
  kho().met += met; homNay().met += met; luu();
  guiBai();
}

let dangGui = false;
// Máy của con: gửi những ảnh còn nợ
export async function guiBai() {
  if (dangGui || !taiKhoan() || taiKhoan().vai !== 'hoc' || taiKhoan().cho) return;
  dangGui = true;
  try {
    for (const b of kho().viet.bai) if (b.anh && !b.gui && !b.nx) {
      for (let i = b.daGui || 0; i < soTrang(b); i++) { const a = await anhTrongMay(maTrang(b, i)); if (a) await ghiTep('bai', maTrang(b, i), a); b.daGui = i + 1; luu(); }
      b.gui = true; delete b.daGui; luu();
    }
  } catch (e) { /* mất mạng thì lần sau gửi tiếp */ } finally { dangGui = false; }
}
// Lấy nhận xét về: máy của con cất hẳn vào bài, máy bố mẹ giữ tạm để biết bài nào đã xem rồi
export async function layNhanXet() {
  const cho = kho().viet.bai.filter((b) => !b.nx && !(dangXem() && cham[b.id]));
  if (!cho.length || !taiKhoan() || taiKhoan().cho) return;
  let ds;
  try { ds = await docNhieu('cham', cho.map((b) => b.id)); } catch (e) { return; }
  let moi = 0;
  for (const [id, s] of Object.entries(ds)) { const nx = JSON.parse(s); moi++; if (dangXem()) cham[id] = nx; else nhan(cho.find((b) => b.id === id), nx); }
  if (moi && dangXem()) giuCham();
  if (moi) dispatchEvent(new Event('nhan-xet'));
}
const giuCham = () => localStorage.setItem(KHOA_CHAM, JSON.stringify(cham));
export function boCham() { cham = {}; localStorage.removeItem(KHOA_CHAM); }

const sach = (s) => String(s).replace(/[$*~{}|/\\<>]/g, ' ').replace(/\s+/g, ' ').trim();
// Chữ hay viết sai thành câu ôn, hôm sau app hỏi lại
function nhan(b, nx) {
  b.nx = nx; b.xem = '';
  (nx.sai || []).forEach(([x, y]) => { const ma = `chinh-ta/${sach(x)}|${sach(y)}`; if (sach(x) && sach(y) && sach(x) !== sach(y) && !kho().cau[ma]) kho().cau[ma] = { h: 0, den: ngayISO(1), d: 0, s: 0 }; });
  luu();
}
// Bố mẹ chấm xong: ở máy khác thì gửi lên kho, ngay trên máy của con thì cất luôn
export async function guiNhanXet(b, nx) {
  if (!dangXem()) return nhan(b, nx);
  await ghiTep('cham', b.id, JSON.stringify(nx));
  cham[b.id] = nx; giuCham();
}
export async function layAnh(b, i = 0) { return i < soTrang(b) ? (await anhTrongMay(maTrang(b, i))) || (taiKhoan() ? docTep('bai', maTrang(b, i)) : null) : null; }
// Bố mẹ bảo viết lại: mở bài mới, vẫn đề cũ, chọn lại ý từ đầu
export function vietLai(b) { b.xem = 'sau'; kho().viet.do = { y: b.y, buoc: 'chon', de: b.de, lai: b.id, soat: [], kq: { metDau: kho().met, dung: 0, cau: 0, sai: [] } }; luu(); }
export function suaXong(b) { b.xem = 'xong'; kho().met += MET_VIET.sua; homNay().met += MET_VIET.sua; luu(); }

// Lời nhận xét app soạn sẵn: khen một điều, dặn sửa một điều, thêm một câu về chữ viết.
//   dat: [true, false, ...] theo từng mục chấm, bài kiểm tra (có viet.bai) thì chỉ khen mục đạt hẳn;  chu: 0 đọc được hết, 1 phải đoán vài chữ, 2 phải đoán nhiều;  lai: bảo viết lại cả bài, chưa chấm mục nào cũng được
export function soanLoi(viet, dat, chu, lai) {
  const uu = viet.uu_tien || viet.muc.map((_, i) => i), tim = (...ds) => ds.map((x) => uu.find((i) => dat[i] === x)).find((i) => i !== undefined), k = viet.bai ? tim(true) : tim(true, 0.5), s = tim(false, 0.5);
  return [k === undefined ? (lai ? '' : `Con đã chịu khó ${viet.toan ? 'làm' : 'viết'}, thế là tốt rồi.`) : viet.muc[k].khen, s === undefined ? (lai ? '' : viet.toan ? 'Bài này làm trọn vẹn rồi, lần sau con cứ trình bày như thế nhé.' : 'Bài này đủ ý rồi, lần sau con viết như thế nhé.') : viet.muc[s].sua,
    chu === 2 ? (lai ? 'Chữ bài này khó đọc quá.' : 'Con chép lại hai dòng khó đọc nhất cho rõ.') : chu === 0 ? 'Chữ con dễ đọc.' : '', lai && viet.toan ? 'Con làm lại cả bài này vào vở nhé, đừng nhìn bài cũ, viết đủ từng bước.' : lai ? `Con viết lại cả bài này nhé, viết chậm thôi, đủ từng ${viet.khung ? 'câu' : 'phần'} trong khung.` : ''].filter(Boolean).join(' ');
}

export function khoiDongBaiViet() {
  const di = () => { if (document.hidden) return; guiBai(); if (!dangXem()) layNhanXet(); };       // máy bố mẹ hỏi cùng lúc lấy tiến độ, xem bo-me.js
  addEventListener('online', di); document.addEventListener('visibilitychange', di);
  setInterval(di, 120000); di();
}
