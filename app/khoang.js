// Đọc một khoảng số viết như bất phương trình đã giải xong. Dùng chung cho hình trục số và công cụ soát
import { doc, tinh } from './cong-thuc.js';

// "-1 <= x < 2" thành { lo: -1, loLay: true, hi: 2, hiLay: false }; đầu nào không chặn thì null. loPs, hiPs là số chính xác
export function bienMien(s) {
  const n = doc(s), kq = { lo: null, hi: null, loLay: false, hiLay: false, loPs: null, hiPs: null };
  if (n.k !== 'qh' || n.ve.filter((v) => v.k === 'bien').length !== 1) throw new Error(`miền "${s}" phải viết như x > 2 hay -1 <= x < 2`);
  n.dau.forEach((d, i) => {
    if (!['<', '>', '<=', '>='].includes(d)) throw new Error(`miền "${s}" chỉ dùng dấu < > <= >=`);
    const trai = n.ve[i].k === 'bien', g = tinh(trai ? n.ve[i + 1] : n.ve[i]), duoi = (d[0] === '>') === trai;      // x > 2 hay 2 < x: số 2 chặn dưới
    const so = Number(g.t) / Number(g.m), lay = d.length === 2;
    Object.assign(kq, duoi ? { lo: so, loLay: lay, loPs: g } : { hi: so, hiLay: lay, hiPs: g });
  });
  if (kq.lo !== null && kq.hi !== null && kq.lo >= kq.hi) throw new Error(`miền "${s}" không có số nào`);
  return kq;
}
