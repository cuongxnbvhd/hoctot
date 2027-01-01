// XUẤT BÀI RA CHỮ để rà bằng mắt hay giao người khác rà: mỗi chặng một file, đủ lời giảng, bảng, câu hỏi, mọi bản thay, gợi ý, lời giải.
//   node cong-cu/thu/ban-doc.mjs nv1 nv2 thi-nv      in ra chỗ để file
//   thêm --giau: mỗi chặng thêm một file <mã>-de.txt chỉ có câu hỏi, đáp án đã xáo, để người rà tự giải trước (môn Tiếng Anh)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHON, TAM, cacChang, inBai } from './dk.mjs';

const chu = (x) => (x == null ? '' : typeof x === 'string' ? x.replace(/\n/g, ' ⏎ ') : JSON.stringify(x)), cho = join(TAM, 'ra-soat');
const ban = ({ nhom, so, goi_y, giai, dung, nhieu, dap, vi, khac, id, dang, muc, ...con }) => [
  ...Object.entries(con).map(([k, v]) => `${k}: ${chu(v)}`), ...(dung != null ? [`ĐÚNG: ${chu(dung)}`] : []), ...(nhieu || []).map((n) => `  sai: ${chu(n.c ?? n)}${n.vi ? '  → ' + n.vi : ''}`),
  ...(dap != null ? [`ĐÁP ÁN: ${[].concat(dap).join(' | ')}`] : []), ...(vi ? [`vì sao sai: ${JSON.stringify(vi)}`] : []), `gợi ý: ${(goi_y || []).join(' ⏎ ')}`, `giải: ${(giai || []).join(' ⏎ ')}`].join('\n   ');
// Đề giấu đáp án: thứ tự xáo cố định, lần nào in cũng như nhau
let hat = 7; const xao = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor((hat = (hat * 48271) % 2147483647) / 2147483647 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const giau = ({ de, nhom, so, nghe, cau_goc, goc, san, manh, thua, dung, nhieu, dap, sai, sua, loi, vi, goi_y, giai, khac, id, dang, muc, cuoi, cach, buoc, khung, cap, cung, ...con }) => [
  ...(nghe && !nhom ? ['NGHE: ' + chu(nghe)] : []), ...(cau_goc ? ['VIẾT LẠI CÂU: ' + cau_goc] : []), ...(goc ? ['CÂU GỐC: ' + goc] : []), ...(san ? ['MỞ ĐẦU SẴN: ' + san] : []),
  ...(nhieu ? xao([dung, ...nhieu.map((n) => n.c ?? n)]).map((x, k) => `${'ABCD'[k]}. ${chu(x)}`) : []), ...(manh ? ['MẢNH: ' + xao([...manh, ...(thua || []).map((t) => t.c)]).join(' | ')] : []),
  ...(buoc ? ['CÁC CÂU: ' + xao(buoc).join(' | ')] : []), ...(khung ? ['KHUNG: ' + xao(khung).join(', ')] : []), ...(cap ? [`NỐI: ${xao(cap.map((x) => x[0])).join(' | ')}  VỚI  ${xao(cap.map((x) => x[1])).join(' | ')}`] : []),
  ...Object.entries(con).filter(([k]) => k !== 'doc').map(([k, v]) => `${k}: ${chu(v)}`)];
mkdirSync(cho, { recursive: true });
for (const c of cacChang(CHON, true)) {
  const ra = [`# ${c.id} ${c.ten}`, ...(c.de ? ['khung đề: ' + JSON.stringify(c.de)] : [])];
  const de = [`# ${c.id} ${c.ten}`];
  for (const y of c.y) {
    // Bài nghe nhiều câu: lời nghe để sau các câu hỏi, đoán thử trước rồi mới đọc
    const loiNghe = Object.keys(y.nhom || {}).flatMap((g) => { const q = y.cau.find((c) => c.nhom === g); return [`\nLỜI BÀI NGHE ${g} (${y.nhom[g].de})`, ...[...new Set([q, ...(q.khac || [])].map((b) => b.nghe).filter(Boolean))].map((s) => '   ' + s.replace(/\n/g, '\n   '))]; });
    de.push(`\n## ý ${y.id}: ${y.ten}`, ...(y.bai ? ['BÀI ĐỌC: ' + y.bai.ten, ...inBai(y.bai).map((d) => '   ' + chu(d))] : []), ...y.cau.flatMap((q) => [q, ...(q.khac || [])].map((b, i) => `\n[${c.id}/${y.id}/${q.id} bản ${i + 1}] ${q.dang}, mức ${q.muc}\n   ${[...(q.nhom ? ['BÀI NGHE ' + q.nhom] : []), chu(b.de ?? q.de), ...giau({ ...b, nhom: q.nhom })].join('\n   ')}`)), ...loiNghe);
    ra.push(`\n## ý ${y.id}: ${y.ten}`);
    (y.giang || []).forEach(({ noi, ...n }, i) => { ra.push(`[nhịp ${i + 1}] LỜI: ${noi}`); Object.entries(n).forEach(([k, v]) => { if (!['xoa', 'dang', 'noi_theo', 'cho'].includes(k)) ra.push(`   ${k}: ${chu(v)}`); }); });
    if (y.bai) ra.push(`\nBÀI ĐỌC: ${y.bai.ten}`, ...inBai(y.bai).map((d) => '   ' + chu(d)), `   chữ khó: ${chu((y.bai.chu || []).map((c) => c.join(': ')).join('; '))}`);
    ra.push('ghi nhớ: ' + y.ghi_nho.join(' ⏎ '));
    y.cau.forEach((q) => { ra.push(`\n(${q.id}) ${q.dang} mức ${q.muc}\n   ${ban(q)}`); (q.khac || []).forEach((b, i) => ra.push(`  -- bản ${i + 2}:\n   ${ban(b)}`)); });
    if (y.viet) ra.push(`\nPHẦN VIẾT VỞ:\n${JSON.stringify(y.viet, null, 1).replace(/^\s*[\]}{[],?\n/gm, '')}`);
  }
  if (c.bo_de) ra.push(`\nKHUNG ĐỀ: ${JSON.stringify(c.phan)}\nTHANG ĐIỂM:\n${JSON.stringify(c.thang, null, 1)}`, ...c.bo_de.map((b, i) => `\nBỘ ĐỀ ${i + 1}:\n${JSON.stringify(b, null, 1).replace(/^\s*[\]}{[],?\n/gm, '')}`));
  writeFileSync(join(cho, c.id + '.txt'), ra.join('\n')); console.log(join(cho, c.id + '.txt'), Math.round(ra.join('\n').length / 1024) + ' KB');
  if (process.argv.includes('--giau')) writeFileSync(join(cho, c.id + '-de.txt'), de.join('\n'));
}
