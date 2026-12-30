// HÌNH TRỤ, HÌNH NÓN, HÌNH CẦU và khối ghép của lớp 9, vẽ từ dữ liệu, đúng tỉ lệ thật. Nhìn hơi chếch từ trên xuống nên đáy là hình elip, nét khuất vẽ đứt.
//   {loai:"khoi", k:"tru", r:"3", h:"5", do:{r:"3 cm", h:"5 cm"}, cao:180}          một khối
//   {loai:"khoi", phan:[{k:"tru", r:"2", h:"4"}, {k:"vom", r:"2"}], do:{h1:"4 cm", r:"2 cm"}}      khối ghép, kể từ dưới lên trên
//   {loai:"khoi", ds:[{k:"pheu", r:"2", h:"4", chu:"Phễu"}, {k:"tru", r:"2", h:"4", chu:"Ống"}]}    nhiều hình cạnh nhau, cùng tỉ lệ, chu là tên ở dưới
// k:    tru (hình trụ) | non (hình nón, đỉnh ở trên) | pheu (hình nón, đỉnh ở dưới) | cau (hình cầu) | vom (nửa hình cầu úp) | to (nửa hình cầu ngửa)
//       trai-tru, trai-non: hình khai triển của hình trụ (r, h), của hình nón (r, l), "day":false thì bỏ hình tròn đáy
// do:   chữ ghi số đo: r bán kính, d đường kính, h chiều cao, l đường sinh; khối ghép thì thêm số thứ tự của phần (r2, h1), H là chiều cao cả khối
//       trai-tru còn có dai (cạnh dài); trai-non còn có cung (độ dài cung), goc (góc ở tâm)
// ten:  tên điểm: {S:"S", O:"O", A:"A"}. S đỉnh, O tâm đáy dưới (tâm hình cầu), I tâm đáy trên, A và B hai đầu đường kính đáy dưới (bên phải, bên trái), C và D ở đáy trên,
//       H, M và N: tâm và hai điểm đối nhau của mặt cắt; phần thứ hai trở đi thì thêm số: O2, A2
// ben:  đổi hướng chữ của tên điểm: {S:[-1,-0.2]}, thêm số thứ ba là quãng cách: {O:[0,-1,28]}
// doan, dut, cam, xanh: "SA SO" nối hai điểm có trong danh sách trên;   vuong:"SOA" dấu góc vuông;   cham:"O"
// to:   phần tô cam: xq (mặt xung quanh), day (đáy dưới), tren (đáy trên), cat (mặt cắt); khối ghép thêm số: xq2
// quay: true thì tô nửa mặt cắt bên phải, vẽ trục và mũi tên quay tròn;   nam: true thì khối nằm ngang;   ho: true thì miệng hở (không có đáy trên)
// cat:  "1" mặt phẳng cắt hình cầu, cách tâm 1;   nuoc: "3" mực nước trong hình trụ;   bi: [["0,5","1","1"]] viên bi (lệch phải, cao tâm, bán kính)
// trong: [{k:"tru", r:"1", h:"5", y:"0"}] khối nằm bên trong hay chỗ khoét, vẽ nét đứt;  "lo": true thì lỗ khoét thông lên mặt trên
// phac: true là hình phác, máy không đo tỉ lệ
import { tinh } from './cong-thuc.js';

const E = 0.26;      // elip của đáy: bề đứng bằng chừng này bề ngang
const so = (s) => { const g = tinh(String(s)); return Number(g.t) / Number(g.m); };
const r1 = (x) => +x.toFixed(1), dv = ([x, y]) => { const d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
const cung = (cx, cy, rx, ry, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const g = a + (b - a) * i / n; return [cx + rx * Math.cos(g), cy + ry * Math.sin(g)]; });
const PI = Math.PI;
export const caoPhan = (p) => (p.k === 'cau' ? 2 * p.r : p.k === 'vom' || p.k === 'to' ? p.r : p.h);
// Đổi chữ trong dữ liệu ra số: [{ k, r, h, y (đáy ở độ cao nào), so (số thứ tự, phần đầu để trống) }]
export function cacPhan(d) {
  let y = 0;
  return (d.phan || [d]).map((p, i) => { const q = { k: p.k, r: so(p.r), h: p.h === undefined ? 0 : so(p.h), y, so: i ? String(i + 1) : '' }; y += caoPhan(q); return q; });
}

// Một phần: nét liền, nét đứt, miền kín, các điểm có tên. tren, duoi: phần đứng ngay trên, ngay dưới
function vePhan(p, tren, duoi, ho) {
  const { k, r, h, y } = p, net = [], dut = [], day = [], P = {}, e = E * r;
  const vanh = (cy, tu = 0, den = 2 * PI) => cung(0, cy, r, e, tu, den);
  // Đáy trên: phần nằm sau khối đứng bên trên thì khuất
  const dayTren = (cy) => {
    if (!tren) { net.push(vanh(cy)); return; }
    const s = tren.k === 'pheu' || tren.k === 'to' ? 0 : tren.r, khuat = ([a, b]) => Math.abs(a) < s && b > cy - E * Math.sqrt(s * s - a * a) + 1e-9;
    let nhom = null, truoc = null;
    vanh(cy, -PI / 2, 1.5 * PI).forEach((q) => { const t = khuat(q); if (t !== truoc) { nhom = nhom ? [nhom.at(-1)] : []; (t ? dut : net).push(nhom); truoc = t; } nhom.push(q); });
  };
  const nap = (cy, g = 0) => (tren && tren.r === r ? vanh(cy, 2 * PI + g, PI - g) : vanh(cy, g, PI - g));      // mép trên của miền tô: có khối cùng cỡ ngồi lên thì hai miền không chồng nhau
  const dayDuoi = (g = 0) => { if (duoi && duoi.r > r + 1e-9) { net.push(vanh(y, PI, 2 * PI)); dut.push(vanh(y, 0, PI)); return; } net.push(vanh(y, PI - g, 2 * PI + g)); dut.push(vanh(y, g, PI - g)); };
  let vien;
  if (k === 'tru') {
    net.push([[-r, y], [-r, y + h]], [[r, y], [r, y + h]]); if (!duoi || duoi.r !== r) dayDuoi(); dayTren(y + h);
    vien = [...vanh(y, PI, 2 * PI), ...nap(y + h)];
    Object.assign(P, { O: [0, y], I: [0, y + h], A: [r, y], B: [-r, y], C: [r, y + h], D: [-r, y + h] }); day.push(['day', vanh(y)], ['tren', vanh(y + h)]);
  } else if (k === 'non' || k === 'pheu') {
    const up = k === 'non' ? 1 : -1, yd = up > 0 ? y : y + h, yS = up > 0 ? y + h : y, g = Math.asin(Math.min(0.9, e / h)) * up, A = [r * Math.cos(g), yd + e * Math.sin(g)], B = [-A[0], A[1]];      // chỗ đường sinh chạm vào elip
    net.push([[0, yS], A], [[0, yS], B]);
    if (up > 0) dayDuoi(g); else dayTren(yd);
    vien = up > 0 ? [[0, yS], ...vanh(yd, PI - g, 2 * PI + g)] : [[0, yS], ...nap(yd, g)];
    Object.assign(P, { S: [0, yS], O: [0, yd], A, B }); day.push(['day', vanh(yd)]);
  } else {
    const O = [0, k === 'vom' ? y : y + r], tu = k === 'to' ? PI : 0, den = k === 'vom' ? PI : 2 * PI;
    net.push(cung(...O, r, r, tu, den, 72));
    if (k === 'vom') { if (!duoi || duoi.r !== r) dayDuoi(); } else if (k === 'to') dayTren(O[1]); else { net.push(vanh(O[1], PI, 2 * PI)); dut.push(vanh(O[1], 0, PI)); }
    vien = k === 'cau' ? cung(...O, r, r, 0, 2 * PI, 72) : k === 'vom' ? [...cung(...O, r, r, 0, PI, 72), ...vanh(O[1], PI, 2 * PI)] : [...cung(...O, r, r, PI, 2 * PI, 72), ...nap(O[1])];
    Object.assign(P, { O, A: [r, O[1]], B: [-r, O[1]], S: [0, k === 'to' ? y : O[1] + r], T: [0, O[1] - r] }); day.push(['day', vanh(O[1])]);
  }
  const mieng = day.at(-1)[1]; if (ho) day.splice(1);
  const than = k === 'tru' && !tren ? [...vanh(y, PI, 2 * PI), ...vanh(y + h, 2 * PI, PI)] : null;      // tô riêng mặt xung quanh thì chừa đáy trên
  return { net, dut, vien, day, P, than, mieng };
}
// Nửa mặt cắt bên phải trục: hình quay quanh trục thì ra khối
const nuaCat = ({ k, r, h, y }) => (k === 'tru' ? [[0, y], [r, y], [r, y + h], [0, y + h]] : k === 'non' ? [[0, y], [r, y], [0, y + h]] : k === 'pheu' ? [[0, y], [r, y + h], [0, y + h]] : cung(0, k === 'vom' ? y : y + r, r, r, k === 'vom' ? 0 : -PI / 2, k === 'to' ? 0 : PI / 2).concat([[0, k === 'vom' ? y : y + r]]));

// Mọi nét của một hình, còn tính bằng đơn vị thật. chu: [chữ, điểm neo, hướng, quãng cách, lớp]
function duLieu(d) {
  const ra = { net: [], dut: [], cam: [], xanh: [], mien: [], chu: [], cham: [], vuong: [], do: [], P: {} }, D = d.do || {};
  if (d.k === 'trai-tru') {
    const r = so(d.r), h = so(d.h), a = PI * r; ra.net.push([[-a, 0], [a, 0], [a, h], [-a, h], [-a, 0]]); ra.mien.push([(d.to || '').includes('xq') ? 0 : 1, ra.net[0]]);
    if (d.day !== false) [h + r, -r].forEach((y) => { const v = cung(0, y, r, r, 0, 2 * PI, 72); ra.net.push(v); ra.mien.push([(d.to || '').includes('day') ? 0 : 1, v]); });
    if (D.r) { ra.cam.push([[0, h + r], [r, h + r]]); ra.cham.push([0, h + r]); ra.chu.push(D.r.length > 1 ? [D.r, [r, h + r], [1, 0], 12, 'so'] : [D.r, [r / 2, h + r], [0, 1], 15, 'so']); }
    if (D.h) ra.chu.push([D.h, [a, h / 2], [1, 0], 12, 'so']);
    if (D.dai) ra.chu.push([D.dai, [d.day === false ? 0 : -a / 2 - r / 2, 0], [0, -1], 19, 'so']);
    return ra;
  }
  if (d.k === 'trai-non') {
    const r = so(d.r), l = so(d.l), g = PI * r / l, v = cung(0, 0, l, l, -PI / 2 - g, -PI / 2 + g, 72), quat = [[0, 0], ...v, [0, 0]]; ra.net.push(quat); ra.mien.push([(d.to || '').includes('xq') ? 0 : 1, quat]); ra.P.S = [0, 0];
    if (d.day !== false) { const w = cung(0, -l - r, r, r, 0, 2 * PI, 72); ra.net.push(w); ra.mien.push([(d.to || '').includes('day') ? 0 : 1, w]); if (D.r) { ra.cam.push([[0, -l - r], [r, -l - r]]); ra.cham.push([0, -l - r]); ra.chu.push([D.r, [r / 2, -l - r], [0, 1], 15, 'so']); } }
    if (D.l) ra.chu.push([D.l, [v.at(-1)[0] / 2, v.at(-1)[1] / 2], [-v.at(-1)[1], v.at(-1)[0]].map((x, i) => (i ? Math.abs(x) : x)), 17, 'so']);
    if (D.cung) { const i = 58; ra.chu.push([D.cung, v[i], v[i], 18, 'so']); }
    if (D.goc) { ra.chu.push([D.goc, [0, 0], [0, -1], 46, 'so']); ra.cungGoc = g; }
    if (d.ten && d.ten.S) ra.chu.push([d.ten.S, [0, 0], [0, 1], 16, 'ten']);
    return ra;
  }
  const ds = cacPhan(d), cung1 = (t) => (d.to || '').split(/\s+/).includes(t), cuoi = ds.at(-1), H = cuoi.y + caoPhan(cuoi), Rm = Math.max(...ds.map((p) => p.r));
  ds.forEach((p, i) => {
    const v = vePhan(p, ds[i + 1], ds[i - 1], d.ho && i === ds.length - 1), s = p.so;
    ra.net.push(...v.net); ra.dut.push(...v.dut); Object.entries(v.P).forEach(([t, q]) => { ra.P[t + s] = q; });
    if (!d.quay) ra.mien.push([cung1('xq' + s) ? 0 : 1, (cung1('xq' + s) && v.than) || v.vien]);
    if (d.ho && i === ds.length - 1 && !d.nuoc) ra.mien.push([3, v.mieng]);
    v.day.forEach(([t, q]) => { if (cung1(t + s)) ra.mien.push([0, q]); });
    if (d.quay) ra.mien.push([0, nuaCat(p)]);
    if (d.nuoc && p.k === 'tru') { const y = p.y + so(d.nuoc), m = cung(0, y, p.r, E * p.r, 0, PI); ra.mien.push([2, [...cung(0, p.y, p.r, E * p.r, PI, 2 * PI), ...m]]); ra.nuoc = cung(0, y, p.r, E * p.r, 0, 2 * PI); ra.P.N = [p.r, y]; }
  });
  (d.trong || []).forEach((t, i) => {
    const p = { k: t.k, r: so(t.r), h: t.h === undefined ? 0 : so(t.h), y: so(t.y || '0'), so: '' }, v = vePhan(p); let khuat = [...v.net, ...v.dut];
    if (t.lo) { const mieng = cung(0, p.y + p.h, p.r, E * p.r, 0, 2 * PI); khuat = khuat.filter((n) => n.length !== 49 || Math.abs(n[0][1] - mieng[0][1]) > 1e-9); ra.net.push(mieng); }
    ra.dut.push(...khuat); if (cung1('trong')) ra.mien.push([0, v.vien]); Object.entries(v.P).forEach(([x, q]) => { ra.P[x + 't' + (i ? i + 1 : '')] = q; });
  });
  (d.bi || []).forEach(([x, y, r]) => { const [a, b, c] = [x, y, r].map(so); ra.bi = ra.bi || []; ra.bi.push([a, b, c]); });
  if (d.cat !== undefined && ds[0].k === 'cau') {
    const c = so(d.cat), m = Math.sqrt(ds[0].r ** 2 - c * c), [, y0] = ra.P.O, v = (a, b) => cung(0, y0 + c, m, E * m, a, b);
    ra.net.push(v(PI, 2 * PI)); ra.dut.push(v(0, PI)); ra.mien.push([0, v(0, 2 * PI)]); ra.P.H = [0, y0 + c]; ra.P.M = [m, y0 + c]; ra.P.N = [-m, y0 + c];
  }
  // Số đo: bán kính, đường kính kẻ cam ngay trên đáy; chiều cao kẻ xanh ở ngoài; đường sinh ghi cạnh nét
  Object.entries(D).forEach(([t, chu]) => {
    const [, loai, s] = /^([a-zA-Z])(?:1$)?(\d?t?)$/.exec(t) || []; if (!loai) throw new Error(`hình khối: không có số đo "${t}"`);
    if (loai === 'H') { ra.do.push([[Rm, 0], [Rm, H], 1, chu]); return; }
    if (loai === 'N') { ra.do.push([[ra.P.N[0], 0], ra.P.N, 1, chu]); return; }
    const p = s.endsWith('t') ? null : ds[(s || 1) - 1], q = (x) => ra.P[x + s]; if (!q('O')) throw new Error(`hình khối: không có số đo "${t}"`);
    const kieu = p ? p.k : d.trong[0].k, trenMat = kieu === 'tru' && (p ? p === cuoi : true), o = trenMat ? q('I') : q('O'), rr = p ? p.r : so(d.trong[0].r);
    if (loai === 'r' || loai === 'd') {
      const len = trenMat || kieu === 'pheu' || (kieu === 'to' && p === cuoi) || (kieu === 'vom' && ds[ds.indexOf(p) - 1] && ds[ds.indexOf(p) - 1].k === 'pheu') || (d.nam && p && p !== ds[0]), a = loai === 'd' ? [-rr, o[1]] : o; ra.cam.push([a, [rr, o[1]]]); if (loai === 'r') ra.cham.push(o);
      ra.chu.push([chu, [loai === 'd' ? 0 : rr * (kieu === 'cau' || (len && kieu === 'vom') ? 0.3 : 0.5), o[1] + (len ? 1 : -1) * E * rr * (loai === 'd' ? 1 : 0.87)], [0, len ? 1 : -1], 15, 'so']);
    } else if (loai === 'h') {
      const nhon = kieu === 'non' || kieu === 'pheu', y0 = nhon ? Math.min(q('S')[1], q('O')[1]) : p.y, y1 = nhon ? Math.max(q('S')[1], q('O')[1]) : p.y + caoPhan(p);
      if (nhon) ra.dut.push([q('S'), q('O')]);
      const ben = nhon ? -1 : 1; ra.do.push([[ben * (ds.length > 1 ? Rm : rr), y0], [ben * (ds.length > 1 ? Rm : rr), y1], ben, chu, nhon && q('S')]);
    } else if (loai === 'l') { const [a, b] = kieu === 'tru' ? [q('A'), q('C')] : [q('S'), q('A')]; ra.cam.push([a, b]); ra.chu.push([chu, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [Math.abs(b[1] - a[1]), Math.abs(b[0] - a[0]) * (kieu === 'pheu' ? -1 : 1)], 14, 'so']); }
  });
  const lay = (t) => { if (!ra.P[t]) throw new Error(`hình khối: không có điểm ${t}`); return ra.P[t]; }, tachD = (s) => (s || '').split(/\s+/).filter(Boolean).map((x) => x.match(/[A-Z]\d?t?/g).map(lay));
  tachD(d.doan).forEach((x) => ra.net.push(x)); tachD(d.dut).forEach((x) => ra.dut.push(x)); tachD(d.cam).forEach((x) => ra.cam.push(x)); tachD(d.xanh).forEach((x) => ra.xanh.push(x)); tachD(d.vuong).forEach((x) => ra.vuong.push(x)); tachD(d.cham).forEach((x) => ra.cham.push(x[0]));
  const PHIA = { S: [0, 1], T: [0, -1], O: [-1, 0.15], I: [-1, 0.15], A: [1, 0], B: [-1, 0], C: [1, 0.3], D: [-1, 0.3], H: [-1, 0.3], M: [1, 0.3] };
  Object.entries(d.ten || {}).forEach(([t, chu]) => { const huong = d.ben && d.ben[t] ? d.ben[t] : PHIA[t[0]]; ra.chu.push([chu, lay(t), huong, huong[2] || 17, 'ten']); if (/^[OIH]/.test(t)) ra.cham.push(ra.P[t]); });
  if (d.quay) { const y0 = Math.min(0, -E * Rm), v = 0.16 * H + 0.2 * Rm; ra.truc = [[0, y0 - v * 0.55], [0, H + v * 1.5]]; ra.mui = [H + v * 0.95, Rm * 0.42]; }
  return ra;
}

function veMot(d, k) {
  const g = duLieu(d), bien = [1e9, -1e9, 1e9, -1e9], S = ([x, y]) => (d.nam ? [y * k, -x * k] : [x * k, -y * k]), huong = ([x, y]) => (d.nam ? [y, -x] : [x, -y]);
  const noi = ([x, y]) => { bien[0] = Math.min(bien[0], x); bien[1] = Math.max(bien[1], x); bien[2] = Math.min(bien[2], y); bien[3] = Math.max(bien[3], y); };
  const duong = (ds, kin) => { const p = ds.map(S); p.forEach(noi); return 'M' + p.map((q) => q.map(r1).join(' ')).join('L') + (kin ? 'z' : ''); };
  const net = (ds, lop) => ds.map((n) => `<path class="${lop}" d="${duong(n)}"/>`).join('');
  const viet = (p, v, xa, t, lop) => { const u = dv(huong(v)), rong = [...t].length * 11.5, cheo = Math.min(...u.map(Math.abs)) > 0.35, q = xa - 8 + rong / 2 * Math.abs(u[0]) + 10 * Math.abs(u[1]), x = p[0] + u[0] * (cheo ? q : xa + rong / 2 - 5), y = p[1] + u[1] * (cheo ? q : xa); noi([x - rong / 2, y - 13]); noi([x + rong / 2, y + 13]); return `<text class="${lop}"${lop === 'so' && /^[\dπ]*[a-zR]$/.test(t) ? ' style="font-style:italic"' : ''} x="${r1(x)}" y="${r1(y + 8)}">${t}</text>`; };
  let ve = g.mien.map(([m, n]) => `<path class="to${m === 0 ? 0 : 1}"${m === 1 ? ' style="opacity:.13"' : m === 2 ? ' style="opacity:.5"' : m === 3 ? ' style="opacity:.3"' : ''} d="${duong(n, true)}"/>`).join('');
  (g.bi || []).forEach(([x, y, r]) => { const [a, b] = S([x, y]), R = r * k; ve += `<path d="M${r1(a - R)} ${r1(b)}a${r1(R)} ${r1(R)} 0 1 0 ${r1(2 * R)} 0a${r1(R)} ${r1(R)} 0 1 0 ${r1(-2 * R)} 0z" style="fill:#FF9A3D"/>`; });
  ve += net(g.dut, 'dut') + net(g.net, 'net') + (g.nuoc ? `<path class="net" style="stroke:#4AA3FF" d="${duong(g.nuoc)}"/>` : '') + net(g.xanh, 'net xanh') + net(g.cam, 'net cam');
  if (g.cungGoc) ve += `<path class="cung" d="${duong(cung(0, 0, 30 / k, 30 / k, -PI / 2 - g.cungGoc, -PI / 2 + g.cungGoc))}"/>`;
  g.vuong.forEach(([a, o, b]) => { const [A, O, B] = [a, o, b].map(S), u = dv([A[0] - O[0], A[1] - O[1]]), v = dv([B[0] - O[0], B[1] - O[1]]), q = (m, n) => [O[0] + 13 * (m * u[0] + n * v[0]), O[1] + 13 * (m * u[1] + n * v[1])].map(r1).join(' '); ve += `<path d="M${q(1, 0)}L${q(1, 1)}L${q(0, 1)}"/>`; });
  // Đường ghi chiều cao nằm ngoài khối: có vạch chặn hai đầu, kẻ chấm nối tới đỉnh nón
  const xa = {};
  g.do.forEach(([a, b, ben, t, dinh]) => {
    const lui = 15, n = huong([ben, 0]), [A, B] = [a, b].map(S).map((p) => [p[0] + n[0] * lui, p[1] + n[1] * lui]), w = [n[0] * 7, n[1] * 7], ke = (p, q, lop) => { noi(p); noi(q); return `<path class="${lop}" d="M${p.map(r1).join(' ')}L${q.map(r1).join(' ')}"/>`; };
    ve += ke(A, B, 'net xanh') + [A, B].map((p) => ke([p[0] - w[0], p[1] - w[1]], [p[0] + w[0], p[1] + w[1]], 'dau')).join('');
    if (dinh) ve += `<path style="opacity:.55;stroke-width:1.6;stroke-dasharray:3 6" d="M${S(dinh).map(r1).join(' ')}L${(Math.abs(S(dinh)[d.nam ? 0 : 1] - A[d.nam ? 0 : 1]) < 0.5 ? A : B).map(r1).join(' ')}"/>`;
    ve += viet([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], [ben, 0], d.nam ? 18 : 12, t, 'so'); xa[ben] = 1;
  });
  if (g.truc) {
    const [y, r] = g.mui, v = cung(0, y, r, E * r * 1.2, 0.75 * PI, 2.2 * PI, 40), [p, q] = [S(v[38]), S(v[40])], u = dv([q[0] - p[0], q[1] - p[1]]), c = [-u[1], u[0]];
    ve += `<path class="dut" d="${duong(g.truc)}"/><path class="net xanh" d="${duong(v)}"/><path style="fill:#4AA3FF;stroke:#4AA3FF" d="M${[q[0] + u[0] * 11, q[1] + u[1] * 11].map(r1).join(' ')}L${[q[0] + c[0] * 7, q[1] + c[1] * 7].map(r1).join(' ')}L${[q[0] - c[0] * 7, q[1] - c[1] * 7].map(r1).join(' ')}z"/>`;
  }
  g.chu.forEach(([t, p, v, x, lop]) => { ve += viet(S(p), v, x, t, lop); });
  g.cham.forEach((p) => { const [x, y] = S(p); ve += `<circle cx="${r1(x)}" cy="${r1(y)}" r="4.5"/>`; });
  return { ve, bien, S };
}
// Khung của một hình tính bằng đơn vị thật: [trái, phải, dưới, trên]
function coHinh(d) { const g = duLieu({ ...d, do: undefined, ten: undefined }), ds = [...g.net, ...g.dut, ...(g.truc ? [g.truc] : [])].flat().map(([x, y]) => (d.nam ? [y, x] : [x, y])); return [0, 1].map((i) => [Math.min(...ds.map((p) => p[i])), Math.max(...ds.map((p) => p[i]))]); }

export function veKhoi(d) {
  const ds = d.ds || [d], co = ds.map(coHinh), cach = 46;
  const k = Math.min((430 - (ds.length - 1) * cach) / co.reduce((s, [[a, b]]) => s + b - a, 0), (d.cao || 190) / Math.max(...co.map(([, [a, b]]) => b - a)));
  let ve = '', x = 0; const bien = [0, 0, 1e9, -1e9], day = Math.max(...co.map(([, [a]]) => -a * k));      // các hình cùng đứng trên một mặt bàn: tâm đáy ngang nhau, cao bằng nhau thì nhìn cũng bằng nhau
  ds.forEach((h, i) => {
    const m = veMot(h, k), lech = x - m.bien[0], y = -co[i][1][0] * k, xuong = d.ds && !h.nam ? 0 : day - y, rong = h.chu ? [...h.chu].length * 11 : 0, b = m.bien[1] - m.bien[0], them = h.nam ? Math.max(0, (rong - b) / 2) : Math.max(0, rong / 2 + m.bien[0]);
    ve += `<g transform="translate(${r1(lech + them)} ${r1(xuong)})">${m.ve}</g>`;
    bien[2] = Math.min(bien[2], m.bien[2] + xuong); bien[3] = Math.max(bien[3], m.bien[3] + xuong); h.giua = h.nam ? x + them + b / 2 : lech + them; x = Math.max(x + b + them, h.giua + rong / 2); bien[1] = x; if (d.dau && i < ds.length - 1) h.noi = x + cach / 2; x += cach;
  });
  const san = bien[3] + 22; ds.forEach((h) => { if (h.chu) { ve += `<text x="${r1(h.giua)}" y="${r1(san)}">${h.chu}</text>`; bien[3] = Math.max(bien[3], san + 6); } if (h.noi) ve += `<text class="ten" style="font-style:normal" x="${r1(h.noi)}" y="${r1((bien[2] + san) / 2)}">${d.dau}</text>`; });
  const [a, b, c, e] = [bien[0] - 6, bien[1] + 6, bien[2] - 6, bien[3] + 6].map(Math.round);
  return { rong: b - a, cao: e - c, svg: `<svg viewBox="${a} ${c} ${b - a} ${e - c}">${ve}</svg>` };
}
