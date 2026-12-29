// RÚT THỬ MỘT ĐỀ THI ra chữ, đúng cách app rút, để tự làm như em học sinh: mỗi lần chạy một đề khác.
//   node cong-cu/thu/ra-de.mjs thi-nv [lần]      lần 0, 1, 2 thì mỗi câu ra bản gốc, bản thay thứ nhất, thứ hai
import { CHON, cacChang } from './dk.mjs';

// Mã của app cần trình duyệt; ở đây chỉ mượn phần rút câu nên cho một trình duyệt rỗng
const rong = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : rong), apply: () => rong, construct: () => rong, set: () => true });
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} }, configurable: true });
Object.assign(globalThis, { window: globalThis, document: rong, addEventListener() {}, matchMedia: () => rong, location: { hash: '', href: '' }, Audio: rong, AudioContext: rong });
const { cauCua, deDenKho, layTheoKhung } = await import('../../app/man-hinh/luot-hoc.js'), { layMotBai } = await import('../../app/man-hinh/bai-thi.js'), { taoCau, tron } = await import('../../app/tao-cau.js');

const [ma, lan = 0] = CHON, tat = cacChang([], true), thi = tat.find((c) => c.id === ma && c.de), ds = [], baiDoc = [];
if (!thi) { console.log(`Không có bài thi "${ma}"`); process.exit(1); }
for (const h of thi.de) {
  const nguon = h.tu.flatMap((t) => { const [id, y0] = t.split('/'), c = tat.find((x) => x.id === id); return c.y.filter((y) => !y0 || y.id === y0).flatMap((y) => cauCua(c, y)); });
  const y1 = h.mot && tron([...new Set(nguon.map((x) => x.y))])[0], cua = nguon.filter((x) => (h.mot ? x.y === y1 : !x.cau.doc));      // hàng "mot": mọi câu hỏi về cùng một bài đọc
  if (h.mot) console.log(`BÀI ĐỌC: ${y1.bai.ten}\n${y1.bai.doan.map((d, i) => `  (${i + 1}) ${d}`).join('\n')}`);
  const lay = h.mot ? layMotBai(cua, h.cau) : layTheoKhung(tron(cua), h.cau), kem = (x) => h.mot && x.cau.doc;
  ds.push(...lay.filter((x) => !kem(x))); baiDoc.push(...deDenKho(tron(lay.filter(kem))));
}
const bo = ['id', 'dang', 'muc', 'de', 'goi_y', 'giai', 'khac'];
[...deDenKho(tron(ds)), ...baiDoc].forEach((x, i) => {
  const c = taoCau(x.cau, +lan, x.ma); console.log(`\n${i + 1}. [${x.ma}, ${c.dang}, mức ${c.muc}] ${(c.de || '').replace(/\n/g, ' / ')}`);
  Object.entries(c).forEach(([k, v]) => { if (!bo.includes(k)) console.log(`     ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); });
});
process.exit(0);
