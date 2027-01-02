// Mở app, chuyển màn hình và bật chế độ không cần mạng.
import { h, hopHoi } from './dom.js';
import { canhNen } from './canh-nui.js';
import { saoLa } from './nhan-vat.js';
import { dongAi, logo } from './thuong-hieu.js';
import { khoiTao, kiemTra, locNui } from './hoc-lieu.js';
import { baiDo, dangXem, kho, ktDo, luu, veBanGoc } from './kho.js';
import { coKho, khoiDongGui, taiKhoan } from './dong-bo.js';
import { khoiDongBaiViet } from './bai-viet.js';
import { conGiao } from './giao-lai.js';
import { khoiDongSach } from './trang-sach.js';
import { batCheDoXem, coCon, manChuaCo, manDangNhap } from './man-hinh/bo-me.js';
import { manBanDo } from './man-hinh/ban-do.js';
import { manHoc } from './man-hinh/luot-hoc.js';
import { dangVietDo } from './man-hinh/viet-vo.js';
import { manThi } from './man-hinh/bai-thi.js';
import { manKt, quaGio } from './man-hinh/kiem-tra.js';
import { manDiemKt } from './man-hinh/tam-kt.js';
import { manPhuHuynh } from './man-hinh/phu-huynh.js';

const goc = document.getElementById('man');
let dangMo = null, luotMo = 0;

// Bố mẹ giao làm lại thì xong việc ấy đã. Bài đang làm dở vẫn vào tiếp được, vì có bài đồng hồ đang chạy
const phaiDoi = ([loai, id, y]) => !dangXem() && conGiao().length > 0 && !(loai === 'giao' || loai === 'kt-diem' || (loai === 'kt' && ktDo(id)) || (loai === 'thi' && baiDo(id)) || (loai === 'y' && dangVietDo(`${id}/${y}`)));
const nhacGiao = (n) => hopHoi('Bố mẹ giao việc trước đã', `Em làm lại ${n} câu bố mẹ giao, chừng ${n + 2} phút, rồi vào bài khác nhé.`, [['Đóng', null, true], ['Làm ngay', () => { location.hash = '#/hoc/giao'; }]]);

async function chuyen() {
  const nay = ++luotMo;
  if (dangMo && dangMo.dung) dangMo.dung();
  dangMo = null;
  let [, man, ...ts] = location.hash.split('/');
  try {
    const laBoMe = taiKhoan() && taiKhoan().vai === 'xem';
    if (laBoMe) {
      await batCheDoXem(chuyen);
      if (!coCon()) return manChuaCo(goc);
      if (dangXem()) veBanGoc();        // bỏ mọi thứ bố mẹ vừa làm thử
    } else if (man === 'dang-nhap' && coKho()) return manDangNhap(goc, chuyen);
    locNui();
    if (!kho().ten) return chao();
    const doi = man === 'hoc' && phaiDoi(ts);
    if (doi) { history.replaceState(null, '', '#/'); man = ''; }
    const treo = man !== 'hoc' && man !== 'phu-huynh' && quaGio(!man);      // bài kiểm tra hết giờ lúc app đang tắt: nộp luôn. Bố mẹ vẫn vào được trang của mình
    if (treo) { location.hash = `#/hoc/kt/${treo.id}`; return; }
    if (man === 'hoc' && ts[0] === 'kt') { const moi = await manKt(goc, ts[1], ts[2], () => nay === luotMo); if (nay === luotMo) dangMo = moi; }
    else if (man === 'hoc' && ts[0] === 'kt-diem') dangMo = await manDiemKt(goc, kiemTra.find((k) => k.id === ts[1]));
    else if (man === 'hoc') dangMo = await (ts[0] === 'thi' ? manThi(goc, ts[1]) : manHoc(goc, { loai: ts[0], idChang: ts[1], idY: ts[2] }));
    else if (man === 'phu-huynh') dangMo = manPhuHuynh(goc);
    else { dangMo = await manBanDo(goc); if (doi && nay === luotMo) nhacGiao(conGiao().length); }
  } catch (e) {
    console.error(e);
    goc.replaceChildren(h('div.bao-loi', {}, h('h1', {}, 'Phần này chưa mở được'), h('p', {}, e.message),
      h('button.nut', { type: 'button', onclick: () => { location.hash = '#/'; chuyen(); } }, 'Về bản đồ')));
  }
}

function chao() {
  const o = h('input', { type: 'text', id: 'ten', maxlength: '20', autocomplete: 'off', placeholder: 'Ví dụ: Minh' });
  goc.replaceChildren(h('section.man-chao', {}, h('div.canh', { 'aria-hidden': 'true', html: canhNen() }), saoLa('chao'),
    h('form.chao', { onsubmit: (e) => { e.preventDefault(); const t = o.value.trim(); if (!t) { o.focus(); return; } kho().ten = t; luu(); chuyen(); } },
      logo(), h('h1', {}, 'Mỗi ngày leo một chặng'),
      h('p', {}, 'Nghe giảng một ý, rồi làm vài câu, chừng 10 đến 15 phút. Sai cũng không sao, app sẽ gợi ý từng bước.'),
      h('label', { for: 'ten' }, 'Em tên là gì?'), o,
      h('button.nut.lon', { type: 'submit' }, 'Bắt đầu leo'),
      coKho() ? h('a.nut-chu', { href: '#/dang-nhap' }, 'Bố mẹ đăng nhập để xem app của con') : null), dongAi()));
}

const ranh = () => (!location.hash || location.hash === '#/') && !document.querySelector('.nen-mo') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement ? document.activeElement.tagName : '');
const baoNho = (chu, giay) => { const b = h('p.bao-nho', { role: 'status' }, chu); document.body.append(b); setTimeout(() => b.remove(), giay * 1000); };
if (sessionStorage.getItem('vua-cap-nhat')) { sessionStorage.removeItem('vua-cap-nhat'); baoNho('Vừa cập nhật bài mới', 4); }
// Trên máy đang sửa bài (localhost) không lưu đệm, trừ khi mở kèm ?offline
const batOffline = 'serviceWorker' in navigator && (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.search.includes('offline'));
if (batOffline) {
  let coSan = !!navigator.serviceWorker.controller, dk;
  // Có bản mới thì tự đổi khi đang ở bản đồ. Đang nghe giảng hay làm bài thì đợi về bản đồ mới đổi.
  const xem = () => { if (dk.waiting && navigator.serviceWorker.controller && ranh()) { sessionStorage.setItem('vua-cap-nhat', '1'); dk.waiting.postMessage('dung-ban-moi'); } };
  // Trình duyệt cắt lượt tải nào quá chừng 5 phút, mạng rớt cũng hỏng cả lượt: 20 giây sau tự tải tiếp phần còn thiếu
  const theo = () => { const m = dk.installing; if (m) m.onstatechange = () => { if (m.state === 'installed') xem(); if (m.state === 'redundant') setTimeout(hoi, 20000); }; };
  const bat = () => navigator.serviceWorker.register('sw.js').then((r) => { dk = r; dk.onupdatefound = theo; theo(); });
  // Máy mới cài mà lượt tải đầu hỏng thì trình duyệt bỏ hẳn, phải bật lại chứ không hỏi bản mới được
  const hoi = () => { if (!document.hidden && navigator.onLine) (dk.installing || dk.waiting || dk.active ? dk.update() : bat()).then(xem, () => {}); };
  bat().then(() => {
    xem();
    addEventListener('hashchange', () => setTimeout(xem, 300));
    // App trên iPad có thể mở suốt nhiều ngày, nên phải tự hỏi bản mới mỗi khi mở màn hình, có mạng lại, và mỗi 30 phút
    document.addEventListener('visibilitychange', hoi); addEventListener('online', hoi); setInterval(hoi, 1800000);
  }).catch((e) => console.warn('Chưa bật được chế độ không cần mạng:', e));
  // Lần đầu cài: tải xong hết bài và tiếng thì báo một lần, để biết lúc nào tắt mạng được
  navigator.serviceWorker.ready.then(() => { if (!localStorage.getItem('hoctot.du')) { localStorage.setItem('hoctot.du', '1'); baoNho('Đã tải đủ bài. Giờ tắt mạng vẫn học được.', 10); } });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (coSan) location.reload(); coSan = true; });
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

addEventListener('hashchange', chuyen);
khoiDongGui();
addEventListener('nhan-xet', () => { if (!dangXem() && ranh()) chuyen(); });      // bố mẹ vừa chấm bài: đang ở bản đồ thì hiện lời nhận xét ngay
// Bài kiểm tra hết giờ lúc em đang đứng ở bản đồ: đưa em vào chụp trang vở hoặc nộp bài
const xemGio = () => { if (!document.hidden && !dangXem() && ranh() && quaGio(true)) chuyen(); };
setInterval(xemGio, 20000); document.addEventListener('visibilitychange', xemGio);
addEventListener('them-bai', () => { baoNho('Vừa tải xong bài mới trong sách', 6); if (ranh()) chuyen(); });
khoiTao().then(chuyen).then(khoiDongBaiViet).then(khoiDongSach).catch((e) => { goc.replaceChildren(h('div.bao-loi', {}, h('h1', {}, 'Chưa mở được bài học'), h('p', {}, 'Lần đầu mở app cần có mạng. ' + e.message))); });
