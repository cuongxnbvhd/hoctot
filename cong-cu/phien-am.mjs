// SỔ TỪ TIẾNG ANH và cách đọc. Sổ ở cong-cu/tu-anh.json, phiên âm viết như trong sách (/ˈruːlə/), dấu nhấn đứng trước âm tiết:
//   nen: từ nền học từ tiểu học, bài nào cũng dùng được;  bai: chữ được dạy trong phần ngữ pháp của một chặng, từ chặng ấy mới dùng được;
//   khac: chỉ để biết cách đọc (viết tắt, từ có ghi nghĩa ngay cạnh);  ten: tên người, tên nơi.  Đuôi s, es, 's, ing, ed, er, est, ly máy tự suy ra cách đọc, khỏi ghi
// Từ mới của mỗi chặng lấy phiên âm ngay ở thẻ từ trong bài. phienAm(câu) đổi cả câu ra ký hiệu của bộ giọng Kokoro, chữ nhỏ đọc lướt như người Anh nói.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tuCuaY } from '../app/luyen-tu.js';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..'), doc = (f) => JSON.parse(readFileSync(join(goc, f), 'utf8'));
export const SO = doc('cong-cu/tu-anh.json');
const mon = doc('noi-dung/mon.json').find((m) => m.giong_mau);
// Mọi chặng, bài thi cuối núi, bài kiểm tra học kì của môn Tiếng Anh
export function cacChang() {
  if (!mon) return [];
  const ml = doc(`noi-dung/${mon.thu_muc}/muc-luc.json`);
  return [...ml.mach.flatMap((m) => [...m.chang, ...(m.thi ? [m.thi] : [])]), ...(ml.kiem_tra || [])].flatMap((c) => { try { return [doc(`noi-dung/${mon.thu_muc}/${c.file}`)]; } catch (e) { return []; } });      // file hỏng thì kiem-tra.js báo
}
const bo = (am) => am.replace(/\//g, '');
const THE = Object.fromEntries((mon ? cacChang() : []).flatMap((c) => c.y.flatMap(tuCuaY)).filter((t) => t.c && t.am).map((t) => [t.c, bo(t.am)]));

// Chữ nhỏ đọc lướt khi nằm giữa câu; đứng cuối câu hay trước dấu câu thì đọc rõ (Yes, I am.)
const LUOT = { a: 'ə', an: 'ən', the: 'ðə', and: 'ənd', to: 'tə', of: 'əv', at: 'ət', for: 'fə', from: 'frəm', can: 'kən', do: 'dʊ', are: 'ə', am: 'əm', is: 'ɪz', does: 'dəz', has: 'həz', have: 'həv', but: 'bət', than: 'ðən', you: 'ju', your: 'jə', he: 'hi', she: 'ʃi', we: 'wi', be: 'bi', me: 'mi', him: 'hɪm', her: 'hə', us: 'əs', them: 'ðəm', they: 'ðeɪ', i: 'aɪ', it: 'ɪt', my: 'maɪ', his: 'hɪz', its: 'ɪts', our: 'aʊə', their: 'ðeə', in: 'ɪn', on: 'ɒn', with: 'wɪð', or: 'ɔː', as: 'əz', some: 'səm', there: 'ðeə', was: 'wəz', were: 'wə' };
const NGUYEN = 'AIWYQaɑɒɔɛɜəɪiʊuʌ';
// Phiên âm trong sách -> ký hiệu của Kokoro. nhan: từ một âm tiết có nhấn hay không
function doiKyHieu(am, nhan) {
  let s = am.replace(/ˈ|ˌ/g, (c) => (c === 'ˈ' ? "'" : ',')).replace(/dʒ/g, 'ʤ').replace(/tʃ/g, 'ʧ').replace(/eɪ/g, 'A').replace(/aɪ/g, 'I').replace(/aʊ/g, 'W').replace(/ɔɪ/g, 'Y').replace(/əʊ/g, 'Q').replace(/eə/g, 'ɛːə').replace(/æ/g, 'a').replace(/e/g, 'ɛ').replace(/r/g, 'ɹ').replace(/g/g, 'ɡ');
  if (nhan && !/[',]/.test(s)) s = "'" + s;
  s = s.replace(new RegExp(`([',])([^${NGUYEN}]*)`, 'g'), (_, d, p) => p + (d === "'" ? 'ˈ' : 'ˌ'));      // Kokoro đặt dấu nhấn sát trước nguyên âm
  return s.replace(new RegExp(`([ptkbdɡfvszʃʒʤʧ])([ln])(?=[^${NGUYEN}ˈˌj]|$)`, 'g'), '$1ᵊ$2');            // table, garden: có một âm rất nhẹ trước l, n
}
// Phiên âm trong sách -> ký hiệu của bộ nghe Windows (UPS), để máy nghe lại xem đọc có ra đúng từ không
const UPS = Object.entries({ tʃ: 'CH', dʒ: 'JH', eɪ: 'EI', aɪ: 'AI', ɔɪ: 'OI', aʊ: 'AU', əʊ: 'O + UH', eə: 'EH AX', ɪə: 'IH AX', ʊə: 'UH AX', 'ɑː': 'AA', 'ɔː': 'AO', 'ɜː': 'ER', 'iː': 'I', 'uː': 'U', ɒ: 'AA', ɪ: 'IH', e: 'EH', æ: 'AE', ʌ: 'AH', ʊ: 'UH', ə: 'AX', i: 'I', u: 'U', p: 'P', b: 'B', t: 'T', d: 'D', k: 'K', ɡ: 'G', g: 'G', m: 'M', n: 'N', ŋ: 'NG', f: 'F', v: 'V', θ: 'TH', ð: 'DH', s: 'S', z: 'Z', ʃ: 'SH', ʒ: 'ZH', h: 'H', l: 'L', r: 'RA', j: 'J', w: 'W', ˈ: 'S1', ˌ: 'S2' });
function ups(am) {
  const ra = [];
  for (let i = 0; i < am.length;) { const m = UPS.find(([a]) => am.startsWith(a, i)); if (!m) throw new Error(`phiên âm lạ "${am}"`); ra.push(m[1]); i += m[0].length; }
  return ra.join(' ');
}
const NHAN = "[A-Za-zÀ-ỹ]+(?:['’][A-Za-z]+)?";
export const tachTu = (s) => s.replace(/’/g, "'").match(new RegExp(NHAN, 'g')) || [];
const BAI = Object.assign({}, ...Object.values(SO.bai));
// Tra một chữ: { am: phiên âm, goc: chữ có trong sổ }. plays -> play, watches -> watch, studies -> study, making -> make, running -> run, Nam's -> Nam,
// played -> play, bigger -> big, happiest -> happy, slowly -> slow. Chữ nào đọc khác khuôn (shower, forest, longer) thì phải có sẵn trong sổ
const co = (t) => SO.ten[t] || SO.nen[t] || THE[t] || BAI[t] || SO.khac[t];
const duoiS = (am) => (/(s|z|ʃ|ʒ|tʃ|dʒ)$/.test(am) ? 'ɪz' : /[ptkfθ]$/.test(am) ? 's' : 'z');
export function traTu(tu) {
  if (SO.ten[tu]) return { am: SO.ten[tu], goc: tu };
  const t = tu.toLowerCase(), thu = (goc, duoi) => { const am = co(goc); return am && { am: am + duoi(am), goc }; };
  if (co(t)) return { am: co(t), goc: t };
  if (/'s$/.test(t)) return thu(tu.slice(0, -2), duoiS) || thu(t.slice(0, -2), duoiS);
  if (/s$/.test(t)) return thu(t.slice(0, -1), duoiS) || (/ies$/.test(t) && thu(t.slice(0, -3) + 'y', duoiS)) || (/es$/.test(t) && thu(t.slice(0, -2), duoiS)) || null;
  const [, g, d] = /^(.+?)(ing|ed|er|est|ly)$/.exec(t) || [];
  if (!d) return null;
  if (d === 'ly') { const noi = (am) => (/l$/.test(am) ? 'i' : 'li'); return thu(g, noi) || (/i$/.test(g) && thu(g.slice(0, -1) + 'y', noi)) || null; }
  const noi = (am) => (d === 'ed' ? (/[td]$/.test(am) ? 'ɪd' : /([pkfθsʃ]|tʃ)$/.test(am) ? 't' : 'd') : (/[əɔɑɛɜ]ː?$/.test(am) && /re?$/.test(g) ? 'r' : '') + { ing: 'ɪŋ', er: 'ə', est: 'ɪst' }[d]);
  return thu(g, noi) || thu(g + 'e', noi) || (d !== 'ing' && /i$/.test(g) && thu(g.slice(0, -1) + 'y', noi)) || (/([^aeiou])\1$/.test(g) && thu(g.slice(0, -1), noi)) || null;
}
const cachDoc = (t) => (traTu(t) || {}).am;

// Đọc cả câu (một vai): am để giọng mẫu đọc, ngu để máy nghe lại. Thiếu từ nào thì báo lỗi, không đoán
export function phienAm(cau) {
  if (/\d/.test(cau)) throw new Error(`số phải viết bằng chữ, giọng mẫu bỏ qua chữ số: "${cau.slice(0, 40)}"`);
  if (Object.hasOwn(THE, cau)) { const tu = cau.split(' '), am = THE[cau].split(' '); return { am: am.map((x) => doiKyHieu(x, am.length === 1 || /ˈ/.test(x))).join(' '), ngu: am.map((x, i) => [am.length === tu.length ? tu[i] : i ? '-' : cau, ups(x)]) }; }
  const ngu = [];
  const phan = cau.replace(/’/g, "'").match(new RegExp(`${NHAN}|[.,?!]`, 'g')) || [], ra = [];
  phan.forEach((t, i) => {
    if (/^[.,?!]$/.test(t)) { ra.push(t); return; }
    const sau = phan[i + 1], truoc = phan[i - 1], cuoi = !sau || /[.,?!]/.test(sau), nho = t.toLowerCase(), am = nho === 'a' && cuoi ? 'eɪ' : cachDoc(t);      // a đứng trước dấu phẩy là đang đánh vần
    if (!am) throw new Error(`chưa có phiên âm của "${t}"`);
    const luot = LUOT[nho] && !cuoi && !(nho === 'have' && /^(I|you|we|they|to|always|usually|often|sometimes|never|don't)$/i.test(truoc || '')) && !(nho === 'has') && !(nho === 'do' && truoc && !/^[.,?!]$|^(what|where|when|who|why|how|often)$/i.test(truoc));
    const s = luot ? doiKyHieu(LUOT[nho], false) : doiKyHieu(bo(am), !LUOT[nho] || cuoi);
    ngu.push([t, ups(luot ? LUOT[nho] : bo(am))]);
    ra.push({ t: nho, s });
  });
  // Nối âm: the trước nguyên âm đọc /ði/; chữ tận cùng r, re nối sang nguyên âm sau
  ra.forEach((x, i) => {
    const y = ra[i + 1];
    if (!x.s || !y || !y.s || !new RegExp(`^[ˈˌ]?[${NGUYEN}]`).test(y.s)) return;
    if (x.t === 'the') x.s = 'ði'; else if (/re?$/.test(x.t) && /[əɔɑɛɜ]ː?$|[ɪʊ]ə$/.test(x.s)) x.s += 'ɹ';
  });
  return { am: ra.map((x) => (x.s ? ' ' + x.s : x)).join('').trim(), ngu };
}
// Một câu mẫu có thể là hội thoại "A: ...\nB: ...": mỗi dòng một vai
export const cacVai = (s) => s.split('\n').map((d) => { const m = /^([AB]): (.*)$/.exec(d); return m ? { vai: m[1], c: m[2] } : { vai: 'A', c: d }; });
