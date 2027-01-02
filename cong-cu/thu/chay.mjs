// CHẠY CÁC BỘ THỬ, mỗi lúc hai bộ cho nhẹ máy, cuối cùng in bảng tóm tắt.
//   node cong-cu/thu/chay.mjs st1 st2     thử nội dung các chặng này (giảng, câu hỏi ở ba cỡ màn; cháu bí; tiếng)
//   node cong-cu/thu/chay.mjs --app       thử phần khung: các lượt học, bài thi, bài kiểm tra học kì, cập nhật, không cần mạng, xem từ xa, bố mẹ giao làm lại, viết vở, các màn hình
//   node cong-cu/thu/chay.mjs --het       tất cả, mọi chặng (vài phút)
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { CHON, GOC, TAM, cacChang } from './dk.mjs';
const o = (a) => process.argv.includes(a), het = o('--het'), ds = cacChang(CHON, true), cau = ds.map((c) => c.id), chang = ds.filter((c) => !c.de && !c.phan).map((c) => c.id), viec = [];
const them = (ten, ...ts) => viec.push([ten, process.execPath, [join(GOC, 'cong-cu', 'thu', ten + '.mjs'), ...ts]]);
if (het || CHON.length) {
  for (const co of ['1024x768', '768x1024', '390x844']) { if (chang.length) them('bai-giang', '--co=' + co, ...chang); them('cau-hoi', '--co=' + co, ...cau); }
  them('bi', ...cau);
  // Tiếng phải nghe thật nên lâu: chia ba chặng một lượt
  for (let i = 0; i < chang.length; i += 3) them('tieng', ...chang.slice(i, i + 3));
  const py = join(process.env.GIONG_DOC || 'D:/Hoc-Tot-giong-doc', 'moi-truong', 'Scripts', 'python.exe');
  if (existsSync(py)) for (const f of ['soat-tieng', 'soat-loi-doc']) viec.push([f, py, [join(GOC, 'cong-cu', 'thu', f + '.py')]]); else console.log('Không thấy bộ giọng đọc nên bỏ qua hai bộ soát tiếng.');
}
if (het || o('--app')) for (const t of ['luot', 'thi', 'man-hinh', 'cap-nhat', 'xem-xa', 'giao-lai', 'viet', 'sach', 'nhieu-phan', 'kiem-tra-hk', 'kiem-tra-van', 'kiem-tra-anh']) them(t);
if (!het && o('--app')) them('bi', 'ps4', 'cd2', 'ca1');
if (!viec.length) { console.log('Ghi mã chặng, hoặc --app, hoặc --het.'); process.exit(1); }

const kq = [], dau = Date.now();
const chay = ([ten, lenh, ts]) => new Promise((r) => {
  let ra = ''; const p = spawn(lenh, ts, { env: { ...process.env, PYTHONUTF8: '1' } });
  p.stdout.on('data', (d) => { ra += d; }); p.stderr.on('data', (d) => { ra += d; });
  p.on('close', (ma) => { const dong = ra.trim().split(/\r?\n/), hong = dong.filter((x) => /HỎNG |^ - /.test(x)); kq.push([ma, dong.at(-1) || ten]); console.log(`${ma ? 'HỎNG' : 'ĐẠT '} ${dong.at(-1) || ten}`); if (ma) (hong.length ? hong : dong).slice(0, 15).forEach((x) => console.log('      ' + x)); else if (ten.startsWith('soat')) hong.slice(0, 15).forEach((x) => console.log('      ' + x)); r(); });
});
await Promise.all([0, 1].map(async () => { while (viec.length) await chay(viec.shift()); }));
const hong = kq.filter((k) => k[0]).length;
console.log(`\n${kq.length} bộ thử, ${hong ? hong + ' bộ hỏng' : 'đạt hết'}, ${Math.round((Date.now() - dau) / 1000)} giây. Ảnh ở ${TAM}`);
process.exit(hong ? 1 : 0);
