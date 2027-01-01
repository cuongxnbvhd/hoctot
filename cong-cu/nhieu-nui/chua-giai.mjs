// Câu nào của bản đang có chưa người rà nào giải: đổi đề, đổi đáp án sau vòng rà cuối mà quên giao giải lại.
//   node cong-cu/nhieu-nui/chua-giai.mjs <thư mục đề của bản đang có> <thư mục đề đã giao người rà...>
// Đề là file ban-doc.mjs in ra với --giau. Hai bản của một câu coi là một khi cùng ngần ấy chữ, không kể thứ tự đáp án.
import { readdirSync, readFileSync } from 'node:fs'; import { join } from 'node:path';
const [nay, ...cu] = process.argv.slice(2); if (!cu.length) throw new Error('cần thư mục đề đang có và ít nhất một thư mục đề đã giao');
const file = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? file(join(d, e.name)) : /\.txt$/.test(e.name) ? [join(d, e.name)] : []));
const cacCau = (f) => readFileSync(f, 'utf8').replace(/\r/g, '').split(/\n(?=\[|#|\()/).flatMap((khoi) => {
  const [dau, ...than] = khoi.split('\n'), m = dau.match(/^\[(\S+?) bản (\d)\]/);
  return m ? [[`${m[1]} bản ${m[2]}`, than.join(' ').split(/[\s|,"[\]{}:]+/).filter((x) => x && !/^[A-F]\.$/.test(x)).sort().join(' ')]] : [];
});
const daGiai = new Set(cu.flatMap(file).flatMap(cacCau).map((c) => c.join('\n'))), cau = new Map(file(nay).flatMap(cacCau));
const chua = [...cau].filter((c) => !daGiai.has(c.join('\n'))).map(([ma]) => ma);
console.log(`${cau.size} bản câu, ${chua.length} bản chưa ai giải`); for (const ma of chua) console.log(ma);
