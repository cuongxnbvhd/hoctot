// SOÁT PHƯƠNG TRÌNH TÍCH, PHƯƠNG TRÌNH CÓ ẨN Ở MẪU, BẤT PHƯƠNG TRÌNH, phần riêng của kiem-tra.js.
// Máy giải gốc của câu (ghi trong đề, hoặc ở "pt", hoặc miền tô trên trục số) ra đúng tập nghiệm, rồi so với đáp án, từng lựa chọn, từng dòng giải.
// Phương trình: đưa về một đa thức, tìm mọi nghiệm hữu tỉ, loại nghiệm làm mẫu bằng 0. Bất phương trình: bậc nhất, ra một khoảng số.
// Trường riêng của câu: "dk": "x > 0" điều kiện của bài lời văn;  "gt": "a > b" giả thiết của câu bất đẳng thức, máy thử nhiều số;
//   "cuc": "nho x^2 - 4x + 7" giá trị nhỏ nhất (hay "lon") của một biểu thức bậc hai.
import { bang, cacBien, doc, dungKhong, ps, raChuoi, tinh } from '../app/cong-thuc.js';
import { bienMien } from '../app/khoang.js';
import { noiDung } from '../app/tao-cau.js';

// ---------- Đa thức một ẩn: mảng hệ số từ bậc 0, hệ số là phân số chính xác ----------
const K = ps(0), MOT = [ps(1)];
const cong = (u, v) => ps(u.t * v.m + v.t * u.m, u.m * v.m), nhan = (u, v) => ps(u.t * v.t, u.m * v.m), am = (u) => ps(-u.t, u.m), sosanh = (u, v) => { const d = u.t * v.m - v.t * u.m; return d < 0n ? -1 : d > 0n ? 1 : 0; };
const gon = (p) => { while (p.length && p[p.length - 1].t === 0n) p.pop(); return p; };
const dCong = (p, q, dau = 1) => gon(Array.from({ length: Math.max(p.length, q.length) }, (_, i) => cong(p[i] || K, dau < 0 ? am(q[i] || K) : q[i] || K)));
const dNhan = (p, q) => { const r = Array.from({ length: Math.max(0, p.length + q.length - 1) }, () => K); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] = cong(r[i + j], nhan(a, b)); })); return gon(r); };
const taiX = (p, x) => p.reduceRight((s, a) => cong(nhan(s, x), a), K);

// Biểu thức thành tử, mẫu (hai đa thức). mau: gom mọi đa thức từng đứng ở mẫu, để biết điều kiện xác định
function phan(n, mau) {
  const chia = (a, b) => { if (!b.p.length) throw new Error('chia cho 0'); if (b.p.length > 1) mau.push(b.p); return { p: dNhan(a.p, b.q), q: dNhan(a.q, b.p) }; };
  switch (n.k) {
    case 'bien': return { p: [K, ps(1)], q: MOT };
    case 'ngoac': case 'duong': return phan(n.a, mau);
    case 'am': { const a = phan(n.a, mau); return { p: dNhan(a.p, [ps(-1)]), q: a.q }; }
    case 'ps': return chia(phan(n.a, mau), phan(n.b, mau));
    case 'mu': { const e = Number(tinh(n.b).t), a = phan(n.a, mau); if (!(e >= 0 && e < 9)) throw new Error('số mũ lạ'); let kq = { p: MOT, q: MOT }; for (let i = 0; i < e; i++) kq = { p: dNhan(kq.p, a.p), q: dNhan(kq.q, a.q) }; return kq; }
    case 'hai': {
      const a = phan(n.a, mau), b = phan(n.b, mau);
      if (n.d === ':') return chia(a, b);
      if (n.d === '+' || n.d === '-') return { p: dCong(dNhan(a.p, b.q), dNhan(b.p, a.q), n.d === '-' ? -1 : 1), q: dNhan(a.q, b.q) };
      return { p: dNhan(a.p, b.p), q: dNhan(a.q, b.q) };
    }
    default: { const g = tinh(n); return { p: gon([g]), q: MOT }; }
  }
}
const uoc = (n) => { n = n < 0n ? -n : n; const kq = []; for (let i = 1n; i * i <= n && i < 20000n; i++) if (n % i === 0n) kq.push(i, n / i); return kq; };
// Mọi nghiệm hữu tỉ của đa thức. het: false nghĩa là còn nghiệm vô tỉ, máy không kết luận được
function nghiemDaThuc(p0) {
  let p = p0.slice(); const ds = [];
  const them = (x) => { if (!ds.some((y) => bang(x, y))) ds.push(x); };
  const chiaCho = (x) => { const r = []; let s = K; for (let i = p.length - 1; i > 0; i--) { s = cong(nhan(s, x), p[i]); r[i - 1] = s; } p = r; };
  while (p.length > 1 && p[0].t === 0n) { them(K); p.shift(); }
  for (let co = true; co && p.length > 1;) {
    co = false;
    const m = p.reduce((s, a) => s * a.m, 1n), z = p.map((a) => a.t * (m / a.m)), g = z.reduce((a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }, 0n), w = z.map((a) => a / g);
    tim: for (const a of uoc(w[0])) for (const b of uoc(w[w.length - 1])) for (const d of [1n, -1n]) { const x = ps(d * a, b); if (taiX(p, x).t === 0n) { them(x); chiaCho(x); co = true; break tim; } }
  }
  const [c, b, a] = p, het = p.length < 2 || (p.length === 3 && sosanh(nhan(b, b), nhan(ps(4), nhan(a, c))) < 0);
  return { ds: ds.sort(sosanh), het };
}

// ---------- Một mệnh đề: phương trình, bất phương trình, điều kiện khác ----------
// { k: 'pt', ds, loai, moi } | { k: 'bpt', kh } | { k: 'khac', ds }.  kh: { lo, loLay, hi, hiLay } hoặc null nếu không có số nào
const CA = { lo: null, hi: null, loLay: false, hiLay: false };
function giao(a, b) {
  if (!a || !b) return null;
  const r = { ...a };
  if (b.lo !== null && (r.lo === null || sosanh(b.lo, r.lo) > 0 || (bang(b.lo, r.lo) && !b.loLay))) { r.lo = b.lo; r.loLay = b.loLay; }
  if (b.hi !== null && (r.hi === null || sosanh(b.hi, r.hi) < 0 || (bang(b.hi, r.hi) && !b.hiLay))) { r.hi = b.hi; r.hiLay = b.hiLay; }
  if (r.lo !== null && r.hi !== null) { const s = sosanh(r.lo, r.hi); if (s > 0 || (s === 0 && !(r.loLay && r.hiLay))) return null; }
  return r;
}
const trongKhoang = (kh, x) => !!kh && (kh.lo === null || sosanh(x, kh.lo) > (kh.loLay ? -1 : 0)) && (kh.hi === null || sosanh(x, kh.hi) < (kh.hiLay ? 1 : 0));
const cungDau = (a, la, b, lb) => (a === null || b === null ? a === b : bang(a, b) && la === lb);
const cungKhoang = (a, b) => (!a || !b ? !a && !b : cungDau(a.lo, a.loLay, b.lo, b.loLay) && cungDau(a.hi, a.hiLay, b.hi, b.hiLay));
const cungTap = (a, b) => a.length === b.length && a.every((x) => b.some((y) => bang(x, y)));

export function giaiMenhDe(p) {
  if (/[?']|\/\/|_\|_|~~|~=|he\(|sqrt/.test(p)) return null;
  const n = doc(p);
  if (n.k !== 'qh' || n.ve.some((v) => !v || v.k === 'toado')) return null;
  const an = [...cacBien(n)];
  if (an.length !== 1 || an[0] === 'f') return null;
  const mau = [], hieu = [];
  try { n.dau.forEach((d, i) => { const a = phan(n.ve[i], mau), b = phan(n.ve[i + 1], mau); hieu.push({ d, p: dCong(dNhan(a.p, b.q), dNhan(b.p, a.q), -1), q: dNhan(a.q, b.q) }); }); } catch (e) { return null; }
  const cam = []; for (const m of mau) { const g = nghiemDaThuc(m); if (!g.het) return null; g.ds.forEach((x) => { if (!cam.some((y) => bang(x, y))) cam.push(x); }); }
  const chung = { p: p.trim(), an: an[0], cam, thuong: n.ve.length === 2 && n.ve.some((v) => v.k === 'bien') && n.ve.some((v) => !cacBien(v).size) };      // thuong: đã giải xong, như x = 2
  if (n.dau.every((d) => d === '=')) {
    let ds = null, mu = false;      // mu: còn nghiệm vô tỉ, chỉ dùng được phần điều kiện xác định
    for (const h of hieu) { if (!h.p.length) continue; const g = nghiemDaThuc(h.p); if (!g.het) mu = true; ds = ds ? ds.filter((x) => g.ds.some((y) => bang(x, y))) : g.ds; }
    return { ...chung, k: 'pt', mu, moi: !ds, ds: (ds || []).filter((x) => !cam.some((y) => bang(x, y))), loai: (ds || []).filter((x) => cam.some((y) => bang(x, y))), bac: Math.max(...hieu.map((h) => h.p.length - 1)) };
  }
  if (n.dau.every((d) => d === '!=')) { const g = nghiemDaThuc(hieu[0].p); return g.het ? { ...chung, k: 'khac', ds: g.ds } : null; }
  if (!n.dau.every((d) => /^[<>]=?$/.test(d)) || hieu.some((h) => h.p.length > 2 || h.q.length > 1)) return null;
  let kh = CA;
  for (const { d, p: [b = K, a = K], q: [q] } of hieu) {
    const dau = sosanh(q, K), lon = d[0] === '>', lay = d.length === 2;
    if (a.t === 0n) { const s = sosanh(b, K) * dau; if (!(lon ? s > 0 : s < 0) && !(lay && s === 0)) kh = null; continue; }
    const x = ps(-b.t * a.m, b.m * a.t), duoi = (sosanh(a, K) * dau > 0) === lon;
    kh = giao(kh, duoi ? { ...CA, lo: x, loLay: lay } : { ...CA, hi: x, hiLay: lay });
  }
  return { ...chung, k: 'bpt', kh };
}
// Mọi mệnh đề một ẩn trong một chuỗi (kể cả viết liền bằng =>). coSong: chỉ lấy công thức có dấu ~, trừ điều kiện khác thì luôn lấy
export function cacMenhDe(s, loi = () => {}) {
  const kq = [];
  ('' + s).split('$').forEach((c, i) => { if (i % 2) c.replace(/^\s*~/, '').split('=>').forEach((q) => { if (!/^\s*~/.test(c) && !/!=/.test(q)) return; try { const m = giaiMenhDe(q); if (m) kq.push(m); } catch (e) { loi(`không đọc được "${q}": ${e.message}`); } }); });
  return kq;
}
const chuKhoang = (kh) => { if (!kh) return 'vô nghiệm'; const { lo, hi, loLay, hiLay } = kh; if (lo === null && hi === null) return 'mọi số'; return lo !== null && hi !== null ? `${raChuoi(lo)} ${loLay ? '<=' : '<'} x ${hiLay ? '<=' : '<'} ${raChuoi(hi)}` : lo !== null ? `x ${loLay ? '>=' : '>'} ${raChuoi(lo)}` : `x ${hiLay ? '<=' : '<'} ${raChuoi(hi)}`; };
const chuTap = (ds) => (ds.length ? ds.map(raChuoi).join('; ') : 'vô nghiệm');
export const chuGoc = (g) => (g.k === 'bpt' ? chuKhoang(g.kh) : g.moi ? 'mọi số' : chuTap(g.ds));

// ---------- Gốc của câu ----------
const VIEC = /[Gg]iải|nghiệm|[Tt]ìm|[Đđ]iều kiện|[Kk]hử mẫu|phương trình|trở thành|đưa về/;
const laKho = (m) => m.k === 'bpt' || (m.k === 'pt' && (m.bac > 1 || m.cam.length > 0));      // phương trình bậc nhất thường thì kiem-tra.js lo
export function gocBpt(c) {
  let g = null;
  if (c.pt) { g = cacMenhDe('$~' + c.pt + '$')[0]; if (!g || (!laKho(g) && !c.dk)) return null; } else {
    const ds = cacMenhDe(c.de).filter((m) => m.k !== 'khac' && !m.thuong);
    if (ds.length === 1 && laKho(ds[0]) && VIEC.test(c.de)) g = ds[0];
    else if (!ds.length && c.hinh && c.hinh.mien) { const m = bienMien(c.hinh.mien); g = { k: 'bpt', an: 'x', cam: [], tuHinh: true, kh: { lo: m.loPs, hi: m.hiPs, loLay: m.loLay, hiLay: m.hiLay } }; } else return null;
  }
  if (c.dk && g.k === 'pt') { const dat = (x) => c.dk.split(';').every((d) => dungKhong(d, { [g.an]: x })); g = { ...g, loai: [...g.loai, ...g.ds.filter((x) => !dat(x))], ds: g.ds.filter(dat) }; }
  return g;
}

// ---------- So một mẩu chữ với gốc ----------
const demNghiem = (s) => (/tổng|tích của|cùng d|cùng â|trái dấu/i.test(s) ? null : /vô số nghiệm|mọi số|số nào cũng|với mọi/i.test(s) ? 'moi' : /vô nghiệm|không có nghiệm|không có số nào|không số nào/i.test(s) ? 0 : /hai nghiệm/i.test(s) ? 2 : /ba nghiệm/i.test(s) ? 3 : /nghiệm duy nhất|(?<!là )một nghiệm/i.test(s) ? 1 : (/(\d) nghiệm/.exec(s) || [0, null])[1] && +/(\d) nghiệm/.exec(s)[1]);
const demGoc = (g) => (g.k === 'bpt' ? (!g.kh ? 0 : g.kh.lo === null && g.kh.hi === null ? 'moi' : null) : g.moi ? 'moi' : g.ds.length);
const DKXD = /[Đđ]iều kiện xác định|ĐKXĐ/;
// Lựa chọn, vế ghép: mẩu này có nói đúng tập nghiệm của gốc không. null là máy không xét được
function hopChu(s, g, hoiDk) {
  const ds = cacMenhDe(s).filter((m) => m.an === g.an), dem = demNghiem(s);
  if (hoiDk || (ds.length && ds.every((m) => m.k === 'khac'))) return ds.length && ds.every((m) => m.k === 'khac') ? cungTap(ds.flatMap((m) => m.ds), g.cam) : /mọi/.test(s) ? !g.cam.length : null;
  if (g.mu || ds.some((m) => m.mu)) return null;
  if (g.k === 'bpt') { if (ds.length === 1 && ds[0].k === 'bpt') return cungKhoang(ds[0].kh, g.kh); return !ds.length && dem !== null ? dem === demGoc(g) : null; }
  const pt = ds.filter((m) => m.k === 'pt');
  if (pt.length) { if (pt.length < ds.length) return null; const hop = []; pt.forEach((m) => m.ds.forEach((x) => { if (!hop.some((y) => bang(x, y))) hop.push(x); })); const coHoac = pt.length === 1 && !pt[0].thuong; return cungTap(coHoac ? hop.filter((x) => !g.loai.some((y) => bang(x, y))) : hop, g.ds) && !pt.some((m) => m.moi); }
  if (dem !== null) return dem === demGoc(g);
  const so = [...('' + s).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]); const la = so.length ? so : /^-?\d+(,\d+)?$/.test(s) ? [s] : [];
  try { return la.length ? cungTap(la.map((x) => tinh(x)), g.ds) : null; } catch (e) { return null; }
}
// Dòng giải: không được sinh ra nghiệm lạ. Trả về lời báo nếu sai, null nếu ổn
function dongSai(s, g) {
  for (const m of cacMenhDe(s)) {
    if (m.an !== g.an) continue;
    if (m.k === 'khac') { if (g.k === 'pt' && g.cam.length) { const la = m.ds.filter((x) => !g.cam.some((y) => bang(x, y))); if (la.length) return `"${m.p}" không phải điều kiện của ${g.p}`; } continue; }
    if (g.k === 'bpt') { if (m.k === 'bpt' && !/[Đđ]iều kiện|[Tt]hử|đề cho|không phải|[Ll]oại|thoả mãn/.test(s) && !cungKhoang(m.kh, g.kh)) return `"${m.p}" cho ${chuKhoang(m.kh)}, đáng lẽ ${chuGoc(g)}`; continue; }
    if (m.k === 'bpt') continue;
    if (m.mu && !g.mu) return `"${m.p}" còn nghiệm vô tỉ, còn đề có ${chuGoc(g)}`;
    if (g.mu || (/[Tt]hử|[Kk]hi /.test(s) && m.thuong)) continue;
    const la = m.ds.filter((x) => ![...g.ds, ...g.loai].some((y) => bang(x, y)));
    if (la.length) return `"${m.p}" có nghiệm ${chuTap(la)}, còn đề có ${chuGoc(g)}`;
    if (m.moi !== g.moi) return `"${m.p}" ${m.moi ? 'đúng với mọi số' : 'không đúng với mọi số'}, còn đề có ${chuGoc(g)}`;
    if (!m.ds.length && !m.moi && g.ds.length) return `"${m.p}" vô nghiệm, còn đề có ${chuGoc(g)}`;
  }
  return null;
}
// Một dòng có đủ mọi nghiệm không (dùng cho dòng ghi là sai: thiếu nghiệm cũng là sai)
const dongThieu = (s, g) => { const ds = cacMenhDe(s).filter((m) => m.an === g.an && m.k === 'pt'); if (g.k !== 'pt' || g.mu || !ds.length || ds.some((m) => m.mu)) return false; const co = ds.flatMap((m) => [...m.ds, ...m.loai]); return !ds.some((m) => m.moi) && g.ds.some((x) => !co.some((y) => bang(x, y))); };

const san = (x) => { const q = x.t / x.m; return x.t % x.m !== 0n && x.t < 0n ? q - 1n : q; }, tran = (x) => -san(am(x));
// Số nguyên lớn nhất, nhỏ nhất trong khoảng
const nguyenLon = (kh) => { const s = san(kh.hi); return ps(kh.hi.m === 1n && !kh.hiLay ? s - 1n : s); }, nguyenNho = (kh) => { const s = tran(kh.lo); return ps(kh.lo.m === 1n && !kh.loLay ? s + 1n : s); };

// Trả về null nếu câu không thuộc phần này, true nếu máy đã soát được đáp án, false nếu mới soát được lời giải
export function soatBpt(c, loi) {
  if (c.gt) return soatGt(c, loi);
  if (c.cuc) return soatCuc(c, loi);
  if (c.dang === 'ghep') return soatGhepBpt(c.cap, loi, c.de);
  const g = gocBpt(c);
  if (!g) return null;
  const hoiDk = DKXD.test(c.de), nguoc = /\*\*(?:không|sai)\*\*/i.test(c.de);
  const gLoi = hoiDk && !c.pt && g.k === 'pt' ? { ...g, ds: g.cam, loai: [], mu: false } : g; // đề hỏi điều kiện thì lời giải tìm những số bị loại
  const soat = (ds, ten) => (ds || []).forEach((s) => { if (typeof s !== 'string') return; s.split('\n').forEach((d) => { const t = dongSai(d, gLoi); if (t) loi(`${ten}: ${t}`); }); });
  soat(c.goi_y, 'gợi ý'); soat(c.giai, 'lời giải');
  if (g.k === 'pt' && !hoiDk && c.dang !== 'sap-xep' && !c.pt && c.giai && dongThieu(c.giai.join(' '), g)) loi(`lời giải chưa kể đủ nghiệm ${chuGoc(g)}`);
  if (c.hinh && c.hinh.mien && g.k === 'bpt' && !g.tuHinh) { const m = bienMien(c.hinh.mien); if (!cungKhoang({ lo: m.loPs, hi: m.hiPs, loLay: m.loLay, hiLay: m.hiLay }, g.kh)) loi(`miền tô trên trục số (${c.hinh.mien}) khác nghiệm ${chuGoc(g)}`); }
  if (c.dang === 'chon') {
    const v = [c.dung, ...c.nhieu.map(noiDung)].map((s) => {
      if (c.hoi && g.k === 'pt' && g.ds.length === 1) { const x = [...s.matchAll(/-?\d+(?:,\d+)?(?:\/\d+)?/g)]; return x.length === 1 ? bang(tinh(x[0][0]), tinh(c.hoi, { [g.an]: g.ds[0] })) : null; }
      return hopChu(s, g, hoiDk);
    });
    if (v[0] === null) return false;
    v.forEach((x, i) => { if (x !== null && x !== ((i === 0) !== nguoc)) loi(`lựa chọn "${i ? noiDung(c.nhieu[i - 1]) : c.dung}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}, đề có nghiệm ${chuGoc(g)}`); });
    return v.every((x) => x !== null);
  }
  if (c.dang === 'dien') return soatDien(c, g, loi);
  if (c.dang === 'sap-xep') { soat(c.buoc, 'bước'); return false; }
  if (c.dang === 'tim-loi' && c.dong) {
    soat(c.dong.slice(0, c.sai), 'dòng chưa tới chỗ sai'); soat([c.sua], 'câu sửa');
    c.dong.slice(0, c.sai).forEach((d, i) => { if (dongThieu(d, g)) loi(`dòng ${i + 1} đã thiếu nghiệm trước chỗ sai: ${d}`); });
    const d = c.dong[c.sai], coGi = cacMenhDe(d).some((m) => m.an === g.an);
    const sai = dongSai(d, g) || dongThieu(d, g) || (demNghiem(d) !== null && demNghiem(d) !== demGoc(g)) || (cacMenhDe(d).some((m) => m.k === 'pt' && m.thuong && m.ds.concat(m.loai).some((x) => g.loai.some((y) => bang(x, y)))));
    if (coGi && !sai) loi(`dòng ${c.sai + 1} ghi là sai nhưng vẫn hợp với đề: ${d}`);
    return !!sai;
  }
  if (c.dang === 'dung-sai') {
    let het = true;
    c.cac_y.forEach((y, i) => {
      let v = null;
      if (y.kt) v = g.k === 'pt' && g.ds.length ? g.ds.every((x) => dungKhong(y.kt, { [g.an]: x })) : null;
      else if (DKXD.test(y.c)) v = hopChu(y.c, g, true);
      else if (/là (?:một )?nghiệm/.test(y.c)) { const s = [...y.c.matchAll(/\$([^$~]+)\$/g)].map((m) => m[1]), phu = /không (?:phải )?(?:là )?(?:một )?nghiệm/.test(y.c); try { if (s.length) v = s.every((x) => { const t = tinh(x.replace(/^.*=\s*/, '')); return g.k === 'bpt' ? trongKhoang(g.kh, t) : g.ds.some((z) => bang(z, t)); }) !== phu; } catch (e) { /* để tự soát */ } } else v = hopChu(y.c, g, false);
      if (v === null) het = false; else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`);
    });
    return het;
  }
  return false;
}
function soatDien(c, g, loi) {
  if (g.mu && !DKXD.test(c.de)) return false;
  const so = (x, y) => { if (!bang(x, y)) loi(`đáp số ${c.dap} khác ${raChuoi(y)}, đề có nghiệm ${chuGoc(g)}`); return true; }, thu = (x) => (c.hoi ? tinh(c.hoi, { [g.an]: x }) : x);
  if (c.kieu === 'cap') {
    const m = c.dap.split(';').map((x) => tinh(x)), can = c.hoi && c.hoi.includes(';') && g.ds.length === 1 ? c.hoi.split(';').map((s) => tinh(s, { [g.an]: g.ds[0] })) : g.ds;
    if (g.k !== 'pt') return false;
    if (can.length !== 2 || !can.every((x, i) => bang(x, m[i]))) loi(`đáp số (${c.dap}) khác ${chuTap(can)}`);
    return true;
  }
  const d = tinh(c.dap);
  if (g.k === 'pt') {
    if (/(?:mấy|bao nhiêu) nghiệm/.test(c.de)) return so(d, ps(g.ds.length));
    if (/[Tt]ổng (?:các|hai|ba) nghiệm/.test(c.de)) return so(d, g.ds.reduce(cong, K));
    if (DKXD.test(c.de)) { if (g.cam.length === 1) return so(d, g.cam[0]); return false; }
    if (!g.ds.length) { loi('phương trình vô nghiệm mà đề hỏi số'); return true; }
    if (g.ds.length === 1) return so(d, thu(g.ds[0]));
    if (/nghiệm (?:lớn|dương)/.test(c.de)) return so(d, thu(g.ds[g.ds.length - 1])); if (/nghiệm (?:nhỏ|âm)/.test(c.de)) return so(d, thu(g.ds[0]));
    const cho = /nghiệm là \$?(-?\d+)/.exec(c.de), con = cho && /còn lại|kia/.test(c.de) && g.ds.filter((x) => !bang(x, tinh(cho[1]))); if (con && con.length === 1 && g.ds.length === 2) return so(d, con[0]);
    loi(`đề có các nghiệm ${chuGoc(g)} mà chỉ có một ô điền`); return true;
  }
  const { kh } = g; if (!kh) { loi('bất phương trình vô nghiệm mà đề hỏi số'); return true; }
  if (/lớn nhất|nhiều nhất|tối đa/.test(c.de) && kh.hi !== null) return so(d, thu(nguyenLon(kh)));
  if (/nhỏ nhất|ít nhất|tối thiểu|sớm nhất/.test(c.de) && kh.lo !== null) return so(d, thu(nguyenNho(kh)));
  const tu = /số tự nhiên|số nguyên dương/.exec(c.de);
  if (/[Cc]ó (?:tất cả )?bao nhiêu|[Cc]ó mấy/.test(c.de) && tu && kh.hi !== null) { const h = giao(kh, { ...CA, lo: ps(tu[0] === 'số tự nhiên' ? 0 : 1), loLay: true }); return so(d, h ? ps(nguyenLon(h).t - nguyenNho(h).t + 1n) : K); }
  return false;
}
// "gt": giả thiết như "a > b; c < 0". Thử nhiều bộ số thoả giả thiết: mệnh đề đúng thì bộ nào cũng đúng
function soatGt(c, loi) {
  const gt = c.gt.split(';'), ten = [...new Set(gt.flatMap((s) => [...cacBien(doc(s))]))], bo = [];
  for (let i = 0; i < 6000 && bo.length < 120; i++) { const b = Object.fromEntries(ten.map((t) => [t, ps(Math.floor(Math.random() * 25) - 12, 1 + (i % 3))])); if (gt.every((s) => dungKhong(s, b))) bo.push(b); }
  if (bo.length < 20) { loi(`giả thiết "${c.gt}" ít số thoả quá, không thử được`); return false; }
  const luon = (s) => { const ds = [...('' + s).matchAll(/\$~?([^$]+)\$/g)].map((m) => m[1]).filter((x) => /[<>=]/.test(x) && !/[?]/.test(x)); if (ds.length !== 1) return null; try { return bo.every((b) => dungKhong(ds[0], b)); } catch (e) { return null; } };
  if (c.dang === 'chon') {
    const nguoc = /\*\*(?:không|sai)\*\*/i.test(c.de), v = [c.dung, ...c.nhieu.map(noiDung)].map(luon);
    v.forEach((x, i) => { if (x !== null && x !== ((i === 0) !== nguoc)) loi(`lựa chọn "${i ? noiDung(c.nhieu[i - 1]) : c.dung}" ${i ? 'cũng đúng' : 'KHÔNG đúng'} khi ${c.gt}`); });
    return v.every((x) => x !== null);
  }
  if (c.dang === 'dung-sai') { const v = c.cac_y.map((y) => luon(y.kt ? `$~${y.kt}$` : y.c)); v.forEach((x, i) => { if (x !== null && x !== c.cac_y[i].dung) loi(`ý ${'abcd'[i]} ghi ${c.cac_y[i].dung ? 'đúng' : 'sai'} mà thử số ra ${x ? 'luôn đúng' : 'có lúc sai'}: ${c.cac_y[i].c}`); }); return v.every((x) => x !== null); }
  if (c.dang === 'tim-loi') { c.dong.forEach((d, i) => { const x = luon(d); if (x !== null && i <= c.sai && x === (i === c.sai)) loi(`dòng ${i + 1} ${x ? 'ghi là sai nhưng luôn đúng' : 'cũng sai'} khi ${c.gt}: ${d}`); }); if (luon(c.sua) === false) loi(`câu sửa vẫn sai: ${c.sua}`); return luon(c.dong[c.sai]) === false; }
  return false;
}
// "cuc": giá trị nhỏ nhất, lớn nhất của biểu thức bậc hai
function soatCuc(c, loi) {
  const [, kieu, bt] = /^\s*(nho|lon)\s+(.+)$/.exec(c.cuc) || []; if (!bt) { loi(`"cuc" phải viết như "nho x^2 - 4x + 7"`); return false; }
  const { p } = phan(doc(bt), []); if (p.length !== 3 || (sosanh(p[2], K) > 0) !== (kieu === 'nho')) { loi(`"${bt}" không có giá trị ${kieu === 'nho' ? 'nhỏ' : 'lớn'} nhất`); return true; }
  const x = ps(-p[1].t * p[2].m, p[1].m * p[2].t * 2n), g = c.hoi ? tinh(c.hoi, { x }) : taiX(p, x), la = (s) => { const m = [...('' + s).matchAll(/-?\d+(?:,\d+)?(?:\/\d+)?/g)]; return m.length === 1 ? bang(tinh(m[0][0]), g) : null; };
  if (c.dang === 'dien' && c.kieu !== 'cap') { if (!bang(tinh(c.dap), g)) loi(`đáp số ${c.dap} khác ${raChuoi(g)}`); return true; }
  if (c.dang === 'dien') { const [u, v] = c.dap.split(';').map((s) => tinh(s)); if (!bang(u, taiX(p, x)) || !bang(v, x)) loi(`đáp số (${c.dap}) khác giá trị ${raChuoi(taiX(p, x))} khi x = ${raChuoi(x)}`); return true; }
  if (c.dang === 'chon') { const v = [c.dung, ...c.nhieu.map(noiDung)].map(la); v.forEach((k, i) => { if (k !== null && k !== (i === 0)) loi(`lựa chọn thứ ${i + 1} ${i ? 'cũng đúng' : 'KHÔNG đúng'}, đáng lẽ ${raChuoi(g)}`); }); return v.every((k) => k !== null); }
  return false;
}
// Câu ghép [phương trình hoặc bất phương trình, nghiệm]
function soatGhepBpt(cap, loi, de) {
  const g = cap.map(([a]) => cacMenhDe(a).filter((m) => !m.thuong)[0]);
  if (g.some((m) => !m) || !g.some(laKho)) return null;
  let het = true;
  g.forEach((goc, i) => cap.forEach(([, b], j) => { const v = hopChu(b, goc, DKXD.test(de)); if (v === null) het = false; else if (v !== (i === j)) loi(`${cap[i][0]} và ${b} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`); }));
  return het;
}
// Trên bảng giảng: dòng nào không hợp với phương trình viết trước đó (từ lần xoá bảng) thì báo để tự xem lại. Trả về các nhịp đã lo
export function soatBangBpt(ds, bao, loi) {
  const quen = new Set(), xong = new Set();
  let goc = null;
  ds.forEach(({ n, o }) => {
    if (n.xoa) goc = null;
    for (const s of [n.bang, ...(n.cot || [])].filter(Boolean)) for (const d of s.split('\n')) {
      if (/✗/.test(d)) continue;
      const m = cacMenhDe(d).filter((x) => x.k !== 'khac');
      if (!goc) { const k = m.filter((x) => laKho(x) && !x.thuong); if (k.length) [goc] = k; continue; }
      if (m.some((x) => laKho(x) && !x.thuong) && dongSai(d, goc)) { const moi = m.find((x) => laKho(x) && !x.thuong); bao(`${o}: "${d}" không cùng nghiệm với "${goc.p}" phía trên (${chuGoc(goc)})`); goc = moi; } else { const t = dongSai(d, goc); if (t) bao(`${o}: ${t}`); }
    }
    if (n.hinh && n.hinh.mien) { const m = bienMien(n.hinh.mien), kh = { lo: m.loPs, hi: m.hiPs, loLay: m.loLay, hiLay: m.hiLay }; const tren = cacMenhDe(n.bang || '').filter((x) => x.k === 'bpt'); if (tren.length && !tren.some((x) => cungKhoang(x.kh, kh))) bao(`${o}: miền tô ${n.hinh.mien} khác bất phương trình trên bảng`); if (!goc) goc = { k: 'bpt', an: 'x', cam: [], p: n.hinh.mien, kh }; }
    if (!goc) return;
    quen.add(n);
    if (!n.chon || n.doan) return;
    const v = n.chon.map((s) => hopChu(s, goc, false));
    if (v.every((x) => x !== null)) { xong.add(n); v.forEach((x, k) => { if (x !== (k === n.dung)) loi(`${o}: lựa chọn "${n.chon[k]}" ${x ? 'cũng đúng' : 'KHÔNG đúng'} với "${goc.p}" (${chuGoc(goc)})`); }); }
  });
  return { quen, xong };
}
