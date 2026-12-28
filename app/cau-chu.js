// XỬ LÝ CHỮ của các dạng câu ghép câu, gõ chữ, tìm lỗi. Không đụng tới màn hình, để cong-cu/kiem-tra.js dùng chung.
export const LA_HINH = /^[\p{Extended_Pictographic}\p{Regional_Indicator}\u200d\ufe0f]+$/u;      // đáp án chỉ là một hình, như 📏
export const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Ghép mảnh: mỗi cách ghép đúng là một danh sách số thứ tự của mảnh, cách đầu tiên là cách đã soạn
const gon = (s) => s.trim().toLowerCase().replace(/[,.]$/, ''), tach = (s) => s.split('|').map((m) => m.trim());
export const cachGhep = (cau) => [cau.manh.map((_, i) => i), ...(cau.cach || []).map((s) => tach(s).map((m) => cau.manh.findIndex((x) => gon(x) === gon(m))))];
// Câu hoàn chỉnh theo cách thứ k: viết hoa đầu câu, có dấu câu ở cuối
export const cauGhep = (cau, k = 0) => { const s = hoa([cau.san, ...(k ? tach(cau.cach[k - 1]) : cau.manh)].filter(Boolean).join(' ')); return /[.?!]$/.test(s) ? s : s + (cau.cuoi || '.'); };

// Gõ chữ: viết tắt hay viết đủ đều được, doesn't và does not là một
const DU = [[/’/g, "'"], [/\bcan't\b|\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ll\b/g, ' will'], [/\b(he|she|it|what|where|when|who|how|that|there|name)'s\b/g, '$1 is']];
export const chuanHoa = (s) => DU.reduce((t, [a, b]) => t.replace(a, b), s.trim().toLowerCase().replace(/\s+/g, ' '));
// Lệch đúng một chữ cái (thừa, thiếu hoặc nhầm một chữ)
export function lechMot(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  const n = Math.min(a.length, b.length); let i = 0, j = 0;
  while (i < n && a[i] === b[i]) i++;
  while (j < n - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j === 1;
}

// Tìm lỗi trong một câu "[Nam and Hà] [plays] badminton.": khúc nằm trong ngoặc vuông là chỗ em chạm được
export const tachKhuc = (s) => s.split(/\[(.+?)\]/).map((c, i) => ({ c, bam: i % 2 === 1 })).filter((k) => k.c.trim());
export function cauSua(cau, dam = (t) => t) {
  let i = -1;
  return cau.trong_cau.replace(/\[(.+?)\]/g, (_, c) => (++i === cau.sai ? (cau.sua ? dam(cau.sua) : '') : c)).replace(/ +/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
}
