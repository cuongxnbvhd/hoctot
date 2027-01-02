// Tiến độ học, lưu ngay trong máy. Bật "Bố mẹ xem từ xa" thì dong-bo.js gửi thêm một bản lên kho gia đình.
const KHOA = 'hoctot.v1';
const MOI = () => ({ phienBan: 1, ten: '', met: 0, cau: {}, y: {}, chang: {}, ngay: {}, thi: {}, kt: {}, viet: { bai: [], do: null }, giao: null, sach: {}, thuong: [], ma: '', tieng: true, tocDo: 1, saoLuu: '' });

let dl = MOI();
try { dl = { ...MOI(), ...JSON.parse(localStorage.getItem(KHOA) || '{}') }; } catch (e) { /* dữ liệu hỏng thì bắt đầu lại */ }

export const kho = () => dl;
let banGoc = null, nghe = null, dangGom = false;      // banGoc: bố mẹ đang xem bản của con, mọi thay đổi chỉ là xem thử, không ghi lại
export const khiLuu = (f) => { nghe = f; };
export const dangXem = () => banGoc !== null;
export function xemKho(moi, doiNgay = true) { kiemKho(moi); banGoc = JSON.stringify(moi); if (doiNgay) veBanGoc(); }
export function veBanGoc() { if (banGoc !== null) dl = { ...MOI(), ...JSON.parse(banGoc) }; }
export function luu() {
  if (banGoc !== null || dangGom) return true;
  let duoc = true;
  try { localStorage.setItem(KHOA, JSON.stringify(dl)); } catch (e) { duoc = false; }
  try { if (nghe) nghe(); } catch (e) { /* máy hết chỗ, lần sau báo gửi sau */ }
  return duoc;
}
// Nộp bài: ghi nhiều thứ trong một lần lưu. Lưu được hết thì trả true; máy hết chỗ thì trả mọi thứ về như trước khi nộp, nên nộp lại không cộng hai lần.
// kt: mã bài kiểm tra vừa nộp, hoặc true là bài thi cuối núi; lưu chắc rồi mới bỏ bài dở. Chật quá thì lấy chỗ của chính bài dở ấy, vẫn không vừa thì cất bài dở lại
export function gomLuu(lam, kt) {
  const cu = JSON.stringify(dl), cho = kt === true ? KHOA_THI : KHOA_KT, boDo = () => (kt === true ? boBaiDo() : boKtDo(kt));
  dangGom = true;
  try { lam(); } catch (e) { dl = JSON.parse(cu); throw e; } finally { dangGom = false; }
  let duoc = luu();
  if (!duoc && kt) { const s = localStorage.getItem(cho); boDo(); duoc = luu(); if (!duoc && s) try { localStorage.setItem(cho, s); } catch (e) { /* chỗ vừa nhả ra nên cất lại được */ } }
  if (!duoc) dl = JSON.parse(cu); else if (kt) boDo();
  return duoc;
}
function kiemKho(moi) { if (!moi || moi.phienBan !== 1 || typeof moi.cau !== 'object' || typeof moi.ngay !== 'object') throw new Error('Đây không phải bản lưu tiến độ của Học Tốt.'); }
export function thayKho(moi) {
  kiemKho(moi);
  dl = { ...MOI(), ...moi }; boBaiDo(); boKtDo(); luu();
}
export function xoaTienDo() { const { ma, thuong, tieng, tocDo } = dl; dl = { ...MOI(), ma, thuong, tieng, tocDo }; boBaiDo(); boKtDo(); luu(); }

// Bài thi đang làm dở: để riêng, không gửi đi. Tắt app giữa chừng thì lần sau vào làm tiếp đúng câu ấy. Bố mẹ xem thử thì không lưu
const KHOA_THI = 'hoctot.thi';
export function baiDo(mach) { if (banGoc !== null) return null; try { const b = JSON.parse(localStorage.getItem(KHOA_THI) || 'null'); return b && b.mach === mach ? b : null; } catch (e) { return null; } }
export function luuBaiDo(b) { if (banGoc === null) try { localStorage.setItem(KHOA_THI, JSON.stringify(b)); } catch (e) { /* hết chỗ thì thôi, bài vẫn làm tiếp được */ } }
export function boBaiDo() { if (banGoc === null) localStorage.removeItem(KHOA_THI); }

// Bài kiểm tra học kì đang làm dở, chỗ riêng nên không đụng bài thi cuối núi: { mã bài kiểm tra: bài dở }. Không ghi mã thì bỏ hết
const KHOA_KT = 'hoctot.kt';
const cacKtDo = () => { try { return JSON.parse(localStorage.getItem(KHOA_KT) || '{}') || {}; } catch (e) { return {}; } };
const ghiKtDo = (ds) => { try { if (Object.keys(ds).length) localStorage.setItem(KHOA_KT, JSON.stringify(ds)); else localStorage.removeItem(KHOA_KT); return true; } catch (e) { return false; } };      // hết chỗ thì trả false, bài vẫn làm tiếp được
export const ktDo = (id) => { const b = banGoc === null && cacKtDo()[id]; return b && b.het > 0 && b.phut > 0 && Array.isArray(b.hang) && Array.isArray(b.anh) && !(b.so && b.so === (dl.kt[id] || {}).so) ? b : null; };      // so: số của đề. Đề đã nộp mà app tắt trước lúc kịp bỏ bài dở thì coi như không còn dở
export const luuKtDo = (id, b) => banGoc !== null || ghiKtDo({ ...cacKtDo(), [id]: b });
export function boKtDo(id) { if (banGoc !== null) return; const ds = id ? cacKtDo() : {}; delete ds[id]; ghiKtDo(ds); }

const hai = (n) => String(n).padStart(2, '0');
export function ngayISO(lech = 0) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + lech); return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`; }
export function homNay() { return (dl.ngay[ngayISO()] = dl.ngay[ngayISO()] || { giay: 0, cau: 0, dung: 0, luot: 0, met: 0 }); }
