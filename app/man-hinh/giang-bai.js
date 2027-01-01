// GIẢNG BÀI như trên lớp: nói đến đâu, chữ trên bảng hiện đến đó.
// Bài giảng gồm nhiều nhịp: {noi, bang, hinh, cot, xoa, dang, cho, tieng} và câu hỏi giữa giờ:
//   {chon, dung, khen, khen_lai, sua}: sua là một câu chung, hoặc mỗi lựa chọn một câu gợi ý (khi đó em được chọn lại)
//   {chon, doan: true, dap}: đoán thử, không chấm đúng sai, mỗi lựa chọn một câu đáp lại
// Môn Tiếng Anh: tu (thẻ từ), nghe (câu mẫu) được đọc sau lời cô, đọc tới đâu hiện tới đó; giau: chỉ nghe, chưa hiện chữ;
// Nhịp đầu tiên của bài nào cũng là lời chào (mo): thầy cô nói tên bài, bảng hiện tên bài thật to, sang nhịp sau thì xoá
//   noi_theo: chừng ấy giây cho em nói theo; chữ tiếng Anh cô tự đọc trong lời giảng thì kẹp ngoặc vuông: "Đi với [he] thì..."
import { h, chu, hinh } from '../dom.js';
import { kho, luu } from '../kho.js';
import { doc, coGiong, bao, dungMau, phatMau, thuLaiGiong } from '../giong-noi.js';
import { nutLoa } from '../nghe.js';
import { veHinh } from '../hinh-ve.js';
import { saoLa, saoLaSVG } from '../nhan-vat.js';

// Hai cột cùng số dòng thì mỗi dòng nằm một hàng: dòng dài phải xuống hàng thì cột kia vẫn ngang với nó. Cột trái vẫn đứng trước, để chữ hiện ra đúng thứ tự.
// Chữ đậm vắt qua nhiều dòng thì không tách được, để nguyên hai khối
function haiCot(cot) {
  const c = cot.map((x) => x.split('\n')), vat = (d) => ['**', '~~', '__', '$'].some((k) => d.replace(/_{3,}/g, '').split(k).length % 2 === 0);
  if (c[0].length !== c[1].length || c.flat().some(vat)) return h('div.dong-bang.hai-cot', {}, cot.map((x) => chu('div', x)));
  return h('div.dong-bang.hai-cot.deu', {}, c.map((ds, j) => ds.map((d, i) => { const e = chu(j ? 'div.phai' : 'div', d || '\u00a0'); e.style.gridArea = `${i + 1} / ${j + 1}`; return e; })));
}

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
      else if (/(^| )hv-/.test(n.className)) { n.classList.add('mau'); mau.push(n); }
      else di(n);
    });
  })(goc);
  return mau;
}

// Lời cô tách thành từng tiếng; chữ nằm trong ngoặc vuông là tiếng Anh, tô khác màu, không hiện dấu ngoặc
function tachLoi(s) {
  let anh = false;
  return s.split(/\s+/).filter(Boolean).map((t) => { if (t.includes('[')) anh = true; const e = h('span' + (anh ? '.en' : ''), {}, t.replace(/[[\]]/g, '') + ' '); if (t.includes(']')) anh = false; return e; });
}

export function giangBai(goc, y, { bai, phan, xong, thoat }) {
  const nhip = y.giang;
  let i = 0, dangChay = false, may = null, daHet = false, hen = null, doi = null;      // doi: đang đợi em (nghĩ, nói theo, trả lời), xong thì gọi lại để đợi tiếp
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
    if (n.mo) khoi.push(h('div.dong-bang.ten-bai', {}, h('p', {}, 'Bài học hôm nay'), h('strong', {}, bai), h('p', {}, `Phần ${phan}: ${y.ten}`)));
    if (n.hinh) khoi.push(h('div.dong-bang', {}, veHinh(n.hinh)));
    if (n.cot) khoi.push(haiCot(n.cot));
    if (n.bang) khoi.push(chu('div.dong-bang', n.bang));
    if (n.tu) khoi.push(h('div.the-tu', { style: `--so:${n.tu.length}` }, n.tu.map((t) => h('div.cho-doc', {}, t.tranh ? h('span.tranh', {}, t.tranh) : null, h('b', { style: `--dai:${Math.max(...t.c.split(/[ -]/).map((x) => x.length))}` }, t.c), h('span.am', {}, t.am), h('span.nghia', {}, t.n), nutLoa(t.c, '.sang', bamLoa)))));
    (n.nghe || []).forEach((s, k) => khoi.push(h('div.dong-bang.cau-mau.cho-doc', {}, nutLoa(s, '', bamLoa), n.giau ? h('b', {}, String(k + 1)) : chu('span', s))));
    return khoi;
  }
  // Em chạm loa trên bảng: đang đợi em thì đọc xong lại đợi tiếp, còn cô đang nói thì cô dừng
  function bamLoa(s, { nut }) {
    clearTimeout(hen);
    if (!doi) tamDung();
    phatMau(s, { nut, toc: Math.min(1, kho().tocDo), xong: doi });
  }
  // Cô nói xong thì tới lượt đọc mẫu, từng thẻ từ, từng câu một. Giữa hai từ để một quãng cho em nhẩm theo
  function docMau(n, tiep) {
    const cho = [...bang.querySelectorAll('.cho-doc')], ds = n.tu ? n.tu.map((t) => t.c) : n.nghe, { tocDo, tieng } = kho();
    const mot = (k) => {
      if (k >= ds.length) return tiep();
      const e = cho[k], het = () => { e.classList.remove('dang-doc'); sau((n.tu ? 1100 : 650) / tocDo, () => mot(k + 1)); };
      e.classList.remove('cho-doc'); e.classList.add('dang-doc'); bang.scrollTop = bang.scrollHeight;
      if (tieng) phatMau(ds[k], { toc: tocDo, xong: () => { if (dangChay) het(); } }); else sau(1300 / tocDo, het);
    };
    mot(0);
  }
  // Dựng lại bảng như trước nhịp k
  function dungBang(k) {
    let dau = 0;
    for (let j = 0; j <= k; j++) if (nhip[j].xoa || (j && nhip[j - 1].mo)) dau = j;
    bang.replaceChildren(...nhip.slice(dau, k).flatMap(vietDong));
    bang.querySelectorAll('.cho-doc').forEach((e) => e.classList.remove('cho-doc'));
  }

  function noi(n, cac, tiep) {
    const mau = cac.filter((e) => !e.matches('.the-tu, .cau-mau')).flatMap(tachMau);
    mau.forEach((m) => m.classList.add('an'));
    const tu = tachLoi(n.noi);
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
    dungMau();
    clearTimeout(hen);
    dangChay = true; doi = null; luaChon.replaceChildren();
    const n = nhip[i];
    dungBang(i);
    const cac = vietDong(n);
    bang.append(...cac);
    bang.scrollTop = bang.scrollHeight;
    veNut();
    const dieu = n.dang || 'noi';
    dang(dieu, true);
    const tiep = () => { if (n.chon) hoi(n); else if (n.cho || n.noi_theo) choNghi(n); else sau(600, qua); };
    noi(n, cac, () => { dang(dieu); if (n.tu || n.nghe) sau(250, () => docMau(n, tiep)); else tiep(); });
  }
  function qua() {
    if (i < nhip.length - 1) { i++; chay(); return; }
    dangChay = false; daHet = true; dang('mung'); veNut();
  }
  // Hỏi xong thì im lặng một lúc cho em nghĩ, đọc mẫu xong thì im lặng cho em nói theo, như thầy cô vẫn làm trên lớp
  function choNghi(n) {
    const giay = n.cho || n.noi_theo, het = () => { clearTimeout(hen); dungMau(); doi = null; luaChon.replaceChildren(); qua(); };
    dang(n.noi_theo ? 'noi' : 'nghi');
    doi = () => { if (dangChay) choNghi(n); };
    luaChon.replaceChildren(h('button.nut-phu.nghi', { type: 'button', onclick: het }, n.noi_theo ? 'Em nói xong rồi' : 'Em nghĩ xong rồi', h('i', { style: `animation-duration:${giay}s` })));
    sau(giay * 1000, het);
  }
  function hoi(n) {
    dang('nghi');
    let lanSai = 0;
    const choChon = () => {}, noiLai = (loiDap, tieng, tiep) => { if (may) may.dung(); doi = null; noi({ noi: loiDap, tieng }, [], tiep); };
    doi = choChon;
    const nut = n.chon.map((c, k) => chu('button.lua', c, { type: 'button', onclick: () => {
      if (n.doan) {
        nut.forEach((e, j) => { e.disabled = true; if (j === k) e.classList.add('da-doan'); });
        dang('noi', true);
        return noiLai(n.dap[k], (n.tieng_dap || [])[k], () => { dang('noi'); sau(600, qua); });
      }
      const dung = k === n.dung;
      bao(dung);
      dang(dung ? 'mung' : 'dong-vien');
      // Có gợi ý riêng cho từng lựa chọn: chưa đúng thì nghe gợi ý rồi chọn lại, không lộ đáp án. Sai lần nữa thì hiện đáp án, giảng tiếp
      if (!dung && Array.isArray(n.sua)) {
        lanSai++; nut[k].disabled = true; nut[k].classList.add('sai');
        return noiLai(n.sua[k], (n.tieng_sua || [])[k], () => { dang('nghi'); if (lanSai < 2) { doi = choChon; return; } hienDung(); sau(2000, qua); });
      }
      hienDung(k);
      const lai = lanSai && n.khen_lai;
      noiLai(dung ? (lai ? n.khen_lai : n.khen) : n.sua, dung ? (lai ? n.tieng_khen_lai : n.tieng_khen) : n.tieng_sua, () => sau(700, qua));
    } }));
    const hienDung = (k) => nut.forEach((e, j) => { e.disabled = true; if (j === n.dung) e.classList.add('dung'); else if (j === k) e.classList.add('sai'); });
    luaChon.replaceChildren(...nut);
    luaChon.scrollIntoView({ block: 'nearest' });
  }
  function tamDung() { if (may) may.dung(); dungMau(); clearTimeout(hen); dangChay = false; thay.classList.remove('dang-noi'); veNut(); }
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
