// ĐÚNG SAI TỪNG Ý, như câu bốn ý trong đề thi.  cac_y: [{ c: "phát biểu", dung: true, vi: "vì sao đúng, vì sao sai" }, ...]
// Phải đúng cả bốn ý mới tính là đúng. Làm sai lần đầu thì chỉ báo đúng mấy ý, không chỉ ra ý nào
import { h, chu } from '../dom.js';

export default {
  ve(khung, cau, doi, nho) {
    const o = nho ? nho.slice() : cau.cac_y.map(() => null);
    const nut = cau.cac_y.map((_, i) => [true, false].map((v) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(o[i] === v), onclick: () => { o[i] = v; ve(); doi(); } }, v ? 'Đúng' : 'Sai')));
    const ve = () => nut.forEach((ds, i) => ds.forEach((e, k) => e.setAttribute('aria-pressed', String(o[i] === !k))));
    const hang = cau.cac_y.map((y, i) => h('div', { role: 'group', 'aria-label': `Ý ${'abcd'[i]}` }, h('b', {}, `${'abcd'[i]})`), chu('p', y.c), nut[i]));
    khung.append(h('div.bon-y', {}, hang));
    const soDung = () => o.filter((x, i) => x === cau.cac_y[i].dung).length;
    return {
      soLan: 2,
      san: () => o.every((x) => x !== null),
      lay: () => o.slice(),
      cham: () => (soDung() === o.length ? { dung: true } : { dung: false, vi: `Em làm đúng ${soDung()} trên ${o.length} ý. Em đọc lại từng ý, ý nào chưa chắc thì thử tính ra nháp.` }),
      thuLai() {},
      hien() {
        cau.cac_y.forEach((y, i) => {
          nut[i].forEach((e, k) => { e.disabled = true; e.classList.toggle('dung', y.dung === !k); e.classList.toggle('sai', o[i] === !k && y.dung !== !k); });
          if (y.vi) hang[i].append(chu('p.vi-y', y.vi));
        });
      },
    };
  },
};
