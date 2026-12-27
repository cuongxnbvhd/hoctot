// VIẾT VÀO VỞ: em viết, chụp (ảnh giả), nộp trên iPad giả; bố mẹ chấm trên điện thoại; nhận xét về lại iPad, chữ sai vào lịch ôn.
// Kèm: bố mẹ bảo viết lại cả bài, app bị tắt lúc chụp, mất mạng, không chụp được, chấm ngay trên iPad, bố mẹ làm thử, đo tràn mọi bước ở ba cỡ màn. Dùng kho giả.
//   node cong-cu/thu/viet.mjs [chinh | tran]
import { cacChang, phieu, W } from './dk.mjs';
import { moNhaGia } from './kho-gia.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), dung = p.dung, { K, c, url, dong } = await moNhaGia();
const coViet = cacChang([]).filter((x) => x.y.some((y) => y.viet)), nd = coViet.find((x) => x.y.every((y) => y.viet)), [ya, yb] = nd.y, U = (y) => `#/hoc/y/${nd.id}/${y.id}`, MA = '2580';

const kho = (m, k) => m.js(`return (await import('/app/kho.js')).kho().${k}`);
const tran = async (m, ten) => { const x = await m.tran(); if (x) p.hong(`${m.ten} ${ten} tràn: ${x}`); };
const lua = (m, i) => m.js(`document.querySelectorAll('.cac-lua .lua')[${i}].click()`), buoc = (m) => m.js(`return (document.querySelector('.viet-vo .met b')||{}).textContent`);
// Ảnh to như ảnh iPad chụp thật, có chữ và nhiễu để khó nén
const chupGia = (m, rong = 2448, cao = 3264) => m.js(`const c=document.createElement('canvas');c.width=${rong};c.height=${cao};const g=c.getContext('2d');g.fillStyle='#f3efe4';g.fillRect(0,0,c.width,c.height);for(let i=0;i<60000;i++){g.fillStyle='rgba(60,60,90,'+Math.random()*.25+')';g.fillRect(Math.random()*c.width,Math.random()*c.height,5,5);}g.fillStyle='#1c2a6b';g.font='90px cursive';for(let i=0;i<14;i++)g.fillText('Con muốn nuôi một con mèo '+i,140,300+i*200);
  const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92)),t=new DataTransfer();t.items.add(new File([b],'vo.jpg',{type:'image/jpeg'}));const i=document.querySelector('.chup-vo input');i.files=t.files;i.dispatchEvent(new Event('change',{bubbles:true}));`);
const lamCau = async (m) => { for (let n = 0; n < 9 && !(await m.js(`return !!document.querySelector('.viet-vo')`)); n++) await m.js(`T.tra(true);T.kt();await T.w(60);T.kt();await T.w(120)`); };
// Từ bước chọn đề tới bước chụp; chon: [đề, phe, lí do]
async function toiChup(m, y, chon, anh) {
  for (const i of chon) { await tran(m, 'chọn'); await lua(m, i); await W(120); }
  if ((await buoc(m)) === 'Ghép câu') { await m.js(`T.tra(true);T.kt()`); if (anh) await m.chup(anh + '-ghep.png'); await tran(m, 'ghép'); await m.nut('Mở vở ra viết'); }
  await W(150); await m.nut('Em bí quá'); if (anh) await m.chup(anh + '-vo.png'); await tran(m, 'viết vở'); await m.nut('Em viết xong rồi'); await W(150);
  await m.js(`document.querySelectorAll('.o-soat').forEach(e=>e.click())`); if (anh) await m.chup(anh + '-soat.png'); await tran(m, 'soát'); await m.nut('Soát xong'); await W(150);
  if (y.viet.hai_bai) { await m.js(`document.querySelectorAll('.bai-mau')[1].click()`); if (anh) await m.chup(anh + '-hai-bai.png'); await tran(m, 'hai bài'); await m.nut('Chụp trang vở'); await W(200); }
}
const dangNhap = async (m, nut) => { await m.dien('#dn-email', 'giadinh@vidu.test'); await m.dien('#dn-mk', 'thu-matkhau-1'); await m.nut(nut); };
const vaoPH = async (m, muc) => { await m.js(`location.hash='#/phu-huynh/${muc}'`); await m.doi(`!!document.querySelector('.ban-phim')`); await m.ma(MA); return m.doi(`!!document.querySelector('.luoi')`); };
const cham = async (m, dat, chu, sai) => { await m.doi(`!!document.querySelector('.cham-bai')`); await m.js(`const h=[...document.querySelectorAll('.chon-mot')];${JSON.stringify(dat)}.forEach((d,i)=>h[i].children[d?0:1].click());h[${dat.length}].children[${chu}].click();const o=document.querySelectorAll('.cac-chu input');${JSON.stringify(sai || [])}.forEach((s,i)=>{o[i].value=s})`); };

async function chinh() {
  const ip = await c.may('iPad', 1024, 768, url), dt = await c.may('điện thoại', 390, 844, url);
  await ip.mo(); await ip.kho({ tieng: false, ma: MA }); await ip.mo();
  await vaoPH(ip, 'cai-dat'); await dangNhap(ip, 'Bật xem từ xa'); dung('iPad bật được xem từ xa', await ip.doi(`document.body.innerText.includes('vừa xong')`));
  await ip.nut('Bài viết'); dung('chưa có bài viết thì mục Bài viết nói rõ', await ip.doi(`document.body.innerText.includes('Con chưa nộp bài viết nào')`));
  // Học trọn ý a: giảng, câu hỏi, rồi viết
  await ip.js(`location.hash='#/'`); await ip.doi(`!!document.querySelector('.the-mon')`); await ip.nut('Văn'); dung('bấm thẻ Văn thì sang núi môn Văn', await ip.doi(`document.querySelector('.nui-dang').innerText.includes('Từ câu đến đoạn')`)); await ip.chup('viet-0-ban-do.png'); await tran(ip, 'bản đồ Văn');
  await ip.js(TRA_LOI); await ip.js(`location.hash='${U(ya)}'`); await ip.doi(`document.body.innerText.includes('làm bài luôn')||document.body.innerText.includes('Bỏ qua')`); await ip.js(`T.nut('Bỏ qua')`); await W(300);
  await lamCau(ip); dung('làm xong câu hỏi thì sang viết vở', (await buoc(ip)) === 'Chọn ý', await ip.chu()); await ip.chup('viet-1-chon.png');
  await toiChup(ip, ya, [0, 0, 0], 'viet-a'); dung('tới bước chụp', (await buoc(ip)) === 'Chụp trang vở', await buoc(ip)); await ip.chup('viet-2-chup.png');
  await chupGia(ip); dung('chụp xong thấy ảnh', await ip.doi(`!!document.querySelector('.anh-vo')`, 15000), await ip.chu()); await ip.chup('viet-3-co-anh.png'); await tran(ip, 'có ảnh');
  const nang = await ip.js(`return document.querySelector('.anh-vo').src.length`); dung('ảnh đã thu nhỏ vừa kho', nang > 20000 && nang <= 700000, nang);
  // App bị tắt lúc mở máy ảnh rồi mở lại
  await ip.mo('#/'); dung('mở lại app: bản đồ mời viết tiếp bài dở', await ip.doi(`document.body.innerText.includes('Viết tiếp bài đang dở')`), (await ip.chu()).slice(0, 400)); await ip.chup('viet-4-ban-do-do.png');
  await ip.mo(U(ya)); dung('vào lại đúng bước chụp, ảnh còn nguyên', await ip.doi(`!!document.querySelector('.anh-vo')`));
  const met = await kho(ip, 'met'); await ip.nut('Nộp bài'); dung('nộp xong thấy màn kết quả', await ip.doi(`document.body.innerText.includes('Em viết xong bài rồi')`), (await ip.chu()).slice(0, 300)); await ip.chup('viet-5-nop.png'); await tran(ip, 'kết quả');
  dung('nộp bài được cộng 20 m, ý tính là học xong, không còn bài dở', (await kho(ip, 'met')) === met + 20 && (await kho(ip, `y['${nd.id}/a'].lan`)) === 1 && (await kho(ip, 'viet.do')) === null);
  const anhKho = () => [...K.docs.keys()].filter((k) => k.startsWith('bai:uidA/')).length; await W(1200); dung('ảnh lên kho riêng của gia đình', anhKho() === 1, [...K.docs.keys()].join());
  dung('tiến độ gửi đi không kèm ảnh', [...K.docs].filter(([k]) => k.startsWith('uidA/')).every(([, d]) => d.fields.dl.stringValue.length < 60000));
  await ip.js(`location.hash='#/'`); await W(2500);

  // Bố mẹ chấm trên điện thoại
  await dt.mo('#/dang-nhap'); await dangNhap(dt, 'Đăng nhập'); dung('điện thoại báo có bài chờ xem', await dt.doi(`(document.querySelector('.thanh-xem')||{innerText:''}).innerText.includes('Có 1 bài viết chờ bố mẹ xem')`), await dt.js(`return (document.querySelector('.thanh-xem')||{}).innerText`)); await dt.chup('viet-6-dt-bao.png');
  await dt.js(`document.querySelector('.chu-thanh a').click()`); dung('chạm vào là tới thẳng mục Bài viết', await dt.doi(`!!document.querySelector('.bai-cho .nut')`)); await tran(dt, 'mục bài viết'); await dt.chup('viet-7-dt-muc.png'); await dt.js(`document.querySelector('.bai-cho .nut').click()`);
  dung('điện thoại mở được ảnh trang vở', await dt.doi(`!!document.querySelector('.khung-anh img')`)); await dt.chup('viet-8-dt-cham.png'); await tran(dt, 'chấm');
  dung('chưa chọn đủ thì chưa gửi được', await dt.js(`return document.querySelector('.hai-cham .nut.lon').disabled`));
  await cham(dt, [true, false, true], 1, ['chuột nhắc', 'chuột nhắt']); const loi = await dt.js(`return document.querySelector('#loi-nx').value`); dung('lời nhận xét soạn sẵn: một khen, một dặn', loi.includes(ya.viet.muc[1].sua) && [0, 2].some((i) => loi.includes(ya.viet.muc[i].khen)), loi);
  await dt.js(`document.querySelector('.phu-huynh').scrollTop=99999`); await dt.chup('viet-9-dt-loi.png'); await tran(dt, 'chấm xong');
  K.hong = true; await dt.nut('Gửi cho con'); dung('mất mạng lúc gửi: báo rõ, không mất lời đã gõ', await dt.doi(`document.querySelector('.bao-loi-dn').textContent.includes('Chưa gửi được')`) && (await dt.js(`return document.querySelector('#loi-nx').value`)) === loi); K.hong = false;
  await dt.nut('Gửi cho con'); dung('gửi được, danh sách ghi đã chấm', await dt.doi(`document.body.innerText.includes('Đã chấm: 1 bài')`)); dung('nhận xét lên kho', [...K.docs.keys()].some((k) => k.startsWith('cham:uidA/')));

  // Nhận xét về iPad
  await ip.js(`dispatchEvent(new Event('online'))`); dung('iPad tự hiện lời nhận xét ở bản đồ', await ip.doi(`!!document.querySelector('.tam-nx')&&document.querySelector('.tam-nx').innerText.includes(${JSON.stringify(loi.slice(0, 30))})`)); await W(500); await ip.chup('viet-10-nhan-xet.png'); await tran(ip, 'nhận xét');
  const m2 = await kho(ip, 'met'); await ip.nut('Em sửa trong vở rồi'); await W(400); dung('sửa xong được cộng 10 m, không hỏi lại', (await kho(ip, 'met')) === m2 + 10 && !(await ip.js(`return !!document.querySelector('.tam-nx')`)));
  const on = await ip.js(`const K=(await import('/app/kho.js')), k=K.kho().cau, ma='chinh-ta/chuột nhắc|chuột nhắt', den=k[ma]&&k[ma].den, mai=K.ngayISO(1); if(k[ma]) k[ma].den='2020-01-01'; K.luu(); return den===mai`); dung('chữ sai hẹn hỏi lại vào ngày mai', on);
  await ip.js(`location.hash='#/hoc/on'`); dung('tới hẹn thì app hỏi cách viết đúng', await ip.doi(`document.body.innerText.includes('Cách viết nào đúng?')&&document.body.innerText.includes('chuột nhắt')`), (await ip.chu()).slice(0, 300)); await ip.chup('viet-11-chinh-ta.png');

  // Mất mạng lúc nộp, có mạng thì gửi bù; bài hai có thêm phần so hai bài mẫu
  await ip.js(`location.hash='#/'`); await W(400); await ip.js(TRA_LOI); await ip.js(`location.hash='${U(yb)}'`); await W(700); await ip.js(`T.nut('Bỏ qua')`); await W(300); await lamCau(ip); await toiChup(ip, yb, [0, 0, 0], 'viet-b'); await chupGia(ip, 1600, 1200); await ip.doi(`!!document.querySelector('.anh-vo')`, 15000);
  K.hong = true; await ip.nut('Nộp bài'); dung('mất mạng vẫn nộp được', await ip.doi(`document.body.innerText.includes('Em viết xong bài rồi')`)); await W(600); dung('ảnh để dành trong máy', anhKho() === 1); K.hong = false; await ip.js(`dispatchEvent(new Event('online'))`); await W(1500); dung('có mạng lại thì gửi bù ảnh', anhKho() === 2, anhKho());
  // Chấm ngay trên iPad của con
  await ip.js(`location.hash='#/'`); await W(400); await vaoPH(ip, 'tong-quan'); await ip.nut('Chấm ngay'); dung('chấm ngay trên iPad: thấy ảnh', await ip.doi(`!!document.querySelector('.khung-anh img')`)); await cham(ip, [true, true, true, true], 0); await ip.chup('viet-12-ipad-cham.png'); await tran(ip, 'chấm trên iPad'); await ip.nut('Lưu nhận xét'); await ip.doi(`!!document.querySelector('.luoi')`); await ip.js(`location.hash='#/'`); dung('con về bản đồ là thấy lời nhận xét', await ip.doi(`!!document.querySelector('.tam-nx')`)); await ip.nut('Em xem rồi'); await W(300);
  // Không chụp được thì nộp không ảnh
  await ip.js(`location.hash='${U(ya)}'`); await W(700); await ip.js(`T.nut('Bỏ qua')`); await W(300); await lamCau(ip); await toiChup(ip, ya, [1, 1, 1]); await ip.nut('Không chụp được'); await W(200); await ip.nut('Nộp không có ảnh'); dung('không chụp được vẫn nộp được', await ip.doi(`document.body.innerText.includes('Em đưa vở cho bố mẹ xem')`)); dung('đã có ba bài', (await kho(ip, 'viet.bai.length')) === 3);
  await ip.js(`location.hash='#/'`); await W(2600);
  // Bố mẹ bảo viết lại cả bài, không cần chấm từng mục. Con để sau thì bản đồ vẫn mời; viết lại đúng đề cũ rồi nộp bài mới
  await dt.mo('#/phu-huynh/bai-viet'); await dt.doi(`!!document.querySelector('.bai-cho .nut')`); await dt.js(`document.querySelector('.bai-cho .nut').click()`); await dt.doi(`!!document.querySelector('.cham-bai')`);
  await dt.nut('Viết lại cả bài'); dung('chọn viết lại thì gửi được ngay, có lời soạn sẵn', await dt.js(`const n=document.querySelector('.hai-cham .nut.lon');return !n.disabled&&n.textContent==='Gửi, bảo con viết lại'&&document.querySelector('#loi-nx').value.startsWith('Con viết lại cả bài này nhé')`)); await dt.js(`document.querySelector('.phu-huynh').scrollTop=99999`); await dt.chup('viet-14-dt-viet-lai.png'); await tran(dt, 'bảo viết lại');
  await dt.nut('Gửi, bảo con viết lại'); dung('danh sách ghi đã bảo viết lại', await dt.doi(`document.body.innerText.includes('đã bảo viết lại')`), await dt.chu());
  await ip.js(`dispatchEvent(new Event('online'))`); dung('iPad báo bố mẹ muốn viết lại', await ip.doi(`!!document.querySelector('.tam-nx')&&document.querySelector('.tam-nx').innerText.includes('Bố mẹ muốn em viết lại bài này')`)); await W(400); await ip.chup('viet-15-viet-lai.png'); await tran(ip, 'lời dặn viết lại');
  await ip.nut('Để sau'); await ip.mo('#/'); dung('để sau thì bản đồ vẫn mời viết lại', await ip.doi(`document.querySelector('.viec-tiep')&&document.querySelector('.viec-tiep').innerText.includes('Viết lại bài bố mẹ dặn')`), (await ip.chu()).slice(0, 300)); await ip.chup('viet-16-ban-do-lai.png');
  await ip.js(TRA_LOI); await ip.nut('Học tiếp'); await ip.doi(`!!document.querySelector('.tam-nx')`); await ip.nut('Viết lại'); await ip.doi(`!!document.querySelector('.viet-vo')`); dung('viết lại đúng đề cũ, không đổi đề được', (await ip.chu()).includes(ya.viet.de[await kho(ip, 'viet.bai[2].de')].hoi) && !(await ip.chu()).includes('Chọn lại'), (await ip.chu()).slice(0, 300));
  const m3 = await kho(ip, 'met'); await toiChup(ip, ya, [0, 0], 'viet-lai'); await ip.nut('Không chụp được'); await W(200); await ip.nut('Nộp không có ảnh'); await ip.doi(`document.body.innerText.includes('Em đưa vở cho bố mẹ xem')`); await ip.chup('viet-17-lai-nop.png');
  dung('nộp bài viết lại: thêm bài mới, cộng 10 m, bài cũ hết nhắc', (await kho(ip, 'met')) === m3 + 10 && (await kho(ip, 'viet.bai.length')) === 4 && (await ip.js(`const b=(await import('/app/kho.js')).kho().viet.bai;return b[3].lai===b[2].id&&b[2].xem==='xong'`)));
  await ip.js(`location.hash='#/'`); await W(2600); dung('bản đồ không mời viết lại nữa', !(await ip.chu()).includes('Viết lại bài bố mẹ dặn'));
  await dt.mo('#/phu-huynh/bai-viet'); dung('điện thoại ghi đây là bài viết lại', await dt.doi(`document.body.innerText.includes('Bài viết lại, nộp')`)); await dt.js(`document.querySelector('.bai-cho .nut').click()`); dung('mở bài viết lại thấy lời dặn lần trước', await dt.doi(`document.body.innerText.includes('Lần trước bố mẹ dặn')`)); await dt.chup('viet-18-dt-bai-lai.png');
  // Bố mẹ làm thử trên điện thoại thì không gửi gì, không lưu gì
  await dt.js(`location.hash='#/'`); await dt.js(TRA_LOI); const truoc = JSON.stringify([...K.docs.keys()]); await dt.js(`location.hash='${U(ya)}'`); await W(900); await dt.js(`T.nut('Bỏ qua')`); await W(300); await lamCau(dt); await toiChup(dt, ya, [0, 1, 0]); await chupGia(dt, 1200, 1600); await dt.doi(`!!document.querySelector('.anh-vo')`, 15000); await dt.chup('viet-13-dt-thu.png'); await dt.nut('Nộp bài'); await W(900);
  dung('bố mẹ làm thử: kho không thêm bài nào', JSON.stringify([...K.docs.keys()]) === truoc && !(await dt.js(`return (await (await import('/app/bai-viet.js')).anhTrongMay('do'))`)));
  for (const m of [ip, dt]) dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi.slice(0, 2).join(' || '));
}

// Mọi đề, mọi phe, mọi lí do: đi hết các bước, đo tràn ở từng cỡ màn
async function doTran([rong, cao]) {
  const m = await c.may(`${rong}x${cao}`, rong, cao, url); await m.mo(); await m.kho({ tieng: false }); await m.mo(); await m.js(TRA_LOI); let so = 0;
  for (const nd of coViet) for (const y of nd.y.filter((x) => x.viet)) {
    const r = await m.js(`const {manViet}=await import('/app/man-hinh/viet-vo.js'), nd=await T.H.taiChang('${nd.id}'), y=nd.y.find(k=>k.id==='${y.id}'), goc=document.getElementById('man'), hong=[]; let so=0;
      const xet=(t)=>{ so++; const k=document.querySelector('.giua'), c=document.querySelector('.chan-bai'); if(k.scrollWidth>k.clientWidth+1||c.scrollWidth>c.clientWidth+1) hong.push(t+' tràn ngang'); document.querySelectorAll('.giua .lua,.giua li,.hv-vo,.cau-mo,.o-soat').forEach(e=>{ const b=e.getBoundingClientRect(); if(b.right>innerWidth+1||e.scrollWidth>e.clientWidth+2) hong.push(t+' chữ lòi khỏi '+e.className); }); if(/\\b(null|undefined|NaN)\\b|\\[object/.test(document.body.innerText)) hong.push(t+' có chữ lạ'); };
      const con=(i)=>document.querySelectorAll('.cac-lua .lua')[i].click();
      for(const [a,d] of y.viet.de.entries()) for(const [b,f] of d.phe.entries()) for(const [e] of f.li.entries()){ const t='${nd.id}/${y.id} đề '+(a+1)+'/'+(b+1)+'/'+(e+1); T.K.kho().viet={bai:[],do:null}; manViet(goc,{nd,y,kqCau:{},thoat(){},xong(){}}); xet(t+' đề'); con(a); xet(t+' phe'); con(b); xet(t+' lí do'); con(e); xet(t+' ghép'); T.tra(true); xet(t+' ghép đủ'); T.kt(); xet(t+' ghép xong'); if(!document.querySelector('.chan-bai.dung')) hong.push(t+' ghép đúng mà không được chấm đúng'); T.kt(); xet(t+' viết'); }
      return {hong:[...new Set(hong)],so};`); so += r.so; r.hong.slice(0, 6).forEach((x) => p.hong(`${m.ten} ${x}`));
  }
  // Màn chấm mở được với mọi đề, nhất là đề kèm bài đọc
  const ch = await m.js(`const {chamTiep}=await import('/app/man-hinh/cham-bai.js'), goc=document.getElementById('man'), hong=[]; let so=0;
    for(const [c,y,n] of ${JSON.stringify(coViet.flatMap((nd) => nd.y.filter((y) => y.viet).map((y) => [nd.id, y.id, y.viet.de.length])))}) for(let d=0;d<n;d++){ so++; const t=c+'/'+y+' đề '+(d+1); let lui=false; goc.replaceChildren(); T.K.kho().viet={bai:[{id:'t'+so,y:c+'/'+y,de:d,phe:0,li:0,luc:new Date().toISOString()}],do:null}; await chamTiep(goc,()=>{lui=true;}); for(let i=0;i<40&&!lui&&!document.querySelector('.cham-bai');i++) await T.w(25);
      if(lui||!document.querySelector('.cham-bai')) hong.push(t+' không mở được màn chấm'); else if(document.querySelector('.cham-bai').scrollWidth>innerWidth+1) hong.push(t+' màn chấm tràn ngang'); }
    return {hong,so};`); ch.hong.slice(0, 6).forEach((x) => p.hong(`${m.ten} ${x}`));
  dung(`${m.ten}: ${ch.so} đề mở được màn chấm`, !ch.hong.length);
  dung(`${m.ten}: ${so} màn viết vở, không lỗi JS`, !m.loi.length, m.loi[0]);
}
const phan = process.argv[2];      // 'chinh' hoặc 'tran': chỉ chạy một phần, để mở hai lệnh cùng lúc
await Promise.all([phan !== 'tran' && chinh(), ...(phan !== 'chinh' ? [[768, 1024], [390, 844], [1024, 768]].map(doTran) : [])].filter(Boolean).map((v) => v.catch((e) => p.hong('dừng giữa chừng: ' + e.message))));
await dong(); p.xong('Viết vào vở'); process.exit();
