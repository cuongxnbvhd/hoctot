// MIỀN NGHIỆM TRÊN TRỤC SỐ:  {loai:"truc", tu:-4, den:4, chia:1, diem:[], mien:"x > -2"}
// mien viết như bất phương trình: "x > -2", "x <= 3", "-1 <= x < 2". Phần lấy tô cam, phần bỏ gạch chéo; mốc lấy được là chấm đặc, không lấy được là chấm rỗng
import { h } from './dom.js';
import { bienMien } from './khoang.js';

export function mienTruc(d) {
  const { lo, hi, loLay, hiLay } = bienMien(d.mien), vt = (x) => ((x - d.tu) / (d.den - d.tu)) * 100;
  const dai = (lop, a, b) => {      // a, b là null thì kéo dài quá đầu trục
    const trai = a === null ? '-18px' : `${vt(a)}%`, phai = b === null ? '-18px' : `${100 - vt(b)}%`;
    return h('span.' + lop, { style: `left:${trai};right:${phai}` });
  };
  return [lo === null ? null : dai('hv-bo', null, lo), hi === null ? null : dai('hv-bo', hi, null),
    dai('hv-lay' + (lo === null ? '.trai' : '') + (hi === null ? '.phai' : ''), lo, hi),
    ...[[lo, loLay], [hi, hiLay]].map(([x, lay]) => (x === null ? null : h('span.hv-moc' + (lay ? '.dac' : ''), { style: `left:${vt(x)}%` })))].filter(Boolean);
}
