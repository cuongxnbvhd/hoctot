// XỬ LÝ CHỮ của các dạng câu ghép câu, gõ chữ, tìm lỗi. Không đụng tới màn hình, để cong-cu/kiem-tra.js dùng chung.
export const LA_HINH = /^[\p{Extended_Pictographic}\p{Regional_Indicator}\u200d\ufe0f]+$/u;      // đáp án chỉ là một hình, như 📏
export const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Ghép mảnh: mỗi cách ghép đúng là một danh sách số thứ tự của mảnh, cách đầu tiên là cách đã soạn
const gon = (s) => s.trim().toLowerCase().replace(/[,.]$/, ''), tach = (s) => s.split('|').map((m) => m.trim());
export const cachGhep = (cau) => [cau.manh.map((_, i) => i), ...(cau.cach || []).map((s) => tach(s).map((m) => cau.manh.findIndex((x) => gon(x) === gon(m))))];
// Câu hoàn chỉnh theo cách thứ k: viết hoa đầu câu, có dấu câu ở cuối
export const cauGhep = (cau, k = 0) => { const s = hoa([cau.san, ...(k ? tach(cau.cach[k - 1]) : cau.manh)].filter(Boolean).join(' ')); return /[.?!]$/.test(s) ? s : s + (cau.cuoi || '.'); };

// Gõ chữ: viết tắt hay viết đủ đều được, doesn't và does not là một
const DU = [[/’/g, "'"], [/(\d)[., ](?=\d{3}(?!\d))/g, '$1'], [/(\d)[.,](?=\d{1,2}(?!\d))/g, '$1:'], [/(\d) ?(am|pm)\b/g, '$1 $2'], [/\.(?!\d)/g, ''], [/[,?!;](?!\d)/g, ' '], [/-/g, ' '], [/\bcan't\b|\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bshan't\b/g, 'shall not'], [/\blet's\b/g, 'let us'], [/n't\b/g, ' not'], [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ll\b/g, ' will'], [/'ve\b/g, ' have'], [/'d better\b/g, ' had better'], [/'d\b/g, ' would'], [/\b(he|she|it|what|where|when|who|how|that|there|here|everyone|everybody|someone|somebody|no one|nobody|name)'s\b/g, '$1 is']];
const chuanHoa = (s) => DU.reduce((t, [a, b]) => t.replace(a, b), s.trim().toLowerCase()).replace(/\s+/g, ' ').trim();
// She's là she is, mà đứng trước động từ áo thứ ba thì cũng là she has (She's been there); I'd cũng vậy, would hay had. Hai cách hiểu, trùng một cách là đúng
const AO_BA = "(?= (?:(?:never|ever|just|already|always|also|only|not) )*(?:(?!(?:feed|need)\\b)[a-z]+ed|been|become|begun|bought|broken|brought|built|caught|chosen|come|cut|done|drawn|driven|drunk|eaten|fallen|felt|flown|forgotten|found|given|gone|got|grown|had|heard|hurt|kept|known|learnt|left|lost|made|met|paid|put|read|run|said|seen|sent|sold|spent|spoken|sung|swum|taken|taught|thought|told|won|worn|written)\\b)";
const CO_HAS = new RegExp(`\\b(he|she|it|what|where|when|who|how|that|there|everyone|someone|no one|name)'s${AO_BA}`, 'g'), CO_HAD = new RegExp(`'d${AO_BA}`, 'g');
const cachHieu = (s) => { const t = s.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' '); return [t, t.replace(CO_HAS, '$1 has').replace(CO_HAD, ' had')].map(chuanHoa); };
// Cách viết tắt mà máy hiểu hai kiểu thì đáp án soạn sẵn phải ghi đủ, kẻo nhận cả câu sai: "it's made of wood" nhận luôn "it has made of wood"
export const haiNghia = (s) => new Set(cachHieu(s)).size > 1;
export const trungChu = (a, b) => { const k = cachHieu(b); return cachHieu(a).some((x) => k.includes(x)); };
// Nhiều cách viết đúng ghi gọn trong một dòng: [that] là có cũng được, {could/was able to} là chọn một. Mở ra thành từng câu đủ, câu đầu là câu đem làm mẫu
export function moRa(s) {
  const m = /\[([^[\]{}]*)\]|\{([^[\]{}]*)\}/.exec(s);
  if (!m) return [s.replace(/\s+/g, ' ').replace(/ ([,.?!])/g, '$1').trim()];
  return (m[1] !== undefined ? [m[1], ''] : m[2].split('/')).flatMap((x) => moRa(s.slice(0, m.index) + x + s.slice(m.index + m[0].length)));
}
export const moiDap = (cau) => cau.dap.flatMap(moRa);
// Gõ cả câu mà chưa đúng: em viết đúng tới chữ nào, so với cách viết gần nhất. thieu: mới viết được phần đầu;  sai: chữ duy nhất viết lệch một chữ cái
export function soCau(s, cac) {
  const tach = (t) => t.trim().replace(/\./g, '').replace(/[,?!]/g, ' ').split(/\s+/).filter(Boolean), a = tach(s), thap = a.map((x) => x.toLowerCase());
  let dung = 0, thieu = false, sai = '';
  for (const c of cac) {
    const b = tach(c).map((x) => x.toLowerCase()), k = thap.findIndex((x, i) => x !== b[i]), n = k < 0 ? a.length : k, lech = thap.map((x, i) => i).filter((i) => thap[i] !== b[i]);
    dung = Math.max(dung, n); if (n === a.length && a.length < b.length) thieu = true;
    if (a.length === b.length && lech.length === 1 && b[lech[0]].length > 3 && lechMot(thap[lech[0]], b[lech[0]])) sai = a[lech[0]];
  }
  return { dung: a.slice(0, dung), thieu, sai };
}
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
