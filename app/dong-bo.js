// GỬI TIẾN ĐỘ của con lên kho gia đình và LẤY VỀ cho bố mẹ xem. Chỉ dùng fetch, không cần thư viện.
// Máy của con (vai 'hoc') chỉ gửi, máy bố mẹ (vai 'xem') chỉ đọc. Mất mạng thì để dành, có mạng gửi bù.
import CH from './cau-hinh.js';
import { kho, khiLuu } from './kho.js';

const KHOA = 'hoctot.tk', KHOA_MAY = 'hoctot.may', NHIP = 45000;
let tk = null;             // { email, uid, lamMoi, vai, doi, luc, loi, cho }
try { tk = JSON.parse(localStorage.getItem(KHOA) || 'null'); } catch (e) { /* coi như chưa đăng nhập */ }
let the = null, hetHan = 0, hen = null, dangGui = false, dem = 0;

export const coKho = () => !!(CH.duAn && CH.khoa);
// Mã riêng của máy này, giữ nguyên khi đăng xuất rồi đăng nhập lại để không sinh ra hai bản của cùng một bạn
export function mayNay() { let m = localStorage.getItem(KHOA_MAY); if (!m) { m = Math.random().toString(36).slice(2, 12); localStorage.setItem(KHOA_MAY, m); } return m; }
export const taiKhoan = () => (coKho() ? tk : null);
const ghi = () => { if (tk) localStorage.setItem(KHOA, JSON.stringify(tk)); else localStorage.removeItem(KHOA); dispatchEvent(new Event('dong-bo')); };

const LOI = {
  INVALID_LOGIN_CREDENTIALS: 'Email hoặc mật khẩu chưa đúng.', INVALID_PASSWORD: 'Email hoặc mật khẩu chưa đúng.', EMAIL_NOT_FOUND: 'Email hoặc mật khẩu chưa đúng.',
  INVALID_EMAIL: 'Email chưa đúng kiểu.', MISSING_PASSWORD: 'Chưa nhập mật khẩu.', USER_DISABLED: 'Tài khoản này đã bị khoá.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Thử sai nhiều lần quá. Đợi vài phút rồi thử lại.', OPERATION_NOT_ALLOWED: 'Kho tiến độ chưa bật kiểu đăng nhập bằng email.',
  PERMISSION_DENIED: 'Kho tiến độ chưa cho phép. Xem lại bước dán luật trong hướng dẫn.', NOT_FOUND: 'Chưa tạo Firestore Database trong kho tiến độ.',
};
const HET_PHIEN = /TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/;

async function goi(url, tt = {}) {
  // iPad cho app ngủ giữa chừng thì lời gọi có thể treo mãi, nên quá 20 giây là bỏ, lần sau gọi lại
  const cat = new AbortController(), gio = setTimeout(() => cat.abort(), tt.lau || 20000);
  let r;
  try { r = await fetch(url, { ...tt, signal: cat.signal }); } catch (e) { const l = new Error('Chưa có mạng.'); throw l; } finally { clearTimeout(gio); }
  const j = await r.json().catch(() => ({}));
  if (r.ok) return j;
  const x = (Array.isArray(j) ? j[0] : j).error || {};
  const ma = r.status === 403 || r.status === 404 ? x.status : String(x.message || x.status || '').split(/[ :]/)[0];
  const l = new Error(LOI[ma] || `Kho tiến độ báo lỗi ${r.status}${ma ? ` (${ma})` : ''}.`);
  l.ma = String(x.message || '');
  throw l;
}
const json = (b) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
const cua = (viec) => `https://identitytoolkit.googleapis.com/v1/accounts:${viec}?key=${encodeURIComponent(CH.khoa)}`;
const GOC = `projects/${CH.duAn}/databases/(default)/documents`, nha = (loai) => `${GOC}/giaDinh/${tk.uid}/${loai}`, API = 'https://firestore.googleapis.com/v1/';
const noi = () => API + nha('may');

export async function dangNhap(email, matKhau, vai) {
  const j = await goi(cua('signInWithPassword'), json({ email, password: matKhau, returnSecureToken: true }));
  the = j.idToken; hetHan = Date.now() + (Number(j.expiresIn) - 120) * 1000;
  const cu = tk && tk.uid === j.localId ? tk : {};
  tk = { ...cu, email: j.email || email, uid: j.localId, lamMoi: j.refreshToken, vai, loi: '', doi: true };
  ghi();
}
export const quenMatKhau = (email) => goi(cua('sendOobCode'), json({ requestType: 'PASSWORD_RESET', email }));
export function dangXuat() { tk = null; the = null; clearTimeout(hen); hen = null; ghi(); }

async function layThe() {
  if (the && Date.now() < hetHan) return the;
  try {
    const j = await goi(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(CH.khoa)}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(tk.lamMoi)}` });
    the = j.id_token; hetHan = Date.now() + (Number(j.expires_in) - 120) * 1000; tk.lamMoi = j.refresh_token; ghi();
    return the;
  } catch (e) { if (HET_PHIEN.test(e.ma || '')) { e.message = 'Cần đăng nhập lại.'; e.hetPhien = true; } throw e; }
}

// Máy của con: gửi toàn bộ tiến độ, trừ mã phụ huynh
export async function gui(voiVa = false) {
  if (!taiKhoan() || tk.vai !== 'hoc' || tk.cho || dangGui || !kho().ten) return;
  dangGui = true;
  const moc = dem;
  try {
    const { ma, ...dl } = kho();
    const t = await layThe();
    const body = JSON.stringify({ fields: { ten: { stringValue: kho().ten }, dang: { stringValue: location.hash }, dl: { stringValue: JSON.stringify(dl) } } });
    await goi(`${noi()}/${mayNay()}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body, keepalive: voiVa && body.length < 30000 });
    if (tk) { tk.luc = new Date().toISOString(); tk.loi = ''; if (dem === moc) tk.doi = false; }
  } catch (e) { if (tk) tk.loi = e.message; }
  dangGui = false;
  if (tk) ghi();
}
// Lấy mọi máy học của gia đình, máy mới cập nhật nhất đứng đầu
export async function layVe() {
  const j = await goi(`${noi()}?pageSize=20`, { headers: { Authorization: `Bearer ${await layThe()}` } });
  return (j.documents || []).map((d) => ({ id: d.name.split('/').pop(), luc: d.updateTime, ten: d.fields.ten.stringValue, dang: d.fields.dang ? d.fields.dang.stringValue : '', dl: JSON.parse(d.fields.dl.stringValue) }))
    .sort((a, b) => (a.luc < b.luc ? 1 : -1));
}
// Bài viết tay: mỗi ảnh, mỗi nhận xét là một tệp riêng, chỉ có một chuỗi "dl". loai: 'bai' (ảnh trang vở) hoặc 'cham' (nhận xét)
const kem = async () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${await layThe()}` }), LAU = 60000;
export const ghiTep = async (loai, id, dl) => goi(`${API}${nha(loai)}/${id}`, { method: 'PATCH', headers: await kem(), body: JSON.stringify({ fields: { dl: { stringValue: dl } } }), lau: LAU });
export const docTep = async (loai, id) => (await goi(`${API}${nha(loai)}/${id}`, { headers: await kem(), lau: LAU })).fields.dl.stringValue;
// Hỏi nhiều tệp một lượt, tệp chưa có thì bỏ qua. Trả về { mã: chuỗi }
export async function docNhieu(loai, ids) {
  const j = await goi(`${API}${GOC}:batchGet`, { method: 'POST', headers: await kem(), body: JSON.stringify({ documents: ids.map((id) => `${nha(loai)}/${id}`) }) });
  return Object.fromEntries(j.filter((x) => x.found).map((x) => [x.found.name.split('/').pop(), x.found.fields.dl.stringValue]));
}
// Cài lại app hoặc đổi máy: nhận tiếp phần của máy cũ (thay = null: bắt đầu mới)
export function nhanTiep(id) { if (id) localStorage.setItem(KHOA_MAY, id); delete tk.cho; tk.loi = ''; tk.doi = true; ghi(); gui(); }
export function doiChon(loi = '') { tk.cho = true; tk.loi = loi; ghi(); }

export function khoiDongGui() {
  const sau = (ms) => { if (!hen) hen = setTimeout(() => { hen = null; gui(); }, ms); };
  const hoc = () => taiKhoan() && tk.vai === 'hoc';
  khiLuu(() => { if (!hoc()) return; dem++; if (!tk.doi) { tk.doi = true; ghi(); } sau(NHIP); });
  const ngay = () => { if (hoc()) { clearTimeout(hen); hen = null; gui(); } };
  addEventListener('hashchange', () => { if (hoc()) { clearTimeout(hen); hen = null; sau(1500); } });   // vào hoặc xong một bài
  addEventListener('online', () => { if (hoc() && tk.doi) ngay(); });
  document.addEventListener('visibilitychange', () => { if (hoc() && tk.doi) { if (document.hidden) gui(true); else ngay(); } });
  // Gửi bù phần còn nợ; đang nghe giảng lâu mà chưa có gì mới thì vẫn báo cho bố mẹ biết con còn đang học
  setInterval(() => { if (hoc() && !document.hidden && (tk.doi || location.hash.startsWith('#/hoc'))) gui(); }, 120000);
  if (hoc() && tk.doi) sau(1500);
}

export function cachDay(iso) {
  const g = (Date.now() - new Date(iso)) / 1000, d = new Date(iso), hai = (n) => String(n).padStart(2, '0');
  if (g < 60) return 'vừa xong';
  if (g < 3600) return `${Math.floor(g / 60)} phút trước`;
  const gio = `${hai(d.getHours())}:${hai(d.getMinutes())}`;
  return d.toDateString() === new Date().toDateString() ? `${gio} hôm nay` : `${gio} ngày ${d.getDate()}/${d.getMonth() + 1}`;
}
