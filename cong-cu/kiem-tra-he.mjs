// SOÁT CÂU VỀ PHƯƠNG TRÌNH HAI ẨN VÀ HỆ PHƯƠNG TRÌNH, phần riêng của kiem-tra.js.
// Gốc của câu là hệ $~he(...)$ (hoặc một phương trình hai ẩn) ghi trong đề; đề bằng lời thì ghi ở "pt". Máy giải gốc ra nghiệm rồi:
// - cặp số, hệ, phương trình nào ở đáp án, bước giải, lời giải, gợi ý cũng phải hợp với nghiệm ấy, trừ dòng ghi là sai;
// - đáp án nhiễu thì phải không hợp; câu đúng sai có "kt" (một điều kiện viết theo x, y) thì thay nghiệm vào mà xét.
import { bang, cacBien, doc, dungKhong, ps, raChuoi, tinh } from '../app/cong-thuc.js';
import { noiDung } from '../app/tao-cau.js';

const tru = (u, v) => ps(u.t * v.m - v.t * u.m, u.m * v.m), nhan = (u, v) => ps(u.t * v.t, u.m * v.m), chia = (u, v) => ps(u.t * v.m, u.m * v.t), KHONG = ps(0);
const la0 = (u) => u.t === 0n;
const HAM_SO = /^\s*y\s*=/;      // y = 2x - 1 là hàm số, kiem-tra.js lo

// Phương trình bậc nhất hai ẩn thành [a, b, c]: a x + b y = c. Không phải bậc nhất thì trả về null
function duong(n, an) {
  if (n.k !== 'qh' || n.dau.length !== 1 || n.dau[0] !== '=' || n.ve.some((v) => !v || v.k === 'toado' || v.k === 'ham')) return null;
  const f = (x, y) => { const bien = { [an[0]]: ps(x), [an[1]]: ps(y) }; return tru(tinh(n.ve[0], bien), tinh(n.ve[1], bien)); };
  try {
    const o = f(0, 0), a = tru(f(1, 0), o), b = tru(f(0, 1), o), thu = (x, y) => tru(f(x, y), o);
    for (const [x, y] of [[1, 1], [2, 3], [-3, 2]]) if (!bang(thu(x, y), tru(nhan(a, ps(x)), nhan(b, ps(-y))))) return null;
    return [a, b, tru(KHONG, o)];
  } catch (e) { return null; }
}
const thoaDuong = ([a, b, c], [x, y]) => bang(tru(nhan(a, x), nhan(b, tru(KHONG, y))), c);
const cungDuong = (p, q) => [[0, 1], [0, 2], [1, 2]].every(([i, j]) => bang(nhan(p[i], q[j]), nhan(p[j], q[i]))) && p.slice(0, 2).every(la0) === q.slice(0, 2).every(la0);
// Nghiệm của các phương trình: { cap: [x, y] }, { vo: true } hoặc { duong: [a, b, c] } nếu vô số
function giai(ds) {
  const that = ds.filter((d) => !d.every(la0));
  if (that.some((d) => la0(d[0]) && la0(d[1]))) return { vo: true };
  if (!that.length) return { duong: [KHONG, KHONG, KHONG] };
  const [p, ...con] = that, q = con.find((d) => !cungDuong(p, d));
  if (!q) return { duong: p };
  const D = tru(nhan(p[0], q[1]), nhan(q[0], p[1]));
  if (la0(D)) return { vo: true };
  const cap = [chia(tru(nhan(p[2], q[1]), nhan(q[2], p[1])), D), chia(tru(nhan(p[0], q[2]), nhan(q[0], p[2])), D)];
  return that.every((d) => thoaDuong(d, cap)) ? { cap } : { vo: true };
}
const giongNhau = (u, v) => (u.cap && v.cap ? u.cap.every((x, i) => bang(x, v.cap[i])) : u.duong && v.duong ? cungDuong(u.duong, v.duong) : !!(u.vo && v.vo));
export const chuNghiem = (g) => (g.cap ? `(${g.cap.map(raChuoi).join('; ')})` : g.vo ? 'vô nghiệm' : 'vô số nghiệm');

// Mọi mẩu nói về hai ẩn trong một chuỗi: { p, loai: 'he' | 'cap' | 'pt', ng hoặc d }
export function cacMau(s, anGoc) {
  const kq = [];
  ('' + s).split('$').forEach((p, i) => {
    if (i % 2) p.replace(/^\s*~/, '').split('=>').forEach((q) => { if (!/[?']/.test(q)) { try { const m = mau(q.trim(), anGoc, /^\s*~/.test(p)); if (m) kq.push(m); } catch (e) { /* công thức hỏng thì chỗ khác báo */ } } });
  });
  return kq;
}
function mau(p, anGoc, coSong) {
  const n = doc(p), an = [...cacBien(n)].sort();
  if (n.k === 'ham' && n.v === 'he') {
    if (an.length > 2 || (an.length < 2 && !anGoc)) return null;
    const hai = an.length === 2 ? an : anGoc, ds = n.ds.map((x) => duong(x, hai));
    return ds.every(Boolean) ? { p, loai: 'he', an: hai, ng: giai(ds), ds } : null;
  }
  const cap = n.k === 'toado' ? n : n.k === 'qh' && n.ve[0] && n.ve[0].k === 'toado' && n.ve[1].k === 'toado' ? n.ve[1] : null;
  if (cap) { if (cap.ds.length !== 2 || cacBien(cap).size) return null; return { p, loai: 'cap', ng: { cap: cap.ds.map((x) => tinh(x)) } }; }
  if (n.k !== 'qh' || !coSong) return null;
  const hai = an.length === 2 && !anGoc ? an : anGoc;
  if (!hai || !an.length || an.some((x) => !hai.includes(x))) return null;
  // "x = 5 - y = 3" gồm nhiều vế thì xét từng cặp vế liền nhau
  const ds = n.ve.slice(1).map((v, i) => (n.ve[i] && v ? duong({ k: 'qh', dau: ['='], ve: [n.ve[i], v] }, hai) : null));
  return ds.length && ds.every(Boolean) && n.dau.every((d) => d === '=') ? { p, loai: 'pt', an: hai, ds, ng: giai(ds), motAn: an.length < 2 } : null;
}

const loiNghiem = (s) => (/vô số nghiệm/i.test(s) ? 'nhieu' : /vô nghiệm|không có nghiệm/i.test(s) ? 'vo' : /nghiệm duy nhất|(một|1) nghiệm/i.test(s) ? 'mot' : null);
const loaiNghiem = (g) => (g.cap ? 'mot' : g.vo ? 'vo' : 'nhieu');
// Mẩu m có hợp với gốc không. null là không xét được
function hop(m, goc) {
  if (m.loai === 'cap') return goc.loai === 'cap' ? giongNhau(m.ng, goc.ng) : goc.loai === 'he' && goc.ng.vo ? false : goc.ds.every((d) => thoaDuong(d, m.ng.cap));
  if (goc.loai === 'cap') return m.ds.every((d) => thoaDuong(d, goc.ng.cap));      // đề cho cặp số, hỏi hệ hoặc phương trình nhận nó làm nghiệm
  if (m.loai === 'he') return goc.loai === 'he' ? giongNhau(m.ng, goc.ng) : null;
  if (goc.loai === 'pt') return m.motAn ? null : cungDuong(m.ds[0], goc.ds[0]);
  if (goc.ng.cap) return m.ds.every((d) => thoaDuong(d, goc.ng.cap));
  return goc.ng.duong ? m.ds.every((d) => d.every(la0) || cungDuong(d, goc.ng.duong)) : null;
}

// Gốc của câu: ghi ở "pt", hoặc hệ (phương trình, cặp số) duy nhất trong đề
export function gocHe(c) {
  if (c.pt) return cacMau('$~' + c.pt + '$')[0] || null;
  const ds = cacMau(c.de), he = ds.filter((m) => m.loai === 'he'), pt = ds.filter((m) => m.loai === 'pt'), cap = ds.filter((m) => m.loai === 'cap');
  if (he.length) return he.length === 1 ? he[0] : null;
  if (pt.length) return pt.length === 1 && /nghiệm|phương trình/.test(c.de) && !HAM_SO.test(pt[0].p) ? pt[0] : null;
  return cap.length === 1 && /nghiệm|đi qua|thuộc/.test(c.de) ? cap[0] : null;
}

// Trả về null nếu câu không dính tới hệ, true nếu máy đã soát được đáp án, false nếu mới soát được lời giải
export function soatHe(c, loi) {
  const goc = gocHe(c), an = goc && goc.an;
  if (!goc) return null;
  const nguoc = /\*\*(?:không|sai)\*\*/i.test(c.de), hois = c.hoi && goc.ng.cap ? c.hoi.split(';').map((s) => tinh(s, { [an[0]]: goc.ng.cap[0], [an[1]]: goc.ng.cap[1] })) : [], hoi = hois[0];
  const soat = (ds, ten, muon = true) => (ds || []).forEach((s) => { if (typeof s === 'string') cacMau(s, an).forEach((m) => { if (hop(m, goc) === !muon) loi(`${ten}: "${m.p}" ${muon ? 'không hợp với' : 'vẫn hợp với'} đề (${chuNghiem(goc.ng)})`); }); });
  soat(c.goi_y, 'gợi ý'); soat(c.giai, 'lời giải');
  const hopChu = (s) => {      // một lựa chọn, một vế ghép có hợp với đề không
    const ds = cacMau(s, an).map((m) => hop(m, goc)).filter((x) => x !== null), kieu = loiNghiem(s);
    if (hoi) { const so = [...s.matchAll(/-?\d+(?:,\d+)?(?:\/\d+)?/g)]; return so.length === 1 ? bang(tinh(so[0][0]), hoi) : null; }
    return ds.length ? ds.every(Boolean) : kieu && goc.loai !== 'cap' ? kieu === loaiNghiem(goc.ng) : null;
  };
  if (c.dang === 'chon') {
    const g = [c.dung, ...c.nhieu.map(noiDung)].map((s) => [s, hopChu(s)]);
    if (g[0][1] === null) return false;
    g.forEach(([s, v], i) => { if (v !== null && v !== ((i === 0) !== nguoc)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}, đề có nghiệm ${chuNghiem(goc.ng)}`); });
    return g.every(([, v]) => v !== null);
  }
  if (c.dang === 'dien') {
    if (c.kieu === 'cap') { const m = c.dap.split(';').map((x) => tinh(x)); if (hois.length === 2 ? !hois.every((h, i) => bang(h, m[i])) : !hop({ loai: 'cap', ng: { cap: m } }, goc) || (hois.length !== 2 && goc.loai !== 'he')) loi(`đáp số (${c.dap}) khác ${hois.length === 2 ? `${hois.map(raChuoi).join('; ')} tính từ nghiệm` : 'nghiệm'} ${chuNghiem(goc.ng)}`); return true; }
    if (hoi) { if (!bang(tinh(c.dap), hoi)) loi(`đáp số ${c.dap} khác ${raChuoi(hoi)} tính từ nghiệm ${chuNghiem(goc.ng)}`); return true; }
    const thieu = /\(([^();$]+);([^();$]+)\)/.exec(c.de.replace(/he\(.*?\)\$/, ''));      // "cặp (2; ?) là nghiệm"
    if (thieu && /\?/.test(thieu[1] + thieu[2])) { const cap = [thieu[1], thieu[2]].map((x) => tinh(x.replace('?', `(${c.dap})`))); if (!hop({ loai: 'cap', ng: { cap } }, goc)) loi(`điền ${c.dap} vào thì cặp số không thoả mãn đề`); return true; }
    return false;
  }
  if (c.dang === 'sap-xep') { soat(c.buoc, 'bước'); return false; }
  if (c.dang === 'tim-loi' && c.dong) {
    soat(c.dong.slice(0, c.sai), 'dòng chưa tới chỗ sai'); soat([c.sua], 'câu sửa');
    const ds = cacMau(c.dong[c.sai], an).map((m) => hop(m, goc)).filter((x) => x !== null);
    if (ds.length && ds.every(Boolean)) loi(`dòng ${c.sai + 1} ghi là sai nhưng vẫn hợp với đề: ${c.dong[c.sai]}`);
    return ds.length > 0;
  }
  if (c.dang === 'dung-sai') return soatY(c, goc, loi);
  return false;
}
// Câu đúng sai: xét từng ý. Ý nào máy không xét được thì trả về false để tự soát bằng tay
export function soatY(c, goc, loi) {
  let het = true;
  c.cac_y.forEach((y, i) => {
    let v = null;
    if (y.kt) v = loiNghiem(y.kt) ? loiNghiem(y.kt) === loaiNghiem(goc.ng) : goc && goc.ng.cap ? dungKhong(y.kt, { [goc.an[0]]: goc.ng.cap[0], [goc.an[1]]: goc.ng.cap[1] }) : dungKhong(y.kt, {});
    else if (goc) {
      const m = cacMau(y.c, goc.an), phu = /không (?:phải )?là nghiệm|không có nghiệm/.test(y.c), kieu = loiNghiem(y.c);
      if (m.length === 1) { const h = hop(m[0], goc); v = h === null ? null : h !== phu; } else if (!m.length && kieu) v = kieu === loaiNghiem(goc.ng);
    }
    if (v === null) het = false;
    else if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`);
  });
  return het;
}
// Câu ghép [hệ hoặc phương trình, cặp số hoặc lời về số nghiệm]
export function soatGhep(cap, loi) {
  const g = cap.map(([a]) => cacMau(a).filter((m) => m.loai !== 'cap' && !HAM_SO.test(m.p))[0]);
  if (g.some((m) => !m)) return false;
  let het = true;
  g.forEach((goc, i) => cap.forEach(([, b], j) => {
    const m = cacMau(b, goc.an)[0], kieu = loiNghiem(b), v = m ? hop(m, goc) : kieu ? kieu === loaiNghiem(goc.ng) : null;
    if (v === null) het = false; else if (v !== (i === j)) loi(`${cap[i][0]} và ${b} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`);
  }));
  return het;
}
// Trên bảng giảng: mẩu nào không hợp với hệ viết trước đó thì báo để tự xem lại. Trả về các nhịp mà câu hỏi giữa giờ đã soát được
export function soatBang(ds, bao, loi) {
  const xong = new Set();
  let goc = null;
  ds.forEach(({ n, o }) => {
    if (n.xoa) goc = null;
    for (const s of [n.bang, ...(n.cot || [])].filter(Boolean)) {
      if (/he\(/.test(s) && !/\$~/.test(s)) loi(`${o}: hệ phương trình phải có ~ ở đầu`);
      cacMau(s, goc && goc.an).forEach((m) => { if (m.loai === 'he') { if (goc && !giongNhau(goc.ng, m.ng)) bao(`${o}: "${m.p}" có nghiệm ${chuNghiem(m.ng)}, khác hệ phía trên (${chuNghiem(goc.ng)})`); goc = m; } else if (goc && hop(m, goc) === false) bao(`${o}: "${m.p}" không hợp với hệ trên bảng (${chuNghiem(goc.ng)})`); else if (!goc && m.loai === 'pt' && !m.motAn && !HAM_SO.test(m.p)) goc = m; });
    }
    if (!n.chon || n.doan || !goc) return;
    const v = n.chon.map((s) => { const m = cacMau(s, goc.an)[0], k = loiNghiem(s); return m ? hop(m, goc) : k ? k === loaiNghiem(goc.ng) : null; });
    if (v.every((x) => x !== null)) { xong.add(n); v.forEach((x, k) => { if (x !== (k === n.dung)) loi(`${o}: lựa chọn "${n.chon[k]}" ${x ? 'cũng đúng' : 'KHÔNG đúng'} với hệ trên bảng (${chuNghiem(goc.ng)})`); }); }
  });
  return xong;
}
