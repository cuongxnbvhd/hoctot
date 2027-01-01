// GIỌNG GIẢNG BÀI. Ưu tiên: file thu âm (nếu nhịp có "tieng") -> tiếng tạo sẵn trong noi-dung/am-thanh/ (cong-cu/tao-giong.py)
//   -> giọng tiếng Việt có sẵn trong máy -> chỉ chạy chữ.
// Trong lúc nói, gọi tienDo(tỉ lệ 0..1) để chữ hiện theo lời.
import { kho } from './kho.js';
import { loiMau } from './tao-cau.js';

// Cách đọc các chữ cái đứng một mình. Nghe máy đọc sai chữ nào thì thêm vào đây.
const CACH_DOC = { x: 'ích', y: 'y' };
const may = 'speechSynthesis' in window ? window.speechSynthesis : null;
let giong = null, cau = null;
let hong = 0;   // số lần liên tiếp giọng máy "nói xong" nhanh vô lý, tức là không phát ra tiếng

function tim() {
  if (!may) return;
  const diem = (v) => (/premium|enhanced|natural/i.test(v.voiceURI + v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  giong = may.getVoices().filter((v) => /^vi([-_]|$)/i.test(v.lang)).sort((a, b) => diem(b) - diem(a))[0] || null;
}
if (may) { tim(); if (may.addEventListener) may.addEventListener('voiceschanged', tim); else may.onvoiceschanged = tim; }
// iPad chỉ cho phát tiếng sau khi người dùng chạm màn hình, nên mở khoá ngay ở lần chạm đầu tiên
if (may) addEventListener('click', () => { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; may.speak(u); }, { once: true, capture: true });
// Một loa duy nhất cho mọi file tiếng: iPad chỉ cho loa nào đã được "mở" bằng một lần chạm phát tiếng về sau
const loa = new Audio();
addEventListener('click', () => { if (!loa.src) { loa.src = 'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'; loa.play().catch(() => {}); } }, { capture: true });

let ds = {}, daTai = {};    // ds: lời giảng -> { f: file, d: số giây, m: [[tiếng thứ mấy, giây]] }
let mau = {}, monMau = '', monCan = '', dungPhat = null;      // mau: câu mẫu tiếng Anh -> file, do Heart và Fenrir đọc
async function lay(f) {
  // Lấy cả file rồi mới phát: Safari không phát được tiếng trực tiếp từ bộ nhớ không mạng
  if (!daTai[f]) daTai[f] = fetch('noi-dung/' + f).then((r) => { if (!r.ok) throw new Error(f); return r.blob(); }).then((b) => URL.createObjectURL(b));
  try { return await daTai[f]; } catch (e) { delete daTai[f]; return null; }
}
// Mở bài là nạp sẵn tiếng của cả bài, để giữa hai nhịp không bị khựng
export async function chuanBi(mon, cacLoi) {
  Object.values(daTai).forEach((p) => p.then((u) => URL.revokeObjectURL(u), () => {}));
  daTai = {}; ds = {};
  try { const r = await fetch(`noi-dung/am-thanh/${mon}.json`); if (r.ok) { const j = await r.json(); ds = j.loi; if (j.mau) { mau = j.mau; monMau = mon; } } } catch (e) { /* môn này chưa có tiếng */ }
  (async () => { const cua = daTai; for (const s of cacLoi) if (ds[s] && cua === daTai) await lay('am-thanh/' + ds[s].f); })();
}


// CÂU MẪU tiếng Anh. Lượt không có phần giảng (ôn, thi) thì chỉ cần nạp sổ câu mẫu; napMau lấy sẵn vài câu sắp dùng
export async function moMau(mon) {
  monCan = mon;
  if (monMau === mon) return;
  try { const r = await fetch(`noi-dung/am-thanh/${mon}.json`); if (r.ok) { mau = (await r.json()).mau || {}; monMau = mon; } } catch (e) { /* chưa có tiếng thì thôi */ }
}
// Sổ tiếng đã mở mà không có câu này, tức là bản mới đã sửa lời
export const thieuMau = (s) => monMau === monCan && !!monMau && !mau[loiMau(s)];
export const napMau = (cac) => cac.map(loiMau).forEach((s) => { if (mau[s]) lay('am-thanh/' + mau[s]); });
// Tải sẵn mấy câu, báo về đã đủ tiếng chưa. Bài kiểm tra phải đủ tiếng mới cho đồng hồ chạy
export const duMau = async (cac) => (await Promise.all(cac.map((s) => mau[loiMau(s)] && lay('am-thanh/' + mau[loiMau(s)])))).every(Boolean);
export const dungMau = () => { if (dungPhat) dungPhat(); };
// toc: tốc độ; nut: nút loa sáng lên trong lúc đọc; tuDoc: app tự đọc, nên tắt tiếng thì thôi; xong: đọc hết thì làm gì tiếp
// Bài nghe trong đề thi cần biết thêm: dau: tiếng bắt đầu phát;  ngung: máy tự ngừng giữa chừng (rút tai nghe, có cuộc gọi);  dut: bị cắt hẳn;  hong: máy không phát được
export async function phatMau(loi, { toc = 1, nut = null, tuDoc = false, xong = null, dau = null, ngung = null, dut = null, hong = null } = {}) {
  dungMau();
  let het = false;
  const ket = (tron) => { if (het) return; het = true; if (dungPhat === dung) dungPhat = null; if (nut) nut.classList.remove('dang-phat'); if (tron && xong) xong(); if (!tron && dut) dut(); };
  const dung = () => { if (!het) { loa.pause(); ket(false); } };
  dungPhat = dung;
  if (tuDoc && !kho().tieng) return ket(true);
  if (nut) nut.classList.add('dang-phat');
  if (!mau[loiMau(loi)] && monCan) await moMau(monCan);      // lúc mở màn mạng trục trặc thì giờ nạp lại sổ
  const f = mau[loiMau(loi)], u = f && await lay('am-thanh/' + f);
  if (het) return;
  const loi1 = () => { if (!hong) return ket(true); if (!het) { ket(false); hong(); } };
  if (!u) { if (hong) loi1(); else setTimeout(() => ket(true), 300); return; }
  loa.onended = () => ket(true); loa.onerror = loi1; loa.onpause = () => { if (!het && loa.paused && !loa.ended && ngung) ngung(); };
  loa.src = u; loa.defaultPlaybackRate = loa.playbackRate = toc;
  try { await loa.play(); } catch (e) { return loi1(); }
  if (!het && dau) dau();
}
// App xuống nền là iPad ngừng tiếng mà không báo. Quay lại thì đọc tiếp từ chỗ dở; iPad chưa cho tự phát thì trả về false, đợi em bấm
export const dangNgung = () => !!dungPhat && loa.paused && !loa.ended;
export const docTiep = () => loa.play().then(() => true, () => false);

export const thuLaiGiong = () => { hong = 0; };
export const coGiong = () => { if (!giong) tim(); return !!giong; };
export const tenGiong = () => (giong ? giong.name : '');

const doiChu = (t) => { const m = /^([a-z])([.,;:?!]*)$/i.exec(t); return m && CACH_DOC[m[1].toLowerCase()] ? CACH_DOC[m[1].toLowerCase()] + m[2] : t; };

// Người nói nghỉ ở dấu phẩy, nghỉ lâu hơn ở dấu chấm. Mỗi tiếng một phần thời gian, chữ mới hiện khớp với lời.
const nang = (t) => 300 + (/[.?!…]$/.test(t) ? 480 : /[,;:]$/.test(t) ? 230 : 0);

export function doc(nhip, { tienDo, xong }) {
  dungMau();
  const tu = nhip.noi.split(/\s+/).filter(Boolean);
  const tong = tu.reduce((a, t) => a + nang(t), 0), dai = (tong + 300) / kho().tocDo;
  // đã qua p phần thời gian thì đang nói tới tiếng thứ mấy
  const toiTieng = (p) => { let con = p * tong, k = 0; while (k < tu.length && con > 0) con -= nang(tu[k++]); return k / tu.length; };
  // Tiếng tạo sẵn có ghi mỗi câu bắt đầu ở giây nào, nên chữ bám sát lời hơn
  const toiTiengTheoMoc = (t, moc, d) => {
    let a = [0, 0], b = [tu.length, d];
    for (const x of moc) { if (x[1] <= t) a = x; else { b = x; break; } }
    const doan = tu.slice(a[0], b[0]); let con = ((t - a[1]) / Math.max(0.01, b[1] - a[1])) * doan.reduce((x, y) => x + nang(y), 0), k = 0;
    while (k < doan.length && con > 0) con -= nang(doan[k++]);
    return (a[0] + k) / tu.length;
  };
  let het = false, dongHo = null, gac = null, dangPhat = false;
  const don = () => { clearInterval(dongHo); clearTimeout(gac); };
  const ketThuc = () => { if (het) return; het = true; don(); tienDo(1); xong(); };
  function chayChu(tuKet) {
    clearInterval(dongHo);
    const tu0 = Date.now();
    dongHo = setInterval(() => {
      const p = (Date.now() - tu0) / dai;
      if (p >= 1 && tuKet) return ketThuc();
      tienDo(Math.min(toiTieng(p), 0.99));
    }, 90);
  }
  function giongMay() {
    if (!coGiong() || hong >= 2) return chayChu(true);
    const loi = tu.map(doiChu).join(' ').replace(/[[\]]/g, '');
    const u = cau = new SpeechSynthesisUtterance(loi);   // giữ tham chiếu để Safari không dọn mất
    let batDau = false;
    const luc = Date.now();
    u.voice = giong; u.lang = giong.lang; u.rate = 0.95 * kho().tocDo;
    u.onstart = () => { if (het || batDau) return; batDau = true; chayChu(false); clearTimeout(gac); gac = setTimeout(ketThuc, dai * 3 + 4000); };
    u.onboundary = (e) => {
      if (het || (e.name && e.name !== 'word')) return;
      clearInterval(dongHo);
      tienDo(Math.min((loi.slice(0, e.charIndex).split(/\s+/).filter(Boolean).length + 1) / tu.length, 1));
    };
    // Chưa kịp nói mà đã báo xong: chuyển sang chạy chữ theo nhịp, không để bài giảng trôi vèo qua
    u.onend = () => { if (het) return; if (Date.now() - luc < dai * 0.25) { hong++; don(); chayChu(true); } else { hong = 0; ketThuc(); } };
    u.onerror = () => { if (!het) { don(); chayChu(true); } };
    may.cancel();
    may.speak(u);
    gac = setTimeout(() => { if (!batDau && !het) { may.cancel(); chayChu(true); } }, 4000);
  }
  async function phatFile(f, moc) {
    const u = await lay(f);
    if (het) return;
    if (!u) return giongMay();
    loa.onended = ketThuc;
    loa.onerror = () => { if (!het) { clearInterval(dongHo); chayChu(true); } };
    loa.src = u; loa.defaultPlaybackRate = loa.playbackRate = kho().tocDo;
    dangPhat = true;
    try { await loa.play(); } catch (e) { if (!het) chayChu(true); return; }
    if (het) return;
    dongHo = setInterval(() => { const d = loa.duration; if (d) tienDo(Math.min(moc ? toiTiengTheoMoc(loa.currentTime, moc, d) : toiTieng(loa.currentTime / d), 0.99)); }, 80);
  }
  const san = ds[nhip.noi];
  if (!kho().tieng) chayChu(true);
  else if (nhip.tieng) phatFile(nhip.tieng);
  else if (san) phatFile('am-thanh/' + san.f, san.m);
  else giongMay();
  return { dung() { if (het) return; het = true; don(); if (dangPhat) loa.pause(); if (may && cau) may.cancel(); } };
}

// Tiếng báo đúng / chưa đúng, tạo ngay trong máy
let ac = null;
export function bao(dung) {
  if (!kho().tieng) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    (dung ? [[660, 0], [880, 0.09]] : [[330, 0]]).forEach(([f, t]) => {
      const o = ac.createOscillator(), g = ac.createGain(), b = ac.currentTime + t;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, b); g.gain.exponentialRampToValueAtTime(0.14, b + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, b + 0.22);
      o.connect(g).connect(ac.destination); o.start(b); o.stop(b + 0.24);
    });
  } catch (e) { /* máy không phát được tiếng thì thôi */ }
}
