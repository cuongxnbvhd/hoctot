// HÌNH CHO THỐNG KÊ, XÁC SUẤT LỚP 9: dãy số liệu, biểu đồ ghép nhóm, bảng hai chiều và sơ đồ cây của phép thử hai bước. Cách viết: SOAN-BAI.md mục 6.
//   {loai:"solieu", so:["3","4",...], hang:10}                                      số liệu thô, mỗi hàng 10 số
//   {loai:"nhom", kieu:"cot", moc:["150","155","160"], so:["12,5","30"], den:40, buoc:10, don_vi:"%", truc:"cm"}
//        kieu: cot (cột liền nhau, mốc ghi ở mép cột), doan (đoạn thẳng, điểm nằm ở giữa nhóm), ca (cả hai chồng lên nhau)
//   {loai:"haichieu", doc:["1","2"], ngang:["1","2"], chu:["Thẻ lần 1","Thẻ lần 2"], o:"a + b", bo:["a = b"], sang:["a + b = 3"]}
//        a là số ở đầu hàng, b là số ở đầu cột. Không ghi "o" thì ô hiện cặp (a, b). Đầu hàng là chữ thì bo, sang ghi thẳng ô "1 2" (hàng 1, cột 2)
//   {loai:"cay", chu:["Con đầu","Con thứ hai"], nhanh:[["T",["T","G"]],["G",["T","G"]]], sang:[0,1]}      sang: số thứ tự các kết quả làm nổi, đếm từ 0
import { dungKhong, raChuoi, tinh } from './cong-thuc.js';
import { chu, dai, khung, r1, so, viet } from './bieu-do.js';

const laSo = (t) => /^-?\d+(,\d+)?$/.test(t);
// Ô ở hàng i, cột j có hợp với một trong các điều kiện không
export const oHop = (d, dk, i, j) => (dk || []).some((k) => (/^\d+ \d+$/.test(k) ? k === `${i + 1} ${j + 1}` : dungKhong(k, { a: tinh(d.doc[i]), b: tinh(d.ngang[j]) })));

export const HINH_TAN_SO = {
  nhom(d) {
    const den = Number(d.den), buoc = Number(d.buoc), H = Number(d.cao || 180), v = d.so.map(so), n = v.length, m = d.moc.map(so), kieu = d.kieu || 'cot';
    const moc = Array.from({ length: Math.round(den / buoc) + 1 }, (_, i) => i * buoc), trai = Math.max(...moc.map((x) => dai(viet(x)))) + 14;
    const tren = 12 + (d.don_vi ? 22 : 0) + (d.ghi || d.hoi !== undefined ? 18 : 0), le = 24, O = Math.max(70, ...m.map((x) => dai(viet(x)) + 14)), rong = trai + le * 2 + n * O + 6;
    const M = (i) => trai + le + i * O, Y = (x) => tren + H - x / den * H, mo = (i) => (d.sang && !d.sang.includes(i) ? ' mo' : '');
    let ve = moc.map((x) => `<path class="o" d="M${trai} ${r1(Y(x))}H${rong - 4}"/>` + chu(trai - 7, Y(x) + 6, viet(x), 'doc')).join('') + (d.don_vi ? chu(2, 17, d.don_vi, 'dau') : '');
    if (kieu !== 'doan') v.forEach((x, i) => { ve += `<rect class="vien${kieu === 'ca' ? ' mo' : mo(i)}" x="${r1(M(i))}" y="${r1(Y(x))}" width="${O}" height="${r1(tren + H - Y(x))}" fill="#FF9A3D"/>`; });
    if (kieu !== 'cot') {
      ve += `<path class="gap" stroke="#4AA3FF" d="M${v.map((x, i) => `${r1(M(i + 0.5))} ${r1(Y(x))}`).join('L')}"/>`;
      v.forEach((x, i) => { ve += `<circle class="vien" cx="${r1(M(i + 0.5))}" cy="${r1(Y(x))}" r="6" fill="#4AA3FF"/>`; });
    }
    v.forEach((x, i) => {
      const hom = kieu !== 'cot' && (v[i - 1] ?? x + 1) > x && (v[i + 1] ?? x + 1) > x && Y(x) + 30 < tren + H;
      ve += chu(M(i + 0.5), Y(x) + (hom ? 25 : kieu === 'cot' ? -7 : -12), d.hoi === i ? '?' : d.ghi ? viet(x) : '', 'so' + mo(i));
    });
    // Cột thì ghi mốc ở mép cột, đoạn thẳng thì ghi giá trị đại diện ở giữa nhóm
    ve += `<path class="truc" d="M${trai} ${tren - 8}V${tren + H}H${rong - 4}"/>` + (kieu === 'doan' ? v.map((_, i) => [M(i + 0.5), (m[i] + m[i + 1]) / 2]) : m.map((x, i) => [M(i), x])).map(([x, t]) => `<path class="truc" d="M${r1(x)} ${tren + H}v6"/>` + chu(x, tren + H + 25, viet(t))).join('');
    return khung(rong, tren + H + (d.truc ? 54 : 32), ve + (d.truc ? chu(trai + (rong - trai) / 2, tren + H + 48, d.truc) : ''));
  },
  haichieu(d) {
    const dau = Math.max(30, ...d.doc.map(dai)) + 18, S = Math.max(46, ...d.ngang.map((t) => dai(t) + 14), d.o ? 0 : Math.max(...d.doc.map(dai)) + Math.max(...d.ngang.map(dai)) + 44), C = 34, trai = d.chu ? Math.max(dau, dai(d.chu[0]) + 12) : dau, tren = d.chu ? 26 : 2;
    const rong = trai + d.ngang.length * S + 4, cao = tren + (d.doc.length + 1) * C + 4, o = (x, y, w, lop, mau) => `<rect class="${lop}" x="${r1(x)}" y="${y}" width="${r1(w)}" height="${C}"${mau ? ` fill="${mau}"` : ''}/>`;
    let ve = d.chu ? chu(trai + d.ngang.length * S / 2, 18, d.chu[1]) + chu(trai / 2, tren + C / 2 + 6, d.chu[0]) : '';
    d.ngang.forEach((t, j) => { ve += o(trai + j * S, tren, S, 'vien dau-bang', '#FFC48A') + chu(trai + (j + 0.5) * S, tren + 23, t, 'trong'); });
    d.doc.forEach((a, i) => {
      const y = tren + (i + 1) * C;
      ve += o(trai - dau, y, dau, 'vien dau-bang', '#FFC48A') + chu(trai - dau / 2, y + 23, a, 'trong');
      d.ngang.forEach((b, j) => {
        const x = trai + j * S, bo = oHop(d, d.bo, i, j), sang = !bo && oHop(d, d.sang, i, j), t = d.o && laSo(a) && laSo(b) ? raChuoi(tinh(d.o, { a: tinh(a), b: tinh(b) })) : `(${a}, ${b})`;
        ve += o(x, y, S, 'vien ke', sang ? '#FFD23F' : '') + (bo ? `<path class="gach-o" d="M${r1(x + 10)} ${y + 8}L${r1(x + S - 10)} ${y + C - 8}M${r1(x + S - 10)} ${y + 8}L${r1(x + 10)} ${y + C - 8}"/>` : d.trong ? '' : chu(x + S / 2, y + 23, t, sang ? 'trong' : d.sang ? 'mo' : ''));
      });
    });
    return khung(rong, cao, ve, d.cao);
  },
  cay(d) {
    const la = d.nhanh.flatMap(([a, ds]) => ds.map((b) => [a, b])), C = 38, tren = d.chu ? 30 : 6, R1 = Math.max(46, ...d.nhanh.map(([a]) => dai(a) + 20)), R2 = Math.max(46, ...la.map(([, b]) => dai(b) + 20)), X1 = 96, X2 = X1 + R1 + 84, X3 = X2 + Math.max(R2, d.chu ? R2 / 2 + dai(d.chu[1]) / 2 : 0) + 26;
    const kq = la.map(([a, b]) => `(${a}, ${b})`), rong = Math.max(X3 + Math.max(...kq.map(dai), d.chu ? dai('Kết quả') : 0) + 8, 0), cao = tren + la.length * C + 4, mo = (i) => (d.sang && !d.sang.includes(i) ? ' mo' : '');
    const nut = (x, y, w, t, lop, mau) => `<rect class="vien${lop}" x="${x}" y="${r1(y - 15)}" width="${r1(w)}" height="30" rx="9" fill="${mau}"/>` + chu(x + w / 2, y + 7, t, 'trong' + lop);
    const goc = tren + la.length * C / 2, noi = (x, y, x2, y2, lop) => `<path class="gap manh${lop}" stroke="currentColor" d="M${r1(x)} ${r1(y)}L${r1(x2)} ${r1(y2)}"/>`;
    let ve = d.chu ? chu(X1 + R1 / 2, 18, d.chu[0]) + chu(X2 + R2 / 2, 18, d.chu[1]) + chu(X3, 18, 'Kết quả', 'dau') : '', k = 0;
    d.nhanh.forEach(([a, ds]) => {
      const y1 = tren + (k + ds.length / 2) * C, co = ds.some((_, j) => !mo(k + j)) ? '' : ' mo';
      ve += noi(16, goc, X1, y1, co);
      ds.forEach((b, j) => { const y2 = tren + (k + j + 0.5) * C; ve += noi(X1 + R1, y1, X2, y2, mo(k + j)) + nut(X2, y2, R2, b, mo(k + j), '#8CC8F5') + chu(X3, y2 + 7, kq[k + j], 'dau so' + mo(k + j)); });
      ve += nut(X1, y1, R1, a, co, '#FFC48A'); k += ds.length;
    });
    return khung(rong, cao, ve + `<circle class="vien" cx="16" cy="${r1(goc)}" r="8" fill="#FFD23F"/>`, d.cao);
  },
};
