// CÔNG THỨC TOÁN: đọc cách viết đơn giản trong file nội dung, vẽ ra màn hình và tính giá trị.
//
// Cách viết (đặt giữa hai dấu $):
//   3/4   (x+1)/(x-2)   phân số (ngoặc bao ngoài tử/mẫu tự bỏ)
//   x^2   x^(n+1)       luỹ thừa
//   *  :  !=  <=  >=  =>   dấu nhân, chia, khác, nhỏ hơn hoặc bằng...
//   0,5   20%           số thập phân dùng dấu phẩy, phần trăm
//   A(1; 2)             toạ độ của một điểm
//   ucln(12;18)  bcnn(4;6)  sqrt(5)  |x|
//   cbrt(8)             căn bậc ba
//   pi  25pi  (25pi)/3  số π
//   sin(30°)  cos(alpha)  tan(B)  cot(90° - alpha)   tỉ số lượng giác, vẽ ra không có ngoặc khi góc chỉ là một số hay một chữ; alpha, beta là α, β
//   40°54'              góc có phút
//   tron(x; 1)  gocsin(x)  goccos(x)  goctan(x)   chỉ để máy tính số cho câu đổi số, không hiện ra: làm tròn tới 1 chữ số thập phân, góc nhọn (độ) có tỉ số bằng x
//   50°                 số đo góc     goc(ABC)  tên góc có mũ     tg(ABC)  tam giác
//   cung(AB)  sd cung(AB)   cung AB có mũ cong, số đo của cung ấy
//   //  _|_  ~~         song song, vuông góc, đồng dạng (đặt giữa hai vế như dấu bằng)
//   AB                  hai chữ hoa liền nhau là một đoạn thẳng, tính như một ẩn
//   ~=                  gần bằng (đặt giữa hai vế)
//   he(x + y = 5; x - y = 1)   hệ phương trình, có dấu ngoặc nhọn; luôn viết ~ ở đầu
//   Omega  tap(1; 2; ...)  không gian mẫu Ω, tập hợp { 1; 2; … }     [150; 155)  nửa khoảng     (1, S)  kết quả của phép thử hai bước
//   x_1  x_2            chữ có số nhỏ ở dưới, như hai nghiệm x₁, x₂     delta  phay(delta)  phay(b)   Δ, Δ′, b′
//   S_xq  S_tp  S_đ  V_1   diện tích xung quanh, toàn phần, đáy của hình trụ, hình nón; thể tích thứ nhất
//   ?                   ô trống        'chữ'  chữ thường trong công thức
//   ~ ở đầu             "đây không phải đẳng thức luôn đúng", công cụ soát lỗi sẽ bỏ qua

const SO_SANH = ['!=', '<=', '>=', '=>', '//', '_|_', '~~', '~=', '=', '<', '>'];
const HAM = ['ucln', 'bcnn', 'sqrt', 'cbrt', 'he'];
HAM.push('tap');
const LUONG_GIAC = ['sin', 'cos', 'tan', 'cot'], GOC_NGUOC = ['gocsin', 'goccos', 'goctan'];
HAM.push(...LUONG_GIAC, ...GOC_NGUOC, 'tron');

function tachTu(s) {
  const kq = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const con = s.slice(i);
    if (con.startsWith('Omega')) { kq.push({ k: 'bien', v: 'Ω' }); i += 5; continue; }
    if (con.startsWith('pi')) { kq.push({ k: 'pi' }); i += 2; continue; }
    const hyLap = /^(alpha|beta)/.exec(con);
    if (hyLap) { kq.push({ k: 'bien', v: hyLap[0] === 'alpha' ? 'α' : 'β' }); i += hyLap[0].length; continue; }
    const phut = /^°(\d{1,2})'/.exec(con);
    if (phut) { kq.push({ k: 'dau', v: '°', phut: phut[1] }); i += phut[0].length; continue; }
    const bacHai = /^(?:([a-z])_(\d)|delta|phay\((b|delta)\))/.exec(con);
    if (bacHai) { const [het, chu, so, p] = bacHai; kq.push({ k: 'bien', v: chu ? `${chu}_${so}` : p === 'b' ? 'b′' : p ? 'Δ′' : 'Δ' }); i += het.length; continue; }
    const coSo = /^(?:S_(?:xq|tp|đ)\d?|[SVR]_\d)/.exec(con);
    if (coSo) { kq.push({ k: 'bien', v: coSo[0] }); i += coSo[0].length; continue; }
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
    const cung = /^(sd )?cung\(([A-Za-z]+)\)/.exec(con);
    if (cung) { kq.push({ k: 'bien', v: (cung[1] ? 'sdcung ' : 'cung ') + cung[2] }); i += cung[0].length; continue; }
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
    if (la('°')) { const { phut } = t[i++]; return phut ? { k: 'do', a, phut } : { k: 'do', a }; }
    if (!la('^')) return a;
    i++;
    return { k: 'mu', a, b: boNgoac(nguyenTu()) };
  }
  // Sau dấu ( vừa đọc có phải là một kết quả (a, b) không: có dấu phẩy trước dấu ) đầu tiên
  const capChu = () => { for (let k = i; k < t.length && t[k].v !== ')'; k++) if (t[k].k === 'dau' && t[k].v === ',') return true; return false; };
  function nguyenTu() {
    const n = t[i++];
    if (!n) throw new Error('biểu thức bị cụt');
    if (n.k === 'pi' || n.k === 'so' || n.k === 'bien' || n.k === 'chu') return n;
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
  if (n.k === 'bien' && /cung /.test(n.v)) return `${n.v[0] === 's' ? '<span class="ct-chu">sđ&nbsp;</span>' : ''}<span class="ct-goc"><i>${n.v.split(' ')[1]}</i><svg viewBox="0 0 20 6" preserveAspectRatio="none"><path d="M1 6Q10 -4 19 6"/></svg></span>`;
  if (n.k === 'bien' && /[_Δ′]/.test(n.v)) { const [t, so] = n.v.split('_'); return t[0] === 'Δ' ? `<span>${t}</span>` : so ? `<span class="ct-lien"><i>${t}</i><sub>${so}</sub></span>` : `<span><i>${t[0]}</i>′</span>`; }
  switch (n.k) {
    case 'so': return `<span>${n.v}</span>`;
    case 'bien': { const [loai, ten] = n.v.split(' '); return !ten ? `<i>${n.v}</i>` : loai === 'tg' ? `<span>Δ</span><i>${ten}</i>` : `<span class="ct-goc"><i>${ten}</i><svg viewBox="0 0 20 6" preserveAspectRatio="none"><path d="M1 6L10 1L19 6"/></svg></span>`; }
    case 'pi': return '<span class="ct-pi">π</span>';
    case 'khoang': return `<span>[</span>${n.ds.map(ve).join('<span>;&nbsp;</span>')}<span>)</span>`;
    case 'capkq': return `<span class="ct-capkq">(${n.ds.map(ve).join('<span>,&nbsp;</span>')})</span>`;
    case 'chu': return `<span class="ct-chu">${an(n.v)}</span>`;
    case 'trong': return '<span class="ct-trong">?</span>';
    case 'pt': return `${ve(n.a)}<span>%</span>`;
    case 'do': return `${ve(n.a)}<span>°</span>${n.phut ? `<span>${n.phut}′</span>` : ''}`;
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
      if (LUONG_GIAC.includes(n.v)) { const [g] = n.ds, tran = ['so', 'bien', 'do', 'chu', 'trong'].includes(g.k); return `<span class="ct-lg">${n.v}</span>${tran ? ve(g) : `<span>(</span>${ve(g)}<span>)</span>`}`; }
      if (n.v === 'tron') return ve(n.ds[0]);
      if (n.v === 'he') return `<span class="ct-he"><svg viewBox="0 0 12 60" preserveAspectRatio="none"><path d="M10 2C3 2 8 28 2 30C8 32 3 58 10 58"/></svg><span>${n.ds.map((x) => `<span>${ve(x)}</span>`).join('')}</span></span>`;
      return n.v === 'sqrt' || n.v === 'cbrt'
      ? `<span class="ct-can${n.v === 'cbrt' ? ' ct-ba' : ''}">${n.v === 'cbrt' ? '<b>3</b>' : ''}<svg viewBox="0 0 12 24" preserveAspectRatio="none"><path d="M1 14L3.500 12.500L7 23L11.500 1"/></svg><span>${ve(n.ds[0])}</span></span>`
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
// Giá trị có căn: tổng các số hữu tỉ nhân căn, vẫn chính xác tuyệt đối. Mỗi số hạng là một khoá như "2^3 5^2", nghĩa là 2^(3/6) * 5^(2/6),
// nên căn bậc hai là số mũ 3, căn bậc ba là số mũ 2 hoặc 4. Các khoá khác nhau thì độc lập với nhau, hai giá trị bằng nhau khi từng số hạng bằng nhau.
// Hết căn thì trả về phân số thường { t, m }. Chỗ nào chỉ biết phân số mà gặp giá trị có căn thì báo lỗi, không tính bừa.
class CoCan {
  constructor(can) { this.can = can; }
  get t() { throw new Error('giá trị có căn'); }
  get m() { throw new Error('giá trị có căn'); }
}
// Số π là một khoá riêng "3.14...^6", mỗi luỹ thừa của π tính là 6 phần như trên; π với căn, với số hữu tỉ thì độc lập với nhau nên vẫn chính xác tuyệt đối.
const PI = Math.PI, coPi = (a) => !!a.can && a.can !== true && [...a.can.keys()].some((k) => k.includes(PI));
// Số chỉ biết gần đúng (sin 35°, góc có sin bằng 0,6): tính với nó thì kết quả cũng gần đúng, hai số lệch nhau dưới 10^-10 thì coi là bằng nhau.
class GanDung {
  constructor(g) { if (!Number.isFinite(g)) throw new Error('không tính được'); this.g = g; }
  get can() { return true; }
  get t() { throw new Error('giá trị gần đúng'); }
  get m() { throw new Error('giá trị gần đúng'); }
}
const uocLuong = (...ds) => ds.some((x) => x instanceof GanDung);
const la0 = (a) => a.t === 0n, cong2 = (a, b) => ps(a.t * b.m + b.t * a.m, a.m * b.m), nhan2 = (a, b) => ps(a.t * b.t, a.m * b.m);
const hang = (a) => (a.can ? a.can : la0(a) ? new Map() : new Map([['', a]]));
const gomLai = (can) => { can.forEach((v, k) => { if (la0(v)) can.delete(k); }); return !can.size ? ps(0) : can.size === 1 && can.has('') ? can.get('') : new CoCan(can); };
const cacMu = (k) => (k ? k.split(' ').map((x) => x.split('^').map(Number)) : []);
const khoaCua = (mu) => [...mu].filter(([, e]) => e).sort((a, b) => a[0] - b[0]).map((x) => x.join('^')).join(' ');
// Nhân hai khoá: cộng số mũ, đủ 6 phần thì đưa thừa số ra ngoài
function nhanKhoa(a, b) {
  const mu = new Map(cacMu(a)); let ngoai = 1n;
  cacMu(b).forEach(([p, e]) => { e += mu.get(p) || 0; if (e > 5 && p !== PI) { ngoai *= BigInt(p); e -= 6; } mu.set(p, e); });
  return [khoaCua(mu), ngoai];
}
export function cong(a, b) {
  if (uocLuong(a, b)) return new GanDung(gan(a) + gan(b));
  if (!a.can && !b.can) return cong2(a, b);
  const kq = new Map(hang(a)); hang(b).forEach((v, k) => kq.set(k, kq.has(k) ? cong2(kq.get(k), v) : v)); return gomLai(kq);
}
export function nhan(a, b) {
  if (uocLuong(a, b)) return new GanDung(gan(a) * gan(b));
  if (!a.can && !b.can) return nhan2(a, b);
  const kq = new Map();
  hang(a).forEach((u, i) => hang(b).forEach((v, j) => { const [k, n] = nhanKhoa(i, j), g = nhan2(nhan2(u, v), ps(n)); kq.set(k, kq.has(k) ? cong2(kq.get(k), g) : g); }));
  return gomLai(kq);
}
export const tru = (a, b) => cong(a, nhan(b, ps(-1)));
// 1 : a. Tìm các hệ số x sao cho a nhân x bằng 1, trên mọi khoá sinh ra từ các khoá của a
function nghichDao(a) {
  if (!a.can) return ps(a.m, a.t);
  if (uocLuong(a)) { if (!dau(a)) throw new Error('chia cho 0'); return new GanDung(1 / a.g); }
  if (coPi(a)) {      // đưa π ra ngoài: 1 : (2√3 π) = 1/(2√3) · π^(-1)
    const bac = [...a.can.keys()].map((k) => (cacMu(k).find(([p]) => p === PI) || [0, 0])[1]), nguoc = new CoCan(new Map([[`${PI}^${-bac[0]}`, ps(1)]]));
    if (bac.some((e) => e !== bac[0])) throw new Error('tổng có số π, không chia được');
    return nhan(nghichDao(nhan(a, nguoc)), nguoc);
  }
  const khoa = ['']; for (let i = 0; i < khoa.length; i++) a.can.forEach((_, k) => { const [m] = nhanKhoa(khoa[i], k); if (!khoa.includes(m)) khoa.push(m); });
  const n = khoa.length; if (n > 64) throw new Error('nhiều căn quá, không chia được');
  const M = khoa.map((_, i) => khoa.map(() => ps(0)).concat(ps(i ? 0 : 1)));
  khoa.forEach((k, j) => a.can.forEach((v, i) => { const [m, ngoai] = nhanKhoa(k, i), h = khoa.indexOf(m); M[h][j] = cong2(M[h][j], nhan2(v, ps(ngoai))); }));
  for (let j = 0; j < n; j++) {
    const h = M.findIndex((d, i) => i >= j && !la0(d[j])); if (h < 0) throw new Error('chia cho 0');
    [M[j], M[h]] = [M[h], M[j]]; const d = ps(M[j][j].m, M[j][j].t); M[j] = M[j].map((x) => nhan2(x, d));
    M.forEach((dong, i) => { if (i !== j && !la0(dong[j])) { const k = ps(-dong[j].t, dong[j].m); M[i] = dong.map((x, c) => (la0(M[j][c]) ? x : cong2(x, nhan2(k, M[j][c])))); } });
  }
  return gomLai(new Map(khoa.map((k, i) => [k, M[i][n]])));
}
export const chia = (a, b) => (a.can || b.can ? nhan(a, nghichDao(b)) : ps(a.t * b.m, a.m * b.t));
export const bang = (a, b) => (uocLuong(a, b) ? Math.abs(gan(a) - gan(b)) <= 1e-10 * Math.max(1, Math.abs(gan(a))) : a.can || b.can ? !!(a.can && b.can) && a.can.size === b.can.size && [...a.can].every(([k, v]) => { const w = b.can.get(k); return !!w && w.t === v.t && w.m === v.m; }) : a.t === b.t && a.m === b.m);
export const gan = (a) => (uocLuong(a) ? a.g : a.can ? [...a.can].reduce((s, [k, v]) => s + Number(v.t) / Number(v.m) * cacMu(k).reduce((x, [p, e]) => x * p ** (e / 6), 1), 0) : Number(a.t) / Number(a.m));
// Dấu của a: -1, 0, 1. Số khác 0 mà quá sát 0 thì tính lại bằng số nguyên lớn cho chắc
export function dau(a) {
  if (!a.can) return a.t < 0n ? -1 : a.t > 0n ? 1 : 0;
  if (uocLuong(a)) return Math.abs(a.g) <= 1e-10 ? 0 : Math.sign(a.g);
  const g = gan(a), lon = [...a.can].reduce((s, [k, v]) => s + Math.abs(gan(new CoCan(new Map([[k, v]])))), 0);
  if (coPi(a) || Math.abs(g) > lon * 1e-9) return g < 0 ? -1 : 1;
  const D = 10n ** 60n; let tong = 0n;
  a.can.forEach((v, k) => { const n = cacMu(k).reduce((x, [p, e]) => x * BigInt(p) ** BigInt(e), 1n) * D ** 6n; let x = 1n << BigInt(Math.ceil(n.toString(2).length / 6)); for (;;) { const y = (5n * x + n / x ** 5n) / 6n; if (y >= x) break; x = y; } tong += v.t * x / v.m; });
  return tong < 0n ? -1 : 1;
}
export const soSanh = (a, b) => dau(tru(a, b));
// Căn bậc hai (bac = 2) hay căn bậc ba (bac = 3) của một giá trị
function canCua(a, bac) {
  const am = dau(a) < 0;
  if (am && bac === 2) throw new Error('căn của số âm');
  if (uocLuong(a)) return new GanDung((am ? -1 : 1) * Math.abs(a.g) ** (1 / bac));
  if (coPi(a)) return new GanDung((am ? -1 : 1) * Math.abs(gan(a)) ** (1 / bac));
  if (a.can) return canLong(a, bac);
  let n = (am ? -a.t : a.t) * a.m ** BigInt(bac - 1), ngoai = 1n; const mu = [];
  if (!n) return a;
  if (n > 10n ** 24n) throw new Error('số dưới căn to quá');
  for (let p = 2n; p * p <= n; p += p === 2n ? 1n : 2n) {
    if (p > 200000n) throw new Error('số dưới căn to quá');
    let e = 0; while (n % p === 0n) { n /= p; e++; }
    if (e) { ngoai *= p ** BigInt(Math.floor(e / bac)); mu.push([Number(p), e % bac * (6 / bac)]); }
  }
  if (n > 1n) mu.push([Number(n), 6 / bac]);
  return gomLai(new Map([[khoaCua(mu), ps(am ? -ngoai : ngoai, a.m)]]));
}
// Căn chồng căn: chỉ gỡ được khi a = p + q√c và p² - q²c là bình phương của một phân số, như √(4 - 2√3) = √3 - 1
function canLong(a, bac) {
  const ds = [...a.can], q = ds.find(([k]) => k), p = a.can.get('') || ps(0);
  if (bac === 2 && !la0(p) && ds.length === 2 && cacMu(q[0]).every(([, e]) => e === 3)) {
    const le = new CoCan(new Map([q])), d2 = tru(nhan(p, p), nhan(le, le)), d = !d2.can && d2.t >= 0n ? canCua(d2, 2) : null;
    if (d && !d.can) { const nua = ps(1, 2), u = canCua(nhan(cong(p, d), nua), 2), v = canCua(nhan(tru(p, d), nua), 2); return dau(le) < 0 ? tru(u, v) : cong(u, v); }
  }
  throw new Error('căn chồng căn, không gỡ được');
}

// Làm tròn tới le chữ số thập phân, đúng nửa thì lên
export function lamTronSo(a, le) {
  const m = 10n ** BigInt(le);
  if (!a.can) { const am = a.t < 0n, t = am ? -a.t : a.t, k = (2n * t * m + a.m) / (2n * a.m); return ps(am ? -k : k, m); }
  const g = Math.abs(gan(a)) * 10 ** le; return ps(BigInt(Math.floor(g + 0.5 + 1e-9)) * BigInt(Math.sign(gan(a)) || 1), m);
}
// Tỉ số lượng giác của góc a độ. Bội của 30 và 45 thì chính xác, góc khác thì gần đúng
function luongGiac(ten, a) {
  if (ten === 'tan' || ten === 'cot') return chia(luongGiac(ten === 'tan' ? 'sin' : 'cos', a), luongGiac(ten === 'tan' ? 'cos' : 'sin', a));
  if (ten === 'cos') return luongGiac('sin', tru(ps(90), a));
  if (a.can || a.m !== 1n || (a.t % 30n && a.t % 45n)) return new GanDung(Math.sin(gan(a) * PI / 180));
  const d = ((Number(a.t) % 360) + 360) % 360, k = d % 180, g = k > 90 ? 180 - k : k, s = { 0: '0', 30: '1/2', 45: 'sqrt(2)/2', 60: 'sqrt(3)/2', 90: '1' }[g];
  return nhan(tinh(s), ps(d >= 180 ? -1 : 1));
}
// Góc nhọn có tỉ số bằng a
function gocNguoc(ten, a) {
  for (const d of [30, 45, 60]) if (bang(luongGiac(ten.slice(3), ps(d)), a)) return ps(d);
  return new GanDung(Math['a' + ten.slice(3)](gan(a)) * 180 / PI);
}

function mu(a, n) {
  if (n.m !== 1n) throw new Error('số mũ phải nguyên');
  if (a.can) { const goc = n.t < 0n ? nghichDao(a) : a; let kq = ps(1); for (let i = n.t < 0n ? -n.t : n.t; i > 0n; i--) kq = nhan(kq, goc); return kq; }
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
    case 'bien': if (laTich(n.v, (x) => x in bien)) return [...n.v].map((x) => bien[x]).reduce(nhan); if (!(n.v in bien)) throw new Error('chưa có giá trị của ' + n.v); return bien[n.v];
    case 'pi': return new CoCan(new Map([[`${PI}^6`, ps(1)]]));
    case 'do': return n.phut ? cong(v(n.a), ps(n.phut, 60)) : v(n.a);
    case 'ngoac': case 'duong': return v(n.a);
    case 'am': return nhan(v(n.a), ps(-1));
    case 'tri': { const a = v(n.a); return dau(a) < 0 ? nhan(a, ps(-1)) : a; }
    case 'mu': return mu(v(n.a), v(n.b));
    case 'pt': return chia(v(n.a), ps(100));
    case 'ps': return chia(v(n.a), v(n.b));
    case 'hai': {
      const a = v(n.a), b = v(n.b);
      return n.d === '+' ? cong(a, b) : n.d === '-' ? tru(a, b) : n.d === ':' ? chia(a, b) : nhan(a, b);
    }
    case 'ham': {
      const [a, b] = n.ds.map(v);
      if (LUONG_GIAC.includes(n.v)) return luongGiac(n.v, a);
      if (GOC_NGUOC.includes(n.v)) return gocNguoc(n.v, a);
      if (n.v === 'tron') return lamTronSo(a, Number(b.t));
      if (n.v === 'sqrt') return canCua(a, 2);
      if (n.v === 'cbrt') return canCua(a, 3);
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
    const h = soSanh(g[i], g[i + 1]);
    return { '=': h === 0, '!=': h !== 0, '<': h < 0, '>': h > 0, '<=': h <= 0, '>=': h >= 0 }[d];
  });
}

// Một số hạng có căn viết ra như trong file bài: 3sqrt(2), căn bậc ba thì cbrt
// Có số π thì viết liền sau: 2sqrt(3)pi, (25pi)/3
const raPi = (k, v) => { const mu = cacMu(k), n = mu.find(([p]) => p === PI)[1] / 6, le = raHang(khoaCua(mu.filter(([p]) => p !== PI)), ps(v.t < 0n ? -v.t : v.t)), so = Math.abs(n), pi = 'pi' + (so > 1 ? '^' + so : ''), am = v.t < 0n ? '-' : ''; return n > 0 ? am + (v.m === 1n ? (le === '1' ? '' : le) + pi : `(${le === '1' ? '' : le}${pi})/${v.m}`) : `${am}(${le || 1})/(${v.m === 1n ? '' : v.m}${pi})`; };
const raHang = (k, v) => { if (k.includes(PI)) return raPi(k, v); const ds = cacMu(k), hai = ds.filter(([, e]) => e % 3 === 0).reduce((x, [p]) => x * p, 1), ba = ds.filter(([, e]) => e % 2 === 0).reduce((x, [p, e]) => x * p ** (e / 2), 1), can = (hai > 1 ? `sqrt(${hai})` : '') + (ba > 1 ? `cbrt(${ba})` : ''); return !k ? raChuoi(v) : v.m === 1n ? (v.t === 1n ? '' : v.t === -1n ? '-' : v.t) + can : `${v.t}/${v.m} ${can}`; };
export const raChuoi = (g) => (uocLuong(g) ? String(+g.g.toPrecision(8)).replace('.', ',') : g.can ? [...g.can].map(([k, v]) => raHang(k, v)).join(' + ').replace(/\+ -/g, '- ') : g.m === 1n ? String(g.t) : `${g.t}/${g.m}`);
// 1/2 thành "0,5". Số không viết gọn được (như 1/3) thì trả về dạng phân số
export function raThapPhan(g) {
  if (g.can) return raChuoi(g);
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

// Chỗ biểu thức không xác định: chia cho 0, căn của số âm. Số dưới căn to quá thì bỏ qua, thử số khác
export const boQua = (e) => /^(chia cho 0|tổng có số π|căn của số âm|số dưới căn to quá|căn chồng căn)/.test(e.message);
const coCan = (n) => !!n && ((n.k === 'ham' && /rt$/.test(n.v)) || [n.a, n.b, ...(n.ve || []), ...(n.ds || [])].some(coCan));
// Hai biểu thức có luôn bằng nhau không? (thử ở nhiều giá trị ngẫu nhiên)
// dk: các điều kiện như ["x >= 0", "x != 4"], chỉ thử ở những giá trị thoả mãn
export function luonBang(a, b, dk = []) {
  if (typeof a === 'string') a = doc(a);
  if (typeof b === 'string') b = doc(b);
  const co = cacBien(b, cacBien(a)), ten = [...co].filter((x) => !laTich(x, (c) => co.has(c)));
  let duoc = 0, lech = 0;      // lech: số lần chỉ một bên tính được
  const kho = dk.length || coCan(a) || coCan(b);      // có căn, có điều kiện thì nhiều giá trị bị loại, phải thử nhiều lần hơn, thêm cả số nhỏ. Âm dương ngang nhau, không thì x với |x| có lúc trông như bằng nhau
  for (let lan = 0; lan < (kho ? 900 : 80) && duoc < (kho ? 24 : 16); lan++) {
    const bien = {};
    ten.forEach((x) => { bien[x] = kho && lan % 3 ? ps(Math.floor(Math.random() * 24) - (Math.random() < 0.5 ? 5 : 18), 1 + Math.floor(Math.random() * 6)) : ps(Math.floor(Math.random() * 60) - 30, 1 + Math.floor(Math.random() * 6)); });
    let x, y;
    try { if (!dk.every((d) => cacBien(doc(d)).size && [...cacBien(doc(d))].every((k) => k in bien) ? dungKhong(d, bien) : true)) continue; x = tinh(a, bien); } catch (e) { if (!boQua(e)) throw e; }
    try { y = tinh(b, bien); } catch (e) { if (!boQua(e)) throw e; }
    if (!x || !y) { if (x || y) lech++; continue; }
    if (!bang(x, y)) return false;
    duoc++;
  }
  if (!duoc && lech) return false;
  if (!duoc) throw new Error('không thử được giá trị nào');
  return true;
}
