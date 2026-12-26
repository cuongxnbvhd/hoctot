// TRANG THẬT sau khi đẩy bài: đúng bản trên máy này chưa (GitHub phát hành hỏng thì trang vẫn chạy bản cũ), rồi mở app như một iPad mới, đợi tải đủ, rồi cắt mạng mở lại, bài vẫn phải có tiếng.
//   node cong-cu/thu/web-that.mjs [mã chặng vừa thêm]
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHON, GOC, cacChang, mayTinh, phieu, W } from './dk.mjs';
const p = phieu(), U = 'https://cuongxnbvhd.github.io/hoctot/', bai = cacChang().at(CHON.length ? 0 : -1), them = ['--autoplay-policy=no-user-gesture-required'];
// sw.js trên trang có dấu của từng file; so với file trên máy, bỏ qua khác biệt xuống dòng kiểu Windows
const bam = (b) => createHash('sha256').update(b).digest('hex').slice(0, 16), sw = await (await fetch(U + 'sw.js?' + Date.now())).text(), web = [...sw.matchAll(/^ \["([^"]+)","(\w{16})"\]/gm)].map((x) => [x[1] === './' ? 'index.html' : x[1], x[2]]);
const lech = web.filter(([f, dau]) => { const t = join(GOC, f); if (!existsSync(t)) return true; const b = readFileSync(t); return bam(b) !== dau && bam(Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')) !== dau; }).map((x) => x[0]);
for (const d of cacChang([])) if (!web.some(([f]) => f.endsWith(`/${d.id}.json`))) lech.push(d.id + ' chưa có trên trang');
p.dung('trang thật đúng là bản trên máy này', web.length && !lech.length, `lệch ${lech.length} file: ${lech.slice(0, 5).join(', ')}. Xem GitHub Actions đã phát hành xong chưa (gh run list), hỏng thì chạy lại: gh workflow run phat-hanh.yml`);
let c = await mayTinh({ them, giuHoSo: true }), m = await c.may('iPad', 1024, 768, U, true);
await m.mo(); p.dung('mở được trang thật', await m.doi(`!!document.querySelector('#ten')`, 15000));
const t0 = Date.now(); p.dung('báo đã tải đủ', await m.doi(`document.querySelector('.bao-nho')?.innerText.includes('Đã tải đủ')`, 60000 + web.length * 250));      // GitHub trả chừng 8 đến 40 file mỗi giây, tuỳ lúc
 console.log(`     sau ${((Date.now() - t0) / 1000).toFixed(0)} giây`);
await m.kho({ tieng: true, tocDo: 1 }); await W(800); p.dung('không lỗi JS', !m.loi.length, m.loi.join()); await c.dong();
c = await mayTinh({ them: [...them, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--disk-cache-size=1'], hoSo: c.hoSo }); m = await c.may('iPad', 1024, 768, U, true); await m.mo();
p.dung('cắt mạng, mở lại vẫn được', (await m.chu()).includes('Minh')); p.dung('mạng đã cắt thật', await m.js(`try{await fetch('https://github.com/?'+Date.now(),{mode:'no-cors'});return false}catch(e){return true}`));
await m.js(`const q=HTMLAudioElement.prototype,cu=q.play;q.play=function(){window.loa=this;return cu.call(this)};location.hash='#/hoc/y/${bai.id}/${bai.y[0].id}'`); p.dung(`không mạng, bài ${bai.id} vẫn giảng có tiếng`, await m.doi(`window.loa&&loa.src.startsWith('blob:')&&loa.currentTime>1`));
await c.dong(); p.xong('Trang thật'); process.exit();
