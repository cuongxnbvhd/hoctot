// CÁC MÀN HÌNH: tràn mép ở nhiều cỡ máy, trang Phụ huynh (nút bấm, hai bên cao bằng nhau), không hiện khung khi chạm.
//   node cong-cu/thu/man-hinh.mjs
import { cacChang, docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
const p = phieu(), app = await moApp(), c = await mayTinh(), ds = cacChang([]), nhieuCau = { met: 300, thuong: [{ met: 200, qua: 'Đi xem phim', nhan: false }], ma: '2580' };
const vaoPH = async (m) => { await m.mo('#/phu-huynh'); await m.doi(`!!document.querySelector('.ban-phim')`); await m.ma('2580'); return m.doi(`!!document.querySelector('.luoi')`); };
const cacMan = ['#/', `#/hoc/y/${ds[0].id}/a`, `#/hoc/y/${ds.at(-1).id}/${ds.at(-1).y[0].id}`, `#/hoc/thu-thach/${ds[0].id}`, `#/hoc/thu-thach/${ds.at(-1).id}`];

async function tran([rong, cao]) {
  const m = await c.may(`${rong}x${cao}`, rong, cao, app.url); await m.mo(); let x = await m.tran(); if (x) p.hong(`${m.ten} màn chào: ${x}`);
  await m.kho({ ...nhieuCau, tieng: false }); await m.mo();
  for (const u of cacMan) { await m.js(`location.hash='${u}'`); await W(800); x = await m.tran() || await m.js(`return document.documentElement.scrollWidth>innerWidth?'cả trang':''`); if (x) p.hong(`${m.ten} ${u}: ${x}`); await m.chup(`man-${rong}-${u.replace(/\W+/g, '-')}.png`); }
  if (!(await vaoPH(m))) p.hong(m.ten + ' không mở được Phụ huynh'); x = await m.tran(); if (x) p.hong(`${m.ten} Phụ huynh: ${x}`);
  const lech = await m.js(`const o={};document.querySelectorAll('.luoi > section').forEach(e=>{const b=e.getBoundingClientRect();(o[Math.round(b.top)]=o[Math.round(b.top)]||[]).push(Math.round(b.height))});return Object.values(o).filter(x=>new Set(x).size>1).map(x=>x.join(' khác ')).join('; ')`); if (lech) p.hong(`${m.ten} Phụ huynh, hai bên lệch chiều cao: ${lech}`);
  await m.chup(`man-${rong}-phu-huynh.png`); if (m.loi.length) p.hong(`${m.ten} lỗi JS ${m.loi[0]}`); console.log(`     ${m.ten}: đã xem ${cacMan.length + 2} màn`);
}

async function phuHuynh() {
  const m = await c.may('phụ huynh', 1024, 768, app.url); await m.mo(); await m.kho({ met: 300, chang: { [ds[0].id]: { sao: 2 } }, ma: '2580' }); await vaoPH(m);
  for (const [a, b] of [['500', 'Mua sách'], ['200', 'Đi xem phim']]) { await m.dien('#q-met', a); await m.dien('#q-ten', b); await m.nut('Thêm'); }
  const qua = () => m.js(`return [...document.querySelectorAll('.ds-qua li')].map(x=>x.innerText.replace(/\\s+/g,' ').trim()).join(' | ')`), luu = (k) => m.js(`return JSON.stringify(JSON.parse(localStorage.getItem('hoctot.v1')).${k})`);
  let d = await qua(); p.dung('thêm quà, xếp theo mốc, ghi còn bao nhiêu mét', /^200 m Đi xem phim Trao quà \| 500 m Mua sách Còn 200 m$/.test(d), d);
  await m.nut('Trao quà'); d = await qua(); p.dung('trao quà thì ghi Đã trao', /Đi xem phim Đã trao/.test(d), d); await m.js(`document.querySelector('.ds-qua li:last-child .nut-tron').click()`); p.dung('xoá quà, đã lưu vào máy', (await luu('thuong')) === '[{"met":200,"qua":"Đi xem phim","nhan":true}]', await luu('thuong'));
  await m.js(`document.querySelectorAll('.cot-ngay')[6].click()`); p.dung('chạm cột ngày xem chi tiết', (await m.chu()).includes('0 phút, 0 câu')); await m.js(`document.querySelector('summary').click()`); p.dung('mở bảng số không tràn', !(await m.tran()), await m.tran());
  await m.nut('Học lại từ đầu'); p.dung('chạm một lần chưa xoá', (await luu('met')) === '300'); await m.nut('Chạm lần nữa'); await m.doi(`!!document.querySelector('#ten')`); await m.dien('#ten', 'An'); await m.nut('Bắt đầu leo');
  p.dung('học lại từ đầu thì gõ được tên mới, giữ mã và quà', await m.doi(`document.body.innerText.includes('An')&&!!document.querySelector('.ban-do')`) && (await luu('ma')) === '"2580"' && (await luu('thuong')).includes('Đi xem phim')); p.dung('phụ huynh không lỗi JS', !m.loi.length, m.loi[0]);
}

// Giả làm iPad (cảm ứng, không chuột): chọn từng ô và từng nút, không được có khung bao quanh. Máy tính đi bằng phím Tab thì vẫn phải thấy.
async function khung() {
  const m = await c.may('chạm', 1024, 768, app.url), tab = async () => { for (const type of ['keyDown', 'keyUp']) await m.G('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); };
  const kieu = (hover, pointer) => m.G('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: hover }, { name: 'pointer', value: pointer }] }); await kieu('none', 'coarse'); await m.G('Emulation.setTouchEmulationEnabled', { enabled: true });
  const soat = async (man) => { await tab(); const r = await m.js(`const r=[];let n=0;for(const e of document.querySelectorAll('input:not([type=file]),button,a,summary')){if(!e.getBoundingClientRect().width||e.disabled)continue;e.focus();if(document.activeElement!==e)continue;n++;const k=getComputedStyle(e);if(k.outlineStyle!=='none'&&parseFloat(k.outlineWidth)>0)r.push(e.id||e.className||e.tagName)}return {n,r}`); p.dung(`${man}: ${r.n} ô và nút không hiện khung khi chạm`, r.n && !r.r.length, r.r.join(', ')); };
  await m.mo(); await soat('màn chào'); await m.kho(nhieuCau); await m.mo(); await soat('bản đồ'); await vaoPH(m); await soat('phụ huynh'); await m.mo(cacMan[1]); await soat('nghe giảng'); await m.nut('làm bài luôn'); await W(700); await soat('làm bài');
  await m.G('Emulation.setTouchEmulationEnabled', { enabled: false }); await kieu('hover', 'fine'); await tab(); p.dung('máy tính đi bằng phím Tab vẫn thấy nút đang chọn', (await m.js(`const b=[...document.querySelectorAll('button')].find(x=>x.getBoundingClientRect().width&&!x.disabled);b.focus();return getComputedStyle(b).outlineStyle`)) === 'solid');
}
await Promise.all([[1024, 768], [768, 1024], [390, 844], [1440, 900]].map(tran).concat(phuHuynh(), khung()).map((v) => v.catch((e) => p.hong(e.message))));
await c.dong(); await app.tat(); p.xong('Các màn hình'); process.exit();
