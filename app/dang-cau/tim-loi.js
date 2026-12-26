// BẮT LỖI: một bài giải có đúng một dòng sai.  dong: [...], sai: số thứ tự (tính từ 0), sua: "dòng đúng"
// vi (môn Văn): mỗi dòng một câu giải thích vì sao dòng ấy không sai
import { h, chu } from '../dom.js';

export default {
  ve(khung, cau, doi, nho = null) {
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
