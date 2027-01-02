// BỐ MẸ GIAO LÀM LẠI: giao từ điện thoại, iPad của con nhận, chặn bài khác, làm nốt, báo kết quả; rồi giao ngay trên iPad. Kho giả, không đụng tới kho thật.
//   node cong-cu/thu/giao-lai.mjs
import { docJSON, phieu, W } from './dk.mjs';
import { moNhaGia } from './kho-gia.mjs';
import { TRA_LOI } from './tra-loi.mjs';
const p = phieu(), dung = p.dung, { K, c, url, dong } = await moNhaGia();
const m0 = docJSON('toan/muc-luc.json').mach[0], nd = m0.chang.slice(0, 3).map((x) => docJSON('toan/' + x.file)), dauAnh = docJSON('anh/muc-luc.json').mach[0].chang[0], tuAnh = `tu:${dauAnh.id}/${docJSON('anh/' + dauAnh.file).y.flatMap((y) => (y.giang || []).flatMap((n) => n.tu || []))[0].c}`;
const cauCua = (i, n) => nd[i].y[0].cau.filter((q) => !q.nhom).slice(0, n).map((q) => `${nd[i].id}/${q.id}`), yeu = [...cauCua(0, 3), ...cauCua(1, 3), ...cauCua(2, 3)], khac = `#/hoc/y/${nd[0].id}/${nd[0].y[0].id}`;
// câu cuối sai nhiều nhất, câu đầu sai ít nhất: giao 8 trong 9 câu thì câu đầu phải đứng ngoài
const KHO = { met: 420, ma: '2580', tieng: false, chang: { [nd[0].id]: { sao: 2 }, [nd[1].id]: { sao: 1 } }, cau: Object.fromEntries(yeu.map((k, i) => [k, { h: 0, den: '2099-01-01', d: i ? 0 : 3, s: 1 + i, v: 2 }])) };
const the = `[...document.querySelectorAll('.luoi > section')].find(x=>/chưa vững/.test(x.innerText))`, khung = `${the}?.querySelector('.giao')?.innerText||''`;
const vao = async (m) => { await m.mo('#/phu-huynh'); if (await m.js(`return !!document.querySelector('.ban-phim')`)) await m.ma('2580'); await m.doi(`!!${the}`); };
const viec = (m) => m.js(`return document.querySelector('.viec-tiep')?.innerText||''`), lay = (m) => m.js(`dispatchEvent(new Event('online'))`), kho = (m) => m.js(`return JSON.parse(localStorage.getItem('hoctot.v1'))`);
// Làm n câu trong lượt đang mở; câu thứ sai (đếm từ 0) thì xem hết gợi ý rồi mở lời giải
const lam = (m, n, sai = -1) => m.js(`for(let i=0;i<${n};i++){ const nut=()=>document.querySelector('.chan-bai .nut.lon'); if(i===${sai}) for(let k=0;k<30&&nut().textContent==='Kiểm tra';k++){ [...document.querySelectorAll('.hang-chan .nut-phu')].find(b=>/Gợi ý|Lời giải/.test(b.textContent))?.click(); await T.w(120); } else { T.tra(true); await T.w(30); T.kt(); await T.w(60); } nut().click(); await T.w(60); }`);
const batDau = async (m) => { await m.mo(); await m.js(TRA_LOI); await m.nut('Làm ngay'); await m.doi(`!!window.cauNay&&!!document.querySelector('.lam-bai')`); };
const cac = [];
async function tuXa() {
  const ip = await c.may('iPad', 1024, 748, url), dt = await c.may('điện thoại', 390, 844, url); cac.push(ip, dt);
  await ip.mo(); await ip.kho(KHO); await ip.mo('#/phu-huynh/cai-dat'); await ip.ma('2580'); await ip.doi(`!!document.querySelector('.dang-nhap')`);
  await ip.dien('#dn-email', 'giadinh@vidu.test'); await ip.dien('#dn-mk', 'thu-matkhau-1'); await ip.nut('Bật xem từ xa'); await ip.doi(`document.body.innerText.includes('vừa xong')`); await ip.mo();
  await dt.mo('#/dang-nhap'); await dt.dien('#dn-email', 'giadinh@vidu.test'); await dt.dien('#dn-mk', 'thu-matkhau-1'); await dt.nut('Đăng nhập'); await dt.doi(`!!document.querySelector('.ban-do')`);
  await dt.nut('Số liệu'); await dt.doi(`!!${the}`);
  dung('chưa giao: nút ghi đúng 8 câu yếu nhất', (await dt.js(`return ${khung}`)) === 'Giao con làm lại 8 câu yếu nhất', await dt.js(`return ${khung}`));
  await dt.js(`${the}.querySelector('.giao').scrollIntoView({block:'center'})`); await dt.chup('giao-01-dt-nut.png');
  K.hong = true; await dt.nut('Giao con làm lại'); dung('mất mạng thì báo rõ, bấm lại được', (await dt.doi(`document.querySelector('.nen-mo')?.innerText.includes('Chưa giao được')`)) && await dt.js(`return !${the}.querySelector('.giao .nut').disabled`)); await dt.chup('giao-02-dt-mat-mang.png'); K.hong = false; await dt.nut('Đóng');
  await dt.nut('Giao con làm lại'); dung('điện thoại: báo đã giao, iPad chưa nhận', await dt.doi(`/Đã giao 8 câu, vừa xong.*iPad của con nhận/s.test(${khung})`), await dt.js(`return ${khung}`));
  const tep = [...K.docs.keys()].filter((k) => k.startsWith('cham:uidA/giao-')); dung('chỉ một tệp giao trong kho gia đình', tep.length === 1, tep.join()); dung('điện thoại không tràn', !(await dt.tran()), await dt.tran());
  await dt.mo('#/phu-huynh'); dung('mở lại app trên điện thoại vẫn thấy đã giao', await dt.doi(`/Đã giao 8 câu/.test(${khung})`), await dt.js(`return ${khung}`));
  // iPad nhận
  await lay(ip); dung('iPad đang ở bản đồ thì tự đổi sang việc bố mẹ giao', await ip.doi(`/Bố mẹ giao[^]*Làm lại 8 câu/.test(document.querySelector('.viec-tiep').innerText)`), await viec(ip));
  const g = (await kho(ip)).giao; dung('đúng 8 câu sai nhiều nhất, câu vững hơn đứng ngoài', g.ma.length === 8 && !g.ma.includes(yeu[0]), g.ma.join());
  await ip.chup('giao-03-ipad.png'); dung('iPad: không tràn, cột phải không phải cuộn', !(await ip.tran()) && await ip.js(`const a=document.querySelector('.bang-ben');return a.scrollHeight<=a.clientHeight`), await ip.tran());
  await ip.js(`location.hash='${khac}'`); dung('vào bài khác thì về bản đồ, nhắc làm việc này trước', (await ip.doi(`document.querySelector('.nen-mo')?.innerText.includes('Bố mẹ giao việc trước đã')&&!!document.querySelector('.ban-do')`)) && await ip.js(`return location.hash==='#/'`)); await ip.chup('giao-04-ipad-nhac.png');
  // làm hai câu rồi nghỉ
  await batDau(ip); await lam(ip, 2); await ip.chup('giao-05-ipad-lam.png'); await ip.mo(); dung('nghỉ giữa chừng: còn đúng 6 câu', /Làm nốt 6 câu/.test(await viec(ip)), await viec(ip));
  await lay(ip); await W(700); dung('hỏi lại kho thì không nhận trùng lần giao cũ', /Làm nốt 6 câu/.test(await viec(ip)), await viec(ip));
  await ip.js(`(await import('/app/dong-bo.js')).gui()`); await lay(dt); dung('điện thoại thấy con làm được 2 câu, còn 6', await dt.doi(`/Con làm được 2 câu, còn 6 câu/.test(${khung})`), await dt.js(`return ${khung}`));
  await batDau(ip); await lam(ip, 6, 3); dung('làm xong: màn kết quả nói đúng việc', await ip.doi(`document.body.innerText.includes('Xong việc bố mẹ giao')`), (await ip.chu()).slice(0, 200)); await ip.chup('giao-06-ipad-xong.png');
  const k = await kho(ip), sai = k.giao.ma.filter((x) => !k.giao.kq[x]), mai = await ip.js(`return (await import('/app/kho.js')).ngayISO(1)`); dung('câu đúng ngay hết "chưa vững", câu sai hẹn mai', sai.length === 1 && k.cau[sai[0]].h === 0 && k.cau[sai[0]].den === mai && k.giao.ma.filter((x) => x !== sai[0]).every((x) => k.cau[x].h === 1), JSON.stringify(k.giao));
  await ip.mo(khac); dung('xong rồi thì vào bài khác được', await ip.js(`return location.hash==='${khac}'&&!document.querySelector('.ban-do')`)); await ip.mo(); dung('ô việc trở lại bài đang học', !/Bố mẹ giao/.test(await viec(ip)), await viec(ip));
  await ip.js(`(await import('/app/dong-bo.js')).gui()`); await lay(dt); dung('điện thoại báo kết quả, danh sách còn 2 câu', await dt.doi(`/Con đã làm lại 8 câu bố mẹ giao.*Đúng ngay 7 câu, còn 1 câu chưa vững/s.test(${khung})&&/^2 câu con chưa vững/.test(${the}.innerText)`), await dt.js(`return ${the}.innerText`)); await dt.js(`${the}.scrollIntoView({block:'center'})`); await dt.chup('giao-07-dt-ket-qua.png');
  // giao riêng một câu, rồi bỏ giao
  await dt.js(`${the}.querySelector('.cac-cau button').click()`); await dt.doi(`!!document.querySelector('.xem-cau')`); await dt.nut('Câu tiếp'); await dt.nut('Giao làm lại'); dung('xem một câu: giao riêng câu ấy, nút đổi thành Đã giao', await dt.doi(`[...document.querySelectorAll('.xem-cau button')].some(b=>b.textContent==='Đã giao'&&b.disabled)`)); await dt.chup('giao-08-dt-mot-cau.png'); dung('xem câu: chân màn không tràn', !(await dt.tran()), await dt.tran());
  await dt.nut('Về số liệu'); dung('về danh sách thấy đã giao 1 câu', await dt.doi(`/Đã giao 1 câu/.test(${khung})`), await dt.js(`return ${khung}`)); await lay(ip); dung('iPad nhận một câu', await ip.doi(`/Làm lại 1 câu/.test(document.querySelector('.viec-tiep').innerText)`), await viec(ip));
  await dt.nut('Bỏ giao'); await dt.doi(`!/Đã giao/.test(${khung})`); await lay(ip); dung('bỏ giao thì iPad thôi chặn', await ip.doi(`!/Bố mẹ giao/.test(document.querySelector('.viec-tiep').innerText)`), await viec(ip));
}
async function tren(ten, rong, cao) {
  const m = await c.may(ten, rong, cao, url); cac.push(m); await m.mo(); await m.kho({ ...KHO, cau: { ...Object.fromEntries(Object.entries(KHO.cau).slice(0, 3)), 'chinh-ta/suất sắc|xuất sắc': { h: 0, den: '2099-01-01', d: 0, s: 0 }, [tuAnh]: { h: 0, den: '2099-01-01', d: 0, s: 1, v: 1 } } }); await vao(m);
  dung(`${ten}: bấm ngay trên iPad, không cần mạng`, (await m.js(`return ${khung}`)) === 'Giao con làm lại cả 5 câu', await m.js(`return ${khung}`)); await m.nut('Giao con làm lại'); await m.doi(`/Con chưa làm/.test(${khung})`); await m.js(`${the}.scrollIntoView({block:'center'})`); await m.chup(`giao-09-${rong}-phu-huynh.png`); dung(`${ten}: trang phụ huynh không tràn`, !(await m.tran()), await m.tran());
  await m.mo(); dung(`${ten}: bản đồ hiện việc bố mẹ giao`, /Làm lại 5 câu/.test(await viec(m)), await viec(m)); await m.chup(`giao-10-${rong}-ban-do.png`); dung(`${ten}: bản đồ không tràn`, !(await m.tran()), await m.tran());
  return m;
}
async function tren1() {
  const m = await tren('iPad dọc', 768, 1004);
  await batDau(m); await lam(m, 5); dung('đúng hết, kể cả câu chính tả và từ tiếng Anh', await m.doi(`document.body.innerText.includes('Em làm đúng hết ngay từ lần đầu')`), (await m.chu()).slice(0, 200)); await vao(m); dung('không còn câu nào chưa vững vẫn báo kết quả', /Con đã làm lại 5 câu bố mẹ giao.*Con đúng ngay hết/s.test(await m.js(`return ${khung}`)), await m.js(`return ${khung}`));
  // câu không còn trong app: không được giữ con lại
  await m.kho({ ...KHO, giao: { luc: new Date().toISOString(), ma: [`${nd[0].id}/khong-co`], kq: {} } }); await m.mo('#/hoc/giao'); await m.mo(khac); dung('câu đã bỏ khỏi app thì không chặn con mãi', await m.js(`return !document.querySelector('.ban-do')`));
}
async function tren2() {
  const m = await tren('điện thoại của con', 390, 844);
  // bài thi đang làm dở thì vẫn vào tiếp được
  await m.kho({ ...KHO, chang: Object.fromEntries(m0.chang.map((x) => [x.id, { sao: 1 }])) }); await m.mo(`#/hoc/thi/${m0.id}`); await m.js(TRA_LOI); await m.mo(); await m.js(TRA_LOI); await m.js(`location.hash='#/hoc/thi/${m0.id}'`); await m.doi(`!!window.cauNay`); await m.js(`T.tra(true); await T.w(60); T.kt(); await T.w(200)`); dung('có bài thi đang làm dở để thử', await m.doi(`!!localStorage.getItem('hoctot.thi')`));
  await m.js(`const k=JSON.parse(localStorage.getItem('hoctot.v1')); k.cau=Object.fromEntries(Object.entries(k.cau).slice(0,1)); k.giao={luc:new Date().toISOString(),ma:Object.keys(k.cau),kq:{}}; localStorage.setItem('hoctot.v1',JSON.stringify(k));`);
  await m.mo(`#/hoc/thi/${m0.id}`); dung('bài thi đang làm dở vẫn vào tiếp được', await m.js(`return !document.querySelector('.ban-do')&&location.hash.startsWith('#/hoc/thi')`)); await m.mo(khac); dung('bài mới thì vẫn bị chặn', await m.js(`return !!document.querySelector('.ban-do')`));
}
const kq = await Promise.allSettled([tuXa(), tren1(), tren2()]); kq.filter((x) => x.reason).forEach((x) => p.hong('dừng giữa chừng: ' + x.reason.message));
for (const m of cac) dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi.slice(0, 2).join(' || '));
await dong(); p.xong('Bố mẹ giao làm lại'); process.exit();
