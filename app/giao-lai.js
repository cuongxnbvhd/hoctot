// BỐ MẸ GIAO CON LÀM LẠI mấy câu chưa vững: việc ấy đứng đầu trên iPad của con, làm xong mới vào bài khác được.
//   kho().giao: { luc, ma: [mã câu], kq: { mã câu: có đúng ngay không }, xong: lúc làm hết, tep: lần giao gần nhất đã nhận từ kho gia đình }
//   Bấm ngay trên iPad thì ghi thẳng vào máy. Bấm từ điện thoại thì gửi tệp "giao-<mã máy của con>", để chung chỗ với nhận xét bài viết; iPad hỏi cùng lúc hỏi nhận xét.
import { dangXem, gomLuu, kho, luu, ngayISO } from './kho.js';
import { docNhieu, ghiTep, mayNay, taiKhoan } from './dong-bo.js';

export const GIAO_TOI_DA = 8;      // vừa một lượt ôn
const DAU = 'giao-';
let may = '', cho = {};            // máy bố mẹ: đang xem máy nào của con; lần giao mới nhất nằm trong kho, theo mã máy
export const xemMay = (id) => { may = id; };

// Mấy câu con còn phải làm lại
export const conGiao = (g = kho().giao) => (g ? g.ma.filter((ma) => !(ma in g.kq)) : []);
// Lần giao gần nhất, cho bố mẹ xem. cho: đã gửi mà iPad của con chưa nhận
export function giaoNay() {
  const g = kho().giao, t = dangXem() && cho[may];
  return t && t.id !== (g || {}).tep ? { ...t, kq: {}, cho: true } : g;
}
// Câu sai nhiều hơn đúng thì đứng trước
export const yeuNhat = (ds) => { const hon = (ma) => kho().cau[ma].d - kho().cau[ma].s; return [...ds].sort((a, b) => hon(a) - hon(b)).slice(0, GIAO_TOI_DA); };

// Câu nào con vừa làm vững rồi thì thôi
const dat = ({ luc, ma }, tep) => gomLuu(() => { kho().giao = { luc, ma: ma.filter((x) => kho().cau[x] && !kho().cau[x].h), kq: {}, tep }; });
// Giao mấy câu này, cộng với phần con chưa làm của lần trước. Danh sách trống: bỏ hết, không giao nữa
export async function giao(ds) {
  const g = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), luc: new Date().toISOString(), ma: ds.length ? [...new Set([...conGiao(giaoNay()), ...ds])].slice(0, GIAO_TOI_DA) : [] };
  if (dangXem()) { const m = may; await ghiTep('cham', DAU + m, JSON.stringify(g)); cho[m] = g; } else if (!dat(g, (kho().giao || {}).tep)) throw new Error('Máy hết chỗ.');
}

// iPad của con: có lần giao mới thì nhận về
export async function nhanGiao() {
  const t = taiKhoan(), k = DAU + mayNay();
  if (!t || t.vai !== 'hoc' || t.cho) return;
  const s = (await docNhieu('cham', [k]).catch(() => ({})))[k], g = s && JSON.parse(s);
  if (g && g.id !== (kho().giao || {}).tep && dat(g, g.id)) dispatchEvent(new Event('nhan-xet'));
}
// Máy bố mẹ: xem lần giao mới nhất của từng máy, để bố giao thì mẹ cũng thấy. Trả true nếu có gì mới
export async function layGiao(ids) {
  const ra = await docNhieu('cham', ids.map((id) => DAU + id)).catch(() => null), cu = JSON.stringify(cho);
  if (ra) cho = Object.fromEntries(Object.entries(ra).map(([k, s]) => [k.slice(DAU.length), JSON.parse(s)]));
  return JSON.stringify(cho) !== cu;
}

const chot = (g) => { if (!conGiao().length) g.xong = new Date().toISOString(); };
// Con vừa làm một câu được giao. Gọi trước ghiCau: câu ấy coi như tới hẹn hôm nay, nên đúng ngay là hết "chưa vững"
export function ghiGiao(ma, ngay) {
  const g = kho().giao, c = kho().cau[ma];
  if (!g || !g.ma.includes(ma) || !c) return;
  if (c.den > ngayISO()) c.den = ngayISO();
  g.kq[ma] = ngay; chot(g);
}
// Câu không còn trong app thì bỏ ra, không thì con bị giữ lại mãi
export function boGiao(ma) { const g = kho().giao; g.ma = g.ma.filter((x) => x !== ma); chot(g); luu(); return null; }
