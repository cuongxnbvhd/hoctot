// Đoạn mã nạp vào trang để bộ thử tự trả lời câu hỏi: T.tra(true) đúng, T.tra(false) sai, T.kt() bấm Kiểm tra, T.nut('chữ') bấm nút, T.doc() bấm qua màn đọc bài nếu đang ở đó.
export const TRA_LOI = `
 const K=await import('/app/kho.js'), H=await import('/app/hoc-lieu.js'), D=(await import('/app/dang-cau/index.js')).default, dom=await import('/app/dom.js'), CT=await import('/app/cong-thuc.js');
 if(!window.T){
  for(const k of Object.keys(D)){ const v=D[k].ve; D[k].ve=(a,c,...b)=>{ window.cauNay=c; return v(a,c,...b); }; }
  const chuCua=(s)=>dom.chu('span',s).innerHTML, w=(ms)=>new Promise(r=>setTimeout(r,ms));
  const bam=(nut,s)=>{ const e=[...nut].find(b=>b.innerHTML===chuCua(s)&&!b.disabled); if(!e) throw new Error('không thấy nút '+s); e.click(); };
  const go=(s)=>[...s].forEach(c=>dispatchEvent(new KeyboardEvent('keydown',{key:c,bubbles:true})));
  window.T={ w, K, H,
   tra:(dung=true)=>{ const c=window.cauNay, q=(s)=>document.querySelectorAll(s);
     if(c.dang==='chon'){ const n=c.nhieu[0]; bam(q('.cac-lua .lua'),dung?c.dung:(n.c||n)); }
     else if(c.dang==='dien'){ const v=CT.tinh(c.dap); if(c.kieu==='phan-so'){ const [t,m]=dung?[v.t,v.m]:[v.t+1n,v.m+1n]; go(String(t).replace('-','')); if(t<0n)go('-'); go('/'); go(String(m)); } else { const s=dung?CT.raThapPhan(v):'99'; go(s.replace(/[-−]/,'')); if(/[-−]/.test(s))go('-'); } }
     else if(c.dang==='sap-xep'){ (dung?c.buoc:[c.buoc[0],...c.buoc.slice(1).reverse()]).forEach(b=>bam(q('.kho-buoc .lua'),b)); }
     else if(c.dang==='ghep'){ const [a,b]=q('.cot-ghep'); c.cap.forEach((p,i)=>{ bam(a.querySelectorAll('.lua'),p[0]); bam(b.querySelectorAll('.lua'),(dung?p:c.cap[(i+1)%c.cap.length])[1]); }); }
     else if(c.manh){ (dung?c.manh:c.thua?[c.thua[0].c,c.manh[0]]:[...c.manh].reverse()).forEach(m=>bam(q('.kho-manh .lua'),m)); }
     else { q('.bai-giai .lua')[dung?c.sai:(c.sai+1)%c.dong.length].click(); } },
   doc:()=>{ const b=document.querySelector('.doc-truoc~.chan-bai .nut.lon'); if(b) b.click(); },
   kt:()=>document.querySelector('.chan-bai .nut.lon').click(),
   nut:(t)=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(t)).click() };
 }`;
