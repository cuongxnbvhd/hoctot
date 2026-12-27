// TRANG SÁCH CỦA NHÀ MÌNH: bố mẹ chọn file PDF, iPad tự tải, đủ trang thì núi hiện ra, tắt mạng vẫn đọc được; lời mời đọc bài kèm. Dùng kho giả và file PDF giả.
//   node cong-cu/thu/sach.mjs
import { docJSON, phieu, W } from './dk.mjs';
import { moNhaGia } from './kho-gia.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), { K, c, url: U, dong } = await moNhaGia(), MA = '2580', dung = p.dung;
const rieng = docJSON('mon.json').flatMap((m) => docJSON(`${m.thu_muc}/muc-luc.json`).mach).find((m) => m.chang.some((x) => x.sach)), c1 = rieng.chang[0], can = [...new Set(rieng.chang.flatMap((x) => Object.entries(x.sach).flatMap(([q, ds]) => ds.map((t) => `${q}-${String(t).padStart(3, '0')}`))))];
const ip = await c.may('iPad', 1024, 768, U), pc = await c.may('máy tính', 1280, 800, U), dt = await c.may('điện thoại', 390, 844, U);
const coNui = (m) => m.js(`return (await import('/app/hoc-lieu.js')).mach.filter(x=>x.id==='${rieng.id}').map(x=>x.chang.length).join()`);
const trenKho = () => [...K.docs.keys()].filter((k) => k.startsWith('sach:')).length;
// Chọn file PDF giả: n ảnh, ảnh thứ i ghi số i
const chon = (ten, n) => pc.js(`const c=document.createElement('canvas');c.width=356;c.height=500;const x=c.getContext('2d'),en=new TextEncoder(),r=['%PDF-1.4\\n'];x.font='90px sans-serif';
  for(let i=0;i<${n};i++){x.fillStyle='#fff';x.fillRect(0,0,356,500);x.fillStyle='#000';x.fillText(i,90,260);const b=await new Promise(k=>c.toBlob(k,'image/jpeg',.6));r.push(i+' 0 obj <<\\n/Type /XObject\\n/Filter /DCTDecode\\n/Length '+b.size+'\\n>>stream\\n',b,'\\nendstream\\n');}
  const o=document.querySelector('.nap-sach input'),d=new DataTransfer();d.items.add(new File(r,${JSON.stringify(ten)},{type:'application/pdf'}));o.files=d.files;o.dispatchEvent(new Event('change'));`);
const bao = () => pc.js(`return document.querySelector('.nap-sach [role=status]').textContent`);
const dangNhap = async (m) => { await m.mo('#/dang-nhap'); await m.dien('#dn-email', 'giadinh@vidu.test'); await m.dien('#dn-mk', 'thu-matkhau-1'); await m.nut('Đăng nhập'); return m.doi(`!!document.querySelector('.ban-do')`); };
try {
  await ip.mo(); await ip.kho({ ma: MA, tieng: false }); await ip.mo(); dung('chưa có trang sách thì núi chưa hiện', (await coNui(ip)) === '');
  await ip.js(`const D=await import('/app/dong-bo.js');await D.dangNhap('giadinh@vidu.test','thu-matkhau-1','hoc');await D.gui();(await import('/app/kho.js')).luu()`);
  dung('máy tính đăng nhập được', await dangNhap(pc)); await pc.js(`location.hash='#/phu-huynh/bai-hoc'`);
  dung('mục Bài học có khung trang sách, ghi cần bao nhiêu trang', await pc.doi(`/Cần \\d+ trang/.test((document.querySelector('.nap-sach .ds')||{}).innerText||'')`)); await pc.js(`document.querySelector('.nap-sach').scrollIntoView()`); await pc.chup('sach-01-pc.png'); dung('khung trang sách không tràn', !(await pc.tran()), await pc.tran());
  await chon('Toán 6.pdf', 3); dung('chọn nhầm file: báo rõ', await pc.doi(`/không cho biết là lớp mấy/.test(document.querySelector('.nap-sach [role=status]').textContent)`), await bao());
  await chon('Ngữ văn 6 - tập một.pdf', 20); dung('sách bản in khác: không nhận', await pc.doi(`/không khớp/.test(document.querySelector('.nap-sach [role=status]').textContent)`) && !trenKho(), await bao());
  await chon('Ngữ văn 6 - tập một (Kết nối tri thức).pdf', 138); await pc.doi(`/Đã có đủ/.test(document.querySelector('.nap-sach .ds').innerText)`, 20000);
  const moiSach6 = c1.sach.v6t1.length; dung('gửi đúng số trang của cuốn lớp 6', trenKho() === moiSach6 + 1, `${trenKho()}`);
  await ip.js(`dispatchEvent(new Event('online'))`); dung('iPad tải xong cuốn đầu: núi hiện ra với bài đủ trang', await ip.doi(`(await import('/app/hoc-lieu.js')).mach.some(x=>x.id==='${rieng.id}'&&x.chang.length===1)`, 15000), await coNui(ip));
  await chon('Ngu van 7 tap 1.pdf', 142); await pc.doi(`document.querySelector('.nap-sach .nut').hidden`, 20000); dung('đủ mọi trang thì giấu nút chọn file', trenKho() === can.length + 1, `${trenKho()}`);
  await ip.js(`dispatchEvent(new Event('online'))`); dung('iPad tải nốt, đủ mọi bài', await ip.doi(`(await import('/app/hoc-lieu.js')).mach.some(x=>x.id==='${rieng.id}'&&x.chang.length===${rieng.chang.length})`, 15000), await coNui(ip));
  const n1 = K.nk.length; await ip.js(`dispatchEvent(new Event('online'))`); await W(1200); dung('đã đủ thì không tải lại', !K.nk.slice(n1).some((x) => x.includes('/sach/')), K.nk.slice(n1).join());
  // Tắt mạng, mở lại app: núi còn, ảnh trang hiện đúng số trang
  K.hong = true; await ip.mo(); dung('mất mạng, mở lại app: núi vẫn còn', (await coNui(ip)) === String(rieng.chang.length)); await ip.js(`location.hash='#/hoc/y/${c1.id}/a'`); await ip.doi(`!!document.querySelector('.bang-viet')`); await ip.nut('làm bài luôn'); await W(500);
  const cau = await ip.js(`const H=await import('/app/hoc-lieu.js'),B=await import('/app/man-hinh/bai-doc.js'),y=(await H.taiChang('${c1.id}')).y[0],b=B.veBai(y.bai);document.getElementById('man').replaceChildren(b.khung);await new Promise(r=>setTimeout(r,900));const i=[...b.khung.querySelectorAll('.manh img')];return [i.length,i.filter(x=>x.naturalWidth===356).length,new Set(i.map(x=>x.src)).size].join()`);
  dung('mất mạng: mọi mảnh trang sách đều hiện', /^(\d+),\1,/.test(cau) && cau.endsWith(',' + moiSach6), cau); await ip.js(`document.querySelector('.manh').click()`); dung('chạm vào trang thì mở to', await ip.js(`return !!document.querySelector('.xem-anh img')`)); K.hong = false;
  // Bố mẹ xem từ xa trên điện thoại: thấy núi như con, mở được trang
  await ip.mo(); await ip.js(`const D=await import('/app/dong-bo.js');await D.gui()`); await dangNhap(dt); dung('điện thoại bố mẹ thấy núi như con', await dt.doi(`(await import('/app/hoc-lieu.js')).mach.some(x=>x.id==='${rieng.id}'&&x.chang.length===${rieng.chang.length})`), await coNui(dt));
  dung('điện thoại mở được ảnh trang', (await dt.js(`return (await (await import('/app/trang-sach.js')).anhTrang('${can[0]}')).slice(0,5)`)) === 'blob:'); await dt.js(`location.hash='#/phu-huynh/bai-hoc'`); await dt.doi(`/iPad của con đã tải đủ/.test((document.querySelector('.nap-sach')||{}).innerText||'')`); dung('điện thoại báo iPad đã tải đủ', (await dt.chu()).includes('iPad của con đã tải đủ')); dung('điện thoại không tràn', !(await dt.tran()), await dt.tran()); await dt.js(`document.querySelector('.nap-sach').scrollIntoView()`); await dt.chup('sach-02-dt.png');
  // Học lại từ đầu: ảnh bị xoá, iPad tự tải lại
  await ip.js(`(await import('/app/bai-viet.js')).xoaAnh();(await import('/app/kho.js')).xoaTienDo()`); await W(300); await ip.js(`dispatchEvent(new Event('online'))`); dung('xoá tiến độ xong, iPad tự tải lại trang sách', await ip.doi(`Object.keys((await import('/app/kho.js')).kho().sach).length===${rieng.chang.length}`, 15000));
  // Lời mời đọc bài kèm: qua dh1 thì mời, đọc luôn thì sang núi kèm, qua bài kèm thì về lại núi đang leo; để sau thì tấm chọn núi có nhãn
  const [a, b, d3] = rieng.chang, truoc = docJSON('van/muc-luc.json').mach.find((x) => x.chang.some((k) => k.id === a.sau)), ids = truoc.chang.map((x) => x.id), sao = (...x) => Object.fromEntries(x.map((k) => [k, { sao: 1 }])), sach = Object.fromEntries(rieng.chang.map((x) => [x.id, 1]));
  const qua = async (id) => { await ip.js(TRA_LOI + `window.cauNay=null;location.hash='#/hoc/thu-thach/${id}'`); await ip.doi(`!!window.cauNay||!!document.querySelector('.doc-truoc')`); await ip.js(`for(let i=0;i<40&&!document.querySelector('.tong-ket');i++){T.doc();await T.w(60);T.tra(true);T.kt();await T.w(60);T.kt();await T.w(120)}`); return ip.js(`return document.querySelector('.tong-ket')?.innerText||'không tới màn kết quả'`); };
  const dat = async (chang, them = {}) => { await ip.mo(); await ip.js(`const K=(await import('/app/kho.js')),H=await import('/app/hoc-lieu.js');Object.assign(K.kho(),{ten:'Minh',tieng:false,met:300,y:{},chang:${JSON.stringify(chang)},veNui:undefined,...${JSON.stringify(them)}});H.locNui();H.chonNui(H.mach.find(m=>m.id==='${truoc.id}'));K.luu()`); };
  const nuiNay = () => ip.js(`return (await import('/app/kho.js')).kho().mach`);
  await dat({}, { sach: {} }); let t = await qua(a.sau); dung('chưa có trang sách thì không mời', /Về bản đồ/.test(t) && !/Đọc luôn/.test(t), t);
  await dat({}, { sach }); t = await qua(a.sau); dung(`qua ${a.sau} thì mời đọc ${a.ten}`, t.includes(a.ten) && /Đọc luôn/.test(t) && /Để sau/.test(t), t); await ip.chup('sach-03-moi.png'); dung('tấm mời không tràn', !(await ip.tran()), await ip.tran());
  await ip.js(`T.nut('Để sau')`); await ip.doi(`!!document.querySelector('.ban-do')`); dung('để sau thì vẫn ở núi đang leo', (await nuiNay()) === truoc.id); await ip.js(`document.querySelector('.nui-dang').click()`); dung('tấm chọn núi có nhãn bài đợi em', /1 bài đợi em/.test(await ip.chu())); await ip.chup('sach-04-nhan.png'); await ip.js(`document.querySelector('.nen-mo').remove()`);
  t = await qua(a.sau); dung('mỗi bài chỉ mời một lần', !/Đọc luôn/.test(t), t);
  await dat({}, { sach }); await qua(a.sau); await ip.js(`T.nut('Đọc luôn')`); dung('đọc luôn thì vào thẳng bài giảng đầu', await ip.doi(`location.hash==='#/hoc/y/${a.id}/a'&&!!document.querySelector('.bang-viet')`) && (await nuiNay()) === rieng.id);
  t = await qua(a.id); dung('qua bài kèm thì mời leo tiếp núi cũ', t.includes(`Leo tiếp núi ${truoc.ten}`) && !/Đọc luôn/.test(t), t); await ip.js(`T.nut('Leo tiếp')`); await ip.doi(`!!document.querySelector('.ban-do')`); dung('về đúng núi đang leo dở', (await nuiNay()) === truoc.id && (await ip.js(`return document.querySelector('.nui-dang').innerText`)).includes(truoc.ten));
  await dat(sao(...ids.slice(0, ids.indexOf(b.sau)), a.id), { sach }); t = await qua(b.sau); dung(`qua ${b.sau} thì mời đọc ${b.ten}`, t.includes(b.ten) && /Đọc luôn/.test(t), t); await ip.js(`T.nut('Đọc luôn')`); await ip.doi(`!!document.querySelector('.bang-viet')`);
  t = await qua(b.id); dung(`đọc xong thì mời tiếp ${d3.ten}`, t.includes(d3.ten) && /Đọc luôn/.test(t), t); await ip.js(`T.nut('Để sau')`); await ip.doi(`!!document.querySelector('.ban-do')`); dung('để sau thì cũng về núi đang leo dở', (await nuiNay()) === truoc.id);
  for (const m of [ip, pc, dt]) dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi.slice(0, 2).join(' || '));
} catch (e) { p.hong('dừng giữa chừng: ' + e.message); for (const m of [ip, pc, dt]) if (m.loi.length) console.log(m.ten, m.loi.slice(0, 2)); }
await dong(); p.xong('Trang sách'); process.exit();
