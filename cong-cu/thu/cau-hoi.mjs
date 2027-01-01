// CÂU HỎI: dựng từng câu và mọi câu thay của nó, trả lời đúng phải được chấm đúng, trả lời sai thì xem hết gợi ý tới lời giải.
// Đo tràn ngang ở mọi trạng thái, đếm câu phải cuộn dọc.
//   node cong-cu/thu/cau-hoi.mjs [--co=1024x768] [mã chặng...]
import { CHON, CO, cacChang, mayTinh, moApp, phieu } from './dk.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const [rong, cao] = CO, p = phieu(), app = await moApp(), c = await mayTinh();
const viec = cacChang(CHON, true).map((d) => d.id), ra = { cau: 0, cuon: 0, max: 0 };
const mot = (id) => `
 const {cacBan}=await import('/app/tao-cau.js'), ra={cau:0,hong:[],cuon:0,max:0};
 const xet=(ten)=>{ const k=document.querySelector('.giua')||document.querySelector('.doc-truoc'), loi=[]; if(k.scrollWidth>k.clientWidth+1) loi.push('cả khung');
   k.closest('.lam-bai').querySelectorAll('.to-bai,.to-bai li>span,.lua,.de,.goi-y li,.o-loi-giai,.bong-noi,.dap-so,.sua-lai,.hinh-de,.cau-go,.phim-chu,.dap-chu,.o-cai,.quan-cai,.khung-tu,.doan-dien,.cau-loi,.cau-goc,.loi-nghe,.khung-nghe,.the-nghe,.the-cau,.viec-nghe').forEach(e=>{ const b=e.getBoundingClientRect(); if(b.right>innerWidth+1||e.scrollWidth>e.clientWidth+2) loi.push(e.className||e.tagName);
     e.querySelectorAll('.ct').forEach(x=>{ const cb=x.getBoundingClientRect(); if(cb.right>b.right+1||cb.left<b.left-1) loi.push('công thức trong '+(e.className||e.tagName)); }); });
   const pc=document.querySelector('.chan-bai'); if(pc.scrollWidth>pc.clientWidth+1) loi.push('chân bài');
   if(loi.length) ra.hong.push(ten+' tràn ngang: '+[...new Set(loi)].join(', '));
   const la=document.body.innerText.match(/\\b(null|undefined|NaN)\\b|\\[object|__|\\*\\*|~~/); if(la) ra.hong.push(ten+' có chữ lạ '+la[0]); };
 const nd=await T.H.taiChang('${id}');
 for(const y of nd.y){ for(const [so,c] of [...y.cau.flatMap(q=>cacBan(q).map((b,i)=>[i,b])),...T.cauMay(nd,y).map(c=>[0,c])]){ for(const dung of [true,false]){
   await T.moCau(nd,y,c); const ten='${id}/'+c.id+(so?' bản '+(so+1):'')+' ('+c.dang+')'; xet(ten); T.doc(); xet(ten);
   const k=document.querySelector('.giua'), du=k.scrollHeight-k.clientHeight, nut=()=>document.querySelector('.chan-bai .nut.lon');
   if(dung&&c.dang==='go-chu'&&du>2&&innerWidth>=768) ra.hong.push(ten+' bàn phím khuất '+du+' điểm, rút ngắn đề');
   if(dung){ ra.cau++; if(du>2){ ra.cuon++; ra.max=Math.max(ra.max,du); } T.tra(true); xet(ten+' đã chọn'); T.kt(); xet(ten+' đúng'); if(!document.querySelector('.chan-bai.dung')) ra.hong.push(ten+' trả lời đúng mà không được chấm đúng'); }
   else for(let q=0;q<4&&nut().textContent==='Kiểm tra';q++){ try{ T.tra(false); }catch(e){} if(nut().disabled){ const l=[...document.querySelectorAll('.than-cau .lua')].find(e=>!e.disabled); if(l) l.click(); } if(nut().disabled) break; T.kt(); xet(ten+' sai'); }
   } }
  // Bài nghe nhiều câu: mở cả bài như em học, mọi bản của bài
  for(const nhom of Object.keys(y.nhom||{})){ const cau=y.cau.filter(q=>q.nhom===nhom).map(q=>cacBan(q)); for(let v=0;v<cau[0].length;v++) for(const dung of [true,false]){
   const ten='${id}/'+y.id+' bài nghe '+nhom+(v?' bản '+(v+1):''), nut=()=>document.querySelector('.chan-bai .nut.lon');
   await T.moCau(nd,y,cau.map(q=>q[v])); xet(ten); if(document.querySelectorAll('.the-cau').length!==cau.length) ra.hong.push(ten+' không đủ thẻ câu');
   if(!document.querySelector('.the-nghe')||document.querySelector('.loi-nghe')) ra.hong.push(ten+' chưa làm đã hiện lời');
   for(let q=0;q<3&&nut().textContent==='Kiểm tra';q++){ T.tra(dung); xet(ten+' đã trả lời'); if(nut().disabled) break; T.kt(); xet(ten+(dung?' đúng':' sai')); }
   if(!document.querySelector('.the-nghe .loi-nghe')||nut().textContent==='Kiểm tra') ra.hong.push(ten+' làm xong mà chưa hiện lời');
   if((dung||cau[0][v].dang!=='chon'||cau[0][v].nhieu.length>1)&&document.querySelectorAll('.the-cau.'+(dung?'dung':'sai')).length!==cau.length) ra.hong.push(ten+' chấm lệch'); } } }
 return ra;`;
await Promise.all([0, 1, 2].slice(0, viec.length).map(async (k) => {
  const m = await c.may('m' + k, rong, cao, app.url); await m.mo(); await m.kho({ tieng: false }); await m.mo(); await m.js(TRA_LOI);
  while (viec.length) { const id = viec.shift(); try { const r = await m.js(mot(id)); ra.cau += r.cau; ra.cuon += r.cuon; ra.max = Math.max(ra.max, r.max); r.hong.forEach(p.hong); } catch (e) { p.hong(id + ' ' + e.message); } }
  if (m.loi.length) p.hong('lỗi JS ' + m.loi[0]);
}));
await c.dong(); await app.tat(); p.xong(`Câu hỏi ${rong}x${cao}, ${ra.cau} câu, ${ra.cuon} câu phải cuộn (nhiều nhất ${ra.max} điểm)`); process.exit();
