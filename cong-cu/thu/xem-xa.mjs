// BỐ MẸ XEM TỪ XA: iPad giả, điện thoại, máy tính và một nhà khác cùng nối vào kho giả. Không đụng tới kho thật.
//   node cong-cu/thu/xem-xa.mjs
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GOC, TAM, mayTinh, moApp, phieu, W } from './dk.mjs';
import { DU_AN, KHOA, moKhoGia } from './kho-gia.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), dung = p.dung, sao = mkdtempSync(join(TAM, 'xa-')); for (const f of ['app', 'noi-dung', 'hinh', 'cong-cu', 'index.html', 'manifest.webmanifest', 'package.json']) cpSync(join(GOC, f), join(sao, f), { recursive: true, filter: (x) => !x.endsWith('.mp3') });
const ch = join(sao, 'app', 'cau-hinh.js'), cu = readFileSync(ch, 'utf8'), moi = cu.replace(/(duAn:\s*)'[^']*'/, `$1'${DU_AN}'`).replace(/(khoa:\s*)'[^']*'/, `$1'${KHOA}'`); if (!moi.includes(DU_AN) || !moi.includes(KHOA)) throw new Error('không đổi được cau-hinh.js sang kho giả'); writeFileSync(ch, moi);
const { K, cong, tat } = await moKhoGia(), app = await moApp(sao), c = await mayTinh({ kho: cong }), U = app.url, CAI = TRA_LOI;
const ip=await c.may('iPad',1024,768,U), dt=await c.may('điện thoại',375,812,U), pc=await c.may('máy tính',1440,900,U), la=await c.may('nhà khác',1024,768,U);
try{
// --- iPad: đặt tên, vào phụ huynh, bật xem từ xa
await ip.mo(); await ip.chup('xa-01-ipad-chao.png'); dung('màn đầu có lối vào cho bố mẹ',(await ip.chu()).includes('Bố mẹ đăng nhập để xem app của con'));
await ip.dien('#ten','Minh'); await ip.nut('Bắt đầu leo'); await ip.doi(`!!document.querySelector('.ban-do')`);
await ip.js(`location.hash='#/phu-huynh'`); await ip.doi(`!!document.querySelector('.ban-phim')`); await ip.js(`for(const x of '2580')[...document.querySelectorAll('.phim')].find(b=>b.textContent===x).click()`);
dung('trang phụ huynh có thẻ Bố mẹ xem từ xa',await ip.doi(`!!document.querySelector('.dang-nhap')`)); dung('chưa đăng nhập thì chưa gửi gì ra ngoài',!K.nk.some(x=>/identitytoolkit|securetoken|firestore/.test(x)));
await ip.dien('#dn-email','giadinh@vidu.test'); await ip.dien('#dn-mk','sai-mat-khau'); await ip.nut('Bật xem từ xa');
dung('sai mật khẩu thì báo dễ hiểu',await ip.doi(`document.querySelector('.bao-loi-dn')?.textContent==='Email hoặc mật khẩu chưa đúng.'`));
K.chuaLuat=true; await ip.dien('#dn-mk','thu-matkhau-1'); await ip.nut('Bật xem từ xa');
dung('quên dán luật thì chỉ đúng chỗ sai',await ip.doi(`document.body.innerText.includes('Xem lại bước dán luật')`)); K.chuaLuat=false; await ip.nut('Thử lại');
dung('bật được, đã gửi lần đầu',await ip.doi(`document.body.innerText.includes('Lần gửi gần nhất: vừa xong')`)&&K.docs.size===1); await ip.js(`document.querySelector('.phu-huynh').scrollTop=9999`); await ip.chup('xa-02-ipad-phu-huynh.png');
const banGui=()=>JSON.parse([...K.docs.values()][0].fields.dl.stringValue);
dung('không gửi mã phụ huynh, không lưu mật khẩu trong máy',!('ma' in banGui())&&!(await ip.js(`return JSON.stringify(localStorage)`)).includes('thu-matkhau'));
// --- thêm phần thưởng (danh sách trống trước đó phải hiện ngay)
await ip.dien('#q-met','50'); await ip.dien('#q-ten','Đi đá bóng'); await ip.nut('Thêm'); dung('thêm phần thưởng hiện ngay',(await ip.js(`return document.querySelector('.ds-qua').innerText`)).includes('Đi đá bóng'));
// --- con vào học một ý
await ip.js(`location.hash='#/hoc/y/ps1/a'`); await ip.doi(`!!document.querySelector('#man h1')`); await W(2600);
// --- bố mẹ đăng nhập trên điện thoại
await dt.mo(); await dt.nut('Bố mẹ đăng nhập'); await dt.doi(`!!document.querySelector('.man-dang-nhap')`); await dt.chup('xa-03-dt-dang-nhap.png'); dung('màn đăng nhập điện thoại không tràn',!(await dt.tran()),await dt.tran());
await dt.dien('#dn-email','giadinh@vidu.test'); await dt.dien('#dn-mk','thu-matkhau-1'); await dt.nut('Đăng nhập');
dung('điện thoại mở đúng bản đồ của con',await dt.doi(`!!document.querySelector('.ban-do')&&document.body.innerText.includes('Minh')`)); await W(500);
dung('thanh trên cùng báo con đang học ý nào',(await dt.js(`return document.querySelector('.thanh-xem').innerText`)).includes('Minh đang học'),await dt.js(`return document.querySelector('.thanh-xem').innerText`)); await dt.chup('xa-04-dt-ban-do.png'); {const dc=await dt.js(`const a=document.querySelector('.chu-thanh a');return a&&a.getAttribute('href')`); dung('chạm vào là mở đúng bài con đang học',dc==='#/hoc/y/ps1/a',dc);} dung('bản đồ điện thoại không tràn',!(await dt.tran()),await dt.tran());
// --- con làm bài thật trên iPad
await ip.js(CAI); await ip.js(`location.hash='#/hoc/on'`); await ip.mo('#/hoc/thu-thach/ps1'); await ip.js(CAI.replace('if(!window.T)','if(!window.T)')); 
// nạp lại để công cụ bọc được câu hỏi rồi mới vào bài
await ip.js(`location.hash='#/'`); await W(500); await ip.js(`location.hash='#/hoc/thu-thach/ps1'`); await W(700);
let n=0; for(;n<20;n++){ if(await ip.js(`return !!document.querySelector('.ket-qua,.tong-ket')||!window.cauNay||!document.querySelector('.chan-bai .nut.lon')`)) break; try{ await ip.js(`T.tra(true); await T.w(80); T.kt(); await T.w(250);`);}catch(e){console.log('  (dừng ở câu',n+1,String(e.message).slice(0,140)+')');break;} await ip.js(`const b=document.querySelector('.chan-bai .nut.lon, .to-bao .nut'); if(b) b.click(); await T.w(350)`); }
const metIP=await ip.js(`return JSON.parse(localStorage.getItem('hoctot.v1')).met`); console.log('  con làm',n,'câu, được',metIP,'m'); await ip.chup('xa-05-ipad-ket-qua.png');
await ip.js(`location.hash='#/'`); await W(2500); dung('xong bài là gửi trong vài giây',banGui().met===metIP&&metIP>0,`kho ${banGui().met}, iPad ${metIP}`);
await dt.js(`dispatchEvent(new Event('online'))`); dung('điện thoại đổi sang số mới',await dt.doi(`(await import('/app/kho.js')).kho().met===${metIP}&&document.querySelector('#man').innerText.includes('${metIP}')`),(await dt.chu()).slice(0,300)); await dt.chup('xa-06-dt-sau-khi-hoc.png');
// --- bố mẹ mở bài, làm thử: không đụng tiến độ của con
const truoc=JSON.stringify([...K.docs]); await dt.js(`location.hash='#/hoc/y/ps4/b'`); await W(900); dung('bố mẹ mở được bài giảng của con',(await dt.js(`return document.querySelector('.thanh-xem').innerText`)).includes('Đang xem thử')); await dt.chup('xa-07-dt-bai-giang.png'); dung('bài giảng trên điện thoại không tràn',!(await dt.tran()),await dt.tran());
await dt.js(CAI); await dt.js(`location.hash='#/'`); await W(400); await dt.js(`location.hash='#/hoc/thu-thach/ps2'`); await W(800); for(let i=0;i<2;i++){ await dt.js(`T.tra(true); await T.w(80); T.kt(); await T.w(250);`); if(i===0) await dt.chup('xa-08-dt-lam-bai.png'); await dt.js(`const b=document.querySelector('.chan-bai .nut.lon, .to-bao .nut'); if(b) b.click(); await T.w(350)`);} const trongLuc=await dt.js(`return T.K.kho().met`);
await dt.js(`location.hash='#/'`); await W(600); dung('làm thử xong, số của con giữ nguyên',JSON.stringify([...K.docs])===truoc&&(await dt.js(`return T.K.kho().met`))===metIP&&!(await dt.js(`return localStorage.getItem('hoctot.v1')`)),`lúc thử ${trongLuc}, sau ${await dt.js(`return T.K.kho().met`)}`);
// --- số liệu trên điện thoại và máy tính
await dt.nut('Số liệu'); await dt.doi(`!!document.querySelector('.phu-huynh .bieu-do')`); await dt.chup('xa-09-dt-so-lieu.png'); const cd=await dt.chu(); dung('số liệu không đòi mã, có phần Hôm nay',/Hôm nay Minh đã học/.test(cd)&&!cd.includes('Sao lưu')&&!cd.includes('Đánh dấu')); dung('số liệu điện thoại không tràn',!(await dt.tran()),await dt.tran());
await pc.mo('#/dang-nhap'); await pc.chup('xa-10-pc-dang-nhap.png'); await pc.dien('#dn-email','giadinh@vidu.test'); await pc.dien('#dn-mk','thu-matkhau-1'); await pc.nut('Đăng nhập'); dung('máy tính đăng nhập cùng lúc được',await pc.doi(`!!document.querySelector('.ban-do')`)); await pc.chup('xa-11-pc-ban-do.png'); await pc.nut('Số liệu'); await pc.doi(`!!document.querySelector('.bieu-do')`); await pc.chup('xa-12-pc-so-lieu.png'); dung('máy tính không tràn',!(await pc.tran()),await pc.tran());
// --- nhà khác không xem được
await la.mo('#/dang-nhap'); await la.dien('#dn-email','nhakhac@vidu.test'); await la.dien('#dn-mk','thu-matkhau-2'); await la.nut('Đăng nhập'); dung('tài khoản khác không thấy gì của con',await la.doi(`document.body.innerText.includes('Chưa có tiến độ của con')`)&&!(await la.chu()).includes('Minh')); await la.chup('xa-13-chua-co.png');
// --- iPad mất mạng: học tiếp, để dành, có mạng gửi bù
K.hong=true; await ip.js(`const K=await import('/app/kho.js');K.kho().met+=120;K.luu();location.hash='#/hoc/y/ps1/b'`); await W(2500); await ip.js(`location.hash='#/'`); await W(2300);
dung('mất mạng: iPad vẫn chạy, đánh dấu còn nợ',await ip.js(`return JSON.parse(localStorage.getItem('hoctot.tk')).doi===true&&!!document.querySelector('.ban-do')`)); await dt.mo('#/'); dung('điện thoại mất mạng vẫn xem được số cũ và báo rõ',(await dt.chu()).includes('Chưa có mạng.')&&(await dt.js(`return (await import('/app/kho.js')).kho().met`))===metIP); await dt.chup('xa-14-dt-mat-mang.png');
K.hong=false; await ip.js(`dispatchEvent(new Event('online'))`); await W(900); dung('có mạng lại: tự gửi bù',banGui().met===metIP+120,`${banGui().met}`);
// --- đóng mở lại app: không phải đăng nhập lại
await ip.mo(); await dt.mo(); dung('mở lại không phải đăng nhập lại',await dt.doi(`!!document.querySelector('.thanh-xem')&&(await import('/app/kho.js')).kho().met===${metIP+120}`));
// --- ngừng gửi rồi bật lại: không sinh bản thứ hai
await ip.js(`location.hash='#/phu-huynh'`); await ip.doi(`!!document.querySelector('.ban-phim')`); await ip.js(`for(const x of '2580')[...document.querySelectorAll('.phim')].find(b=>b.textContent===x).click()`); await ip.doi(`document.body.innerText.includes('Ngừng gửi')`); await ip.nut('Ngừng gửi'); await ip.doi(`!!document.querySelector('.dang-nhap')`); await ip.dien('#dn-email','giadinh@vidu.test'); await ip.dien('#dn-mk','thu-matkhau-1'); await ip.nut('Bật xem từ xa'); await ip.doi(`document.body.innerText.includes('vừa xong')`); dung('bật lại vẫn chỉ một bản của con',[...K.docs.keys()].filter(k=>k.startsWith('uidA/')).length===1);
// --- cài lại iPad: nhận lại tiến độ từ kho
const ip2=await c.may('iPad cài lại',1024,768,U); await ip2.mo(); await ip2.dien('#ten','Minh'); await ip2.nut('Bắt đầu leo'); await W(500); await ip2.js(`location.hash='#/phu-huynh'`); await ip2.doi(`!!document.querySelector('.ban-phim')`); await ip2.js(`for(const x of '1111')[...document.querySelectorAll('.phim')].find(b=>b.textContent===x).click()`); await ip2.doi(`!!document.querySelector('.dang-nhap')`); await ip2.dien('#dn-email','giadinh@vidu.test'); await ip2.dien('#dn-mk','thu-matkhau-1'); await ip2.nut('Bật xem từ xa');
dung('cài lại app: hỏi học tiếp phần cũ',await ip2.doi(`document.body.innerText.includes('Cháu học tiếp phần nào')`)); dung('trong lúc chờ chọn thì chưa gửi đè',[...K.docs.keys()].filter(k=>k.startsWith('uidA/')).length===1&&banGui().met===metIP+120); await ip2.js(`document.querySelector('.phu-huynh').scrollTop=9999`); await ip2.chup('xa-15-ipad-hoc-tiep.png'); await ip2.js(`[...document.querySelectorAll('button')].find(b=>/^Minh, /.test(b.textContent)).click()`); await W(1200); dung('lấy lại đủ tiến độ, vẫn một bản',(await ip2.js(`return JSON.parse(localStorage.getItem('hoctot.v1')).met`))===metIP+120&&[...K.docs.keys()].filter(k=>k.startsWith('uidA/')).length===1);
// --- hết phiên
K.lamMoi.clear(); await dt.mo(); dung('hết phiên thì quay về màn đầu để đăng nhập lại',await dt.doi(`document.body.innerText.includes('Bố mẹ đăng nhập để xem')`));
await pc.nut('Thoát'); dung('thoát xong không còn dữ liệu của con trên máy đó',await pc.doi(`document.body.innerText.includes('Bố mẹ đăng nhập để xem')&&!JSON.stringify(localStorage).includes('Minh')`));
for(const m of [ip,dt,pc,la,ip2]) dung(`${m.ten}: không lỗi JS`,!m.loi.length,m.loi.slice(0,2).join(' || '));
}catch(e){ p.hong("dừng giữa chừng: "+e.message); for(const m of [ip,dt,pc,la]) if(m.loi.length) console.log(m.ten,m.loi.slice(0,2)); }
await c.dong(); await app.tat(); tat(); rmSync(sao, { recursive: true, force: true }); p.xong('Bố mẹ xem từ xa'); process.exit();
