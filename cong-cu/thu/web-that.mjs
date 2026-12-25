// TRANG THẬT sau khi đẩy bài: mở app như một iPad mới, đợi tải đủ, rồi cắt mạng mở lại, bài vẫn phải có tiếng.
//   node cong-cu/thu/web-that.mjs [mã chặng vừa thêm]
import { CHON, cacChang, mayTinh, phieu, W } from './dk.mjs';
const p = phieu(), U = 'https://cuongxnbvhd.github.io/hoctot/', bai = cacChang().at(CHON.length ? 0 : -1), them = ['--autoplay-policy=no-user-gesture-required'];
let c = await mayTinh({ them, giuHoSo: true }), m = await c.may('iPad', 1024, 768, U, true);
await m.mo(); p.dung('mở được trang thật', await m.doi(`!!document.querySelector('#ten')`, 15000));
const t0 = Date.now(); p.dung('báo đã tải đủ', await m.doi(`document.querySelector('.bao-nho')?.innerText.includes('Đã tải đủ')`, 150000)); console.log(`     sau ${((Date.now() - t0) / 1000).toFixed(0)} giây`);
await m.kho({ tieng: true, tocDo: 1 }); await W(800); p.dung('không lỗi JS', !m.loi.length, m.loi.join()); await c.dong();
c = await mayTinh({ them: [...them, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--disk-cache-size=1'], hoSo: c.hoSo }); m = await c.may('iPad', 1024, 768, U, true); await m.mo();
p.dung('cắt mạng, mở lại vẫn được', (await m.chu()).includes('Minh')); p.dung('mạng đã cắt thật', await m.js(`try{await fetch('https://github.com/?'+Date.now(),{mode:'no-cors'});return false}catch(e){return true}`));
await m.js(`const q=HTMLAudioElement.prototype,cu=q.play;q.play=function(){window.loa=this;return cu.call(this)};location.hash='#/hoc/y/${bai.id}/${bai.y[0].id}'`); p.dung(`không mạng, bài ${bai.id} vẫn giảng có tiếng`, await m.doi(`window.loa&&loa.src.startsWith('blob:')&&loa.currentTime>1`));
await c.dong(); p.xong('Trang thật'); process.exit();
