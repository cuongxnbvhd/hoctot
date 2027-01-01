// Mọi câu mẫu tiếng Anh cần tạo tiếng, kèm ký hiệu đọc. cong-cu/tao-giong.py gọi file này. Ghi thêm một câu thì chỉ in cách đọc câu ấy:
//   node cong-cu/cau-mau.mjs "My brother walks to school."
import { THU_LOA, cacBan, mauCua } from '../app/tao-cau.js';
import { SO, cacChang, cacVai, phienAm } from './phien-am.mjs';
const thu = process.argv[2], ds = new Map();
// tu: từ lẻ, đọc nhiều kiểu rồi chọn; sotu: các từ nền, để máy nghe có chữ mà nhầm
const them = (s, chang, tu = !/\s/.test(s)) => { if (!ds.has(s)) ds.set(s, { c: s, chang, tu, doan: cacVai(s).map(({ vai, c }) => ({ vai, ...phienAm(c) })) }); };
if (thu) them(thu, ''); else them(THU_LOA, '');
if (!thu) for (const c of cacChang()) for (const y of c.y) {
  for (const n of y.giang || []) { (n.tu || []).forEach((t) => them(t.c, c.id, true)); mauCua(n).forEach((s) => them(s, c.id)); }
  for (const q of y.cau) for (const b of cacBan(q)) mauCua(b).forEach((s) => them(s, c.id));
}
console.log(JSON.stringify({ ds: [...ds.values()], sotu: thu ? [] : Object.keys(SO.nen).filter((t) => /^[a-z]+$/.test(t)).map((t) => phienAm(t).ngu) }));
