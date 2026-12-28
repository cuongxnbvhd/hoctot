// XẾP CHỮ CÁI thành từ.  tu: "ruler", tranh: "📏", nghia: "thước kẻ"
import { h } from '../dom.js';
import { nutLoa } from '../nghe.js';
import { tron } from '../tao-cau.js';

export default {
  ve(khung, cau, doi, nho) {
    const chu = [...cau.tu];
    let thuTu = nho ? nho.thuTu : tron(chu.map((_, i) => i)), xep = nho ? nho.xep.slice() : [], chac = 0;
    for (let i = 0; !nho && i < 9 && thuTu.map((k) => chu[k]).join('') === cau.tu; i++) thuTu = tron(thuTu);
    const o = h('div.o-cai'), quan = h('div.quan-cai'), lam = (viec) => () => { viec(); ve(); doi(); };
    const ve = () => {
      o.replaceChildren(...chu.map((_, i) => h('button' + (i < xep.length ? '.co' : i === xep.length ? '.cho' : ''), { type: 'button', disabled: i < chac || i >= xep.length, 'aria-label': i < xep.length ? `Bỏ chữ ${chu[xep[i]]}` : 'Ô trống', onclick: lam(() => xep.splice(i, 1)) }, i < xep.length ? chu[xep[i]] : '')));
      quan.replaceChildren(...thuTu.map((k) => h('button.phim' + (xep.includes(k) ? '.het' : ''), { type: 'button', disabled: xep.includes(k), onclick: lam(() => xep.push(k)) }, chu[k])));
    };
    ve();
    khung.append(h('div.xep-chu', {}, h('div.dau-xep', {}, cau.tranh ? h('span.tranh', {}, cau.tranh) : null, h('b', {}, cau.nghia), cau.thi ? null : nutLoa(cau.tu, '.sang')), o, quan));
    const dau = () => { const k = xep.findIndex((x, i) => chu[x] !== chu[i]); return k < 0 ? xep.length : k; };
    return {
      san: () => xep.length === chu.length,
      lay: () => ({ thuTu, xep: xep.slice() }),
      cham: () => (dau() === chu.length ? { dung: true } : { dung: false, vi: dau() ? `${dau()} chữ đầu đúng rồi. Em xếp lại từ chữ thứ ${dau() + 1}.` : 'Chữ đầu tiên chưa đúng. Em chạm vào loa nghe lại xem từ ấy mở đầu bằng âm gì.' }),
      thuLai() { chac = dau(); xep = xep.slice(0, chac); ve(); },
      hien(dung) { xep = chu.map((_, i) => i); ve(); quan.remove(); o.classList.add(dung ? 'dung' : 'sai'); [...o.children].forEach((e) => { e.disabled = true; }); },
    };
  },
};
