// SOẠN BÀI TIẾNG ANH bằng bản viết gọn, máy dựng ra file JSON đúng khuôn.
//   node cong-cu/soan-anh.mjs ca3 > <thư mục tạm>/ca3.mjs      lấy một chặng (hay bài thi) đã có ra bản viết gọn: để xem mẫu, để sửa
//   node cong-cu/soan-anh.mjs --khung nv1 > <thư mục tạm>/nv1.mjs      khung trống của chặng mới: những chữ được dùng, mười thẻ từ (lấy ở tu-nui-anh.txt), chỗ cho từng nhịp, từng câu
//   node <thư mục tạm>/nv1.mjs                                 chạy bản viết gọn là ghi thẳng vào noi-dung/anh/. Sửa bài thì sửa bản gọn rồi chạy lại
// Các hàm (dấu | ngăn các mục, \n ngăn các dòng):
//   chang(mã, tên, lớp, sgk, mô tả, y(...), y(...))            ghi('thi/thi-nv.json', { id, ten, de: [khung đề], y: [y(...)] }) cho bài thi
//   y(mã, tên, [các nhịp giảng], 'ghi nhớ 1\nghi nhớ 2', [cau(...), ...])
//   T('ruler', 'ˈruːlə', 'thước kẻ', 'This **ruler** is long.', '📏')                      thẻ từ, hình bỏ được
//   cau('b1', 'chon', 1, 'lời đề chung' hoặc { de, loa, cuoi }, bản 1, bản 2, bản 3)      mỗi bản là một trong các hàm dưới; bản nào có lời đề riêng thì thêm { de }
//   chon         C('đáp án đúng', ['sai|vì sao sai', x3], 'gợi ý', 'giải', { nghe, de })
//   go-chu       G('My brother ___ TV.', 'watch', 'watches', { watchs: 'lời nhắc' }, 'gợi ý', 'giải', { de })      nhiều đáp án đúng: 'enjoys knitting|likes knitting'
//                viết lại cả câu: V('I can\'t swim.', 'I wish ___.', 'I {could/was able to} swim|I knew how to swim', { lỗi: 'lời nhắc' }, 'gợi ý', 'giải')      [có cũng được], {chọn/một}
//   ghep-cau     M('we|study|art', { de, thua: ['studies|vì sao thừa'], cach: ['art | we | study'], goc, san, cuoi: '?' }, 'gợi ý', 'giải')
//   tim-loi      L('[Nam and Hà] [plays] chess [on Sundays].', 1, 'play', ['...', null, '...'], 'gợi ý', 'giải')      3 đến 5 chỗ trong ngoặc, đếm từ 0; mỗi chỗ một lời vì sao đúng, chỗ sai để null
//   dien-khung   D('năm, từ, trong, khung, đây', 'đoạn có ba chỗ ___', 'ba, đáp, án', 'gợi ý', 'giải')
//   ghep         P(['trái|phải', x4], 'gợi ý', 'giải')
//   sap-xep      { buoc: [các dòng đúng thứ tự], goi_y: [...], giai: [...] }      viết thẳng, không có hàm riêng
// Bài nghe nhiều câu cùng màn: ...N('n1', 'A: ...\nB: ...', [cau(...), x4]) nằm trong danh sách câu của ý, và ý gắn thêm { ...y(...), nhom: { n1: { de: 'Listen and choose A, B or C.' } } }. Mỗi bản một lời nghe riêng thì ghi danh sách ba lời
// Bài kiểm tra học kì: ghi('kiem-tra/kt-anh-hk1.json', { id, ten, phut, buoi, chup, trang, phan, thang, bo_de, y: [y(mã, tên, null, ghi nhớ, [câu])] }), khuôn ở đầu app/de-kiem-tra.js
// Ý có bài đọc hay phần viết vở thì gắn thêm: { ...y(...), bai: { ten, doan: [...], chu: [['từ', 'nghĩa']] }, viet: { ... } }, khuôn như môn Văn
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KHO = join(dirname(fileURLToPath(import.meta.url)), '..', 'noi-dung', 'anh');
const dong = (s) => (s ? s.split('\n') : []);
const nhieu = (ds) => ds.map((s) => { const [c, ...vi] = s.split('|'); return vi.length ? { c, vi: vi.join('|') } : c; });
export const C = (dung, sai, goi, giai, them = {}) => ({ ...them, dung, nhieu: nhieu(sai), goi_y: dong(goi), giai: dong(giai) });
export const G = (cau_go, goc, dap, vi, goi, giai, them = {}) => ({ ...them, ...(cau_go ? { cau_go } : {}), ...(goc ? { goc } : {}), dap: dap.split('|'), ...(vi ? { vi } : {}), goi_y: dong(goi), giai: dong(giai) });
export const V = (cau_goc, cau_go, dap, vi, goi, giai, them = {}) => ({ ...them, cau_goc, cau_go, dap: dap.split('|'), ...(vi ? { vi } : {}), goi_y: dong(goi), giai: dong(giai) });
export const M = (manh, { thua, ...con }, goi, giai) => ({ ...con, manh: manh.split('|'), ...(thua ? { thua: nhieu(thua) } : {}), goi_y: dong(goi), giai: dong(giai) });
export const L = (trong_cau, sai, sua, vi, goi, giai, them = {}) => ({ ...them, trong_cau, sai, sua, vi, goi_y: dong(goi), giai: dong(giai) });
export const D = (khung, doan, dap, goi, giai, them = {}) => ({ ...them, khung: khung.split(', '), doan, dap: dap.split(', '), goi_y: dong(goi), giai: dong(giai) });
export const P = (cap, goi, giai, them = {}) => ({ ...them, cap: cap.map((s) => s.split('|')), goi_y: dong(goi), giai: dong(giai) });
// Bản 1 có đề riêng thì bản 2, 3 vẫn theo đề chung. Chú nghĩa "(từ: nghĩa)" trong đề mà bản ấy không dùng chữ đó thì tự bỏ
const gonDe = (de, { goi_y, giai, ...b }) => {
  if (b.doc) return de;
  const chu = (`${JSON.stringify({ ...b, de: 0 })} ${de.replace(/\([^()]*: [^()]*\)/g, '')}`).replace(/__|\*\*|[[\]]/g, '').toLowerCase(), dung = (w) => chu.includes(w.slice(0, Math.max(3, w.length - 2)));
  return de.replace(/ ?\(([a-z][a-z' -]*): [^()]*\)/gi, (m, tu) => (tu.toLowerCase().split(' ').some((w) => w !== 'the' && dung(w)) ? m : '')).split('\n').map((d) => d.trim()).filter(Boolean).join('\n');
};
export const cau = (id, dang, muc, de, dau, ...khac) => {
  const { de: chung, ...them } = typeof de === 'string' ? { de } : de, mot = gonDe(dau.de ?? chung, dau);
  const ban = khac.map((k) => { const d = gonDe(k.de ?? chung, k), { de: _, ...b } = k; return d === mot ? b : { ...b, de: d }; });
  return { id, dang, muc, de: mot, ...them, ...dau, de: mot, ...(ban.length ? { khac: ban } : {}) };
};
export const N = (nhom, nghe, cac) => cac.map(({ id, dang, muc, de, khac = [], ...q }) => ({ id, dang, muc, de, nhom, ...q, nghe: [].concat(nghe)[0], ...(khac.length ? { khac: khac.map((k, i) => (Array.isArray(nghe) ? { ...k, nghe: nghe[i + 1] } : k)) } : {}) }));
export const y = (id, ten, giang, ghi_nho, cacCau) => ({ id, ten, ...(giang ? { giang } : {}), ghi_nho: dong(ghi_nho), cau: cacCau });
export const T = (c, am, n, vd, tranh) => ({ c, am: `/${am}/`, n, ...(tranh ? { tranh } : {}), vd });
export const chang = (id, ten, lop, sgk, mo_ta, ...cacY) => ghi(`lop-${lop}/${id}.json`, { id, ten, lop, sgk, mo_ta, y: cacY });

// Ghi JSON: mỗi nhịp, mỗi câu, mỗi bản thay một dòng cho dễ đọc
const mot = (x) => (Array.isArray(x) ? (x.length ? `[${x.map(mot).join(', ')}]` : '[]') : x && typeof x === 'object' ? `{ ${Object.entries(x).map(([k, v]) => `"${k}": ${mot(v)}`).join(', ')} }` : JSON.stringify(x));
const cauDong = ({ khac, ...c }) => { const s = mot(c); return khac ? `${s.slice(0, -2)}, "khac": [\n          ${khac.map(mot).join(',\n          ')}] }` : s; };
const viet = ({ phan = [], soat = [], muc = [], de = [], ...v }) => `{ ${Object.entries({ ...v }).map(([k, x]) => `"${k}": ${mot(x)}`).join(', ')}${Object.entries({ phan, soat, muc, de }).filter(([, x]) => x.length).map(([k, x]) => `,\n        "${k}": [\n          ${x.map(mot).join(',\n          ')}]`).join('')} }`;
const yDong = (k) => `    { "id": "${k.id}", "ten": ${JSON.stringify(k.ten)},\n${['bai', 'nhom', 'bai_nghe'].filter((t) => k[t]).map((t) => `      "${t}": ${mot(k[t])},\n`).join('')}${k.giang ? `      "giang": [\n        ${k.giang.map(mot).join(',\n        ')}\n      ],\n` : ''}      "ghi_nho": [\n        ${k.ghi_nho.map(mot).join(',\n        ')}\n      ],\n      "cau": [\n        ${k.cau.map(cauDong).join(',\n        ')}\n      ]${k.viet ? `,\n      "viet": ${viet(k.viet)}` : ''} }`;
export function ghi(file, { y: cacY, ...dau }) {
  const s = `{\n  ${Object.entries(dau).map(([k, v]) => (['de', 'phan', 'bo_de'].includes(k) ? `\n  "${k}": [\n    ${v.map(mot).join(',\n    ')}\n  ]` : `"${k}": ${mot(v)}`)).join(', ')},\n  "y": [\n${cacY.map(yDong).join(',\n')}\n  ]\n}\n`;
  JSON.parse(s); mkdirSync(dirname(join(KHO, file)), { recursive: true }); writeFileSync(join(KHO, file), s); console.log(`đã ghi ${file}, ${Math.round(s.length / 1024)} KB`);
}

// Chiều ngược: JSON thành bản viết gọn
const chu = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`, ten = (k) => (/^[a-z_]+$/i.test(k) ? k : chu(k));
const vat = (x) => (typeof x === 'string' ? chu(x) : Array.isArray(x) ? `[${x.map(vat).join(', ')}]` : x && typeof x === 'object' ? `{ ${Object.entries(x).map(([k, v]) => `${ten(k)}: ${vat(v)}`).join(', ')} }` : String(x));
const co = (o) => Object.keys(o).length > 0, sai = (ds) => ds.map((x) => (typeof x === 'string' ? x : `${x.c}|${x.vi}`));
function ban(dang, { goi_y = [], giai = [], ...b }) {
  const cuoi = [chu(goi_y.join('\n')), chu(giai.join('\n'))], ham = (h, dau, them) => `${h}(${[...dau, ...cuoi, ...(co(them) ? [vat(them)] : [])].join(', ')})`;
  if (dang === 'chon') { const { dung, nhieu: n, ...t } = b; return ham('C', [chu(dung), vat(sai(n))], t); }
  if (b.cau_goc) { const { cau_goc, cau_go, dap, vi, ...t } = b; return ham('V', [chu(cau_goc), chu(cau_go), chu(dap.join('|')), vi ? vat(vi) : 'null'], t); }
  if (dang === 'go-chu') { const { cau_go, goc, dap, vi, ...t } = b; return ham('G', [chu(cau_go || ''), chu(goc || ''), chu(dap.join('|')), vi ? vat(vi) : 'null'], t); }
  if (dang === 'ghep-cau') { const { manh, thua, ...t } = b; return ham('M', [chu(manh.join('|')), vat({ ...t, ...(thua ? { thua: sai(thua) } : {}) }).replace(/^\{ {2}\}$/, '{}')], {}); }
  if (dang === 'tim-loi') { const { trong_cau, sai: s, sua, vi, ...t } = b; return ham('L', [chu(trong_cau), s, chu(sua), vat(vi)], t); }
  if (dang === 'dien-khung') { const { khung, doan, dap, ...t } = b; return ham('D', [chu(khung.join(', ')), chu(doan), chu(dap.join(', '))], t); }
  if (dang === 'ghep') { const { cap, ...t } = b; return ham('P', [vat(cap.map((c) => c.join('|')))], t); }
  return vat({ ...b, goi_y, giai });
}
function gonLai(d, file) {
  const the = ({ c, am, n, vd, tranh }) => `T(${[c, am.slice(1, -1), n, vd, ...(tranh ? [tranh] : [])].map(chu).join(', ')})`;
  const nhip = ({ tu, ...n }) => (tu ? vat({ ...n, tu: '@' }).replace("tu: '@'", () => `tu: [\n    ${tu.map(the).join(', ')}]`) : vat(n));
  const cauHoi = ({ id, dang, muc, de, loa, cuoi, nhom, so, khac = [], ...dau }) => `  cau(${chu(id)}, ${chu(dang)}, ${muc}, ${loa || cuoi || nhom || so ? vat({ de, ...(loa ? { loa } : {}), ...(cuoi ? { cuoi } : {}), ...(nhom ? { nhom } : {}), ...(so ? { so } : {}) }) : chu(de)},\n    ${[dau, ...khac].map((b) => ban(dang, b)).join(',\n    ')})`;
  const phan = ({ bai, viet, nhom, bai_nghe, ...k }) => `${bai || viet || nhom ? '{ ...' : ''}y(${chu(k.id)}, ${chu(k.ten)}, ${k.giang ? `[\n  ${k.giang.map(nhip).join(',\n  ')}]` : 'null'},\n${chu(k.ghi_nho.join('\n'))},\n[\n${k.cau.map(cauHoi).join(',\n')},\n])${bai ? `, bai: ${vat(bai)}` : ''}${viet ? `, viet: ${vat(viet)}` : ''}${nhom ? `, nhom: ${vat(nhom)}` : ''}${bai_nghe ? `, bai_nghe: ${bai_nghe}` : ''}${bai || viet || nhom ? ' }' : ''}`;
  const { y: cacY, ...dau } = d, mo = `import { C, D, G, L, M, N, P, T, V, cau, chang, ghi, y } from '${import.meta.url}';\n`;
  return mo + (d.de || d.phan ? `ghi(${chu(file)}, { ${Object.entries(dau).map(([k, v]) => (['de', 'phan', 'bo_de'].includes(k) ? `${k}: [\n  ${v.map(vat).join(',\n  ')}]` : `${k}: ${vat(v)}`)).join(', ')}, y: [\n${cacY.map(phan).join(',\n')}] });\n`
    : `chang(${chu(d.id)}, ${chu(d.ten)}, ${d.lop}, ${chu(d.sgk)}, ${chu(d.mo_ta)},\n${cacY.map(phan).join(',\n')});\n`);
}
// Khung trống cho một chặng mới. Chữ ngoài danh sách được dùng thì phải ghi nghĩa cạnh, kiem-tra.js sẽ báo
async function khung(ma) {
  const { SO, cacChang } = await import('./phien-am.mjs'), { tuCuaY } = await import('../app/luyen-tu.js');
  const tu = Object.fromEntries(readFileSync(join(KHO, '../../cong-cu/tu-nui-anh.txt'), 'utf8').split('\n').filter((d) => /^[a-z]+\d+: /.test(d)).map((d) => [d.slice(0, d.indexOf(':')), d.slice(d.indexOf(':') + 2).split('; ').map((s) => /^([a-z -]+) \/([^/]+)\/ (.+?)(?: ([^\s\p{L},]+))?$/u.exec(s).slice(1))]));
  if (!tu[ma]) throw new Error(`chưa có mười từ của "${ma}" trong cong-cu/tu-nui-anh.txt`);
  const nui = ma.replace(/\d+$/, ''), so = +ma.slice(nui.length), truoc = (k) => k.startsWith(nui) && +k.slice(nui.length) < so, cu = cacChang().filter((c) => !c.id.startsWith(nui) && c.de === undefined);
  const [, ten = '', lop = 6, unit = '', am = '', cacY = ''] = new RegExp(`^\\| ${ma} (.+?) \\| Lớp (\\d) Unit (\\d+), (.+?) \\| (.+?) \\|$`, 'm').exec(readFileSync(join(KHO, '../../LO-TRINH.md'), 'utf8')) || [];
  const dong = (ten, ds) => `// ${ten}: ${ds.join(', ')}\n`, the = ([c, am, n, h]) => `    T(${[c, am, n, '', ...(h ? [h] : [])].map(chu).join(', ')}),`;
  const nhip = (ds) => ['lời chào: mo true, noi có tên chặng và phần này học gì (chao)', ...ds].map((d, i) => `  // ${i}. ${d}\n`).join(''), trong = { chon: "C('', ['|', '|', '|'], '', '')", 'go-chu': "G(' ___ .', '', '', {}, '', '')", 'ghep-cau': "M('||', { thua: ['|'] }, '', '')", 'tim-loi': "L('[] [] [].', 0, '', [null, '', ''], '', '')", 'dien-khung': "D(', , , , ', ' ___ ___ ___ ', ', , ', '', '')" };
  const c = (id, dang, muc, viec) => `  // ${id}: ${viec}\n  cau('${id}', '${dang}', ${muc}, '',\n    ${Array(3).fill(trong[dang]).join(',\n    ')}),\n`;
  const nguPhap = (k) => `y('${k}', '', [\n${nhip(['chuyện mở bài, một cảnh đời thường', 'hai câu đặt cạnh nhau, đổi đúng một chỗ: nghe, cho 4 (nghi)', 'đoán thử vì sao: doan, chon hai ý, dap hai lời (nghi)', 'thêm ví dụ, hai cột đối nhau', 'gọi tên luật bằng một mẹo có tên', 'trường hợp còn lại của luật', 'làm mẫu một câu, nghĩ thành lời', 'nghe rồi nói theo: nghe, noi_theo 4', 'em thử: chon ba ý, dung, khen, khen_lai, sua', 'lỗi hay gặp thứ nhất, ~~sai~~ **đúng**', 'lỗi thứ hai, hoặc chỗ ngoại lệ', 'chốt bằng một câu tự hỏi (mung)'])}],\n'',\n[\n${c('b1', 'chon', 1, 'nghe rồi chọn, mỗi bản có { nghe }')}${c('b2', 'chon', 1, 'nhận ra đúng sai')}${c('b3', 'go-chu', 2, 'viết đúng dạng')}${c('b4', 'tim-loi', 2, 'chạm chỗ sai')}${c('b5', 'ghep-cau', 2, 'xếp thành câu, thừa một mảnh')}${c('b6', 'chon', 2, 'cần nghĩ')}${c('b7', 'go-chu', 3, 'đọc hai, ba câu rồi điền; hoặc ghép với luật của chặng trước')}${c('b8', 'ghep-cau', 3, 'viết lại câu: goc, san')}]),\n`.replace(/'b(\d)'|b(\d): /g, (_, x, z) => (x ? `'${k}${x}'` : `${k}${z}: `));
  return `import { C, D, G, L, M, N, P, T, V, cau, chang, ghi, y } from '${import.meta.url}';
// Chỉ dùng các chữ dưới đây (đuôi s, es, ing, ed, er, est, ly thì được). Chữ khác: ghi nghĩa trong ngoặc ngay cạnh, và thêm phiên âm vào "khac" của tu-anh.json.
` + dong('Từ nền', Object.keys(SO.nen)) + dong('Chữ ngữ pháp đã dạy', Object.keys(SO.bai).filter((k) => truoc(k) || k === ma || cu.some((x) => x.id === k)).flatMap((k) => Object.keys(SO.bai[k]))) + dong('Từ của núi này đã học', Object.keys(tu).filter(truoc).flatMap((k) => tu[k].map((t) => t[0])))
    + dong('Từ của núi trước, dùng được nhưng phải ghi nghĩa cạnh', cu.flatMap((x) => x.y.flatMap(tuCuaY)).map((t) => t.c)) + `// Chủ đề và âm: ${am}. Các ý sau ý a: ${cacY}
// Còn trống: mô tả chặng (một câu, sau tên sách), tên từng ý, phần ghi nhớ sau các nhịp
chang('${ma}', ${chu(ten)}, ${lop}, 'Tiếng Anh ${lop}, Unit ${unit}', '',
y('a', 'Từ và âm: ', [
${nhip(['chuyện mở bài', 'ba thẻ: tu, noi_theo 4', 'hai thẻ: tu, noi_theo 3', 'hai thẻ', 'ba thẻ', 'chữ đi có đôi: học cả cụm', 'em thử với cụm ấy: chon, dung, khen, khen_lai, sua', 'thử tai: nghe hai chữ na ná nhau, cot hai hình, cho 4 (nghi)', 'miệng làm gì: nghe, noi_theo', 'xếp các từ của bài theo hai âm: nghe, noi_theo', 'ghép từ thành câu thật: nghe, noi_theo', 'chốt mười chữ (mung)'])}  // Mười thẻ, chia vào nhịp 2 đến 5. Điền câu ví dụ, in đậm đúng một chỗ là từ ấy
${tu[ma].map(the).join('\n')}
],
'',
[
${c('a1', 'chon', 2, 'âm khác: de có loa true, chỗ cần nghe viết __gạch chân__')}${c('a2', 'chon', 2, 'từ đi với từ')}${c('a3', 'dien-khung', 3, 'khung 5 từ, đoạn 30 đến 40 từ, 3 chỗ trống').replace(/,\n[^\n]*\),\n$/, '),\n')}${c('a4', 'ghep-cau', 3, 'ghép câu có từ mới')}]),
${nguPhap('b')}${nguPhap('c')});
`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv[2] === '--khung') { process.stdout.write(await khung(process.argv[3])); process.exit(0); }
  const ma = process.argv[2], ml = JSON.parse(readFileSync(join(KHO, 'muc-luc.json'), 'utf8')), f = [...ml.mach.flatMap((m) => [...m.chang, m.thi]), ...(ml.kiem_tra || [])].find((c) => c && c.id === ma);
  if (!f) { console.error(`Không có mã "${ma}" trong noi-dung/anh/muc-luc.json`); process.exit(1); }
  process.stdout.write(gonLai(JSON.parse(readFileSync(join(KHO, f.file), 'utf8')), f.file));
}
