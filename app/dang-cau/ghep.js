// GHÉP CẶP.  cap: [["trái","phải"], ...]
import { h, chu } from '../dom.js';
import { tron } from '../tao-cau.js';

export default {
  ve(khung, cau, doi, nho) {
    const n = cau.cap.length;
    const thuTu = nho ? nho.thuTu : [tron([...Array(n).keys()]), tron([...Array(n).keys()])];
    const noi = nho ? { ...nho.noi } : {};          // trái -> phải
    const chac = new Set();
    let cho = null;          // {ben, i} đang chờ ghép
    const nut = [{}, {}];
    const cot = [0, 1].map((ben) => h('div.cot-ghep', {}, thuTu[ben].map((i) => (nut[ben][i] = chu('button.lua', cau.cap[i][ben], { type: 'button', onclick: () => cham(ben, i) })))));
    const cuaPhai = (p) => Object.keys(noi).find((t) => noi[t] === p);
    function cham(ben, i) {
      const trai = ben === 0 ? String(i) : cuaPhai(i);
      if (trai != null && noi[trai] != null) { delete noi[trai]; }
      if (cho && cho.ben !== ben) { noi[ben ? cho.i : i] = ben ? i : cho.i; cho = null; }
      else cho = cho && cho.i === i ? null : { ben, i };
      ve(); doi();
    }
    function ve(het) {
      const so = {};
      Object.keys(noi).sort((a, b) => thuTu[0].indexOf(+a) - thuTu[0].indexOf(+b)).forEach((t, k) => { so[t] = k + 1; });
      [0, 1].forEach((ben) => thuTu[ben].forEach((i) => {
        const e = nut[ben][i], t = ben ? cuaPhai(i) : String(i);
        const cap = t != null ? so[t] : null;
        e.dataset.cap = cap || '';
        e.setAttribute('aria-pressed', String(!!cho && cho.ben === ben && cho.i === i));
        e.disabled = !!het || chac.has(t != null ? +t : -1);
        e.classList.toggle('dung', e.disabled);
      }));
    }
    ve();
    khung.append(h('div.ghep', {}, cot));
    const dungHet = () => Object.keys(noi).filter((t) => noi[t] === +t);
    return {
      san: () => Object.keys(noi).length === n,
      lay: () => ({ thuTu, noi: { ...noi } }),
      cham: () => { const d = dungHet().length; return d === n ? { dung: true } : { dung: false, sai: cau.cap.map((_, i) => i).filter((i) => noi[i] !== i), vi: d ? `Đã đúng ${d} cặp. Em ghép lại những cặp còn lại.` : 'Chưa có cặp nào đúng. Em thử làm từng ô bên trái trước.' }; },
      thuLai() { const d = dungHet(); Object.keys(noi).forEach((t) => { if (!d.includes(t)) delete noi[t]; }); d.forEach((t) => chac.add(+t)); cho = null; ve(); },
      hien() { for (let i = 0; i < n; i++) noi[i] = i; cho = null; ve(true); },
    };
  },
};
