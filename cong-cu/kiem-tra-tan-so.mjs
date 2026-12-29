// SOÁT PHẦN TẦN SỐ, XÁC SUẤT CỦA TOÁN 9, phần riêng của kiem-tra.js.
// - Hình: dãy số liệu, biểu đồ ghép nhóm, bảng hai chiều, sơ đồ cây có đủ trường và vẽ được; bảng có hàng "Tần số", "Tần số tương đối"
//   thì mỗi tỉ lệ phải bằng tần số chia cho tổng (làm tròn đúng số chữ số đã ghi), cộng lại đủ 100%.
// - Câu hỏi có trường "ks" (khảo sát): máy tự đếm trên số liệu thật hoặc liệt kê hết không gian mẫu rồi so với đáp án.
//     "ks": "N('x == 3')"                                     số liệu lấy trên hình của câu; chỉ hỏi một thứ thì viết gọn như vậy
//     "ks": { "kg": { "a": "1..6", "b": "1..6" }, "voi": "a != b", "E": "a + b == 7", "hoi": "P(E)" }        không gian mẫu a, b
//   "hoi" là biểu thức JavaScript, trong đó: n là số kết quả (hoặc số số liệu), N('điều kiện') là số kết quả hợp, P('điều kiện') là xác suất;
//   E, F là điều kiện ghi sẵn; B(hàng, cột) là một ô của bảng (đếm từ 1, không kể ô tên), S(hàng) là tổng một hàng; so(k) là số thứ k trên biểu đồ;
//   lựa chọn là nhóm [150; 155) thì dùng lo, hi, hoi phải ra đúng, sai.
//   Lựa chọn là tập hợp thì máy so với cả không gian mẫu (hoi: "Omega") hoặc với tập các kết quả thuận lợi (hoi: "tap(E)").
//   Câu ghép, câu bốn ý: mỗi vế, mỗi ý một biểu thức, để ở "cap" (danh sách) hoặc "ks" của từng ý.
import { cacBien, doc, dungKhong, raChuoi, tinh } from '../app/cong-thuc.js';
import { noiDung } from '../app/tao-cau.js';
import { HINH_TAN_SO, oHop } from '../app/hinh-tan-so.js';

const TRUONG = {
  solieu: ['loai', 'so', 'hang'], nhom: ['loai', 'kieu', 'moc', 'so', 'den', 'buoc', 'don_vi', 'truc', 'ghi', 'hoi', 'sang', 'cao'],
  haichieu: ['loai', 'doc', 'ngang', 'chu', 'o', 'bo', 'sang', 'trong', 'cao'], cay: ['loai', 'chu', 'nhanh', 'sang', 'cao'],
};
export const HINH_TS = Object.keys(TRUONG);
const so = (s) => { const g = tinh(String(s).replace('%', '')); return Number(g.t) / Number(g.m); };
const gan = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const lamSo = (s) => { const m = /^\$?([^$=~]+)\$?$/.exec(String(s).trim()); if (!m) return null; try { const n = doc(m[1]); return n.k === 'khoang' || cacBien(n).size ? null : so(m[1]); } catch (e) { return null; } };
const le = (s) => (String(s).split(',')[1] || '').replace(/\D/g, '').length;      // số chữ số sau dấu phẩy

export function soatHinhTS(h, sai, xem = () => {}) {
  if (h.loai === 'bang') return bangTanSo(h, sai, xem);
  if (!TRUONG[h.loai]) return;
  Object.keys(h).forEach((k) => { if (!TRUONG[h.loai].includes(k)) sai(`hình "${h.loai}" không có trường "${k}"`); });
  try {
    if (h.loai === 'solieu') { if (!(h.so || []).length) return sai('dãy số liệu phải có "so"'); if (h.so.length % (h.hang || 10)) sai(`có ${h.so.length} số liệu, hàng cuối bị hụt, nên đổi "hang"`); return; }
    if (h.loai === 'nhom') {
      const m = h.moc.map(so), v = h.so.map(so), b = m[1] - m[0];
      if (m.length !== v.length + 1) return sai('biểu đồ ghép nhóm: số mốc phải hơn số nhóm đúng 1');
      if (m.some((x, i) => i && !gan(x - m[i - 1], b)) || !(b > 0)) sai('biểu đồ ghép nhóm: các nhóm phải dài bằng nhau, mốc tăng dần');
      if (h.kieu && !['cot', 'doan', 'ca'].includes(h.kieu)) sai('biểu đồ ghép nhóm: "kieu" là cot, doan hoặc ca');
      const den = Number(h.den), buoc = Number(h.buoc);
      if (!(den > 0) || !(buoc > 0) || den / buoc % 1 || den / buoc > 8) sai('biểu đồ phải có den, buoc, chia trục chẵn vạch và không quá 8 vạch');
      v.forEach((x) => { if (x < 0 || x > den) sai(`số ${x} nằm ngoài trục`); if (!h.ghi && x / buoc * 2 % 1) sai(`số ${x} không nằm trên vạch hay giữa hai vạch; thêm "ghi": true`); });
      if (h.don_vi === '%' && !gan(v.reduce((x, y) => x + y, 0), 100)) sai(`các phần trăm cộng lại được ${v.reduce((x, y) => x + y, 0)}`);
    }
    if (h.loai === 'haichieu') {
      const dem = (dk) => h.doc.flatMap((_, i) => h.ngang.map((_, j) => oHop(h, dk, i, j))).filter(Boolean).length;
      if (h.chu && h.chu.length !== 2) sai('bảng hai chiều: "chu" là tên hàng và tên cột');
      [...(h.bo || []), ...(h.sang || [])].forEach((k) => { if (!dem([k])) sai(`bảng hai chiều: không có ô nào hợp với "${k}"`); });
    }
    if (h.loai === 'cay') { const n = h.nhanh.flatMap(([, d]) => d).length; if (h.chu && h.chu.length !== 2) sai('sơ đồ cây: "chu" là tên hai bước'); (h.sang || []).forEach((i) => { if (!(i < n)) sai(`sơ đồ cây không có kết quả thứ ${i}`); }); }
    const { svg } = HINH_TAN_SO[h.loai](h); if (/NaN|undefined/.test(svg)) sai(`hình "${h.loai}" vẽ hỏng, xem lại số`);
  } catch (e) { sai(`hình "${h.loai}": ${e.message}`); }
}
// Bảng tần số: tỉ lệ có đúng bằng tần số chia tổng, cộng lại có đủ 100% không
function bangTanSo(h, sai, xem) {
  const hang = (re) => h.hang.find((g) => re.test(g[0])), f = hang(/tương đối|tỉ lệ|phần trăm/i), m = h.hang.find((g) => /^(tần số|số )/i.test(g[0]) && !/tương đối/i.test(g[0]) && g !== h.hang[0]);
  if (!f || f.slice(1).some((x) => !/^[\d,]+%?$/.test(x))) return;
  const cot = h.hang[0].slice(1).map((t, i) => (/^(cộng|tổng)$/i.test(t) ? -1 : i)).filter((i) => i >= 0), p = f.slice(1), t = cot.reduce((x, i) => x + so(p[i]), 0);
  if (!gan(t, 100)) xem(`bảng: các tần số tương đối cộng lại được ${+t.toFixed(3)}%, có phải do làm tròn không`);
  if (!m || m.slice(1).some((x) => !/^\d+$/.test(x))) return;
  const n = cot.reduce((x, i) => x + so(m[i + 1]), 0);
  cot.forEach((i) => { const d = so(m[i + 1]) / n * 100, c = le(p[i]); if (Math.abs(d - so(p[i])) > 0.5 * 10 ** -c + 1e-9) sai(`bảng: ${m[i + 1]} trên ${n} là ${+d.toFixed(3)}%, không phải ${p[i]}`); });
}

// ---------- Trường "ks" ----------
const giaTri = (s) => { const k = /^(-?\d+)\.\.(-?\d+)$/.exec(String(s).trim()); return k ? Array.from({ length: k[2] - k[1] + 1 }, (_, i) => +k[1] + i) : String(s).split('|').map((x) => (/^-?\d+$/.test(x.trim()) ? +x : x.trim())); };
// Mọi kết quả, mỗi kết quả là { a, b, ... }; hoặc mọi số liệu { x }
function moiTruong(ks, h) {
  let ds = [], ten = ['x'];
  if (ks.kg) {
    ten = Object.keys(ks.kg); ds = [{}];
    for (const t of ten) ds = ds.flatMap((r) => giaTri(ks.kg[t]).map((v) => ({ ...r, [t]: v })));
  } else if (h && h.loai === 'solieu') ds = h.so.map((v) => ({ x: /^-?[\d,]+$/.test(v) ? so(v) : v }));
  const hop = (dk) => { const f = new Function(...ten, `return (${dk});`); return ds.filter((r) => { const v = f(...ten.map((t) => r[t])); if (typeof v !== 'boolean') throw new Error(`điều kiện "${dk}" không ra đúng, sai`); return v; }); };
  if (ks.voi) ds = hop(ks.voi);
  const E = ks.E, F = ks.F, B = (r, c) => { const v = h.hang[r - 1][c]; return /^[\d,]+%?$/.test(v) ? so(v) : v; };
  const mt = { n: ds.length, N: (k) => hop(k).length, P: (k) => hop(k).length / ds.length, B, S: (r) => h.hang[r - 1].slice(1).reduce((x, y) => x + so(y), 0), so: (k) => so(h.so[k - 1]), E, F, Math };
  const chuKq = (r) => (ten.length > 1 ? `(${ten.map((t) => r[t]).join(', ')})` : String(r[ten[0]]));
  return { ds, hop, chuKq, tinh: (bt, them = {}) => { const m = { ...mt, ...them }; return new Function(...Object.keys(m), `return (${bt});`)(...Object.values(m)); } };
}
const tapTrong = (s) => { const m = /tap\((.*)\)[^)]*$/.exec(s); if (!m) return null; return doc(`tap(${m[1]})`).ds.map((x) => chuCua(x)); };
const chuCua = (n) => (n.k === 'capkq' ? `(${n.ds.map(chuCua).join(', ')})` : n.k === 'so' || n.k === 'chu' || n.k === 'bien' ? n.v : n.k === 'hai' ? chuCua(n.a) + chuCua(n.b) : '?');
const cungTap = (a, b) => [...a].sort().join('|') === [...b].sort().join('|');

const lieuSoat = (m, ks) => (ds, sai, ten, dung = true) => (ds || []).forEach((s) => {
  const f = m.ds.length && 'x' in m.ds[0] && /^Tần số của (\d+) là (\d+)$/.exec(s);
  if (f && (m.hop(`x == ${f[1]}`).length === +f[2]) !== dung) sai(`${ten}: máy đếm được tần số của ${f[1]} là ${m.hop(`x == ${f[1]}`).length}: ${s}`);
  // n(Omega), n(E), P(E) và Omega = tap(...) viết trong lời giải phải khớp với phép đếm
  for (const [, p] of String(s).matchAll(/\$([^$]*)\$/g)) {
    const k = /^\s*~?\s*(n|P)\((Omega|E|F)\)\s*(?:=|~=)(.*)$/.exec(p), t = /^\s*~?\s*Omega = (tap\(.*\))/.exec(p);
    let v = null, can;
    if (t && !/\.\.\./.test(p)) { if (cungTap(tapTrong(t[1]), m.ds.map(m.chuKq)) !== dung) sai(`${ten}: tập hợp ${dung ? 'không đủ hoặc thừa' : 'ghi là sai mà lại đủ'} kết quả: ${p}`); continue; }
    if (!k || (k[2] !== 'Omega' && !ks[k[2]])) continue;
    v = lamSo(k[3].split(/~?=/).pop()); if (v === null) continue;
    if (k[1] === 'P' && /%\s*$/.test(p)) v /= 100;
    const e = k[2] === 'Omega' ? m.ds.length : m.hop(ks[k[2]]).length; can = k[1] === 'n' ? e : e / m.ds.length;
    if (gan(v, can) !== dung) sai(`${ten}: máy đếm được ${k[1]}(${k[2]}) = ${can}${dung ? '' : ' nên dòng này lại đúng'}: ${p}`);
  }
});

// Trả về null nếu câu không có "ks", true nếu đã soát được đáp án, false nếu mới soát được lời giải
export function soatKS(c, sai) {
  const ks = typeof c.ks === 'string' ? { hoi: c.ks } : c.ks;
  const coY = c.dang === 'dung-sai' && c.cac_y.some((y) => y.ks);
  if (!ks && !coY) return null;
  try {
    const m = moiTruong(ks || {}, c.hinh), xet = lieuSoat(m, ks || {});
    xet(c.giai, sai, 'lời giải'); xet(c.goi_y, sai, 'gợi ý');
    if (c.dang === 'dung-sai') { let het = true; c.cac_y.forEach((y, i) => { if (!y.ks) { het = false; return; } const v = m.tinh(y.ks); if (typeof v !== 'boolean') sai(`ý ${'abcd'[i]}: "ks" phải ra đúng, sai`); else if (v !== y.dung) sai(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy đếm ra ${v ? 'đúng' : 'sai'}: ${y.c}`); }); return het; }
    if (c.dang === 'tim-loi') { xet(c.dong.slice(0, c.sai), sai, 'dòng chưa tới chỗ sai'); xet([c.dong[c.sai]], sai, 'dòng sai', false); xet([c.sua], sai, 'câu sửa'); return false; }
    if (c.dang === 'sap-xep') { xet(c.buoc, sai, 'bước'); return false; }
    if (c.dang === 'ghep') { if (!ks.cap || ks.cap.length !== c.cap.length) { sai('"ks" của câu ghép phải có "cap", mỗi cặp một biểu thức'); return false; } const g = ks.cap.map((b) => m.tinh(b)); c.cap.forEach(([a, b], i) => { const v = lamSo(b); if (v === null) sai(`vế phải "${b}" không phải là số`); else g.forEach((x, j) => { if (gan(x, v) !== (i === j)) sai(`${c.cap[j][0]} và ${b} ${i === j ? `KHÔNG hợp nhau, máy đếm ra ${x}` : 'cũng ghép được'}`); }); }); return true; }
    if (!ks.hoi) return false;
    if (c.dang === 'dien') {
      const v = [].concat(ks.hoi).map((b) => m.tinh(b)), d = c.dap.split(';').map(so);
      if (v.length !== d.length || v.some((x, i) => !gan(x, d[i]))) sai(`đáp số ${c.dap} mà máy đếm ra ${v.join('; ')}`);
      return true;
    }
    if (c.dang === 'chon') {
      const ds = [c.dung, ...c.nhieu.map(noiDung)], nguoc = /\*\*(không|sai)\*\*/i.test(c.de) && ks.nguoc;
      let v;
      if (/^(Omega|tap\((E|F)\))$/.test(ks.hoi)) { const can = (ks.hoi === 'Omega' ? m.ds : m.hop(ks[ks.hoi[4]])).map(m.chuKq); v = ds.map((s) => { const t = tapTrong(s); return t ? cungTap(t, can) : null; }); }
      else if (/\blo\b|\bhi\b/.test(ks.hoi)) v = ds.map((s) => { const k = /\[([^;]+);([^)]+)\)/.exec(s); return k ? m.tinh(ks.hoi, { lo: so(k[1]), hi: so(k[2]) }) : null; });
      else { const can = m.tinh(ks.hoi); v = ds.map((s) => { const x = lamSo(s.replace(/\$\s+\S.*$/, '$')); return x === null ? null : gan(x, can); }); }
      if (v[0] === null) { sai(`"ks": không đọc được lựa chọn đúng "${c.dung}"`); return false; }
      v.forEach((x, i) => { if (x !== null && x !== ((i === 0) !== !!nguoc)) sai(`lựa chọn "${ds[i]}" ${i ? 'cũng đúng' : 'KHÔNG đúng'} theo phép đếm của máy`); });
      return v.every((x) => x !== null);
    }
  } catch (e) { sai(`"ks": ${e.message}`); }
  return false;
}
// Câu hỏi giữa giờ có "ks": như câu chọn đáp án
export const soatNhipKS = (n, sai) => soatKS({ dang: 'chon', de: '', ks: n.ks, hinh: n.hinh, dung: n.chon[n.dung], nhieu: n.chon.filter((_, i) => i !== n.dung) }, sai);
// Bài giải mẫu của phần viết vở
export function soatMauKS(ks, mau, sai) {
  try { const m = moiTruong(ks, null), xet = lieuSoat(m, ks); const dong = mau.flatMap((s) => s.split('\n')); xet(dong, sai, 'bài giải mẫu'); if (!dong.some((s) => /n\(Omega\) =/.test(s)) || !dong.some((s) => /P\((E|F)\) =/.test(s))) sai('bài giải mẫu phải có n(Omega) và P(E)'); } catch (e) { sai(`"ks": ${e.message}`); }
}
