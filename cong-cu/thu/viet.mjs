// VIẾT VÀO VỞ: em viết, chụp (ảnh giả), nộp trên iPad giả; bố mẹ chấm trên điện thoại; nhận xét về lại iPad, chữ sai vào lịch ôn.
// Kèm: bố mẹ bảo viết lại cả bài, app bị tắt lúc chụp, mất mạng, không chụp được, chấm ngay trên iPad, bố mẹ làm thử, đo tràn mọi bước ở ba cỡ màn. Dùng kho giả.
// Phần dai: ảnh đang xử lý mà bấm nộp, thoát, vào lại; kho ảnh lỗi; bài nhiều đoạn (chọn ý, dàn ý, viết từng đoạn, để mai viết tiếp, nhiều trang ảnh, chấm điểm thang 4).
// Phần toan: bài giải Toán (xem bài mẫu, giải, dò lại, chụp, chấm từng bước, làm lại cả bài).
// Phần van9: câu trả lời và đoạn văn 200 chữ (bài mẫu kèm bài thơ của đề khác, đếm chữ, chấm thang 1 và 2 điểm, bài chưa đủ điểm, chấm dở thì nhớ).
//   node cong-cu/thu/viet.mjs [chinh | dai | toan | van9 | tran]
import { cacChang, phieu, W } from './dk.mjs';
import { moNhaGia } from './kho-gia.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), dung = p.dung, { K, c, url, dong } = await moNhaGia();
const coViet = cacChang([]).filter((x) => x.y.some((y) => y.viet)), nd = coViet.find((x) => x.y.every((y) => y.viet)), [ya, yb] = nd.y, dai = (y) => !!(y.viet.phan || y.viet.de[0].phan), U = (y) => `#/hoc/y/${nd.id}/${y.id}`, MA = '2580';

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

// Bài nhiều đoạn: vb5/a có chọn ý, có ý lạc, có điểm; vb1/a rồi vb1/b viết tiếp bài hôm trước
async function baiDai() {
  const ip = await c.may('iPad dài', 1024, 768, url), y = coViet.find((x) => x.id === 'vb5').y[0], v = y.viet, D = v.de[0], P = D.phe[0], MAN = `const {manViet}=await import('/app/man-hinh/viet-vo.js'), nd=await T.H.taiChang('`;
  await ip.mo(); await ip.kho({ tieng: false, ma: MA }); await ip.mo();
  const viet = (id, k) => ip.js(`${MAN}${id}'), y=nd.y.find(x=>x.id==='${k}'); window.xongBai=0; manViet(document.getElementById('man'),{nd,y,kqCau:{metDau:0,dung:0,cau:0,sai:[]},thoat(){window.nghi=1},xong(){window.xongBai=1}});`), y1 = (s) => ip.js(`[...document.querySelectorAll('.kho-y .lua')].find(b=>b.textContent===${JSON.stringify(s)}).click()`), chan = () => ip.js(`return document.querySelector('.chan-bai .nut.lon').disabled`);
  const thu = async () => { await ip.js(TRA_LOI); };
  await thu(); await viet('vb5', 'a'); await tran(ip, 'chọn đề'); await ip.chup('dai-1-de.png'); await lua(ip, 0); await W(150);
  dung('chọn đề xong thì được đọc bài mẫu của đề khác', (await buoc(ip)) === 'Đọc bài mẫu' && (await ip.chu()).includes(v.de[1].phe[0].mau[0][0].slice(0, 25)) && !(await ip.chu()).includes(P.mau[0][0].slice(0, 25))); await ip.chup('dai-1b-mau.png'); await tran(ip, 'bài mẫu'); await ip.nut('Em đọc xong rồi'); await W(100);
  dung('đọc xong thì sang dàn ý', (await buoc(ip)) === 'Dàn ý', await buoc(ip)); dung('chưa chọn ý thì chưa xong dàn ý được', await chan()); await ip.chup('dai-2-dan-y.png'); await tran(ip, 'dàn ý');
  await y1(P.thua[0].c); await W(100); dung('chạm ý lạc thì được nghe vì sao', (await ip.chu()).includes(P.thua[0].vi.slice(0, 25)) && (await chan())); await ip.chup('dai-2b-y-lac.png');
  await y1(P.li[1].c); await y1(P.li[0].c); await W(100); dung('chọn đủ hai ý thì xong được', !(await chan()) && (await kho(ip, 'viet.do.li')).join() === '1,0'); await ip.chup('dai-3-dan-y-du.png');
  await ip.nut('Xong dàn ý'); await W(100); dung('vào đoạn đầu', (await buoc(ip)) === 'Viết từng đoạn' && (await ip.chu()).includes(v.phan[0].khung[0].viec)); await ip.chup('dai-4-doan.png'); await tran(ip, 'đoạn'); await ip.nut('Bài mẫu'); await W(100); dung('lúc viết vẫn mở lại được bài mẫu', await ip.js(`return !!document.querySelector('.tam .bai-doc-mau')`)); await ip.chup('dai-4b-mo-mau.png'); await ip.js(`document.querySelector('.tam .nut-tron').click()`);
  await ip.nut('Xong đoạn này'); await W(80); await ip.nut('Xong đoạn này'); await W(80); dung('đoạn ứng với ý thì hiện ý chọn trước', (await ip.js(`return document.querySelector('.viet-vo .de').textContent`)).includes(P.li[1].c)); await ip.chup('dai-5-doan-y.png');
  // Nghỉ, viết bài khác, rồi quay lại
  await ip.nut('Để mai viết tiếp'); dung('nghỉ được', await ip.js('return window.nghi===1')); await ip.mo('#/'); await thu(); await viet('cd1', 'a'); await W(150); dung('sang bài khác thì bài dở được gác', (await kho(ip, 'viet.do.y')) === 'cd1/a' && (await kho(ip, "viet.gac['vb5/a'].doan")) === 2);
  await ip.mo(U({ id: 'a' }).replace(nd.id, 'vb5')); dung('vào lại là đúng đoạn đang viết', await ip.doi(`(document.querySelector('.viet-vo .de')||{textContent:''}).textContent.includes(${JSON.stringify(P.li[1].c)})`), (await ip.chu()).slice(0, 200)); dung('bài kia lại được gác', (await kho(ip, "viet.gac['cd1/a'].y")) === 'cd1/a');
  for (let i = 0; i < v.phan.length - 2; i++) { await ip.nut('Xong đoạn này'); await W(100); }
  dung('hết đoạn thì sang tự soát', (await buoc(ip)) === 'Tự soát bài', await buoc(ip)); await tran(ip, 'soát'); await ip.js(`document.querySelectorAll('.o-soat').forEach(e=>e.click())`); await ip.nut('Soát xong'); await W(200);
  for (let i = 1; i <= 3; i++) { await chupGia(ip, 1200, 1600); dung(`chụp được trang ${i}`, await ip.doi(`document.querySelectorAll('.cac-trang img').length===${i}`, 15000)); }
  await ip.chup('dai-6-trang.png'); await tran(ip, 'nhiều trang'); await ip.js(`document.querySelectorAll('.cac-trang .bo')[1].click()`); await W(150); dung('bỏ được một trang', (await ip.js(`return document.querySelectorAll('.cac-trang img').length`)) === 2);
  await ip.mo(U({ id: 'a' }).replace(nd.id, 'vb5')); dung('tắt app rồi mở lại, hai trang còn nguyên', await ip.doi(`document.querySelectorAll('.cac-trang img').length===2`)); await ip.nut('Nộp bài'); dung('nộp được bài dài', await ip.doi(`document.body.innerText.includes('Em viết xong bài rồi')`));
  dung('ghi đủ hai trang, giữ bài đang gác', (await kho(ip, 'viet.bai[0].anh')) === 2 && (await kho(ip, "viet.gac['cd1/a'].y")) === 'cd1/a' && !(await kho(ip, "viet.gac['vb5/a']")));
  // Gửi đủ hai trang, chấm trên điện thoại, điểm về iPad
  await vaoPH(ip, 'cai-dat'); await dangNhap(ip, 'Bật xem từ xa'); await ip.doi(`document.body.innerText.includes('vừa xong')`); await ip.js(`location.hash='#/'`); const id = await kho(ip, 'viet.bai[0].id'); await ip.js(`(await import('/app/bai-viet.js')).guiBai()`); await W(1500);
  dung('hai trang lên kho gia đình', [...K.docs.keys()].filter((k) => k.includes(id)).length === 2, [...K.docs.keys()].filter((k) => k.includes(id)).join());
  const dt = await c.may('điện thoại dài', 390, 844, url); await dt.mo('#/dang-nhap'); await dangNhap(dt, 'Đăng nhập'); await dt.doi(`!!document.querySelector('.thanh-xem')`); await W(800); await dt.js(`const b=(await import('/app/kho.js')).kho().viet.bai.find(x=>x.id==='${id}');const {chamTiep}=await import('/app/man-hinh/cham-bai.js');(await import('/app/kho.js')).kho().viet.bai=[b];chamTiep(document.getElementById('man'),()=>{})`);
  dung('điện thoại thấy đủ hai trang', await dt.doi(`document.querySelectorAll('.hang-anh img').length===2`)); await dt.chup('dai-7-cham.png'); await tran(dt, 'chấm bài dài');
  const nua = [0, 1, 0, 2, 0], diem = v.muc.reduce((x, m, i) => x + m.diem * [1, 0.5, 0][nua[i]], 0); await dt.js(`const h=[...document.querySelectorAll('.muc-cham .chon-mot')];${JSON.stringify(nua)}.forEach((k,i)=>h[i].children[k].click());document.querySelectorAll('.hai-cham .chon-mot')[h.length].children[0].click()`);
  dung('app cộng đúng điểm', (await dt.js(`return document.querySelector('.tong-diem b').textContent`)) === `${diem.toLocaleString('vi-VN')} / 4`, await dt.js(`return document.querySelector('.tong-diem').textContent`)); await dt.js(`document.querySelector('.tong-diem').scrollIntoView()`); await dt.chup('dai-8-diem.png'); dung('lời dặn đi vào mục chưa đạt', (await dt.js(`return document.querySelector('#loi-nx').value`)).includes(v.muc[3].sua));
  await dt.nut('Gửi cho con'); await W(700); await ip.js(`dispatchEvent(new Event('online'))`); dung('iPad hiện lời nhận xét và điểm', await ip.doi(`(document.querySelector('.diem-nx')||{innerText:''}).innerText.includes(${JSON.stringify(diem.toLocaleString('vi-VN') + ' / 4')})`)); await W(500); await ip.chup('dai-9-nhan-xet.png'); await tran(ip, 'nhận xét có điểm');
  // Viết tiếp bài hôm trước: giữ đúng đề, đúng bên
  await ip.mo('#/'); await thu(); await ip.js(`const k=(await import('/app/kho.js')).kho(); k.viet={bai:[{id:'t',y:'vb1/a',de:1,phe:1,li:[0,1],luc:new Date().toISOString(),anh:0}],do:null}`); await viet('vb1', 'b'); await W(150);
  dung('viết tiếp thì giữ đề và bên hôm trước', (await kho(ip, 'viet.do.de')) === 1 && (await kho(ip, 'viet.do.phe')) === 1); await ip.chup('dai-10-tiep.png');
  for (const m of [ip, dt]) dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi.slice(0, 2).join(' || '));
}

// Ảnh trang vở còn đang xử lý mà bấm Nộp, thoát ra, vào lại ngay; kho ảnh lỗi một lúc; một ảnh hỏng không chặn các bài khác
async function anhDangLam() {
  const m = await c.may('iPad ảnh', 1024, 768, url), anhDo = () => kho(m, 'viet.do.anh'), soBai = () => kho(m, 'viet.bai.length'), veNha = async () => { await m.js(`location.hash='#/'`); await m.doi(`!!document.querySelector('.ban-do')`); };
  const soAnh = (n) => m.doi(`document.querySelectorAll('.cac-trang img').length===${n}`, 15000), xong = () => m.doi(`document.body.innerText.includes('Em viết xong bài rồi')`, 15000), vao = () => m.js(`location.hash='#/hoc/y/vb5/a'`);
  // Máy chậm: ảnh nào cũng mất hơn một giây mới mở xong
  const cham = () => m.js(`const I=window.Image,s=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.Image=function(){const i=new I();Object.defineProperty(i,'src',{set(v){setTimeout(()=>s.set.call(i,v),1200)},get(){return s.get.call(i)}});return i}`);
  const chup = (roi = '') => m.js(`const c=document.createElement('canvas');c.width=900;c.height=1200;c.getContext('2d').fillText('vở',90,90);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),t=new DataTransfer();t.items.add(new File([b],'vo.jpg',{type:'image/jpeg'}));const i=document.querySelector('.chup-vo input');i.files=t.files;i.dispatchEvent(new Event('change',{bubbles:true}));const nut=(s)=>[...document.querySelectorAll('button')].filter(x=>x.textContent===s).at(-1).click();${roi}`);
  const moi = async () => { await veNha(); await m.js(`const K=await import('/app/kho.js'),v=K.kho().viet;v.do={y:'vb5/a',buoc:'chup',soat:[],soatXong:true,de:0,phe:0,li:[0,1],anh:[],kq:{dung:3,cau:3,metDau:0,sai:[]}};delete (v.gac||{})['vb5/a'];K.luu()`); await vao(); await m.doi(`!!document.querySelector('.chup-vo')`); };
  await m.mo(); await m.kho({ tieng: false, ma: MA }); await m.mo(); await cham();
  await moi(); await chup(); dung('ảnh chậm: chụp được trang 1', await soAnh(1)); const met = await kho(m, 'met'); await chup(`nut('Nộp bài')`); dung('bấm Nộp lúc trang 2 còn đang xử lý: đợi rồi nộp đủ hai trang', (await xong()) && (await soBai()) === 1 && (await kho(m, 'viet.bai[0].anh')) === 2);
  await W(1500); dung('nộp xong thì màn kết quả đứng yên, cộng 20 m một lần', (await xong()) && !(await m.js(`return !!document.querySelector('.viet-vo')`)) && (await kho(m, 'met')) === met + 20);
  await moi(); await chup(`nut('Không chụp được');nut('Nộp không có ảnh')`); dung('nộp không ảnh lúc ảnh sắp xong: nộp kèm ảnh ấy', (await xong()) && (await kho(m, 'viet.bai[1].anh')) === 1);
  await moi(); await chup(`nut('Không chụp được')`); await soAnh(1); await m.js(`document.querySelectorAll('.nen-mo').forEach(e=>e.remove())`); await chup(`location.hash='#/'`); await W(2500); dung('thoát lúc ảnh đang xử lý: đứng yên ở bản đồ, bài dở đủ hai trang', (await m.js(`return !!document.querySelector('.ban-do')&&!document.querySelector('.viet-vo')`)) && (await anhDo()).length === 2, await anhDo());
  await vao(); await soAnh(2); await chup(`location.hash='#/'`); await m.doi(`!!document.querySelector('.ban-do')`); await vao(); dung('vào lại ngay: đợi cất nốt ảnh', await m.doi(`/Đang cất nốt ảnh/.test(document.body.innerText)`)); dung('vào lại ngay: thấy đủ ba trang', await soAnh(3)); await chup(); await soAnh(4); dung('chụp thêm thì bài dở nhớ đủ bốn trang', (await anhDo()).length === 4, await anhDo());
  // Kho ảnh lỗi lúc mở lại
  await veNha(); await m.js(`window.doc0=IDBObjectStore.prototype.get;IDBObjectStore.prototype.get=()=>{throw new DOMException('lỗi','UnknownError')}`); await vao(); dung('kho ảnh lỗi: vẫn đủ bốn trang, có lời báo', (await soAnh(4)) && /chưa mở ra được/.test(await m.chu()) && (await m.js(`return document.querySelector('.chup-vo [role="status"]').getBoundingClientRect().bottom<document.querySelector('.chan-bai').getBoundingClientRect().top`))); await m.chup('viet-20-kho-anh-loi.png'); await tran(m, 'kho ảnh lỗi');
  await chup(); await soAnh(5); dung('kho ảnh lỗi mà chụp thêm: không quên trang cũ', (await anhDo()).length === 5, await anhDo()); const n = await soBai(); await m.nut('Nộp bài'); dung('kho ảnh còn lỗi thì chưa nộp, nói rõ trang nào', (await m.doi(`/chưa mở được ảnh trang 1/.test(document.body.innerText)`)) && (await soBai()) === n);
  await m.js(`IDBObjectStore.prototype.get=window.doc0`); await m.nut('Nộp bài'); dung('kho ảnh lành lại thì nộp đủ năm trang', (await xong()) && (await kho(m, 'viet.bai[2].anh')) === 5); dung('trang nào cũng có ảnh thật', await m.js(`const b=(await import('/app/kho.js')).kho().viet.bai[2],V=await import('/app/bai-viet.js');for(let i=0;i<5;i++)if(!/^data:image/.test(await V.anhTrongMay(i?b.id+'-'+i:b.id)))return false;return true`));
  // Bài đầu có một ảnh đọc mãi không được: hai bài sau vẫn gửi, bài đầu còn nợ
  const ids = await kho(m, 'viet.bai.map(b=>b.id)'), len = (i) => [...K.docs.keys()].filter((k) => k.startsWith('bai:') && k.includes(ids[i])).length; await m.js(`IDBObjectStore.prototype.get=function(k){if(k==='${ids[0]}')throw new DOMException('hỏng','UnknownError');return window.doc0.call(this,k)}`);
  await vaoPH(m, 'cai-dat'); await dangNhap(m, 'Bật xem từ xa'); await m.doi(`document.body.innerText.includes('vừa xong')`); await m.js(`await (await import('/app/bai-viet.js')).guiBai()`); await W(2500); dung('một ảnh hỏng: các bài sau vẫn gửi đủ, bài hỏng còn nợ', len(0) === 0 && len(1) === 1 && len(2) === 5 && !(await kho(m, 'viet.bai[0].gui')) && (await kho(m, 'viet.bai[2].gui')) === true, [0, 1, 2].map(len));
  await m.js(`IDBObjectStore.prototype.get=window.doc0;await (await import('/app/bai-viet.js')).guiBai()`); await W(1500); dung('ảnh đọc lại được thì gửi nốt bài còn nợ', len(0) === 2 && (await kho(m, 'viet.bai[0].gui')) === true, len(0));
  // Máy đang chép ảnh để nộp mà em chạm Thoát, rời màn hay mở bài khác. Kho ảnh mở chậm nên có quãng mà chạm
  const day = () => m.js(`window.goc=Storage.prototype.setItem;Storage.prototype.setItem=function(a,b){if(a==='hoctot.v1')throw new DOMException('đầy','QuotaExceededError');return window.goc.call(this,a,b)}`), het = () => m.js(`Storage.prototype.setItem=window.goc`);
  const kcham = (bat) => m.js(bat ? `window.mo0=IDBFactory.prototype.open;IDBFactory.prototype.open=function(...a){const r=window.mo0.apply(this,a);return {set onupgradeneeded(f){r.onupgradeneeded=f},set onerror(f){r.onerror=f},set onsuccess(f){r.onsuccess=()=>setTimeout(f,900)},get result(){return r.result},get error(){return r.error}}}` : `IDBFactory.prototype.open=window.mo0`);
  const san = async () => { await moi(); await chup(); await soAnh(1); await kcham(true); return soBai(); }, thoat = () => m.js(`document.querySelector('.viet-vo .dau-bai .nut-tron').click()`), hop = () => m.js(`return !!document.querySelector('.nen-mo')`), oBanDo = () => m.js(`return location.hash==='#/'&&!!document.querySelector('.ban-do')&&!document.querySelector('.viet-vo')&&!/Em viết xong bài rồi/.test(document.body.innerText)`);
  let so = await san(); await m.nut('Nộp bài'); await W(150); await thoat(); dung('đang nộp mà chạm Thoát: không mở hộp Nghỉ', !(await hop())); dung('đang nộp mà chạm Thoát: vẫn tới màn kết quả', (await xong()) && (await soBai()) === so + 1); await kcham(false);
  so = await san(); await thoat(); await m.js(`[...document.querySelectorAll('.chan-bai button')].find(x=>x.textContent==='Nộp bài').click()`); await W(150); await m.nut('Nghỉ'); dung('hộp Nghỉ mở sẵn, đang nộp mới chạm: vẫn tới màn kết quả', (await xong()) && (await soBai()) === so + 1 && !(await hop()) && (await m.js('return location.hash')) !== '#/'); await kcham(false);
  so = await san(); await day(); await m.nut('Nộp bài'); await W(150); await thoat(); dung('máy hết chỗ: báo rõ, bài dở còn nguyên', (await m.doi(`/Máy hết chỗ/.test(document.body.innerText)`)) && (await soBai()) === so && (await anhDo()).length === 1); await thoat(); dung('nộp hỏng rồi thì lại thoát được', await hop()); await m.nut('Nghỉ'); await m.doi(`!!document.querySelector('.ban-do')`); await het(); await kcham(false);
  for (const day1 of [false, true]) { so = await san(); const lan = await kho(m, `y['vb5/a'].lan`); if (day1) await day(); await m.nut('Nộp bài'); await W(150); await m.js(`location.hash='#/'`); await W(3500); dung(`rời màn lúc đang nộp${day1 ? ', máy hết chỗ' : ''}: bản đồ đứng yên, ${day1 ? 'bài dở còn nguyên' : 'bài được tính một lần'}`, (await oBanDo()) && (await soBai()) === so + !day1 && (await kho(m, `y['vb5/a'].lan`)) === lan + !day1 && (day1 ? (await anhDo()).length === 1 : (await kho(m, 'viet.do')) === null)); if (day1) await het(); await kcham(false); }
  for (const day1 of [false, true]) {
    so = await san(); await m.js(`const K=await import('/app/kho.js');K.kho().viet.gac={'cd1/a':{y:'cd1/a',buoc:'chup',soat:[],soatXong:true,de:0,phe:0,li:0,anh:[],kq:{dung:3,cau:3,metDau:0,sai:[]}}};K.luu()`); if (day1) await day(); await m.nut('Nộp bài'); await W(100); await m.js(`location.hash='#/hoc/y/cd1/a'`); await W(5000); if (day1) await het(); await kcham(false);
    dung(`đang nộp bài A mà mở bài B${day1 ? ', máy hết chỗ' : ''}: bài B còn nguyên, ${day1 ? 'bài A được gác lại' : 'bài A nộp xong'}`, (await kho(m, 'viet.do.y')) === 'cd1/a' && (await soBai()) === so + !day1 && (await m.js(`const g=(await import('/app/kho.js')).kho().viet.gac||{};return g['vb5/a']?g['vb5/a'].anh.length:0`)) === +day1, await m.js(`return JSON.stringify((await import('/app/kho.js')).kho().viet).slice(-400)`));
    await chup(); await m.doi(`!!document.querySelector('.chup-vo .anh-vo')`, 15000); dung(`bài B chụp tiếp thì bài dở nhớ trang${day1 ? ', sau khi A nộp hỏng' : ''}`, (await anhDo()).length === 1, await anhDo());
  }
  dung('ảnh đang xử lý: không lỗi JS', !m.loi.length, m.loi.slice(0, 2).join(' || '));
}

// Bài giải Toán: app tự đưa đề ít gặp nhất, lần sau là đề khác; chấm từng bước theo thang điểm của bài, không hỏi chữ viết
async function baiToan() {
  const ip = await c.may('iPad toán', 1024, 768, url), nd = coViet.find((x) => x.y.some((y) => y.viet && y.viet.toan)), y = nd.y.find((x) => x.viet), v = y.viet, tong = v.muc.reduce((x, m) => x + m.diem, 0), so = (x) => x.toLocaleString('vi-VN');
  const chuDe = (i) => ip.js(`const g=document.querySelector('.viet-vo .giua'), n=document.createElement('p');n.innerHTML=(await import('/app/cong-thuc.js')).chuHtml(${JSON.stringify(v.de[i].doc)});return !!g&&g.textContent.replace(/\\s/g,'').includes(n.textContent.replace(/\\s/g,''))`);
  await ip.mo(); await ip.kho({ tieng: false, ma: MA, chang: Object.fromEntries(cacChang([]).map((x) => [x.id, { sao: 1 }])) }); await ip.mo();
  await ip.js(TRA_LOI); await ip.js(`location.hash='#/hoc/y/${nd.id}/${y.id}'`); await W(800); await ip.js(`T.nut('Bỏ qua')`); await W(300); await lamCau(ip);
  dung('Toán: làm xong câu hỏi thì xem bài mẫu của đề khác', (await buoc(ip)) === 'Xem bài mẫu' && (await chuDe(1)) && !(await chuDe(0)), (await ip.chu()).slice(0, 300)); await tran(ip, 'bài mẫu Toán'); await ip.chup('toan-1-mau.png');
  await ip.nut('Em xem xong rồi'); await W(150); dung('Toán: tới bước giải vào vở, đúng đề, không cho đổi đề', (await buoc(ip)) === 'Giải vào vở' && (await chuDe(0)) && !(await ip.chu()).includes('Chọn lại'), (await ip.chu()).slice(0, 300)); await ip.nut('Em bí quá'); await tran(ip, 'giải vào vở'); await ip.chup('toan-2-giai.png');
  await ip.nut('Em làm xong rồi'); await W(150); await ip.js(`document.querySelectorAll('.o-soat').forEach(e=>e.click())`); await tran(ip, 'dò lại'); await ip.chup('toan-3-do.png'); await ip.nut('Soát xong'); await W(200);
  await chupGia(ip, 1200, 1600); await ip.doi(`!!document.querySelector('.cac-trang img,.anh-vo')`, 15000); await ip.chup('toan-4-chup.png'); await ip.nut('Nộp bài'); dung('Toán: nộp được bài', await ip.doi(`document.body.innerText.includes('bài rồi')`), (await ip.chu()).slice(0, 300)); await ip.chup('toan-5-nop.png'); await tran(ip, 'nộp bài Toán');
  // Chấm trên điện thoại, dùng chính bài vừa nộp
  await vaoPH(ip, 'cai-dat'); await dangNhap(ip, 'Bật xem từ xa'); await ip.doi(`document.body.innerText.includes('vừa xong')`); await ip.js(`location.hash='#/'`); await ip.js(`(await import('/app/bai-viet.js')).guiBai()`); await W(1500);
  const dt = await c.may('điện thoại toán', 390, 844, url); await dt.mo('#/dang-nhap'); await dangNhap(dt, 'Đăng nhập'); await dt.doi(`!!document.querySelector('.thanh-xem')`); await W(800); await dt.mo('#/phu-huynh/bai-viet'); await dt.doi(`!!document.querySelector('.bai-cho .nut')`); await dt.js(`document.querySelector('.bai-cho .nut').click()`); await dt.doi(`!!document.querySelector('.khung-anh img')`);
  const chamChu = await dt.chu(); dung('Toán: màn chấm nói bài làm, có đáp án mẫu, không hỏi chữ viết', chamChu.includes('Bài làm của') && chamChu.includes('Đáp án mẫu') && !chamChu.includes('phải đoán mấy chữ'), chamChu.slice(0, 300)); await tran(dt, 'chấm Toán'); await dt.chup('toan-6-cham.png');
  const cham1 = (ds) => dt.js(`const h=[...document.querySelectorAll('.muc-cham .chon-mot')];${JSON.stringify(ds)}.forEach((k,i)=>h[i].children[k].click())`), chon = v.muc.map((_, i) => [0, 1, 2][i % 3]), diem = v.muc.reduce((x, m, i) => x + m.diem * [1, 0.5, 0][chon[i]], 0);
  await dt.js(`document.querySelector('.muc-cham').scrollIntoView()`); await W(200); await dt.chup('toan-6-thang.png'); dung('Toán: chưa chấm đủ thì chưa gửi được', await dt.js(`return document.querySelector('.hai-cham .nut.lon').disabled`)); await cham1(chon); dung('Toán: cộng đúng điểm, đúng thang của bài', (await dt.js(`return document.querySelector('.tong-diem b').textContent`)) === `${so(diem)} / ${so(tong)}`, await dt.js(`return document.querySelector('.tong-diem').textContent`)); await dt.js(`document.querySelector('.tong-diem').scrollIntoView()`); await dt.chup('toan-7-diem.png');
  const loi = await dt.js(`return document.querySelector('#loi-nx').value`); dung('Toán: lời nhận xét có khen, có dặn, không nhắc chữ viết', loi.includes(v.muc[0].khen) && v.muc.some((m) => loi.includes(m.sua)) && !loi.includes('Chữ con'), loi);
  await dt.nut('Gửi cho con'); await W(700); await ip.js(`dispatchEvent(new Event('online'))`); dung('Toán: iPad hiện lời nhận xét và điểm', await ip.doi(`(document.querySelector('.diem-nx')||{innerText:''}).innerText.includes(${JSON.stringify(`${so(diem)} / ${so(tong)}`)})`)); await W(500); await tran(ip, 'nhận xét Toán'); await ip.chup('toan-8-nhan-xet.png'); await ip.nut('Em sửa trong vở rồi'); await W(300);
  // Làm lần hai thì gặp đề khác; bố mẹ bảo làm lại thì giữ đúng đề ấy
  await ip.js(TRA_LOI); await ip.js(`location.hash='#/hoc/y/${nd.id}/${y.id}'`); await W(800); await ip.js(`T.nut('Bỏ qua')`); await W(300); await lamCau(ip); await ip.nut('Em xem xong rồi'); await W(150); dung('Toán: lần sau gặp đề khác', (await chuDe(1)) && !(await chuDe(0)), (await ip.chu()).slice(0, 300));
  await ip.nut('Em làm xong rồi'); await W(150); await ip.js(`document.querySelectorAll('.o-soat').forEach(e=>e.click())`); await ip.nut('Soát xong'); await W(200); await ip.nut('Không chụp được'); await W(200); await ip.nut('Nộp không có ảnh'); await W(600); await ip.js(`location.hash='#/'`); await ip.js(`(await import('/app/bai-viet.js')).guiBai()`); await W(2600);
  await dt.mo('#/phu-huynh/bai-viet'); await dt.doi(`!!document.querySelector('.bai-cho .nut')`); await dt.js(`document.querySelector('.bai-cho .nut').click()`); await dt.doi(`!!document.querySelector('.cham-bai')`); await dt.nut('Làm lại cả bài'); await dt.nut('Gửi, bảo con làm lại'); await W(700);
  await ip.js(`dispatchEvent(new Event('online'))`); dung('Toán: iPad báo bố mẹ muốn em làm lại', await ip.doi(`(document.querySelector('.tam-nx')||{innerText:''}).innerText.includes('Bố mẹ muốn em làm lại bài này')`), (await ip.chu()).slice(0, 300)); await W(300); await ip.chup('toan-9-lam-lai.png'); await ip.nut('Làm lại'); await ip.doi(`!!document.querySelector('.viet-vo')`); await W(200); if ((await buoc(ip)) === 'Xem bài mẫu') await ip.nut('Em xem xong rồi'); await W(150);
  dung('Toán: làm lại đúng đề cũ', (await buoc(ip)) === 'Giải vào vở' && (await chuDe(1)), (await ip.chu()).slice(0, 300)); await ip.chup('toan-10-de-cu.png');
  for (const m of [ip, dt]) dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi.slice(0, 2).join(' || '));
}

// Văn 9: một câu trả lời 1 điểm, rồi một đoạn văn 200 chữ 2 điểm; em viết, đếm chữ, nộp; bố mẹ chấm dở, vào lại, chấm nốt, gửi
async function baiVan9() {
  const cac = coViet.filter((x) => x.lop === 9).flatMap((nd) => nd.y.filter((y) => y.viet && !y.viet.toan && y.viet.muc[0].diem).map((y) => [nd, y])), so = (x) => x.toLocaleString('vi-VN');
  const lam = [cac.find(([, y]) => !y.viet.dem), cac.find(([, y]) => y.viet.dem)].filter(Boolean);
  const ip = await c.may('iPad Văn 9', 1024, 768, url); await ip.mo(); await ip.kho({ tieng: false, ma: MA, chang: Object.fromEntries(cacChang([]).map((x) => [x.id, { sao: 1 }])) }); await ip.mo(); await ip.js(TRA_LOI);
  for (const [n, [nd, y]] of lam.entries()) {
    const v = y.viet, D = v.de[0], M = v.de[1], ten = v.dem ? 'đoạn văn' : 'câu trả lời', dong1 = (s) => s.split('\n')[0], CO = (s) => ip.js(`return document.querySelector('.viet-vo .giua').textContent.includes(${JSON.stringify(s)})`);
    await ip.js(`const {manViet}=await import('/app/man-hinh/viet-vo.js'), nd=await T.H.taiChang('${nd.id}'), y=nd.y.find(x=>x.id==='${y.id}'); manViet(document.getElementById('man'),{nd,y,kqCau:{metDau:0,dung:0,cau:0,sai:[]},thoat(){},xong(){window.xongBai=1}})`); await W(150);
    await tran(ip, ten + ' chọn đề'); await ip.chup(`van9-${n}-1-de.png`); await lua(ip, 0); await W(150); if (!(await buoc(ip)).includes('mẫu')) { await lua(ip, 0); await W(150); }
    dung(`Văn 9, ${ten}: đọc bài mẫu của đề khác, có cả bài đọc của đề ấy`, (await buoc(ip)) === 'Đọc bài mẫu' && (!M.doc || M.doc === true || M.doc === D.doc || (await CO(dong1(M.doc))))); await tran(ip, ten + ' bài mẫu'); await ip.chup(`van9-${n}-2-mau.png`); await ip.nut('Em đọc xong rồi'); await W(150);
    if ((await buoc(ip)) === 'Dàn ý') { for (let i = 0; i < v.chon; i++) await ip.js(`[...document.querySelectorAll('.kho-y .lua')].find(b=>b.textContent===${JSON.stringify(D.phe[0].li[i].c)}).click()`); await ip.chup(`van9-${n}-2b-y.png`); await ip.nut('Xong dàn ý'); await W(150); }
    dung(`Văn 9, ${ten}: lúc viết có bài đọc mở sẵn`, (await buoc(ip)) === 'Viết vào vở' && (typeof D.doc !== 'string' || (await ip.js(`return document.querySelector('.doc-lai').open`)))); await ip.nut('Em bí quá'); await tran(ip, ten + ' viết'); await ip.chup(`van9-${n}-3-viet.png`); for (let i = 0; i < (D.phan || v.phan).length; i++) { await ip.js(`document.querySelector('.chan-bai .nut.lon').click()`); await W(120); }
    if (v.dem) { dung('Văn 9: tự soát có ô đếm chữ', await ip.js(`return !!document.querySelector('.dem-chu')`)); await ip.js(`const o=document.querySelectorAll('.dem-chu input');[18,11].forEach((x,i)=>{o[i].value=x;o[i].dispatchEvent(new Event('input',{bubbles:true}))})`); await W(100); dung('Văn 9: 18 dòng, mỗi dòng 11 chữ là khoảng 200 chữ', (await ip.js(`return document.querySelector('.dem-chu').textContent`)).includes('Khoảng 200 chữ')); }
    await ip.js(`document.querySelectorAll('.o-soat').forEach(e=>e.click())`); await tran(ip, ten + ' soát'); await ip.chup(`van9-${n}-4-soat.png`); await ip.nut('Soát xong'); await W(200); await ip.nut('Không chụp được'); await W(200); await ip.nut('Nộp không có ảnh'); dung(`Văn 9, ${ten}: nộp được`, await ip.doi(`window.xongBai===1`)); await ip.js(`window.xongBai=0`);
    // Bố mẹ chấm ngay trên máy này: chấm một ô, thoát, vào lại thì còn nguyên
    const mo = () => ip.js(`const {chamTiep}=await import('/app/man-hinh/cham-bai.js');const g=document.getElementById('man');g.replaceChildren();await chamTiep(g,()=>{window.lui=1})`), chamO = (i, k) => ip.js(`document.querySelectorAll('.muc-cham .chon-mot')[${i}].children[${k}].click()`), tong = v.muc.reduce((x, m) => x + m.diem, 0), diem = () => ip.js(`return (document.querySelector('.tong-diem b')||{}).textContent`);
    await mo(); await ip.doi(`!!document.querySelector('.cham-bai')`); const chuCham = await ip.js(`return document.querySelector('.cham-bai').textContent`);
    dung(`Văn 9, ${ten}: màn chấm có dòng riêng của đề, có bài chưa đủ điểm`, chuCham.includes(D.cham.find(Boolean).slice(0, 20)) && chuCham.includes(D.yeu.vi[0].slice(0, 20)), chuCham.slice(0, 200)); if (v.dem) dung('Văn 9: bố mẹ thấy số chữ con đếm', /Con đếm được khoảng\s*200 chữ/.test(chuCham)); await tran(ip, ten + ' chấm');
    dung(`Văn 9, ${ten}: mục 0,25 điểm không có Một nửa`, (await ip.js(`return [...document.querySelectorAll('.muc-cham .chon-mot')].map(x=>x.children.length).join()`)) === v.muc.map((m) => (m.diem === 0.25 ? 2 : 3)).join());
    await chamO(0, 0); await W(80); await mo(); await ip.doi(`!!document.querySelector('.cham-bai')`); dung(`Văn 9, ${ten}: chấm dở, vào lại còn nguyên ô đã chấm`, (await ip.js(`return document.querySelectorAll('.muc-cham .chon-mot')[0].children[0].getAttribute('aria-pressed')`)) === 'true');
    for (const [i, m] of v.muc.entries()) await chamO(i, i % 2 ? 1 : 0); const co = v.muc.reduce((x, m, i) => x + (i % 2 ? (m.diem === 0.25 ? 0 : m.diem / 2) : m.diem), 0); dung(`Văn 9, ${ten}: cộng đúng điểm`, (await diem()) === `${so(co)} / ${so(tong)}`, await diem()); await ip.chup(`van9-${n}-5-cham.png`);
    await ip.js(`document.querySelectorAll('.hai-cham .chon-mot')[${v.muc.length}].children[0].click()`); await ip.js(`document.querySelector('.hai-cham .nut.lon').click()`); await W(500); dung(`Văn 9, ${ten}: gửi được nhận xét kèm điểm`, (await kho(ip, `viet.bai.find(b=>b.y==='${nd.id}/${y.id}').nx`)) !== undefined);
    await ip.js(`document.querySelectorAll('.nen-mo').forEach(e=>e.remove())`);
  }
  dung('iPad Văn 9: không lỗi JS', !ip.loi.length, ip.loi.slice(0, 2).join(' || '));
}

// Mọi đề, mọi phe, mọi lí do: đi hết các bước, đo tràn ở từng cỡ màn
async function doTran([rong, cao]) {
  const m = await c.may(`${rong}x${cao}`, rong, cao, url); await m.mo(); await m.kho({ tieng: false }); await m.mo(); await m.js(TRA_LOI); let so = 0;
  for (const nd of coViet) for (const y of nd.y.filter((x) => x.viet)) {
    const r = await m.js(`const {manViet}=await import('/app/man-hinh/viet-vo.js'), nd=await T.H.taiChang('${nd.id}'), y=nd.y.find(k=>k.id==='${y.id}'), goc=document.getElementById('man'), hong=[]; let so=0;
      const xet=(t)=>{ so++; const k=document.querySelector('.giua'), c=document.querySelector('.chan-bai'); if(k.scrollWidth>k.clientWidth+1||c.scrollWidth>c.clientWidth+1||c.getBoundingClientRect().right>innerWidth+1) hong.push(t+' tràn ngang'); document.querySelectorAll('.giua .lua,.giua li,.hv-vo,.cau-mo,.o-soat').forEach(e=>{ const b=e.getBoundingClientRect(); if(b.right>innerWidth+1||e.scrollWidth>e.clientWidth+2) hong.push(t+' chữ lòi khỏi '+e.className); }); if(/\\b(null|undefined|NaN)\\b|\\[object/.test(document.body.innerText)) hong.push(t+' có chữ lạ'); };
      const con=(i)=>document.querySelectorAll('.cac-lua .lua')[i].click();
      const nut=(s)=>[...document.querySelectorAll('.chan-bai button')].find(x=>x.textContent===s);
      if(${dai(y)}) for(const [a,d] of y.viet.de.entries()) for(const [b,f] of d.phe.entries()){ const t='${nd.id}/${y.id} đề '+(a+1)+'/'+(b+1), cac=d.phan||y.viet.phan; T.K.kho().viet={bai:[],do:{y:'${nd.id}/${y.id}',buoc:'chon',soat:[],de:a,kq:{}}}; manViet(goc,{nd,y,kqCau:{},thoat(){},xong(){}}); if(d.phe.length>1){ xet(t+' phe'); con(b); }
        const mau=nut('Em đọc xong rồi')||nut('Em xem xong rồi'); if(mau){ xet(t+' bài mẫu'); mau.click(); } xet(t+' dàn ý'); for(let i=0;i<(f.li?y.viet.chon:0);i++){ [...document.querySelectorAll('.kho-y .lua')].find(x=>x.textContent===f.li[i].c).click(); xet(t+' chọn ý'); } if(nut('Xong dàn ý')) nut('Xong dàn ý').click();
        for(const [i] of cac.entries()){ xet(t+' đoạn '+(i+1)); if(!document.querySelector('.khung-viet')){ hong.push(t+' không tới đoạn '+(i+1)); break; } document.querySelectorAll('.doc-lai').forEach(x=>{x.open=true}); while(nut('Em bí quá')&&!nut('Em bí quá').disabled) nut('Em bí quá').click(); xet(t+' đoạn mở hết '+(i+1)); document.querySelector('.chan-bai .nut.lon').click(); }
        if(!document.querySelector('.cac-soat')) hong.push(t+' không tới tự soát'); xet(t+' soát'); }
      else for(const [a,d] of y.viet.de.entries()) for(const [b,f] of d.phe.entries()) for(const [e] of f.li.entries()){ const t='${nd.id}/${y.id} đề '+(a+1)+'/'+(b+1)+'/'+(e+1); T.K.kho().viet={bai:[],do:null}; manViet(goc,{nd,y,kqCau:{},thoat(){},xong(){}}); xet(t+' đề'); con(a); xet(t+' phe'); con(b); xet(t+' lí do'); con(e); xet(t+' ghép'); T.tra(true); xet(t+' ghép đủ'); T.kt(); xet(t+' ghép xong'); if(!document.querySelector('.chan-bai.dung')) hong.push(t+' ghép đúng mà không được chấm đúng'); T.kt(); xet(t+' viết'); }
      return {hong:[...new Set(hong)],so};`); so += r.so; r.hong.slice(0, 6).forEach((x) => p.hong(`${m.ten} ${x}`));
  }
  // Màn chấm mở được với mọi đề, nhất là đề kèm bài đọc
  const ch = await m.js(`const {chamTiep}=await import('/app/man-hinh/cham-bai.js'), goc=document.getElementById('man'), hong=[]; let so=0;
    for(const [c,y,n] of ${JSON.stringify(coViet.flatMap((nd) => nd.y.filter((y) => y.viet).map((y) => [nd.id, y.id, y.viet.de.map((d) => (!dai(y) ? 0 : d.phe[0].li ? [0, 1] : []))])))}) for(let d=0;d<n.length;d++){ so++; const t=c+'/'+y+' đề '+(d+1); let lui=false; goc.replaceChildren(); T.K.kho().viet={bai:[{id:'t'+so,y:c+'/'+y,de:d,phe:0,li:n[d],luc:new Date().toISOString()}],do:null}; await chamTiep(goc,()=>{lui=true;}); for(let i=0;i<40&&!lui&&!document.querySelector('.cham-bai');i++) await T.w(25);
      if(lui||!document.querySelector('.cham-bai')) hong.push(t+' không mở được màn chấm'); else if(document.querySelector('.cham-bai').scrollWidth>innerWidth+1) hong.push(t+' màn chấm tràn ngang'); }
    return {hong,so};`); ch.hong.slice(0, 6).forEach((x) => p.hong(`${m.ten} ${x}`));
  dung(`${m.ten}: ${ch.so} đề mở được màn chấm`, !ch.hong.length);
  dung(`${m.ten}: ${so} màn viết vở, không lỗi JS`, !m.loi.length, m.loi[0]);
}
const phan = process.argv[2];      // 'chinh', 'dai', 'toan', 'van9' hoặc 'tran': chỉ chạy một phần, để mở hai lệnh cùng lúc
const chay = (v) => v().catch((e) => p.hong('dừng giữa chừng: ' + e.message));
// Mọi phần trừ tran chung một kho giả và có lúc giả mất mạng, nên phải chạy lần lượt, xong phần nào dọn kho phần ấy,
// thu luôn thẻ đăng nhập: iPad giả của phần trước vẫn mở, tới giờ hẹn là nó gửi lại bản cũ, phần sau tưởng nhà có hai máy
const don = () => { K.docs.clear(); K.the.clear(); K.lamMoi.clear(); };
const hai = async () => { if (!phan || phan === 'dai') { await chay(baiDai); don(); await chay(anhDangLam); } don(); if (!phan || phan === 'toan') await chay(baiToan); don(); if (!phan || phan === 'van9') await chay(baiVan9); don(); if (!phan || phan === 'chinh') await chay(chinh); };
await Promise.all([hai(), ...(!phan || phan === 'tran' ? [[768, 1024], [390, 844], [1024, 768]].map((o) => chay(() => doTran(o))) : [])]);
await dong(); p.xong('Viết vào vở'); process.exit();
