// CHỌN MỘT ĐÁP ÁN.  dung: "...", nhieu: ["...", {c:"...", vi:"vì sao sai"}]
import { h, chu } from '../dom.js';
import { tron, noiDung } from '../tao-cau.js';

export default {
  ve(khung, cau, doi, nho) {
    const goc = [{ c: cau.dung, dung: true }, ...cau.nhieu.map((n) => (typeof n === 'string' ? { c: n } : n))];
    let ds = goc.slice();
    if (nho) ds = nho.ds.map((i) => goc[i]);
    else if (ds.some((x) => x.c === 'Đúng')) ds.sort((a) => (a.c === 'Đúng' ? -1 : 1));
    else if (ds.length < 3) ds = tron(ds);
    else { const [dung, ...sai] = ds; ds = tron(sai); ds.splice(cau.cho % (sai.length + 1), 0, dung); }      // gặp lại câu này thì đáp án đúng nằm ở ô khác
    let chon = nho && nho.chon >= 0 ? goc[nho.chon] : null;
    const nut = ds.map((d) => chu('button.lua', d.c, { type: 'button', 'aria-pressed': String(d === chon), onclick: () => {
      chon = d; nut.forEach((n, i) => n.setAttribute('aria-pressed', String(ds[i] === d))); doi();
    } }));
    if (ds.length > 2) nut.forEach((n, i) => { n.dataset.chu = 'ABCDEF'[i]; });
    const dai = ds.some((d) => noiDung(d).replace(/\$/g, '').length > 26);
    khung.append(h('div.cac-lua' + (dai ? '.dai' : ''), {}, nut));
    const cua = (d) => nut[ds.indexOf(d)];
    return {
      soLan: ds.length === 2 ? 1 : 2,
      san: () => !!chon,
      lay: () => ({ ds: ds.map((d) => goc.indexOf(d)), chon: goc.indexOf(chon) }),
      cham: () => ({ dung: !!chon.dung, vi: chon.vi }),
      thuLai() { cua(chon).disabled = true; cua(chon).classList.add('sai'); cua(chon).setAttribute('aria-pressed', 'false'); chon = null; },
      hien() { nut.forEach((n) => { n.disabled = true; }); if (chon && !chon.dung) cua(chon).classList.add('sai'); nut[ds.findIndex((d) => d.dung)].classList.add('dung'); },
    };
  },
};
