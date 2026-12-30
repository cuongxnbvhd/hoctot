// THỬ MÁY SOÁT: ở một bản nháp, cố ý làm sai đáp án của từng câu, từng bản thay, rồi xem kiem-tra.js bắt được bao nhiêu. Dùng sau khi gộp nhiều núi hay sửa mã soát.
//   node cong-cu/nhieu-nui/lam-sai.mjs bp1 bp2 thi-bp      (môn Toán)
// "bắt được": máy báo lỗi. "vốn báo soát tay": máy không bắt được nhưng có nhắc người tự làm lại. "IM LẶNG" là đáng lo: mở câu ấy ra tự giải lại, rồi xem vì sao máy không kêu.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GOC } from '../thu/dk.mjs';
const chi = process.argv.slice(2), N = mkdtempSync(join(tmpdir(), 'hoc-tot-lam-sai-')), T = join(N, 'noi-dung', 'toan'), docJ = (p) => JSON.parse(readFileSync(p, 'utf8')), ds = [];
for (const t of ['app', 'cong-cu', 'noi-dung']) cpSync(join(GOC, t), join(N, t), { recursive: true, filter: (f) => !f.endsWith('.mp3') });
const K = join(N, 'cong-cu', 'kiem-tra.js'), ma0 = readFileSync(K, 'utf8'), ma1 = ma0.replace('loi.slice(0, 60)', "loi.filter((l) => !l.includes('thiếu file tiếng'))"); if (ma0 === ma1) throw new Error('kiem-tra.js đã đổi chỗ in lỗi, sửa lại dòng này'); writeFileSync(K, ma1);
const lamSai = (o, d) => {
  if (d === 'chon' && o.nhieu) { const n = o.nhieu[0], dung = o.dung; if (typeof n === 'string') { o.dung = n; o.nhieu[0] = dung; } else { o.dung = n.c; n.c = dung; } }
  else if (d === 'dien' && /;/.test(o.dap)) { const [a, b] = o.dap.split(';'); o.dap = `${a};${('' + (+b.replace(',', '.') + 1)).replace('.', ',')}`; }
  else if (d === 'dien' && o.dap !== undefined) o.dap = /^-?\d+$/.test(o.dap) ? '' + (+o.dap + 1) : `${o.dap} + 1`;
  else if (d === 'dung-sai' && o.cac_y) o.cac_y[1].dung = !o.cac_y[1].dung;
  else if (d === 'tim-loi' && o.dong) o.sai = o.sai === 1 ? 2 : 1;
  else if (d === 'ghep' && o.cap) [o.cap[0][1], o.cap[1][1]] = [o.cap[1][1], o.cap[0][1]];
  else return false; return true;
};
const ml = docJ(join(T, 'muc-luc.json'));
for (const x of [...ml.mach.flatMap((m) => [...m.chang, ...(m.thi ? [m.thi] : [])]), ...(ml.kiem_tra || [])]) {
  if (!chi.includes(x.id)) continue;
  const p = join(T, x.file), f = docJ(p);
  for (const y of f.y) for (const c of y.cau) [c, ...(c.khac || [])].forEach((o, i) => { if (lamSai(o, c.dang)) ds.push([x.id, `${x.id}/${y.id}/${c.id}${i ? ` bản ${i + 1}` : ''}`, c.dang]); });
  writeFileSync(p, JSON.stringify(f));
}
if (!ds.length) { console.log('Ghi mã chặng hoặc mã bài thi môn Toán.'); process.exit(1); }
const ra = spawnSync(process.execPath, [K, ...chi], { encoding: 'utf8', maxBuffer: 1e9 }).stdout.split('\n'), loi = ra.filter((d) => /^\s*- /.test(d)), xem = ra.filter((d) => /^\s*\. /.test(d)), kq = {}, im = [];
for (const [ch, noi, d] of ds) {
  const co = (x) => x.includes(noi + ':') || (x.includes(noi + ' ') && !x.includes(noi + ' bản')), k = kq[ch] ||= { 'đã làm sai': 0, 'bắt được': 0, 'vốn báo soát tay': 0, 'IM LẶNG': 0 };
  k['đã làm sai']++; k[loi.some(co) ? 'bắt được' : xem.some(co) ? 'vốn báo soát tay' : (im.push(`${noi} (${d})`), 'IM LẶNG')]++;
}
rmSync(N, { recursive: true, force: true });
console.table(kq); console.log(im.length ? 'Máy im lặng ở: ' + im.join(', ') : 'Không chỗ nào máy im lặng.');
