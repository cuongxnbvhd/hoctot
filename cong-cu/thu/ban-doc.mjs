// XUẤT BÀI RA CHỮ để rà bằng mắt hay giao người khác rà: mỗi chặng một file, đủ lời giảng, bảng, câu hỏi, mọi bản thay, gợi ý, lời giải.
//   node cong-cu/thu/ban-doc.mjs nv1 nv2 thi-nv      in ra chỗ để file
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHON, TAM, cacChang } from './dk.mjs';

const chu = (x) => (x == null ? '' : typeof x === 'string' ? x.replace(/\n/g, ' ⏎ ') : JSON.stringify(x)), cho = join(TAM, 'ra-soat');
const ban = ({ goi_y, giai, dung, nhieu, dap, vi, khac, id, dang, muc, ...con }) => [
  ...Object.entries(con).map(([k, v]) => `${k}: ${chu(v)}`), ...(dung != null ? [`ĐÚNG: ${chu(dung)}`] : []), ...(nhieu || []).map((n) => `  sai: ${chu(n.c ?? n)}${n.vi ? '  → ' + n.vi : ''}`),
  ...(dap != null ? [`ĐÁP ÁN: ${[].concat(dap).join(' | ')}`] : []), ...(vi ? [`vì sao sai: ${JSON.stringify(vi)}`] : []), `gợi ý: ${(goi_y || []).join(' ⏎ ')}`, `giải: ${(giai || []).join(' ⏎ ')}`].join('\n   ');
mkdirSync(cho, { recursive: true });
for (const c of cacChang(CHON, true)) {
  const ra = [`# ${c.id} ${c.ten}`, ...(c.de ? ['khung đề: ' + JSON.stringify(c.de)] : [])];
  for (const y of c.y) {
    ra.push(`\n## ý ${y.id}: ${y.ten}`);
    (y.giang || []).forEach(({ noi, ...n }, i) => { ra.push(`[nhịp ${i + 1}] LỜI: ${noi}`); Object.entries(n).forEach(([k, v]) => { if (!['xoa', 'dang', 'noi_theo', 'cho'].includes(k)) ra.push(`   ${k}: ${chu(v)}`); }); });
    if (y.bai) ra.push(`\nBÀI ĐỌC: ${y.bai.ten}`, ...y.bai.doan.map((d, i) => `   (đoạn ${i + 1}) ${chu(d)}`), `   chữ khó: ${chu((y.bai.chu || []).map((c) => c.join(': ')).join('; '))}`);
    ra.push('ghi nhớ: ' + y.ghi_nho.join(' ⏎ '));
    y.cau.forEach((q) => { ra.push(`\n(${q.id}) ${q.dang} mức ${q.muc}\n   ${ban(q)}`); (q.khac || []).forEach((b, i) => ra.push(`  -- bản ${i + 2}:\n   ${ban(b)}`)); });
    if (y.viet) ra.push(`\nPHẦN VIẾT VỞ:\n${JSON.stringify(y.viet, null, 1).replace(/^\s*[\]}{[],?\n/gm, '')}`);
  }
  writeFileSync(join(cho, c.id + '.txt'), ra.join('\n')); console.log(join(cho, c.id + '.txt'), Math.round(ra.join('\n').length / 1024) + ' KB');
}
