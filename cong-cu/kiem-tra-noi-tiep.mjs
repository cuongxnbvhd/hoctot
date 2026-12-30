// SOÁT CÂU VỀ GÓC NỘI TIẾP, TỨ GIÁC NỘI TIẾP, ĐA GIÁC ĐỀU, phần riêng của kiem-tra.js.
// Trường "nt" tả hình của đề, viết như "diem" của hình phẳng, mỗi điểm cách nhau dấu ;  Số nào đề không cho thì viết khoảng "80..100":
//   "nt": "O 0 0; A O 80..100 5; B O 200..220 5; C O 310..340 5; H A _ BC"
// Máy dựng hình ấy tám lần với số ngẫu nhiên rồi thử MỌI khẳng định trong đề, gợi ý, lời giải, từng bước, từng dòng, bài giải mẫu:
//   $~goc(ABC) = goc(ADC)$, $~AB = 2AC$, $~sd cung(AB) = 80°$, $AB // CD$, $tg(ABC) ~~ tg(DEF)$, và lời như "$AB$ ⊥ $CD$", "tam giác $ABC$ cân tại $A$", "tứ giác $ABCD$ nội tiếp".
// Đúng ở cả tám hình mới là đúng. Bài chứng minh mà có dòng chỉ đúng nhờ hình vẽ đặc biệt thì máy bắt được. Máy KHÔNG biết lí do ghi trong ngoặc có đủ không.
//   "goc A = BAC"   (một mục trong nt) nói rõ goc(A) là góc nào      "hoi": "goc(BAC)" là thứ phải tính, tg(ABC) là diện tích tam giác
//   "kt" ở từng ý đúng sai là khẳng định để máy xét ý ấy; không ghi thì máy đọc khẳng định ngay trong lời của ý
//   "nt": "giu 6"   phép quay nào giữ nguyên lục giác đều: máy xét số độ trong từng lựa chọn, từng ý
// Chạy riêng "node cong-cu/kiem-tra-noi-tiep.mjs nt1": kể những khẳng định máy không đọc được.
import { bang, doc, lamTronSo, tinh } from '../app/cong-thuc.js';
import { cacDiem, dai, doCung, gocDo, lech, tru } from '../app/hinh-phang.js';
import { noiDung } from '../app/tao-cau.js';
import { lamTron } from './kiem-tra-can.mjs';

const LAN = 8, thap = (x) => x.toFixed(6).replace('.', ','), so = (x) => { const g = tinh(x); return Number(g.t) / Number(g.m); };
export const chuaDoc = [];      // khẳng định máy không đọc được, để kể khi chạy riêng

// ---------- Dựng hình ----------
const nhoHinh = new Map();
function cacHinh(nt) {
  if (nhoHinh.has(nt)) return nhoHinh.get(nt);
  const muc = nt.split(';').map((x) => x.trim()).filter(Boolean), ten = {}, dung = [];
  muc.forEach((x) => { const g = /^goc ([A-Z]) = ([A-Z]{3})$/.exec(x); if (g) ten[g[1]] = g[2]; else { const [t, ...r] = x.split(/\s+/); dung.push([t, r.join(' ')]); } });
  const kq = Array.from({ length: LAN }, () => ({ P: cacDiem(Object.fromEntries(dung.map(([t, r]) => [t, r.replace(/(-?[\d,]+)\.\.(-?[\d,]+)/g, (_, a, b) => { const [u, v] = [a, b].map((z) => +z.replace(',', '.')); return thap(u + Math.random() * (v - u)); })]))), ten }));
  if (nhoHinh.size > 400) nhoHinh.clear();
  nhoHinh.set(nt, kq); return kq;
}

// ---------- Tính trên hình ----------
class ChuaBiet extends Error {}
const diem = (H, t) => { if (!H.P[t]) throw new ChuaBiet(t); return H.P[t]; }, doan = (H, s) => tru(diem(H, s[1]), diem(H, s[0])), xa = (H, s) => dai(doan(H, s));
const goc = (H, g) => { if (g.length === 1) g = H.ten[g]; if (!g || g.length !== 3) throw new ChuaBiet('góc'); [...g].forEach((t) => diem(H, t)); return gocDo(H.P, g); };
const dienTich = (H, s) => { let t = 0; [...s].forEach((x, i) => { const [a, b] = [diem(H, x), diem(H, s[(i + 1) % s.length])]; t += a[0] * b[1] - a[1] * b[0]; }); return Math.abs(t) / 2; };
// Tâm của cung: điểm có tên cách đều các điểm của cung, ưu tiên O
const tam = (H, s) => { const c = ['O', ...Object.keys(H.P)].find((o) => H.P[o] && !s.includes(o) && [...s].every((x) => Math.abs(dai(tru(diem(H, x), H.P[o])) / dai(tru(diem(H, s[0]), H.P[o])) - 1) < 1e-6)); if (!c) throw new ChuaBiet('tâm'); return c; };
function cung(H, s) { const o = tam(H, s), q = (a, b) => doCung(H.P, `${a}(${o})${b}`), [a, b, c] = s.length === 3 ? [s[0], s[2], s[1]] : [...s]; if (!c) { const g = q(a, b); return Math.min(g, 360 - g); } return q(a, c) < q(a, b) ? q(a, b) : 360 - q(a, b); }
function giaTri(n, H) {
  switch (n.k) {
    case 'so': return +n.v.replace(',', '.');
    case 'pi': return Math.PI;
    case 'ngoac': return giaTri(n.a, H);
    case 'do': return giaTri(n.a, H) + (n.phut ? +n.phut / 60 : 0);
    case 'pt': return giaTri(n.a, H) / 100;
    case 'am': return -giaTri(n.a, H);
    case 'duong': return giaTri(n.a, H);
    case 'mu': return giaTri(n.a, H) ** giaTri(n.b, H);
    case 'ps': return giaTri(n.a, H) / giaTri(n.b, H);
    case 'hai': { const a = giaTri(n.a, H), b = giaTri(n.b, H); return { '+': a + b, '-': a - b, '*': a * b, '': a * b, ':': a / b }[n.d]; }
    case 'ham': if (n.v === 'sqrt') return Math.sqrt(giaTri(n.ds[0], H)); throw new ChuaBiet(n.v);
    case 'bien': {
      const [a, b] = n.v.split(' ');
      if (a === 'goc') return goc(H, b); if (a === 'cung' || a === 'sdcung') return cung(H, b); if (a === 'tg') return dienTich(H, b);
      if (/^[A-Z]{2}$/.test(n.v)) return xa(H, n.v); throw new ChuaBiet(n.v);
    }
    default: throw new ChuaBiet(n.k);
  }
}
const gan = (a, b, noi_rong = 1e-5) => Math.abs(a - b) <= noi_rong * Math.max(1, Math.abs(a), Math.abs(b));
const canh = (H, s) => [0, 1, 2].map((i) => xa(H, s[i] + s[(i + 1) % 3]));
function quanHe(d, a, b, H, chuB) {
  const haiDoan = () => { if (![a, b].every((x) => x.k === 'bien' && /^[A-Z]{2}$/.test(x.v))) throw new ChuaBiet('đoạn'); const [u, v] = [doan(H, a.v), doan(H, b.v)]; return [u, v, dai(u) * dai(v)]; };
  if (d === '//') { const [u, v, l] = haiDoan(); return lech(u, v) < 1e-5 * l && lech(u, tru(diem(H, b.v[0]), diem(H, a.v[0]))) > 1e-5 * l; }
  if (d === '_|_') { const [u, v, l] = haiDoan(); return Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-5 * l; }
  const tg = [a, b].map((x) => x.k === 'bien' && /^tg /.test(x.v) && x.v.slice(3));
  if (d === '~~' || (d === '=' && tg[0] && tg[1])) { if (!tg[0] || !tg[1]) throw new ChuaBiet('tam giác'); const [u, v] = tg.map((s) => canh(H, s)); return u.every((x, i) => gan(x / v[i], d === '~~' ? u[0] / v[0] : 1)); }
  const [x, y] = [giaTri(a, H), giaTri(b, H)];
  if (d === '~=') { const m = /^\s*-?\d+(?:,(\d+))?\s*$/.exec(chuB); return m ? Math.abs(x - y) <= 0.5 * 10 ** -((m[1] || '').length) + 1e-7 : gan(x, y, 0.02); }
  return { '=': gan(x, y), '!=': !gan(x, y), '<': x < y - 1e-9, '>': x > y + 1e-9, '<=': x <= y + 1e-7, '>=': x >= y - 1e-7 }[d];
}
// Bốn đỉnh theo thứ tự có là tứ giác lồi nằm trên một đường tròn không
function noiTiep(H, s) {
  const p = [...s].map((t) => diem(H, t)), n = p.length, quay = p.map((a, i) => { const [b, c] = [p[(i + 1) % n], p[(i + 2) % n]], u = tru(b, a), v = tru(c, b); return Math.sign(u[0] * v[1] - u[1] * v[0]); });
  if (new Set(quay).size > 1) return false;
  const o = cacDiem({ A: p[0].map(thap9).join(' '), B: p[1].map(thap9).join(' '), C: p[2].map(thap9).join(' '), O: 'ngoai ABC' }).O; return p.every((x) => gan(dai(tru(x, o)), dai(tru(p[0], o)), 1e-4));
}
const thap9 = (x) => x.toFixed(9).replace('.', ',');
const cungTron = (H, ds) => { const p = [...ds]; if (p.length < 4) return true; const o = cacDiem({ A: diem(H, p[0]).map(thap9).join(' '), B: diem(H, p[1]).map(thap9).join(' '), C: diem(H, p[2]).map(thap9).join(' '), O: 'ngoai ABC' }).O, r = dai(tru(diem(H, p[0]), o)); return p.every((x) => gan(dai(tru(diem(H, x), o)), r, 1e-4)); };
const thang = (H, s) => { const [a, b, c] = [...s].map((t) => diem(H, t)); return lech(tru(b, a), tru(c, a)) < 1e-5 * Math.max(dai(tru(b, a)), dai(tru(c, a))) ** 2; };
const deu = (H, s) => { const n = s.length, d = [...s].map((x, i) => xa(H, x + s[(i + 1) % n])), g = [...s].map((x, i) => goc(H, x + s[(i + 1) % n] + s[(i + 2) % n])); return d.every((x) => gan(x, d[0])) && g.every((x) => gan(x, g[0])); };
const hbh = (H, s) => gan(dai(tru(tru(diem(H, s[1]), diem(H, s[0])), tru(diem(H, s[2]), diem(H, s[3])))), 0);
const VUONG = (H, g) => Math.abs(goc(H, g) - 90) < 1e-3;

// ---------- Khẳng định viết bằng lời ----------
const DA = (t) => `\\$([A-Z]{${t}})\\$`, LOI = [
  [`(?<!\\$, )${DA(2)}(?: vuông góc với| ⊥) ${DA(2)}(?!,)`, (H, a, b) => { const [u, v] = [doan(H, a), doan(H, b)]; return Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-5 * dai(u) * dai(v); }],
  [`${DA(2)} song song với ${DA(2)}`, (H, a, b) => lech(doan(H, a), doan(H, b)) < 1e-5 * xa(H, a) * xa(H, b)],
  [`[Gg]óc ${DA(3)} (?:là góc )?vuông`, VUONG],
  [`[Gg]óc ${DA(3)} (?:bằng|là) \\$(\\d+(?:,\\d+)?)°\\$`, (H, g, x) => gan(goc(H, g), +x.replace(',', '.'))],
  [`[Gg]óc ${DA(3)} bằng góc ${DA(3)}`, (H, a, b) => gan(goc(H, a), goc(H, b))],
  [`[Tt]am giác ${DA(3)} vuông(?: ở| tại) ${DA(1)}`, (H, s, t) => VUONG(H, [...s].filter((x) => x !== t).join(t))],
  [`[Tt]am giác ${DA(3)} vuông cân tại ${DA(1)}`, (H, s, t) => { const [a, b] = [...s].filter((x) => x !== t); return VUONG(H, a + t + b) && gan(xa(H, t + a), xa(H, t + b)); }],
  [`[Tt]am giác ${DA(3)} cân tại ${DA(1)}`, (H, s, t) => { const [a, b] = [...s].filter((x) => x !== t); return gan(xa(H, t + a), xa(H, t + b)); }],
  [`[Tt]am giác ${DA(3)} (?:là tam giác )?đều`, deu],
  [`${DA(1)} là trung điểm(?: của)?(?: cạnh| đoạn| dây| cung)? ${DA(2)}`, (H, m, s) => gan(xa(H, m + s[0]), xa(H, m + s[1])) && gan(xa(H, m + s[0]) * 2, xa(H, s)), /cung/],
  [`[Tt]ứ giác ${DA(4)} (?:là tứ giác )?nội tiếp`, noiTiep],
  [`[Tt]ứ giác ${DA(4)} là hình chữ nhật`, (H, s) => hbh(H, s) && VUONG(H, s.slice(0, 3))],
  [`[Tt]ứ giác ${DA(4)} là hình bình hành`, hbh],
  [`[Tt]ứ giác ${DA(4)} là hình thoi`, (H, s) => hbh(H, s) && gan(xa(H, s.slice(0, 2)), xa(H, s.slice(1, 3)))],
  [`[Tt]ứ giác ${DA(4)} là hình vuông`, (H, s) => hbh(H, s) && VUONG(H, s.slice(0, 3)) && gan(xa(H, s.slice(0, 2)), xa(H, s.slice(1, 3)))],
  [`(?:tia phân giác của góc|đường phân giác của góc|chia đôi góc) ${DA(3)}`, null],
  [`${DA(2)} là (?:tia |đường )?phân giác (?:của )?góc ${DA(3)}`, (H, s, g) => gan(goc(H, g[0] + g[1] + (s[0] === g[1] ? s[1] : s[0])), goc(H, g[2] + g[1] + (s[0] === g[1] ? s[1] : s[0]))) && gan(goc(H, g[0] + g[1] + (s[0] === g[1] ? s[1] : s[0])) * 2, goc(H, g))],
  [`phép quay (thuận|ngược) chiều \\$(\\d+)°\\$ tâm ${DA(1)} biến (?:điểm )?${DA(1)} thành (?:điểm )?${DA(1)}`, (H, c, d, o, a, b) => { diem(H, a); const B = cacDiem({ O: diem(H, o).map(thap9).join(' '), A: diem(H, a).map(thap9).join(' '), B: `A quay O ${c === 'thuận' ? -d : d}` }).B; return dai(tru(B, diem(H, b))) < 1e-4 * dai(tru(B, diem(H, o))); }],
].filter(([, f]) => f).map(([r, f, bo]) => [new RegExp(r, 'g'), f, bo]);
const NHIEU_DIEM = /((?:\$[A-Z]\$(?:, | và )){2,}\$[A-Z]\$) (cùng (?:nằm trên|thuộc)|thẳng hàng)/g;
const PHU_DINH = /không|chưa|✗|đừng|[Ss]ai|chẳng|nếu|Nếu|[Cc]hỉ khi|muốn|Muốn|hay không/;

// Một công thức hay một câu bằng lời: đúng ở mọi hình là true, có hình sai là false, máy không đọc được là null
const moiHinh = (hs, f) => { try { return hs.every(f); } catch (e) { if (e instanceof ChuaBiet || /chưa có điểm|không phải một đoạn/.test(e.message)) return null; throw e; } };
function motCT(p, hs) {
  const goc0 = p.replace(/^\s*~/, ''); if (/[?']|=>|he\(|tap\(/.test(goc0)) return undefined;
  let n; try { n = doc(goc0); } catch (e) { return undefined; }
  if (n.k !== 'qh' || !n.ve.every(Boolean)) return undefined;
  const chu = goc0.split(/!=|<=|>=|~=|~~|\/\/|_\|_|=|<|>/);
  return moiHinh(hs, (H) => n.dau.every((d, i) => quanHe(d, n.ve[i], n.ve[i + 1], H, chu[i + 1])));
}
// Mọi khẳng định trong một dòng: [[chữ, đúng hay sai hay null]]
export function khangDinh(s, hs) {
  const kq = [];
  ('' + s).split('\n').forEach((d) => {
    d.split('$').filter((_, i) => i % 2).forEach((p) => { const v = motCT(p, hs); if (v !== undefined) kq.push([p, v, d]); });
    for (const [r, f, bo] of LOI) for (const m of d.matchAll(r)) if (!(bo && bo.test(m[0]))) kq.push([m[0], moiHinh(hs, (H) => f(H, ...m.slice(1).filter((x) => x !== undefined))), d]);
    for (const m of d.matchAll(NHIEU_DIEM)) { const ds = [...m[1].matchAll(/\$([A-Z])\$/g)].map((x) => x[1]); kq.push([m[0], moiHinh(hs, (H) => (m[2] === 'thẳng hàng' ? thang(H, ds.join('')) : cungTron(H, ds.join('')))), d]); }
  });
  return kq;
}
// Các dòng phải đúng hết. Dòng có chữ phủ định thì bỏ qua, để người đọc
function phaiDung(ds, hs, loi, ten) {
  let het = true;
  ds.filter(Boolean).forEach((s) => khangDinh(s, hs).forEach(([p, v, d]) => {
    if (PHU_DINH.test(d.replace(/\$[^$]*\$/g, ''))) return;
    if (v === null) { het = false; if (!chuaDoc.includes(`${p}   <- ${d}`)) chuaDoc.push(`${p}   <- ${d}`); } else if (!v) loi(`${ten}: không đúng với hình của đề: ${p}`);
  }));
  return het;
}
const bieuThuc = (h, H) => giaTri(doc(h), H);
const soCua = (s) => { const m = /\$([^$]+)\$/.exec(s), t = (m ? m[1] : (/-?\d+(?:,\d+)?/.exec(s) || [])[0]); return t && t.replace(/^\s*~/, '').split('=').pop(); };

// Hình vẽ kèm theo có đúng góc như đề không (hình phác thì thôi)
function soatHinhVe(h, hs, loi) {
  if (!h || h.loai !== 'phang' || h.phac) return;
  const P = cacDiem(h.diem), co = Object.keys(P).filter((t) => /^[A-Z]$/.test(t) && hs[0].P[t]);
  for (const a of co) for (const b of co) for (const c of co) if (a < c && b !== a && b !== c) {
    if ([[a, b], [b, c], [a, c]].some(([u, v]) => dai(tru(P[u], P[v])) < 1e-6 || dai(tru(hs[0].P[u], hs[0].P[v])) < 1e-6)) continue;
    const g = hs.map((H) => gocDo(H.P, a + b + c)); if (Math.max(...g) - Math.min(...g) > 0.01) continue;
    if (Math.abs(gocDo(P, a + b + c) - g[0]) > 0.8) return loi(`trên hình góc ${a}${b}${c} là ${gocDo(P, a + b + c).toFixed(1)}°, theo đề là ${g[0].toFixed(1)}°`);
  }
}
const giuNguyen = (n) => (s) => { const m = /(\d+(?:,\d+)?)°/.exec(s); if (!m) return null; const k = +m[1].replace(',', '.') / (360 / n); return Math.abs(k - Math.round(k)) < 1e-9; };

// Trả về true: đã soát được đáp án; false: mới soát được một phần
export function soatNoiTiep(c, loi) {
  const giu = /^giu (\d+)$/.exec(c.nt);
  if (giu) {
    const f = giuNguyen(+giu[1]), nguoc = /\*\*không\*\*/.test(c.de);
    if (c.dang === 'chon') { [c.dung, ...c.nhieu.map(noiDung)].forEach((s, i) => { const v = f(s); if (v === null) loi(`lựa chọn "${s}" không có số độ`); else if (v !== ((i === 0) !== nguoc)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}`); }); return true; }
    if (c.dang === 'dung-sai') { let het = true; c.cac_y.forEach((y, i) => { const v = /giữ nguyên/.test(y.c) && !/không/.test(y.c) ? f(y.c) : null; if (v === null) het = false; else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi sai: ${y.c}`); }); return het; }
    return false;
  }
  let hs; try { hs = cacHinh(c.nt); } catch (e) { loi(`"nt": ${e.message}`); return false; }
  try { soatHinhVe(c.hinh, hs, loi); } catch (e) { loi(e.message); }
  let het = phaiDung([c.dang === 'dung-sai' || c.dang === 'chon' && /\*\*(sai|không)\*\*/.test(c.de) ? null : c.de.replace(/[^.\n]*(?:[Xx]ếp|[Tt]ìm dòng|[Hh]ỏi)[^.\n]*$/, (d) => (c.dang === 'sap-xep' ? d : ''))], hs, loi, 'đề');
  het = phaiDung(c.goi_y || [], hs, loi, 'gợi ý') && het; het = phaiDung(c.giai || [], hs, loi, 'lời giải') && het;
  const tinhHoi = (h) => { const g = hs.map((H) => bieuThuc(h, H)); if (g.some((x) => !gan(x, g[0]))) loi(`đề chưa đủ dữ kiện để tính ${h}`); return g[0]; };
  if (c.dang === 'dien') {
    if (!c.hoi) { loi('câu điền số có "nt" thì phải có "hoi"'); return false; }
    const le = lamTron(c.de), dv = (c.don_vi || '').trim(), he = /^(\$pi\$|π)/.test(dv) ? Math.PI : /^√(\d+)/.test(dv) ? Math.sqrt(+dv.match(/^√(\d+)/)[1]) : 1, dap = c.dap.split(';').map(so);
    try { c.hoi.split(';').forEach((h, i) => { const g = tinhHoi(h.trim()), x = dap[i] * he; if (le === null ? !gan(g, x) : Math.abs(g - x) > 0.5 * 10 ** -le + 1e-7) loi(`đáp số ${dap[i]} khác ${(g / he).toFixed(4)}, đo từ hình của đề`); }); } catch (e) { loi(`"hoi": ${e.message}`); }
    return true;
  }
  if (c.dang === 'chon') {
    const ds = [c.dung, ...c.nhieu.map(noiDung)];
    if (c.hoi) { let g; try { g = hs.map((H) => bieuThuc(c.hoi, H)); } catch (e) { loi(`"hoi": ${e.message}`); return false; } let du = true; ds.forEach((s, i) => { let v; try { v = hs.map((H) => bieuThuc(soCua(s), H)); } catch (e) { du = false; return; } if (v.every((x, k) => gan(x, g[k])) !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : `KHÔNG đúng, đáng lẽ ${g[0].toFixed(3)}`}`); }); return du; }
    const nguoc = /\*\*(?:sai|không)\*\*/i.test(c.de), liDo = /[Vv]ì sao|bằng chứng|[Cc]ần thêm|lí do|dựa vào|[Nn]hờ|nên (?:tìm|chứng minh)|nên nghĩ/.test(c.de);
    const v = ds.map((s) => { const k = khangDinh(s, hs); return k.length && !PHU_DINH.test(s.replace(/\$[^$]*\$/g, '')) ? k.map((x) => x[1]).reduce((a, b) => (a === null || b === null ? null : a && b)) : null; });
    v.forEach((x, i) => { if (x === null || (liDo && i)) return; if (x !== ((i === 0) !== nguoc)) loi(`lựa chọn "${ds[i]}" là khẳng định ${x ? 'đúng' : 'sai'}`); });
    return !liDo && v.every((x) => x !== null);
  }
  if (c.dang === 'dung-sai') {
    let du = true; c.cac_y.forEach((y, i) => {
      phaiDung([y.vi], hs, loi, `ý ${'abcd'[i]} vì sao`);
      const k = y.kt ? [[y.kt, motCT(y.kt, hs)]] : PHU_DINH.test(y.c.replace(/\$[^$]*\$/g, '')) ? [] : khangDinh(y.c, hs), v = k.length ? k.map((x) => x[1]).reduce((a, b) => (a === null || b === null || a === undefined || b === undefined ? null : a && b)) : null;
      if (v === null || v === undefined) { if (y.kt) loi(`ý ${'abcd'[i]}: máy không đọc được "kt"`); du = false; } else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy thử trên hình ra ${v ? 'đúng' : 'sai'}: ${y.c}`);
    }); return du;
  }
  if (c.dang === 'sap-xep') { phaiDung(c.buoc, hs, loi, 'bước'); return false; }
  if (c.dang === 'tim-loi') {
    phaiDung(c.dong.slice(0, c.sai), hs, loi, 'dòng trước chỗ sai'); phaiDung([c.sua], hs, loi, 'câu sửa');
    const k = khangDinh(c.dong[c.sai], hs), v = k.length ? k.map((x) => x[1]).reduce((a, b) => (a === null || b === null ? null : a && b)) : null;
    if (v === true && !/lí do|bằng chứng|căn cứ/.test(c.de)) loi(`dòng ${c.sai + 1} ghi là sai nhưng khẳng định trong ấy lại đúng, đề phải hỏi về lí do: ${c.dong[c.sai]}`);
    return false;
  }
  if (c.dang === 'ghep') {
    const trai = c.cap.map(([a]) => { try { const t = a.split('$'); return t.length === 3 ? hs.map((H) => bieuThuc(t[1].replace(/^\s*~/, ''), H)) : null; } catch (e) { return null; } }), phai = c.cap.map(([, b]) => { try { return b.split('$').length === 3 ? hs.map((H) => bieuThuc(soCua(b), H)) : null; } catch (e) { return null; } });
    if ([...trai, ...phai].every(Boolean)) { trai.forEach((a, i) => phai.forEach((b, j) => { if (a.every((x, k) => gan(x, b[k])) !== (i === j)) loi(`${c.cap[i][0]} và ${c.cap[j][1]} ${i === j ? 'KHÔNG bằng nhau' : 'cũng ghép được'}`); })); return true; }
    phaiDung(c.cap.flat(), hs, loi, 'cặp ghép'); return false;
  }
  return false;
}
// Nhịp giảng: "nt" có hiệu lực tới khi bảng được xoá. Trả về các nhịp mà máy đã soát được câu hỏi giữa giờ
export function soatBangNT(giang, loi) {
  let nt = null; const xong = new Set();
  giang.forEach(({ n, o }) => {
    if (n.xoa || n.nt) nt = n.nt || null; if (!nt || /^giu /.test(nt)) return;
    const bao = (t) => loi(`${o}: ${t}`); let hs; try { hs = cacHinh(nt); soatHinhVe(n.hinh, hs, bao); phaiDung([n.bang, ...(n.cot || [])], hs, bao, 'bảng'); } catch (e) { return bao(e.message); }
    if (n.chon && !n.doan && soatNoiTiep({ dang: 'chon', nt, hoi: n.hoi, de: n.bang || '', dung: n.chon[n.dung], nhieu: n.chon.filter((_, i) => i !== n.dung) }, bao)) xong.add(n);
  });
  return xong;
}
// Bài viết vở: mọi khẳng định trong đề và bài giải mẫu. Soát xong thì bỏ trường "nt" để phần soát chung khỏi thấy lạ
export function soatVoNT(viet, loi) { (viet.de || []).forEach((d, i) => { if (!d.nt) return; try { const hs = cacHinh(d.nt), bao = (t) => loi(`đề ${i + 1} ${t}`); phaiDung([d.doc], hs, bao, 'đề'); d.phe.forEach((p) => phaiDung(p.mau.flat(3), hs, bao, 'bài mẫu')); } catch (e) { loi(`đề ${i + 1}: ${e.message}`); } delete d.nt; }); }
// Trường "noi" của hình: các đỉnh theo đúng thứ tự cùng nằm trên một đường tròn, tâm ghi trong ngoặc
export function soatHinhNT(h, loi) { (h.noi || '').split(/\s+/).filter(Boolean).forEach((s) => { const m = /^([A-Za-z]{3,})\(([A-Za-z])\)$/.exec(s); if (!m) return loi(`"noi" viết kiểu "ABCD(O)": ${s}`); const H = { P: cacDiem(h.diem), ten: {} }, r = [...m[1]].map((t) => dai(tru(diem(H, t), diem(H, m[2])))); if (r.some((x) => !gan(x, r[0], 1e-4)) || (m[1].length > 3 && !noiTiep(H, m[1]))) loi(`trên hình ${m[1]} không nội tiếp đường tròn tâm ${m[2]} theo đúng thứ tự ấy`); }); }

if (process.argv[1] && import.meta.url.endsWith('kiem-tra-noi-tiep.mjs') && process.argv[1].replace(/\\/g, '/').endsWith('kiem-tra-noi-tiep.mjs')) {
  const { soat } = await import('./kiem-tra.js'); soat(process.argv.slice(2)); console.log(chuaDoc.length ? `${chuaDoc.length} khẳng định máy không đọc được:\n` + chuaDoc.map((x) => ' . ' + x).join('\n') : 'Khẳng định nào có "nt" máy cũng đọc được.');
}
