// RÚT THỬ MỘT ĐỀ THI ra chữ, đúng cách app rút, để tự làm như em học sinh: mỗi lần chạy một đề khác.
//   node cong-cu/thu/ra-de.mjs thi-nv [lần] [--giau]      lần 0, 1, 2 thì mỗi câu ra bản gốc, bản thay thứ nhất, thứ hai
// Lần ghi là that: như em thi lần đầu trên app, câu riêng của bài thi ra bản gốc, câu của các chặng em đã gặp một lần nên ra bản thay thứ nhất. Dò câu này lộ câu kia thì dùng cách này
// Mã bài kiểm tra học kì (kt-hk1) thì ra trọn đề: ba phần máy chấm rồi tới các bài tự luận
// Bài kiểm tra môn Văn (kt-van-hk1) thì lần 0, 1, 2 là ba bộ đề, 3, 4, 5 là ba bộ ấy với câu thay; có cả bài đọc, câu viết, bài mẫu đủ điểm, bài chưa đủ điểm
// Bài kiểm tra môn Tiếng Anh (kt-anh-hk1) cũng lần 0, 1, 2 là ba bộ đề, 3, 4, 5 là ba bộ ấy với câu thay. Lời bài nghe nhiều câu in riêng ở mục LỜI NGHE, sau các câu hỏi: đoán thử trước khi đọc, đoán được là câu hỏng
// --giau: in đề không có đáp án trước, đáp án của đúng đề ấy để cuối, sau dòng ĐÁP ÁN
import { CHON, cacChang, docJSON, inBai } from './dk.mjs';

// Mã của app cần trình duyệt; ở đây chỉ mượn phần rút câu nên cho một trình duyệt rỗng
const rong = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : rong), apply: () => rong, construct: () => rong, set: () => true });
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} }, configurable: true });
Object.assign(globalThis, { window: globalThis, document: rong, addEventListener() {}, matchMedia: () => rong, location: { hash: '', href: '' }, Audio: rong, AudioContext: rong });
const { cauCua, deDenKho, layBaiNghe, layTheoKhung } = await import('../../app/man-hinh/luot-hoc.js'), { layMotBai } = await import('../../app/man-hinh/bai-thi.js'), { taoCau, tron } = await import('../../app/tao-cau.js'), { gopTuLuan, phanVo, raDe, yCuaBo } = await import('../../app/de-kiem-tra.js');

const [ma, lan = 0] = CHON, tat = cacChang([], true), thi = tat.find((c) => c.id === ma && (c.de || c.phan)), ds = [], baiDoc = [], baiNghe = [];
if (!thi) { console.log(`Không có bài thi "${ma}"`); process.exit(1); }
for (const h of thi.de || []) {
  const nguon = h.tu.flatMap((t) => { const [id, y0] = t.split('/'), c = tat.find((x) => x.id === id); return c.y.filter((y) => !y0 || y.id === y0).flatMap((y) => cauCua(c, y)); });
  if (h.nghe) { baiNghe.push(...layBaiNghe(nguon, h.nghe, [], tron)[0]); continue; }      // hàng "nghe": trọn một bài nghe nhiều câu, nằm đầu đề
  const y1 = h.mot && tron([...new Set(nguon.map((x) => x.y))])[0], cua = nguon.filter((x) => (h.mot ? x.y === y1 : !x.cau.doc));      // hàng "mot": mọi câu hỏi về cùng một bài đọc
  if (h.mot) console.log(`BÀI ĐỌC: ${y1.bai.ten}\n${inBai(y1.bai).map((d) => '  ' + d).join('\n')}`);
  const lay = h.mot ? layMotBai(cua, h.cau) : layTheoKhung(tron(cua), h.cau), kem = (x) => h.mot && x.cau.doc;
  ds.push(...lay.filter((x) => !kem(x))); baiDoc.push(...deDenKho(tron(lay.filter(kem))));
}
const bo_qua = ['id', 'dang', 'muc', 'de', 'goi_y', 'giai', 'khac', 'nhom', 'so', 'cho'], loiNghe = [], giau = process.argv.includes('--giau'), dapAn = [];
// Phần của câu mà học sinh nhìn thấy, các lựa chọn đã xáo
const hien = (c) => [...(c.dang === 'chon' ? (/^(True|False)$/.test(c.dung) ? ['True', 'False'] : tron([c.dung, ...c.nhieu.map((x) => x.c ?? x)])).map((x, i) => `${'ABCD'[i]}. ${x}`) : []), ...(c.cac_y || []).map((y, i) => `ý ${'abcd'[i]}: ${y.c}`), ...(c.buoc ? tron(c.buoc).map((x) => `bước: ${x}`) : []), ...(c.cap ? [`cột trái: ${c.cap.map((x) => x[0]).join('  |  ')}`, `cột phải: ${tron(c.cap.map((x) => x[1])).join('  |  ')}`] : []), ...(c.manh ? [`mảnh: ${tron([...c.manh, ...(c.thua || []).map((x) => x.c)]).join('  |  ')}`] : []), ...(c.dang === 'xep-chu' ? [`chữ cái: ${tron([...c.tu]).join(' ')}`, `nghĩa: ${c.nghia}`] : []), ...['trong_cau', 'dong', 'hinh', ...(c.nhom ? [] : ['nghe']), 'cau_goc', 'cau_go', 'goc', 'khung', 'doan', 'kieu', 'nhan', 'truoc', 'don_vi'].filter((k) => c[k] != null).map((k) => `${k}: ${typeof c[k] === 'string' ? c[k] : JSON.stringify(c[k])}`)];
// Bài kiểm tra học kì lấy câu của mọi núi khai trong muc-luc.json
function deKiemTra() {
  if (thi.bo_de) return raDe(thi, [], () => Math.floor(+lan / thi.bo_de.length), [], bo);
  const ml = docJSON(`${thi.mon.thu_muc}/muc-luc.json`), nui = ml.kiem_tra.find((k) => k.id === ma).nui, co = new Set([ma, ...ml.mach.filter((m) => nui.includes(m.id)).flatMap((m) => [...m.chang, m.thi].map((c) => c && c.id))]);
  return raDe(thi, tat.filter((c) => co.has(c.id)).flatMap((c) => c.y.flatMap((y) => y.cau.map((cau) => ({ ma: `${c.id}/${cau.id}`, cau, y, chang: c })))), () => +lan);
}
const bo = thi.bo_de && +lan % thi.bo_de.length;
if (thi.bo_de) console.log(`BỘ ĐỀ ${bo + 1}`);
if (thi.bo_de && thi.bo_de[bo].y) { const b = yCuaBo(thi, bo).bai; console.log(`BÀI ĐỌC: ${b.ten}\n${inBai(b).map((d) => '  ' + d).join('\n')}\n  ${[b.tg, b.nguon].filter(Boolean).join(', ')}\n  Chú thích: ${(b.chu || []).map((x) => x.join(': ')).join('; ')}`); }
let phan = -1, truoc = null;
(thi.phan ? deKiemTra() : [...baiNghe, ...deDenKho(tron(ds)), ...baiDoc].map((x) => ({ ...x, cau: taoCau(x.cau, lan !== 'that' ? +lan : x.ma.startsWith(ma + '/') ? 0 : 1, x.ma) }))).forEach((x, i) => {
  if (thi.phan && x.phan !== phan) { phan = x.phan; console.log(`\n===== PHẦN ${phan + 1}. ${thi.phan[phan].ten.toUpperCase()} =====`); }
  // Môn Tiếng Anh: bài đọc, bài nghe nào đi với câu nấy, in một lần trước câu đầu
  if (x.cau.nhom && (!truoc || truoc.y !== x.y || truoc.cau.nhom !== x.cau.nhom)) { console.log(`\nBÀI NGHE ${loiNghe.length + 1}: ${x.y.nhom[x.cau.nhom].de}`); loiNghe.push(x.cau.nghe); }
  if (thi.bo_de && thi.bo_de[bo].phan && x.y.bai && (!truoc || truoc.y !== x.y)) console.log(`\nBÀI ĐỌC: ${x.y.bai.ten}\n${inBai(x.y.bai).map((d) => '  ' + d).join('\n')}${x.y.bai.chu ? `\n  Chú thích: ${x.y.bai.chu.map((t) => t.join(': ')).join('; ')}` : ''}`);
  truoc = x;
  const c = x.cau, dau = `\n${i + 1}. [${x.ma}, ${c.dang}, mức ${c.muc}]`, het = Object.entries(c).filter(([k]) => !bo_qua.includes(k)).map(([k, v]) => `     ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
  console.log(`${dau} ${(c.de || '').replace(/\n/g, ' / ')}`); (giau ? hien(c).map((d) => '     ' + d) : het).forEach((d) => console.log(d)); dapAn.push(dau, ...het);
});
if (loiNghe.length) console.log('\n===== LỜI NGHE =====' + loiNghe.map((s, i) => `\nBài nghe ${i + 1}\n  ${s.replace(/\n/g, '\n  ')}`).join(''));
if (thi.bo_de && phanVo(thi)) gopTuLuan(thi, [bo]).bai.forEach((b) => {
  const d = b.de; console.log(`\n===== ${b.ten} (${b.diem} điểm) =====\n${d.doc}\n(${d.dan.join('; ')})${d.nghia ? `\nLời dịch đề: ${d.nghia}` : ''}`);
  const dap = [`\n${b.ten}. Bài mẫu đủ điểm`, ...d.mau.map((m) => '  ' + m), ...(d.dich ? ['  Bản dịch:', ...d.dich.map((m) => '  ' + m)] : []), ...(d.yeu ? [`${b.ten}. Bài chỉ được ${d.yeu.diem} điểm`, ...d.yeu.bai.map((m) => '  ' + m), ...d.yeu.vi.map((m) => '  vì: ' + m)] : []), `${b.ten}. Thang điểm`, ...b.muc.map((m, i) => `  [${m.ten}, ${m.diem} điểm]\n    Đạt: ${m.dat}${m.nua ? '\n    Một nửa: ' + m.nua : ''}\n    Chưa: ${m.chua}${d.cham[i] ? '\n    Riêng đề này: ' + d.cham[i] : ''}`)];
  if (giau) dapAn.push(...dap); else console.log(dap.join('\n'));
});
else if (thi.phan && phanVo(thi)) phanVo(thi).bai.forEach((b) => { const d = b.de[+lan % b.de.length]; console.log(`\n===== TỰ LUẬN, ${b.ten} (${b.diem} điểm) =====\n${d.doc}`); const dap = [`\n${b.ten}. Bài giải mẫu`, ...d.mau.map((m, i) => `  [${b.muc[i].ten}, ${b.muc[i].diem} điểm]\n  ${m.replace(/\n/g, '\n  ')}`)]; if (giau) dapAn.push(...dap); else console.log(dap.join('\n')); });
if (giau) console.log('\n===== ĐÁP ÁN =====' + dapAn.join('\n'));
process.exit(0);
