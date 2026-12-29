// SOÁT CÂU VỀ CĂN BẬC HAI, CĂN BẬC BA, phần riêng của kiem-tra.js. Cách ghi các trường "dk", "pt", "tap", "kt" ở SOAN-BAI.md.
// - Điều kiện viết trong đề, trên bảng ("với $~x >= 0$, $~x != 4$") được đọc ra, đẳng thức chỉ thử ở những giá trị thoả mãn.
// - Đề có chữ dưới căn, dưới mẫu mà thiếu điều kiện thì báo.
// - Phương trình, bất phương trình, điều kiện xác định: thử từng giá trị trên một lưới số, hai mệnh đề phải cùng đúng cùng sai ở mọi chỗ.
import { bang, boQua, cacBien, dau, doc, dungKhong, gan, luonBang, ps, raChuoi, raThapPhan, soSanh, tinh, tru } from '../app/cong-thuc.js';
import { congThucTrong, noiDung } from '../app/tao-cau.js';

const CO_CAN = /(?:sqrt|cbrt)\(/, HE = /he\(/;
export const coCan = (c) => { const s = JSON.stringify(c); return !HE.test(s) && (CO_CAN.test(s) || !!c.dk || !!c.tap || /\^2/.test(c.pt)); };
const laQH = (p) => { try { const n = doc(p); return n.k === 'qh' && n.ve.every(Boolean) && !/[?']/.test(p) ? n : null; } catch (e) { return null; } };
const tachDk = (s) => (s ? s.split(';').map((x) => x.trim()).filter(Boolean) : []);

// Các điều kiện viết bằng lời trong một dòng: sau chữ "với", "khi", "điều kiện"..., nối tiếp nhau bằng dấu phẩy hay chữ "và"
export function dieuKien(s) {
  const kq = [], ds = ('' + s).split('$'); let noi = false;
  for (let i = 1; i < ds.length; i += 2) {
    const n = /^\s*~/.test(ds[i]) && laQH(ds[i]), truoc = ds[i - 1];
    const la = n && cacBien(n).size && n.dau.every((d) => ['<', '>', '<=', '>=', '!='].includes(d));
    noi = !!la && (/(?:^|[^\p{L}])(?:với|khi|điều kiện|điều kiện xác định:?|biết|cho|vì|do|nếu|mà|có)\s*:?\s*$/iu.test(truoc) || (noi && /^\s*(?:,|;|và|, và)\s*$/.test(truoc)));
    if (noi) kq.push(ds[i].replace(/^\s*~/, '').trim());
  }
  return kq;
}
// Điều kiện dùng cho một dòng: chữ nào dòng ấy tự nói điều kiện thì theo dòng ấy, còn lại theo điều kiện chung của câu
export function dkDung(chung, dong) {
  const rieng = dieuKien(dong), chu = new Set(rieng.flatMap((d) => [...cacBien(doc(d))]));
  return chung.filter((d) => ![...cacBien(doc(d))].some((x) => chu.has(x))).concat(rieng);
}

// Mệnh đề p (đã đọc) có đúng khi các chữ nhận giá trị trong bien không. Chỗ không xác định thì là sai; null là máy không tính được
function dungTai(p, bien) {
  try { return dungKhong(p, bien); } catch (e) { if (/^(chia cho 0|căn của số âm)/.test(e.message)) return false; if (boQua(e) || /giá trị có căn/.test(e.message)) return null; throw e; }
}
const xacDinh = (n, bien) => { try { tinh(n, bien); return true; } catch (e) { if (/^(chia cho 0|căn của số âm)/.test(e.message)) return false; if (boQua(e)) return null; throw e; } };
const ca = (ds, x) => { let kq = true; for (const f of ds) { const v = f(x); if (v === false) return false; if (v === null) kq = null; } return kq; };
const mot = (ds, x) => { let kq = false; for (const f of ds) { const v = f(x); if (v === true) return true; if (v === null) kq = null; } return kq; };

// Lựa chọn viết bằng lời thành mệnh đề theo chữ an: "$~x >= 0$, $~x != 4$", "$~x = 2$ hoặc $~x = -2$", "0; 1; 9", "mọi số", "không có số nào"
function menhDe(s, an) {
  const t = ('' + s).trim(), tran = t.replace(/\$/g, '');
  if (/mọi (?:số|giá trị|\$?[a-z]\$?)/i.test(t)) return () => true;
  if (/không có|vô nghiệm|không \$?[a-z]\$? nào/i.test(t)) return () => false;
  if (/^-?[\d,/]+(?:\s*;\s*-?[\d,/]+)*$/.test(tran)) { const ds = tran.split(';').map((x) => tinh(x.trim())); return (x) => ds.some((d) => bang(d, x)); }
  const ds = t.split('$'), nhom = [[]];
  for (let i = 1; i < ds.length; i += 2) {
    const n = laQH(ds[i]); if (!n || !/^\s*~/.test(ds[i]) || [...cacBien(n)].some((x) => x !== an)) return null;
    if (i > 1 && /hoặc/.test(ds[i - 1])) nhom.push([]);
    nhom[nhom.length - 1].push((x) => dungTai(ds[i], { [an]: x }));
  }
  return nhom[0].length ? (x) => mot(nhom.map((g) => (y) => ca(g, y)), x) : null;
}

// Lưới số để thử: số nguyên, số nửa, số phần tư, cùng mọi con số có mặt trong câu và hai bên sát nó
const LUOI = (() => { const kq = []; for (let k = -40; k <= 200; k++) kq.push(ps(k)); for (let k = 15; k <= 40; k++) kq.push(ps(k * k)); for (let k = -39; k < 90; k++) { if (k % 2) kq.push(ps(k, 2)); if (k % 4) kq.push(ps(k, 4)); if (k % 9) kq.push(ps(k, 9)); } return kq; })();
function luoiCua(ds) {
  const them = [];
  const di = (n) => { if (!n || typeof n !== 'object') return; if (!cacBien(n).size && n.k !== 'qh' && n.k !== 'toado' && n.k !== 'chu' && n.k !== 'trong') { try { const g = tinh(n); [g, tru(ps(0), g), tinh('a^2', { a: g })].forEach((x) => { them.push(x); if (!x.can) them.push(tru(x, ps(1, 1000)), tru(x, ps(-1, 1000))); }); } catch (e) { /* không phải số */ } } [n.a, n.b, ...(n.ve || []), ...(n.ds || [])].forEach(di); };
  ds.filter(Boolean).forEach((s) => ('' + s).split(s.includes('$') ? '$' : '\n').forEach((p, i) => { if (s.includes('$') && !(i % 2)) p = /^[\s\d;,/-]+$/.test(p) ? p : ''; p.split(';').forEach((q) => { try { if (q.trim()) di(doc(q)); } catch (e) { /* chữ thường */ } }); }));
  return LUOI.concat(them);
}
// Hai mệnh đề khác nhau ở giá trị nào (null là giống nhau ở mọi chỗ thử được)
const khacO = (f, g, luoi, dk) => luoi.find((x) => { if (!ca(dk, x)) return false; const u = f(x), v = g(x); return u !== null && v !== null && u !== v; });
const theoDk = (dk, an) => dk.filter((d) => [...cacBien(doc(d))].join() === an).map((d) => (x) => dungTai(d, { [an]: x }));

// Đề có biểu thức mà ở vài giá trị được phép lại không xác định thì đề thiếu điều kiện
export function thieuDk(ds, dk) {
  for (const s of ds.filter(Boolean)) for (const [i, p] of (s.includes('$') ? s.split('$') : ['', s]).entries()) {
    if (!(i % 2) || /[?']|he\(/.test(p)) continue;
    let n; try { n = doc(p); } catch (e) { continue; }
    const an = [...cacBien(n)]; if (!an.length || n.k === 'toado' || !/rt\(|\/|:/.test(p)) continue;
    const khong = (n.ve || [n]).filter(Boolean), nhan = dk.filter((d) => [...cacBien(doc(d))].every((x) => an.includes(x)));
    for (let k = 0; k < (an.length === 1 ? LUOI.length : 500); k++) {
      const bien = {}; an.forEach((x) => { bien[x] = an.length === 1 ? LUOI[k] : LUOI[Math.floor(Math.random() * LUOI.length)]; });
      if (!nhan.every((d) => dungTai(d, bien))) continue;
      if (khong.some((v) => xacDinh(v, bien) === false)) return `"${p}" không xác định khi ${an.map((x) => `${x} = ${raChuoi(bien[x])}`).join(', ')}, đề phải ghi điều kiện`;
    }
  }
  return null;
}

// Số chữ số thập phân mà đề bắt làm tròn, null là đề không nói
export function lamTron(de) {
  const m = /làm tròn[^.$]*?(?:hàng (đơn vị|phần mười|phần trăm|phần nghìn)|chữ số thập phân thứ (nhất|hai|ba))/i.exec(de), c = /độ chính xác (?:là )?\$?(0,0*5)/.exec(de);
  if (m) return { 'đơn vị': 0, 'phần mười': 1, 'phần trăm': 2, 'phần nghìn': 3, nhất: 1, hai: 2, ba: 3 }[m[1] || m[2]];
  return c ? c[1].length - 3 : null;
}
const tron = (g, le) => { const m = 10n ** BigInt(le), am = dau(g) < 0, a = am ? tru(ps(0), g) : g; let k = BigInt(Math.floor(gan(a) * 10 ** le + 0.5)); for (const d of [k + 1n, k, k - 1n]) if (soSanh(a, ps(2n * d - 1n, 2n * m)) >= 0) { k = d; break; } return ps(am ? -k : k, m); };
// $sqrt(2) ~= 1,41$: phải là đúng số làm tròn tới chừng ấy chữ số
export function ganDung(a, b, chuB) { const le = /^\s*-?\d+(?:,(\d+))?\s*$/.exec(chuB); return le ? bang(tron(a, (le[1] || '').length), b) : Math.abs(gan(a) / gan(b) - 1) < 0.01; }

const nho = new Map();
function tapNguyen(tap, dk) {
  const ma = tap + '|' + dk.join(); if (nho.has(ma)) return nho.get(ma);
  const an = [...cacBien(doc(tap.replace(/^nguyen:/, '')))][0], ds = [], loc = theoDk(dk, an), bt = /^nguyen:/.test(tap) && doc(tap.slice(7));
  for (let k = -300; k <= 3000; k++) { const x = ps(k); if (!ca(loc, x)) continue; if (bt) { try { const g = tinh(bt, { [an]: x }); if (!g.can && g.m === 1n) ds.push(k); } catch (e) { if (!boQua(e)) throw e; } } else if (dungTai(tap, { [an]: x })) ds.push(k); }
  nho.set(ma, ds); return ds;
}

// Trả về null nếu câu không thuộc phần này, true nếu máy đã soát được đáp án, false nếu mới soát được một phần
export function soatCan(c, dk, loi, bao) {
  if (!coCan(c)) return null;
  const biet = /[Tt]ìm \$[a-z]\$,? biết \$~([^$]+)\$/.exec(c.de); if (biet) dk = dk.filter((d) => d !== biet[1].trim());      // "Tìm x biết ..." là đề, không phải điều kiện
  const hoiDk = /xác định|có nghĩa/.test(c.de), tim = /[Tt]ìm (?:\p{L}+ )*\$[a-z]\$|[Gg]iải phương trình|[Gg]iải bất phương trình|nghiệm|[Bb]iết/u.test(c.de), ds = c.dang === 'chon' ? [c.dung, ...c.nhieu.map(noiDung)] : [];
  if (!hoiDk && !tim && !c.tap && !/(?:khi|tại) \$~[a-z] = /.test(c.de)) { const t = thieuDk([c.de, c.bang], dk); if (t) loi(t); }
  if (c.dang === 'chon' && /Rút gọn|[Đđ]ưa thừa số ra|[Tt]rục căn|[Kk]hử mẫu/.test(c.de)) for (const m of ('' + c.dung).matchAll(/sqrt\((\d+)\)/g)) for (let k = 2; k * k <= +m[1]; k++) if (+m[1] % (k * k) === 0) bao(`đáp án còn đưa được thừa số ra ngoài căn: ${c.dung}`);
  if (c.dang === 'dung-sai') return null;
  // Tập các số nguyên: đếm, tính tổng, tìm lớn nhất, nhỏ nhất, hoặc kể ra
  if (c.tap) {
    const t = tapNguyen(c.tap, dk), muon = { dem: t.length, tong: t.reduce((a, b) => a + b, 0), max: Math.max(...t), min: Math.min(...t) }[c.hoi || 'dem'];
    if (!t.length || t.includes(3000)) loi(`tập số nguyên của đề có ${t.length} số, xem lại "tap" và điều kiện`);
    if (c.dang === 'dien') { if (!bang(tinh(c.dap), ps(muon))) loi(`đáp số ${c.dap} khác ${muon}, các số thoả mãn là ${t.join('; ')}`); return true; }
    if (c.dang === 'chon') { ds.forEach((s, i) => { const v = c.hoi ? congThucTrong(s) || s : s.replace(/[$\s]/g, ''), ok = c.hoi ? bang(tinh(v), ps(muon)) : v.split(';').map(Number).sort((a, b) => a - b).join() === t.join(); if (ok !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}, các số thoả mãn là ${t.join('; ')}`); }); return true; }
  }
  // Giá trị tính ra từ "pt": "x = ...", có làm tròn nếu đề bắt
  const tinhRa = c.pt && /^\s*([a-z])\s*=\s*(.+)$/.exec(c.pt), le = lamTron(c.de);
  if (tinhRa && !cacBien(doc(tinhRa[2])).size) {
    let g = tinh(tinhRa[2]); if (le !== null) g = tron(g, le);
    if (c.dang === 'dien') { if (!bang(tinh(c.dap), g)) loi(`đáp số ${c.dap} khác ${raThapPhan(g)} tính từ ${c.pt}`); return true; }
    if (c.dang === 'chon') { ds.forEach((s, i) => { const v = congThucTrong(s) || s.replace(/\$/g, '').replace(/[^\d,\s/-].*$/u, '').trim(); if ((!!v && bang(tinh(v), g)) !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}, đáng lẽ ${raThapPhan(g)}`); }); return true; }
  }
  // Hai ô trống trong một đẳng thức: $~(1 + sqrt(3))^2 = ? + ?sqrt(3)$
  if (c.dang === 'dien' && c.kieu === 'cap') { const m = /\$~([^$]*\?[^$]*\?[^$]*)\$/.exec(c.de); if (!m) return false; const o = c.dap.split(';'); let k = 0; const n = doc(m[1].replace(/\?/g, () => `(${o[k++]})`)); if (!luonBang(n.ve[0], n.ve[1], dk)) loi(`điền ${c.dap} vào thì sai: ${m[1]}`); return true; }
  // Chọn khẳng định đúng (hay sai): lựa chọn nào cũng là một phép so sánh giữa các số, không có chữ
  if (c.dang === 'chon' && !c.pt) { const m = ds.map((s) => { const p = congThucTrong(s), n = p && laQH(p); return n && !cacBien(n).size ? dungTai(p, {}) : null; }), nguoc = /\*\*sai\*\*/i.test(c.de); if (m.every((x) => x !== null)) { m.forEach((v, i) => { if (v !== ((i === 0) !== nguoc)) loi(`lựa chọn "${ds[i]}" là khẳng định ${v ? 'đúng' : 'sai'}`); }); return true; } }
  // Mệnh đề gốc của câu: "pt", phương trình trong đề, hoặc điều kiện xác định của biểu thức trong đề
  const trongDe = ('' + c.de).split('$').filter((_, i) => i % 2), chuan = trongDe.filter((p) => /^\s*~/.test(p) && laQH(p) && cacBien(doc(p)).size && !dk.includes(p.replace(/^\s*~/, '').trim()));
  const goc = c.pt || (tim && chuan.length === 1 ? chuan[0] : null), bt = !c.pt && hoiDk && trongDe.filter((p) => !/~|=/.test(p) && /rt\(|\//.test(p));
  const an = goc ? [...cacBien(doc(goc))] : bt && bt.length === 1 ? [...cacBien(doc(bt[0]))] : [];
  const chuCua = [c.pt, c.de, c.dap, ...ds, ...(c.dong || []), ...(c.buoc || []), ...(c.cap || []).flat()];
  if (an.length === 1 && (goc || bt)) {
    const [x0] = an, f = goc ? (x) => dungTai(goc, { [x0]: x }) : (x) => xacDinh(doc(bt[0]), { [x0]: x }), luoi = luoiCua(chuCua), loc = theoDk(dk, x0);
    if (c.dang === 'chon') {
      const g = ds.map((s) => menhDe(s, x0)); if (!g[0]) return false; let het = true;
      g.forEach((m, i) => { if (!m) { het = false; return; } const k = khacO(f, m, luoi, loc); if ((k === undefined) !== (i === 0)) loi(`lựa chọn "${ds[i]}" ${i ? 'cũng đúng' : `KHÔNG đúng, thử ${x0} = ${raChuoi(k)}`}`); });
      return het;
    }
    if (c.dang === 'dien') {
      const d = tinh(c.dap), bien = /nhỏ nhất/.test(c.de) ? -1 : /lớn nhất/.test(c.de) ? 1 : 0;
      if (bien) { const nguyen = /số nguyên|số tự nhiên/i.test(c.de), sai = luoi.filter((x) => (!nguyen || (!x.can && x.m === 1n)) && ca(loc, x) && f(x) === true && soSanh(x, d) === bien); if (!f(d) || !ca(loc, d) || sai.length) loi(`đáp số ${c.dap} không phải số ${bien < 0 ? 'nhỏ' : 'lớn'} nhất${sai.length ? `, còn ${raChuoi(sai[0])}` : ''}`); return true; }
      const ng = luoi.filter((x) => ca(loc, x) && f(x) === true).filter((x, i, a) => a.findIndex((y) => bang(x, y)) === i);
      if (ng.length !== 1) loi(`đề có ${ng.length} giá trị thoả mãn (${ng.slice(0, 4).map(raChuoi).join('; ')}), đáp số chỉ có một`);
      else if (!bang(c.hoi ? tinh(c.hoi, { [x0]: ng[0] }) : ng[0], d)) loi(`đáp số ${c.dap} khác ${raChuoi(c.hoi ? tinh(c.hoi, { [x0]: ng[0] }) : ng[0])}`);
      // Dòng lời giải nào mà đáp số không thoả mãn thì kể ra để tự xem (có thể là giá trị bị loại)
      (c.giai || []).concat(c.goi_y || []).forEach((s) => ('' + s).split('$').forEach((p, i) => { const n = i % 2 && /^\s*~/.test(p) && laQH(p); if (n && [...cacBien(n)].join() === x0 && ng.length === 1 && dungTai(p, { [x0]: ng[0] }) === false) bao(`"${p}" không đúng khi ${x0} = ${raChuoi(ng[0])}`); }));
      return true;
    }
  }
  // Xếp các số từ bé đến lớn
  if (c.dang === 'sap-xep' && /từ bé đến lớn/.test(c.de)) { const g = c.buoc.map((s) => tinh(congThucTrong(s))); g.slice(1).forEach((x, i) => { if (soSanh(g[i], x) >= 0) loi(`${c.buoc[i]} không bé hơn ${c.buoc[i + 1]}`); }); return true; }
  // Các dòng của một bài giải là phương trình cùng một chữ: dòng đúng thì cùng nghiệm, dòng sai thì khác
  if (['tim-loi', 'sap-xep'].includes(c.dang) && !c.khong_kiem) {
    const dong = c.dong || c.buoc, m = dong.map((s) => { const p = congThucTrong(s); const n = p && /^\s*~/.test(p) && laQH(p); return n && cacBien(n).size === 1 ? [...cacBien(n)][0] : null; });
    if (m.some((x) => !x || x !== m[0])) return null;
    const luoi = luoiCua(chuCua), loc = theoDk(dk, m[0]), g = dong.map((s) => menhDe(s, m[0]));
    for (let i = 1; i < g.length; i++) if ((khacO(g[i - 1], g[i], luoi, loc) === undefined) === (c.dang === 'tim-loi' && i === c.sai)) loi(`dòng ${i + 1} ${c.dang === 'tim-loi' && i === c.sai ? 'ghi là sai nhưng vẫn cùng nghiệm' : 'không cùng nghiệm với dòng trên'}: ${dong[i]}`);
    return c.dang === 'tim-loi' ? true : null;
  }
  // Ghép biểu thức với điều kiện xác định, ghép phương trình với nghiệm
  if (c.dang === 'ghep') {
    const an2 = [...new Set(c.cap.flat().flatMap((s) => ('' + s).split('$').filter((_, i) => i % 2).flatMap((p) => [...cacBien(doc(p))])))];
    if (an2.length !== 1 || !c.cap.every(([, b]) => /\$~|mọi|không/i.test(b))) return null;
    const [x0] = an2, luoi = luoiCua(chuCua), loc = theoDk(dk, x0), trai = c.cap.map(([a]) => { const p = congThucTrong(a); return !p ? null : /^\s*~/.test(p) ? menhDe(a, x0) : (x) => xacDinh(doc(p), { [x0]: x }); }), phai = c.cap.map(([, b]) => menhDe(b, x0));
    if (trai.concat(phai).some((x) => !x)) return false;
    trai.forEach((f, i) => phai.forEach((g, j) => { if ((khacO(f, g, luoi, loc) === undefined) !== (i === j)) loi(`${c.cap[i][0]} và ${c.cap[j][1]} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`); }));
    return true;
  }
  return null;
}
// Câu đúng sai: "kt" của từng ý là một khẳng định; có chữ thì phải đúng ở mọi giá trị thoả mãn điều kiện. "xd: biểu thức | điều kiện" là hỏi điều kiện xác định
export function soatYCan(c, dk, loi) {
  let het = true;
  c.cac_y.forEach((y, i) => {
    if (!y.kt) { het = false; return; }
    const xd = /^xd:(.+)\|(.+)$/.exec(y.kt), chu = [...cacBien(doc(xd ? xd[1] : y.kt))]; let v;
    if (xd) { const m = menhDe(xd[2].split(';').map((s) => `$~${s.trim()}$`).join(', '), chu[0]); v = khacO((x) => xacDinh(doc(xd[1]), { [chu[0]]: x }), m, luoiCua([xd[1], xd[2]]), []) === undefined; }
    else if (!chu.length) v = dungKhong(y.kt, {});
    else { const n = doc(y.kt); v = n.dau.length === 1 && n.dau[0] === '=' ? luonBang(n.ve[0], n.ve[1], dk) : chu.length === 1 && luoiCua([y.kt]).every((x) => !ca(theoDk(dk, chu[0]), x) || dungTai(y.kt, { [chu[0]]: x }) !== false); }
    if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`);
  });
  return het;
}
// Bài giải mẫu dạng "Cho biểu thức $~A = ...$": mọi dòng $~A = ...$ phải luôn bằng đề (có "$~x = 9$" cùng dòng thì so giá trị tại đó), điều kiện tìm ra phải đúng là điều kiện xác định
export function soatRutGon(doc_, mau, loi) {
  const lay = (s) => s.split('$').filter((p, i) => i % 2 && /^\s*~\s*A\s*=/.test(p)).map((p) => doc(p).ve.slice(1)), de = lay(doc_)[0]; if (!de) return null;
  const goc = de[0], dk = dieuKien(doc_), [an] = cacBien(goc); let co = 0;
  mau.flatMap((s) => s.split('\n')).forEach((s) => {
    const tai = /\$~\s*([a-z])\s*=\s*([\d/,]+)\$/.exec(s), tim = /điều kiện là (.+)/.exec(s);
    if (tim) { const m = menhDe(tim[1].replace(/\.$/, ''), an), k = khacO((x) => xacDinh(goc, { [an]: x }), m, luoiCua([doc_, s]), theoDk(dk, an)); if (k !== undefined) loi(`điều kiện sai ở ${an} = ${raChuoi(k)}: ${s}`); }
    lay(s).forEach((ve) => ve.forEach((v) => {
      if (cacBien(v).size) { co++; if (!luonBang(goc, v, dk)) loi(`không bằng biểu thức trong đề: ${s}`); }
      else if (tai) { co++; if (!bang(tinh(goc, { [an]: tinh(tai[2]) }), tinh(v))) loi(`sai giá trị: ${s}`); }
    }));
  });
  return co ? true : null;
}
