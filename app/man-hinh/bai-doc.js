// BÀI ĐỌC của môn Văn: em đọc trọn bài trước, rồi trả lời với bài nằm ngay bên cạnh, cuộn riêng.
//   y.bai: { ten, tg: "Thạch Lam", nguon: "Gió lạnh đầu mùa", tho: true nếu là thơ, doan: ["đoạn 1", ...], chu: [["chữ khó", "nghĩa"]] }
//   Thơ thì mỗi dòng thơ là một mục của doan, mục "" là chỗ cách khổ, không đánh số.
//   Câu hỏi nào cần nhìn vào bài thì có "doc": số thứ tự (từ 1) các đoạn, các dòng chứa câu trả lời; [] là phải đọc cả bài.
import { h, chu, hinhMau } from '../dom.js';

export const dongDuoi = (b) => [b.tg, b.nguon].filter(Boolean).join(', ');
// Cả bài thành một chuỗi, dùng cho phần viết vở có đề hỏi về chính bài đọc này (đề ghi "doc": true)
export const chuBai = (y, de) => (de.doc === true ? [...y.bai.doan, `(${[y.bai.ten, dongDuoi(y.bai)].filter(Boolean).join(', ')})`].join(y.bai.tho ? '\n' : '\n\n') : de.doc);

export function veBai(b) {
  let so = 0;
  const muc = [], ds = h('ol', {}, b.doan.map((d) => {
    if (!d) return h('li.cach');
    const e = h('li', {}, h('b', { 'aria-hidden': 'true' }, String(++so)), chu('span', d));
    muc.push(e); return e;
  }));
  const khung = h('article.to-bai' + (b.tho ? '.tho' : ''), { 'aria-label': 'Bài đọc: ' + b.ten },
    h('header', {}, hinhMau('vo'), h('span', {}, b.ten), h('small', {}, `${so} ${b.tho ? 'dòng' : 'đoạn'}`)), ds,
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
  return h('div.hai-nua', {}, khung, giua);
}
