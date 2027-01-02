// CẬP NHẬT VÀ KHÔNG CẦN MẠNG: phát hành bản mới trên một bản sao của app, iPad giả phải tự nhận, không cắt ngang bài, tắt mạng vẫn học được.
//   node cong-cu/thu/cap-nhat.mjs
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GOC, TAM, cacChang, congTrong, docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
const p = phieu(), sao = mkdtempSync(join(TAM, 'ban-')); for (const f of ['app', 'noi-dung', 'hinh', 'cong-cu', 'index.html', 'manifest.webmanifest', 'package.json']) cpSync(join(GOC, f), join(sao, f), { recursive: true });
const goi = () => execFileSync(process.execPath, [join(sao, 'cong-cu', 'dong-goi.js'), '--chua-du-tieng'], { encoding: 'utf8' }).match(/bản (\w+)/)[1];
// Đổi tên chặng đầu tiên để biết app đang dùng bản nào
const mon = docJSON('mon.json')[0], dau = docJSON(`${mon.thu_muc}/muc-luc.json`).mach[0].chang[0], cuoi = cacChang([]).at(-1);
const doiTen = (them) => { for (const x of ['muc-luc.json', dau.file]) { const f = join(sao, 'noi-dung', mon.thu_muc, x), s = readFileSync(f, 'utf8'); let lan = 0; writeFileSync(f, s.replace(/("ten":\s*")([^"]*)(")/g, (h, a, b, c) => (b.replace(/ \(mới \d\)$/, '') === dau.ten && !lan++ ? a + dau.ten + them + c : h))); } };
const cong = await congTrong(); let app = await moApp(sao, cong); const c = await mayTinh({ them: ['--autoplay-policy=no-user-gesture-required'] }), ip = await c.may('iPad', 1024, 768, app.url + '?offline', true);      // true: cất app trên ổ đĩa như iPad thật. Mở kiểu thường thì Chrome cất trong bộ nhớ tạm, máy thiếu bộ nhớ là rơi mất file, báo hỏng oan
const goiLai = () => ip.js(`dispatchEvent(new Event('online'));document.dispatchEvent(new Event('visibilitychange'))`), ban = () => ip.js(`return (await caches.keys()).join(',')`);
try {
  // Ở đây chỉ thử cách cập nhật nên bản sao này khỏi soát nội dung, nhanh hơn bốn phút. Nội dung đã có lệnh dong-goi.js soát trước khi đẩy
  writeFileSync(join(sao, 'cong-cu', 'kiem-tra.js'), `export const soat = () => ({ loi: [], tom: '', thieuTieng: [] });\n`); const b1 = goi();
  // Máy mới cài, vướng một file chưa khớp quá lâu nên hỏng cả lượt tải đầu: cứ để app mở, nó phải tự tải tiếp
  const ml = join(sao, 'noi-dung', mon.thu_muc, 'muc-luc.json'), dung = readFileSync(ml, 'utf8'); writeFileSync(ml, dung + ' '); await ip.mo();
  p.dung('lượt tải đầu hỏng thật', await ip.doi(`!(await navigator.serviceWorker.getRegistration())&&(await caches.keys()).length===1`, 120000)); writeFileSync(ml, dung);
  p.dung('lần đầu mở không tự tải lại trang', await ip.doi(`!!navigator.serviceWorker.controller`, 180000) && !(await ip.chu()).includes('Vừa cập nhật'));
  p.dung('tải xong thì báo Đã tải đủ bài', await ip.doi(`document.querySelector('.bao-nho')?.innerText.includes('Đã tải đủ bài')`, 40000));
  await ip.dien('#ten', 'Minh'); await ip.nut('Bắt đầu leo'); await ip.doi(`!!document.querySelector('.ban-do')`); await W(500); p.dung('đã lưu bản đầu', (await ban()) === 'hoc-tot-' + b1, await ban());

  await ip.js(`window.dau=1`); doiTen(' (mới 2)'); const b2 = goi(); await goiLai();
  p.dung('đang ở bản đồ: tự đổi sang bài mới', await ip.doi(`!window.dau&&document.body.innerText.includes('(mới 2)')`, 180000)); p.dung('có báo Vừa cập nhật bài mới', (await ip.chu()).includes('Vừa cập nhật bài mới'));
  await ip.doi(`(await caches.keys()).join()==='hoc-tot-${b2}'`); p.dung('dọn bản cũ, giữ nguyên tên và tiến độ', (await ban()) === 'hoc-tot-' + b2 && (await ip.chu()).includes('Minh'));

  const bai = `#/hoc/y/${dau.id}/a`; await ip.js(`location.hash='${bai}'`); await W(900); await ip.js(`window.dau=1`); doiTen(' (mới 3)'); const b3 = goi(); await goiLai(); await ip.doi(`!!(await navigator.serviceWorker.getRegistration()).waiting`, 180000); await W(500);
  p.dung('đang nghe giảng: tải ngầm, không cắt ngang', await ip.js(`return window.dau===1&&location.hash==='${bai}'`) && (await ban()).includes(b3)); await ip.js(`location.hash='#/'`); p.dung('về bản đồ thì đổi sang bài mới', await ip.doi(`!window.dau&&document.body.innerText.includes('(mới 3)')`));

  await W(500); await ip.js(`window.dau=1`); doiTen(' (mới 4)'); goi(); const tot = readFileSync(ml, 'utf8'); writeFileSync(ml, tot + ' '); await goiLai(); await W(3000);
  p.dung('file tải về chưa khớp: giữ nguyên bản cũ', await ip.js(`return window.dau===1&&document.body.innerText.includes('(mới 3)')`)); writeFileSync(ml, tot); p.dung('hỏng thoáng qua thì tự thử lại, tải đủ thì đổi', await ip.doi(`document.body.innerText.includes('(mới 4)')`, 180000)); await W(500);

  await app.tat(); await ip.mo(); p.dung('tắt mạng vẫn mở được bản mới nhất', (await ip.chu()).includes('(mới 4)'));
  const thieu = await ip.js(`let t=0;for(const mon of await (await fetch('noi-dung/mon.json')).json()){ if(!mon.giong) continue; const d=(await (await fetch('noi-dung/am-thanh/'+mon.id+'.json')).json()).loi; for(const v of Object.values(d)){ const r=await fetch('noi-dung/am-thanh/'+v.f).catch(()=>null); if(!r||!r.ok||(await r.blob()).size<3000) t++; } } return t`); p.dung('tắt mạng vẫn đủ mọi file tiếng', thieu === 0, 'thiếu ' + thieu);
  await ip.js(`const q=HTMLAudioElement.prototype,cu=q.play;q.play=function(){window.loa=this;return cu.call(this)};location.hash='#/hoc/y/${cuoi.id}/${cuoi.y[0].id}'`); p.dung('tắt mạng bài cuối vẫn giảng có tiếng', await ip.doi(`window.loa&&loa.src.startsWith('blob:')&&loa.currentTime>1`));
  app = await moApp(sao, cong); doiTen(' (mới 5)'); goi(); await ip.mo(); p.dung('có mạng lại: tự nhận bản mới', await ip.doi(`document.body.innerText.includes('(mới 5)')`, 180000));
  p.dung('không lỗi JS', !ip.loi.length, ip.loi.slice(0, 2).join(' || '));
} catch (e) { p.hong('dừng giữa chừng: ' + e.message + ' ' + (e.stdout || '').slice(-400) + ' ' + ip.loi.slice(0, 2).join(' | ')); }
await c.dong(); await app.tat(); rmSync(sao, { recursive: true, force: true }); p.xong('Cập nhật và không cần mạng'); process.exit();
