// SOÁT CÂU VỀ ĐƯỜNG TRÒN, phần riêng của kiem-tra.js. Trường "dt" ở câu hỏi, ở nhịp có "chon", ở từng ý của câu bốn ý:
//   "so 2pi*5"          giá trị phải ra; đề bảo làm tròn thì máy tự làm tròn. Đơn vị của ô điền bắt đầu bằng $pi$ là đáp số tính theo π. Hai ô số: "so 3; 4"
//   "diem 3 5"          điểm cách tâm 3, bán kính 5: nằm trong, nằm trên hay nằm ngoài
//   "duong 3 5"         đường thẳng cách tâm 3, bán kính 5: cắt, tiếp xúc hay không giao
//   "hai-tron 5 3 8"    bán kính 5 và 3, hai tâm cách nhau 8: cắt, tiếp xúc ngoài, tiếp xúc trong, ngoài nhau, đựng, đồng tâm
//   "3^2 + 4^2 = 5^2"   chỉ ở câu bốn ý: ý ấy đúng khi đẳng thức, phép so sánh này đúng
//   câu ghép thì "dt" là danh sách, mỗi cặp một mục
// Số không được có dấu cách bên trong khi viết ở diem, duong, hai-tron.
import { bang, doc, dungKhong, gan, lamTronSo, nhan, raChuoi, soSanh, tinh } from '../app/cong-thuc.js';
import { dai, doCung, lech, tru } from '../app/hinh-phang.js';
import { noiDung } from '../app/tao-cau.js';
import { lamTron } from './kiem-tra-can.mjs';
import { soatNoiTiep } from './kiem-tra-noi-tiep.mjs';

// Tên các vị trí, và số điểm chung của mỗi vị trí
const CHUNG = { cat: 2, tiep: 1, ngoai_tiep: 1, trong_tiep: 1, khong: 0, ngoai: 0, dung: 0, dong_tam: 0 };
const LOI = {
  diem: [['trong', /trong/i], ['tren', /trên|thuộc/i], ['ngoai', /ngoài/i]],
  duong: [['khong', /không (?:có điểm chung|giao|cắt|gặp)/i], ['tiep', /tiếp xúc|tiếp tuyến/i], ['cat', /cắt/i]],
  'hai-tron': [['ngoai_tiep', /tiếp xúc ngoài/i], ['trong_tiep', /tiếp xúc trong/i], ['dong_tam', /đồng tâm/i], ['dung', /đựng/i], ['ngoai', /ngoài nhau/i], ['cat', /cắt/i]],
};
function viTri(kieu, ds) {
  if (ds.length !== (kieu === 'hai-tron' ? 3 : 2)) throw new Error(`"dt" kiểu ${kieu} thiếu số`);
  if (ds.some((x, i) => soSanh(x, tinh('0')) < 0 || (!soSanh(x, tinh('0')) && i === 1))) throw new Error('"dt" có số không dương');
  if (kieu !== 'hai-tron') { const h = soSanh(ds[0], ds[1]); return (kieu === 'diem' ? ['trong', 'tren', 'ngoai'] : ['cat', 'tiep', 'khong'])[h + 1]; }
  const [a, b, d] = ds, [R, r] = soSanh(a, b) < 0 ? [b, a] : [a, b], tong = tinh('a + b', { a: R, b: r }), hieu = tinh('a - b', { a: R, b: r }), t = soSanh(d, tong), h = soSanh(d, hieu);
  if (!gan(d)) { if (!soSanh(R, r)) throw new Error('hai đường tròn trùng nhau'); return 'dong_tam'; }
  return t > 0 ? 'ngoai' : t === 0 ? 'ngoai_tiep' : h > 0 ? 'cat' : h === 0 ? 'trong_tiep' : 'dung';
}
const SO_CHU = { không: 0, một: 1, hai: 2 };
// Lời s có đúng với vị trí ấy không. null là lời ấy không nói về vị trí
function hopViTri(kieu, vt, s) {
  const m = /(không|một|hai|\d)(?: có)? điểm chung/i.exec(s); if (m && kieu !== 'diem') return (SO_CHU[m[1].toLowerCase()] ?? +m[1]) === CHUNG[vt];
  const k = LOI[kieu].find(([, r]) => r.test(s)); return k ? k[0] === vt : null;
}
// Số viết trong một lựa chọn: "$10pi$ cm", "$~R = 5$ cm", "8 cm"
function soTrong(s) {
  const m = /\$([^$]+)\$/.exec(s); let t = m ? m[1] : (/-?\d+(?:,\d+)?/.exec(s) || [])[0]; if (!t) return null;
  t = t.replace(/^\s*~/, ''); if (/=/.test(t)) t = t.slice(t.lastIndexOf('=') + 1);
  try { return tinh(t); } catch (e) { return null; }
}
// Đọc "dt" thành hàm nhận một lời: đúng, sai, hay không xét được (null)
function hieu(dt, de) {
  const m = /^(diem|duong|hai-tron) (.+)$/.exec(dt);
  if (m) { const vt = viTri(m[1], m[2].trim().split(/\s+/).map((x) => tinh(x))); return (s) => hopViTri(m[1], vt, s); }
  const n = /^so (.+)$/.exec(dt); if (!n) throw new Error(`"dt" viết lạ: ${dt}`);
  const le = lamTron(de), ds = n[1].split(';').map((x) => { const g = tinh(x); return le === null ? g : lamTronSo(g, le); });
  const f = (s) => { const g = soTrong(s); return g === null ? null : bang(g, ds[0]); }; f.ds = ds; return f;
}

// Trả về null nếu câu không có "dt", true nếu máy đã soát được đáp án, false nếu mới soát được một phần
export function soatDuongTron(c, loi) {
  if (c.nt) return soatNoiTiep(c, loi);      // góc nội tiếp, tứ giác nội tiếp, đa giác đều
  if (c.dang === 'dung-sai') { if (!c.cac_y.some((y) => y.dt)) return null; let het = true; c.cac_y.forEach((y, i) => { if (!y.dt) { het = false; return; } const v = /^(diem|duong|hai-tron|so) /.test(y.dt) ? hieu(y.dt, y.c)(y.c) : dungKhong(y.dt, {}); if (v === null) loi(`ý ${'abcd'[i]}: máy không hiểu lời của ý này theo "dt"`); else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`); }); return het; }
  if (!c.dt) return null;
  if (c.dang === 'ghep') {
    if (!Array.isArray(c.dt) || c.dt.length !== c.cap.length) { loi('câu ghép thì "dt" phải có mỗi cặp một mục'); return false; }
    let het = true; const f = c.dt.map((d) => hieu(d, c.de));
    f.forEach((g, i) => c.cap.forEach(([, b], j) => { const v = g(b); if (v === null) het = false; else if (v !== (i === j)) loi(`${c.cap[i][0]} và ${b} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`); })); return het;
  }
  const f = hieu(c.dt, c.de);
  if (c.dang === 'chon') { let het = true; [c.dung, ...c.nhieu.map(noiDung)].forEach((s, i) => { const v = f(s); if (v === null) het = false; else if (v !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'} theo ${c.dt}`); }); return het; }
  if (c.dang === 'dien') {
    if (!f.ds) { loi('câu điền số thì "dt" phải viết kiểu "so ..."'); return false; }
    const dap = c.kieu === 'cap' ? c.dap.split(';').map((x) => tinh(x)) : [tinh(c.dap)], pi = /^(\$pi\$|π)/.test((c.don_vi || '').trim());
    if (dap.length !== f.ds.length) loi(`đáp số có ${dap.length} số mà "dt" có ${f.ds.length} số`);
    dap.forEach((x, i) => { const g = pi ? nhan(x, tinh('pi')) : x; if (f.ds[i] && !bang(g, f.ds[i])) loi(`đáp số ${raChuoi(g)} khác ${raChuoi(f.ds[i])} tính từ ${c.dt}`); }); return true;
  }
  return false;
}
export function soatNhipTron(n, loi) { const f = hieu(n.dt, n.bang || ''); let het = true; n.chon.forEach((s, k) => { const v = f(s); if (v === null) het = false; else if (v !== (k === n.dung)) loi(`lựa chọn "${s}" ${v ? 'cũng đúng' : 'KHÔNG đúng'} theo ${n.dt}`); }); return het; }
// Số đo cung ghi trên hình, đường ghi là tiếp xúc. Trả về số đo thật của cung ghi dấu hỏi
export function soatHinhTron(h, P, loi) {
  let hoi;
  Object.entries(h.do_cung || {}).forEach(([s, t]) => { const q = doCung(P, s), m = /^(\d+(?:,\d+)?)°$/.exec(t); if (m && Math.abs(q - Number(m[1].replace(',', '.'))) > 0.6) loi(`cung ${s} ghi ${t} mà trên hình là ${q.toFixed(1)}°`); if (/^[?x]°?$/.test(t)) hoi = q; });
  (h.tiep || '').split(/\s+/).filter(Boolean).forEach((s) => { const m = /^(\w)(\w)\((\w)(\w)\)$/.exec(s); if (!m) return loi(`"tiep" viết kiểu "AB(OC)": ${s}`); const [A, B, O, C] = m.slice(1).map((x) => P[x]), v = tru(B, A), xa = lech(v, tru(O, A)) / dai(v), r = dai(tru(C, O)); if (Math.abs(xa / r - 1) > 0.004) loi(`trên hình ${m[1]}${m[2]} không tiếp xúc với đường tròn tâm ${m[3]}`); });
  return hoi;
}
