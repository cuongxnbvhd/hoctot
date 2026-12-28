// ĐIỀN TỪ TRONG KHUNG vào đoạn văn.  khung: ["uniform", "lunch", ...], doan: "Hà wears her ___ ...", dap: ["uniform", ...] đúng thứ tự chỗ trống
import { h, chu } from '../dom.js';
import { tron } from '../tao-cau.js';

export default {
  ve(khung, cau, doi, nho) {
    const thuTu = nho ? nho.thuTu : tron(cau.khung), o = nho ? nho.o.slice() : cau.dap.map(() => null), chac = new Set();
    const trong = () => o.findIndex((x) => !x);
    let dang = Math.max(0, trong()), het = false;
    const hop = cau.dap.map((_, i) => h('button.o-dien', { type: 'button', onclick: () => { if (het || chac.has(i)) return; o[i] = null; dang = i; ve(); doi(); } }));
    const nut = thuTu.map((t) => h('button.lua', { type: 'button', onclick: () => { if (o[dang]) dang = trong(); if (dang < 0) { dang = 0; return; } o[dang] = t; if (trong() >= 0) dang = trong(); ve(); doi(); } }, t));
    const ve = () => {
      hop.forEach((e, i) => { e.textContent = o[i] || '\u00a0'; e.className = 'o-dien' + (o[i] ? ' co' : i === dang && !het ? ' cho' : '') + (het || chac.has(i) ? ' dung' : ''); e.setAttribute('aria-label', o[i] ? `Chỗ trống ${i + 1}: ${o[i]}` : `Chỗ trống ${i + 1}`); });
      nut.forEach((e, i) => { const dung = o.includes(thuTu[i]); e.disabled = dung || het; e.classList.toggle('het', dung); });
    };
    ve();
    const hopTu = h('div.khung-tu', {}, nut);
    khung.append(hopTu, h('p.doan-dien', {}, cau.doan.split('___').flatMap((d, i) => [chu('span', d), hop[i]])));
    const dungHet = () => o.map((x, i) => (x === cau.dap[i] ? i : -1)).filter((i) => i >= 0);
    return {
      san: () => o.every(Boolean),
      lay: () => ({ thuTu, o: o.slice() }),
      cham() { const n = dungHet().length; return n === o.length ? { dung: true } : { dung: false, vi: n ? `Em điền đúng ${n} trên ${o.length} chỗ. Chỗ còn lại, em đọc cả câu lên rồi chọn từ khác.` : 'Em đọc trọn từng câu trước, đoán xem chỗ trống nói về cái gì, rồi mới chọn từ.' }; },
      thuLai() { dungHet().forEach((i) => chac.add(i)); o.forEach((_, i) => { if (!chac.has(i)) o[i] = null; }); dang = trong(); ve(); },
      hien() { het = true; cau.dap.forEach((x, i) => { o[i] = x; }); ve(); hopTu.remove(); },
    };
  },
};
