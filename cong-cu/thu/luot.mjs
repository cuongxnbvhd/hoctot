// CÁC LƯỢT HỌC: làm lại thì câu phải khác lần trước mà độ khó vẫn thế, xếp từ dễ đến khó (câu cùng một bài đọc đứng liền nhau, bài nghe nhiều câu thì hỏi trọn bài), đáp án đúng dời sang ô khác; xen câu bài cũ vừa phải.
//   node cong-cu/thu/luot.mjs [mã chặng...]
import { cacChang, mayTinh, moApp, phieu } from './dk.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), app = await moApp(), c = await mayTinh(), viec = cacChang().map((d) => d.id), tom = { luot: 0, trung: 0, chung: 0, cau: 0, o: [0, 0, 0, 0] };
const DAU = `const MH=await import('/app/man-hinh/luot-hoc.js'), K=await import('/app/kho.js'), H=await import('/app/hoc-lieu.js'), L=await import('/app/lich-on.js'), LT=await import('/app/luyen-tu.js'), TC=await import('/app/tao-cau.js'), D=(await import('/app/dang-cau/index.js')).default, k=K.kho();`;

// Học đi học lại sáu lượt mỗi loại, ghi như em làm đúng hết
const mot = (id) => `${DAU}
 const nd=await H.taiChang('${id}'), ra={luot:0,trung:0,chung:0,cau:0,o:[0,0,0,0],hong:[]}, hong=(t)=>ra.hong.push('${id} '+t), bai=(m)=>m.on?'':m.cau.nhom?m.y.id+'/'+m.cau.nhom:m.cau.doc?m.y.id:'';
 const noi=(x)=>{ const {cho,goi_y,giai,...r}=x; return JSON.stringify(r); };
 for(const [loai,y] of [['kiem-tra'],['thu-thach'],...nd.y.map(y=>['y',y])]){
  k.cau={}; k.y={}; let truoc=null; const khung=MH.KHUNG[y&&y.viet?'viet':y&&LT.tuCuaY(y).length?'tu':loai], ten=loai+(y?' '+y.id:'');
  for(let lan=0;lan<6;lan++){
   const ds=await MH.chonCau({loai,nd,y}), t=ten+' lượt '+(lan+1); ra.luot++;
   if(ds.some((m,i)=>i&&bai(m)===bai(ds[i-1])&&!m.cau.nhom&&m.cau.muc<ds[i-1].cau.muc)) hong(t+': không xếp từ dễ đến khó: '+ds.map(m=>m.cau.muc));
   const dem=[1,2,3].map(v=>ds.filter(m=>!m.on&&m.cau.muc===v).length), nghe=[1,2,3].map(v=>ds.filter(m=>!m.on&&m.cau.nhom&&m.cau.muc===v).length), chiNghe=(y?[y]:nd.y).every(z=>z.cau.every(q=>q.nhom)), can=chiNghe?nghe:khung.map((n,i)=>Math.max(n,nghe[i])); if(dem.join()!==can.join()) hong(t+': khung độ khó '+dem+', đáng lẽ '+can);
   if(y&&y.nhom&&new Set(ds.filter(m=>m.cau.nhom&&!m.on).map(bai)).size!==(y.bai_nghe||1)) hong(t+': sai số bài nghe');
   if(new Set(ds.filter((m,i)=>!i||bai(m)!==bai(ds[i-1])).map(bai)).size<ds.filter((m,i)=>!i||bai(m)!==bai(ds[i-1])).length) hong(t+': câu cùng một bài đọc không đứng liền nhau');
   if(ds.some(m=>m.cau.nhom&&!m.on&&ds.filter(x=>bai(x)===bai(m)).length!==m.y.cau.filter(q=>q.nhom===m.cau.nhom).length)) hong(t+': bài nghe bị xé lẻ');
   if(new Set(ds.map(m=>m.ma)).size<ds.length) hong(t+': một câu hỏi hai lần');
   if(!y){ const cua=nd.y.map(z=>ds.filter(m=>m.y===z).length); if(Math.max(...cua)-Math.min(...cua)>(chiNghe&&loai==='kiem-tra'?4:khung.length)) hong(t+': các ý lệch nhau '+cua); }
   if(y&&!lan&&ds.some((m,i)=>i&&bai(m)===bai(ds[i-1])&&m.cau.muc===ds[i-1].cau.muc&&y.cau.indexOf(m.cau)<y.cau.indexOf(ds[i-1].cau))) hong(t+': lần đầu phải theo thứ tự đã soạn');
   const nay=new Map(ds.map(m=>[m.ma,[TC.taoCau(m.cau,L.lanGap(m.ma),m.ma),m.cau]]));
   if(truoc) for(const [ma,[x,q]] of nay) if(truoc.has(ma)){ ra.chung++; if(!q.tham&&noi(x)===noi(truoc.get(ma)[0])){ ra.trung++; hong(t+': '+ma+' y hệt lượt trước'); } }
   ra.cau+=ds.length; truoc=nay; ds.forEach(m=>(m.tu||[m.ma]).forEach((ma,i)=>L.ghiCau(ma,true,i>0))); if(y&&LT.tuCuaY(y).length){ const gap=new Set(ds.flatMap(m=>m.tu||[m.ma]).concat(ds.flatMap(m=>m.kem||[])).filter(ma=>ma.startsWith('tu:'))); if(gap.size<LT.tuCuaY(y).length) hong(t+': có từ không được gặp, mới '+gap.size); } if(y) k.y['${id}/'+y.id]={lan:lan+1};
  } }
 for(const y of nd.y){ const ds=LT.tuCuaY(y); if(!ds.length) continue; k.cau={}; let cu=null;      // mọi từ, mọi mức: gặp lần kế không được ra đúng câu ấy
  for(let lan=0;lan<9;lan++){ const nay=LT.cauLuyen(nd,y).map(m=>[m.ma+' mức '+m.cau.muc,noi({...m.cau,nhieu:0})]); if(cu) nay.forEach(([t,x],i)=>{ if(x===cu[i][1]) hong(t+' lần '+(lan+1)+' ra đúng câu lần trước'); }); cu=nay; ds.forEach(w=>L.ghiCau('tu:${id}/'+w.c,true)); } }
 for(const y of nd.y) for(const q of y.cau) if(q.dang==='chon'){ const ma='${id}/'+q.id, cho=[];
  for(let lan=0;lan<8;lan++){ const x=TC.taoCau(q,lan,ma), g=document.createElement('div'); if(x.nhieu.length<2) break; D.chon.ve(g,x,()=>{}).hien(); cho.push([...g.querySelectorAll('.lua')].findIndex(e=>e.classList.contains('dung'))); if(!lan) ra.o[cho[0]]++; }
  if(cho.some((v,i)=>i&&v===cho[i-1])) hong(ma+': đáp án đúng đứng yên một ô: '+cho); }
 return ra;`;

// Làm thật trên màn hình: sai thì sang câu khác luôn, mai gặp lại một câu cùng kiểu đề khác; dữ liệu cũ chưa có số lần gặp vẫn chạy
async function lamLai(m) {
  const r = await m.js(`${DAU}
   const dom=await import('/app/dom.js'), goc=document.getElementById('man'), nd=await H.taiChang('ps1'), y=nd.y[0], het=y.cau, chu=()=>document.querySelector('.bong-noi').innerText, ra={};
   y.cau=[het.find(c=>c.id==='a2')]; k.y={}; k.cau={'ps1/a2':{h:1,den:'2020-01-01',d:2,s:1}}; ra.cu=L.lanGap('ps1/a2');
   let h=await MH.manHoc(goc,{loai:'y',idChang:'ps1',idY:'a'}); T.nut('Bỏ qua'); ra.dau=chu(); T.tra(false); T.kt(); [...document.querySelectorAll('.lua')].find(e=>!e.disabled&&!e.innerHTML.includes(dom.chu('span',window.cauNay.dung).innerHTML)).click(); T.kt();
   ra.sau1={...k.cau['ps1/a2']}; ra.mai=K.ngayISO(1); T.kt(); ra.het=!document.querySelector('.than-cau'); h.dung();
   k.cau['ps1/a2'].den=K.ngayISO(); h=await MH.manHoc(goc,{loai:'on'}); ra.lai=chu(); T.tra(true); T.kt(); ra.sau2={...k.cau['ps1/a2']}; const luot=K.homNay().luot; T.nut('Xem kết quả'); ra.cuoi=!!document.querySelector('.tong-ket')&&[...document.querySelectorAll('.tong-ket button')].some(b=>/Về bản đồ/.test(b.textContent)); ra.tinhNgay=K.homNay().luot-luot; h.dung(); y.cau=het; return ra;`);
  p.dung('dữ liệu cũ: số lần gặp bằng số lần đúng cộng số lần sai', r.cu === 3, r.cu);
  p.dung('sai hai lần là sang câu khác, trong lượt không bị hỏi lại', r.het && r.sau1.den === r.mai, JSON.stringify(r));
  p.dung('hôm sau gặp lại câu cùng kiểu, đề khác', /Ôn bài cũ/i.test(r.lai) && r.lai.split('\n').slice(1).join() !== r.dau.split('\n').slice(1).join(), JSON.stringify([r.dau, r.lai]));
  p.dung('ôn câu xong thì ra màn kết quả, có nút về bản đồ, ngày ấy được tính là có học', r.cuoi && r.tinhNgay === 1, JSON.stringify([r.cuoi, r.tinhNgay]));
  p.dung('mỗi lần gặp đều được đếm, lịch ôn vẫn đúng', r.sau1.v === 4 && r.sau1.s === 2 && r.sau1.h === 0 && r.sau2.v === 5 && r.sau2.d === 3 && r.sau2.s === 2, JSON.stringify([r.sau1, r.sau2]));
}
async function baiCu(m) {
  const r = await m.js(`${DAU}
   const lay=async(id,i)=>{ const nd=await H.taiChang(id); return (await MH.chonCau({loai:'y',nd,y:nd.y[i]})).filter(m=>m.on).map(m=>m.ma+':'+m.cau.muc); }, ra={}, qua={h:1,den:'2020-01-01',d:1,s:0,v:1};
   k.y={}; k.cau={}; ra.chua=await lay('ps2',0); ra.dau=await lay('ps1',0); k.y={'ps1/b':{lan:1},'ps2/a':{lan:1}}; ra.chang=await lay('ps2',0); ra.y=await lay('ps2',1); ra.mach=await lay('pt1',0);
   k.cau={'ps2/a2':qua,'ps1/a7':qua,'ps1/b1':qua,'ps1/a3':qua}; ra.hen=await lay('ps2',0); k.cau=Object.fromEntries(['ps1/a7','ps1/a1','ps2/a8','ps2/a2','ps3/a1','ps3/b9','ps4/a2','ps4/b1'].map(x=>[x,qua])); const on=await MH.chonCau({loai:'on'}); ra.on=on.map(m=>m.cau.muc).join(''); return ra;`);
  p.dung('chưa học bài trước thì không hỏi bài trước', !r.chua.length && !r.dau.length && !r.mach.length, JSON.stringify(r));
  p.dung('đã học bài trước mà chưa câu nào đến hẹn: hỏi lại đúng một câu vừa sức của bài ngay trước', r.chang.length === 1 && /^ps1\/b\d:2$/.test(r.chang[0]) && r.y.length === 1 && /^ps2\/a\d:2$/.test(r.y[0]), JSON.stringify(r));
  p.dung('có câu đến hẹn ôn thì xen hai câu, không lấy của chính bài đang học', r.hen.length === 2 && r.hen.every((x) => x.startsWith('ps1/')), r.hen.join());
  p.dung('lượt ôn tám câu cũng từ dễ đến khó', r.on.length === 8 && r.on === [...r.on].sort().join(''), r.on);
}
const may = await Promise.all([0, 1, 2].map(async (i) => { const m = await c.may('m' + i, 1024, 768, app.url); await m.mo(); await m.kho({ tieng: false }); await m.mo(); return m; }));
await may[0].js(TRA_LOI); await lamLai(may[0]).catch((e) => p.hong(e.message)); await baiCu(may[0]).catch((e) => p.hong(e.message));
await Promise.all(may.map(async (m) => {
  while (viec.length) { const id = viec.shift(); try { const r = await m.js(mot(id)); ['luot', 'trung', 'chung', 'cau'].forEach((k) => { tom[k] += r[k]; }); r.o.forEach((v, i) => { tom.o[i] += v; }); r.hong.slice(0, 5).forEach(p.hong); } catch (e) { p.hong(id + ' ' + e.message); } }
  if (m.loi.length) p.hong('lỗi JS ' + m.loi[0]);
}));
await c.dong(); await app.tat(); p.xong(`Các lượt học, ${tom.luot} lượt, ${tom.cau} câu, ${tom.chung} câu gặp lại ở lượt kế, ${tom.trung} câu y hệt; đáp án đúng ở ô A, B, C, D: ${tom.o.join(', ')}`); process.exit();
