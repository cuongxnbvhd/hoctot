// MÀN KẾT QUẢ cuối một lượt học hay một bài thi: sao la leo thêm một đoạn, số mét, quà, phần nên xem lại.
import { h, chu, hinhMau } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { canhKetQua } from '../canh-nui.js';
import { kho } from '../kho.js';
import { nui } from '../hoc-lieu.js';

export const itDong = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const so = (x) => x.toLocaleString('vi-VN');

// dau: sao hoặc điểm nằm trên cùng;  dung: [số câu đúng, tổng, chữ ghi dưới], không có câu hỏi thì bỏ;  xemLai: các dòng nhắc;  moi: tấm mời đọc bài kèm;  nut: các nút cuối màn;  gon: bỏ hàng số mét
export function manKetQua(goc, { metDau, dau, vui, tieuDe, loiNhan, dung, xemLai, moi, nut, gon }) {
  const nay = kho().met;
  const quaNui = nui.filter((x) => x.met > metDau && x.met <= nay);
  const quaTang = kho().thuong.filter((x) => !x.nhan && x.met > metDau && x.met <= nay);
  // Ngọn núi đang leo: nếu vừa vượt thì vẽ ngọn đó, sao la lên tới đỉnh
  const nuiNay = quaNui[quaNui.length - 1] || nui.find((x) => x.met > nay) || nui[nui.length - 1];
  const chanNui = ([...nui].reverse().find((x) => x.met < nuiNay.met) || { met: 0 }).met;
  const phan = (x) => Math.max(0, Math.min(1, (x - chanNui) / (nuiNay.met - chanNui)));
  const canh = h('div.canh', { 'aria-hidden': 'true', html: canhKetQua() }), nguoiLeo = saoLa(quaNui.length || vui ? 'mung' : 'leo'), doCao = h('b', {}, so(nay));
  goc.replaceChildren(h('section.tong-ket', {},
    h('div.canh-ket-qua', {}, canh, h('p.bien-nui', {}, h('b', {}, nuiNay.ten), ` ${so(nuiNay.met)} m`), nguoiLeo),
    h('div.noi-dung', {}, dau, h('h1', {}, tieuDe), h('p', {}, loiNhan),
      gon ? null : h('dl.chi-so', {}, h('div', {}, hinhMau('len'), h('dd', {}, `+${nay - metDau}`), h('dt', {}, 'mét vừa leo')), dung ? h('div', {}, hinhMau('dich'), h('dd', {}, `${dung[0]}/${dung[1]}`), h('dt', {}, dung[2])) : null, h('div', {}, hinhMau('nui'), h('dd', {}, doCao), h('dt', {}, 'mét tất cả'))),
      quaNui.map((x) => h('p.moc-moi', {}, hinhMau('nui'), h('span', {}, `Em vừa vượt ${x.ten} (${x.noi}), cao ${so(x.met)} m.`))),
      quaTang.map((x) => h('p.moc-moi', {}, hinhMau('qua'), h('span', {}, `Em đạt mốc quà ${so(x.met)} m: ${x.qua}. Nói với người lớn để nhận nhé.`))),
      xemLai.length ? h('div.can-on', {}, h('h2', {}, 'Nên xem lại'), h('ul.ghi-nho', {}, xemLai.map((t) => chu('li', t)))) : null, moi,
      h('div.hang-nut', {}, nut))));
  leoLen(canh, nguoiLeo, doCao, phan(metDau), phan(nay), metDau, nay);
}

// Cho sao la đi dọc con đường từ độ cao cũ tới độ cao mới
function leoLen(canh, nguoiLeo, doCao, tu, den, m0, m1) {
  const svg = canh.querySelector('svg'), duong = canh.querySelector('.duong-len'), dai = duong.getTotalLength();
  let k, b;
  const doKhung = () => { canh.style.transform = ''; k = svg.getScreenCTM(); b = canh.getBoundingClientRect(); };
  const dat = (p) => {
    const d = duong.getPointAtLength(dai * p), y = d.y * k.d + k.f - b.top;
    const keo = Math.max(0, 215 - y);        // cầm dọc thì khung chỉ vừa chân núi: kéo cảnh xuống cho sao la không khuất
    canh.style.transform = `translateY(${keo.toFixed(1)}px)`;
    duong.style.strokeDasharray = `${dai * p} ${dai + 60}`;
    nguoiLeo.style.transform = `translate(${(d.x * k.a + k.e - b.left).toFixed(1)}px,${(y + keo).toFixed(1)}px)`;
  };
  doKhung();
  if (itDong()) { dat(den); return; }
  dat(tu);
  let dau = null;
  const buoc = (t) => {
    if (!nguoiLeo.isConnected) return;
    dau = dau || t;
    const p = Math.min(1, Math.max(0, (t - dau - 350) / 1500)), e = 1 - (1 - p) ** 3;
    dat(tu + (den - tu) * e); doCao.textContent = Math.round(m0 + (m1 - m0) * e).toLocaleString('vi-VN');
    if (p < 1) requestAnimationFrame(buoc);
  };
  requestAnimationFrame(buoc);
  const xoay = () => { if (nguoiLeo.isConnected) { doKhung(); dat(den); } else removeEventListener('resize', xoay); };
  addEventListener('resize', xoay);
}
