// BÀI THI CUỐI NÚI: đề ra đúng khung, thi lại thì gặp câu khác; làm bài, bỏ qua, quay lại, tắt app giữa chừng, nộp, chấm điểm, xem lại; biển thi trên bản đồ.
//   node cong-cu/thu/thi.mjs [mã bài thi, như thi-td]
import { CHON, docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
import { TRA_LOI } from './tra-loi.mjs';
import { THI } from '../kiem-tra.js';
const p = phieu(), app = await moApp(), c = await mayTinh();
const mach = docJSON('mon.json').flatMap((mon) => docJSON(`${mon.thu_muc}/muc-luc.json`).mach).filter((m) => m.thi && (!CHON.length || CHON.includes(m.thi.id))), tom = { de: 0, chung: 0 };
const duSao = (m, sao = 1) => Object.fromEntries(m.chang.map((x) => [x.id, { sao }]));
const mo = async (ten, rong = 1024, cao = 768) => { const m = await c.may(ten, rong, cao, app.url); await m.mo(); return m; };

// Tám đề liền nhau của mỗi núi: đúng khung, từ dễ đến khó, không lặp; câu gặp lại ở đề sau phải khác
async function de(m, x) {
  const r = await m.js(`const {chonDe}=await import('/app/man-hinh/bai-thi.js'), H=await import('/app/hoc-lieu.js'), L=await import('/app/lich-on.js'), k=(await import('/app/kho.js')).kho();
   const nui=H.mach.find(m=>m.id==='${x.id}'), khung=(await H.taiChang(nui.thi.id)).de, ra={hong:[],chung:0,tong:[]}, noi=({cho,goi_y,giai,...r})=>JSON.stringify(r); let truoc=new Map(), dau=''; k.cau={};
   for(let lan=1;lan<=8;lan++){ const ds=await chonDe(nui), hong=(t)=>ra.hong.push('${x.id} đề '+lan+': '+t);
    const bai=(a)=>a.cau.nhom?'nghe':a.cau.doc?a.y.id:''; if(ds.some((a,i)=>i&&bai(a)!=='nghe'&&bai(a)===bai(ds[i-1])&&a.cau.muc<ds[i-1].cau.muc)) hong('không xếp từ dễ đến khó'); if(ds.filter(a=>a.cau.nhom).some((a,i)=>ds[i]!==a)) hong('bài nghe không nằm đầu đề'); if(new Set(ds.map(a=>a.ma)).size<ds.length) hong('một câu hỏi hai lần');
    const dem=[1,2,3].map(v=>ds.filter(a=>a.cau.muc===v).length); if(dem.join()!=='${THI.join()}') hong('độ khó '+dem);
    khung.forEach((h,i)=>{ const cua=ds.filter(a=>h.tu.some(t=>t===a.chang.id||t===a.chang.id+'/'+a.y.id)); h.cau.forEach((n,v)=>{ if(n&&cua.filter(a=>a.cau.muc===v+1).length<n) hong('hàng '+(i+1)+' thiếu câu mức '+(v+1)); }); });
    const nay=new Map(ds.map(a=>[a.ma,noi(a.cau)])); nay.forEach((v,ma)=>{ if(truoc.has(ma)){ ra.chung++; if(truoc.get(ma)===v) hong(ma+' y hệt đề trước'); } }); const thuTu=ds.map(a=>a.ma).join(); if(thuTu===dau) hong('thứ tự y hệt đề trước'); dau=thuTu; truoc=nay; ds.forEach(a=>L.ghiCau(a.ma,true)); }
   return ra;`);
  tom.de += 8; tom.chung += r.chung; r.hong.slice(0, 6).forEach(p.hong);
}

const cau = (m) => m.js(`return {so:document.querySelector('.dai-cau [aria-current]').textContent, xong:document.querySelectorAll('.dai-cau .xong').length, chu:document.querySelector('.than-cau').innerText, de:document.querySelector('.de').innerText}`);
const thiDat = (m) => m.js(`return JSON.parse(localStorage.getItem('hoctot.v1'))`), do_ = (m) => m.js(`return localStorage.getItem('hoctot.thi')`);

async function lamBai(x) {
  const m = await mo('làm bài ' + x.id); await m.kho({ tieng: false, chang: duSao(x), mach: x.id, met: 40 }); await m.mo(); await m.js(TRA_LOI); const n = THI.reduce((a, b) => a + b);
  p.dung(x.id + ': qua mọi chặng thì việc tiếp theo là bài thi', /Bài thi lên đỉnh núi/i.test(await m.js(`return document.querySelector('.viec-tiep').innerText`)));
  await m.nut('Vào thi'); p.dung(x.id + ': có tấm nói luật thi', /mỗi câu 0,5 điểm/.test(await m.js(`return document.querySelector('.nen-mo .tam')?.innerText||''`))); await m.js(`[...document.querySelectorAll('.nen-mo .nut')].at(-1).click()`); await m.doi(`!!document.querySelector('.dai-cau')`);
  // Đề mở đầu bằng bài nghe mấy câu cùng màn (Núi 6 Tiếng Anh): d là số câu ấy, làm đúng cả trước khi thử
  const o = (i) => `document.querySelectorAll('.dai-cau button')[${i}].click();`, dau = []; let d = 0;
  for (let k; (k = await m.js(`${o(d)}return document.querySelectorAll('.the-cau').length`)); d += k) dau.push(d);      // đề có thể mở đầu bằng hai bài nghe
  const C = (i) => String(d + i); await m.js(o(0));
  p.dung(x.id + `: đủ ${n} câu, không có nút Gợi ý`, (await m.js(`return document.querySelectorAll('.dai-cau button').length`)) === n && !/Gợi ý|Ghi nhớ/.test(await m.chu()));
  // Vào xem rồi ra ngay thì không tính là đang làm dở
  await m.js(`T.nut('Câu tiếp')`); p.dung(x.id + ': chưa trả lời câu nào thì chưa lưu bài dở', !(await do_(m))); await m.js(o(0)); for (const i of dau) await m.js(`${o(i)}T.tra(true)`); await m.js(o(d));
  // Trả lời sai câu 1, bỏ qua câu 2, làm đúng các câu còn lại
  await m.js(`T.tra(false);`); const c1 = await cau(m); await m.js(`T.kt();T.kt();T.tra(true);`); const c3 = await cau(m);
  p.dung(x.id + ': bỏ qua được câu 2, không báo đúng sai', c3.so === C(3) && c3.xong === d + 2 && !(await m.js(`return !!document.querySelector('.chan-bai.dung,.chan-bai.chua,.lua.dung,.lua.sai')`)), JSON.stringify(c3));
  await m.js(o(d)); const lai = await cau(m); p.dung(x.id + ': quay lại câu 1 thấy đúng bài đã làm', lai.chu === c1.chu && lai.de === c1.de && lai.xong === d + 2, JSON.stringify([c1, lai]));
  await m.js(`document.querySelector('.dau-bai .nut-tron').click()`); p.dung(x.id + ': thoát giữa chừng thì hỏi lại', /Nghỉ giữa chừng/.test(await m.chu())); await m.js(`T.nut('Nghỉ')`); await m.doi(`!!document.querySelector('.ban-do')`);
  await m.mo(); await m.js(TRA_LOI); p.dung(x.id + ': mở lại app thì mời làm tiếp', /Làm tiếp bài thi/i.test(await m.js(`return document.querySelector('.viec-tiep').innerText`)) && /làm dở/.test(await m.js(`return document.querySelector('.dich').innerText`)));
  await m.js(`document.querySelector('.viec-tiep .nut').click()`); await m.doi(`!!document.querySelector('.dai-cau')`); const tiep = await cau(m); p.dung(x.id + ': làm tiếp đúng câu, đúng đề, giữ bài đã làm', tiep.so === C(1) && tiep.xong === d + 2 && tiep.chu === c1.chu && tiep.de === c1.de, JSON.stringify([c1, tiep]));
  for (let i = d + 3; i < n; i++) await m.js(`${o(i)}T.tra(true)`);
  await m.js(`T.nut('Nộp bài')`); let t = await m.js(`return document.querySelector('.nen-mo').innerText`); p.dung(x.id + `: nộp thiếu thì nhắc đúng câu ${C(2)}`, t.includes(`Em chưa làm câu ${C(2)}.`), t);
  // Máy hết chỗ đúng lúc nộp: báo rõ, bài dở còn nguyên, nộp lại thì chỉ tính một lần (điểm, mét, lịch ôn soát ngay dưới)
  const truocNop = await m.js(`return localStorage.getItem('hoctot.v1').length`), doTruoc = JSON.parse(await do_(m)).hang.length; await m.js(`window.goc=Storage.prototype.setItem;Storage.prototype.setItem=function(a,b){if(a==='hoctot.v1'&&String(b).length>${truocNop})throw new DOMException('đầy','QuotaExceededError');return window.goc.call(this,a,b)}`);
  for (const nut of ['Vẫn nộp', 'Nộp lại']) { await m.js(`T.nut('${nut}')`); await W(200); p.dung(`${x.id}: máy hết chỗ, bấm ${nut} thì báo rõ, giữ bài dở`, /Máy hết chỗ/.test(await m.js(`return (document.querySelector('.nen-mo')||{innerText:''}).innerText`)) && !(await m.js(`return !!document.querySelector('.diem-thi')`)) && JSON.parse((await do_(m)) || '{"hang":[]}').hang.length === doTruoc && !((await thiDat(m)).thi || {})[x.id]); }
  await m.js(`Storage.prototype.setItem=window.goc;T.nut('Nộp lại')`); await m.doi(`!!document.querySelector('.diem-thi')`); t = await m.js(`return document.querySelector('.noi-dung').innerText`); let k = await thiDat(m);
  p.dung(x.id + ': sai một câu, bỏ một câu thì được 9 điểm', /^9\s*điểm/.test(t) && /18\/20/.test(t) && /Nên xem lại/i.test(t) && k.thi[x.id].cao === 9 && k.met === 220, t + JSON.stringify(k.thi));
  p.dung(x.id + ': hai câu ấy vào lịch ôn ngày mai, bài dở đã xoá', Object.values(k.cau).filter((y) => y.s === 1 && y.h === 0).length === 2 && Object.keys(k.cau).length === n && !(await do_(m)));
  await m.js(`T.nut('Xem lại bài')`); t = await m.js(`return document.querySelector('.lam-bai').innerText`); p.dung(x.id + ': xem lại bài có lời giải, tô câu đúng câu sai', /làm sai/i.test(t) && /Lời giải/i.test(t) && (await m.js(`return document.querySelectorAll('.dai-cau .dung').length+','+document.querySelectorAll('.dai-cau .sai').length`)) === '18,2', t);
  const hong = await m.js(`const r=[];for(const b of document.querySelectorAll('.dai-cau button')){b.click();const k=document.querySelector('.giua');if(k.scrollWidth>k.clientWidth+1||/undefined|NaN|\\[object/.test(document.body.innerText)||!document.querySelector('.o-loi-giai,.the-nghe .loi-nghe')||[...document.querySelectorAll('.than-cau .lua')].some(e=>!e.disabled))r.push(b.textContent)}return r.join()`); p.dung(x.id + ': xem lại đủ 20 câu, không câu nào hỏng', !hong, hong);
  // Thi lại, đúng hết thì 10 điểm; điểm cao nhất được giữ khi lần sau thấp hơn
  await m.js(`location.hash='#/'`); await m.doi(`!!document.querySelector('.ban-do')`); await m.js(`location.hash='#/hoc/thi/${x.id}'`); await m.doi(`!!document.querySelector('.dai-cau')&&!document.querySelector('.dai-cau .dung')`);
  for (let i = 0; i < n; i++) if (dau.includes(i) || i >= d) await m.js(`${o(i)}T.tra(true)`);
  await m.js(`T.nut('Nộp bài')`); await m.js(`[...document.querySelectorAll('.nen-mo .nut')].at(-1).click()`); await m.doi(`!!document.querySelector('.diem-thi')`); t = await m.js(`return document.querySelector('.noi-dung').innerText`); k = await thiDat(m);
  p.dung(x.id + ': thi lại làm đúng hết thì 10 điểm', /^10\s*điểm/.test(t) && /tuyệt đối/i.test(t) && k.thi[x.id].cao === 10 && k.thi[x.id].ds.map((d) => d.diem).join() === '9,10', t + JSON.stringify(k.thi));
  await m.js(`location.hash='#/'`); await m.doi(`!!document.querySelector('.ban-do')`); p.dung(x.id + ': biển trên đỉnh ghi điểm cao nhất', /10 điểm/.test(await m.js(`return document.querySelector('.dich').innerText`)));
  p.dung(x.id + ': làm bài không lỗi JS', !m.loi.length, m.loi[0]);
  await m.dong();
}

// Biển thi trên bản đồ: chưa đủ sao thì khoá; ở mọi cỡ màn, biển không đè sao la, tên chặng, nhãn lớp, không tràn mép
async function bien([rong, cao]) {
  for (const x of mach) {
    const m = await mo(`biển ${x.id} ${rong}`, rong, cao);
    for (const [ten, dl] of [['khoá', { chang: { [x.chang[0].id]: { sao: 1 } } }], ['sắp tới', { chang: Object.fromEntries(Object.entries(duSao(x)).slice(0, -1)) }], ['mở', { chang: duSao(x) }], ['đã thi', { chang: duSao(x, 3), thi: { [x.id]: { cao: 8.5, ds: [{ ngay: '2026-01-02', diem: 7 }, { ngay: '2026-01-05', diem: 8.5 }] } } }]]) {
      await m.kho({ tieng: false, mach: x.id, ma: '2580', ...dl }); await m.mo(); await m.js(`document.querySelector('.ban-do').scrollTop=0`);
      const r = await m.js(`const o=e=>e.getBoundingClientRect(), b=o(document.querySelector('.dich')), k=o(document.querySelector('.ban-do')); return [...document.querySelectorAll('.ban-dong-hanh,.cot-moc,.ten-tram,.nhan-lop')].filter(e=>{const a=o(e);return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}).map(e=>e.className).join()+(b.left<k.left||b.right>k.right?' biển lòi mép':'')`); if (r) p.hong(`${m.ten}, ${ten}: biển đè lên ${r}`);
      await m.chup(`thi-ban-do-${x.id}-${rong}-${ten.replace(/\W+/g, '')}.png`);
      await m.js(`document.querySelector('.dich').click()`); const t = await m.js(`return document.querySelector('.nen-mo').innerText`); if (['khoá', 'sắp tới'].includes(ten) ? !/chưa mở/.test(t) || /Vào thi/.test(t) : !/Vào thi|Thi lại/.test(t)) p.hong(`${m.ten}, ${ten}: chạm biển thấy sai: ${t}`); const tr = await m.tran(); if (tr) p.hong(`${m.ten}, ${ten}: tấm nổi tràn ${tr}`);
    }
    await m.chup(`thi-luat-${x.id}-${rong}.png`); await m.js(`document.querySelector('.nen-mo').remove();location.hash='#/hoc/thi/${x.id}'`); await m.doi(`!!document.querySelector('.dai-cau')`); let tr = await m.tran() || await m.js(`return [...document.querySelectorAll('.dai-cau button')].some(b=>b.clientWidth<26||b.scrollWidth>b.clientWidth)?'dải số câu bị bẹp':''`); if (tr) p.hong(`${m.ten}: màn thi tràn ${tr}`); await m.chup(`thi-lam-${x.id}-${rong}.png`);
    await m.mo('#/phu-huynh/bai-hoc'); await m.ma('2580'); await m.doi(`!!document.querySelector('.hang-nui')`); await m.js(`const b=document.querySelector('[data-nui="${x.id}"]');if(b.getAttribute('aria-expanded')==='false')b.click()`); await m.doi(`!!document.querySelector('.cac-chang .thi')`); const t = await m.js(`return document.querySelector('.cac-chang .thi.xong')?.innerText||''`); if (!/8,5 điểm/.test(t)) p.hong(`${m.ten}: trang phụ huynh chưa thấy điểm thi: ${t}`); tr = await m.tran(); if (tr) p.hong(`${m.ten}: phụ huynh tràn ${tr}`); await m.js(`document.querySelector('.cac-chang .thi.xong').scrollIntoView({block:'center'})`); await m.chup(`thi-phu-huynh-${x.id}-${rong}.png`);
    // Màn kết quả: leo tới đâu thì sao la cũng nằm trong khung, không che biển tên núi. Màn này như nhau ở mọi núi nên mỗi cỡ màn xem một lần
    if (x === mach[0]) for (const met of [0, 150, 640]) { await m.js(`const K=await import('/app/kho.js'),R=await import('/app/man-hinh/ket-qua.js'),g=document.createElement('div');K.kho().met=${met}+60;R.manKetQua(document.getElementById('man'),{metDau:${met},dau:null,vui:false,tieuDe:'Thử',loiNhan:'',dung:[1,1,''],xemLai:[],nut:g})`); await W(2100);
      const r = await m.js(`const o=e=>e.getBoundingClientRect(),k=o(document.querySelector('.canh-ket-qua')),s=o(document.querySelector('.canh-ket-qua > .nhan-vat')),b=o(document.querySelector('.bien-nui'));return s.top<b.bottom-1&&s.left<b.right&&s.right>b.left?'che biển tên núi':s.top<k.top||s.bottom>k.bottom+1?'ra ngoài khung':''`); if (r) p.hong(`${m.ten}: màn kết quả lúc ${met} m, sao la ${r}`); }
    if (m.loi.length) p.hong(`${m.ten} lỗi JS ${m.loi[0]}`);
    console.log(`     ${m.ten}: đã xem bản đồ, màn thi, trang phụ huynh`); await m.dong();
  }
}
const doiLam = [...mach], lam = async () => { while (doiLam.length) { const x = doiLam.shift(); await lamBai(x).catch((e) => p.hong(e.message)); } };
const m = await mo('ra đề'); await m.kho({ tieng: false }); await m.mo();
await Promise.all([(async () => { for (const x of mach) await de(m, x); })(), ...[[1024, 768], [768, 1024], [390, 844], [1440, 900]].map(bien), lam(), lam(), lam()].map((v) => v.catch((e) => p.hong(e.message))));
await c.dong(); await app.tat(); p.xong(`Bài thi, ${tom.de} đề, ${tom.chung} câu gặp lại ở đề kế, đều đã đổi`); process.exit();
