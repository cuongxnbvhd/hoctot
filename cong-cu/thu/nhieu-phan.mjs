// BÀI ĐỌC CHIA NHIỀU PHẦN: đọc xong phần này mới sang phần sau, câu hỏi mở đúng phần có câu trả lời, lật phần khác được, làm xong thì đoạn ấy sáng lên; bài thi thì không mở sẵn phần có câu trả lời, xem lại mới mở; bài một phần vẫn như cũ.
//   node cong-cu/thu/nhieu-phan.mjs
// Mượn một ý có bài đọc rồi thay bài và câu hỏi ngay trong trang thử, không đụng file nội dung.
import { docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), dung = p.dung, app = await moApp(), c = await mayTinh(), ID = 'dh1', y0 = docJSON(docJSON('mon.json').find((m) => m.thu_muc === 'van').thu_muc + '/' + docJSON('van/muc-luc.json').mach.flatMap((m) => m.chang).find((x) => x.id === ID).file).y.find((y) => y.bai);
const van = { ten: 'Bài thử dài', tg: 'Người viết', doan: Array.from({ length: 9 }, (_, i) => `Đoạn văn số ${i + 1} có chữ${i === 4 ? ' khó giữa' : ''}. ` + 'Câu này nối cho dài thêm một chút nữa. '.repeat(9)), phan: [{ ten: 'Mở đầu', tu: 1 }, { ten: 'Ở giữa', tu: 4 }, { ten: 'Kết thúc', tu: 7 }], chu: [['khó giữa', 'nghĩa giữa'], ['Đoạn văn', 'nghĩa chung']] };
const tho = { ten: 'Thơ thử', tho: true, doan: Array.from({ length: 19 }, (_, i) => (i % 5 === 4 ? '' : `Dòng thơ ${i - Math.floor(i / 5) + 1} dài vừa một câu`)), phan: [{ ten: 'Khổ đầu', tu: 1 }, { ten: 'Khổ sau', tu: 9 }] };
const van8 = { ...van, ten: 'Bài thử tám phần có tên dài', doan: van.doan.slice(0, 8), chu: [], phan: Array.from({ length: 8 }, (_, i) => ({ ten: 'Phần ' + (i + 1), tu: i + 1 })) };
const cau = (n, doc) => ({ id: 'q' + n, muc: n < 3 ? 1 : 2, dang: 'chon', de: 'Câu thử ' + n, doc, dung: 'Đúng', nhieu: ['Sai một', 'Sai hai', 'Sai ba'], goi_y: 'Gợi ý', giai: ['Lời giải'], khac: [] });
const DAT = (b, cs) => `${TRA_LOI}; const nd=await H.taiChang('${ID}'), y=nd.y.find(y=>y.id==='${y0.id}'); y.bai=${JSON.stringify(b)}; delete y.viet; y.giang=y.giang.map(({tu,...n})=>n); y.cau=${JSON.stringify(cs)};`;
const TT = `const q=(s)=>document.querySelector(s), ds=(s)=>[...document.querySelectorAll(s)]; return {phan:q('.to-bai header small')?.textContent, ten:q('.ten-phan')?.textContent, so:ds('.to-bai li:not(.cach)>b').map(e=>e.textContent).join(), nut:ds('.hang-phan button').map(e=>(e.getAttribute('aria-current')?'[':'')+(e.disabled?'x':'o')+(e.classList.contains('co')?'!':'')).join(' '), kho:ds('.chu-kho dt').map(e=>e.textContent).join(), chan:q('.chan-bai .nut.lon')?.textContent, sang:ds('.to-bai li.sang>b').map(e=>e.textContent).join(), tg:!!q('.to-bai .tac-gia'), cuon:q('.to-bai')?.scrollTop, trong:(()=>{const l=q('.to-bai li.sang'),k=q('.to-bai');if(!l)return null;const a=l.getBoundingClientRect(),b=k.getBoundingClientRect(),d=k.querySelector('header').getBoundingClientRect();return a.top>=Math.max(b.top,d.bottom)-1&&a.top<b.bottom-20})(), hang:(()=>{const n=ds('.hang-phan button').map(e=>e.getBoundingClientRect());return n.length>0&&n.every(x=>Math.abs(x.top-n[0].top)<2&&x.width>=24&&x.height>=40&&x.right<=q('.to-bai').getBoundingClientRect().right-4)})(), conCho:(()=>{const k=q('.to-bai');if(!k)return 0;const d=k.querySelector('header').getBoundingClientRect(),b=k.getBoundingClientRect(),dinh=getComputedStyle(k.querySelector('header')).position==='sticky';return Math.round(b.height-(dinh?d.height:0))})()}`;
await Promise.all([[1024, 768], [768, 1024], [390, 844], [844, 390]].map(async ([rong, cao]) => {
  const m = await c.may(`${rong}x${cao}`, rong, cao, app.url), T = `${rong}x${cao} `, tt = () => m.js(TT), sao = (k, x) => dung(T + k, x, JSON.stringify(m.cuoi)), xem = async (k, f) => { m.cuoi = await tt(); sao(k, f(m.cuoi)); };
  try {
    await m.mo(); await m.kho({ tieng: false }); await m.mo();
    // Lần đầu đọc
    await m.js(DAT(van, [cau(1, [5]), cau(2, [8]), cau(3, [2, 9])]) + `K.kho().y={};K.kho().cau={};window.dang=await MHoc.manHoc(document.getElementById('man'),{loai:'y',idChang:'${ID}',idY:'${y0.id}'});T.nut('Bỏ qua')`);
    await m.doi(`!!document.querySelector('.doc-truoc')`);
    await xem('lần đầu chỉ mở phần 1', (t) => t.phan === 'Phần 1 trên 3' && t.ten === 'Phần 1. Mở đầu' && t.so === '1,2,3' && t.nut === '[o x x' && /phần 2/.test(t.chan) && t.kho === 'Đoạn văn' && !t.tg);
    dung(T + 'màn đọc không tràn', !(await m.tran()), await m.tran()); await m.chup(`nhieu-phan-1-${rong}.png`);
    await m.js(`document.querySelector('.to-bai').scrollTop=120`); await m.nut('Đọc tiếp phần 2'); await W(80);
    await xem('sang phần 2 thì về đầu phần, số đoạn đếm tiếp', (t) => t.so === '4,5,6' && t.nut === 'o [o x' && t.cuon === 0 && /phần 3/.test(t.chan) && t.kho === 'khó giữa,Đoạn văn');
    await m.js(`document.querySelectorAll('.hang-phan button')[0].click()`); await xem('lật lại phần 1 được, nút vẫn mời đọc tiếp', (t) => t.nut === '[o o x' && /phần 2/.test(t.chan));
    await m.nut('Đọc tiếp phần 2'); await m.nut('Đọc tiếp phần 3'); await xem('phần cuối: hết chỗ khoá, có tên tác giả, nút đổi lời', (t) => t.nut === 'o o [o' && t.chan === 'Em đọc xong rồi' && t.tg);
    await m.nut('Em đọc xong rồi'); await m.doi(`!!document.querySelector('.hai-nua')`); await W(80);
    // Trả lời
    await xem('câu 1 mở đúng phần 2', (t) => t.so === '4,5,6' && t.nut === 'o [o o' && !t.sang); dung(T + 'màn trả lời không tràn', !(await m.tran()), await m.tran()); await m.chup(`nhieu-phan-2-${rong}.png`);
    await m.js(`document.querySelectorAll('.hang-phan button')[2].click()`); await xem('đang trả lời vẫn lật được sang phần 3', (t) => t.so === '7,8,9');
    await m.js(`T.tra(true);T.kt()`); await W(200); await xem('làm xong thì về phần 2, đoạn 5 sáng lên và nằm trong khung', (t) => t.so === '4,5,6' && t.sang === '5' && t.trong && t.nut === 'o [o! o'); await m.chup(`nhieu-phan-3-${rong}.png`);
    await m.js(`T.kt()`); await W(200); await xem('câu 2 mở đúng phần 3', (t) => t.so === '7,8,9' && !t.sang);
    await m.js(`T.tra(true);T.kt()`); await W(200); await m.js(`T.kt()`); await W(200); await xem('câu 3 cần đoạn 2 và 9: đang ở phần 3 có đoạn 9 thì để yên', (t) => t.so === '7,8,9');
    await m.js(`T.tra(true);T.kt()`); await W(200); await xem('câu trả lời ở hai phần: cả hai số đều được viền', (t) => t.nut === 'o! o [o!' && t.sang === '9' && t.trong);
    await m.js(`document.querySelectorAll('.hang-phan button')[0].click()`); await xem('lật về phần 1 thấy đoạn 2 cũng sáng', (t) => t.sang === '2');
    // Học lại: mở hết các phần. Thơ: dòng đánh số liền, không đếm dòng trống
    await m.js(DAT(tho, [cau(1, [10]), cau(3, [])]) + `window.dang.dung();K.kho().y={'${ID}/${y0.id}':{lan:1,tot:1}};window.dang=await MHoc.manHoc(document.getElementById('man'),{loai:'y',idChang:'${ID}',idY:'${y0.id}'});if([...document.querySelectorAll('button')].some(b=>/Bỏ qua/.test(b.textContent)))T.nut('Bỏ qua')`);
    await m.doi(`!!document.querySelector('.doc-truoc')`); await xem('ý đã học: phần nào cũng mở sẵn', (t) => t.nut === '[o o' && t.chan === 'Em đọc xong rồi' && t.so === '1,2,3,4,5,6,7,8');
    await m.nut('Em đọc xong rồi'); await W(200); await xem('thơ: dòng 10 nằm ở phần 2', (t) => t.so === '9,10,11,12,13,14,15,16'); await m.js(`T.tra(true);T.kt()`); await W(200); await xem('thơ: dòng 10 sáng lên', (t) => t.sang === '10' && t.trong);
    await m.js(`T.kt()`); await W(200); await xem('câu phải đọc cả bài: giữ phần đang mở', (t) => t.phan === 'Phần 2 trên 2' && t.nut === 'o [o');
    // Bài thi: chưa nộp thì mở phần 1 rồi giữ phần em đang đọc, xem lại mới mở phần có câu trả lời. Tám phần thì hàng số vẫn một dòng
    const n = await m.js(`${TRA_LOI}; const nd=await H.taiChang('thi-dv'); for(const y of nd.y) if(y.bai){ y.bai=${JSON.stringify(van8)}; y.cau.forEach(c=>{for(const x of [c,...(c.khac||[])]) if(x.doc) x.doc=[8]}) } window.dang.dung?.(); localStorage.removeItem('hoctot.thi'); K.kho().y={}; K.kho().cau={}; const M=await import('/app/man-hinh/bai-thi.js'), B=await import('/app/man-hinh/bai-doc.js'); for(const y of nd.y) if(y.bai) B.veBai(y.bai,[6]); await M.manThi(document.getElementById('man'),'doan-van'); const nut=()=>[...document.querySelectorAll('.dai-cau button')], coBai=[]; nut().forEach((b,i)=>{b.click(); if(document.querySelector('.to-bai')) coBai.push(i)}); window.coBai=coBai; return coBai.length`);
    const cauThi = async (i) => { await m.js(`document.querySelectorAll('.dai-cau button')[coBai[${i}]].click()`); await W(80); };
    dung(T + 'bài thi có ít nhất hai câu đọc', n > 1, String(n)); await cauThi(0); await xem('bài thi: mở phần 1, không chỉ chỗ có câu trả lời', (t) => t.phan === 'Phần 1 trên 8' && !t.nut.includes('!') && !t.sang && t.hang && t.conCho >= 60); await m.chup(`nhieu-phan-thi-${rong}.png`);
    await m.js(`document.querySelectorAll('.hang-phan button')[2].click()`); await cauThi(1); await xem('bài thi: sang câu khác vẫn ở phần em đang đọc', (t) => t.phan === 'Phần 3 trên 8');
    await m.js(`for(const b of document.querySelectorAll('.dai-cau button')){b.click();T.tra(true)} T.nut('Nộp bài')`); await W(100); await m.js(`[...document.querySelectorAll('.nen-mo .nut')].at(-1)?.click()`); await m.doi(`!!document.querySelector('.diem-thi')`); await m.js(`T.nut('Xem lại bài')`); await cauThi(0); await xem('xem lại bài thi: mở phần 8, đoạn sáng nằm trong khung', (t) => t.phan === 'Phần 8 trên 8' && t.sang === '8' && t.trong);
    // Bài một phần không có gì mới; đề viết vở ghi doc: true, doc: 2
    const cu = await m.js(`const B=await import('/app/man-hinh/bai-doc.js'),y=${JSON.stringify({ bai: { ...van, phan: undefined } })},b=B.veBai(y.bai,[5]);return [b.khung.className,b.khung.querySelectorAll('.hang-phan,.ten-phan').length,b.khung.children.length,b.khung.querySelector('small').textContent].join('|')`);
    dung(T + 'bài không chia phần: như cũ', cu === 'to-bai|0|4|9 đoạn', cu);
    const de = await m.js(`const B=await import('/app/man-hinh/bai-doc.js'),y={bai:${JSON.stringify(van)}},t={bai:${JSON.stringify(tho)}};return [B.chuBai(y,{doc:true}),B.chuBai(y,{doc:2}),B.chuBai(t,{doc:true}),B.chuBai(y,{doc:'chữ riêng'})]`);
    dung(T + 'đề viết vở lấy cả bài hay một phần', /^\*\*Phần 1\. Mở đầu\*\*/.test(de[0]) && de[0].includes('**Phần 3. Kết thúc**') && de[0].includes('số 9') && /^\*\*Phần 2/.test(de[1]) && de[1].includes('số 6') && !/số (3|7) /.test(de[1]) && de[1].endsWith('(Bài thử dài, Người viết)') && de[2].includes('\n\n**Phần 2. Khổ sau**\nDòng thơ 9') && de[3] === 'chữ riêng', JSON.stringify(de).slice(0, 300));
  } catch (e) { p.hong(T + 'dừng giữa chừng: ' + e.message); await m.chup(`nhieu-phan-hong-${rong}.png`); }
  dung(T + 'không lỗi JS', !m.loi.length, m.loi.slice(0, 2).join(' || ')); await m.dong();
}));
await c.dong(); await app.tat(); p.xong('Bài đọc nhiều phần'); process.exit();
