// Vẽ biểu tượng app (sao la trước đỉnh núi) ra file PNG. Cần có Google Chrome trên máy tính.
// Chạy lại khi muốn đổi hình: "node cong-cu/tao-bieu-tuong.js", rồi đóng gói lại.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
if (!chrome) { console.log('Chưa thấy Google Chrome trên máy này.'); process.exit(1); }
// nhan-vat.js dùng thẻ của trình duyệt ở vài dòng cuối, ở đây chỉ cần hàm trả về chuỗi SVG
const saoLaSVG = new Function(readFileSync(join(goc, 'app', 'nhan-vat.js'), 'utf8').replace(/^import .*$/m, '').replace(/^export const saoLa = .*$/m, '').replace('export function', 'function') + ';return saoLaSVG')();
const tam = mkdtempSync(join(tmpdir(), 'bieu-tuong-'));
const V = '#1A2150';
for (const N of [180, 192, 512]) {
  const f = join(tam, `${N}.html`);
  writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><style>html,body{margin:0;width:${N}px;height:${N}px;overflow:hidden}.n{position:relative;width:512px;height:512px;transform-origin:0 0;transform:scale(${N / 512});overflow:hidden}.n>svg{position:absolute}</style><div class="n"><svg width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1E8BFF"/><circle cx="256" cy="250" r="214" fill="#6DB9FF"/><g stroke="${V}" stroke-width="9" stroke-linejoin="round"><path d="M-40 540L96 262l52 64 40-46 120 260zM232 540L396 226l166 314z" fill="#5E7FD9"/><path d="M350 314l46-88 50 94-30-10-22 28-20-30z" fill="#fff"/></g><path d="M0 452Q140 396 280 446T512 428V512H0Z" fill="#4DBB4B"/></svg><div style="position:absolute;left:52px;top:30px;width:408px">${saoLaSVG('chao')}</div></div>`);
  spawnSync(chrome, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${join(tam, 'ho-so')}`, `--window-size=${N},${N}`, `--screenshot=${join(goc, 'hinh', `bieu-tuong-${N}.png`)}`, pathToFileURL(f).href], { timeout: 30000 });
  console.log(`hinh/bieu-tuong-${N}.png`);
}
try { rmSync(tam, { recursive: true, force: true }); } catch (e) { /* Chrome chưa kịp nhả file tạm, Windows sẽ tự dọn */ }
