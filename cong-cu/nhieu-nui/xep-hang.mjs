// XẾP HÀNG DÙNG CHUNG MÁY khi nhiều phiên làm bài cùng lúc. Gọi ở gốc worktree của mình, chạy nền:
//   node cong-cu/nhieu-nui/xep-hang.mjs chay|le|tieng -- <lệnh> <tham số...>
//     chay: chay.mjs (nặng 2 phần, cả máy có 4 phần nên nhiều nhất hai lệnh cùng lúc)
//     le:   một bộ thử lẻ hoặc chup.mjs (nặng 1 phần)
//     tieng: tao-giong.py (cả máy một lệnh)
// Đến lượt thì chạy lệnh, trả về đúng mã kết thúc của lệnh. Phiên nào tắt ngang thì chỗ của nó tự được trả lại.
// Hàng đợi và sổ giờ (nhat-ky.txt) nằm trong .git nên mọi worktree dùng chung mà không vào kho. Mỗi worktree một thư mục ảnh riêng, khỏi ghi đè ảnh nhau.
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, openSync, closeSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { freemem, tmpdir } from 'node:os';
import { basename, join } from 'node:path';
const git = (...a) => execFileSync('git', ['rev-parse', '--path-format=absolute', ...a], { encoding: 'utf8' }).trim(), H = join(git('--git-common-dir'), 'xep-hang'), NK = join(H, 'nhat-ky.txt'), W = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(H, { recursive: true });
const loai = process.argv[2], i = process.argv.indexOf('--'), lenh = process.argv.slice(i + 1), PHAN = { chay: 2, le: 1, tieng: 1 };
if (!PHAN[loai] || i < 0 || !lenh.length) { console.error('Gọi: node cong-cu/nhieu-nui/xep-hang.mjs chay|le|tieng -- <lệnh> ...'); process.exit(2); }
const nhom = loai === 'tieng' ? 'tieng' : 'may', SUC = nhom === 'tieng' ? 1 : 4, ten = basename(git('--show-toplevel')), noi = /^[\w-]+$/.test(ten) ? ten : 'thu-muc-chinh';
const TAM = join(tmpdir(), 'hoc-tot-' + noi); mkdirSync(TAM, { recursive: true });
const song = (p) => { if (!p) return false; try { process.kill(p, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const ve = join(H, `${nhom}-${String(Date.now())}-${process.pid}.json`), ghi = (x) => writeFileSync(ve, JSON.stringify({ pid: process.pid, phan: PHAN[loai], loai, noi, lenh: lenh.join(' ').slice(0, 160), chay: false, ...x }));
const ds = () => readdirSync(H).filter((f) => f.startsWith(nhom + '-')).sort().flatMap((f) => { try { const d = JSON.parse(readFileSync(join(H, f), 'utf8')); if (!song(d.pid) && !song(d.con)) { rmSync(join(H, f), { force: true }); return []; } return [{ f, ...d }]; } catch (e) { return []; } });
async function khoa(viec) { const k = join(H, 'khoa'); for (;;) { try { closeSync(openSync(k, 'wx')); break; } catch (e) { try { if (Date.now() - statSync(k).mtimeMs > 10000) rmSync(k, { force: true }); } catch (x) { /* vừa được trả */ } await W(80 + Math.random() * 80); } } try { return viec(); } finally { rmSync(k, { force: true }); } }
const gio = () => new Date().toLocaleString('sv-SE'), nk = (t) => appendFileSync(NK, `${gio()} | ${noi} | ${loai} | ${t} | ${lenh.join(' ').slice(0, 200)}\n`);
ghi({}); process.on('exit', () => rmSync(ve, { force: true }));
const t0 = Date.now(); let bao = 0;
for (;;) {
  const duoc = await khoa(() => { const a = ds(), dang = a.filter((x) => x.chay).reduce((s, x) => s + x.phan, 0), dau = a.find((x) => !x.chay); const ok = dau?.pid === process.pid && dang + PHAN[loai] <= SUC && (freemem() > 1.2e9 || Date.now() - t0 > 180000 || !dang); if (ok) ghi({ chay: true }); return ok || a; });
  if (duoc === true) break;
  if (Date.now() - bao > 60000) { bao = Date.now(); console.log(`[xếp hàng] đang đợi ${Math.round((Date.now() - t0) / 1000)} giây; trước mình: ${duoc.filter((x) => x.pid !== process.pid).map((x) => `${x.noi} ${x.loai}${x.chay ? ' (đang chạy)' : ''}`).join(', ') || 'chờ máy bớt đầy bộ nhớ'}`); }
  await W(1500);
}
const t1 = Date.now(); nk(`bắt đầu, đợi ${Math.round((t1 - t0) / 1000)} giây`);
const p = spawn(lenh[0], lenh.slice(1), { stdio: 'inherit', env: { ...process.env, TEMP: TAM, TMP: TAM } }); ghi({ chay: true, con: p.pid });
p.on('error', (e) => { console.error(e.message); nk('không gọi được lệnh'); process.exit(127); });
p.on('close', (ma) => { nk(`xong, mã ${ma}, chạy ${Math.round((Date.now() - t1) / 1000)} giây`); process.exit(ma ?? 1); });
