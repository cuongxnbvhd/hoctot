// BÀI ĐỌC của môn Văn: em đọc trọn bài trước, rồi trả lời với bài nằm ngay bên cạnh, cuộn riêng.
//   y.bai: { ten, tg: "Thạch Lam", nguon: "Gió lạnh đầu mùa", tho: true nếu là thơ, doan: ["đoạn 1", ...], chu: [["chữ khó", "nghĩa"]] }
//   Thơ thì mỗi dòng thơ là một mục của doan, mục "" là chỗ cách khổ, không đánh số.
//   Bài còn bản quyền thì mỗi mục của doan là một mảnh trang sách: { anh: [["v6t1-012", trái, trên, phải, dưới], ...] }, bốn số là phần trăm của trang.
//   Mảnh có "chu": true là phần chú thích cuối trang, không đánh số. Ảnh lấy ở đâu thì xem trang-sach.js. Thơ thì mỗi mục là một khổ.
//   Bài dài thì thêm phan: [{ ten: "Người chồng đa nghi", tu: 1 }, { ten: "...", tu: 6 }], tu là số thứ tự đoạn (dòng, khổ) mở đầu phần ấy. Đoạn vẫn đánh số liền một mạch cả bài.
//   Câu hỏi nào cần nhìn vào bài thì có "doc": số thứ tự (từ 1) các đoạn, các dòng chứa câu trả lời; [] là phải đọc cả bài.
import { h, chu, hinhMau } from '../dom.js';
import { anhTrang } from '../trang-sach.js';
import { moAnh } from './nhan-xet.js';
import { cacPhan, coChu, soDoan } from '../phan-bai.js';

export const dongDuoi = (b) => [b.tg, b.nguon].filter(Boolean).join(', ');
// Cả bài thành một chuỗi, dùng cho phần viết vở có đề hỏi về chính bài đọc này: đề ghi "doc": true là cả bài, "doc": 2 là riêng phần 2
export function chuBai(y, de) {
  const b = y.bai, k = de.doc; if (k !== true && typeof k !== 'number') return k;
  const phan = cacPhan(b).map((p, i) => [...(p.ten ? [`${i && k === true && b.tho ? '\n' : ''}**Phần ${i + 1}. ${p.ten}**`] : []), ...p.muc.map((m) => b.doan[m])]);
  return [...(k === true ? phan.flat() : phan[k - 1]), `(${[b.ten, dongDuoi(b)].filter(Boolean).join(', ')})`].join(b.tho ? '\n' : '\n\n');
}

const cho = new WeakMap();      // bài nào em đang đọc tới phần mấy, cuộn tới đâu
const NGANG = 0.7122;      // bề ngang trang sách so với bề cao
function manh([id, x, y, x2, y2]) {
  const r = x2 - x, c = y2 - y, a = h('img', { alt: '', style: `width:${1e4 / r}%;left:${(-100 * x) / r}%;top:${(-100 * y) / c}%` }), o = h('span.manh', { style: `aspect-ratio:${(r * NGANG) / c}` }, a);
  anhTrang(id).then((u) => { a.src = u; o.onclick = () => moAnh(u, 'Trang sách'); }, (e) => o.replaceChildren(h('em', {}, e.message)));
  return o;
}
export const laAnh = (b) => b.doan.some((d) => d.anh);

// doc: câu hỏi cần những đoạn nào, để bài nhiều phần mở sẵn đúng phần ấy.  toi: em được mở tới phần mấy.  doi: gọi mỗi khi sang phần khác
export function veBai(b, doc = [], { toi = Infinity, doi } = {}) {
  const anh = laAnh(b), so = soDoan(b), n = Math.max(...so), phan = cacPhan(b), nhieu = phan.length > 1, muc = [];
  const li = b.doan.map((d, i) => {
    if (!d) return h('li.cach');
    if (d.chu) return h('li.chu-thich', {}, d.anh.map(manh));
    return (muc[so[i] - 1] = h('li', {}, h('b', { 'aria-hidden': 'true' }, String(so[i])), d.anh ? h('span', {}, d.anh.map(manh)) : chu('span', d)));
  });
  const dem = h('small', {}, `${n} ${!b.tho ? 'đoạn' : anh ? 'khổ' : 'dòng'}`), nut = nhieu ? phan.map((_, i) => h('button', { type: 'button', 'aria-label': `Phần ${i + 1}`, onclick: () => mo(i) }, String(i + 1))) : [];
  const dau = h('header', {}, hinhMau('vo'), h('span', {}, b.ten), dem, nhieu ? h('nav.hang-phan', { 'aria-label': 'Các phần của bài' }, nut) : null);
  // Chữ khó hiện ở đúng những phần có chữ ấy; chữ chỉ có ở tên bài thì hiện ở phần đầu
  const co = (c, i) => coChu(phan[i].muc.map((k) => b.doan[k]), c);
  const than = phan.map((p, i) => {
    const kho = (b.chu || []).filter(([c]) => !nhieu || anh || co(c, i) || (!i && !phan.some((_, k) => co(c, k))));
    return [p.ten ? h('h3.ten-phan', {}, `Phần ${i + 1}. ${p.ten}`) : null, h('ol', {}, p.muc.map((k) => li[k])), i === phan.length - 1 && dongDuoi(b) ? h('p.tac-gia', {}, dongDuoi(b)) : null,
      kho.length ? h('dl.chu-kho', {}, kho.map(([c, y]) => h('div', {}, h('dt', {}, c), h('dd', {}, y)))) : null].filter(Boolean);
  });
  const khung = h('article.to-bai' + (anh ? '.trang-sach' : b.tho ? '.tho' : '') + (nhieu ? '.nhieu-phan' : ''), { 'aria-label': 'Bài đọc: ' + b.ten });
  const phanCo = (ds) => (nhieu ? phan.findIndex((p) => p.muc.some((k) => so[k] && ds.includes(so[k]))) : 0), cu = cho.get(b);
  let nay = -1, daSang = false;
  function mo(i) {
    const doiPhan = nay >= 0 && nay !== i;
    if (nay !== i) { while (khung.children.length > 1) khung.lastChild.remove(); khung.append(...(nay < 0 ? [dau] : []), ...than[i]); }
    nay = i; toi = Math.max(toi, i + 1);
    if (!nhieu) return;
    dem.textContent = `Phần ${i + 1} trên ${phan.length}`;
    nut.forEach((e, k) => { e.disabled = k >= toi; if (k === i) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
    if (doiPhan) khung.scrollTop = 0;
    if (doiPhan || !cu || cu.p !== i) cho.set(b, { p: i, cuon: 0 });
    if (doiPhan && doi) doi(i);
  }
  // Phần em đang đọc mà có câu trả lời thì để yên, không thì mở phần có câu trả lời
  const chon = (ds, dang) => (ds.length ? (dang >= 0 && phan[dang].muc.some((k) => so[k] && ds.includes(so[k])) ? dang : Math.max(0, phanCo(ds))) : Math.max(0, dang));
  mo(chon(doc, nhieu && cu ? cu.p : -1));
  // Trả lời xong thì chỗ có câu trả lời sáng lên và cuộn tới đó
  const sang = (ds) => {
    muc.forEach((e, i) => e.classList.toggle('sang', ds.includes(i + 1)));
    nut.forEach((e, i) => e.classList.toggle('co', phan[i].muc.some((k) => so[k] && ds.includes(so[k]))));
    if (nhieu) mo(chon(ds, nay));
    daSang = true;
    const o = muc[(nhieu ? ds.find((k) => phan[nay].muc.includes(so.indexOf(k))) : ds[0]) - 1];
    if (o) khung.scrollTop += o.getBoundingClientRect().top - khung.getBoundingClientRect().top - (!nhieu ? 64 : getComputedStyle(dau).position === 'static' ? 6 : dau.offsetHeight + 12);
  };
  return { bai: b, khung, sang, mo, so: phan.length, nay: () => nay, giuCho: () => nhieu && daSang };
}
// Câu có bài đọc thì chia đôi màn: bài bên trái (cầm dọc thì ở trên), câu hỏi bên phải. Sang câu sau, bài vẫn ở chỗ em đang đọc (đúng phần, đúng chỗ cuộn)
export const quenCho = (b) => cho.delete(b);
export function kemBai(bai, giua) {
  if (!bai) return giua;
  const { khung } = bai, cu = cho.get(bai.bai);
  queueMicrotask(() => { if (!bai.giuCho()) khung.scrollTop = cu && cu.p === bai.nay() ? cu.cuon : 0; khung.addEventListener('scroll', () => cho.set(bai.bai, { p: bai.nay(), cuon: khung.scrollTop }), { passive: true }); });
  return h('div.hai-nua' + (laAnh(bai.bai) ? '.bai-rong' : giua.querySelector('.phim-chu') ? '.co-phim' : ''), {}, khung, giua);
}
