// TRANG SÁCH CỦA NHÀ MÌNH: bố mẹ chọn file PDF, iPad tự tải, đủ trang thì núi hiện ra, tắt mạng vẫn đọc được. Dùng kho giả và file PDF giả.
//   node cong-cu/thu/sach.mjs
import { docJSON, phieu, W } from './dk.mjs';
import { moNhaGia } from './kho-gia.mjs';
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
  for (const m of [ip, pc, dt]) dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi.slice(0, 2).join(' || '));
} catch (e) { p.hong('dừng giữa chừng: ' + e.message); for (const m of [ip, pc, dt]) if (m.loi.length) console.log(m.ten, m.loi.slice(0, 2)); }
await dong(); p.xong('Trang sách'); process.exit();
