// Đoạn mã nạp vào trang để bộ thử tự trả lời câu hỏi: T.tra(true) đúng, T.tra(false) sai, T.kt() bấm Kiểm tra, T.nut('chữ') bấm nút, T.doc() bấm qua màn đọc bài nếu đang ở đó, bài mấy phần cũng qua hết.
// Bài nghe nhiều câu cùng màn thì T.tra trả lời hết mọi thẻ câu đang mở.
// T.moCau(nd, y, câu) mở lượt học chỉ có đúng câu ấy (hay mấy câu của một bài nghe); T.cauMay(nd, y) là các câu luyện từ máy tự ra (môn Tiếng Anh), từ nào cũng đủ năm nấc.
export const TRA_LOI = `
 const K=await import('/app/kho.js'), H=await import('/app/hoc-lieu.js'), D=(await import('/app/dang-cau/index.js')).default, dom=await import('/app/dom.js'), CT=await import('/app/cong-thuc.js'), CC=await import('/app/cau-chu.js'), LT=await import('/app/luyen-tu.js'), MHoc=await import('/app/man-hinh/luot-hoc.js');
 if(!window.T){
  for(const k of Object.keys(D)){ const v=D[k].ve; D[k].ve=(a,c,...b)=>{ window.cauNay=c; a.cauThu=c; return v(a,c,...b); }; }
  const chuCua=(s)=>dom.chu('span',s).innerHTML, w=(ms)=>new Promise(r=>setTimeout(r,ms));
  const bam=(nut,s)=>{ const e=[...nut].find(b=>b.innerHTML===chuCua(s)&&!b.disabled); if(!e) throw new Error('không thấy nút '+s); e.click(); };
  const go=(s)=>[...s].forEach(c=>dispatchEvent(new KeyboardEvent('keydown',{key:c,bubbles:true})));
  window.T={ w, K, H,
   tra:(dung=true,vung=document,c=window.cauNay)=>{ const q=(s)=>vung.querySelectorAll(s);
     if(vung===document&&q('.the-cau').length) return q('.the-cau:not(.dung):not(.sai)').forEach((t)=>{ t.click(); const k=t.querySelector('.than-cau').cauThu, con=[...t.querySelectorAll('.lua')].filter(e=>!e.disabled); if(!dung&&con.length) (con.find(e=>e.innerHTML!==chuCua(k.dung))||con[0]).click(); else T.tra(dung,t,k); });
     if(c.dang==='chon'){ const n=c.nhieu[0]; bam(q('.cac-lua .lua'),dung?c.dung:(n.c||n)); }
     else if(c.dang==='dien'&&c.kieu==='cap'){ c.dap.split(';').forEach((s,i)=>{ const v=dung?CT.raThapPhan(CT.tinh(s)):'99'; if(i) go(';'); go(v.replace(/[-−]/,'')); if(/[-−]/.test(v))go('-'); }); }
     else if(c.dang==='dung-sai') c.cac_y.forEach((y,i)=>q('.bon-y > div')[i].querySelectorAll('button')[y.dung===(dung||i>0)?0:1].click());
     else if(c.dang==='dien'){ const v=CT.tinh(c.dap); if(c.kieu==='phan-so'){ const [t,m]=dung?[v.t,v.m]:[v.t+1n,v.m+1n]; go(String(t).replace('-','')); if(t<0n)go('-'); go('/'); go(String(m)); } else { const s=dung?CT.raThapPhan(v):CT.raThapPhan(v)==='99'?'98':'99'; go(s.replace(/[-−]/,'')); if(/[-−]/.test(s))go('-'); } }
     else if(c.dang==='sap-xep'){ (dung?c.buoc:[c.buoc[0],...c.buoc.slice(1).reverse()]).forEach(b=>bam(q('.kho-buoc .lua'),b)); }
     else if(c.dang==='ghep'){ const [a,b]=q('.cot-ghep'); c.cap.forEach((p,i)=>{ bam(a.querySelectorAll('.lua'),p[0]); bam(b.querySelectorAll('.lua'),(dung?p:c.cap[(i+1)%c.cap.length])[1]); }); }
     else if(c.manh){ (dung?c.manh:c.thua?[c.thua[0].c,c.manh[0]]:[...c.manh].reverse()).forEach(m=>bam(q('.kho-manh .lua'),m)); }
     else if(c.dang==='go-chu') go(dung?CC.moiDap(c)[0].toLowerCase():'zzz');
     else if(c.dang==='xep-chu'){ for(const x of dung?c.tu:[...c.tu].reverse()) bam(q('.quan-cai .phim'),x); }
     else if(c.dang==='dien-khung'){ c.dap.forEach((_,i)=>bam(q('.khung-tu .lua'),c.dap[dung?i:(i+1)%c.dap.length])); }
     else if(c.trong_cau){ const b=q('.cau-loi button'); b[dung?c.sai:(c.sai+1)%b.length].click(); }
     else if(c.dong) { q('.bai-giai .lua')[dung?c.sai:(c.sai+1)%c.dong.length].click(); } },
   moCau:async(nd,y,cau)=>{ const {cau:het,giang}=y; y.cau=[].concat(cau); if(giang) y.giang=giang.map(({tu,...n})=>n); K.kho().cau={}; K.kho().y={}; if(window.dang) window.dang.dung();
     try { window.dang=await MHoc.manHoc(document.getElementById('man'),{loai:'y',idChang:nd.id,idY:y.id}); } finally { y.cau=het; if(giang) y.giang=giang; } if(giang) T.nut('Bỏ qua'); return window.dang; },
   cauMay:(nd,y)=>{ const ds=LT.tuCuaY(y); return ds.flatMap(w=>[[1,0],[2,0],[3,0],[4,0],[4,2],[5,0],[5,1]].map(([nac,lan])=>LT.cauTu(w,ds,nac,lan))).concat(ds.length?LT.luotTu(nd,y,[],0).filter(m=>m.tu).map(m=>m.cau):[]); },
   doc:()=>{ for(let i=0,b;i<9&&(b=document.querySelector('.doc-truoc~.chan-bai .nut.lon'));i++){ b.disabled=false; b.click(); } },
   kt:()=>document.querySelector('.chan-bai .nut.lon').click(),
   nut:(t)=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(t)).click() };
 }`;
