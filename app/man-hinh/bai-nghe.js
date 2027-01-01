// BÀI NGHE NHIỀU CÂU của môn Tiếng Anh: một bài nghe, bốn câu nằm cùng một màn. Dùng ở bài kiểm tra, lượt học và bài thi của Núi 6.
//   Ý ghi:   nhom: { n1: { de: "Listen and choose A, B or C.", viec: "Nghe hai bạn nói chuyện." } }
//   Câu ghi: nhom: "n1", nghe: "A: ...\nB: ..."    bốn câu cùng nhóm đứng liền nhau, cùng một lời nghe; câu thay thứ mấy cũng vậy
// Mỗi câu vẫn là một câu riêng trong đề, trong lịch ôn: hỏi lẻ một câu thì hiện như câu nghe thường.
import { h, chu, hinh } from '../dom.js';
import { banPhim } from '../ban-phim.js';
import { dangNgung, docTiep, dungMau, napMau, phatMau, thieuMau } from '../giong-noi.js';
import { THU_LOA, cacBan } from '../tao-cau.js';
import { nutLoa } from '../nghe.js';
import DANG from '../dang-cau/index.js';

export const NGHE_TOI_DA = 2;      // bài kiểm tra học kì: mỗi bài được nghe mấy lần. Lượt học, bài thi cuối núi thì nghe thoải mái, có nghe chậm
const CHU_SO = { 2: 'hai', 3: 'ba', 4: 'bốn', 5: 'năm' };

// Các câu cùng bài nghe với câu thứ i trong hàng: [câu đầu, câu cuối]. Câu lẻ thì trả về null
export function khoangNhom(hang, i) {
  const cung = (x, z) => x && !x.on && x.cau.nhom && x.y === z.y && x.cau.nhom === z.cau.nhom && x.phan === z.phan;
  let a = i, b = i;
  if (!cung(hang[i], hang[i])) return null;
  while (cung(hang[a - 1], hang[i])) a--;
  while (cung(hang[b + 1], hang[i])) b++;
  return b > a ? [a, b] : null;
}

// Bài làm dở cất sẵn lời nghe, mà bản mới đã sửa lời thì tiếng cũ không còn: đổi sang lời mới. Câu hỏi cũng đã sửa thì ra lại câu ấy, em làm lại. Trả về mã những bài phải nghe lại từ đầu
export function vaBaiNghe(hang) {
  const lai = new Set();
  for (let i = 0; i < hang.length; i++) {
    const [a, c] = khoangNhom(hang, i) || [i, i]; i = c;
    if (!hang[a].cau.nhom || hang[a].on || !thieuMau(hang[a].cau.nghe)) continue;
    const ds = hang.slice(a, c + 1), ban = ds.map((x) => cacBan(x.y.cau.find((q) => x.ma.endsWith('/' + q.id)) || x.cau)), khop = (x, b) => b && ['de', 'cau_go', 'dung', 'nhieu', 'dap'].every((t) => JSON.stringify(x.cau[t]) === JSON.stringify(b[t]));
    const k = Math.max(0, ban[0].findIndex((_, j) => ds.some((x, n) => khop(x, ban[n][j]))));
    ds.forEach((x, n) => { const b = ban[n][k] || ban[n][0]; if (khop(x, b)) { x.cau.nghe = b.nghe; return; } x.cau = { ...b, cho: x.cau.cho }; x.nho = undefined; x.du = false; lai.add(`${x.y.id}/${b.nhom}`); });
  }
  return lai;
}

// Nút thử loa: đọc một câu ngắn, không tính lượt nghe
export const nutThuLoa = () => { const e = nutLoa(THU_LOA, '.sang.thu-loa'); e.append('Thử loa'); e.setAttribute('aria-label', 'Thử loa'); napMau([THU_LOA]); return e; };

// Khung nghe to. toiDa: được nghe mấy lần (0 là bao nhiêu cũng được, có nghe chậm);  daNghe: đã nghe mấy lần;  dem(n): vừa bắt đầu lần thứ n, ghi lại ngay;  hien: đã chấm, hiện lời
export function khungBaiNghe(loi, { ten, de, viec, so = 4, toiDa = 0, daNghe = 0, dem = () => {}, hien = false } = {}) {
  let n = daNghe, dang = '', hong = false;      // dang: "" đang nghỉ, "doc" đang đọc, "ngung" iPad ngắt giữa chừng
  const nut = h('button.nut-nghe', { type: 'button', onclick: () => bam() }), cham = h('button.nut-phu', { type: 'button', onclick: () => bam(0.7) }, 'Nghe chậm');
  const cho = h('div.luot-nghe', { role: 'status' }), thu = nutThuLoa(), khung = h('section.the-nghe', {}, nut, h('div.viec-nghe', {}, h('b', {}, `${ten}. ${de}`), h('span', {}, viec || `Đọc trước cả ${CHU_SO[so]} câu rồi mới bấm nghe.`)), cho, toiDa && !hien ? thu : null);
  napMau([loi]);
  const het = () => toiDa && n >= toiDa;
  function ve() {
    const chu1 = dang === 'ngung' ? 'Nghe tiếp' : dang ? 'Đang đọc' : hien ? 'Nghe lại' : het() ? 'Hết lượt nghe' : `Nghe lần ${n + 1}`;
    thu.hidden = !!n || !!dang;      // nghe rồi thì khỏi thử loa nữa
    nut.replaceChildren(hinh('loa'), chu1); nut.disabled = dang === 'doc' ? !!toiDa : !dang && !hien && !!het();
    cho.replaceChildren(...(hien ? [cham] : toiDa ? [h('span.cham-luot', { 'aria-hidden': 'true' }, Array.from({ length: toiDa }, (_, i) => h('i' + (i < n ? '.roi' : '')))), h('span', {}, hong ? 'Chưa ra tiếng, em bấm lại nhé' : n ? `Đã nghe ${n} trên ${toiDa} lần` : `Được nghe ${toiDa} lần`)]
      : [h('span', {}, n ? `Đã nghe ${n} lần${n > NGHE_TOI_DA ? ', vào đề thật chỉ được hai' : ''}` : 'Nghe bao nhiêu lần cũng được'), cham]));
  }
  function bam(toc = 1) {
    if (dang === 'ngung') return docTiep().then((duoc) => { if (duoc) { dang = 'doc'; ve(); } });
    const truoc = n; hong = false; if (toiDa && !hien) nut.disabled = true;      // bấm đúp không mất hai lượt
    // Lượt nghe tính từ lúc tiếng thật sự phát ra: máy trục trặc thì không mất lượt, mà tắt app giữa chừng cũng không được thêm lượt
    phatMau(loi, { nut, toc, dau: () => { dang = 'doc'; if (!hien) { n++; dem(n); } ve(); }, xong: () => { dang = ''; ve(); }, ngung: () => { dang = 'ngung'; ve(); }, dut: () => { dang = ''; ve(); }, hong: () => { dang = ''; hong = true; if (n > truoc) { n = truoc; dem(n); } ve(); } });      // tiếng hỏng giữa chừng thì trả lại lượt
  }
  // Em ra ngoài rồi quay lại lúc đang đọc dở: đọc tiếp, không tính thêm lượt
  const quayLai = () => {
    if (!khung.isConnected && !dang) return document.removeEventListener('visibilitychange', quayLai);
    if (!document.hidden && dang && dangNgung()) docTiep().then((duoc) => { dang = duoc ? 'doc' : 'ngung'; ve(); });
  };
  document.addEventListener('visibilitychange', quayLai);
  ve();
  if (hien) khung.append(loiNghe(loi));
  return { khung, hienLoi: () => { if (hien) return; if (dang) dungMau(); hien = true; ve(); khung.append(loiNghe(loi)); }, daNghe: () => n, dangDoc: () => !!dang };
}
const loiNghe = (loi) => h('p.loi-nghe', {}, loi.split('\n').map((d) => h('span', {}, d)));

// Lưới các thẻ câu. ds: [{ cau, so: câu số mấy, nho, doi(nho, đủ chưa), xem: đã chấm thì { dung, vi } }]
// Câu gõ chữ thì cả lưới chung một bàn phím, nằm riêng dưới lưới nên không che câu nào
export function luoiCau(ds) {
  const coGo = ds.some((x) => x.cau.dang === 'go-chu' && !x.xem), phim = coGo ? banPhim({ so: true, cach: true }) : null, the = [];
  const nhin = (i) => { const cuon = the[i].khung.closest('.giua'); if (!i && cuon) cuon.scrollTop = 0; else the[i].khung.scrollIntoView({ block: 'nearest' }); if (!phim || ds[i].cau.dang !== 'go-chu') return; the.forEach((t, k) => t.khung.classList.toggle('dang-go', k === i)); phim.noi(the[i].o.go); };
  ds.forEach((x, i) => {
    const than = h('div.than-cau'), go = x.cau.dang === 'go-chu', o = DANG[x.cau.dang].ve(than, x.cau, () => { x.nho = o.lay(); x.doi(x.nho, o.san()); }, x.nho, go ? { khung: null, noi() {} } : undefined);
    x.nho = o.lay();
    const loi = h('div.loi-the'), khung = h('article.the-cau' + (x.cau.dang === 'chon' && x.cau.nhieu.length < 2 ? '.hai-o' : ''), go && phim ? { onclick: () => nhin(i) } : {}, h('span.so-cau', {}, String(x.so)), h('div', {}, go ? null : chu('h2', x.cau.de), than, loi));
    the.push({ khung, o, than, loi });
    if (x.xem) ketThe(the[i], x);
  });
  if (phim) nhin(Math.max(0, ds.findIndex((x) => x.cau.dang === 'go-chu' && !x.nho)));
  return { khung: h('div.luoi-cau' + (ds.some((x) => x.cau.dang === 'go-chu') ? '.go' : ''), {}, the.map((t) => t.khung)), phim: phim && phim.khung, the, nhin };
}
// Cả màn của một bài nghe trong bài thi, bài kiểm tra. ds: các câu trong hàng [{ cau, y, nho, du, dung, vi }]; so(x): câu số mấy; xem: đã chấm; doi(x): em vừa đổi câu trả lời
export function manNghe(ds, { ten, so, xem, doi, ...nghe }) {
  const { cau, y } = ds[0], khung = khungBaiNghe(cau.nghe, { ten, ...y.nhom[cau.nhom], so: ds.length, hien: xem, ...nghe });
  const luoi = luoiCau(ds.map((x) => ({ cau: xem ? x.cau : { ...x.cau, thi: true }, so: so(x), nho: x.nho, xem: xem ? x : null, doi: (nho, du) => { x.nho = nho; x.du = du; doi(x); } })));
  ds.forEach((x, j) => { x.nho = luoi.the[j].o.lay(); });      // nhớ luôn chỗ của từng ô, quay lại thì ô nào vẫn ở chỗ ấy
  return { cot: h('div.cot-cau.cot-nghe', {}, khung.khung, luoi.khung), phim: luoi.phim || '', nhin: luoi.nhin, dangDoc: khung.dangDoc };
}
// Câu hỏi lẻ ở lượt ôn: thêm lời dặn của cả bài nghe lên trước câu hỏi
export const cauLe = (m, cau) => (cau.nhom && m.y.nhom && cau.dang !== 'go-chu' ? { ...cau, de: `${m.y.nhom[cau.nhom].de}\n${cau.de}` } : cau);
// Chấm xong một thẻ: hiện đáp án, câu sai thì kèm lời giải
export function ketThe(t, { cau, xem }) {
  t.o.hien(xem.dung); t.khung.classList.add(xem.dung ? 'dung' : 'sai'); t.khung.classList.remove('dang-go');
  t.loi.replaceChildren(...(xem.vi ? [chu('p.vi-the', xem.vi)] : []), ...(cau.giai || []).map((g) => chu('p', g)));
}
