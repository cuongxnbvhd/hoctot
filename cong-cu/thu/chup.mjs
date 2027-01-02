// CHỤP BÀI ĐỂ XEM BẰNG MẮT: mỗi ý vài ảnh ghép, gồm mọi nhịp giảng (lúc bảng đã hiện đủ) hoặc mọi câu hỏi (cả câu thay).
//   node cong-cu/thu/chup.mjs ps7            mọi ý của chặng ps7
//   node cong-cu/thu/chup.mjs ps7/b          chỉ ý b
//   thêm --cau để chụp câu hỏi thay cho bài giảng, --co=768x1024 để đổi cỡ màn
import { join } from 'node:path';
import { CHON, CO, TAM, cacChang, mayTinh, moApp, W } from './dk.mjs';
import { TRA_LOI } from './tra-loi.mjs';
import { catTrangSach } from './sach-that.mjs';
import { cacBan } from '../../app/tao-cau.js';
import { tuCuaY } from '../../app/luyen-tu.js';
const [rong, cao] = CO, cau = process.argv.includes('--cau'), app = await moApp(), c = await mayTinh();
const viec = CHON.flatMap((x) => { const [ma, y] = x.split('/'); return cacChang([ma], true)[0].y.filter((k) => !y || k.id === y).map((k) => [ma, k]); });
if (!viec.length) { console.log('Ghi mã chặng, ví dụ: node cong-cu/thu/chup.mjs ps7'); process.exit(1); }

async function giang(m, ma, y) {
  const anh = []; await m.js(`location.hash='#/hoc/y/${ma}/${y.id}'`);
  for (const n of y.giang) {
    await m.doi(`document.querySelector('.loi-giang')?.innerText.trim()===${JSON.stringify(n.noi.replace(/[[\]]/g, '').trim())}`, 7000);
    if (n.chon) await m.doi(`document.querySelectorAll('.hoi-lop .lua').length>0`); else await m.doi(`![...document.querySelectorAll('.bang-viet .an, .bang-viet .cho-doc')].length`, 5000);
    if (!n.chon) await m.js(`document.querySelector('.nut-tron.chinh').click()`);      // dừng lại để chụp
    anh.push(await m.chup());
    if (n.chon) await m.js(`document.querySelectorAll('.hoi-lop .lua')[${n.dung ?? 0}].click()`);
    else if (n !== y.giang.at(-1)) { await m.js(`document.querySelector('.nut-tron.chinh').click()`); if (n.cho || n.noi_theo) { await m.doi(`!!document.querySelector('.nghi')`); await m.nut(n.noi_theo ? 'Em nói xong rồi' : 'Em nghĩ xong rồi'); } }
  }
  return anh;
}
async function hoi(m, ma, y) {
  const anh = []; let daDoc = false; await m.js(TRA_LOI);
  const mo = (cau) => m.js(`const nd=await T.H.taiChang('${ma}'), y=nd.y.find(k=>k.id==='${y.id}'); await T.moCau(nd,y,${cau});`);
  const cacCau = y.cau.filter((x) => !x.nhom).flatMap((x) => cacBan(x).map((_, i) => `(await import('/app/tao-cau.js')).cacBan(y.cau.find(c=>c.id==='${x.id}'))[${i}]`));
  for (const g of Object.keys(y.nhom || {})) cacCau.push(...cacBan(y.cau.find((x) => x.nhom === g)).map((_, i) => `await (async()=>{const T1=await import('/app/tao-cau.js');return y.cau.filter(c=>c.nhom==='${g}').map(c=>T1.cacBan(c)[${i}])})()`));      // bài nghe nhiều câu: chụp cả bài
  if (tuCuaY(y).length) cacCau.push(...[0, 8, 16, 24, 32, 40, 48, 70].map((i) => `T.cauMay(nd,y)[${i}]`));      // câu luyện từ máy ra: mỗi nấc chụp một câu
  for (const q of cacCau) {
    await mo(q);
    if (!daDoc && await m.js(`return !!document.querySelector('.doc-truoc')`)) { daDoc = true; anh.push(await m.chup()); for (const _ of (y.bai.phan || []).slice(1)) { await W(650); await m.nut('Đọc tiếp phần'); anh.push(await m.chup()); } }      // màn đọc trọn bài, mỗi phần chụp một lần
    await m.js(`T.doc()`); anh.push(await m.chup()); await m.js(`T.tra(true);T.kt()`); await W(900); anh.push(await m.chup());
  }
  return anh;
}
await Promise.all([0, 1, 2].slice(0, viec.length).map(async (k) => {
  const m = await c.may('m' + k, rong, cao, app.url); await m.mo(); await m.kho({ tieng: false, tocDo: 30 }); await m.mo(); if (cau) await catTrangSach(m, viec.map(([, y]) => y));
  while (viec.length) {
    const [ma, y] = viec.shift(); await m.js(`location.hash='#/'`); await W(300);
    const anh = await (cau || !y.giang ? hoi : giang)(m, ma, y), cot = rong > cao ? 3 : 5, w = 1560, moi = Math.floor(w / cot) - 4, mot = cot * (rong > cao ? 4 : 2);      // mỗi ảnh ghép chừng mười hai màn, dài hơn thì mở ra không đọc được chữ
    for (let i = 0; i < anh.length; i += mot) {
      const phan = anh.slice(i, i + mot), f = `${ma}${y.id}${cau || !y.giang ? '-cau' : ''}-${rong}${anh.length > mot ? '-' + (i / mot + 1) : ''}.png`;
      const g = await c.may('ghép', w, Math.ceil(phan.length / cot) * (Math.round((moi * cao) / rong) + 6), 'about:blank'); await g.G('Page.navigate', { url: 'about:blank' }); await W(150);
      await g.js(`document.body.style.margin=0;document.body.innerHTML=${JSON.stringify(phan.map((a) => `<img style="width:${moi}px;margin:2px;vertical-align:top" src="data:image/png;base64,${a}">`).join(''))}`); await W(500); await g.chup(f); await g.dong(); console.log(join(TAM, f));
    }
  }
}));
await c.dong(); await app.tat(); process.exit();
