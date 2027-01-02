// CÁC MÀN HÌNH: tràn mép ở nhiều cỡ máy, bản đồ mở chặng từ thấp lên cao, trang Phụ huynh (nút bấm, hai bên cao bằng nhau), không hiện khung khi chạm.
//   node cong-cu/thu/man-hinh.mjs
import { cacChang, docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
const p = phieu(), app = await moApp(), c = await mayTinh(), ds = cacChang([]), nhieuCau = { met: 300, thuong: [{ met: 200, qua: 'Đi xem phim', nhan: false }], ma: '2580' };
const vaoPH = async (m) => { await m.mo('#/phu-huynh'); await m.doi(`!!document.querySelector('.ban-phim')`); await m.ma('2580'); return m.doi(`!!document.querySelector('.luoi')`); };
const sangMuc = async (m, ten) => { await m.js(`[...document.querySelectorAll('.muc-ph button')].find(b=>b.textContent.startsWith(${JSON.stringify(ten)})).click()`); await W(450); };
const lechCao = (m) => m.js(`const o={};document.querySelectorAll('.luoi > section').forEach(e=>{const b=e.getBoundingClientRect();(o[Math.round(b.top)]=o[Math.round(b.top)]||[]).push(Math.round(b.height))});return Object.values(o).filter(x=>new Set(x).size>1).map(x=>x.join(' khác ')).join('; ')`);
const cacMan = ['#/', `#/hoc/y/${ds[0].id}/a`, `#/hoc/y/${ds.at(-1).id}/${ds.at(-1).y[0].id}`, `#/hoc/thu-thach/${ds[0].id}`, `#/hoc/thu-thach/${ds.at(-1).id}`];

async function tran([rong, cao]) {
  const m = await c.may(`${rong}x${cao}`, rong, cao, app.url); await m.mo(); let x = await m.tran(); if (x) p.hong(`${m.ten} màn chào: ${x}`);
  await m.kho({ ...nhieuCau, tieng: false }); await m.mo();
  for (const u of cacMan) { await m.js(`location.hash='${u}'`); await W(800); x = await m.tran() || await m.js(`return document.documentElement.scrollWidth>innerWidth?'cả trang':''`); if (x) p.hong(`${m.ten} ${u}: ${x}`); await m.chup(`man-${rong}-${u.replace(/\W+/g, '-')}.png`); }
  if (!(await vaoPH(m))) p.hong(m.ten + ' không mở được Phụ huynh');
  for (const t of ['Tổng quan', 'Bài viết', 'Bài học', 'Quà', 'Cài đặt']) { await sangMuc(m, t); x = await m.tran() || await lechCao(m); if (x) p.hong(`${m.ten} Phụ huynh, ${t}: ${x}`); }
  const lech = await m.js(`const o={};document.querySelectorAll('.luoi > section').forEach(e=>{const b=e.getBoundingClientRect();(o[Math.round(b.top)]=o[Math.round(b.top)]||[]).push(Math.round(b.height))});return Object.values(o).filter(x=>new Set(x).size>1).map(x=>x.join(' khác ')).join('; ')`); if (lech) p.hong(`${m.ten} Phụ huynh, hai bên lệch chiều cao: ${lech}`);
  if (m.loi.length) p.hong(`${m.ten} lỗi JS ${m.loi[0]}`); console.log(`     ${m.ten}: đã xem ${cacMan.length + 2} màn`);
}

async function phuHuynh() {
  const m = await c.may('phụ huynh', 1024, 768, app.url); await m.mo(); await m.kho({ met: 300, chang: { [ds[0].id]: { sao: 2 } }, ma: '2580' }); await vaoPH(m); await sangMuc(m, 'Quà');
  for (const [a, b] of [['500', 'Mua sách'], ['200', 'Đi xem phim']]) { await m.dien('#q-met', a); await m.dien('#q-ten', b); await m.nut('Thêm'); }
  const qua = () => m.js(`return [...document.querySelectorAll('.ds-qua li')].map(x=>x.innerText.replace(/\\s+/g,' ').trim()).join(' | ')`), luu = (k) => m.js(`return JSON.stringify(JSON.parse(localStorage.getItem('hoctot.v1')).${k})`);
  let d = await qua(); p.dung('thêm quà, xếp theo mốc, ghi còn bao nhiêu mét', /^200 m Đi xem phim Trao quà \| 500 m Mua sách Còn 200 m$/.test(d), d);
  await m.nut('Trao quà'); d = await qua(); p.dung('trao quà thì ghi Đã trao', /Đi xem phim Đã trao/.test(d), d); await m.js(`document.querySelector('.ds-qua li:last-child .nut-tron').click()`); p.dung('xoá quà, đã lưu vào máy', (await luu('thuong')) === '[{"met":200,"qua":"Đi xem phim","nhan":true}]', await luu('thuong'));
  await sangMuc(m, 'Tổng quan'); await m.js(`document.querySelectorAll('.cot-ngay')[6].click()`); p.dung('chạm cột ngày xem chi tiết', (await m.chu()).includes('0 phút, 0 câu')); await m.js(`document.querySelector('summary').click()`); p.dung('mở bảng số không tràn', !(await m.tran()), await m.tran());
  await sangMuc(m, 'Cài đặt'); await m.nut('Học lại từ đầu'); p.dung('chạm một lần chưa xoá', (await luu('met')) === '300'); await m.nut('Chạm lần nữa'); await m.doi(`!!document.querySelector('#ten')`); await m.dien('#ten', 'An'); await m.nut('Bắt đầu leo');
  p.dung('học lại từ đầu thì gõ được tên mới, giữ mã và quà', await m.doi(`document.body.innerText.includes('An')&&!!document.querySelector('.ban-do')`) && (await luu('ma')) === '"2580"' && (await luu('thuong')).includes('Đi xem phim')); p.dung('phụ huynh không lỗi JS', !m.loi.length, m.loi[0]);
}

// Phụ huynh sau nhiều tháng: 9 bài chờ chấm, 24 bài đã chấm, học qua hơn ba núi. Mục nào cũng phải gọn, không sót bài nào
async function nhieuThang([rong, cao, xa]) {
  const m = await c.may(`nhiều tháng ${rong}x${cao}`, rong, cao, app.url), so = xa ? 34 : 33, coViet = ds.find((d) => d.y.every((y) => y.viet)), yv = coViet.y.filter((y) => y.viet), ngay = (i) => { const d = new Date(Date.now() - i * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const bai = Array.from({ length: so }, (_, i) => { const y = yv[i % yv.length], cho = i >= so - 9; return { id: 'b' + i, y: `${coViet.id}/${y.id}`, luc: new Date(Date.now() - (so - i) * 3 * 864e5).toISOString(), de: i % y.viet.de.length, phe: 0, li: 0, anh: false, ...(cho ? {} : { nx: { luc: '', dat: y.viet.muc.map((_, k) => k !== 1 || i % 2 > 0), chu: 0, sai: i % 5 ? [] : [['chò chơi', 'trò chơi']], loi: 'Tốt lắm.' }, xem: 'xong' }) }; });
  const toan = ds.filter((d) => d !== coViet), qua = toan.slice(0, 34), k = { met: 8200, tieng: false, ma: '2580', mach: 'hinh-hoc', viet: { bai, do: null }, chang: Object.fromEntries(qua.map((d, i) => [d.id, { sao: 1 + (i % 3) }])), y: {}, thi: { 'phan-so': { cao: 8.5, ds: [{ ngay: ngay(40), diem: 8.5 }] } },
    cau: Object.fromEntries(toan.slice(0, 2).flatMap((d) => d.y[0].cau.slice(0, 4).map((x, i) => [`${d.id}/${x.id}`, { h: i ? 0 : 1, den: ngay(-3), d: 2, s: 3 }]))), ngay: Object.fromEntries([0, 1, 2, 3, 5, 6].map((i) => [ngay(i), { giay: 60 * (15 + (i * 7) % 20), cau: 30, dung: 22, met: 120, luot: 2 }])), thuong: [{ met: 5000, qua: 'Mua sách', nhan: true }, { met: 8000, qua: 'Đi xem phim', nhan: false }, { met: 9000, qua: 'Giày đá bóng', nhan: false }] };
  await m.mo(); await m.kho(k); await m.mo(); if (xa) { await m.js(`const K=await import('/app/kho.js');K.xemKho({...K.kho()});location.hash='#/phu-huynh'`); await m.doi(`!!document.querySelector('.luoi section')`); } else await vaoPH(m);
  const dung = (ten, dk, ct) => p.dung(`${m.ten}: ${ten}`, dk, ct), cot = rong < 500 ? 'dt' : 'ip';
  let d = await m.js(`return [...document.querySelectorAll('.viec-cho .nut')].map(e=>{const b=e.getBoundingClientRect();return Math.round(b.width)+'x'+Math.round(b.height)}).join()`); dung('hai nút việc chờ bằng nhau', d.includes(',') && new Set(d.split(',')).size === 1, d);
  // Mục Bài học: một núi đang mở chừng 1,2 màn, mỗi dòng núi chừng 0,13 màn. Tính theo số núi, thêm núi thì khỏi sửa
  for (const [t, muc] of [['Tổng quan', 2.6], ['Bài viết', 3.6], ['Bài học', 0], ['Quà', 1.3], ...(xa ? [] : [['Cài đặt', 1.6]])]) {
    await sangMuc(m, t); const toiDa = muc || +(1.2 + (await m.js(`return 0.13 * document.querySelectorAll('.hang-nui').length + 0.35 * document.querySelectorAll('.ds-kt > li').length`))).toFixed(1), man = (await m.js(`return document.querySelector('.phu-huynh').scrollHeight`)) / cao, x = await m.tran() || await lechCao(m); dung(`${t} dài ${man.toFixed(1)} màn, không quá ${toiDa}`, man <= toiDa); if (x) p.hong(`${m.ten}, ${t}: ${x}`);
    await m.chup(`ph-${cot}-${t.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()}.png`);
  }
  await sangMuc(m, 'Bài viết'); d = await m.js(`return [document.querySelectorAll('.bai-cho li').length,document.querySelector('.muc-ph .so-cho').textContent,document.querySelectorAll('.cac-thang > .mo').length,document.querySelectorAll('.cac-thang > li').length>2].join()`); dung('đủ 9 bài chờ, chỉ mở một tháng', d === '9,9,1,true', d); d = await m.js(`return document.querySelector('.tom-tat').innerText`); dung('tóm tắt mục hay thiếu, chữ hay sai', /Con hay thiếu: mục .+, 4 trong 8 bài/.test(d) && d.includes('trò chơi'), d);
  d = await m.js(`const t=document.querySelectorAll('.hang-thang')[1],n=parseInt(t.querySelector('.phu').textContent);t.click();return n+','+document.querySelectorAll('.cac-thang > .mo li').length`); dung('mở tháng trước thấy đủ bài', d.split(',')[0] === d.split(',')[1], d);
  await sangMuc(m, 'Bài học'); await m.js(`document.querySelector('.phu-huynh').scrollTop=99999`); d = await m.js(`const h=[...document.querySelectorAll('.hang-nui')].at(-1),y=h.getBoundingClientRect().top;h.click();await new Promise(r=>setTimeout(r,500));const s=[...document.querySelectorAll('.hang-nui')].at(-1);return document.querySelectorAll('.cac-nui > .mo').length+','+s.getAttribute('aria-expanded')+','+Math.round(Math.abs(s.getBoundingClientRect().top-y))`); dung('mở núi khác thì núi cũ gập lại, dòng vừa chạm đứng yên', d === '1,true,0', d);
  await sangMuc(m, 'Tổng quan'); const cauYeu = await m.js(`return document.querySelectorAll('.cac-cau button').length`); await m.js(`document.querySelector('.cac-cau').scrollIntoView();document.querySelector('.cac-cau button').click()`); await m.doi(`!!document.querySelector('.xem-cau')`);
  d = await m.chu(); dung('chạm một câu chưa vững thì hiện câu ấy, có đáp án và cách giải', cauYeu === 6 && d.includes('1 trên 6 câu chưa vững') && d.includes('Cách giải') && !(await m.tran()), `${cauYeu} ${d}`); await m.nut('Câu tiếp'); dung('sang câu tiếp', (await m.chu()).includes('2 trên 6')); await m.js(`document.querySelector('.xem-cau .nut-tron').click()`); dung('đóng lại về đúng danh sách', await m.js(`const b=document.querySelector('.cac-cau').getBoundingClientRect().top;return b>=0&&b<innerHeight`));
  if (!xa) { await sangMuc(m, 'Tổng quan'); await m.nut('Chấm ngay'); await m.doi(`!!document.querySelector('.cham-bai')`); await m.chup(`ph-${cot}-cham.png`); await m.js(`const h=[...document.querySelectorAll('.chon-mot')];h.forEach(x=>x.children[0].click())`); await m.nut('Lưu nhận xét'); dung('chấm xong mở luôn bài kế tiếp, báo còn 8 bài', await m.doi(`(document.querySelector('.cham-bai header')||{innerText:''}).innerText.includes('Đã lưu bài trước. Còn 8 bài chờ chấm')`), await m.chu()); await m.js(`document.querySelector('.cham-bai .nut-tron').click()`); dung('quay lại đúng mục đang xem', await m.doi(`!!document.querySelector('.viec-cho')`) && (await m.chu()).includes('8 bài viết chưa chấm')); }
  dung('không lỗi JS', !m.loi.length, m.loi[0]);
}

// Bản đồ: chặng dưới có sao thì chặng trên mới mở; chạm chặng khoá không vào được bài; chặng đã có sao thì luôn mở; bố mẹ vẫn xem trước được
async function khoaChang() {
  const m = await c.may('khoá', 1024, 768, app.url), chang = docJSON(`${docJSON('mon.json')[0].thu_muc}/muc-luc.json`).mach[0].chang, n = chang.length, id = (i) => chang[i - 1].id;
  const mo = async (sao) => { await m.mo(); await m.kho({ ma: '2580', chang: Object.fromEntries(sao.map((i) => [id(i), { sao: 1 }])) }); await m.mo(); };
  const dangKhoa = () => m.js(`return [...document.querySelectorAll('.tram')].map((e,i)=>e.classList.contains('khoa')?i+1:0).filter(Boolean).join()`), tu = (a) => Array.from({ length: n - a + 1 }, (_, i) => a + i).join();
  const cham = (i) => m.js(`document.querySelectorAll('.nen-mo').forEach(e=>e.remove());document.querySelectorAll('.tram')[${i - 1}].click()`), tam = () => m.js(`return (document.querySelector('.nen-mo')||{innerText:''}).innerText`), coBai = () => m.doi(`!!document.querySelector('.nen-mo .cac-y')`, 2500);
  await mo([]); let d = await dangKhoa(); p.dung('mới học: chỉ chặng 1 mở', d === tu(2), d);
  await cham(3); d = await tam(); p.dung('chạm chặng khoá: báo phải qua chặng 1, không cho vào bài', /Chặng 3 chưa mở/.test(d) && d.includes(chang[0].ten) && !(await m.js(`return !!document.querySelector('.nen-mo .cac-y')`)), d); p.dung('tấm báo khoá không tràn', !(await m.tran()));
  await m.nut('Đến chặng 1'); p.dung('nút trên tấm báo mở đúng chặng 1', (await coBai()) && (await tam()).includes(chang[0].ten));
  await mo([1]); d = await dangKhoa(); p.dung('chặng 1 có sao thì chặng 2 mở, chặng 3 vẫn khoá', d === tu(3), d); await cham(2); p.dung('vào được chặng 2', (await coBai()) && (await tam()).includes(chang[1].ten)); await cham(1); p.dung('chặng 1 vẫn học lại được', await coBai());
  await mo([1, 4]); d = await dangKhoa(); p.dung('trước đây học nhảy cóc: chặng đã có sao vẫn mở, chỗ bỏ qua phải học bù', d === ['3', ...tu(5).split(',')].join(), d);
  await mo(chang.map((_, i) => i + 1)); p.dung('đủ sao thì không còn khoá', (await dangKhoa()) === '');
  await mo([]); await m.js(`const K=await import('/app/kho.js');K.xemKho({...K.kho()});location.hash='#/phu-huynh'`); await W(400); await m.js(`location.hash='#/'`); await W(500); await cham(3); d = await tam(); await m.nut('Xem trước'); p.dung('bố mẹ xem từ xa: thấy khoá như con, vẫn xem trước được bài', /Chặng 3 chưa mở/.test(d) && (await coBai()) && (await tam()).includes(chang[2].ten), d);
  p.dung('khoá chặng không lỗi JS', !m.loi.length, m.loi[0]);
}

// Tấm chọn núi: môn có cả núi lớp 9 thì chia hai nhóm, mở ra đúng nhóm đang leo; chọn núi lớp 9 thì bản đồ sang núi ấy, đủ mọi núi, không tràn
async function chonNui([rong, cao]) {
  const m = await c.may(`chọn núi ${rong}`, rong, cao, app.url), { mach, kiem_tra: kt = [] } = docJSON(`${docJSON('mon.json')[0].thu_muc}/muc-luc.json`), la9 = (x) => ds.find((d) => d.id === x.chang[0].id).lop > 8, n9 = mach.filter(la9), n8 = mach.filter((x) => !la9(x));
  await m.mo(); await m.kho({ ma: '2580', tieng: false }); await m.mo(); await m.js(`document.querySelector('.nui-dang').click()`); await W(300);
  const xem = () => m.js(`return {bat:(document.querySelector('.nhom-lop [aria-pressed=true]')||{}).textContent,ten:[...document.querySelectorAll('.the-nui > b')].map(e=>e.textContent)}`), sang = async (t) => { await m.js(`[...document.querySelectorAll('.nhom-lop button')].find(b=>b.textContent===${JSON.stringify(t)}).click()`); await W(150); };
  let d = await xem(); p.dung(`${m.ten}: mở ra thấy nhóm Lớp 6 đến 8, đủ núi`, d.bat === 'Lớp 6 đến 8' && d.ten.join() === n8.map((x) => x.ten).join(), JSON.stringify(d)); let x = await m.tran(); if (x) p.hong(`${m.ten}: ${x}`); await m.chup(`chon-nui-${rong}-8.png`);
  await sang('Lớp 9'); d = await xem(); p.dung(`${m.ten}: sang nhóm Lớp 9, đủ núi`, d.bat === 'Lớp 9' && d.ten.join() === n9.flatMap((x) => [x.ten, ...kt.filter((k) => n9.filter((y) => k.nui.includes(y.id)).pop() === x).map((k) => k.ten)]).join(), JSON.stringify(d)); x = await m.tran(); if (x) p.hong(`${m.ten}: ${x}`); await m.chup(`chon-nui-${rong}-9.png`);
  await m.js(`document.querySelector('.the-nui').click()`); await W(900); p.dung(`${m.ten}: chọn núi lớp 9 thì bản đồ sang núi ấy`, (await m.js(`return document.querySelector('.nui-dang').innerText`)).includes(n9[0].ten)); await m.chup(`chon-nui-${rong}-ban-do.png`);
  await m.js(`document.querySelector('.nui-dang').click()`); await W(300); d = await xem(); p.dung(`${m.ten}: mở lại thì đúng nhóm Lớp 9`, d.bat === 'Lớp 9', JSON.stringify(d)); p.dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi[0]);
}

// Giả làm iPad (cảm ứng, không chuột): chọn từng ô và từng nút, không được có khung bao quanh. Máy tính đi bằng phím Tab thì vẫn phải thấy.
// Logo và tên người làm app: luôn thấy trọn ở màn chính, kể cả hôm cột phải đầy nhất; màn chào không đẩy chú sao la ra ngoài
async function thuongHieu([rong, cao]) {
  const m = await c.may(`logo ${rong}`, rong, cao, app.url), trong = (s) => m.js(`const e=document.querySelector('${s}'),b=e&&e.getBoundingClientRect();return !!b&&b.width>0&&b.top>=0&&b.bottom<=innerHeight&&b.right<=innerWidth`);
  await m.mo(); p.dung(`${m.ten}: màn chào thấy trọn logo, sao la, tên người làm`, (await trong('.chao .logo')) && (await trong('.man-chao > .nhan-vat')) && (await trong('.ai-lam span')));
  const cau = Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['x' + i, { den: '2026-01-01', h: 0, d: 0, s: 1 }])), qua = [{ met: 600, qua: 'Cả nhà đi xem phim rồi ăn kem ở trung tâm', nhan: false }];
  for (const [ten, dl] of [['ngày thường', {}], ['hôm có câu cần ôn', { cau }]]) { await m.kho({ met: 420, thuong: qua, tieng: false, ...dl }); await m.mo(); const du = await m.js(`const a=document.querySelector('.bang-ben');return a.scrollHeight-a.clientHeight`); p.dung(`${m.ten}, ${ten}: thấy trọn logo, cột không phải cuộn`, (await trong('.hieu .logo')) && (await trong('.hieu p')) && du <= 0, 'dư ' + du); }
}

async function khung() {
  const m = await c.may('chạm', 1024, 768, app.url), tab = async () => { for (const type of ['keyDown', 'keyUp']) await m.G('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); };
  const kieu = (hover, pointer) => m.G('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: hover }, { name: 'pointer', value: pointer }] }); await kieu('none', 'coarse'); await m.G('Emulation.setTouchEmulationEnabled', { enabled: true });
  const soat = async (man) => { await tab(); const r = await m.js(`const r=[];let n=0;for(const e of document.querySelectorAll('input:not([type=file]),button,a,summary')){if(!e.getBoundingClientRect().width||e.disabled)continue;e.focus();if(document.activeElement!==e)continue;n++;const k=getComputedStyle(e);if(k.outlineStyle!=='none'&&parseFloat(k.outlineWidth)>0)r.push(e.id||e.className||e.tagName)}return {n,r}`); p.dung(`${man}: ${r.n} ô và nút không hiện khung khi chạm`, r.n && !r.r.length, r.r.join(', ')); };
  await m.mo(); await soat('màn chào'); await m.kho(nhieuCau); await m.mo(); await soat('bản đồ'); await vaoPH(m); await soat('phụ huynh'); await m.mo(cacMan[1]); await soat('nghe giảng'); await m.nut('làm bài luôn'); await W(700); await soat('làm bài');
  await m.G('Emulation.setTouchEmulationEnabled', { enabled: false }); await kieu('hover', 'fine'); await tab(); p.dung('máy tính đi bằng phím Tab vẫn thấy nút đang chọn', (await m.js(`const b=[...document.querySelectorAll('button')].find(x=>x.getBoundingClientRect().width&&!x.disabled);b.focus();return getComputedStyle(b).outlineStyle`)) === 'solid');
}
await Promise.all([[1024, 768], [768, 1024], [390, 844], [1440, 900]].map(tran).concat(phuHuynh(), nhieuThang([390, 844, true]), nhieuThang([1024, 768, false]), khoaChang(), khung(), thuongHieu([1024, 748]), thuongHieu([768, 1004]), chonNui([1024, 768]), chonNui([390, 844])).map((v) => v.catch((e) => p.hong(e.message))));
await c.dong(); await app.tat(); p.xong('Các màn hình'); process.exit();
