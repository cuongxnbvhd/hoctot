// Tạo một câu hỏi cụ thể từ khuôn trong file nội dung.
// Khuôn có "tham" thì mỗi lần làm ra một bộ số mới, nên cháu không học thuộc đáp án được.
import { doc, tinh, ps, thay, dungKhong, luonBang } from './cong-thuc.js';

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
  return ds.slice(1).some((x) => { const c = congThucTrong(x); return c && luonBang(c, cau.bang); });
}

export function taoCau(khuon) {
  if (!khuon.tham) return khuon;
  const { tham, voi = [], ...con } = khuon;
  for (let lan = 0; lan < 500; lan++) {
    const bien = {};
    for (const [ten, k] of Object.entries(tham)) bien[ten] = giaTri(k, bien);
    if (!voi.every((d) => dungKhong(d, bien))) continue;
    const cau = thayHet(con, bien);
    if (!trungLap(cau)) return cau;
  }
  throw new Error('không tạo được số phù hợp cho câu ' + khuon.id);
}
export { doc };

// Mọi lời nói trong một nhịp giảng (cong-cu/tao-giong.py cũng đọc đúng các mục này)
export const loiCua = (n) => ['noi', 'dap', 'khen', 'khen_lai', 'sua'].flatMap((k) => (Array.isArray(n[k]) ? n[k] : [n[k]])).filter(Boolean);
