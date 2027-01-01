// CHỌN MỘT ĐÁP ÁN.  dung: "...", nhieu: ["...", {c:"...", vi:"vì sao sai"}]
// Môn Tiếng Anh: đáp án chỉ là một hình (📏) thì bày thành hàng hình to; loa: true thì mỗi đáp án một loa, vào bài thi (thi) thì giấu loa
import { h, chu } from '../dom.js';
import { LA_HINH } from '../cau-chu.js';
import { nutLoa } from '../nghe.js';
import { tron, noiDung } from '../tao-cau.js';

// Đáp án là hệ phương trình thì đo dòng dài nhất, để bốn hệ vẫn xếp hai cột vừa một màn
const rong = (s) => Math.max(...(s.includes('~he(') ? s.split(';') : [s]).map((x) => x.replace(/[$~]|he\(/g, '').trim().length));

export default {
  ve(khung, cau, doi, nho) {
    const goc = [{ c: cau.dung, dung: true }, ...cau.nhieu.map((n) => (typeof n === 'string' ? { c: n } : n))];
    let ds = goc.slice();
    if (nho) ds = nho.ds.map((i) => goc[i]);
    else if (ds.length < 3 && ds.some((x) => x.c === 'Đúng' || x.c === 'True')) ds.sort((a) => (a.c === 'Đúng' || a.c === 'True' ? -1 : 1));
    else if (ds.length < 3) ds = tron(ds);
    else { const [dung, ...sai] = ds; ds = tron(sai); ds.splice(cau.cho % (sai.length + 1), 0, dung); }      // gặp lại câu này thì đáp án đúng nằm ở ô khác
    let chon = nho && nho.chon >= 0 ? goc[nho.chon] : null;
    const nut = ds.map((d) => chu('button.lua', d.c, { type: 'button', 'aria-pressed': String(d === chon), onclick: () => {
      chon = d; nut.forEach((n, i) => n.setAttribute('aria-pressed', String(ds[i] === d))); doi();
    } }));
    if (ds.length > 2) nut.forEach((n, i) => { n.dataset.chu = 'ABCDEF'[i]; });
    const dai = ds.some((d) => rong(noiDung(d)) > 26);
    const loa = cau.loa && !cau.thi;
    khung.append(h('div.cac-lua' + (ds.every((d) => LA_HINH.test(noiDung(d))) ? '.cac-hinh' : dai ? '.dai' : ''), {}, loa ? nut.map((n, i) => h('div.co-loa', {}, n, nutLoa(noiDung(ds[i]), '.sang'))) : nut));
    const cua = (d) => nut[ds.indexOf(d)];
    return {
      soLan: ds.length === 2 ? 1 : 2,      // hai đáp án mà sai một thì hết cái để chọn
      san: () => !!chon,
      lay: () => ({ ds: ds.map((d) => goc.indexOf(d)), chon: goc.indexOf(chon) }),
      cham: () => ({ dung: !!chon.dung, vi: chon.vi }),
      thuLai() { cua(chon).disabled = true; cua(chon).classList.add('sai'); cua(chon).setAttribute('aria-pressed', 'false'); chon = null; },
      hien() { nut.forEach((n) => { n.disabled = true; }); if (chon && !chon.dung) cua(chon).classList.add('sai'); nut[ds.findIndex((d) => d.dung)].classList.add('dung'); },
    };
  },
};
