// BÀI VIẾT TAY: danh sách bài em đã nộp, ảnh trang vở, nhận xét của bố mẹ, gửi ảnh đi và lấy nhận xét về.
//   kho().viet.bai: [{ id, y: "cd1/a", luc, de, phe, li, anh: số trang, gui: đã gửi đủ ảnh, khoa: mã ảnh cất sẵn (bài kiểm tra), dem: số chữ em đếm được (Văn 9), nx: nhận xét, xem: "sau" | "xong" }]
//   nx.lai: bố mẹ bảo viết lại cả bài. Bài viết lại là một bài mới, có lai: mã bài cũ
//   kho().viet.do:  bài đang viết dở (xem man-hinh/viet-vo.js);  viet.gac: { mã ý: bài dở để lại lúc em sang viết bài khác }
//   Bài dài có điểm thì nx.dat là true, 0.5 (một nửa) hoặc false theo từng mục. Bài thơ em tự làm (viet.khong_cham) không có mục nào: nx.dat là [], chỉ có lời nhắn
// Ảnh nặng nên để riêng trong IndexedDB, không nằm chung với tiến độ.
import { dangXem, gomLuu, kho, luu, homNay, ngayISO } from './kho.js';
import { docTep, docNhieu, ghiTep, taiKhoan } from './dong-bo.js';
import { KHOA_CHAM_DO } from './cham-do.js';
import { nhanGiao } from './giao-lai.js';

export const HET_CHO = 'Máy hết chỗ.';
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
export const docAnh = (id) => trongKhoAnh('readonly', (k) => k.get(id));
export const anhTrongMay = (id) => docAnh(id).catch(() => null);
// Lượt cất ảnh chưa xong, hai màn chụp dùng chung. Em rời màn rồi vào lại thì màn mới đợi lượt ấy đã, khỏi rơi trang
export const luotCat = { nay: null };
// Một trang vừa chụp: thu nhỏ rồi cất ngay vào máy, vì iPad có thể tắt app lúc mở máy ảnh
export async function catTrang(k, tep) {
  const a = { k, s: await thuAnh(tep) };
  if (!dangXem()) await cat(a.k, a.s).catch(() => { throw new Error('Máy chưa cất được ảnh.'); });
  return a;
}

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
const maAnh = (b, i) => (b.khoa && b.khoa[i]) || maTrang(b, i);      // ảnh trang ấy cất trong máy dưới mã nào
export const khoaDo = (d) => (d && (d.anh === true ? ['do'] : d.anh)) || [];      // ảnh của bài đang viết dở
// Điểm của bài dài, null nếu bài không chấm điểm
export const diemBai = (viet, dat) => (viet.muc.length && viet.muc[0].diem ? viet.muc.reduce((x, m, i) => x + m.diem * Number(dat[i] || 0), 0) : null);
export const tongDiem = (viet) => viet.muc.reduce((x, m) => x + (m.diem || 0), 0);      // bài văn 4 điểm, bài Toán tuỳ bài
export const nhanXet = (b) => b.nx || cham[b.id] || null;
export const baiCua = (y) => kho().viet.bai.filter((b) => b.y === y).reverse();
export const baiCho = () => kho().viet.bai.filter((b) => !nhanXet(b));

// Nộp bài: cất ảnh xong mới tính là đã nộp, máy hết chỗ thì báo lỗi và mọi thứ còn như chưa nộp. Bố mẹ làm thử thì không cất, không gửi
// kt: phần tự luận của bài kiểm tra { id, ghi }. Trang vở đã cất từ lúc chụp nên anh là mã các trang ấy, không chép thêm bản nữa; không đụng bài đang viết dở; việc trong ghi được lưu cùng một lúc với bài nộp
export async function nop(b, anh, kt) {
  b.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); b.luc = new Date().toISOString(); b.anh = anh.length;
  const dang = kho().viet.do, nhap = kt || dangXem() ? [] : khoaDo(dang), boAnh = () => { if (!kt && !dangXem()) anh.forEach((a, i) => xoaAnh(maTrang(b, i))); };
  if (kt) b.khoa = anh; else if (!dangXem()) try { for (const [i, a] of anh.entries()) await cat(maTrang(b, i), a); } catch (e) { boAnh(); throw e; }
  const nay = kho().viet.do;      // chép ảnh mất một lúc, em có thể đã mở bài khác: bài ấy thì để yên
  const duoc = gomLuu(() => {
    kho().viet.bai.push(b);
    if (kt) kt.ghi(); else { if (nay === dang) kho().viet.do = null; if (kho().viet.gac) delete kho().viet.gac[b.y]; }
    const cu = b.lai && kho().viet.bai.find((x) => x.id === b.lai), met = cu ? MET_VIET.sua : MET_VIET.nop;      // viết lại thì tính như sửa bài
    if (cu) cu.xem = 'xong';
    kho().met += met; homNay().met += met;
  }, kt && kt.id);
  if (!duoc) { b.anh = 0; boAnh(); if (!kt) kho().viet.do = nay; throw new Error(HET_CHO); }
  nhap.forEach(xoaAnh);
  guiBai();
}

let dangGui = false;
// Máy của con: gửi những ảnh còn nợ. Bài nào có ảnh chưa đọc được thì để nợ, gửi bài kế đã
export async function guiBai() {
  if (dangGui || !taiKhoan() || taiKhoan().vai !== 'hoc' || taiKhoan().cho) return;
  dangGui = true;
  try {
    bai: for (const b of kho().viet.bai) if (b.anh && !b.gui && !b.nx) {
      for (let i = b.daGui || 0; i < soTrang(b); i++) { const a = await docAnh(maAnh(b, i)).catch(() => false); if (a === false) continue bai; if (a) await ghiTep('bai', maTrang(b, i), a); b.daGui = i + 1; luu(); }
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
export function boCham() { cham = {}; localStorage.removeItem(KHOA_CHAM); localStorage.removeItem(KHOA_CHAM_DO); }

const sach = (s) => String(s).replace(/[$*~{}|/\\<>]/g, ' ').replace(/\s+/g, ' ').trim();
// Chữ hay viết sai thành câu ôn, hôm sau app hỏi lại
function nhan(b, nx) {
  b.nx = nx; b.xem = '';
  (nx.sai || []).forEach(([x, y]) => { const ma = `chinh-ta/${sach(x)}|${sach(y)}`; if (sach(x) && sach(y) && sach(x) !== sach(y) && !kho().cau[ma]) kho().cau[ma] = { h: 0, den: ngayISO(1), d: 0, s: 0 }; });
  luu();
}
// Bố mẹ chấm xong: ở máy khác thì gửi lên kho, ngay trên máy của con thì cất luôn
export async function guiNhanXet(b, nx) {
  if (!dangXem()) { if (!gomLuu(() => nhan(kho().viet.bai.find((x) => x.id === b.id), nx))) throw new Error(HET_CHO); return; }      // tìm lại theo mã: lưu hỏng thì gomLuu dựng lại kho, b không còn là bài trong kho nữa
  await ghiTep('cham', b.id, JSON.stringify(nx));
  cham[b.id] = nx; giuCham();
}
export async function layAnh(b, i = 0) { return i < soTrang(b) ? (await anhTrongMay(maAnh(b, i))) || (taiKhoan() ? docTep('bai', maTrang(b, i)) : null) : null; }
// Bố mẹ bảo viết lại: mở bài mới, vẫn đề cũ, chọn lại ý từ đầu
export function vietLai(b) { b.xem = 'sau'; kho().viet.do = { y: b.y, buoc: 'chon', de: b.de, lai: b.id, soat: [], kq: { metDau: kho().met, dung: 0, cau: 0, sai: [] } }; luu(); }
export function suaXong(b) { b.xem = 'xong'; kho().met += MET_VIET.sua; homNay().met += MET_VIET.sua; luu(); }

// Lời nhận xét app soạn sẵn: khen một điều, dặn sửa một điều, thêm một câu về chữ viết.
//   dat: [true, false, ...] theo từng mục chấm, bài kiểm tra (có viet.bai) thì chỉ khen mục đạt hẳn;  chu: 0 đọc được hết, 1 phải đoán vài chữ, 2 phải đoán nhiều;  lai: bảo viết lại cả bài, chưa chấm mục nào cũng được
export function soanLoi(viet, dat, chu, lai) {
  const uu = viet.uu_tien || viet.muc.map((_, i) => i), tim = (...ds) => ds.map((x) => uu.find((i) => dat[i] === x)).find((i) => i !== undefined), k = viet.bai ? tim(true) : tim(true, 0.5), s = tim(false, 0.5);
  return [k === undefined ? (lai ? '' : `Con đã chịu khó ${viet.toan ? 'làm' : 'viết'}, thế là tốt rồi.`) : viet.muc[k].khen, s === undefined ? (lai || (viet.bai && dat.includes(null)) ? '' : viet.toan ? `${viet.bai ? 'Cả phần tự luận con' : 'Bài này'} làm trọn vẹn rồi, lần sau con cứ trình bày như thế nhé.` : viet.bai ? 'Cả phần viết con làm đủ ý rồi, lần sau con cứ viết như thế nhé.' : 'Bài này đủ ý rồi, lần sau con viết như thế nhé.') : viet.muc[s].sua,
    chu === 2 ? (lai ? 'Chữ bài này khó đọc quá.' : 'Con chép lại hai dòng khó đọc nhất cho rõ.') : chu === 0 ? 'Chữ con dễ đọc.' : '', lai && viet.toan ? 'Con làm lại cả bài này vào vở nhé, đừng nhìn bài cũ, viết đủ từng bước.' : lai && viet.khong_cham ? 'Con làm lại bài thơ này nhé. Câu nào con thích nhất thì giữ, câu khác con thử tìm chữ hay hơn.' : lai ? `Con viết lại cả bài này nhé, viết chậm thôi, đủ từng ${viet.khung ? 'câu' : 'phần'} trong khung.` : ''].filter(Boolean).join(' ');
}

export function khoiDongBaiViet() {
  const di = () => { if (document.hidden) return; guiBai(); if (!dangXem()) { layNhanXet(); nhanGiao(); } };       // máy bố mẹ hỏi cùng lúc lấy tiến độ, xem bo-me.js
  addEventListener('online', di); document.addEventListener('visibilitychange', di);
  setInterval(di, 120000); di();
}
