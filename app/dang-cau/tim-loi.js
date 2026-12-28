// BẮT LỖI: một bài giải có đúng một dòng sai.  dong: [...], sai: số thứ tự (tính từ 0), sua: "dòng đúng"
// vi (môn Văn): mỗi dòng một câu giải thích vì sao dòng ấy không sai
// Môn Tiếng Anh, lỗi nằm ngay trong một câu:  trong_cau: "[Nam and Hà] [plays] badminton [on Sundays].", sai: 1, sua: "play" (để "" là bỏ chữ ấy đi)
import { h, chu } from '../dom.js';
import { cauSua, tachKhuc } from '../cau-chu.js';

const CHO = 'ABCDE';
function trongCau(khung, cau, doi, nho = null) {
  let chon = nho;
  const nut = [], dong = h('div.cau-loi', {}, tachKhuc(cau.trong_cau).map((k) => {
    if (!k.bam) return chu('span', k.c.trim());
    const i = nut.length, e = h('button', { type: 'button', 'aria-pressed': String(i === chon), onclick: () => { chon = i; nut.forEach((n, j) => n.setAttribute('aria-pressed', String(i === j))); doi(); } }, k.c, h('small', {}, CHO[i]));
    nut.push(e); return e;
  }));
  khung.append(dong);
  return {
    soLan: 2,
    san: () => chon !== null,
    lay: () => chon,
    cham: () => ({ dung: chon === cau.sai, vi: (cau.vi || [])[chon] }),
    thuLai() { nut[chon].disabled = true; nut[chon].setAttribute('aria-pressed', 'false'); chon = null; },
    hien() { nut.forEach((n) => { n.disabled = true; }); nut[cau.sai].classList.add('sai'); dong.after(chu('p.sua-lai', cauSua(cau, (t) => `**${t}**`))); },
  };
}

export default {
  ve(khung, cau, doi, nho = null) {
    if (cau.trong_cau) return trongCau(khung, cau, doi, nho);
    let chon = nho;
    const nut = cau.dong.map((d, i) => chu('button.lua', d, { type: 'button', 'aria-pressed': String(i === chon), onclick: () => {
      chon = i; nut.forEach((n, j) => n.setAttribute('aria-pressed', String(i === j))); doi();
    } }));
    khung.append(h('ol.bai-giai', {}, nut.map((n) => h('li', {}, n))));
    return {
      soLan: 2,
      san: () => chon !== null,
      lay: () => chon,
      cham: () => ({ dung: chon === cau.sai, vi: cau.vi ? cau.vi[chon] : 'Dòng này được suy ra đúng từ dòng trên. Em so từng dòng với dòng ngay trước nó nhé.' }),
      thuLai() { nut[chon].disabled = true; nut[chon].setAttribute('aria-pressed', 'false'); chon = null; },
      hien() { nut.forEach((n) => { n.disabled = true; }); const n = nut[cau.sai]; n.classList.add('sai'); n.after(chu('div.sua-lai', 'Sửa lại: ' + cau.sua)); },
    };
  },
};
