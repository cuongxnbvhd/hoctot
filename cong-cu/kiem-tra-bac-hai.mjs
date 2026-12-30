// SOÁT PHƯƠNG TRÌNH BẬC HAI, phần riêng của kiem-tra.js: delta, công thức nghiệm, định lí Viète, phương trình có tham số m.
// Câu nào muốn máy soát thì ghi thêm trường "bh" (học sinh không thấy), máy không tự đoán nên câu của các núi khác giữ nguyên cách soát:
//   "bh": "2x^2 - 5x + 3 = 0"                         phương trình gốc của câu
//   "bh": "nghiem: 2; 5"                              gốc là một phương trình có hai nghiệm ấy (câu lập phương trình, tìm hai số)
//   "bh": "moi: delta < 0"                            câu chọn mà mỗi lựa chọn là một phương trình: lựa chọn đúng phải hợp điều kiện này
//   "bh": "x^2 - 2mx + 3 = 0 | x_1^2 + x_2^2 = 10"    có tham số m: sau dấu | là điều kiện (cách nhau dấu ;) mà m phải làm cho đúng
//   "bh": "ham: 3x^2"                            hàm số y = ax²: máy xét "Khi x = 2 thì y = 12", điểm A(1; 3) thuộc hay không thuộc đồ thị; "ham: ax^2" là chưa biết a
//   "bh": "ham"                                  câu ghép hàm số với giá trị của y (đề có x = -2), hay câu chọn hàm số có dạng y = ax²
//   "hoi": "x_1^2 + x_2^2"    điều đề hỏi, viết theo a, b, c, delta, phay(delta), phay(b), x_1 (nghiệm nhỏ), x_2 (nghiệm lớn), S, P, n (số nghiệm)
//                             "diem: -x + 6" là câu chọn toạ độ các giao điểm
//                             câu có m: để trống là hỏi m, hoặc dem, tong, max, min trên các số m nguyên
// Rồi mọi dòng gợi ý, lời giải, bước giải có Δ, x₁, x₂, x đều được thay số vào mà xét. Câu lời văn dùng "pt" thì phần kiem-tra-bpt.mjs lo đáp số, ở đây chỉ xét thêm các dòng tính Δ.
import { bang, boQua, cacBien, chia, cong, dau, doc as docMoi, nhan, ps, raChuoi, soSanh, tinh, tru } from '../app/cong-thuc.js';
import { congThucTrong, noiDung } from '../app/tao-cau.js';

const KY_HIEU = /delta|x_[12]|phay\(/;
const HE_SO = /~a = [^$]*\$[^$]*\$~b = /;      // dòng kể hệ số: $~a = 2$, $~b = -5$, ...
// Một dòng giải có m phải thử với mấy trăm giá trị m, nên công thức nào đọc rồi thì nhớ lại
const nhoDoc = new Map();
const doc = (s) => { if (!nhoDoc.has(s)) { if (nhoDoc.size > 2000) nhoDoc.clear(); nhoDoc.set(s, docMoi(s)); } return nhoDoc.get(s); };
const SO_SANH = { '=': (h) => h === 0, '!=': (h) => h !== 0, '<': (h) => h < 0, '>': (h) => h > 0, '<=': (h) => h <= 0, '>=': (h) => h >= 0 };
const dungKhong = (q, bien) => { const n = doc(q); if (n.k !== 'qh') throw new Error('điều kiện phải có dấu so sánh'); const g = n.ve.map((x) => tinh(x, bien)); return n.dau.every((d, i) => SO_SANH[d](soSanh(g[i], g[i + 1]))); };
const so = (n) => ps(n), AN = /^[xtuvyz]$/;
const thuTinh = (f, neu = null) => { try { return f(); } catch (e) { if (boQua(e) || /có căn|chưa có giá trị|căn chồng|nhiều căn/.test(e.message)) return neu; throw e; } };
const tachHai = (p) => { const n = doc(p); return n.k === 'qh' && n.dau.length === 1 && n.dau[0] === '=' && n.ve.every(Boolean) ? n.ve : n.k === 'qh' ? null : [n, doc('0')]; };

// Phương trình thành ba hệ số a, b, c (chuyển hết về vế trái). bac: bậc thật; null nếu không phải đa thức bậc hai trở xuống theo chữ an
function heSo(p, an, bien = {}) {
  const ve = tachHai(p); if (!ve) return null;
  return thuTinh(() => {
    const f = (x) => tru(tinh(ve[0], { ...bien, [an]: so(x) }), tinh(ve[1], { ...bien, [an]: so(x) }));
    const c = f(0), u = f(1), v = f(-1), a = tru(chia(cong(u, v), so(2)), c), b = tru(tru(u, a), c), tai = (x) => cong(cong(nhan(a, so(x * x)), nhan(b, so(x))), c);
    if (![2, 3, -5].every((x) => bang(f(x), tai(x)))) return null;
    const phai0 = !cacBien(ve[1]).size && bang(tinh(ve[1]), so(0));
    return { a, b, c, bac: dau(a) ? 2 : dau(b) ? 1 : 0, chuan: phai0 };
  });
}
// Mọi chữ dùng được trong một dòng giải, kèm giá trị. dao: x_1 là nghiệm lớn
function moiTruong({ a, b, c }, dao = false, them = {}) {
  const D = tru(nhan(b, b), nhan(so(4), nhan(a, c))), d = dau(D), nua = chia(b, so(2));
  const e = { ...them, a, b, c, Δ: D, 'b′': nua, 'Δ′': chia(D, so(4)), S: chia(nhan(b, so(-1)), a), P: chia(c, a), n: so(d < 0 ? 0 : d ? 2 : 1) };
  if (d >= 0) { const can = thuTinh(() => tinh('sqrt(D)', { D })); if (can) { const hai = nhan(so(2), a), r = [tru(nhan(b, so(-1)), can), cong(nhan(b, so(-1)), can)].map((x) => chia(x, hai)).sort(soSanh); if (dao) r.reverse(); [e.x_1, e.x_2] = r; e.nghiem = d ? r : [r[0]]; } } else e.nghiem = [];
  return e;
}
function giaiBac2(p, an = 'x', bien = {}) { const h = heSo(p, an, bien); return h && h.bac === 2 ? moiTruong(h, false, bien) : null; }
const co = (ds, x) => ds.some((y) => bang(x, y)), cung = (u, v) => u.every((x) => co(v, x)) && v.every((x) => co(u, x));
const chu = (ds) => (!ds ? '?' : ds.length ? ds.map(raChuoi).join('; ') : 'vô nghiệm');
const nghiemCua = (p, an, bien) => { const h = heSo(p, an, bien); if (!h) return null; if (h.bac === 2) return moiTruong(h).nghiem; return h.bac ? [chia(nhan(h.c, so(-1)), h.b)] : null; };

// Các quan hệ viết sau dấu ~ trong một chuỗi, đã tách theo dấu suy ra
const quanHe = (s) => ('' + s).split('$').flatMap((p, i) => (i % 2 && /^\s*~/.test(p) ? p.replace(/^\s*~/, '').split('=>') : [])).map((q) => q.trim()).filter((q) => q && !/[?']|he\(|~=/.test(q)).filter((q) => { const n = thuDoc(q); return n && n.k === 'qh' && n.ve.every((v) => v && v.k !== 'toado'); });
const thuDoc = (q) => { try { return doc(q); } catch (e) { return null; } };
const donGian = (q) => { const n = doc(q); return n.ve.length >= 2 && n.ve[0].k === 'bien' && AN.test(n.ve[0].v) && n.ve.slice(1).every((v) => !cacBien(v).size) && n.dau.every((d) => d === '='); };      // x = 5, x = 10/2 = 5

// Xét một dòng. tt: { an, goc (môi trường của phương trình gốc), nay (của phương trình đang giải), loai, bien }. Trả về các lời báo
function dongSai(s, tt) {
  const sai = [];
  if (/✗/.test(s)) return sai;
  for (const q of quanHe(s)) {
    const n = doc(q), ten = [...cacBien(n)], e = tt.nay;
    if (!ten.length) { if (thuTinh(() => dungKhong(q, {}), true) === false) sai.push(`"${q}" sai`); continue; }
    if (ten.every((x) => x === tt.an)) {
      if (n.dau.some((d) => d !== '=')) continue;
      const R = tt.goc && tt.goc.nghiem, duoc = R && [...R, ...(tt.loai || [])];
      if (donGian(q)) { const v = thuTinh(() => tinh(n.ve[1])); if (n.ve.slice(2).some((w) => thuTinh(() => !bang(tinh(w), v), false))) sai.push(`"${q}" các vế không bằng nhau`); if (duoc && v && !co(duoc, v)) sai.push(`"${q}" không phải nghiệm, nghiệm là ${chu(R)}`); continue; }
      const h = heSo(q, tt.an); if (!h) continue;
      if (h.bac === 2) { const m = moiTruong(h); if (duoc && m.nghiem && !(m.nghiem.every((x) => co(duoc, x)) && R.every((x) => co(m.nghiem, x)))) sai.push(`"${q}" có nghiệm ${chu(m.nghiem)}, đáng lẽ ${chu(R)}`); if (h.chuan || !tt.nay) tt.nay = m; if (!tt.goc) tt.goc = m; } else if (h.bac === 1 && duoc && !co(duoc, chia(nhan(h.c, so(-1)), h.b))) sai.push(`"${q}" không cho nghiệm nào của đề (${chu(R)})`);
      continue;
    }
    if (!e) continue;
    if (ten.every((x) => x in e)) { if (thuTinh(() => dungKhong(q, dao(e, tt)), true) === false) sai.push(`"${q}" sai: a = ${raChuoi(e.a)}, b = ${raChuoi(e.b)}, c = ${raChuoi(e.c)}, Δ = ${raChuoi(e.Δ)}, nghiệm ${chu(e.nghiem)}`); continue; }
    if (!e.nghiem?.length && ten.some((x) => /^x_/.test(x)) && ten.every((x) => x in e || /^x_/.test(x))) sai.push(`"${q}" nhắc tới nghiệm mà phương trình vô nghiệm`);
  }
  return sai;
}
const dao = (e, tt) => (tt.dao && e.x_1 ? { ...e, x_1: e.x_2, x_2: e.x_1 } : e);

// Một lựa chọn, một vế ghép, một ý có nói đúng về phương trình e không. null là không xét được
const NOI = [[/không có điểm chung|không có điểm nào|vô nghiệm|không có nghiệm|không có số nào|không có số \$x\$ nào/i, (e) => !e.nghiem.length], [/một điểm chung|tiếp xúc|nghiệm kép|một nghiệm duy nhất|đúng một nghiệm/i, (e) => e.nghiem.length === 1], [/hai điểm chung|hai nghiệm phân biệt|có hai nghiệm|hai nghiệm trái dấu/i, (e) => e.nghiem.length === 2], [/trái dấu/i, (e) => e.nghiem.length === 2 && dau(e.P) < 0], [/cùng dấu/i, (e) => e.nghiem.length > 0 && dau(e.P) > 0], [/cùng (?:là số )?dương|đều dương/i, (e) => e.nghiem.length > 0 && dau(e.P) > 0 && dau(e.S) > 0], [/cùng (?:là số )?âm|đều âm/i, (e) => e.nghiem.length > 0 && dau(e.P) > 0 && dau(e.S) < 0]];
function noiDung2(s, e, an) {
  const kq = [], v = [];
  if (!e.nghiem) return null;
  for (const [mau, f] of NOI) if (mau.test(s)) { kq.push(f(e)); }
  for (const q of quanHe(s)) {
    const n = doc(q), ten = [...cacBien(n)];
    if (ten.length === 1 && (ten[0] === an || /^x_[12]$/.test(ten[0])) && n.dau.every((d) => d === '=') && n.ve[0].k === 'bien' && n.ve.slice(1).every((w) => !cacBien(w).size)) { v.push(...n.ve.slice(1).map((w) => tinh(w))); continue; }
    if (ten.length === 2 && ten.every((x) => /^x_/.test(x)) && n.ve.length === 3 && n.ve[0].k === 'bien' && n.ve[1].k === 'bien') { v.push(tinh(n.ve[2])); kq.push(e.nghiem.length === 1); continue; }      // x_1 = x_2 = 3
    if (ten.every((x) => x === an)) { const r = nghiemCua(q, an); if (!r) return null; kq.push(cung(r, e.nghiem)); continue; }
    if (!ten.every((x) => x in e)) { if (ten.every((x) => x in e || /^x_/.test(x))) { kq.push(false); continue; } return null; }
    const thu = [false, true].map((d) => thuTinh(() => dungKhong(q, dao(e, { dao: d })))); if (thu.includes(null)) return null; kq.push(thu.some(Boolean));
  }
  if (!v.length && !kq.length) { const t = s.replace(/\$/g, '').split(/;|\bvà\b/).map((x) => x.trim()); const g = thuTinh(() => (t.every((x) => /^[-\d,/() sqrt+*]+$/.test(x)) ? t.map((x) => tinh(x)) : null)); if (!g) return null; v.push(...g); }
  if (v.length) kq.push(cung(v, e.nghiem));
  return kq.every(Boolean);
}
const giaTriChu = (s) => { const t = [...('' + s).split('$')].filter((_, i) => i % 2); const p = t.length ? t[0].replace(/^\s*~/, '') : (/^-?[\d,/]+/.exec(('' + s).trim()) || [])[0]; if (!p || t.length > 1) return null; const n = thuDoc(p); if (!n) return null; const c = n.k === 'qh' ? n.ve[n.ve.length - 1] : n; return cacBien(c).size ? null : thuTinh(() => tinh(c)); };

// ---------- Có tham số m ----------
// Các giá trị m để thử: từ -40 đến 40, mẫu 1 và 2; riêng khoảng từ -10 đến 10 thì dày hơn, mẫu tới 6
const LUOI = (() => { const k = []; for (let d = 1; d <= 6; d++) { const xa = d > 2 ? 10 : 40; for (let t = -xa * d; t <= xa * d; t++) { const x = ps(t, d); if (Number(x.m) === d) k.push(x); } } return k; })();
const nhoM = new Map();
function giaiM(pt, dks, an) {
  const ma = pt + '|' + dks; if (nhoM.has(ma)) return nhoM.get(ma);
  const moi = LUOI.map((m) => { const h = heSo(pt, an, { m }); return h && h.bac === 2 ? [m, moiTruong(h, false, { m })] : [m, null]; }), dat = (e) => {
    if (!e) return false; const v = [e, dao(e, { dao: true })].map((x) => dks.every((d) => { const ten = [...cacBien(doc(d))]; return ten.every((t) => t in x) && thuTinh(() => dungKhong(d, x), false); })); return v.some(Boolean);
  };
  const kq = { moi, M: moi.filter(([, e]) => dat(e)).map(([m]) => m), dat: (m) => { const h = heSo(pt, an, { m }); return !!h && h.bac === 2 && dat(moiTruong(h, false, { m })); } };
  if (nhoM.size > 400) nhoM.clear(); nhoM.set(ma, kq); return kq;
}
// Dòng giải có m: hoặc đúng với mọi m (Δ = ..., x₁ + x₂ = ...), hoặc đúng tại các giá trị m tìm được
function dongSaiM(s, g) {
  const sai = [];
  if (/✗/.test(s)) return sai;
  const mau = g.moi.filter((_, i) => i % 7 === 0 || i < 5);
  for (const q of quanHe(s)) {
    const ten = [...cacBien(doc(q))]; if (!ten.length || ten.includes(g.an) || !ten.every((t) => t === 'm' || /^(?:Δ′?|b′|x_[12]|[abcSP])$/.test(t))) continue;
    const thu = ([m, e]) => { if (!e || !ten.every((t) => t in e)) return null; const v = [false, true].map((d) => thuTinh(() => dungKhong(q, dao(e, { dao: d })))); return v.includes(null) ? null : v.some(Boolean); };
    const nhieu = mau.map(thu).filter((x) => x !== null); if (nhieu.length > 5 && nhieu.every(Boolean)) continue;
    const tai = g.moi.filter(([m]) => co(g.M, m)).map(thu).filter((x) => x !== null), chiM = ten.join() === 'm';
    if (!tai.length) { if (nhieu.length && !g.M.length) sai.push(`"${q}" không đúng với mọi m`); continue; }
    if (tai.every(Boolean) || (chiM && tai.some(Boolean)) || (chiM && /loại|thoả|nhận/.test(s))) continue;
    if (chiM && /hoặc/.test(s) && quanHe(s).some((k) => k !== q && [...cacBien(doc(k))].join() === 'm' && g.M.some((m) => dungKhong(k, { m })))) continue;      // "m = 2 hoặc m = -3", dòng sau mới loại
    if (chiM && g.M.length > 30 && g.moi.every(([m]) => thuTinh(() => dungKhong(q, { m }), true) || co(g.M, m) || true) && /^m\b/.test(q)) { sai.push(`"${q}" không đúng ở mọi m thoả mãn`); continue; }
    sai.push(`"${q}" không đúng với mọi m, cũng không đúng tại m = ${chu(g.M.slice(0, 3))}`);
  }
  return sai;
}
function soatM(c, pt, dks, an, loi) {
  const g = { ...giaiM(pt, dks, an), an }; dangXet = g.moi.filter(([m, e]) => e && co(g.M, m)).map(([, e]) => e).slice(0, 4);
  const moiDong = (ds, ten) => (ds || []).forEach((s) => ('' + s).split('\n').forEach((d) => dongSaiM(d, g).forEach((t) => loi(`${ten}: ${t}`))));
  moiDong(c.goi_y, 'gợi ý'); moiDong(c.giai, 'lời giải');
  const nguyen = g.M.filter((m) => m.m === 1n), hoi = { dem: () => so(nguyen.length), tong: () => nguyen.reduce(cong, so(0)), max: () => nguyen[nguyen.length - 1], min: () => nguyen[0] }[c.hoi];
  if (c.dang === 'dien') {
    const d = c.dap.split(';').map((x) => tinh(x));
    if (hoi) { const v = hoi(); if ((c.hoi === 'max' && bang(v, so(40))) || (c.hoi === 'min' && bang(v, so(-40))) || (/dem|tong/.test(c.hoi) && (co(nguyen, so(40)) || co(nguyen, so(-40))))) loi('tập m vô hạn, không hỏi vậy được'); else if (!bang(v, d[0])) loi(`đáp số ${c.dap} khác ${raChuoi(v)}`); return true; }
    const M = [...g.M, ...d.filter((x) => g.dat(x) && !co(g.M, x))]; if (!cung(M, d) || M.length !== d.length) loi(`đáp số m = ${c.dap} khác ${chu(M.slice(0, 5))}`); return true;
  }
  const hop = (s) => { if (/không có (?:giá trị )?\$?m|không có giá trị nào/.test(s)) return !g.M.length; if (/mọi/.test(s) && !/\$~/.test(s.replace(/\$~?m\$/g, ''))) return g.moi.every(([m, e]) => !e || co(g.M, m)); const qs = quanHe(s).filter((q) => [...cacBien(doc(q))].join() === 'm'); if (qs.length) { const hoac = /hoặc|;/.test(s) || /\$ và \$~m = /.test(s), f = (m) => { const v = qs.map((q) => dungKhong(q, { m })); return hoac ? v.some(Boolean) : v.every(Boolean); }; return g.moi.every(([m]) => f(m) === co(g.M, m)); } const v = giaTriChu(s); return v ? g.M.length === 1 && bang(g.M[0], v) : null; };
  if (c.dang === 'chon') { const v = [c.dung, ...c.nhieu.map(noiDung)].map((s) => [s, hop(s)]); if (v[0][1] === null) return false; v.forEach(([s, x], i) => { if (x !== null && x !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}, m cần tìm là ${chu(g.M.slice(0, 5))}`); }); return v.every(([, x]) => x !== null); }
  if (c.dang === 'sap-xep') { moiDong(c.buoc, 'bước'); return false; }
  if (c.dang === 'tim-loi') { moiDong(c.dong.slice(0, c.sai), 'dòng chưa tới chỗ sai'); moiDong([c.sua], 'câu sửa'); if (!dongSaiM(c.dong[c.sai], g).length) { return false; } return true; }
  if (c.dang === 'dung-sai') { let het = true; c.cac_y.forEach((y, i) => { if (!y.kt) { het = false; return; } const n = [...cacBien(doc(y.kt))], v = g.moi.filter(([, e]) => e && n.every((t) => t in e)).every(([, e]) => thuTinh(() => dungKhong(y.kt, e), true)); if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`); }); return het; }
  return false;
}

// ---------- Cả câu ----------
function gocCua(bh, an) {
  const ng = /^\s*nghiem:(.+)$/.exec(bh);
  if (ng) { const [u, v = u] = ng[1].split(';').map((x) => tinh(x)); return moiTruong({ a: so(1), b: nhan(cong(u, v), so(-1)), c: nhan(u, v) }); }
  return giaiBac2(bh, an);
}
// Dòng biến đổi biểu thức của hai nghiệm, như "= 8^2 - 2*3 = 58" nối sau x_1^2 + x_2^2: thay hai nghiệm vào mà so. null là không dính tới hai nghiệm, để kiem-tra.js so như thường
let dangXet = [];
const quenGoc = () => { dangXet = []; };
export function bangTaiNghiem(u, v) {
  if (!dangXet.length || ![u, v].some((x) => [...cacBien(x)].some((t) => /^x_/.test(t)))) return null;
  return thuTinh(() => dangXet.every((e) => [e, dao(e, { dao: true })].some((k) => bang(tinh(u, k), tinh(v, k)))));
}
// Khi giảng: phương trình bậc hai gần nhất trên bảng, trừ bảng của câu hỏi giữa giờ. Gọi không có nhịp là quên phương trình cũ
export function nhoBang(n) {
  if (!n) return quenGoc(); if (n.chon) return;
  for (const s of [n.bang, ...(n.cot || [])].filter((x) => x && /\^2/.test(x))) for (const d of s.split('\n')) for (const q of quanHe(d)) { if (/✗/.test(d) || [...cacBien(doc(q))].join() !== 'x') continue; const h = heSo(q, 'x'), e = h && h.bac === 2 && h.chuan && moiTruong(h); if (e) dangXet = e.nghiem && e.nghiem.length ? [e] : []; }
}
const anCua = (p) => [...cacBien(doc(p))].find((x) => AN.test(x)) || 'x';
// Trả về null nếu câu không thuộc phần này, true nếu máy đã soát được đáp án, false nếu mới soát được một phần
export function soatBacHai(c, loi) {
  quenGoc();
  if (!c.bh) { if (KY_HIEU.test(JSON.stringify([c.giai, c.goi_y])) && !c.gt) soatLoiGiai(c, loi); return c.dang === 'ghep' && c.cap.some((x) => KY_HIEU.test(x.join())) ? soatGhepBac2(c, loi) : null; }
  if (c.bh === 'ghep') return soatGhepBac2(c, loi);
  const ham = /^\s*ham(?::(.+))?$/.exec(c.bh); if (ham) return soatHam(c, ham[1] && ham[1].trim(), loi);
  const moi = /^\s*moi:(.+)$/.exec(c.bh);
  if (moi) {
    if (c.dang !== 'chon') { loi('"moi:" chỉ dùng cho câu chọn'); return false; }
    [c.dung, ...c.nhieu.map(noiDung)].forEach((s, i) => { const p = congThucTrong(s), an = p && anCua(p), h = p && heSo(p.replace(/^\s*~/, ''), an), e = h && h.bac === 2 && moiTruong(h), v = !e ? false : moi[1].split(';').every((d) => [...cacBien(doc(d))].every((t) => t in e) && dungKhong(d, e)); if (v !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng hợp' : 'KHÔNG hợp'} với ${moi[1]}`); });
    return true;
  }
  const [pt, dk] = c.bh.split('|').map((x) => x.trim()), an = /^nghiem:/.test(pt) ? (c.an || 'x') : anCua(pt);
  if (dk !== undefined) return soatM(c, pt, dk.split(';').map((x) => x.trim()).filter(Boolean), an, loi);
  const goc = gocCua(pt, an);
  if (!goc) { loi(`"bh" không phải phương trình bậc hai: ${pt}`); return false; }
  if (!goc.nghiem) { loi(`máy không tính được nghiệm của ${pt}`); return false; }
  if (goc.nghiem.length) dangXet = [goc];
  // Bài giải được đặt x₁ là nghiệm nào cũng được: thử cả hai cách, lấy cách ít lỗi hơn
  const chay = (ds, daoLai) => { const tt = { an, goc, nay: goc, dao: daoLai, loai: [] }; return ds.flatMap(([ten, s]) => ('' + s).split('\n').flatMap((d) => dongSai(d, tt).map((t) => `${ten}: ${t}`))); };
  const it = (ds) => { const v = [false, true].map((d) => chay(ds, d)); return v[0].length <= v[1].length ? v[0] : v[1]; };
  const dong = [...(c.goi_y || []).map((s) => ['gợi ý', s]), ...(c.giai || []).map((s) => ['lời giải', s])];
  it(dong).forEach(loi);
  if (c.dang === 'dien') {
    const d = c.dap.split(';').map((x) => tinh(x)), hoi = c.hoi ? c.hoi.split(';').map((h) => thuTinh(() => tinh(h, goc))) : d.length === 2 ? [goc.x_1, goc.x_2] : /nghiệm (?:lớn|dương)/i.test(c.de) ? [goc.x_2] : /nghiệm (?:nhỏ|âm)/i.test(c.de) ? [goc.x_1] : goc.nghiem.length === 1 ? [goc.x_1] : null;
    if (!hoi || hoi.some((h) => !h)) { loi(`đề không nói rõ hỏi gì, ghi thêm "hoi" (nghiệm: ${chu(goc.nghiem)})`); return false; }
    if (hoi.length !== d.length || !hoi.every((h, i) => bang(h, d[i]))) loi(`đáp số ${c.dap} khác ${hoi.map(raChuoi).join('; ')}`);
    return true;
  }
  const diem = /^diem:(.+)$/.exec(c.hoi || '');      // toạ độ các giao điểm, y tính theo biểu thức ghi sau "diem:"
  if (diem && c.dang === 'chon') { [c.dung, ...c.nhieu.map(noiDung)].forEach((s, i) => { const d = [...s.matchAll(DIEM)].map((m) => [tinh(m[1]), tinh(m[2])]), v = d.length === goc.nghiem.length && cung(d.map(([u]) => u), goc.nghiem) && d.every(([u, y]) => bang(tinh(diem[1], { [an]: u }), y)); if (v !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}, hoành độ là ${chu(goc.nghiem)}`); }); return true; }
  if (c.dang === 'chon') {
    const nguoc = /\*\*(?:không|sai)\*\*/i.test(c.de), h = c.hoi && tinh(c.hoi, goc), v = [c.dung, ...c.nhieu.map(noiDung)].map((s) => [s, h ? ((x) => x && bang(x, h))(giaTriChu(s)) : noiDung2(s, goc, an)]);
    if (v[0][1] === null) return false;
    v.forEach(([s, x], i) => { if (x !== null && x !== ((i === 0) !== nguoc)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}: nghiệm ${chu(goc.nghiem)}${h ? `, đề hỏi ${raChuoi(h)}` : ''}`); });
    return v.every(([, x]) => x !== null);
  }
  if (c.dang === 'ghep') { const v = c.cap.map(([x]) => tinh(congThucTrong(x), goc)); c.cap.forEach(([x], i) => c.cap.forEach(([, y], j) => { if (bang(v[i], giaTriChu(y)) !== (i === j)) loi(`${x} và ${y} ${i === j ? 'KHÔNG bằng nhau' : 'cũng ghép được'}`); })); return true; }
  if (c.dang === 'sap-xep') { it(c.buoc.map((s) => ['bước', s])).forEach(loi); return false; }
  if (c.dang === 'tim-loi' && c.dong) {
    const truoc = c.dong.slice(0, c.sai).map((s) => ['dòng chưa tới chỗ sai', s]); it(truoc).forEach(loi); it([['câu sửa', c.sua]]).forEach(loi);
    const n = it(truoc).length, sai = c.dong[c.sai]; let hong = it([...truoc, ['', sai]]).length > n;
    // Dòng chỉ có Δ, x₁, x₂, a, b, c mà quan hệ nào cũng đúng thì không thể là dòng sai
    if (!hong && !NOI.some(([m]) => m.test(sai))) { const qs = quanHe(sai); if (qs.length && qs.every((q) => { const n = [...cacBien(doc(q))]; return n.some((x) => x !== an) && n.every((x) => x in goc) && [false, true].some((d) => thuTinh(() => dungKhong(q, dao(goc, { dao: d })), false)); })) { loi(`dòng ${c.sai + 1} ghi là sai nhưng tính ra vẫn đúng: ${sai}`); return true; } }
    // Dòng biến đổi biểu thức của hai nghiệm: nối các vế lại, dòng trước chỗ sai phải đúng, dòng sai phải lệch
    let cuoi = null; const lech = c.dong.slice(0, c.sai + 1).map((s) => { let v = false; s.split('$').forEach((p, i) => { if (!(i % 2) || /~/.test(p)) return; const n = thuDoc(p); if (!n || n.k !== 'qh') return; const ve = n.ve[0] ? n.ve : [cuoi, ...n.ve.slice(1)]; if (!ve[0]) return; for (let k = 1; k < ve.length; k++) if (bangTaiNghiem(ve[0], ve[k]) === false) v = true; cuoi = ve[0]; }); return v; });
    lech.slice(0, -1).forEach((v, i) => { if (v) loi(`dòng ${i + 1} đứng trước dòng sai mà đã sai: ${c.dong[i]}`); }); if (lech[c.sai]) hong = true;
    if (!hong) { const v = noiDung2(sai, goc, an); if (v === false) hong = true; else if (v === true) loi(`dòng ${c.sai + 1} ghi là sai nhưng vẫn hợp với đề: ${sai}`); else return false; }
    return hong;
  }
  if (c.dang === 'dung-sai') {
    let het = true;
    c.cac_y.forEach((y, i) => { const v = y.kt ? [false, true].some((d) => { const e = dao(goc, { dao: d }), n = [...cacBien(doc(y.kt))]; return n.every((t) => t in e) && thuTinh(() => dungKhong(y.kt, e), false); }) : noiDung2(y.c, goc, an); if (v === null) het = false; else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`); });
    return het;
  }
  return false;
}
// ---------- Hàm số y = ax² ----------
const DIEM = /\$\s*~?\s*[A-Z]?\((-?[^;$()]*(?:\([^)]*\))?[^;$()]*);([^$]*)\)\s*\$/g;
function soatHam(c, ham, loi) {
  const so1 = (p, chu) => { const m = [...('' + p).matchAll(new RegExp(`\\$~${chu} = ([^$=]+)\\$`, 'g'))]; return m.filter((x) => !/[a-z](?!qrt|rt)/.test(x[1].replace(/sqrt/g, ''))).map((x) => tinh(x[1])); }, veHam = (p) => { const q = congThucTrong(p); return q && /^\s*~?\s*y = /.test(q) ? q.replace(/^\s*~?\s*y = /, '') : null; };
  if (!ham) {
    if (c.dang === 'chon') { [c.dung, ...c.nhieu.map(noiDung)].forEach((s, i) => { const v = veHam(s), h = v && thuTinh(() => { try { return heSo(v, 'x'); } catch (e) { return null; } }), d = !!h && h.bac === 2 && !dau(h.b) && !dau(h.c); if (d !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng có' : 'KHÔNG có'} dạng y = ax²`); }); return true; }
    const x = so1(c.de, 'x')[0]; if (c.dang !== 'ghep' || !x) { loi('"bh": "ham" cần câu ghép có x = ... trong đề'); return false; }
    const v = c.cap.map(([a]) => tinh(veHam(a), { x })); c.cap.forEach(([a], i) => c.cap.forEach(([, b], j) => { if (bang(v[i], giaTriChu(b)) !== (i === j)) loi(`${a} và ${b} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`); })); return true;
  }
  // Chưa biết a: đề cho một cặp x, y; hỏi a, hoặc hỏi y tại một x khác
  if (ham === 'ax^2') { const d = [...c.de.matchAll(DIEM)].map((m) => [tinh(m[1]), tinh(m[2])])[0], xs = so1(c.de, 'x'), ys = so1(c.de, 'y'), [x, y] = d || [xs.shift(), ys[0]]; if (!x || !y) { loi('đề không cho đủ một cặp x, y'); return false; } const a = chia(y, nhan(x, x)), v = xs.length ? nhan(a, nhan(xs[0], xs[0])) : a; if (c.dang !== 'dien') return false; if (!bang(v, tinh(c.dap))) loi(`đáp số ${c.dap} khác ${raChuoi(v)}`); return true; }
  const f = (x) => tinh(ham, { x });
  if (c.dang === 'dien') { const x = so1(c.de, 'x').pop(); if (!x) { loi('đề không có x = ...'); return false; } if (!bang(f(x), tinh(c.dap))) loi(`đáp số ${c.dap} khác ${raChuoi(f(x))}`); return true; }
  const dung = (s) => {
    const d = [...s.matchAll(DIEM)].map((m) => [tinh(m[1]), tinh(m[2])]), khong = /không (?:thuộc|nằm trên|đi qua)|khác nhau/.test(s), x = so1(s, 'x'), y = so1(s, 'y');
    if (d.length) return d.every(([u, v]) => bang(f(u), v)) !== khong;
    if (x.length === 1 && y.length === 1) return bang(f(x[0]), y[0]); if (x.length === 2 && /cùng một|khác nhau/.test(s)) return bang(f(x[0]), f(x[1])) !== khong; return null;
  };
  if (c.dang === 'chon') { const nguoc = /\*\*không\*\*/i.test(c.de), v = [c.dung, ...c.nhieu.map(noiDung)].map((s) => [s, dung(s)]); if (v[0][1] === null) return false; v.forEach(([s, x], i) => { if (x !== null && x !== ((i === 0) !== nguoc)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'} với y = ${ham}`); }); return v.every(([, x]) => x !== null); }
  if (c.dang === 'dung-sai') { let het = true; c.cac_y.forEach((y, i) => { const v = y.kt ? thuTinh(() => dungKhong(y.kt, {})) : dung(y.c); if (v === null) het = false; else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`); }); return het; }
  return false;
}
// Câu không ghi "bh" (bài lời văn có "pt"): phương trình bậc hai có vế phải bằng 0 trong lời giải là gốc cho các dòng tính Δ sau nó
function soatLoiGiai(c, loi) {
  const thu = (d) => { const tt = { an: 'x', goc: null, nay: null, dao: d }; return [['lời giải', c.giai], ['gợi ý', c.goi_y]].flatMap(([ten, ds]) => (ds || []).flatMap((s) => ('' + s).split('\n').flatMap((x) => { if (quanHe(x).some((q) => { const n = doc(q); return [...cacBien(n)].join() === 'x' && heSo(q, 'x')?.bac === 2; })) { tt.goc = null; tt.nay = null; } return dongSai(x, tt).map((t) => `${ten}: ${t}`); }))); }, v = [thu(false), thu(true)];
  (v[0].length <= v[1].length ? v[0] : v[1]).forEach(loi);
}
function soatGhepBac2(c, loi) {
  const e = c.cap.map(([a]) => { const p = congThucTrong(a); return p && giaiBac2(p.replace(/^\s*~/, ''), anCua(p)); });
  if (e.some((x) => !x || !x.nghiem)) return false;
  let het = true;
  e.forEach((goc, i) => c.cap.forEach(([, b], j) => { const v = noiDung2(b, goc, 'x'); if (v === null) het = false; else if (v !== (i === j)) loi(`${c.cap[i][0]} và ${b} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`); }));
  return het;
}
// Bài parabol và đường thẳng: điểm trong đề phải thuộc parabol, mọi dòng tìm a phải đúng, tung độ và giao điểm phải hợp cả parabol lẫn đường thẳng của đề.
// Dòng cuối của bài mẫu là câu kết luận nêu hai giao điểm. Thiếu dòng nào cần có, hay viết khác khuôn nên không đọc được, thì báo lỗi
function soatParabol(de, ham, mau, loi) {
  const f = (x) => tinh(ham, { x }), a = f(so(1)), diem = (s) => [...s.matchAll(DIEM)].map((m) => [tinh(m[1]), tinh(m[2])]), bangDiem = (p, q) => bang(p[0], q[0]) && bang(p[1], q[1]);
  const thang = /đường thẳng[^$]*\$~y = ([^$]+)\$/.exec(de), cho = diem(de), dong = mau.flatMap((s) => s.split('\n')), hoanh = [], thay = { a: 0, ham: 0 };
  if (!thang) return loi('đề phải có "đường thẳng ... $~y = ...$" thì máy mới soát được giao điểm');
  const ca = ([x, y]) => bang(f(x), y) && bang(tinh(thang[1], { x }), y);
  if (cho.length !== 1 || !bang(f(cho[0][0]), cho[0][1])) loi(`đề phải cho đúng một điểm thuộc parabol y = ${ham}`);
  dong.forEach((s, i) => {
    quanHe(s).forEach((q) => {
      if ([...cacBien(doc(q))].join() === 'a') { if (/^a = [^=]+$/.test(q)) thay.a++; if (!dungKhong(q, { a })) loi(`không đúng với y = ${ham}: ${s}`); }
      else if (/parabol/.test(s) && /^y = /.test(q)) { thay.ham++; if (![1, 2, -3].every((x) => bang(tinh(q.slice(4), { x: so(x) }), f(so(x))))) loi(`khác parabol y = ${ham}: ${s}`); }
    });
    const tung = /\$~?x(?: = |\$ bằng \$?)(-?[\d,/]+)\$? thì \$~y = ([^$]+)\$/.exec(s);
    if (tung) { const x = tinh(tung[1]); hoanh.push(x); if (!tung[2].split(' = ').every((v) => ca([x, tinh(v)]))) loi(`tung độ sai: ${s}`); }
    if (i < dong.length - 1 && !diem(s).every((p) => bangDiem(p, cho[0]))) loi(`điểm không phải điểm đề cho: ${s}`);
  });
  if (!thay.a || !thay.ham) loi('bài mẫu phải có dòng "a = số" và câu nêu lại công thức của parabol');
  const giao = diem(dong[dong.length - 1]), hai = (x) => x.length === 2 && !bang(x[0], x[1]);
  if (!hai(hoanh)) loi('bài mẫu phải tính tung độ cho đủ hai hoành độ khác nhau, viết kiểu "Với $x$ bằng 2 thì $~y = ... = 8$"');
  if (!hai(giao.map((p) => p[0])) || !giao.every(ca)) loi('câu kết luận phải nêu đủ hai giao điểm, điểm nào cũng thuộc cả parabol lẫn đường thẳng');
}
// Phương trình có m: đề phải chép đúng phương trình và điều kiện ở "bh", thay m của câu a vào phải ra phương trình của mục trước
function soatDeM(de, bh, loi) {
  const co = bh.find((x) => x && x.includes('|')); if (!co) return;
  const [pt, dk] = co.split('|').map((x) => x.trim()), m = /khi \$~m = ([^$]+)\$/.exec(de); [pt, ...dk.split(';').map((x) => x.trim())].filter((x) => x && !de.includes(x)).forEach((x) => loi(`đề không có "${x}" như ở "bh"`));
  const u = m && heSo(pt, 'x', { m: tinh(m[1]) }), v = heSo(bh[0], 'x'); if (!u || !['a', 'b', 'c'].every((k) => bang(u[k], v[k]))) loi(`thay m của câu a vào đề không ra ${bh[0]}`);
}
// Bài giải mẫu của bài vở: đề có "bh" thì soát trọn, đề có "pt" thì chỉ soát các dòng tính Δ. Trả về true nếu đã lo xong
export function soatMauBacHai(d, mau, loi) {
  // Bài kiểm tra: mỗi mục chấm một phương trình riêng, mục tìm a của parabol thì ghi "ham: 2x^2"
  if (Array.isArray(d.bh)) { if (d.bh.length !== mau.length) loi(`"bh" phải có ${mau.length} mục, mỗi mục chấm một mục`); soatDeM(d.doc, d.bh, loi); d.bh.forEach((bh, i) => { const ham = /^\s*ham:(.+)$/.exec(bh || ''); if (ham) soatParabol(d.doc, ham[1].trim(), mau, loi); else if (bh && mau[i]) soatMauBacHai({ bh }, [mau[i]], loi); }); return true; }
  if (d.bh && d.bh.includes('|')) { const [pt, dk] = d.bh.split('|').map((x) => x.trim()); quenGoc(); const g = { ...giaiM(pt, dk.split(';').map((x) => x.trim()).filter(Boolean), 'x'), an: 'x' }; mau.flatMap((s) => s.split('\n')).forEach((x) => dongSaiM(x, g).forEach(loi)); return true; }
  if (d.bh) { soatBacHai({ dang: '', de: '', bh: d.bh, giai: mau }, loi); return true; }
  if (KY_HIEU.test(mau.join())) soatLoiGiai({ giai: mau }, loi);
  return null;
}
// Trên bảng giảng: phương trình bậc hai viết gần nhất là gốc của các dòng Δ, x₁, x₂ sau nó. Nhịp có "bh" (và "hoi") thì soát luôn câu hỏi giữa giờ. Trả về các nhịp đã lo
export function soatBangBacHai(ds, loi) {
  const xong = new Set(); let nay = null, daoLai = false;
  ds.forEach(({ n, o }) => {
    if (n.xoa) { nay = null; daoLai = false; }
    for (const s of [n.bang, ...(n.cot || [])].filter(Boolean)) {
      if (!KY_HIEU.test(s) && !/\^2/.test(s) && !HE_SO.test(s)) continue;
      for (const d of s.split('\n')) {
        for (const q of quanHe(d)) { const ten = [...cacBien(doc(q))]; if (ten.length === 1 && AN.test(ten[0]) && !donGian(q)) { const h = heSo(q, ten[0]); if (h && h.bac === 2 && h.chuan && !/✗/.test(d)) { const e = moiTruong(h); if (!nay || !nay.nghiem || !e.nghiem || !cung(e.nghiem, nay.nghiem) || !bang(e.a, nay.a)) nay = e; } } }
        if (!nay || !(KY_HIEU.test(d) || HE_SO.test(d))) continue;
        const v = [daoLai, !daoLai].map((k) => dongSai(d, { an: 'x', goc: null, nay, dao: k })); if (v[1].length < v[0].length) { daoLai = !daoLai; v.shift(); } v[0].forEach((t) => loi(`${o}: ${t}`));
      }
    }
    if (!n.bh || !n.chon) return;
    xong.add(n); soatBacHai({ dang: 'chon', de: '', bh: n.bh, hoi: n.hoi, dung: n.chon[n.dung], nhieu: n.chon.filter((_, i) => i !== n.dung) }, (t) => loi(`${o}: ${t}`));
  });
  return xong;
}
