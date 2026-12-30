// TIẾNG GIẢNG BÀI: nghe hết mọi câu (chạy nhanh 6 lần). Mỗi câu phải phát đúng file của mình, phát hết rồi mới sang câu sau.
//   node cong-cu/thu/tieng.mjs [mã chặng...]
import { NGHE_LAI, SAI_HET, cacChang, docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
import { loiMau } from '../../app/tao-cau.js';
const p = phieu(), app = await moApp(), c = await mayTinh();
const so = {}, viec = cacChang().flatMap((d) => d.y.map((y) => [d, y])), tong = viec.length; let cau = 0, xong = 0;
const am = (mon) => { const j = so[mon.id] = so[mon.id] || docJSON(`am-thanh/${mon.id}.json`); return { ...j.loi, ...Object.fromEntries(Object.entries(j.mau || {}).map(([s, f]) => ['mẫu ' + s, { f }])) }; };
// Ghi lại file nào vừa được phát và đã phát hết mấy file
const NGHE = `window.nk=[];window.het=0;window.ten={};const p=HTMLAudioElement.prototype,cu=p.play;p.play=function(){if(!this.dn){this.dn=1;this.addEventListener('ended',()=>{if(this.src.startsWith('blob:'))window.het++;});}if(this.src.startsWith('blob:'))window.nk.push(window.ten[this.src]);return cu.call(this);};const f=URL.createObjectURL,ft=window.fetch;window.fetch=async(u,...r)=>{const x=await ft(u,...r);if(/mp3$/.test(u)){const b=x.blob.bind(x);x.blob=async()=>{const y=await b();y.ten=u;return y;};}return x;};URL.createObjectURL=(b)=>{const u=f(b);window.ten[u]=b.ten;return u;};`;
await Promise.all([0, 1, 2, 3].slice(0, tong).map(async (k) => {
  const m = await c.may('m' + k, 1024, 768, app.url); await m.G('Page.addScriptToEvaluateOnNewDocument', { source: NGHE });
  await m.mo(); await m.kho({ tieng: true, tocDo: 6 }); await m.mo(); await m.cham();
  while (viec.length) {
    const [d, y] = viec.shift(), ten = d.id + y.id; let dem = 0;
    try {
      await m.js(`location.hash='#/'`); await W(250); await m.js(`window.nk=[];window.het=0;location.hash='#/hoc/y/${d.id}/${y.id}'`);
      const cho = async (s, noi) => {
        cau++; dem++; const v = am(d.mon)[s]; if (!v) { p.hong(`${ten} ${noi}: chưa tạo tiếng`); return false; }
        if (!(await m.doi(`window.nk.length>=${dem}`, 8000))) { p.hong(`${ten} ${noi}: không phát tiếng`); return false; }
        if ((await m.js(`return window.nk[${dem - 1}]`)) !== 'noi-dung/am-thanh/' + v.f) p.hong(`${ten} ${noi}: phát nhầm file`);
        if (!(await m.doi(`window.het>=${dem}`, 9000))) p.hong(`${ten} ${noi}: tiếng không chạy hết`);
        return true;
      };
      const lua = (j) => m.js(`document.querySelectorAll('.hoi-lop .lua')[${j}].click()`);
      for (let i = 0; i < y.giang.length; i++) {
        const n = y.giang[i]; if (!(await cho(n.noi, 'nhịp ' + (i + 1)))) break;
        for (const s of n.tu ? n.tu.map((t) => t.c) : (n.nghe || []).map(loiMau)) await cho('mẫu ' + s, `nhịp ${i + 1} câu mẫu "${s}"`);
        if (n.chon) {
          await m.doi(`document.querySelectorAll('.hoi-lop .lua').length===${n.chon.length}`, 5000);
          if (n.doan) { await lua(0); await cho(n.dap[0], `nhịp ${i + 1} đáp`); continue; }
          const tung = Array.isArray(n.sua), oSai = tung ? n.chon.map((_, j) => j).filter((j) => j !== n.dung) : [];
          for (const [k, j] of oSai.entries()) { if (!k) await lua(j); else if (!(await m.js(SAI_HET(j)))) p.hong(`${ten} nhịp ${i + 1}: sai hai lần mà không hiện đáp án`); await cho(n.sua[j], `nhịp ${i + 1} gợi ý ${j + 1}`); }
          // Sai hai lần thì app hiện đáp án rồi giảng tiếp, nên nghe lại nhịp này để tới câu khen khi em tự sửa được
          if (oSai.length > 1) { const j = oSai[0]; await m.js(NGHE_LAI); await cho(n.noi, `nhịp ${i + 1} nghe lại`); for (const s of n.tu ? n.tu.map((t) => t.c) : (n.nghe || []).map(loiMau)) await cho('mẫu ' + s, `nhịp ${i + 1} nghe lại câu mẫu`); await m.doi(`document.querySelectorAll('.hoi-lop .lua:not(:disabled)').length===${n.chon.length}`, 5000); await lua(j); await cho(n.sua[j], `nhịp ${i + 1} gợi ý ${j + 1}`); }
          await lua(n.dung); await cho((tung && n.khen_lai) || n.khen, `nhịp ${i + 1} khen`);
        } else if (n.cho || n.noi_theo) { await m.doi(`!!document.querySelector('.nghi')`, 5000); await m.nut(n.noi_theo ? 'Em nói xong rồi' : 'Em nghĩ xong rồi'); }
      }
      if (await m.doi(`document.body.innerText.includes('Vào làm bài')`, 5000)) xong++; else p.hong(ten + ': không hết bài');
    } catch (e) { p.hong(ten + ' ' + e.message); }
  }
  if (m.loi.length) p.hong('lỗi JS ' + m.loi[0]);
}));
await c.dong(); await app.tat(); p.xong(`Tiếng, ${xong}/${tong} ý, ${cau} câu`); process.exit();
