// SOÁT CÂU VỀ HÌNH TRỤ, HÌNH NÓN, HÌNH CẦU, phần riêng của kiem-tra.js. Trường "kh" ở câu hỏi, ở nhịp giảng, ở đề bài viết vở:
//   "tru r=5 h=9; V"                    khối gì, cho gì; sau dấu ; là số phải ra. Khối: tru, non, cau, nuacau
//   "non d=10 l=13; xq"                 cho thiếu thì máy tự giải: r, d, h, l, S (cầu), V, xq, tp, day (diện tích đáy), C (chu vi đáy, hay chu vi đường tròn lớn của hình cầu), n (góc hình quạt trải ra của hình nón)
//   "tru V=45pi r=3; h"                 đi ngược cũng được
//   "tru r=5 h=9 | nuacau r=5; V1 + V2" nhiều khối thì đánh số theo thứ tự; tên không số là của khối đầu
//   "tru r=5 h=8 | nuacau r=5; S_1 = xq1 + day1"  dặn trước tên S_1 trong lời giải là số nào (dùng cho câu tìm dòng sai)
//   câu ghép thì "kh" là danh sách, mỗi cặp một mục; câu bốn ý thì "kh" ở câu chỉ kể khối, từng ý ghi "dt": "xq = 90pi"
// Máy đổi "kh" ra "dt" rồi nhờ kiem-tra-duong-tron.mjs so đáp án. Ngoài ra còn soát: số đo trong đề có đúng của khối không, chuỗi tính viết sau dấu ~
// như $~V = pi*3^2*5 = 45pi ~= 141,4$ (vế nào thay số được cũng phải bằng nhau, làm tròn phải đúng), số ghi trên hình, câu tìm dòng sai.
import { bang, chia, cong, doc, gan, nhan, raChuoi, soSanh, tinh, tru } from '../app/cong-thuc.js';
import { cacPhan } from '../app/hinh-khoi-tron.js';
import { noiDung } from '../app/tao-cau.js';
import { ganDung } from './kiem-tra-can.mjs';

const TEN = { tru: ['r', 'd', 'h', 'V', 'xq', 'tp', 'day', 'C'], non: ['r', 'd', 'h', 'l', 'V', 'xq', 'tp', 'day', 'C', 'n'], cau: ['r', 'd', 'C', 'S', 'V'], nuacau: ['r', 'd', 'day', 'xq', 'tp', 'V'] };
const s = (x) => tinh(x), ch = (a, b) => chia(a, b), nh = (...ds) => ds.reduce(nhan), can = (a, n = 2) => { const e = 1 / n, g = doc(n === 2 ? 'sqrt(x)' : 'cbrt(x)'); try { return tinh(g, { x: a }); } catch (_) { return tinh(`tron(${(gan(a) ** e).toFixed(12).replace('.', ',')}; 12)`); } };
const PI = tinh('pi');
// Giải một khối từ những số đã cho. k: { r, h, l, V, ... }, trả về đủ mọi số
export function giaiKhoi(loai, cho) {
  const k = { ...cho }, co = (...t) => t.every((x) => k[x] !== undefined), dat = (t, g) => { if (k[t] === undefined) k[t] = g(); };
  if (co('d')) dat('r', () => ch(k.d, s('2'))); if (co('C')) dat('r', () => ch(k.C, nh(s('2'), PI))); if (co('day')) dat('r', () => can(ch(k.day, PI)));
  if (loai === 'tru') {
    if (!co('r') && co('xq', 'h')) dat('r', () => ch(k.xq, nh(s('2'), PI, k.h))); if (!co('r') && co('V', 'h')) dat('r', () => can(ch(k.V, nh(PI, k.h)))); if (!co('r') && co('V', 'xq')) dat('r', () => ch(nh(s('2'), k.V), k.xq));
    if (!co('h') && co('r', 'V')) dat('h', () => ch(k.V, nh(PI, k.r, k.r))); if (!co('h') && co('r', 'xq')) dat('h', () => ch(k.xq, nh(s('2'), PI, k.r))); if (!co('h') && co('r', 'tp')) dat('h', () => tru(ch(k.tp, nh(s('2'), PI, k.r)), k.r));
  } else if (loai === 'non') {
    if (!co('r') && co('n', 'l')) dat('r', () => ch(nh(k.n, k.l), s('360'))); if (!co('r') && co('xq', 'l')) dat('r', () => ch(k.xq, nh(PI, k.l))); if (!co('r') && co('V', 'h')) dat('r', () => can(ch(nh(s('3'), k.V), nh(PI, k.h)))); if (!co('r') && co('l', 'h')) dat('r', () => can(tru(nh(k.l, k.l), nh(k.h, k.h))));
    if (!co('l') && co('r', 'xq')) dat('l', () => ch(k.xq, nh(PI, k.r))); if (!co('l') && co('r', 'n')) dat('l', () => ch(nh(s('360'), k.r), k.n)); if (!co('l') && co('r', 'tp')) dat('l', () => tru(ch(k.tp, nh(PI, k.r)), k.r)); if (!co('h') && co('r', 'V')) dat('h', () => ch(nh(s('3'), k.V), nh(PI, k.r, k.r)));
    if (co('r', 'h')) dat('l', () => can(cong(nh(k.r, k.r), nh(k.h, k.h)))); if (co('r', 'l')) dat('h', () => can(tru(nh(k.l, k.l), nh(k.r, k.r))));
  } else {
    const m = loai === 'cau' ? s('1') : s('1/2'); if (!co('r') && co('S')) dat('r', () => can(ch(k.S, nh(s('4'), PI)))); if (!co('r') && co('xq')) dat('r', () => can(ch(k.xq, nh(s('2'), PI)))); if (!co('r') && co('V')) dat('r', () => can(ch(nh(s('3'), k.V), nh(s('4'), m, PI)), 3));
  }
  if (loai === 'tru' && co('r') && !co('h') && Object.keys(cho).length === 1) return { r: k.r, d: nh(s('2'), k.r), day: nh(PI, k.r, k.r), C: nh(s('2'), PI, k.r) };      // chỉ hỏi về đáy
  const thieu = ['tru', 'non'].includes(loai) ? ['r', 'h'] : ['r']; if (!co(...thieu)) throw new Error(`"kh": khối ${loai} cho chưa đủ để tính`);
  const { r, h, l } = k; if ([r, h, l].some((x) => x && soSanh(x, s('0')) <= 0)) throw new Error('"kh": khối có số đo không dương');
  const v = { ...k, d: nh(s('2'), r) }, day = nh(PI, r, r);
  if (loai === 'tru') Object.assign(v, { day, C: nh(s('2'), PI, r), V: nh(day, h), xq: nh(s('2'), PI, r, h) }, { tp: nh(s('2'), PI, r, cong(r, h)) });
  else if (loai === 'non') { if (gan(l) <= gan(r) || Math.abs(gan(l) ** 2 - gan(r) ** 2 - gan(h) ** 2) > 1e-6 * gan(l) ** 2) throw new Error('"kh": r, h, l không phải của một hình nón'); Object.assign(v, { day, C: nh(s('2'), PI, r), V: nh(s('1/3'), day, h), xq: nh(PI, r, l), tp: nh(PI, r, cong(r, l)), n: ch(nh(s('360'), r), l) }); }
  else if (loai === 'cau') Object.assign(v, { C: nh(s('2'), PI, r), S: nh(s('4'), day), V: nh(s('4/3'), day, r) });
  else Object.assign(v, { day, xq: nh(s('2'), day), tp: nh(s('3'), day), V: nh(s('2/3'), day, r) });
  Object.keys(cho).forEach((t) => { if (Math.abs(gan(cho[t]) / gan(v[t]) - 1) > 1e-6) throw new Error(`"kh": ${t} cho không khớp các số khác`); });
  return v;
}
// "tru r=5 h=9 | non ...; V1 + V2" thành { khoi: [{loai, v}], hoi: ['V1 + V2'], bien: {V, V1, ...} }
const nho = new Map();
export function docKh(kh) {
  if (nho.has(kh)) return nho.get(kh);
  const [dau, ...hoi] = kh.split(';').map((x) => x.trim()), khoi = dau.split('|').map((t) => {
    const [loai, ...ds] = t.trim().split(/\s+/); if (!TEN[loai]) throw new Error(`"kh": không có khối "${loai}"`);
    return { loai, v: giaiKhoi(loai, Object.fromEntries(ds.map((x) => { const m = /^([A-Za-z]+)=(.+)$/.exec(x); if (!m || !TEN[loai].includes(m[1])) throw new Error(`"kh": không hiểu "${x}"`); return [m[1], tinh(m[2])]; }))) };
  });
  const bien = {}; khoi.forEach(({ v }, i) => Object.entries(v).forEach(([t, g]) => { bien[t + (i + 1)] = g; if (!i) bien[t] = g; }));
  const kq = { khoi, hoi: hoi.filter((x) => x && !x.includes('=')), dat: hoi.filter((x) => x.includes('=')).map((x) => x.split('=').map((t) => t.trim())), bien }; if (nho.size > 5000) nho.clear(); nho.set(kh, kq); return kq;
}
// Biểu thức viết bằng tên (V1 + V2, xq/r) thành biểu thức toàn số
const thaySo = (bt, bien) => bt.replace(/[A-Za-z]+\d?/g, (t) => { if (/^(pi|sqrt|cbrt|tron)$/.test(t)) return t; if (!bien[t]) throw new Error(`"kh": không có số đo "${t}"`); return `(${raChuoi(bien[t])})`; });
const doiDt = (kh) => { const { hoi, bien } = docKh(kh); return hoi.length ? 'so ' + hoi.map((x) => thaySo(x, bien)).join('; ') : null; };

// ---------- Chuỗi tính viết sau dấu ~ ----------
// Tên viết trong công thức ứng với số nào của khối
const HIEN = { S_xq: 'xq', S_tp: 'tp', S_đ: 'day', S: 'S', V: 'V', l: 'l', h: 'h', r: 'r', R: 'r', d: 'd', C: 'C', n: 'n' };
function bienHien({ khoi, hoi, dat, bien }) {
  const ra = {}, tong = {};
  Object.entries(HIEN).forEach(([t, k]) => {
    khoi.forEach((x, i) => { if (x.v[k]) ra[t.includes('_') ? `${t}${i + 1}` : `${t}_${i + 1}`] = [x.v[k]]; });
    const ds = khoi.map((x) => x.v[k]).filter(Boolean); if (ds.length) { if (!(khoi.length > 1 && /^[SV]$/.test(t)) && ds.every((g) => Math.abs(gan(g) / gan(ds[0]) - 1) < 1e-9)) ra[t] = [ds[0]]; else tong[t] = ds; }
  });
  hoi.forEach((x) => { const g = tinh(thaySo(x, bien)); Object.keys(HIEN).forEach((t) => { if (/^[SV]$/.test(t) && !(khoi.length === 1 && ra[t])) (tong[t] ||= []).push(g); }); });
  // Khối ghép: V là tổng, hay hiệu khi khoét; S là tổng các mặt cong, có thể thêm một đáy
  if (khoi.length > 1) { const v = khoi.map((x) => x.v.V), sx = khoi.map((x) => x.v.S || x.v.xq).reduce(cong); (tong.V ||= []).push(v.reduce(cong), v.reduce(tru)); (tong.S ||= []).push(sx, ...(khoi[0].v.day ? [cong(sx, khoi[0].v.day)] : [])); }
  dat.forEach(([t, x]) => { ra[t] = [tinh(thaySo(x, bien))]; delete tong[t]; });
  return { ra, tong };
}
const hopDonVi = (a, b) => { const t = Math.log10(Math.abs(gan(a) / gan(b))); return Math.abs(t - Math.round(t)) < 1e-9 && Math.abs(t) < 6.5; };      // chỉ khác nhau ở đơn vị đo
// Soát mọi chuỗi $~A = B = C ~= D$ trong s. cach: có khối thì so cả tên ở vế đầu. Trả về lời báo sai đầu tiên, hoặc null
function chuoiSai(chu, k, soTen = true, chat = false) {
  const m = k && bienHien(k), bien = m ? Object.fromEntries(Object.entries(m.ra).map(([t, [g]]) => [t, g])) : {};
  for (const [, p] of chu.matchAll(/\$\s*(~[^$]+)\$/g)) {
    if (/[?']|=>|he\(/.test(p)) continue;
    let n; try { n = doc(p); } catch (e) { continue; } if (n.k !== 'qh') continue;
    const vePhai = p.replace(/^~/, '').split(/~=|<=|>=|!=|=|<|>/), g = n.ve.map((x, i) => { if (!i && x.k === 'bien') return null; try { return tinh(x, bien); } catch (e) { return null; } });
    for (let i = 1; i < g.length; i++) {
      const j = g.slice(0, i).findLastIndex((x) => x); if (!g[i] || j < 0) continue; const d = n.dau[i - 1];
      if (d === '=' && !(bang(g[i], g[j]) || (n.dau.slice(j, i).includes('~=') && Math.abs(gan(g[i]) / gan(g[j]) - 1) < 1e-9))) return `hai vế không bằng nhau: ${p}`;
      if (d === '~=' && !ganDung(g[j], g[i], vePhai[i])) return `làm tròn sai: ${p}`;
    }
    const ten = n.ve[0].k === 'bien' && n.ve[0].v, cuoi = g.find((x) => x); if (!soTen || !m || !ten || !cuoi) continue;
    const dung = m.ra[ten] || m.tong[ten]; if (!dung) continue;
    const lam = n.dau[g.indexOf(cuoi) - 1] === '~=';      // vế có số đầu tiên đã là số làm tròn
    if (!dung.some((x) => (lam ? ganDung(x, cuoi, vePhai[g.indexOf(cuoi)]) : bang(x, cuoi) || Math.abs(gan(x) / gan(cuoi) - 1) < 1e-9 || (!chat && hopDonVi(x, cuoi))))) return `${ten} của khối là ${dung.map(raChuoi).join(' hoặc ')}, không phải ${raChuoi(cuoi)}: ${p}`;
  }
  return null;
}
// Số đo viết bằng lời trong đề phải là số đo của một khối
const LOI_DO = [[/bán kính(?:(?! và | cao | đường )[^.,;$\d]){0,30}(?:\$~?(?:[rR] = )?)?(\d+(?:,\d+)?)/g, 'r'], [/đường kính(?:(?! và | cao | đường )[^.,;$\d]){0,30}(?:\$~?(?:d = )?)?(\d+(?:,\d+)?)/g, 'd'], [/(?:chiều cao|(?<!chiều )\bcao)(?:(?! và | bán | đường )[^.,;$\d]){0,20}(?:\$~?(?:h = )?)?(\d+(?:,\d+)?)/g, 'h'], [/đường sinh(?:(?! và | cao | bán )[^.,;$\d]){0,20}(?:\$~?(?:l = )?)?(\d+(?:,\d+)?)/g, 'l']];
function soatLoi(de, k, bao) { LOI_DO.forEach(([r, t]) => { for (const m of de.matchAll(r)) { const g = tinh(m[1]); if (!k.khoi.some((x) => (t === 'r' && x.v.n && de.includes('hình quạt') && gan(x.v.l) === gan(g)) || (x.v[t] && (hopDonVi(x.v[t], g) || gan(x.v[t]) === gan(g))))) bao(`đề viết "${m[0].trim()}" mà khối trong "kh" không có số đo ấy`); } }); }

// Đổi "kh" của một câu ra "dt", soát lời đề, lời giải, câu tìm dòng sai. Trả về câu đã đổi
export function doiKhoi(c, loi, bao) {
  try {
    if (c.dang === 'ghep') { if (!Array.isArray(c.kh) || c.kh.length !== c.cap.length) { loi('câu ghép thì "kh" phải có mỗi cặp một mục'); return c; } return { ...c, dt: c.kh.map(doiDt) }; }
    const k = docKh(c.kh); soatLoi(c.de, k, bao); if (c.hinh && c.hinh.loai === 'khoi') soatHinhDe(c.hinh, k, loi);
    [...(c.goi_y || []), ...(c.giai || [])].forEach((t) => { const x = chuoiSai(t, k); if (x) loi(x); });
    if (c.dang === 'tim-loi') {
      c.dong.forEach((d, i) => { if (i > c.sai) { const x = chuoiSai(d, k, false); if (x) loi(`dòng ${i + 1} cũng sai: ${x}`); return; } const x = chuoiSai(d, k, true, true); if (!x === (i === c.sai)) loi(i === c.sai ? `dòng ${i + 1} ghi là sai mà máy thấy đúng: ${d}` : `dòng ${i + 1} cũng sai: ${x}`); });
      const x = chuoiSai(c.sua, k, true, true); if (x) loi(`câu sửa: ${x}`); return { ...c, dt: 'so 0' };      // có "dt" thì phần soát phương trình không đọc nhầm các dòng này
    }
    if (c.dang === 'dung-sai') return { ...c, cac_y: c.cac_y.map((y) => { const x = y.dung && chuoiSai(y.c, k), z = chuoiSai(y.vi, k); if (x || z) loi(x || z); return y.dt && !/^(diem|duong|hai-tron|so) /.test(y.dt) ? { ...y, dt: thaySo(y.dt, k.bien) } : y; }) };
    if (c.dang === 'sap-xep') { c.buoc.forEach((d) => { const x = chuoiSai(d, k); if (x) loi(x); }); return c; }
    const dt = doiDt(c.kh); if (c.dang === 'chon') c.nhieu.forEach((x) => { const t = x.vi && chuoiSai(x.vi, k, false); if (t) loi(`vì sao sai "${noiDung(x)}": ${t}`); });
    return dt ? { ...c, dt } : c;
  } catch (e) { loi(e.message); return c; }
}
// Các nhịp giảng của một ý: "kh" còn hiệu lực tới khi có "kh" mới; nhịp nào có hỏi thì "kh" phải ghi cả số cần ra
export function soatGiangKhoi(ds, loi) {
  let k = null;
  ds.forEach((n, i) => { try { if (n.kh) { k = docKh(n.kh); if (n.chon) n.dt = doiDt(n.kh); } if (n.kh === '') k = null; if (!k) return; [n.bang, ...(n.cot || [])].filter(Boolean).forEach((t) => { const x = chuoiSai(t, k); if (x) loi(i, x); }); if (n.hinh && n.hinh.loai === 'khoi') soatHinhDe(n.hinh, k, (t) => loi(i, t)); } catch (e) { loi(i, e.message); } });
}
// Đề bài viết vở: soát đề và bài giải mẫu rồi cất "kh" đi, phần soát chung không cần biết tới nó
export function soatVoKhoi(d, loi) {
  if (!d.kh) return; try { const k = docKh(d.kh); soatLoi(d.doc, k, loi); d.phe.forEach((p) => [...p.mau.flat(), ...(p.thua || [])].forEach((t) => { const x = typeof t === 'string' && chuoiSai(t, k); if (x) loi(x); })); } catch (e) { loi(e.message); } delete d.kh;
}

// ---------- Hình vẽ ----------
const DOI = { mm: 0.1, cm: 1, dm: 10, m: 100, '': 1 }, chuSo = (t) => { const m = /^(\d+(?:,\d+)?)\s*(mm|cm|dm|m)?$/.exec(String(t)); return m && Number(m[1].replace(',', '.')) * DOI[m[2] || '']; };
const TRUONG = ['loai', 'k', 'r', 'h', 'l', 'phan', 'ds', 'do', 'ten', 'ben', 'doan', 'dut', 'cam', 'xanh', 'vuong', 'cham', 'to', 'quay', 'nam', 'ho', 'cat', 'nuoc', 'bi', 'trong', 'day', 'cao', 'phac', 'chu', 'dau'];
// Mọi số ghi trên một hình: [loại (r, d, h, l, H, N), số ghi (đổi ra cm), số thật trên hình, phần thứ mấy]
function soGhi(h) {
  const kq = [], them = (t, chu, that, p = 0) => { const x = chuSo(chu); if (x) kq.push([t, x, that, p]); }, D = h.do || {};
  if (h.k === 'trai-tru' || h.k === 'trai-non') { const r = gan(tinh(h.r)); them('r', D.r, r); if (h.h) them('h', D.h, gan(tinh(h.h))); if (h.l) them('l', D.l, gan(tinh(h.l))); if (D.goc && /^\d+°$/.test(D.goc) && Math.abs(parseFloat(D.goc) - 360 * r / gan(tinh(h.l))) > 0.6) throw new Error(`góc hình quạt ghi ${D.goc} mà trên hình là ${(360 * r / gan(tinh(h.l))).toFixed(1)}°`); return kq; }
  const ds = cacPhan(h), trong = (h.trong || [])[0];
  Object.entries(D).forEach(([t, chu]) => { const [, loai, so] = /^([a-zA-Z])(\d?t?)$/.exec(t), p = so.endsWith('t') ? { r: gan(tinh(trong.r)), h: gan(tinh(trong.h || '0')) } : ds[(so || 1) - 1]; them(loai, chu, { r: p.r, d: 2 * p.r, h: p.h || p.r, l: Math.hypot(p.r, p.h), H: ds.at(-1).y + (ds.at(-1).h || ds.at(-1).r), N: h.nuoc && gan(tinh(h.nuoc)) }[loai], so.endsWith('t') ? -1 : (so || 1) - 1); });
  return kq;
}
export function soatHinhKhoi(h, loi) {
  if (h.loai !== 'khoi') return;
  try {
    [h, ...(h.ds || [])].forEach((x) => { Object.keys(x).forEach((t) => { if (!TRUONG.includes(t)) loi(`hình khối không có trường "${t}"`); }); if (x.ds) return; const g = h.phac ? [] : soGhi(x), ti = g[0] && g[0][2] / g[0][1]; g.forEach(([t, a, b]) => { if (Math.abs(b / a / ti - 1) > 0.012) loi(`hình khối: số ghi ở "${t}" không đúng tỉ lệ với số khác trên hình`); }); });
    const ti = (h.ds || []).map((x) => soGhi(x)[0]).filter(Boolean).map(([, a, b]) => b / a); if (!h.phac && ti.some((x) => Math.abs(x / ti[0] - 1) > 0.012)) loi('hình khối: các hình cạnh nhau không cùng tỉ lệ');
  } catch (e) { loi(`hình khối: ${e.message}`); }
}
// Số ghi trên hình phải là số đo của khối trong "kh"
function soatHinhDe(h, k, loi) {
  (h.ds || [h]).forEach((x) => soGhi(x).forEach(([t, a]) => { if (!'rdhl'.includes(t)) return; if (!k.khoi.some((y) => y.v[t] && Math.abs(((u) => u - Math.round(u))(Math.log10(gan(y.v[t]) / a))) < 1e-6)) loi(`trên hình ghi ${t} = ${a} cm mà khối trong "kh" không có số đo ấy`); }));
}
