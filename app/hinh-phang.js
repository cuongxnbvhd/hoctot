// HÌNH PHẲNG VÀ HÌNH KHỐI: điểm, đoạn, góc, tam giác, tứ giác, hình tròn, hình hộp, hình chóp, vẽ từ dữ liệu. Hình đúng tỉ lệ thật nên cong-cu/kiem-tra.js đo lại được mọi số ghi trên hình.
//   {loai:"phang", diem:{B:"0 0", C:"6 0", A:"B 50 C 60", M:"BC 1/2"}, doan:"ABCA AM", bang:"MB MC|AB AC", goc:[["ABC","50°",1]], vuong:"AHB", do:{AB:"5 cm"}}
// Vị trí điểm:  "2 3" toạ độ | "B 50 4" từ B đi 4 đơn vị theo hướng 50° | "B 50 C 60" đỉnh tam giác dựng trên BC, góc tại B, tại C (số âm thì ở phía dưới)
//               "4 0 3" ba số là điểm của hình khối: sang phải 4, vào sâu 0, lên cao 3 (cả hình đều phải viết ba số)
//               "BC 1/2" chia đoạn BC | "A _ BC" chân đường vuông góc | "AB x CD" giao điểm | "A + BC" đi từ A theo đoạn BC (đỉnh thứ tư của hình bình hành)
//               "AB @ OC" chỗ đường thẳng AB gặp đường tròn tâm O qua C, lấy điểm ở phía B; "BA @ OC" là điểm kia, ở phía A
//               "OA o IB" chỗ hai đường tròn gặp nhau, đứng ở O nhìn sang I thì ở bên trái; "IB o OA" là điểm kia
//               "M t OA" tiếp điểm kẻ từ M tới đường tròn tâm O qua A, đứng ở M nhìn sang O thì ở bên trái; "M -t OA" là tiếp điểm bên phải
//               "ngoai ABC" tâm đường tròn ngoại tiếp tam giác ABC | "noi ABC" tâm đường tròn nội tiếp; tiếp điểm trên BC thì viết "I _ BC"
//               "A quay O 60" quay điểm A quanh O một góc 60° ngược chiều kim đồng hồ, số âm thì thuận chiều
//               "ABCDEF": "deu O 90 3" sáu đỉnh của lục giác đều tâm O, đỉnh đầu ở hướng 90°, cách tâm 3, đi ngược chiều kim đồng hồ; "-deu O 90 3" đi thuận chiều
// Đường cong:   tron:"OA" đường tròn tâm O qua A | cung:"A(O)B" cung tâm O từ A tới B ngược chiều kim đồng hồ, "A(-O)B" thì xuôi chiều
//               luoi:"5 3" lưới ô vuông 5 cột 3 hàng, cạnh ô bằng 1, góc dưới bên trái ở gốc 0 0
//               to:["AB(O)", "ABCD (OM)"] miền tô có cạnh là cung; hai mảnh cách nhau bằng dấu cách thì mảnh sau khoét khỏi mảnh trước
//               cung_cam, cung_xanh, cung_dut:"A(O)B (OC)" cung hay cả đường tròn nét cam, xanh, đứt | do_cung:{"A(O)B":"60°"} chữ ghi cạnh cung, phía ngoài
//               ne:true tên điểm tránh cả đường cong, chữ khác và chấm tròn; hình có đường tròn của Toán 9 hình nào cũng ghi
//               mui:"A(-O)B" cung cam có mũi tên ở B, chỉ chiều quay
//               noi:"ABCD(O)" bốn đỉnh theo đúng thứ tự ấy phải cùng nằm trên đường tròn tâm O (chỉ để máy soát)
//               tiep:"AB(OC)" AB phải tiếp xúc với đường tròn tâm O qua C (chỉ để máy soát)
// Chữ hoa là điểm có ghi tên, chữ thường là điểm phụ không ghi tên. Còn lại: xem SOAN-BAI.md mục 6.
import { tinh } from './cong-thuc.js';

const so = (s) => { const g = tinh(s); return Number(g.t) / Number(g.m); };
const rad = (g) => (g * Math.PI) / 180;
const cheo = (a, b) => a[0] * b[1] - a[1] * b[0];
export const tru = (a, b) => a.map((x, i) => x - b[i]), dai = (v) => Math.hypot(...v), vo = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const lech = (a, b) => Math.sqrt(Math.max(0, vo(a, a) * vo(b, b) - vo(a, b) ** 2));      // bằng 0 khi hai đoạn song song
const di = (p, v, t) => p.map((x, i) => x + v[i] * t), dv = (v) => { const d = dai(v) || 1; return [v[0] / d, v[1] / d]; };

// Hai đường tròn tâm A bán kính r, tâm B bán kính s: điểm chung nằm bên trái khi đi từ A sang B
function gapTron(A, r, B, s, ten) {
  const v = tru(B, A), d = dai(v), x = (d * d + r * r - s * s) / (2 * d), h2 = r * r - x * x; if (!(h2 > -1e-9 * r * r)) throw new Error(`hình: ${ten} không gặp nhau`);
  const u = dv(v), h = Math.sqrt(Math.max(0, h2)); return [A[0] + u[0] * x - u[1] * h, A[1] + u[1] * x + u[0] * h];
}
export function cacDiem(diem) {
  const P = {}, lay = (t) => { if (!P[t]) throw new Error(`hình: chưa có điểm ${t}`); return P[t]; }, ve = (s) => { if (s.length !== 2) throw new Error(`hình: "${s}" không phải một đoạn`); return tru(lay(s[1]), lay(s[0])); };
  const chu = (s) => /^[A-Za-z]+$/.test(s);
  for (const [ten, viet] of Object.entries(diem)) {
    const [a, b, c, d] = viet.trim().split(/\s+/);
    if (a === 'ngoai' || a === 'noi') { const [A, B, C] = [...b].map(lay), [x, y, z] = [dai(tru(C, B)), dai(tru(A, C)), dai(tru(B, A))].map((t) => t * t), h = a === 'noi' ? [x, y, z].map(Math.sqrt) : [x * (y + z - x), y * (z + x - y), z * (x + y - z)], t = h[0] + h[1] + h[2]; P[ten] = [0, 1].map((i) => (h[0] * A[i] + h[1] * B[i] + h[2] * C[i]) / t); }
    else if (/^-?deu$/.test(a)) { [...ten].forEach((t, i) => { const g = rad(so(c) + (a === 'deu' ? 360 : -360) * i / ten.length); P[t] = di(lay(b), [Math.cos(g), Math.sin(g)], so(d)); if (!P[t].every(Number.isFinite)) throw new Error(`hình: không dựng được điểm ${t}`); }); continue; }
    else if (b === 'quay') { const v = tru(lay(a), lay(c)), g = rad(so(d)); P[ten] = [lay(c)[0] + v[0] * Math.cos(g) - v[1] * Math.sin(g), lay(c)[1] + v[0] * Math.sin(g) + v[1] * Math.cos(g)]; }
    else if (b === '_') { const v = ve(c); P[ten] = di(lay(c[0]), v, vo(tru(lay(a), lay(c[0])), v) / vo(v, v)); }
    else if (b === 'x') { const u = ve(a), v = ve(c), w = tru(lay(c[0]), lay(a[0])); P[ten] = di(lay(a[0]), u, (vo(w, u) * vo(v, v) - vo(w, v) * vo(u, v)) / lech(u, v) ** 2); }
    else if (b === '@') { const u = dv(ve(a)), r = dai(ve(c)), g = vo(tru(lay(c[0]), lay(a[0])), u), H = di(lay(a[0]), u, g), h2 = r * r - dai(tru(H, lay(c[0]))) ** 2; if (h2 < -1e-9 * r * r) throw new Error(`hình: đường thẳng ${a} không gặp đường tròn ${c}`); P[ten] = di(H, u, Math.sqrt(Math.max(0, h2))); }
    else if (b === 'o') P[ten] = gapTron(lay(a[0]), dai(ve(a)), lay(c[0]), dai(ve(c)), `hai đường tròn ${a}, ${c}`);
    else if (b === 't' || b === '-t') { const M = lay(a), O = lay(c[0]), r = dai(ve(c)), xa = dai(tru(O, M)), m = Math.sqrt(Math.max(0, xa * xa - r * r)); if (xa < r) throw new Error(`hình: ${a} nằm trong đường tròn ${c}, không có tiếp tuyến`); P[ten] = b === 't' ? gapTron(M, m, O, r, ten) : gapTron(O, r, M, m, ten); }
    else if (b === '+') P[ten] = di(lay(a), ve(c), 1);
    else if (d !== undefined) {
      const [g, k] = [rad(so(b)), rad(so(d))], v = tru(lay(c), lay(a)), ch = Math.sin(k) / Math.sin(g + k);
      P[ten] = di(di(lay(a), v, Math.cos(g) * ch), [-v[1], v[0]], Math.sin(g) * ch);
    } else if (c !== undefined && !chu(a)) P[ten] = [so(a), so(b), so(c)];
    else if (c !== undefined) P[ten] = di(lay(a), [Math.cos(rad(so(b))), Math.sin(rad(so(b)))], so(c));
    else if (chu(a)) P[ten] = di(lay(a[0]), ve(a), so(b));
    else P[ten] = [so(a), so(b)];
    if (!P[ten].every(Number.isFinite)) throw new Error(`hình: không dựng được điểm ${ten}`);
  }
  return P;
}
// "ABCA AM" thành các cặp điểm AB, BC, CA, AM
export const cacDoan = (s) => (s || '').split(/\s+/).filter(Boolean).flatMap((t) => [...t].slice(1).map((x, i) => t[i] + x));
export const gocDo = (P, g) => { const [u, v] = [tru(P[g[0]], P[g[1]]), tru(P[g[2]], P[g[1]])]; return (Math.atan2(lech(u, v), vo(u, v)) * 180) / Math.PI; };
// "A(O)BC (OM)" thành từng mảnh, mỗi mảnh là các nét [điểm đầu, điểm cuối, tâm nếu là cung, cả vòng tròn]. kin: nối điểm cuối về điểm đầu
export const cacNet = (s, kin) => (s || '').split(/\s+/).filter(Boolean).map((m) => {
  const vong = /^\(?([A-Za-z])([A-Za-z])\)$/.exec(m); if (vong) return [[vong[2], vong[2], vong[1]]];
  const net = []; let truoc = null, dau = null, tam = '';
  for (const [t] of m.matchAll(/\(-?[A-Za-z]\)|[A-Za-z]/g)) { if (t[0] === '(') { tam = t.slice(1, -1); continue; } if (truoc) net.push([truoc, t, tam]); truoc = t; dau = dau || t; tam = ''; }
  return kin ? [...net, [truoc, dau, tam]] : net;
});

// Số đo (độ) của cung viết trong do_cung: "A(O)B" ngược chiều kim đồng hồ, "A(-O)B" xuôi chiều
export const doCung = (P, m) => { const [[a, b, t]] = cacNet(m)[0], o = P[t.slice(-1)], g = (x) => Math.atan2(P[x][1] - o[1], P[x][0] - o[0]) * 180 / Math.PI, q = t[0] === '-' ? g(a) - g(b) : g(b) - g(a); return a === b ? 360 : (q % 360 + 360) % 360; };

// Đoạn ab có chạy qua ô chữ tâm (x, y), nửa ngang p, nửa cao q không
const cat = (a, b, x, y, p, q) => { let t0 = 0, t1 = 1; for (const [s, e, c, r] of [[a[0], b[0], x, p], [a[1], b[1], y, q]]) { const v = e - s; if (Math.abs(v) < 1e-9) { if (Math.abs(s - c) > r) return false; continue; } const m = (c - r - s) / v, n = (c + r - s) / v; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); } return t0 <= t1; };

export function vePhang(d) {
  const P = cacDiem(d.diem), q = rad(d.xoay || 0), xoay = ([x, y]) => [x * Math.cos(q) - y * Math.sin(q), -(x * Math.sin(q) + y * Math.cos(q))];
  const [cot, hang] = (d.luoi || '0 0').split(' ').map(Number), ke2 = [...Array.from({ length: cot ? cot + 1 : 0 }, (_, i) => [[i, 0], [i, hang]]), ...Array.from({ length: hang ? hang + 1 : 0 }, (_, i) => [[0, i], [cot, i]])].map((x, i) => x.map((p, j) => { P[`l${i}-${j}`] = p; return `l${i}-${j}`; }));
  const chieu = (p) => (p.length > 2 ? [p[0] + p[1] * 0.42, p[2] + p[1] * 0.32] : p);      // hình khối: nhìn chếch từ bên phải và từ trên xuống
  Object.keys(P).forEach((k) => { P[k] = xoay(chieu(P[k])); });
  const net = [['', d.doan], ['dut', d.dut], ['xanh', d.xanh], ['cam', d.cam]].flatMap(([lop, s]) => cacDoan(s).map((x) => [lop, x]));
  const cong = [...(d.tron || '').split(/\s+/).filter(Boolean).map((s) => `(${s})`), ...(d.cung ? [d.cung] : [])], cungMau = [['cam', d.cung_cam], ['xanh', d.cung_xanh], ['dut', d.cung_dut], ['cam', d.mui]].filter(([, s]) => s), mang = (d.to || []).map((s) => cacNet(s, true));
  // Góc quét của một cung, theo chiều đã ghi
  const quetCung = ([a, b, t]) => { const o = P[t.slice(-1)], g = (x) => Math.atan2(P[x][1] - o[1], P[x][0] - o[0]), nguoc = t[0] !== '-', q = nguoc ? g(a) - g(b) : g(b) - g(a); return { o, r: dai(tru(P[a], o)), nguoc, tu: g(a), q: a === b ? 2 * Math.PI : (q % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) }; };
  const mep = [...cong.flatMap((s) => cacNet(s)), ...cungMau.flatMap(([, s]) => cacNet(s)), ...mang.flat()].flat().filter((n) => n[2]).flatMap((n) => { const c = quetCung(n), N = d.ne ? 192 : 48; return Array.from({ length: N + 1 }, (_, i) => { const g = c.tu + (c.nguoc ? -1 : 1) * c.q * i / N; return [c.o[0] + c.r * Math.cos(g), c.o[1] + c.r * Math.sin(g)]; }); });
  const thang = cacDoan(d.duong), ds = [...Object.values(P), ...mep], kep = (i) => [Math.min(...ds.map((p) => p[i])), Math.max(...ds.map((p) => p[i]))];
  const [x0, x1] = kep(0), [y0, y1] = kep(1), k = Math.min(440 / (x1 - x0 || 1), (d.cao || 220) / (y1 - y0 || 1));
  Object.keys(P).forEach((t) => { P[t] = [(P[t][0] - x0) * k, (P[t][1] - y0) * k]; });
  const bien = [0, (x1 - x0) * k, 0, (y1 - y0) * k], noi = (x, y) => { bien[0] = Math.min(bien[0], x); bien[1] = Math.max(bien[1], x); bien[2] = Math.min(bien[2], y); bien[3] = Math.max(bien[3], y); };
  const r1 = (x) => +x.toFixed(1), ke = (a, b, lop) => `<path class="${lop}" d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}"/>`;
  const o = [];      // ô chữ đã đặt: tâm và nửa bề ngang
  // Chữ đặt lệch khỏi điểm p một quãng theo hướng v
  const chu = (p, v, xa, t, lop = '') => {
    const u = dv(v), rong = [...t].length * 11.5, x = p[0] + u[0] * (xa + rong / 2 - 5), y = p[1] + u[1] * xa;
    noi(x - rong / 2, y - 13); noi(x + rong / 2, y + 13); o.push([x, y, rong / 2]);
    return `<text class="${lop}" x="${r1(x)}" y="${r1(y + 8)}">${t}</text>`;
  };
  const cacP = Object.values(P), ten = Object.keys(P).filter((t) => /[A-Z]/.test(t)), tam = [0, 1].map((i) => cacP.reduce((s, p) => s + p[i], 0) / cacP.length);
  const net1 = (n) => {
    if (!n[2]) return `L${P[n[1]].map(r1).join(' ')}`;
    // Cả vòng là hai nửa: khai bán kính hụt một chút thì trình duyệt tự nới cho vừa khít, khai dư dù rất ít là hai nửa lệch tâm
    const c = quetCung(n), vong = n[0] === n[1], r = r1(vong ? c.r - 0.3 : c.r), toi = (x, y, lon) => `A${r} ${r} 0 ${lon} ${c.nguoc ? 0 : 1} ${r1(x)} ${r1(y)}`, [x, y] = P[n[1]];
    return vong ? toi(2 * c.o[0] - x, 2 * c.o[1] - y, 1) + toi(x, y, 1) : toi(x, y, c.q > Math.PI ? 1 : 0);
  };
  const mieng = (net, kin) => `M${P[net[0][0]].map(r1).join(' ')}${net.map(net1).join('')}${kin ? 'z' : ''}`;
  let ve = mang.map((ms, i) => `<path class="to${i % 2}" fill-rule="evenodd" d="${ms.map((m) => mieng(m, true)).join('')}"/>`).join('');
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
  ke2.forEach(([a, b]) => { ve += ke(P[a], P[b], 'cung'); });
  net.forEach(([lop, s]) => { ve += ke(P[s[0]], P[s[1]], 'net ' + lop); });
  cong.flatMap((s) => cacNet(s)).forEach((m) => { ve += `<path class="net" d="${mieng(m)}"/>`; });
  cungMau.forEach(([lop, s]) => cacNet(s).forEach((m) => { ve += `<path class="net ${lop}" d="${mieng(m)}"/>`; }));
  // Đầu mũi tên ở cuối cung: hai nét ngắn xoè ra từ điểm cuối, ngả theo độ cong của cung
  cacNet(d.mui).flat().forEach((n) => { const c = quetCung(n), b = P[n[1]], v = dv(tru(b, c.o)), t = c.nguoc ? [v[1], -v[0]] : [-v[1], v[0]], nga = Math.min(0.5, 8 / c.r) * (c.nguoc ? 1 : -1); [0.5, -0.5].forEach((g) => { const q = Math.PI + g + nga; ve += ke(b, di(b, [t[0] * Math.cos(q) - t[1] * Math.sin(q), t[0] * Math.sin(q) + t[1] * Math.cos(q)], 15), 'net cam'); }); });
  (d.bang || '').split('|').forEach((nhom, i) => nhom.trim().split(/\s+/).filter(Boolean).forEach((s) => {
    const [a, b] = [P[s[0]], P[s[1]]], u = dv(tru(b, a)), g = di(a, tru(b, a), 0.5), n = [-u[1], u[0]];
    for (let j = 0; j <= i; j++) { const c = di(g, u, (j - i / 2) * 6); ve += ke(di(c, n, -9), di(c, n, 9), 'dau'); }
  }));
  // Tên điểm nằm ở phía không có nét nào đi ra
  const tatCa = [...thang.flatMap((s) => [s, s[1] + s[0]]), ...net.flatMap(([, s]) => [s, s[1] + s[0]])], phia = { phai: [1, 0], trai: [-1, 0], tren: [0, -1], duoi: [0, 1], 'tren trai': [-1, -1], 'tren phai': [1, -1], 'duoi trai': [-1, 1], 'duoi phai': [1, 1] };
  const chamTron = [...ten.filter((t) => !tatCa.some((s) => s[0] === t)), ...(d.cham || '')];
  let tenDiem = '';
  [...ten, ...Object.keys(d.chu || {}).filter((t) => !ten.includes(t))].forEach((t) => {
    const huong = tatCa.filter((s) => s[0] === t).flatMap((s) => [dv(tru(P[s[1]], P[t])), ...(thang.includes(s) || thang.includes(s[1] + s[0]) ? [dv(tru(P[t], P[s[1]]))] : [])]);
    const tren = net.concat(thang.map((s) => ['', s])).filter(([, s]) => !s.includes(t) && Math.abs(cheo(tru(P[t], P[s[0]]), dv(tru(P[s[1]], P[s[0]])))) < 0.5 && vo(tru(P[t], P[s[0]]), tru(P[t], P[s[1]])) < 0);
    tren.forEach(([, s]) => huong.push(dv(tru(P[s[1]], P[t])), dv(tru(P[s[0]], P[t]))));
    // Trong 16 hướng, chọn hướng cách xa mọi nét nhất, hơi thiên về phía ngoài hình
    // Tên đặt theo hướng v thì đè lên bao nhiêu đường cong, chữ, chấm tròn
    const vuong = !d.ne ? () => 0 : (v, xa) => { const r = [...((d.chu && d.chu[t]) || t)].length * 5.7 + 1, x = P[t][0] + v[0] * (xa + r - 6), y = P[t][1] + v[1] * xa, de = (a, b, p = 0, q = 0) => Math.abs(a - x) < r + p && Math.abs(b - y) < 11 + q; return (mep.some(([a, b]) => de((a - x0) * k, (b - y0) * k)) ? 1.1 : 0) + (o.some(([a, b, p]) => de(a, b, p, 9)) ? 1.6 : 0) + (net.some(([, e]) => cat(P[e[0]], P[e[1]], x, y, r - 2, 8)) ? 1.1 : 0) + ([...chamTron].some((e) => e !== t && de(...P[e], 6, 6)) ? 1.1 : 0); };
    let nhat = null, diemNhat = -9, xaNhat = 17; const ra = dv(tru(P[t], tam));
    for (const xa of d.ne ? [17, 23, 29] : [17]) for (let i = 0; i < 16; i++) { const v = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)], gan = Math.min(Math.PI, ...huong.map((u) => Math.acos(Math.max(-1, Math.min(1, vo(u, v)))))), diem = Math.min(gan, 1.6) + 0.35 * vo(v, ra) - 0.05 * Math.abs(v[0] * v[1]) - vuong(v, xa) - (xa - 17) * 0.04; if (diem > diemNhat) { diemNhat = diem; nhat = v; xaNhat = xa; } }
    tenDiem += chu(P[t], (d.ben && phia[d.ben[t]]) || nhat, d.ben && d.ben[t] ? 17 : xaNhat, (d.chu && d.chu[t]) || t, 'ten');
  });
  let so = '';
  Object.entries(d.do || {}).forEach(([s, t]) => {
    const [a, b] = [P[s[0]], P[s[1]]], u = dv(tru(b, a)), g = di(a, tru(b, a), 0.5); let n = [-u[1], u[0]]; const phia = vo(n, tru(g, tam));
    if (Math.abs(phia) > 2 ? phia < 0 : n[1] > 0.01 || (Math.abs(n[1]) <= 0.01 && n[0] < 0)) n = [-n[0], -n[1]];
    // Chỗ quen là giữa đoạn, phía ngoài. Đụng nét khác hay chữ khác thì nhích dọc theo đoạn, rồi lùi xa thêm, rồi sang phía kia
    const rong = [...t].length * 11.5 / 2, dung = ([v, xa, m]) => {
      const x = g[0] + u[0] * m * L + v[0] * (xa + rong - 5), y = g[1] + u[1] * m * L + v[1] * xa;
      return o.some(([p, q, r]) => Math.abs(p - x) < r + rong + 1 && Math.abs(q - y) < 20) || mep.some(([p, q]) => Math.abs((p - x0) * k - x) < rong && Math.abs((q - y0) * k - y) < 10) || net.concat(thang.map((e) => ['', e])).some(([, e]) => (e !== s && e !== s[1] + s[0]) && (cat(P[e[0]], P[e[1]], x, y, rong - 1, 8) || cat(P[e[0]], P[e[1]], (x + g[0] + u[0] * m * L) / 2, (y + g[1] + u[1] * m * L) / 2, Math.abs(v[0]) * 9, Math.abs(v[1]) * 6)));
    };
    const L = dai(tru(b, a)), trai = [-n[0], -n[1]], thu = [[n, 21, 0], ...[0.12, -0.12, 0.2, -0.2, 0.27, -0.27].map((m) => [n, 21, m]), [trai, 21, 0], ...[0.12, -0.12, 0.2, -0.2, 0.27, -0.27].map((m) => [trai, 21, m]), [n, 40, 0], [n, 58, 0]];
    const [v, xa, m] = thu.find((c) => !dung(c)) || thu[0]; so += chu(di(g, u, m * L), v, xa, t, 'so');
  });
  // Chữ ghi cạnh cung: ở chính giữa cung, phía ngoài; đụng chữ khác thì trượt dọc theo cung
  Object.entries(d.do_cung || {}).forEach(([s, t]) => {
    const c = quetCung(cacNet(s)[0][0]), cx = [(c.o[0]), (c.o[1])], rong = [...t].length * 11.5 / 2;
    const cho = (m) => { const g = c.tu + (c.nguoc ? -1 : 1) * c.q * (0.5 + m), v = [Math.cos(g), Math.sin(g)]; return [v, di(cx, v, c.r)]; };
    const dung = (m) => { const [v, p] = cho(m), x = p[0] + v[0] * (18 + rong - 5), y = p[1] + v[1] * 18; return o.some(([a, b, r]) => Math.abs(a - x) < r + rong && Math.abs(b - y) < 22) || net.concat(thang.map((e) => ['', e])).some(([, e]) => cat(P[e[0]], P[e[1]], x, y, rong - 1, 9)); };
    const [v, p] = cho([0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24, 0.32, -0.32].find((m) => !dung(m)) || 0); so += chu(p, v, 18, t, 'so');
  });
  ve += so + tenDiem;
  chamTron.forEach((t) => { ve += `<circle cx="${r1(P[t][0])}" cy="${r1(P[t][1])}" r="5.5"/>`; });
  const [a, b, c, e] = [bien[0] - 6, bien[1] + 6, bien[2] - 6, bien[3] + 6].map(Math.round);
  return { rong: b - a, cao: e - c, svg: `<svg viewBox="${a} ${c} ${b - a} ${e - c}">${ve}</svg>` };
}
