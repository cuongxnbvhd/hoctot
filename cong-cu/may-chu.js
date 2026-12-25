// CHẠY THỬ TRÊN MÁY TÍNH: "node cong-cu/may-chu.js" rồi mở http://localhost:8123
// Thêm --mang để iPad cùng Wi-Fi mở được (chỉ để xem thử, chưa chạy offline).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const mang = process.argv.includes('--mang');
const cong = Number(process.env.PORT) || 8123;
const LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const CHO_XEM = /^(index\.html|manifest\.webmanifest|sw\.js|(app|noi-dung|hinh)[\\/].+)$/;

createServer(async (q, r) => {
  try {
    const d = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html';
    if (!CHO_XEM.test(d) || d.split(sep).includes('..')) throw new Error('khong co');
    const b = await readFile(join(goc, d));
    r.writeHead(200, { 'Content-Type': (LOAI[extname(d)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
    r.end(b);
  } catch (e) { r.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); r.end('Không có trang này'); }
}).listen(cong, mang ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`Trên máy này: http://localhost:${cong}`);
  if (mang) Object.values(networkInterfaces()).flat().filter((n) => n.family === 'IPv4' && !n.internal).forEach((n) => console.log(`Trên iPad cùng Wi-Fi: http://${n.address}:${cong}`));
});
