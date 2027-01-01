// BÀI GIẢNG: đi hết mọi nhịp của mọi ý. Câu hỏi giữa giờ làm hai lần: sai cả hai lần thì app phải tự hiện đáp án, rồi sai một lần xong bấm đúng.
// Đo ở từng nhịp: bảng có bị cuộn không, chữ trong thẻ từ có bị gãy đôi không, bong bóng lời và nút có đè nhau không, lời đáp có khớp không.
//   node cong-cu/thu/bai-giang.mjs [--co=1024x768] [mã chặng...]
import { CO, NGHE_LAI, SAI_HET, cacChang, mayTinh, moApp, phieu, W } from './dk.mjs';
const [rong, cao] = CO, p = phieu(), app = await moApp(), c = await mayTinh();
const viec = cacChang().flatMap((d) => d.y.map((y) => [d.id, y])).sort((a, b) => b[1].giang.length - a[1].giang.length);
const tong = viec.length, hien = (s) => s.replace(/[[\]]/g, '').trim();      // ngoặc vuông quanh chữ tiếng Anh không hiện ra
let nhip = 0, xong = 0; const cuon = new Set();

await Promise.all([0, 1, 2, 3, 4].slice(0, tong).map(async (k) => {
  const m = await c.may('m' + k, rong, cao, app.url); await m.mo(); await m.kho({ tieng: false, tocDo: 30 }); await m.mo();
  while (viec.length) {
    const [ma, y] = viec.shift(), ten = ma + y.id;
    try {
      await m.js(`location.hash='#/'`); await W(250); await m.js(`location.hash='#/hoc/y/${ma}/${y.id}'`);
      const loi = () => m.js(`return document.querySelector('.loi-giang').innerText.trim()`), lua = (j) => m.js(`document.querySelectorAll('.hoi-lop .lua')[${j}].click()`);
      const do1 = async (noi) => {
        const r = await m.js(`const b=document.querySelector('.bang-viet'),l=document.querySelector('.lop-hoc'),f=document.querySelector('.dieu-khien').getBoundingClientRect(),o=document.querySelector('.hoi-lop').getBoundingClientRect(),g=document.querySelector('.bong-noi');return [b.scrollHeight-b.clientHeight,b.scrollWidth-b.clientWidth,l.scrollHeight-l.clientHeight,Math.round(f.bottom-innerHeight),Math.round(o.bottom-f.top),g.scrollHeight-g.clientHeight]`), t = await m.tran();
        if (r[0] > 0 && rong < 700) cuon.add(ten);      // điện thoại chỉ để bố mẹ xem, bảng dài thì được cuộn dọc
        if (t || (r[0] > 0 && rong >= 700) || r[1] > 0 || r[2] > 1 || r[3] > 0 || r[4] > 0 || r[5] > 1) p.hong(`${ten} nhịp ${noi}: bảng thừa dọc ${r[0]}, ngang ${r[1]}, cả màn ${r[2]}, đáy ${r[3]}, nút đè ${r[4]}, lời nói ${r[5]} ${t}`);
      };
      for (let i = 0; i < y.giang.length; i++) {
        const n = y.giang[i], o = i + 1;
        if (!(await m.doi(`document.querySelector('.loi-giang')?.innerText.trim()===${JSON.stringify(hien(n.noi))}`, 7000))) { p.hong(`${ten}: không tới nhịp ${o}`); break; }
        nhip++; await do1(o);
        if (n.tu) {      // thẻ từ hẹp quá thì một chữ bị bẻ làm đôi
          const gay = await m.js(`return [...document.querySelectorAll('.the-tu b')].flatMap(b=>{const t=b.firstChild;return [...t.data.matchAll(/[^ -]+/g)].filter(x=>{const r=document.createRange();r.setStart(t,x.index);r.setEnd(t,x.index+x[0].length);return new Set([...r.getClientRects()].map(k=>Math.round(k.top))).size>1;}).map(x=>x[0]);})`);
          if (gay.length) p.hong(`${ten} nhịp ${o}: chữ bị gãy đôi: ${gay.join(', ')}`);
        }
        if (n.chon) {
          if (!(await m.doi(`document.querySelectorAll('.hoi-lop .lua').length===${n.chon.length}`, 6000))) { p.hong(`${ten} nhịp ${o}: không hiện lựa chọn`); break; }
          await do1(o + ' (lựa chọn)');
          if (n.doan) { const j = viec.length % n.chon.length; await lua(j); if ((await loi()) !== hien(n.dap[j])) p.hong(`${ten} nhịp ${o}: sai lời đáp`); await do1(o + ' (đáp)'); continue; }
          const tung = Array.isArray(n.sua), oSai = tung ? n.chon.map((_, j) => j).filter((j) => j !== n.dung) : [];
          for (const [k, j] of oSai.entries()) {
            if (!k) await lua(j); else if (!(await m.js(SAI_HET(j)))) p.hong(`${ten} nhịp ${o}: sai hai lần mà không hiện đáp án`);
            if ((await loi()) !== hien(n.sua[j])) p.hong(`${ten} nhịp ${o}: sai gợi ý ${j + 1}`);
            if (!k && (await m.js(`return !!document.querySelector('.hoi-lop .dung')`))) p.hong(`${ten} nhịp ${o}: lộ đáp án`);
            await do1(`${o} (gợi ý ${j + 1})`);
          }
          if (oSai.length > 1) {
            await m.js(NGHE_LAI); await m.doi(`document.querySelectorAll('.hoi-lop .lua:not(:disabled)').length===${n.chon.length}`, 7000); await lua(oSai[0]); await loi();
          }
          await lua(n.dung); if ((await loi()) !== hien((tung && n.khen_lai) || n.khen)) p.hong(`${ten} nhịp ${o}: sai lời khen`); await do1(o + ' (khen)');
        } else if (n.cho || n.noi_theo) { await m.doi(`!!document.querySelector('.nghi')`, 5000); await do1(o + ' (chờ em)'); if (await m.js(`return !!document.querySelector('.cho-doc')`)) p.hong(`${ten} nhịp ${o}: còn câu mẫu chưa hiện`); await m.nut(n.noi_theo ? 'Em nói xong rồi' : 'Em nghĩ xong rồi'); }
      }
      if (await m.doi(`document.body.innerText.includes('Vào làm bài')`, 5000)) xong++; else p.hong(ten + ': không hết bài');
    } catch (e) { p.hong(ten + ' ' + e.message); }
  }
  if (m.loi.length) p.hong('lỗi JS ' + m.loi[0]);
}));
await c.dong(); await app.tat(); p.xong(`Bài giảng ${rong}x${cao}, ${xong}/${tong} ý, ${nhip} nhịp${cuon.size ? ', bảng phải cuộn trên điện thoại ở ' + [...cuon].join(', ') : ''}`); process.exit();
