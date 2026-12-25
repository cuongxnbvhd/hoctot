// GIẢNG BÀI như trên lớp: nói đến đâu, chữ trên bảng hiện đến đó.
// Bài giảng gồm nhiều nhịp: {noi, bang, hinh, cot, xoa, dang, cho, tieng} và câu hỏi giữa giờ:
//   {chon, dung, khen, khen_lai, sua}: sua là một câu chung, hoặc mỗi lựa chọn một câu gợi ý (khi đó em được chọn lại)
//   {chon, doan: true, dap}: đoán thử, không chấm đúng sai, mỗi lựa chọn một câu đáp lại
import { h, chu, hinh } from '../dom.js';
import { kho, luu } from '../kho.js';
import { doc, coGiong, bao, thuLaiGiong } from '../giong-noi.js';
import { veHinh } from '../hinh-ve.js';
import { saoLa, saoLaSVG } from '../nhan-vat.js';

// Tách phần vừa viết lên bảng thành từng mẩu nhỏ để hiện dần
function tachMau(goc) {
  const mau = [];
  (function di(e) {
    [...e.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const m = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => { if (!t.trim()) { m.append(t); return; } const s = h('span.mau', {}, t); mau.push(s); m.append(s); });
        n.replaceWith(m);
      } else if (n.classList.contains('ct')) [...n.children].forEach((c) => { c.classList.add('mau'); mau.push(c); });
      else if (n.classList.contains('hv-thanh') || n.classList.contains('hv-truc')) { n.classList.add('mau'); mau.push(n); }
      else di(n);
    });
  })(goc);
  return mau;
}

export function giangBai(goc, y, { xong, thoat }) {
  const nhip = y.giang;
  let i = 0, dangChay = false, may = null, daHet = false, hen = null;
  const sau = (ms, viec) => { clearTimeout(hen); hen = setTimeout(() => { if (dangChay) viec(); }, ms); };
  const bang = h('div.bang-viet', { 'aria-live': 'off' });
  const loi = h('p.loi-giang');
  const dem = h('div.dem-nhip', { 'aria-hidden': 'true' }, nhip.map(() => h('span')));
  const nutChay = h('button.nut-tron.chinh', { type: 'button', onclick: () => (dangChay ? tamDung() : chay()) });
  const nutTocDo = h('button.nut-phu', { type: 'button', onclick: () => {
    const ds = [0.8, 1, 1.2]; kho().tocDo = ds[(ds.indexOf(kho().tocDo) + 1) % 3]; luu(); veNut(); if (dangChay) chay();
  } });
  const nutTieng = h('button.nut-phu', { type: 'button', onclick: () => { kho().tieng = !kho().tieng; thuLaiGiong(); luu(); veNut(); if (dangChay) chay(); } });
  const nutLam = h('button.nut', { type: 'button', onclick: () => { tamDung(); xong(daHet); } });
  const luaChon = h('div.hoi-lop');
  const thay = saoLa('noi');
  const dang = (kieu, noi) => { if (thay.dataset.kieu !== kieu) { thay.dataset.kieu = kieu; thay.innerHTML = saoLaSVG(kieu); } thay.classList.toggle('dang-noi', !!noi); };

  function veNut() {
    nutChay.replaceChildren(hinh(dangChay ? 'dung' : 'phat'));
    nutChay.setAttribute('aria-label', dangChay ? 'Tạm dừng' : 'Nghe tiếp');
    nutTocDo.textContent = { 0.8: 'Nói chậm', 1: 'Nói vừa', 1.2: 'Nói nhanh' }[kho().tocDo];
    nutTieng.replaceChildren(hinh(kho().tieng ? 'loa' : 'cam'), kho().tieng ? 'Có tiếng' : 'Tắt tiếng');
    nutLam.textContent = daHet ? 'Vào làm bài' : 'Bỏ qua, làm bài luôn';
    nutLam.classList.toggle('lon', daHet);
    nutLam.classList.toggle('mo', !daHet);
    [...dem.children].forEach((e, k) => { e.className = k < i ? 'qua' : k === i ? 'dang' : ''; });
  }

  function vietDong(n) {
    const khoi = [];
    if (n.hinh) khoi.push(h('div.dong-bang', {}, veHinh(n.hinh)));
    if (n.cot) khoi.push(h('div.dong-bang.hai-cot', {}, n.cot.map((c) => chu('div', c))));
    if (n.bang) khoi.push(chu('div.dong-bang', n.bang));
    return khoi;
  }
  // Dựng lại bảng như trước nhịp k
  function dungBang(k) {
    let dau = 0;
    for (let j = 0; j <= k; j++) if (nhip[j].xoa) dau = j;
    bang.replaceChildren(...nhip.slice(dau, k).flatMap(vietDong));
  }

  function noi(n, cac, tiep) {
    const mau = cac.flatMap(tachMau);
    mau.forEach((m) => m.classList.add('an'));
    const tu = n.noi.split(/\s+/).filter(Boolean).map((t) => h('span', {}, t + ' '));
    loi.replaceChildren(...tu);
    may = doc(n, {
      tienDo(p) {
        tu.forEach((e, k) => e.classList.toggle('roi', k < Math.ceil(p * tu.length)));
        const hien = p >= 1 ? mau.length : Math.ceil(p * 1.1 * mau.length);
        mau.forEach((m, k) => { if (k < hien) m.classList.remove('an'); });
      },
      xong: tiep,
    });
  }

  function chay() {
    if (may) may.dung();
    clearTimeout(hen);
    dangChay = true; luaChon.replaceChildren();
    const n = nhip[i];
    dungBang(i);
    const cac = vietDong(n);
    bang.append(...cac);
    bang.scrollTop = bang.scrollHeight;
    veNut();
    const dieu = n.dang || 'noi';
    dang(dieu, true);
    noi(n, cac, () => { dang(dieu); if (n.chon) hoi(n); else if (n.cho) choNghi(n); else sau(600, qua); });
  }
  function qua() {
    if (i < nhip.length - 1) { i++; chay(); return; }
    dangChay = false; daHet = true; dang('mung'); veNut();
  }
  // Hỏi xong thì im lặng một lúc cho em nghĩ, như thầy cô vẫn làm trên lớp
  function choNghi(n) {
    dang('nghi');
    luaChon.replaceChildren(h('button.nut-phu.nghi', { type: 'button', onclick: () => { clearTimeout(hen); luaChon.replaceChildren(); qua(); } }, 'Em nghĩ xong rồi', h('i', { style: `animation-duration:${n.cho}s` })));
    sau(n.cho * 1000, () => { luaChon.replaceChildren(); qua(); });
  }
  function hoi(n) {
    dang('nghi');
    let lanSai = 0;
    const noiLai = (loiDap, tieng, tiep) => { if (may) may.dung(); noi({ noi: loiDap, tieng }, [], tiep); };
    const nut = n.chon.map((c, k) => chu('button.lua', c, { type: 'button', onclick: () => {
      if (n.doan) {
        nut.forEach((e, j) => { e.disabled = true; if (j === k) e.classList.add('da-doan'); });
        dang('noi', true);
        return noiLai(n.dap[k], (n.tieng_dap || [])[k], () => { dang('noi'); sau(600, qua); });
      }
      const dung = k === n.dung;
      bao(dung);
      dang(dung ? 'mung' : 'dong-vien');
      // Có gợi ý riêng cho từng lựa chọn: chưa đúng thì nghe gợi ý rồi chọn lại, không lộ đáp án
      if (!dung && Array.isArray(n.sua)) {
        lanSai++; nut[k].disabled = true; nut[k].classList.add('sai');
        return noiLai(n.sua[k], (n.tieng_sua || [])[k], () => dang('nghi'));
      }
      nut.forEach((e, j) => { e.disabled = true; if (j === n.dung) e.classList.add('dung'); else if (j === k) e.classList.add('sai'); });
      const lai = lanSai && n.khen_lai;
      noiLai(dung ? (lai ? n.khen_lai : n.khen) : n.sua, dung ? (lai ? n.tieng_khen_lai : n.tieng_khen) : n.tieng_sua, () => sau(700, qua));
    } }));
    luaChon.replaceChildren(...nut);
    luaChon.scrollIntoView({ block: 'nearest' });
  }
  function tamDung() { if (may) may.dung(); clearTimeout(hen); dangChay = false; thay.classList.remove('dang-noi'); veNut(); }
  const den = (k) => { i = Math.max(0, k); daHet = false; chay(); };

  goc.replaceChildren(h('section.lop-hoc', {},
    h('header.dau-lop', {},
      h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: () => { tamDung(); thoat(); } }, hinh('dong')),
      h('h1', {}, y.ten), dem),
    h('div.khung-bang', {}, bang),
    h('div.ben-duoi', {}, thay, h('div.bong-noi', {}, loi, luaChon)),
    h('footer.dieu-khien', {},
      h('button.nut-tron', { type: 'button', 'aria-label': 'Câu trước', onclick: () => den(i - 1) }, hinh('truoc')),
      nutChay,
      h('button.nut-tron', { type: 'button', 'aria-label': 'Nghe lại từ đầu', onclick: () => den(0) }, hinh('lai')),
      nutTocDo, nutTieng, h('span.day'), nutLam)));
  if (!coGiong()) nutTieng.title = 'Máy này chưa có giọng đọc tiếng Việt';
  veNut();
  chay();
  return { dung: tamDung };
}
