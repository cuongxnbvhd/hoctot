// CÔNG THỨC TOÁN: đọc cách viết đơn giản trong file nội dung, vẽ ra màn hình và tính giá trị.
//
// Cách viết (đặt giữa hai dấu $):
//   3/4   (x+1)/(x-2)   phân số (ngoặc bao ngoài tử/mẫu tự bỏ)
//   x^2   x^(n+1)       luỹ thừa
//   *  :  !=  <=  >=  =>   dấu nhân, chia, khác, nhỏ hơn hoặc bằng...
//   0,5   20%           số thập phân dùng dấu phẩy, phần trăm
//   A(1; 2)             toạ độ của một điểm
//   ucln(12;18)  bcnn(4;6)  sqrt(5)  |x|
//   50°                 số đo góc     goc(ABC)  tên góc có mũ     tg(ABC)  tam giác
//   //  _|_  ~~         song song, vuông góc, đồng dạng (đặt giữa hai vế như dấu bằng)
//   AB                  hai chữ hoa liền nhau là một đoạn thẳng, tính như một ẩn
//   ~=                  gần bằng (đặt giữa hai vế)
//   he(x + y = 5; x - y = 1)   hệ phương trình, có dấu ngoặc nhọn; luôn viết ~ ở đầu
//   Omega  tap(1; 2; ...)  không gian mẫu Ω, tập hợp { 1; 2; … }     [150; 155)  nửa khoảng     (1, S)  kết quả của phép thử hai bước
//   ?                   ô trống        'chữ'  chữ thường trong công thức
//   ~ ở đầu             "đây không phải đẳng thức luôn đúng", công cụ soát lỗi sẽ bỏ qua

const SO_SANH = ['!=', '<=', '>=', '=>', '//', '_|_', '~~', '~=', '=', '<', '>'];
const HAM = ['ucln', 'bcnn', 'sqrt', 'he'];
HAM.push('tap');

function tachTu(s) {
  const kq = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const con = s.slice(i);
    if (con.startsWith('Omega')) { kq.push({ k: 'bien', v: 'Ω' }); i += 5; continue; }
    if (con.startsWith('...')) { kq.push({ k: 'chu', v: '…' }); i += 3; continue; }
    if ('[,'.includes(c)) { kq.push({ k: 'dau', v: c }); i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (/\d/.test(c)) {
      const v = /^\d+(,\d+)?/.exec(con)[0];
      kq.push({ k: 'so', v }); i += v.length; continue;
    }
    if (c === "'") {
      const j = s.indexOf("'", i + 1);
      if (j < 0) throw new Error("thiếu dấu ' đóng chữ");
      kq.push({ k: 'chu', v: s.slice(i + 1, j) }); i = j + 1; continue;
    }
    const hinh = /^(goc|tg)\(([A-Za-z]+)\)/.exec(con);
    if (hinh) { kq.push({ k: 'bien', v: hinh[1] + ' ' + hinh[2] }); i += hinh[0].length; continue; }
    const ham = HAM.find((t) => con.startsWith(t + '('));
    if (ham) { kq.push({ k: 'ham', v: ham }); i += ham.length; continue; }
    if (con.startsWith('_|_')) { kq.push({ k: 'dau', v: '_|_' }); i += 3; continue; }
    const hai = con.slice(0, 2);
    if (['!=', '<=', '>=', '=>', '//', '~~', '~='].includes(hai)) { kq.push({ k: 'dau', v: hai }); i += 2; continue; }
    if ('+-*:/^()=<>;?|%°'.includes(c)) { kq.push({ k: 'dau', v: c }); i++; continue; }
    const doan = /^[A-Z]{2,}/.exec(con);
    if (doan) { kq.push({ k: 'bien', v: doan[0] }); i += doan[0].length; continue; }
    if (/[a-zA-Z]/.test(c)) { kq.push({ k: 'bien', v: c }); i++; continue; }
    throw new Error('ký hiệu lạ "' + c + '"');
  }
  return kq;
}

const boNgoac = (n) => (n.k === 'ngoac' ? n.a : n);

export function doc(chuoi) {
  const t = tachTu(chuoi.replace(/^\s*~/, ''));
  let i = 0;
  let trongTri = 0;
  const la = (v) => t[i] && t[i].k === 'dau' && t[i].v === v;
  const can = (v) => { if (!la(v)) throw new Error('thiếu "' + v + '"'); i++; };

  function quanHe() {
    const dau = [];
    const ve = [t[i] && t[i].k === 'dau' && SO_SANH.includes(t[i].v) ? null : tong()];
    while (t[i] && t[i].k === 'dau' && SO_SANH.includes(t[i].v)) { dau.push(t[i++].v); ve.push(tong()); }
    return dau.length ? { k: 'qh', ve, dau } : ve[0];
  }
  function tong() {
    let a = tich();
    while (la('+') || la('-')) { const d = t[i++].v; a = { k: 'hai', d, a, b: tich() }; }
    return a;
  }
  function tich() {
    let a = nhanTu();
    for (;;) {
      if (la('*') || la(':')) { const d = t[i++].v; a = { k: 'hai', d, a, b: nhanTu() }; continue; }
      const n = t[i];
      const lien = n && (n.k !== 'dau' || n.v === '(' || n.v === '?' || (n.v === '|' && !trongTri));
      if (!lien) return a;
      a = { k: 'hai', d: '', a, b: phanSo() };
    }
  }
  function nhanTu() {
    if (la('-')) { i++; return { k: 'am', a: nhanTu() }; }
    if (la('+')) { i++; return { k: 'duong', a: nhanTu() }; }
    return phanSo();
  }
  function phanSo() {
    let a = luyThua();
    while (la('/')) { i++; a = { k: 'ps', a: boNgoac(a), b: boNgoac(luyThua()) }; }
    return a;
  }
  function luyThua() {
    const a = nguyenTu();
    if (la('%')) { i++; return { k: 'pt', a }; }
    if (la('°')) { i++; return { k: 'do', a }; }
    if (!la('^')) return a;
    i++;
    return { k: 'mu', a, b: boNgoac(nguyenTu()) };
  }
  // Sau dấu ( vừa đọc có phải là một kết quả (a, b) không: có dấu phẩy trước dấu ) đầu tiên
  const capChu = () => { for (let k = i; k < t.length && t[k].v !== ')'; k++) if (t[k].k === 'dau' && t[k].v === ',') return true; return false; };
  function nguyenTu() {
    const n = t[i++];
    if (!n) throw new Error('biểu thức bị cụt');
    if (n.k === 'so' || n.k === 'bien' || n.k === 'chu') return n;
    if (n.k === 'ham') {
      can('(');
      const mot = n.v === 'he' ? quanHe : tong, ds = [mot()];
      while (la(';')) { i++; ds.push(mot()); }
      can(')');
      return { k: 'ham', v: n.v, ds };
    }
    if (n.v === '[') { const a = tong(); can(';'); const b = tong(); can(')'); return { k: 'khoang', ds: [a, b] }; }
    if (n.v === '(' && capChu()) { const ds = [tong()]; do { can(','); ds.push(tong()); } while (la(',')); can(')'); return { k: 'capkq', ds }; }
    if (n.v === '(') { const giu = trongTri; trongTri = 0; const a = quanHe(), ds = [a]; while (la(';')) { i++; ds.push(tong()); } trongTri = giu; can(')'); return ds.length > 1 ? { k: 'toado', ds } : { k: 'ngoac', a }; }
    if (n.v === '?') return { k: 'trong' };
    if (n.v === '|') { trongTri++; const a = tong(); trongTri--; can('|'); return { k: 'tri', a }; }
    throw new Error('dấu "' + n.v + '" đặt sai chỗ');
  }

  const kq = quanHe();
  if (i < t.length) throw new Error('thừa "' + t[i].v + '"');
  return kq;
}

// ---------- Vẽ ----------
const DAU = { '+': '+', '-': '−', '*': '·', ':': ':', '=': '=', '!=': '≠', '<': '&lt;', '>': '&gt;', '<=': '≤', '>=': '≥', '=>': '⇒', '~=': '≈', '//': '//', '_|_': '<svg class="ct-hinh" viewBox="0 0 20 20"><path d="M10 1V19M0 19H20"/></svg>', '~~': '<svg class="ct-hinh" viewBox="0 0 20 20"><path d="M19 6C16 1 11 4 10 10S4 19 1 14"/></svg>' };
const an = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const coPhanSo = (n) => !!n && (n.k === 'ps' || ['a', 'b'].some((x) => coPhanSo(n[x])) || (n.ve || n.ds || []).some(coPhanSo));

// Mỗi thành phần là một thẻ nằm phẳng cạnh nhau, để lúc giảng bài hiện dần từng mẩu.
function ve(n) {
  if (!n) return '';
  switch (n.k) {
    case 'so': return `<span>${n.v}</span>`;
    case 'bien': { const [loai, ten] = n.v.split(' '); return !ten ? `<i>${n.v}</i>` : loai === 'tg' ? `<span>Δ</span><i>${ten}</i>` : `<span class="ct-goc"><i>${ten}</i><svg viewBox="0 0 20 6" preserveAspectRatio="none"><path d="M1 6L10 1L19 6"/></svg></span>`; }
    case 'khoang': return `<span>[</span>${n.ds.map(ve).join('<span>;&nbsp;</span>')}<span>)</span>`;
    case 'capkq': return `<span class="ct-capkq">(${n.ds.map(ve).join('<span>,&nbsp;</span>')})</span>`;
    case 'chu': return `<span class="ct-chu">${an(n.v)}</span>`;
    case 'trong': return '<span class="ct-trong">?</span>';
    case 'pt': return `${ve(n.a)}<span>%</span>`;
    case 'do': return `${ve(n.a)}<span>°</span>`;
    case 'toado': return `<span>(</span>${n.ds.map(ve).join('<span>;&nbsp;</span>')}<span>)</span>`;
    case 'am': return `<span class="ct-am">−</span>${ve(n.a)}`;
    case 'duong': return `<span class="ct-am">+</span>${ve(n.a)}`;
    case 'hai': return n.d ? `${ve(n.a)}<span class="ct-dau">${DAU[n.d]}</span>${ve(n.b)}` : ve(n.a) + ve(n.b);
    case 'ps': return `<span class="ct-ps"><span class="ct-tu">${ve(n.a)}</span><span class="ct-mau">${ve(n.b)}</span></span>`;
    case 'mu': return coPhanSo(n.a)
      ? `<span class="ct-khoi">${ve(n.a)}<sup class="ct-cao">${ve(n.b)}</sup></span>`
      : `<span class="ct-lien">${ve(n.a)}<sup>${ve(n.b)}</sup></span>`;
    case 'ngoac': return coPhanSo(n.a)
      ? `<span class="ct-ngoac">${ve(n.a)}</span>`
      : `<span>(</span>${ve(n.a)}<span>)</span>`;
    case 'tri': return `<span class="ct-tri">${ve(n.a)}</span>`;
    case 'ham': if (n.v === 'tap') return `<span class="ct-tap">{${n.ds.map((x) => `<span>${ve(x)}</span>`).join('; ')}}</span>`;
      if (n.v === 'he') return `<span class="ct-he"><svg viewBox="0 0 12 60" preserveAspectRatio="none"><path d="M10 2C3 2 8 28 2 30C8 32 3 58 10 58"/></svg><span>${n.ds.map((x) => `<span>${ve(x)}</span>`).join('')}</span></span>`;
      return n.v === 'sqrt'
      ? `<span class="ct-can">${ve(n.ds[0])}</span>`
      : `<span class="ct-chu">${n.v === 'ucln' ? 'ƯCLN' : 'BCNN'}(</span>${n.ds.map(ve).join('<span>;&nbsp;</span>')}<span>)</span>`;
    case 'qh': return n.ve.map((v, i) => (i ? `<span class="ct-dau ct-qh">${DAU[n.dau[i - 1]]}</span>` : '') + ve(v)).join('');
  }
  return '';
}

export function veCongThuc(chuoi) {
  try {
    return `<span class="ct">${ve(doc(chuoi))}</span>`;
  } catch (e) {
    return `<span class="ct-loi">${an(chuoi)}</span>`;
  }
}

// Chữ có xen công thức $...$, **in đậm**, ~~gạch bỏ~~, __gạch chân__; ba gạch dưới liền nhau là chỗ trống
export function chuHtml(s) {
  return String(s).split('$').map((p, i) => (i % 2
    ? veCongThuc(p)
    : an(p).replace(/_{3,}/g, '<span class="cho-dien"></span>').replace(/__(.+?)__/g, '<u>$1</u>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/\n/g, '<br>'))).join('');
}

// ---------- Tính (phân số chính xác tuyệt đối, không làm tròn) ----------
const uoc = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export function ps(t, m = 1n) {
  t = BigInt(t); m = BigInt(m);
  if (m === 0n) throw new Error('chia cho 0');
  if (m < 0n) { t = -t; m = -m; }
  const d = uoc(t, m) || 1n;
  return { t: t / d, m: m / d };
}
export const bang = (a, b) => a.t === b.t && a.m === b.m;

function mu(a, n) {
  if (n.m !== 1n) throw new Error('số mũ phải nguyên');
  const e = n.t < 0n ? -n.t : n.t;
  return n.t < 0n ? ps(a.m ** e, a.t ** e) : ps(a.t ** e, a.m ** e);
}

// AB là một đoạn thẳng, trừ khi A và B cũng đứng riêng trong công thức: khi đó là A nhân B, như (A + B)^2 = A^2 + 2AB + B^2
const laTich = (ten, co) => /^[A-Z]{2,}$/.test(ten) && [...ten].every(co);
export function tinh(n, bien = {}) {
  if (typeof n === 'string') n = doc(n);
  const v = (x) => tinh(x, bien);
  switch (n.k) {
    case 'so': { const [a, b = ''] = n.v.split(','); return ps(BigInt(a + b), 10n ** BigInt(b.length)); }
    case 'bien': if (laTich(n.v, (x) => x in bien)) return [...n.v].map((x) => bien[x]).reduce((a, b) => ps(a.t * b.t, a.m * b.m)); if (!(n.v in bien)) throw new Error('chưa có giá trị của ' + n.v); return bien[n.v];
    case 'ngoac': case 'duong': case 'do': return v(n.a);
    case 'am': { const a = v(n.a); return ps(-a.t, a.m); }
    case 'tri': { const a = v(n.a); return ps(a.t < 0n ? -a.t : a.t, a.m); }
    case 'mu': return mu(v(n.a), v(n.b));
    case 'pt': { const a = v(n.a); return ps(a.t, a.m * 100n); }
    case 'ps': { const a = v(n.a), b = v(n.b); return ps(a.t * b.m, a.m * b.t); }
    case 'hai': {
      const a = v(n.a), b = v(n.b);
      if (n.d === '+') return ps(a.t * b.m + b.t * a.m, a.m * b.m);
      if (n.d === '-') return ps(a.t * b.m - b.t * a.m, a.m * b.m);
      if (n.d === ':') return ps(a.t * b.m, a.m * b.t);
      return ps(a.t * b.t, a.m * b.m);
    }
    case 'ham': {
      const [a, b] = n.ds.map(v);
      if (n.v === 'ucln') return ps(uoc(a.t, b.t));
      if (n.v === 'bcnn') { const x = a.t * b.t; return ps((x < 0n ? -x : x) / uoc(a.t, b.t)); }
    }
  }
  throw new Error('không tính được');
}

export function dungKhong(dieuKien, bien) {
  const n = doc(dieuKien);
  if (n.k !== 'qh') throw new Error('điều kiện phải có dấu so sánh');
  const g = n.ve.map((x) => tinh(x, bien));
  return n.dau.every((d, i) => {
    const h = g[i].t * g[i + 1].m - g[i + 1].t * g[i].m;
    return { '=': h === 0n, '!=': h !== 0n, '<': h < 0n, '>': h > 0n, '<=': h <= 0n, '>=': h >= 0n }[d];
  });
}

export const raChuoi = (g) => (g.m === 1n ? String(g.t) : `${g.t}/${g.m}`);
// 1/2 thành "0,5". Số không viết gọn được (như 1/3) thì trả về dạng phân số
export function raThapPhan(g) {
  let le = 0;
  while (le < 7 && 10n ** BigInt(le) % g.m) le++;
  if (le === 7) return raChuoi(g);
  const s = String((g.t < 0n ? -g.t : g.t) * 10n ** BigInt(le) / g.m).padStart(le + 1, '0');
  return (g.t < 0n ? '-' : '') + (le ? s.slice(0, -le) + ',' + s.slice(-le) : s);
}

// Thay mỗi {biểu thức} bằng giá trị của nó; {,biểu thức} thì viết ra số thập phân
export const thay = (s, bien) => s.replace(/\{(,?)([^{}]+)\}/g, (_, le, b) => (le ? raThapPhan : raChuoi)(tinh(b, bien)));

export function cacBien(n, tap = new Set()) {
  if (!n || typeof n !== 'object') return tap;
  if (n.k === 'bien') tap.add(n.v);
  [n.a, n.b, ...(n.ve || []), ...(n.ds || [])].forEach((x) => cacBien(x, tap));
  return tap;
}

// Hai biểu thức có luôn bằng nhau không? (thử ở nhiều giá trị ngẫu nhiên)
export function luonBang(a, b) {
  if (typeof a === 'string') a = doc(a);
  if (typeof b === 'string') b = doc(b);
  const co = cacBien(b, cacBien(a)), ten = [...co].filter((x) => !laTich(x, (c) => co.has(c)));
  let duoc = 0;
  for (let lan = 0; lan < 80 && duoc < 8; lan++) {
    const bien = {};
    ten.forEach((x) => { bien[x] = ps(Math.floor(Math.random() * 60) - 30, 1 + Math.floor(Math.random() * 6)); });
    let x, y;
    try { x = tinh(a, bien); y = tinh(b, bien); } catch (e) { if (e.message === 'chia cho 0') continue; throw e; }
    if (!bang(x, y)) return false;
    duoc++;
  }
  if (!duoc) throw new Error('không thử được giá trị nào');
  return true;
}
