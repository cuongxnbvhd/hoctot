// SOÁT CÂU VỀ TỈ SỐ LƯỢNG GIÁC, phần riêng của kiem-tra.js. Cách ghi trường "tg", "hoi", "pt" ở SOAN-BAI.md.
// Trường "tg" cho máy dữ kiện của hình, máy dựng hình ấy bằng số rồi thử MỌI khẳng định $~...$ trong đề, gợi ý, lời giải, trên bảng:
//   "tg": "ABC A; AB = 6; B = 35"          tam giác ABC vuông tại A, cạnh AB dài 6, góc B bằng 35°
//   "tg": "ABC A; sin(B) = 3/5; alpha = B"  chỉ biết một tỉ số: hình nào có tỉ số ấy cũng được, nên máy thử nhiều hình to nhỏ khác nhau
//   "tg": "ABC A"                           tam giác vuông bất kì: thử nhiều hình
//   "tg": "diem: A 0 0, B 0 12, C 9 0; alpha = ACB; x = AC"   hình nhiều điểm, viết như "diem" của hình phẳng; mỗi điểm sau dấu phẩy có dấu cách
// Trong "hoi": doi(B), ke(B), huyen là cạnh đối, cạnh kề của góc B, cạnh huyền.
import { bang, cacBien, doc, dungKhong, gan, lamTronSo, ps, raChuoi, raThapPhan, tinh } from '../app/cong-thuc.js';
import { cacDiem, dai, gocDo, tru as hieu2 } from '../app/hinh-phang.js';
import { congThucTrong, noiDung } from '../app/tao-cau.js';
import { lamTron } from './kiem-tra-can.mjs';

const LG = /(?<![a-z])(?:sin|cos|tan|cot)\(/;
const thap = (x) => String(+x.toFixed(12)).replace('.', ',');
const SoGan = tinh('sin(1°)').constructor;      // số gần đúng, so sánh cho lệch rất nhỏ, xem app/cong-thuc.js
const ngau = (a, b) => a + Math.random() * (b - a);

// Một hình cụ thể thành bảng giá trị: AB, BA là độ dài; "goc ABC", "goc B" là góc theo độ
function giaTriHinh(P, dinh, ten = {}) {
  const b = {}, k = Object.keys(P), so = (x) => new SoGan(x);
  k.forEach((u) => k.forEach((v) => { if (u !== v) b[u + v] = so(dai(hieu2(P[v], P[u]))); }));
  k.forEach((u) => k.forEach((v) => k.forEach((w) => { if (new Set([u, v, w]).size === 3 && dai(hieu2(P[u], P[v])) > 1e-9 && dai(hieu2(P[w], P[v])) > 1e-9) b[`goc ${u}${v}${w}`] = so(gocDo(P, u + v + w)); })));
  if (dinh) [0, 1, 2].forEach((i) => { b['goc ' + dinh[i]] = b[`goc ${dinh[(i + 1) % 3]}${dinh[i]}${dinh[(i + 2) % 3]}`]; });
  Object.entries(ten).forEach(([t, g]) => { b[t] = b[g] || b['goc ' + g] || tinh(sua(doc(g)), b); });
  return b;
}
// sin(B), tan(OAB): chữ hoa đứng một mình hay ba chữ sau tên tỉ số là góc
function sua(n) {
  if (!n || typeof n !== 'object') return n;
  if (Array.isArray(n)) return n.map(sua);
  const kq = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, typeof v === 'object' ? sua(v) : v]));
  if (n.k === 'ham' && /^(sin|cos|tan|cot)$/.test(n.v) && n.ds[0].k === 'bien' && /^[A-Z]([A-Z]{2})?$/.test(n.ds[0].v)) kq.ds = [{ k: 'bien', v: 'goc ' + n.ds[0].v }];
  return kq;
}
const DINH = /^([A-Z]{3}) ([A-Z])$/;
export function cacHinh(tg) {
  const [dau, ...them] = tg.split(';').map((x) => x.trim()).filter(Boolean), ten = {}, biet = [];
  const chu = (t) => ({ alpha: 'α', beta: 'β' }[t] || t);
  if (dau.startsWith('diem:')) {
    them.forEach((x) => { const [a, b] = x.split('=').map((s) => s.trim()); ten[chu(a)] = b; if (/^[A-Z]$/.test(a)) { ten['goc ' + a] = b; delete ten[a]; } });
    const diem = Object.fromEntries(dau.slice(5).split(/,\s+/).map((x) => { const [t, ...r] = x.trim().split(/\s+/); return [t, r.map((s) => (/\(/.test(s) ? thap(gan(tinh(s))) : s)).join(' ')]; }));
    return [giaTriHinh(cacDiem(diem), null, ten)];
  }
  const m = DINH.exec(dau); if (!m || !m[1].includes(m[2])) throw new Error(`"tg" phải bắt đầu như "ABC A" (vuông tại A) hay "diem: ...": ${tg}`);
  const [, dinh, V] = m, [U, W] = [...dinh].filter((x) => x !== V), huyen = [U + W, W + U];
  them.forEach((x) => { const [a, b] = x.split('=').map((s) => s.trim()); if (/^[A-Z]$/.test(b) || (/^[A-Z]{2,3}$/.test(b) && !/^[A-Z]{2}$/.test(a))) ten[chu(a)] = b; else biet.push([a, gan(tinh(b))]); });
  const kq = [];
  for (let lan = 0; lan < 8; lan++) {
    let goc = null; const canh = {};
    biet.forEach(([a, v]) => {
      const t = /^(sin|cos|tan|cot)\(([A-Zα]|alpha)\)$/.exec(a);
      if (t) { const g = t[2] === 'alpha' ? ten['α'] : t[2], d = { sin: Math.asin(v), cos: Math.acos(v), tan: Math.atan(v), cot: Math.atan(1 / v) }[t[1]] * 180 / Math.PI; goc = g === U ? d : 90 - d; } else if (a === U) goc = v; else if (a === W) goc = 90 - v; else if (/^[A-Z]{2}$/.test(a) && [...a].every((x) => dinh.includes(x))) canh[huyen.includes(a) ? 'h' : a.includes(U) ? 'u' : 'w'] = v; else throw new Error(`"tg" có chỗ không hiểu: ${a}`);
    });
    const soCanh = Object.keys(canh).length;
    if (goc !== null ? soCanh > 1 : soCanh > 2) throw new Error(`"tg" thừa dữ kiện: ${tg}`);
    if (goc === null) goc = soCanh < 2 ? ngau(12, 78) : ('h' in canh ? ('u' in canh ? Math.acos(canh.u / canh.h) : Math.asin(canh.w / canh.h)) : Math.atan(canh.w / canh.u)) * 180 / Math.PI;
    if (!(goc > 0 && goc < 90)) throw new Error(`không có tam giác vuông nào như vậy: ${tg}`);
    const r = goc * Math.PI / 180, h = canh.h || (canh.u ? canh.u / Math.cos(r) : canh.w ? canh.w / Math.sin(r) : ngau(2, 30));
    kq.push(giaTriHinh({ [V]: [0, 0], [U]: [0, h * Math.cos(r)], [W]: [h * Math.sin(r), 0] }, dinh, ten));
  }
  return kq;
}
// doi(B), ke(B), huyen trong "hoi"
function tenCanh(s, tg) {
  const m = DINH.exec(tg.split(';')[0].trim()); if (!m) return s;
  const hai = [...m[1]].filter((x) => x !== m[2]);
  return s.replace(/doi\(([A-Z])\)/g, (_, g) => [...m[1]].filter((x) => x !== g).join('')).replace(/ke\(([A-Z])\)/g, (_, g) => m[2] + g).replace(/huyen/g, hai.join(''));
}

// ---------- Làm tròn ----------
// Đề bắt làm tròn góc tới đâu: 'phut', 'do' hay null; độ dài thì theo lamTron và các chữ "đến mét", "đến xăng-ti-mét"
export const tronGoc = (de) => (/làm tròn[^.]*?(?:đến|tới) phút/i.test(de) ? 'phut' : /làm tròn[^.]*?(?:đến|tới) độ/i.test(de) ? 'do' : null);
const tronDai = (de) => { const s = de.replace(/góc (?:làm tròn )?(?:đến|tới) (?:độ|phút)/gi, ''), n = lamTron(s); return n !== null ? n : /làm tròn[^.]*?(?:đến|tới) (?:mét|xăng-ti-mét|đề-xi-mét|ki-lô-mét|độ|phút)/i.test(s) && !/(?:đến|tới) (?:độ|phút)/.test(s) ? 0 : null; };
const laGoc = (h) => /^(goc\([A-Z]+\)|alpha|beta|goc(?:sin|cos|tan)\(.*\)|90°? - .*)$/.test(h.trim());
// Số viết sau dấu ≈ có đúng là a làm tròn tới chừng ấy chữ số không: "5,7"  "35°"  "36°52'"
export function dungTron(a, chuB) {
  const s = chuB.trim(), p = /^(\d+)°(\d+)'$/.exec(s); if (p) return Math.abs(gan(a) - (+p[1] + +p[2] / 60)) <= 1 / 120 + 1e-9;
  const m = /^(-?\d+(?:,(\d+))?)°?$/.exec(s); return m ? bang(lamTronSo(a, (m[2] || '').length), tinh(m[1])) : null;
}
// Giá trị a sau khi làm tròn theo đề
const theoDe = (a, hoi, de) => { if (laGoc(hoi)) { const t = tronGoc(de); return t === 'phut' ? ps(BigInt(Math.round(gan(a) * 60)), 60) : t === 'do' ? lamTronSo(a, 0) : null; } const n = tronDai(de); return n === null ? null : lamTronSo(a, n); };

// ---------- Khẳng định ----------
// Một công thức có dấu so sánh đúng hay sai ở mọi hình đã dựng. null: có chữ mà hình không có, máy không xét được
export function dungO(p, hinh) {
  const goc = p.replace(/^\s*~/, ''); if (/[?']|=>|\/\/|_\|_|~~|he\(/.test(goc.replace(/°\d+'/g, '°'))) return null;
  let n; try { n = sua(doc(goc)); } catch (e) { return null; }
  if (n.k !== 'qh' || !n.ve.every(Boolean)) return null;
  const chu = goc.split(/!=|<=|>=|~=|=|<|>/), bien = [...cacBien(n)];
  if (hinh.some((b) => bien.some((x) => !(x in b)))) return null;
  return hinh.every((b) => {
    const g = n.ve.map((v) => tinh(v, b));
    return n.dau.every((d, i) => (d === '~=' ? dungTron(g[i], n.dau.slice(i + 1).every((x) => x === '=') ? chu[chu.length - 1] : chu[i + 1]) ?? Math.abs(gan(g[i]) / gan(g[i + 1]) - 1) < 0.02 : d === '=' && !cacBien(n.ve[i]).size && !cacBien(n.ve[i + 1]).size ? bang(g[i], g[i + 1]) : { '=': bang(g[i], g[i + 1]), '!=': !bang(g[i], g[i + 1]), '<': gan(g[i]) < gan(g[i + 1]), '>': gan(g[i]) > gan(g[i + 1]), '<=': gan(g[i]) <= gan(g[i + 1]) + 1e-9, '>=': gan(g[i]) >= gan(g[i + 1]) - 1e-9 }[d]));
  });
}
const congThuc = (s) => ('' + s).split('$').filter((_, i) => i % 2);
// Dòng tính như "AC = 10 sin 35° ≈ 5,7": em làm tròn tỉ số tới ba chữ số thập phân trước rồi mới nhân thì có ra số khác không
const tronTiSo = (n) => { if (!n || typeof n !== 'object') return n; if (Array.isArray(n)) return n.map(tronTiSo); if (n.k === 'ham' && /^(sin|cos|tan|cot)$/.test(n.v) && !cacBien(n).size) { const g = tinh(n); if (g.can === true) return { k: 'so', v: raThapPhan(lamTronSo(g, 3)) }; } return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, typeof v === 'object' ? tronTiSo(v) : v])); };
function tronSom(p) {
  const m = p.replace(/^\s*~/, '').split('~='); if (m.length !== 2) return null; const ve = m[0].split('=').pop(); if (!LG.test(ve)) return null;
  try { const n = doc(ve); return cacBien(n).size ? null : dungTron(tinh(tronTiSo(n)), m[1]) === false ? 'có bộ số mà làm tròn tỉ số trước (3 chữ số) thì ra đáp số khác, bài giảng phải dặn chỉ làm tròn ở cuối' : null; } catch (e) { return null; }
}

// Mọi khẳng định $~...$ trong các dòng phải đúng với hình. Dòng nói về chỗ sai (có ✗) thì phải sai
export function soatDong(ds, tg, loi, bao) {
  let hinh; try { hinh = cacHinh(tg); } catch (e) { loi(e.message); return; }
  ds.filter(Boolean).flatMap((s) => ('' + s).split('\n')).forEach((s) => congThuc(s).forEach((p) => {
    if (!/^\s*~/.test(p) && !cacBien(doc(p)).size) { const t = tronSom(p); if (t) bao(t); return; }
    let v; try { v = dungO(p, hinh); } catch (e) { loi(`"${p}": ${e.message}`); return; }
    if (v === null) { if (/^\s*~/.test(p) && !/\?/.test(p)) bao(`máy không xét được "${p}"`); } else if (v === /✗/.test(s)) loi(`${v ? 'ghi ✗ mà lại đúng' : 'không đúng với hình'}: ${p}`);
    const t = v && tronSom(p); if (t) bao(t);
  }));
}

// Hình vẽ kèm câu có đúng tỉ lệ với dữ kiện không
export function soatHinhTg(h, tg, loi) {
  if (!h || h.loai !== 'phang' || h.phac) return;
  const b = cacHinh(tg), co = Object.keys(h.diem).filter((t) => /[A-Z]/.test(t)), P = cacDiem(h.diem), tu = new RegExp(`^(?:goc )?[${co.join('')}]+$`);
  const goc = Object.keys(b[0]).filter((k) => /^goc [A-Z]{3}$/.test(k) && tu.test(k)); if (b.length > 1 && Math.abs(gan(b[0][goc[0]] || ps(0)) - gan(b[1][goc[0]] || ps(0))) + (goc[1] ? Math.abs(gan(b[0][goc[1]]) - gan(b[1][goc[1]])) : 0) > 1e-6) return;      // hình bất kì thì không so
  const lech = goc.find((k) => Math.abs(gocDo(P, k.slice(4)) - gan(b[0][k])) > 0.7);      // một góc lệch là đủ biết
  if (lech) [lech].forEach((k) => { const a = gocDo(P, k.slice(4)), t = gan(b[0][k]); loi(`trên hình góc ${k.slice(4)} là ${a.toFixed(1)}°, theo dữ kiện là ${t.toFixed(1)}°`); });
}

// ---------- Câu hỏi ----------
export const coLG = (c) => !!c.tg || (!!c.pt && /^\s*x\s*=/.test(c.pt) && (LG.test(c.pt) || /goc(?:sin|cos|tan)\(/.test(c.pt)));
const soTran = (s) => { const c = congThucTrong(('' + s).replace(/\$[ \u00a0](?:mm|cm|dm|m|km|°)$/, '$')); if (c) return c; const m = /^(-?\d+(?:,\d+)?|\d+°(?:\d+')?)\s*(?:°|\u00a0?[\p{L}²]+)?\s*$/u.exec(('' + s).replace(/\$/g, '').trim()); return m && m[1]; };
// Trả về null: không thuộc phần này; true: đã soát được đáp án; false: mới soát được một phần
export function soatLuongGiac(c, loi, bao) {
  if (!coLG(c)) return null;
  let hinh, hoi;
  if (c.tg) { try { hinh = cacHinh(c.tg); soatHinhTg(c.hinh, c.tg, loi); } catch (e) { loi(e.message); return false; } hoi = c.hoi && tenCanh(c.hoi, c.tg); soatDong([c.dang === 'dung-sai' ? null : c.de, ...(c.goi_y || []), ...(c.giai || []), c.sua, ...(c.buoc || [])], c.tg, loi, bao); } else { hinh = [{}]; hoi = c.pt.replace(/^\s*x\s*=/, ''); soatDong([...(c.goi_y || []), ...(c.giai || [])], 'ABC A', loi, () => {}); [...(c.giai || [])].flatMap(congThuc).forEach((p) => { const t = tronSom(p); if (t) bao(t); }); }
  const tinhHoi = (h) => hinh.map((b) => tinh(sua(doc(h)), b)), ca = (h) => { const g = tinhHoi(h); if (g.some((x) => !bang(x, g[0]))) loi(`đề chưa đủ dữ kiện để tính ${h}`); return g[0]; };
  if (c.dang === 'dien') {
    if (!hoi) { loi('câu điền số có "tg" thì phải có "hoi"'); return false; }
    const hs = hoi.split(';'), dap = c.dap.split(';').map((s) => tinh(s));
    const phut = c.kieu === 'cap' && hs.length === 1 ? (() => { const g = Math.round(gan(ca(hoi)) * 60); if (tronGoc(c.de) !== 'phut') loi('ô độ, phút thì đề phải ghi làm tròn đến phút'); return [ps(Math.floor(g / 60)), ps(g % 60)]; })() : null;
    (phut || hs).forEach((h, i) => {
      if (phut) { if (!bang(h, dap[i])) loi(`đáp số ${c.dap} khác ${phut.map(raChuoi).join('; ')}`); return; }
      const g = ca(h), t = theoDe(g, h, c.de); if (!bang(t || g, dap[i])) loi(t ? `đáp số ${raThapPhan(dap[i])} khác ${raThapPhan(t)}, tính từ ${h} = ${raChuoi(g)}` : `${h} = ${raChuoi(g)}, đáp số ${raThapPhan(dap[i])}: tính sai, hoặc đề chưa nói làm tròn tới đâu`);
    });
    return true;
  }
  const ds = c.dang === 'chon' ? [c.dung, ...c.nhieu.map(noiDung)] : [];
  if (c.dang === 'chon') {
    if (hoi) {
      const g = tinhHoi(hoi), t = g.length && (/làm tròn/.test(c.de) || ds.some((s) => /~=/.test(s))) ? theoDe(ca(hoi), hoi, c.de) : null; let het = true;
      ds.forEach((s, i) => { const v = soTran(s); if (!v) { het = false; return; } const x = hinh.map((b) => { try { return tinh(sua(doc(v)), b); } catch (e) { return null; } }); if (x.some((y) => !y)) { het = false; return; } if (x.every((y, k) => bang(y, t || g[k])) !== (i === 0)) loi(`lựa chọn "${s}" ${i ? 'cũng đúng' : `KHÔNG đúng, đáng lẽ ${raThapPhan(t || g[0])}`}`); });
      return het;
    }
    const nhat = /số nào \*\*(lớn|bé) nhất\*\*/i.exec(c.de);
    if (nhat) {
      const g = ds.map((s) => gan(tinh(doc(soTran(s))))), d = nhat[1] === 'lớn' ? 1 : -1; if (g.slice(1).some((x) => d * (g[0] - x) < 1e-6)) loi(`"${c.dung}" không phải số ${nhat[1]} nhất: ${g.map((x) => x.toFixed(4)).join('; ')}`);
      return true;
    }
    const nguoc = /\*\*(?:sai|không)\*\*/i.test(c.de), v = ds.map((s) => { const p = congThuc(s); return p.length ? p.map((q) => dungO(q, hinh)).reduce((a, b) => (a === null || b === null ? null : a && b)) : null; });
    v.forEach((x, i) => { if (x !== null && x !== ((i === 0) !== nguoc)) loi(`lựa chọn "${ds[i]}" là khẳng định ${x ? 'đúng' : 'sai'}`); });
    return v.every((x) => x !== null);
  }
  if (c.dang === 'dung-sai') { let het = true; c.cac_y.forEach((y, i) => { soatDong([y.vi], c.tg || 'ABC A', loi, bao); const v = y.kt ? dungO(y.kt, hinh) : null; if (v === null) { het = false; return; } if (v !== y.dung) loi(`ý ${'abcd'[i]} ghi ${y.dung ? 'đúng' : 'sai'} mà máy tính ra ${v ? 'đúng' : 'sai'}: ${y.c}`); }); return het; }
  if (c.dang === 'tim-loi') {
    let het = true; const v = c.dong.map((s) => { const p = congThuc(s).map((q) => dungO(q, hinh)).filter((x) => x !== null); return p.length ? p.every(Boolean) : null; });
    v.forEach((x, i) => { if (x === null) { if (i <= c.sai) het = false; } else if (i < c.sai && !x) loi(`dòng ${i + 1} cũng sai: ${c.dong[i]}`); else if (i === c.sai && x) loi(`dòng ${i + 1} ghi là sai nhưng lại đúng: ${c.dong[i]}`); else if (i > c.sai && !x && !/đầu tiên/.test(c.de)) loi(`dòng ${i + 1} cũng sai, đề phải hỏi dòng sai đầu tiên: ${c.dong[i]}`); });
    return het && v[c.sai] === false;
  }
  if (c.dang === 'ghep') {
    const v = c.cap.map((x) => x.map((s) => { const p = soTran(s); if (!p) return null; try { return hinh.map((b) => tinh(sua(doc(p)), b)); } catch (e) { return null; } })); if (v.flat().some((x) => !x)) return false;
    v.forEach(([a], i) => v.forEach(([, b], j) => { if (a.every((x, k) => bang(x, b[k])) !== (i === j)) loi(`${c.cap[i][0]} và ${c.cap[j][1]} ${i === j ? 'KHÔNG bằng nhau' : 'cũng ghép được'}`); }));
    return true;
  }
  return false;
}
// Nhịp giảng: "tg" có hiệu lực tới khi bảng được xoá. Câu hỏi giữa giờ có "hoi" thì thử từng lựa chọn như câu chọn đáp án. Trả về các nhịp mà máy đã soát được câu hỏi
export function soatBangLG(giang, bao, loi) {
  let tg = null; const xong = new Set();
  giang.forEach(({ n, o }) => {
    if (n.xoa || n.tg) tg = n.tg || null; if (!tg) return;
    soatDong([n.bang, ...(n.cot || [])], tg, (t) => loi(`${o}: ${t}`), (t) => bao(`${o}: ${t}`)); try { soatHinhTg(n.hinh, tg, (t) => loi(`${o}: ${t}`)); } catch (e) { loi(`${o}: ${e.message}`); }
    if (n.chon && !n.doan && soatLuongGiac({ dang: 'chon', tg, hoi: n.hoi, de: n.bang || '', dung: n.chon[n.dung], nhieu: n.chon.filter((_, i) => i !== n.dung) }, (t) => loi(`${o}: ${t}`), () => {})) xong.add(n);
  });
  return xong;
}
