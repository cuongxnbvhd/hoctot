// SẮP XẾP CÁC BƯỚC.  buoc: ["bước 1", "bước 2", ...] viết theo đúng thứ tự
import { h, chu } from '../dom.js';
import { tron } from '../tao-cau.js';

export default {
  ve(khung, cau, doi, nho) {
    const tong = cau.buoc.length;
    let kho = tron(cau.buoc.map((c, i) => ({ c, i })));
    if (kho.every((x, i) => x.i === i)) kho.push(kho.shift());
    let xep = [], chac = 0;
    if (nho) [kho, xep] = [nho.kho, nho.xep].map((ds) => ds.map((i) => ({ c: cau.buoc[i], i })));
    const tren = h('ol.xep'), duoi = h('div.kho-buoc');
    const ve = (het) => {
      tren.replaceChildren(...Array.from({ length: tong }, (_, i) => {
        const b = xep[i];
        if (!b) return h('li.trong', {}, h('span', {}, i === xep.length ? 'Chạm vào bước tiếp theo' : ''));
        return h('li' + (i < chac || het ? '.dung' : ''), {}, chu('button.lua', b.c, { type: 'button', disabled: i < chac || het,
          onclick: () => { xep.splice(i, 1); kho.push(b); ve(); doi(); } }));
      }));
      duoi.replaceChildren(...kho.map((b) => chu('button.lua', b.c, { type: 'button', onclick: () => { kho.splice(kho.indexOf(b), 1); xep.push(b); ve(); doi(); } })));
    };
    ve();
    khung.append(h('div.hai-ben', {}, tren, duoi));
    return {
      san: () => xep.length === tong,
      lay: () => ({ kho: kho.map((b) => b.i), xep: xep.map((b) => b.i) }),
      cham: () => { const s = xep.findIndex((b, i) => b.i !== i); return s < 0 ? { dung: true } : { dung: false, vi: s ? `${s} bước đầu đã đúng. Em xếp lại từ bước ${s + 1}.` : 'Bước đầu tiên chưa đúng. Em nghĩ xem phải làm gì trước nhé.' }; },
      thuLai() { chac = xep.findIndex((b, i) => b.i !== i); kho = tron(xep.splice(chac)); ve(); },
      hien() { xep = [...xep, ...kho].sort((a, b) => a.i - b.i); kho = []; ve(true); },
    };
  },
};
