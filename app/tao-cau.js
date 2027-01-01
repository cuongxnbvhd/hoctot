// Tạo một câu hỏi cụ thể từ khuôn trong file nội dung.
// Khuôn có "tham" thì mỗi lần làm ra một bộ số mới, nên cháu không học thuộc đáp án được.
import { tinh, ps, thay, dungKhong, luonBang } from './cong-thuc.js';

export const chon1 = (ds) => ds[Math.floor(Math.random() * ds.length)];
export function tron(ds) {
  const a = ds.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function giaTri(khuon, bien) {
  const khoang = /^\s*(-?\d+)\s*\.\.\s*(-?\d+)\s*$/.exec(khuon);
  if (khoang) { const [a, b] = [+khoang[1], +khoang[2]]; return ps(a + Math.floor(Math.random() * (b - a + 1))); }
  if (khuon.includes('|')) return tinh(chon1(khuon.split('|')), bien);
  return tinh(khuon, bien);
}

const thayHet = (x, bien) => (typeof x === 'string' ? thay(x, bien)
  : Array.isArray(x) ? x.map((y) => thayHet(y, bien))
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, thayHet(v, bien)]))
  : x);

export const noiDung = (x) => (typeof x === 'string' ? x : x.c);
export const congThucTrong = (s) => { const m = /^\s*\$([^$]+)\$\s*$/.exec(s); return m && m[1]; };

function trungLap(cau) {
  if (cau.dang !== 'chon') return false;
  const ds = [cau.dung, ...cau.nhieu.map(noiDung)];
  if (new Set(ds).size < ds.length) return true;
  if (!cau.bang) return false;
  return ds.slice(1).some((x) => { const c = congThucTrong(x); return c && luonBang(c, cau.bang, cau.dk ? cau.dk.split(';') : []); });
}

// Các bản cùng độ khó của một câu: câu gốc, rồi tới từng câu thay trong "khac".
// Câu thay chỉ mượn của câu gốc những trường dưới đây, còn lại phải tự có đủ.
const CHUNG = ['id', 'dang', 'muc', 'de', 'kieu', 'toi_gian', 'truoc', 'don_vi', 'khong_kiem', 'loa', 'cuoi', 'nhom', 'so'];
export function cacBan({ khac = [], ...goc }) {
  const chung = Object.fromEntries(CHUNG.filter((k) => k in goc).map((k) => [k, goc[k]]));
  if (goc.nhom) chung.nghe = goc.nghe;      // bốn câu chung một bài nghe: câu thay hỏi về bài ấy thì khỏi chép lại lời
  return [goc, ...khac.map((k) => ({ ...chung, ...k }))];
}

// Lần gặp thứ mấy thì lấy bản thứ ấy, đáp án đúng cũng dời sang ô khác ("cho", xem dang-cau/chon.js)
// Số bốc trùng y lần ngay trước (trong lúc app còn mở) thì bốc lại
const lanTruoc = new Map();
export function taoCau(khuon, lan = 0, ma = '') {
  const ban = cacBan(khuon), k = ban[lan % ban.length];
  let cau = lamCau(k);
  for (let i = 0; k.tham && i < 20 && JSON.stringify(cau) === lanTruoc.get(ma); i++) cau = lamCau(k);
  lanTruoc.set(ma, JSON.stringify(cau));
  return { ...cau, cho: (khuon.nhom ? oNhom(ma, khuon.nhom) : oDau(ma)) + lan };
}
// Bốn câu cùng một bài nghe thì rải ô theo một trong tám kiểu dưới đây, để không có bài nào cả bốn câu cùng ô
const KIEU_O = [[0, 1, 2, 0], [0, 2, 1, 1], [1, 0, 2, 2], [2, 1, 0, 1], [1, 2, 0, 0], [2, 0, 1, 2], [0, 1, 0, 2], [2, 2, 1, 0]];
const oNhom = (ma, nhom) => { const so = /\d+$/.exec(ma), i = so ? +so[0] : 0; return KIEU_O[oDau(ma.replace(/\d+$/, '') + nhom + Math.floor((i - 1) / 4)) % KIEU_O.length][i % 4]; };
// Ô của lần gặp đầu: mỗi câu một khác, rải đều các ô
function oDau(ma) {
  let h = 2166136261;
  for (let i = 0; i < ma.length; i++) h = Math.imul(h ^ ma.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) % 5040;
}

function lamCau(khuon) {
  if (!khuon.tham) return khuon;
  const { tham, voi = [], ...con } = khuon;
  for (let lan = 0; lan < 2000; lan++) {
    const bien = {};
    for (const [ten, k] of Object.entries(tham)) bien[ten] = giaTri(k, bien);
    if (!voi.every((d) => dungKhong(d, bien))) continue;
    const cau = thayHet(con, bien);
    if (!trungLap(cau)) return cau;
  }
  throw new Error('không tạo được số phù hợp cho câu ' + khuon.id);
}

// Câu mẫu tiếng Anh: chữ hiện ra có thể in đậm, gạch chân, còn tiếng thì ghi theo chữ trơn
export const loiMau = (s) => s.replace(/\*\*|__/g, '');
// Câu ngắn để em thử loa trước khi vào bài kiểm tra có phần nghe
export const THU_LOA = 'Hello. Can you hear me?';
// Mọi câu mẫu cần tiếng của một nhịp giảng, của một câu hỏi. cong-cu/cau-mau.mjs lấy từ đây để tạo tiếng
export const mauCua = (x) => [...(x.tu || []).flatMap((t) => (t.c ? [t.c, t.vd] : [])), ...[].concat(x.nghe || []), ...(x.loa ? [x.dung, ...x.nhieu.map(noiDung)] : []), ...(x.dang === 'ghep-cau' && x.goc ? [x.goc] : [])].map(loiMau);
// Mọi lời nói trong một nhịp giảng (cong-cu/tao-giong.py cũng đọc đúng các mục này)
export const loiCua = (n) => ['noi', 'dap', 'khen', 'khen_lai', 'sua'].flatMap((k) => (Array.isArray(n[k]) ? n[k] : [n[k]])).filter(Boolean);
