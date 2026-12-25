// ĐÓNG GÓI để chạy không cần mạng: soát lỗi, rồi ghi danh sách file vào sw.js.
// Chạy lại mỗi khi sửa hoặc thêm bài: "node cong-cu/dong-goi.js" (hoặc bấm đúp Dong-goi.cmd)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { soat } from './kiem-tra.js';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const { loi, tom, thieuTieng } = soat();
console.log(tom);
if (loi.length) { console.log(`Chưa đóng gói vì còn ${loi.length} lỗi:`); loi.slice(0, 40).forEach((l) => console.log(' - ' + l)); process.exit(1); }
// Bài chưa có tiếng là bài còn làm dở: dừng ở đây để không lỡ đẩy tới iPad. Thử trên máy thì thêm --chua-du-tieng
if (thieuTieng.length && !process.argv.includes('--chua-du-tieng')) { console.log(`Chưa đóng gói vì chưa có tiếng giảng ở: ${thieuTieng.join(', ')}. Chạy Tao-giong.cmd rồi làm lại.`); process.exit(1); }

const quet = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? quet(join(d, f.name)) : [join(d, f.name)]));
const file = ['index.html', 'manifest.webmanifest', ...['app', 'noi-dung', 'hinh'].flatMap((d) => quet(join(goc, d)).map((f) => relative(goc, f).split(sep).join('/')))].sort();
const bam = createHash('sha256');
let nang = 0;
const muc = file.map((f) => { const b = readFileSync(join(goc, f)); nang += b.length; bam.update(f).update(b); return [f === 'index.html' ? './' : f, createHash('sha256').update(b).digest('hex').slice(0, 16)]; });
const mau = readFileSync(join(goc, 'cong-cu', 'sw-mau.js'), 'utf8');
const ban = bam.update(mau).digest('hex').slice(0, 10);
writeFileSync(join(goc, 'sw.js'), mau.replace("'__BAN__'", `'${ban}'`).replace("['__FILE__']", '[\n' + muc.map((m) => ' ' + JSON.stringify(m)).join(',\n') + '\n]'));
console.log(`Đã đóng gói ${file.length} file, ${(nang / 1024).toFixed(0)} KB, bản ${ban}.`);
