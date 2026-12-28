// GHÉP MẢNH THÀNH CÂU.  manh: các mảnh viết đúng thứ tự;  thua: mảnh thừa [{c, vi}];
// cach: các cách ghép khác cũng đúng, viết liền, giữa hai mảnh là dấu |, ví dụ "vì | trời mưa, | em ở nhà"
// Môn Tiếng Anh: cuoi: "?" nếu là câu hỏi; goc: câu cho trước để viết lại; san: chữ cho sẵn ở đầu câu
import { h, chu } from '../dom.js';
import { cachGhep, cauGhep, hoa } from '../cau-chu.js';
import { nutLoa } from '../nghe.js';
import { tron } from '../tao-cau.js';

export default {
  ve(khung, cau, doi, nho) {
    const thua = cau.thua || [], n = cau.manh.length, cach = cachGhep(cau), tat = [...cau.manh, ...thua.map((t) => t.c)];
    let kho = tron(tat.map((_, i) => i)), xep = [], chac = 0;
    if (nho) [kho, xep] = [nho.kho.slice(), nho.xep.slice()];
    const tren = h('div.dong-ghep'), duoi = h('div.kho-manh');
    const nut = (i, c, viec, khoa) => chu('button.lua', c, { type: 'button', disabled: khoa, onclick: () => { viec(); ve(); doi(); } });
    const ve = () => {
      tren.replaceChildren(...(cau.san ? [h('span.lua.san', {}, cau.san)] : []), ...(xep.length ? xep.map((i, k) => nut(i, k || cau.san ? tat[i] : hoa(tat[i]), () => { xep.splice(k, 1); kho.push(i); }, k < chac)) : [h('span.phu', {}, 'Chạm từng mảnh ở dưới để ghép')]), ...(cau.cuoi ? [h('b.cuoi-cau', {}, cau.cuoi)] : []));
      duoi.replaceChildren(...kho.map((i, k) => nut(i, tat[i], () => { kho.splice(k, 1); xep.push(i); })));
    };
    // Đoạn đầu đã đúng dài mấy mảnh, tính theo cách ghép gần nhất
    const dau = () => Math.max(...cach.map((c) => { const k = xep.findIndex((x, i) => x !== c[i]); return k < 0 ? xep.length : k; }));
    const khop = () => cach.findIndex((c) => c.length === xep.length && c.every((x, i) => x === xep[i]));
    ve();
    if (cau.goc) khung.append(h('div.cau-goc', {}, cau.thi ? null : nutLoa(cau.goc, '.sang'), chu('span', cau.goc)));
    khung.append(tren, duoi);
    return {
      san: () => xep.length > 1,
      lay: () => ({ kho: kho.slice(), xep: xep.slice() }),
      cham: () => {
        const la = xep.find((i) => i >= n);
        if (la !== undefined) return { dung: false, vi: thua[la - n].vi };
        if (xep.length < n) return { nhac: 'Câu chưa trọn. Em xem còn mảnh nào hợp thì ghép thêm.' };
        return khop() >= 0 ? { dung: true } : { dung: false, vi: 'Em đọc to câu vừa ghép lên. Chỗ nào nghe ngang tai thì xếp lại từ chỗ ấy.' };
      },
      thuLai() { chac = dau(); kho.push(...xep.splice(chac)); ve(); },
      hien() { tren.classList.add('dung'); tren.replaceChildren(h('p', {}, cauGhep(cau, Math.max(0, khop())))); duoi.remove(); },
    };
  },
};
