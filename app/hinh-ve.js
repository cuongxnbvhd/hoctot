// HÌNH MINH HOẠ vẽ từ dữ liệu, không cần file ảnh.
//   {loai:"thanh", ds:[{tu:3, mau:4, nhan:"$3/4$"}]}
//   {loai:"truc", tu:-2, den:2, chia:4, diem:[{x:"-3/4", nhan:"$-3/4$"}]}
import { h, chu } from './dom.js';
import { tinh } from './cong-thuc.js';

const LOAI = {
  thanh: (d) => h('div.hv-thanh', {}, d.ds.map((b) => h('div.hv-dong', {},
    h('div.hv-o', {}, Array.from({ length: +b.mau }, (_, i) => h('span' + (i < +b.tu ? '.to' : '')))),
    b.nhan ? chu('div.hv-nhan', b.nhan) : null))),
  truc(d) {
    const vt = (x) => ((x - d.tu) / (d.den - d.tu)) * 100;
    const so = (s) => { const g = tinh(String(s)); return Number(g.t) / Number(g.m); };
    const vach = Array.from({ length: (d.den - d.tu) * d.chia + 1 }, (_, i) => d.tu + i / d.chia);
    return h('div.hv-truc', {}, h('div.hv-ke'), vach.map((x) => {
      const nguyen = Math.abs(x - Math.round(x)) < 1e-9;
      return h('span.hv-vach' + (nguyen ? '.nguyen' : ''), { style: `left:${vt(x)}%` }, nguyen ? h('b', {}, String(Math.round(x)).replace('-', '−')) : null);
    }), d.diem.map((p) => h('span.hv-diem', { style: `left:${vt(so(p.x))}%` }, chu('span', p.nhan))));
  },
};
export const veHinh = (d) => LOAI[d.loai](d);
