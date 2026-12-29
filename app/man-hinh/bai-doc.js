// BÀI ĐỌC của môn Văn: em đọc trọn bài trước, rồi trả lời với bài nằm ngay bên cạnh, cuộn riêng.
//   y.bai: { ten, tg: "Thạch Lam", nguon: "Gió lạnh đầu mùa", tho: true nếu là thơ, doan: ["đoạn 1", ...], chu: [["chữ khó", "nghĩa"]] }
//   Thơ thì mỗi dòng thơ là một mục của doan, mục "" là chỗ cách khổ, không đánh số.
//   Bài còn bản quyền thì mỗi mục của doan là một mảnh trang sách: { anh: [["v6t1-012", trái, trên, phải, dưới], ...] }, bốn số là phần trăm của trang.
//   Mảnh có "chu": true là phần chú thích cuối trang, không đánh số. Ảnh lấy ở đâu thì xem trang-sach.js. Thơ thì mỗi mục là một khổ.
//   Câu hỏi nào cần nhìn vào bài thì có "doc": số thứ tự (từ 1) các đoạn, các dòng chứa câu trả lời; [] là phải đọc cả bài.
import { h, chu, hinhMau } from '../dom.js';
import { anhTrang } from '../trang-sach.js';
import { moAnh } from './nhan-xet.js';

export const dongDuoi = (b) => [b.tg, b.nguon].filter(Boolean).join(', ');
// Cả bài thành một chuỗi, dùng cho phần viết vở có đề hỏi về chính bài đọc này (đề ghi "doc": true)
export const chuBai = (y, de) => (de.doc === true ? [...y.bai.doan, `(${[y.bai.ten, dongDuoi(y.bai)].filter(Boolean).join(', ')})`].join(y.bai.tho ? '\n' : '\n\n') : de.doc);

const NGANG = 0.7122;      // bề ngang trang sách so với bề cao
function manh([id, x, y, x2, y2]) {
  const r = x2 - x, c = y2 - y, a = h('img', { alt: '', style: `width:${1e4 / r}%;left:${(-100 * x) / r}%;top:${(-100 * y) / c}%` }), o = h('span.manh', { style: `aspect-ratio:${(r * NGANG) / c}` }, a);
  anhTrang(id).then((u) => { a.src = u; o.onclick = () => moAnh(u, 'Trang sách'); }, (e) => o.replaceChildren(h('em', {}, e.message)));
  return o;
}
export const laAnh = (b) => b.doan.some((d) => d.anh);

export function veBai(b) {
  let so = 0;
  const anh = laAnh(b);
  const muc = [], ds = h('ol', {}, b.doan.map((d) => {
    if (!d) return h('li.cach');
    if (d.chu) return h('li.chu-thich', {}, d.anh.map(manh));
    const e = h('li', {}, h('b', { 'aria-hidden': 'true' }, String(++so)), d.anh ? h('span', {}, d.anh.map(manh)) : chu('span', d));
    muc.push(e); return e;
  }));
  const khung = h('article.to-bai' + (anh ? '.trang-sach' : b.tho ? '.tho' : ''), { 'aria-label': 'Bài đọc: ' + b.ten },
    h('header', {}, hinhMau('vo'), h('span', {}, b.ten), h('small', {}, `${so} ${!b.tho ? 'đoạn' : anh ? 'khổ' : 'dòng'}`)), ds,
    dongDuoi(b) ? h('p.tac-gia', {}, dongDuoi(b)) : null,
    b.chu ? h('dl.chu-kho', {}, b.chu.map(([c, n]) => h('div', {}, h('dt', {}, c), h('dd', {}, n)))) : null);
  // Trả lời xong thì chỗ có câu trả lời sáng lên và cuộn tới đó
  const sang = (doc) => {
    muc.forEach((e, i) => e.classList.toggle('sang', doc.includes(i + 1)));
    const dau = muc[doc[0] - 1];
    if (dau) khung.scrollTop += dau.getBoundingClientRect().top - khung.getBoundingClientRect().top - 64;
  };
  return { bai: b, khung, sang };
}
// Câu có bài đọc thì chia đôi màn: bài bên trái (cầm dọc thì ở trên), câu hỏi bên phải. Sang câu sau, bài vẫn ở chỗ em đang đọc
const cho = new WeakMap();
export const quenCho = (b) => cho.delete(b);
export function kemBai(bai, giua) {
  if (!bai) return giua;
  const { khung } = bai, cu = cho.get(bai.bai) || 0;
  queueMicrotask(() => { khung.scrollTop = cu; khung.addEventListener('scroll', () => cho.set(bai.bai, khung.scrollTop), { passive: true }); });
  return h('div.hai-nua' + (laAnh(bai.bai) ? '.bai-rong' : giua.querySelector('.phim-chu') ? '.co-phim' : ''), {}, khung, giua);
}
