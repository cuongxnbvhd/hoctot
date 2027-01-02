// TRANG NGHE THỬ: gom các từ, các câu mà máy nghe không chắc thành một trang bấm là nghe, tiếng nhúng sẵn, để chủ dự án nghe rồi báo lại.
//   node cong-cu/trang-nghe.mjs "../Sách Tiếng Anh 6-9/Nghe thử núi 2.html" "Người và vật" <file ghi kết quả tao-giong.py> [thêm file...] [--bai=td2,td3] [--loi="khúc chữ|khúc chữ"]
// --bai: gom thêm mọi bài nghe dài (từ 80 chữ) của các chặng, bài kiểm tra ấy, để nghe xem giọng có tự nhiên không. --loi: thêm mấy lời cô có khúc chữ ấy.
// Trang ghi ra ngoài dự án, đừng đưa vào kho.
import { readFileSync, writeFileSync } from 'node:fs';
import { cacChang } from './phien-am.mjs';
import { tuCuaY } from '../app/luyen-tu.js';

const thamSo = process.argv.slice(2), lay = (k, ngan) => (thamSo.find((x) => x.startsWith(k)) || '').slice(k.length).split(ngan).filter(Boolean), bai = lay('--bai=', ','), [ra, ten, ...log] = thamSo.filter((x) => !/^--(bai|loi)=/.test(x));
const { mau: so, loi: soLoi } = JSON.parse(readFileSync('noi-dung/am-thanh/anh.json', 'utf8')), tu = new Set(), cau = new Set(), dai = new Set();
for (const d of log.flatMap((f) => readFileSync(f, 'utf8').split('\n'))) {
  let m = /CẦN NGHE LẠI từ: (.+?) \(máy nghe ra/.exec(d); if (m && so[m[1]]) tu.add(m[1]);
  m = /câu máy nghe nhầm: (['"])(.*)\1 thành/.exec(d); if (m) { const c = m[2].replace(/\\n/g, '\n').replace(/\\'/g, "'"); if (so[c]) cau.add(c); }
}
const gomDai = (o) => { if (!o || typeof o !== 'object') return; if (typeof o.nghe === 'string' && so[o.nghe] && o.nghe.split(/\s+/).length >= 80) dai.add(o.nghe); Object.values(o).forEach(gomDai); };
cacChang().filter((c) => bai.includes(c.id)).forEach(gomDai);
const the = Object.fromEntries(cacChang().flatMap((c) => c.y.flatMap(tuCuaY)).map((t) => [t.c, t]));
const loi = new Set(lay('--loi=', '|').map((k) => Object.keys(soLoi).find((c) => c.includes(k)) || (console.log('không có lời cô: ' + k), '')).filter(Boolean));
const nut = (c) => `<button onclick="new Audio(this.dataset.a).play();this.className='da'" data-a="data:audio/mpeg;base64,${readFileSync('noi-dung/am-thanh/' + (so[c] || soLoi[c].f)).toString('base64')}"><b>${(so[c] ? c : c.replace(/[[\]]/g, '')).replace(/\n/g, '<br>')}</b>${the[c] ? `<i>${the[c].am}</i><span>${the[c].n}</span>` : ''}</button>`;
const muc = (tieuDe, ds, lop) => (ds.size ? `<h2>${tieuDe} (${ds.size})</h2><div class="l ${lop}">${[...ds].map(nut).join('')}</div>` : '');
writeFileSync(ra, `<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nghe thử: ${ten}</title><style>body{font:18px/1.45 system-ui,"Segoe UI",sans-serif;max-width:900px;margin:0 auto;padding:24px 16px 60px;color:#1c2550;background:#f3f7fd}h1{font-size:1.5em;margin:0 0 6px}h2{font-size:1.1em;margin:28px 0 10px}p{margin:0 0 8px}.l{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.l.c{grid-template-columns:1fr}button{font:inherit;color:inherit;text-align:left;padding:12px 14px;border:1.5px solid #b9c7e2;border-radius:14px;background:#fff;display:grid;gap:2px;cursor:pointer}button b{font-size:1.1em}button i{font-style:normal;color:#66719a;font-size:.85em}button span{font-size:.85em}.da{background:#dcf5e4;border-color:#7fcb9a}</style><h1>Nghe thử: ${ten}</h1><p>Chạm vào từng ô để nghe. Ô nghe rồi thì chuyển xanh. Từ nào anh thấy chưa rõ hoặc sai, anh nhắn em tên từ ấy.</p>${muc('Từ máy nghe chưa chắc', tu, '')}${muc('Câu máy nghe chưa chắc', cau, 'c')}${muc('Bài nghe dài, đọc chậm', dai, 'c')}${muc('Lời cô giảng', loi, 'c')}</html>`);
console.log(`${tu.size} từ: ${[...tu].join(', ')} | ${cau.size} câu: ${[...cau].join(' / ')} | ${dai.size} bài nghe dài | ${loi.size} lời cô`);
