// HÌNH PHẲNG: điểm, đoạn, góc, tam giác, tứ giác, vẽ từ dữ liệu. Hình đúng tỉ lệ thật nên cong-cu/kiem-tra.js đo lại được mọi số ghi trên hình.
//   {loai:"phang", diem:{B:"0 0", C:"6 0", A:"B 50 C 60", M:"BC 1/2"}, doan:"ABCA AM", bang:"MB MC|AB AC", goc:[["ABC","50°",1]], vuong:"AHB", do:{AB:"5 cm"}}
// Vị trí điểm:  "2 3" toạ độ | "B 50 4" từ B đi 4 đơn vị theo hướng 50° | "B 50 C 60" đỉnh tam giác dựng trên BC, góc tại B, tại C (số âm thì ở phía dưới)
//               "BC 1/2" chia đoạn BC | "A _ BC" chân đường vuông góc | "AB x CD" giao điểm | "A + BC" đi từ A theo đoạn BC (đỉnh thứ tư của hình bình hành)
// Chữ hoa là điểm có ghi tên, chữ thường là điểm phụ không ghi tên. Còn lại: xem SOAN-BAI.md mục 6.
import { tinh } from './cong-thuc.js';

const so = (s) => { const g = tinh(s); return Number(g.t) / Number(g.m); };
const rad = (g) => (g * Math.PI) / 180;
export const tru = (a, b) => [a[0] - b[0], a[1] - b[1]], dai = (v) => Math.hypot(v[0], v[1]), cheo = (a, b) => a[0] * b[1] - a[1] * b[0], vo = (a, b) => a[0] * b[0] + a[1] * b[1];
const di = (p, v, t) => [p[0] + v[0] * t, p[1] + v[1] * t], dv = (v) => { const d = dai(v) || 1; return [v[0] / d, v[1] / d]; };

export function cacDiem(diem) {
  const P = {}, lay = (t) => { if (!P[t]) throw new Error(`hình: chưa có điểm ${t}`); return P[t]; }, ve = (s) => { if (s.length !== 2) throw new Error(`hình: "${s}" không phải một đoạn`); return tru(lay(s[1]), lay(s[0])); };
  const chu = (s) => /^[A-Za-z]+$/.test(s);
  for (const [ten, viet] of Object.entries(diem)) {
    const [a, b, c, d] = viet.trim().split(/\s+/);
    if (b === '_') { const v = ve(c); P[ten] = di(lay(c[0]), v, vo(tru(lay(a), lay(c[0])), v) / vo(v, v)); }
    else if (b === 'x') { const u = ve(a), v = ve(c); P[ten] = di(lay(a[0]), u, cheo(tru(lay(c[0]), lay(a[0])), v) / cheo(u, v)); }
    else if (b === '+') P[ten] = di(lay(a), ve(c), 1);
    else if (d !== undefined) {
      const [g, k] = [rad(so(b)), rad(so(d))], v = tru(lay(c), lay(a)), ch = Math.sin(k) / Math.sin(g + k);
      P[ten] = di(di(lay(a), v, Math.cos(g) * ch), [-v[1], v[0]], Math.sin(g) * ch);
    } else if (c !== undefined) P[ten] = di(lay(a), [Math.cos(rad(so(b))), Math.sin(rad(so(b)))], so(c));
    else if (chu(a)) P[ten] = di(lay(a[0]), ve(a), so(b));
    else P[ten] = [so(a), so(b)];
    if (!P[ten].every(Number.isFinite)) throw new Error(`hình: không dựng được điểm ${ten}`);
  }
  return P;
}
// "ABCA AM" thành các cặp điểm AB, BC, CA, AM
export const cacDoan = (s) => (s || '').split(/\s+/).filter(Boolean).flatMap((t) => [...t].slice(1).map((x, i) => t[i] + x));
export const gocDo = (P, g) => { const [u, v] = [tru(P[g[0]], P[g[1]]), tru(P[g[2]], P[g[1]])]; return (Math.atan2(Math.abs(cheo(u, v)), vo(u, v)) * 180) / Math.PI; };

export function vePhang(d) {
  const P = cacDiem(d.diem), q = rad(d.xoay || 0), xoay = ([x, y]) => [x * Math.cos(q) - y * Math.sin(q), -(x * Math.sin(q) + y * Math.cos(q))];
  Object.keys(P).forEach((k) => { P[k] = xoay(P[k]); });
  const net = [['', d.doan], ['dut', d.dut], ['xanh', d.xanh], ['cam', d.cam]].flatMap(([lop, s]) => cacDoan(s).map((x) => [lop, x]));
  const thang = cacDoan(d.duong), ds = Object.values(P), kep = (i) => [Math.min(...ds.map((p) => p[i])), Math.max(...ds.map((p) => p[i]))];
  const [x0, x1] = kep(0), [y0, y1] = kep(1), k = Math.min(440 / (x1 - x0 || 1), (d.cao || 220) / (y1 - y0 || 1));
  Object.keys(P).forEach((t) => { P[t] = [(P[t][0] - x0) * k, (P[t][1] - y0) * k]; });
  const bien = [0, (x1 - x0) * k, 0, (y1 - y0) * k], noi = (x, y) => { bien[0] = Math.min(bien[0], x); bien[1] = Math.max(bien[1], x); bien[2] = Math.min(bien[2], y); bien[3] = Math.max(bien[3], y); };
  const r1 = (x) => +x.toFixed(1), ke = (a, b, lop) => `<path class="${lop}" d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}"/>`;
  // Chữ đặt lệch khỏi điểm p một quãng theo hướng v
  const chu = (p, v, xa, t, lop = '') => {
    const u = dv(v), rong = [...t].length * 11.5, x = p[0] + u[0] * (xa + rong / 2 - 5), y = p[1] + u[1] * xa;
    noi(x - rong / 2, y - 13); noi(x + rong / 2, y + 13);
    return `<text class="${lop}" x="${r1(x)}" y="${r1(y + 8)}">${t}</text>`;
  };
  const ten = Object.keys(P).filter((t) => /[A-Z]/.test(t)), tam = [0, 1].map((i) => ds.reduce((s, _, j) => s + Object.values(P)[j][i], 0) / ds.length);
  let ve = (d.to || []).map((s, i) => `<path class="to${i % 2}" d="M${[...s].map((t) => P[t].map(r1).join(' ')).join('L')}z"/>`).join('');
  for (const [g, nhan = '', n = 1] of d.goc || []) {
    const o = P[g[1]], u = dv(tru(P[g[0]], o)), v = dv(tru(P[g[2]], o)), bet = Math.abs(cheo(u, v)) < 1e-6 && vo(u, v) < 0;
    let giua = dv([u[0] + v[0], u[1] + v[1]]); if (bet) giua = u[0] > 0 ? [u[1], -u[0]] : [-u[1], u[0]];
    const quet = bet ? (u[0] > 0 ? 0 : 1) : cheo(u, v) > 0 ? 1 : 0, nua = Math.asin(Math.min(1, Math.abs(cheo(u, giua))));
    const cung = (r) => { const [a, b] = [di(o, u, r), di(o, v, r)]; return `M${r1(a[0])} ${r1(a[1])}A${r} ${r} 0 0 ${quet} ${r1(b[0])} ${r1(b[1])}`; };
    const R = (nua < 0.35 ? 44 : 27) + (n - 1) * 5;
    ve += `<path class="to${(n - 1) % 2} dam" d="${cung(R)}L${r1(o[0])} ${r1(o[1])}z"/>` + Array.from({ length: n }, (_, i) => `<path class="cung" d="${cung(R - i * 5)}"/>`).join('');
    if (nhan) { const nuaChu = [...nhan].length * 5.7; ve += chu(di(o, giua, Math.max(R + 8 + Math.abs(giua[0]) * nuaChu + Math.abs(giua[1]) * 11, nua < 0.5 ? Math.min(130, 10 / Math.sin(nua) + nuaChu * 0.6) : 0)), [0, 1], 0, nhan, 'so'); }
  }
  for (const g of (d.vuong || '').split(/\s+/).filter(Boolean)) {
    const o = P[g[1]], u = dv(tru(P[g[0]], o)), v = dv(tru(P[g[2]], o)), a = di(o, u, 16), b = di(a, v, 16), c = di(o, v, 16);
    ve += `<path d="M${a.map(r1).join(' ')}L${b.map(r1).join(' ')}L${c.map(r1).join(' ')}"/>`;
  }
  thang.forEach((s) => { const v = dv(tru(P[s[1]], P[s[0]])), a = di(P[s[0]], v, -26), b = di(P[s[1]], v, 26); noi(...a); noi(...b); ve += ke(a, b, 'net'); });
  net.forEach(([lop, s]) => { ve += ke(P[s[0]], P[s[1]], 'net ' + lop); });
  (d.bang || '').split('|').forEach((nhom, i) => nhom.trim().split(/\s+/).filter(Boolean).forEach((s) => {
    const [a, b] = [P[s[0]], P[s[1]]], u = dv(tru(b, a)), g = di(a, tru(b, a), 0.5), n = [-u[1], u[0]];
    for (let j = 0; j <= i; j++) { const c = di(g, u, (j - i / 2) * 6); ve += ke(di(c, n, -9), di(c, n, 9), 'dau'); }
  }));
  Object.entries(d.do || {}).forEach(([s, t]) => {
    const [a, b] = [P[s[0]], P[s[1]]], u = dv(tru(b, a)), g = di(a, tru(b, a), 0.5); let n = [-u[1], u[0]]; const phia = vo(n, tru(g, tam));
    if (Math.abs(phia) > 2 ? phia < 0 : n[1] > 0.01 || (Math.abs(n[1]) <= 0.01 && n[0] < 0)) n = [-n[0], -n[1]];
    ve += chu(g, n, 21, t, 'so');
  });
  // Tên điểm nằm ở phía không có nét nào đi ra
  const tatCa = [...thang.flatMap((s) => [s, s[1] + s[0]]), ...net.flatMap(([, s]) => [s, s[1] + s[0]])], phia = { phai: [1, 0], trai: [-1, 0], tren: [0, -1], duoi: [0, 1] };
  [...ten, ...Object.keys(d.chu || {}).filter((t) => !ten.includes(t))].forEach((t) => {
    const huong = tatCa.filter((s) => s[0] === t).flatMap((s) => [dv(tru(P[s[1]], P[t])), ...(thang.includes(s) || thang.includes(s[1] + s[0]) ? [dv(tru(P[t], P[s[1]]))] : [])]);
    const tren = net.concat(thang.map((s) => ['', s])).filter(([, s]) => !s.includes(t) && Math.abs(cheo(tru(P[t], P[s[0]]), dv(tru(P[s[1]], P[s[0]])))) < 0.5 && vo(tru(P[t], P[s[0]]), tru(P[t], P[s[1]])) < 0);
    tren.forEach(([, s]) => huong.push(dv(tru(P[s[1]], P[t])), dv(tru(P[s[0]], P[t]))));
    // Trong 16 hướng, chọn hướng cách xa mọi nét nhất, hơi thiên về phía ngoài hình
    let nhat = null, diemNhat = -9; const ra = dv(tru(P[t], tam));
    for (let i = 0; i < 16; i++) { const v = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)], gan = Math.min(Math.PI, ...huong.map((u) => Math.acos(Math.max(-1, Math.min(1, vo(u, v)))))), diem = Math.min(gan, 1.6) + 0.35 * vo(v, ra) - 0.05 * Math.abs(v[0] * v[1]); if (diem > diemNhat) { diemNhat = diem; nhat = v; } }
    ve += chu(P[t], (d.ben && phia[d.ben[t]]) || nhat, 17, (d.chu && d.chu[t]) || t, 'ten');
  });
  [...ten.filter((t) => !tatCa.some((s) => s[0] === t)), ...(d.cham || '')].forEach((t) => { ve += `<circle cx="${r1(P[t][0])}" cy="${r1(P[t][1])}" r="5.5"/>`; });
  const [a, b, c, e] = [bien[0] - 6, bien[1] + 6, bien[2] - 6, bien[3] + 6].map(Math.round);
  return { rong: b - a, cao: e - c, svg: `<svg viewBox="${a} ${c} ${b - a} ${e - c}">${ve}</svg>` };
}
