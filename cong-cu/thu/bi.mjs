// CHÁU BÍ: gặp câu khó thì app không được giữ cháu lại. Thử mọi câu, mọi câu thay, theo bốn cách bí:
//   xem gợi ý rồi mà vẫn sai | sai mãi, không xem gợi ý | để trống, chỉ bấm gợi ý | cứ nộp câu bị nhắc (phân số chưa tối giản, câu ghép chưa trọn, thiếu dấu phẩy)
// Cách nào cũng phải tới được lời giải, sang được câu sau, và câu ấy hẹn đúng ngày mai. Rồi đi trọn từng loại lượt mà không làm được câu nào.
//   node cong-cu/thu/bi.mjs [--co=1024x768] [mã chặng...]
import { CHON, CO, cacChang, mayTinh, moApp, phieu } from './dk.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const [rong, cao] = CO, p = phieu(), app = await moApp(), c = await mayTinh(), ds = cacChang(CHON, true);
const viec = ds.map((d) => d.id), tom = {}, hong = {};
// Nút Lời giải khoá 0,6 giây chống chạm hai lần, ở đây cho mở ngay
const DAU = `if(!window.hen0){ window.hen0=setTimeout; window.setTimeout=(f,ms,...a)=>hen0(f,ms===600?0:ms,...a); } const {cacBan}=await import('/app/tao-cau.js'), nut=()=>document.querySelector('.chan-bai .nut.lon'), bo=()=>[...document.querySelectorAll('.hang-chan .nut-phu')].find(b=>!b.disabled&&/Gợi ý|Lời giải|Bỏ qua/.test(b.textContent));`;
const mot = (id) => `${DAU}
 const CT=await import('/app/cong-thuc.js'), {tron}=await import('/app/tao-cau.js'), nd=await T.H.taiChang('${id}'), ra=[], mai=T.K.ngayISO(1);
 const go=(s)=>[...s].forEach(k=>dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))), chua=()=>nut().textContent==='Kiểm tra';
 const nhac=(c)=>{ if(c.dang==='dien'&&c.kieu==='phan-so'&&c.toi_gian){ const v=CT.tinh(c.dap), t=v.t<0n?-v.t:v.t; return ()=>{ [...document.querySelectorAll('.o-so')].forEach(o=>{ o.click(); for(let i=0;i<8;i++) go2('Backspace'); }); document.querySelector('.o-so').click(); go(String(t*2n)); if(v.t<0n) go('-'); go('/'); go(String(v.m*2n)); }; }
   if(c.manh&&c.manh.length>2) return ()=>{ if(document.querySelectorAll('.dong-ghep .lua:not(.san)').length<2) c.manh.slice(0,2).forEach(m=>{ const e=[...document.querySelectorAll('.kho-manh .lua')].find(b=>b.innerHTML===document0(m)); if(e) e.click(); }); };
   if(c.dang==='go-chu'&&c.dap[0].includes("'")) return ()=>{ for(let i=0;i<26;i++) go2('Backspace'); go(c.dap[0].toLowerCase().replace(/'/g,'')); }; return null; };
 const go2=(k)=>dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true})), dom=await import('/app/dom.js'), document0=(s)=>dom.chu('span',s).innerHTML;
 const sai=()=>{ try{ T.tra(false); }catch(e){} const m=window.cauNay.manh; if(m) for(let i=0;i<9;i++){ const e=document.querySelector('.kho-manh .lua'); if(!e||document.querySelectorAll('.dong-ghep .lua:not(.san)').length>=m.length) break; e.click(); }      // ghép đủ mảnh, để bị chấm sai chứ không bị nhắc là chưa trọn
  for(let i=0;i<12&&nut().disabled;i++){ const l=['.kho-buoc .lua','.kho-manh .lua','.quan-cai .phim','.khung-tu .lua','.than-cau .lua','.cau-loi button'].map(q=>[...document.querySelectorAll(q)].filter(e=>!e.disabled&&!e.dataset.cap)).find(x=>x.length); if(!l) break; l[l.length-1].click(); if(document.querySelector('.ghep')&&nut().disabled){ const e=[...document.querySelectorAll('.cot-ghep:first-child .lua')].find(b=>!b.disabled&&!b.dataset.cap); if(e) e.click(); } } };
 for(const y of nd.y) for(const c0 of [...y.cau.flatMap(q=>cacBan(q)),...T.cauMay(nd,y)]) for(const kieu of ['gợi ý','sai mãi','để trống','bị nhắc']){
  if(kieu==='bị nhắc'&&!nhac({...c0,dap:c0.tham?'1/2':c0.dap})) continue;
  await T.moCau(nd,y,c0); T.doc(); const c=window.cauNay; let bam=0, ket='';
  if(kieu==='gợi ý') while(bo()&&/Gợi ý/.test(bo().textContent)) bo().click();
  if(kieu==='để trống') for(let i=0;i<9&&chua();i++){ if(bo()) bo().click(); else await T.w(0); }
  else for(;bam<8&&chua();){ if(kieu==='bị nhắc') nhac(c)(); else sai(); if(nut().disabled){ ket='không bấm được'; break; } T.kt(); bam++; }
  const k=T.K.kho().cau['${id}/'+c.id], chan=document.querySelector('.chan-bai'), dap=document.querySelector('.o-loi-giai').childElementCount||document.querySelector('.dap-dung,.dap-chu,.lua.dung,.o-cai.dung,.sua-lai');
  if(chua()) ket=ket||'mắc kẹt'; else if(bam===1&&chan.matches('.dung')) continue; /* xếp bừa mà lại đúng */ else if(!k||k.h!==0||k.den!==mai) ket='không hẹn ngày mai'; else if(nut().textContent==='Câu tiếp') ket='bắt làm lại ngay trong lượt'; else if(!dap&&!chan.matches('.dung')) ket='không hiện lời giải'; else if(chan.scrollWidth>chan.clientWidth+1) ket='chân bài tràn';
  ra.push([kieu,c.dang,bam,ket,'${id}/'+c.id]);
 }
 return ra;`;
const may = await Promise.all([0, 1, 2].slice(0, Math.max(1, viec.length)).map(async (k) => { const m = await c.may('m' + k, rong, cao, app.url); await m.mo(); await m.kho({ tieng: false }); await m.mo(); await m.js(TRA_LOI); return m; }));
await Promise.all(may.map(async (m) => {
  while (viec.length) { const id = viec.shift(); try { for (const [kieu, dang, bam, ket, ma] of await m.js(mot(id))) { const t = (tom[kieu] ??= { cau: 0, bam: 0 }); t.cau++; t.bam = Math.max(t.bam, bam); if (ket) (hong[`${kieu}, ${dang}: ${ket}`] ??= []).push(ma); } } catch (e) { p.hong(id + ' ' + e.message); } }
  if (m.loi.length) p.hong('lỗi JS ' + m.loi[0]);
}));
for (const [t, v] of Object.entries(hong)) p.hong(`${t}: ${v.length} câu, như ${[...new Set(v)].slice(0, 3).join(', ')}`);
const HAN = { 'gợi ý': 1, 'sai mãi': 2, 'để trống': 0, 'bị nhắc': 3 };
for (const [k, t] of Object.entries(tom)) p.dung(`${k}: ${t.cau} câu, bấm Kiểm tra nhiều nhất ${t.bam} lần là được sang câu sau`, t.bam <= HAN[k], `đáng lẽ không quá ${HAN[k]}`);

// Không làm được câu nào trong cả lượt: vẫn tới màn kết quả, hôm nay không bị hỏi lại, sáng mai bản đồ nhắc đủ số câu
const di = (id, loai, y) => `${DAU} const MH=await import('/app/man-hinh/luot-hoc.js'), k=T.K.kho(); k.cau={}; k.y={}; if(window.dang) window.dang.dung();
 const h=await MH.manHoc(document.getElementById('man'),{loai:'${loai}',idChang:'${id}'${y ? `,idY:'${y}'` : ''}}); if(${!!y}) T.nut('Bỏ qua'); let n=0, het=0;
 for(;n<40&&document.querySelector('.lam-bai:not(.viet-vo) .chan-bai');){ T.doc(); if(!document.querySelector('.than-cau')) break; const so=document.querySelectorAll('.the-cau').length||1; for(let i=0;i<9&&nut().textContent==='Kiểm tra';i++){ if(bo()) bo().click(); else await T.w(0); const x=[...document.querySelectorAll('.nen-mo button')].find(b=>b.textContent==='Xem lời giải'); if(x) x.click(); } if(nut().textContent==='Kiểm tra'){ het=1; break; } nut().click(); n+=so; }
 const den=Object.values(k.cau).map(c=>c.den), r={n,het,luu:den.length,mai:den.filter(d=>d===T.K.ngayISO(1)).length,lai:/cùng kiểu/.test(document.body.innerText)}; h.dung(); return r;`;
const m = may[0], mau = CHON.length ? ds.filter((d) => !d.de && !d.phan).slice(0, 3) : ['toan', 'van', 'anh'].map((k) => ds.find((d) => d.mon.id === k && !d.de && !d.phan)).filter(Boolean);
for (const d of mau) for (const [loai, y] of [['kiem-tra'], ['thu-thach'], ...d.y.map((x) => ['y', x.id])]) {
  const r = await m.js(di(d.id, loai, y)).catch((e) => ({ loi: e.message }));
  p.dung(`${d.id} ${loai}${y ? ' ' + y : ''}: bí cả lượt vẫn đi hết ${r.n} câu, ${r.mai} mục hẹn ngày mai`, !r.loi && !r.het && r.n >= (loai === 'y' && d.y.find((x) => x.id === y).nhom ? 3 : loai === 'kiem-tra' && d.y.every((x) => x.cau.every((q) => q.nhom)) ? 4 : loai === 'thu-thach' ? 8 : 5) && r.luu >= r.n && r.mai === r.luu, JSON.stringify(r));
}
const s = await m.js(`const L=await import('/app/lich-on.js'), k=T.K.kho(), BD=await import('/app/man-hinh/ban-do.js'), goc=document.getElementById('man'), n=Object.keys(k.cau).length, nay=L.denHan().length; T.K.luu();
 const D0=Date; window.Date=class extends D0{ constructor(...a){ if(a.length) super(...a); else super(D0.now()+864e5); } static now(){ return D0.now()+864e5; } };
 const mai=L.denHan().length; await BD.manBanDo(goc); const chu=goc.innerText; window.Date=D0; return {n,nay,mai,chu:(chu.match(/\\d+ câu cần ôn/)||[''])[0]};`).catch((e) => ({ loi: e.message }));
p.dung(`hôm nay không nhắc lại, sáng mai bản đồ báo "${s.chu}"`, !s.loi && s.nay === 0 && s.mai > 0 && s.chu === `${s.mai} câu cần ôn`, JSON.stringify(s));
await c.dong(); await app.tat(); p.xong(`Cháu bí ${rong}x${cao}`); process.exit();
