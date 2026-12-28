// TRANG PHỤ HUYNH: khoá bằng mã 4 số. Chia thành các mục, mỗi lần mở một mục: #/phu-huynh/<mục>
import { h, hinh, hinhMau, sao } from '../dom.js';
import { dangXem, kho, luu, ngayISO } from '../kho.js';
import { cacCon, chonCon } from './bo-me.js';
import { chamTiep, mucBaiViet } from './cham-bai.js';
import { theSach } from './nap-sach.js';
import { mucCaiDat } from './cai-dat.js';
import { cacMon, demChang, demSao, tranhNui } from './chon-nui.js';
import { baiCho } from '../bai-viet.js';
import { chuDiem, chuaQua, diemThi, mach, moThi, taiChang, tinhTrang, timCau, viecTiep } from '../hoc-lieu.js';
import { bayNgay, chuoiNgay } from '../lich-on.js';
import { saoLa } from '../nhan-vat.js';

let daMo = false, monXem = null, nuiMo = null;      // môn và ngọn núi đang mở ở mục Bài học
const phut = (g) => Math.round(g / 60), so = (n) => n.toLocaleString('vi-VN');
const veNha = () => { location.hash = '#/'; };

export function manPhuHuynh(goc) {
  if (daMo || dangXem()) trang(goc); else hoiMa(goc);
  return { dung() { daMo = false; } };
}

function hoiMa(goc) {
  const moi = !kho().ma;
  let go = '', dem = 0;
  const o = h('div.o-ma', { 'aria-live': 'polite' }), loi = h('p.phu', {}, moi ? 'Mã này để cháu không tự sửa phần thưởng và tiến độ.' : '');
  const ve = () => o.replaceChildren(...[0, 1, 2, 3].map((i) => h('span' + (i < go.length ? '.co' : ''))));
  const bam = (p) => {
    go = p === 'xoa' ? go.slice(0, -1) : (go + p).slice(0, 4); ve();
    if (go.length < 4) return;
    if (moi) { kho().ma = go; luu(); } else if (go !== kho().ma) { go = ''; loi.textContent = 'Mã chưa đúng.'; ve(); return; }
    daMo = true; trang(goc);
  };
  // Quên mã: chạm 10 lần vào dòng tiêu đề để đặt mã mới (xem HUONG-DAN.md)
  const td = h('h1', { onclick: () => { if (++dem === 10) { kho().ma = ''; luu(); hoiMa(goc); } } }, moi ? 'Đặt mã 4 số cho phụ huynh' : 'Nhập mã phụ huynh');
  goc.replaceChildren(h('section.nhap-ma', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Quay lại', onclick: veNha }, hinh('lui')), td, o, loi,
    h('div.ban-phim', {}, ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'].map((p) => h('button.phim', { type: 'button', onclick: () => bam(p) }, p)), h('button.phim.rong2', { type: 'button', 'aria-label': 'Xoá', onclick: () => bam('xoa') }, hinh('xoa')))));
  ve();
}

const CAC_MUC = [['tong-quan', 'Tổng quan', 'cot', mucTongQuan], ['bai-viet', 'Bài viết', 'vo', mucBaiViet], ['bai-hoc', 'Bài học', 'dinh', mucBaiHoc], ['qua', 'Quà', 'qua', mucQua], ['cai-dat', 'Cài đặt', 'cai', mucCaiDat]];

async function trang(goc) {
  const ds = CAC_MUC.filter(([id]) => id !== 'cai-dat' || !dangXem()), cho = baiCho().length, n = kho().ngay[ngayISO()], con = dangXem() ? cacCon() : [];
  const cu = goc.querySelector('.phu-huynh:not(.cham-bai)'), cuon = cu ? cu.scrollTop : 0;   // vẽ lại khi có số mới thì giữ nguyên chỗ đang đọc
  let luot = 0;
  const than = h('div.luoi'), nut = ds.map((x) => h('button', { type: 'button', onclick: () => mo(x) }, hinhMau(x[2]), h('span', {}, x[1], x[0] === 'bai-viet' && cho ? h('b.so-cho', { 'aria-label': `${cho} bài chờ chấm` }, cho) : null)));
  const khung = h('section.phu-huynh', {},
    h('header.dau-ph', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Về bản đồ', onclick: veNha }, hinh('lui')),
      h('div', {}, h('h1', {}, `Việc học của ${kho().ten}`), h('p', {}, n && n.cau ? `Hôm nay học ${phut(n.giay) || 'chưa tới 1'} phút, làm ${n.cau} câu, đúng ngay ${n.dung} câu.` : 'Hôm nay con chưa làm câu nào.')), saoLa('chao', { nua: true })),
    con.length > 1 ? h('div.hang-nut.chon-con', {}, con.map((d) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(d.dang), onclick: () => { chonCon(d.id); veNha(); } }, d.ten))) : null,
    h('nav.muc-ph', { 'aria-label': 'Các mục' }, nut), than);
  async function mo(x) {
    const l = ++luot;
    history.replaceState(null, '', `#/phu-huynh/${x[0]}`);
    nut.forEach((b, i) => b.setAttribute('aria-current', ds[i] === x ? 'page' : 'false'));
    const nd = await x[3]({ goc, veLai: () => trang(goc), mo: (id) => mo(ds.find((y) => y[0] === id)) });
    if (l === luot) { than.replaceChildren(...nd.filter(Boolean)); khung.scrollTop = 0; }
  }
  await mo(ds.find((x) => x[0] === location.hash.split('/')[2]) || ds[0]);
  if (!location.hash.startsWith('#/phu-huynh')) return;
  goc.replaceChildren(khung); khung.scrollTop = cuon;
}

/* Tổng quan */
const dut = (ten) => (/[?!]$/.test(ten) ? ten : ten + '.');      // tên chặng có khi là câu hỏi
function bieuDo() {
  const ds = bayNgay().map((d) => ({ ...d, phut: phut(d.giay) }));
  const max = Math.max(20, ...ds.map((d) => d.phut));
  const ten = (d) => { const x = new Date(d.ngay + 'T12:00'); return `${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
  const chuGiai = h('p.phu', { 'aria-live': 'polite' }, 'Chạm vào từng cột để xem chi tiết.');
  const xem = (d) => { chuGiai.textContent = `${ten(d)}: ${d.phut} phút, ${d.cau} câu, đúng ngay ${d.dung} câu.`; };
  return h('figure.bieu-do', {}, h('div.cot-cac-ngay', {}, ds.map((d, i) => h('button.cot-ngay' + (i === 6 ? '.nay' : ''), { type: 'button', 'aria-label': `${ten(d)}, ${d.phut} phút`, onclick: () => xem(d), onpointerenter: () => xem(d), onfocus: () => xem(d) },
    h('span.than-cot', {}, d.phut || i === 6 ? h('b', {}, `${d.phut}`) : null, h('i', { style: `height:${(d.phut / max) * 100}%` })), h('span', {}, ten(d))))), h('div.duoi-bieu-do', {}, chuGiai,
  h('details', {}, h('summary', {}, 'Xem dạng bảng'), h('table', {}, h('thead', {}, h('tr', {}, ['Ngày', 'Phút', 'Số câu', 'Đúng ngay'].map((t) => h('th', {}, t)))), h('tbody', {}, ds.map((d) => h('tr', {}, [ten(d), d.phut, d.cau, d.dung].map((t) => h('td', {}, t)))))))));
}

// Việc chờ bố mẹ: bài viết chưa chấm, quà đã đạt mà chưa trao. Không có việc gì thì không hiện
function theViecCho(goc, veLai, mo) {
  const cho = baiCho().length, hang = (icon, chu, nut, lam) => h('li', {}, hinhMau(icon), h('span', {}, chu), h('button.nut', { type: 'button', onclick: lam }, nut));
  const ds = [...(cho ? [hang('vo', `${cho} bài viết chưa chấm`, 'Chấm ngay', () => chamTiep(goc, veLai))] : []),
    ...kho().thuong.filter((x) => !x.nhan && kho().met >= x.met).map((x) => hang('qua', `Con đạt mốc ${so(x.met)}\u00a0m: ${x.qua}`, dangXem() ? 'Xem quà' : 'Trao quà', () => { if (dangXem()) mo('qua'); else { x.nhan = true; luu(); veLai(); } }))];
  return ds.length ? h('section.rong.viec-cho', {}, h('h2', {}, 'Việc chờ bố mẹ'), h('ul', {}, ds)) : null;
}

// Mỗi môn một dòng: con đang ở núi nào, chặng nào
async function theDangHoc() {
  const nuiCua = (mon) => { const ds = mach.filter((m) => m.mon === mon); return ds.find((m) => m.id === ((kho().machMon || {})[mon.id] || kho().mach)) || ds.find((m) => demSao(m) && chuaQua(m)) || ds.find(chuaQua) || ds[0]; };
  const dong = async (mon) => {
    const m = nuiCua(mon), t = await viecTiep(m).catch(() => null), c = t && t.chang;
    return h('li', {}, tranhNui(m), h('span', {}, h('b', {}, `${mon.ten}: ${m.ten}`), h('span.phu', {}, c ? `Chặng ${m.chang.indexOf(c) + 1} trên ${m.chang.length}: ${dut(c.ten)} Việc tiếp theo: ${t.ten}.` : t ? `Đã qua đủ ${m.chang.length} chặng. Việc tiếp theo: ${t.ten}.` : 'Đã lấy đủ sao của núi này.')));
  };
  return h('section', {}, h('h2', {}, 'Con đang học tới đâu'), h('ul.dang-hoc', {}, await Promise.all(cacMon().map(dong))));
}

// Ý nào đang yếu: nhiều câu chưa vững (h = 0: lần gần nhất phải thử lại hay xem gợi ý, sang hôm khác chưa làm đúng ngay được). Đếm theo lúc này nên con tiến bộ là bớt
async function thePhanYeu(daLam) {
  const theoY = {};
  for (const [ma, c] of Object.entries(kho().cau)) {
    const m = await timCau(ma).catch(() => null);
    if (!m) continue;
    const k = `${m.chang.id}/${m.y.id}`, t = (theoY[k] = theoY[k] || { ten: m.y.ten, chang: m.chang.ten, n: 0, chua: 0 });
    t.n++; if (!c.h) t.chua++;
  }
  const yeu = Object.values(theoY).filter((t) => t.chua >= 2 && t.chua / t.n >= 0.35).sort((a, b) => b.chua / b.n - a.chua / a.n || b.chua - a.chua).slice(0, 4);
  return h('section', {}, h('h2', {}, 'Phần đang yếu'), yeu.length ? h('ul.ds', {}, yeu.map((t) => h('li', {}, h('b', {}, t.ten), h('span.phu', {}, `${dut(t.chang)} Chưa vững ${t.chua} trong ${t.n} câu`)))) : null,
    yeu.length ? h('p.phu', {}, 'Câu chưa vững là câu gần đây con phải thử lại hoặc xem gợi ý mới làm được. Hôm sau app cho gặp lại, con làm đúng ngay thì số này tự bớt. Nên cho con nghe lại bài giảng rồi mới làm bài.') : h('div.chua-co', {}, saoLa('chao'), h('p', {}, daLam ? 'Chưa thấy phần nào yếu rõ rệt.' : 'Cháu làm vài lượt thì mục này mới có số liệu.')));
}

async function mucTongQuan({ goc, veLai, mo }) {
  const tong = bayNgay().reduce((a, d) => ({ giay: a.giay + d.giay, cau: a.cau + d.cau, dung: a.dung + d.dung }), { giay: 0, cau: 0, dung: 0 });
  const nghe = Object.entries(kho().y).filter(([k]) => k.startsWith('nghe:')).reduce((a, [, v]) => a + v, 0);
  return [theViecCho(goc, veLai, mo),
    h('section.rong.bay-ngay', {}, h('h2', {}, 'Số phút học 7 ngày qua'),
      h('dl.so-lieu', {}, [['Tổng cộng', `${phut(tong.giay)} phút`], ['Đúng ngay lần đầu', tong.cau ? `${Math.round((tong.dung / tong.cau) * 100)}%` : 'Chưa có'], ['Chuỗi ngày học', `${chuoiNgay()} ngày`], ['Nghe hết bài giảng', `${nghe} lần`]].map(([t, x]) => h('div', {}, h('dt', {}, t), h('dd', {}, x)))), bieuDo()),
    ...(await Promise.all([theDangHoc(), thePhanYeu(tong.cau)]))];
}

/* Bài học: mỗi núi một dòng, chạm vào mới hiện các chặng, mỗi lần mở một núi */
function dongThi(m) {
  const t = diemThi(m), cuoi = t && t.ds[t.ds.length - 1];
  return h('li.thi' + (t ? '.xong' : ''), {}, h('span.so-chang', { 'aria-hidden': 'true' }, hinhMau('dinh')), h('b', {}, 'Bài thi cuối núi'),
    h('span.tt-chang', {}, h('span.phu', {}, t ? (t.ds.length < 2 ? `Thi ngày ${+cuoi.ngay.slice(8)}/${+cuoi.ngay.slice(5, 7)}` : `Thi ${t.ds.length} lần${cuoi.diem < t.cao ? `, vừa rồi ${chuDiem(cuoi.diem)}` : ''}`) : moThi(m) ? 'Chưa thi' : 'Chưa mở'), t ? h('b.diem', {}, `${chuDiem(t.cao)} điểm`) : null));
}
async function cacChang(m) {
  const nd = await Promise.all(m.chang.map((c) => taiChang(c.id).catch(() => null)));
  return h('ol.cac-chang', {}, m.chang.map((c, i) => {
    const t = tinhTrang(c.id), y = nd[i] ? nd[i].y : [], n = y.filter((x) => kho().y[`${c.id}/${x.id}`]).length;
    const tt = t.sao >= 2 ? 'Vững' : t.sao === 1 ? 'Đã qua' : n ? `Đang học, ${n}/${y.length} ý` : t.kiemTra ? `Kiểm tra được ${t.kiemTra.dung}/${t.kiemTra.tong}` : 'Chưa học';
    return h('li' + (t.sao ? '.xong' : tt === 'Chưa học' ? '' : '.dang'), {}, h('span.so-chang', { 'aria-hidden': 'true' }, String(i + 1)), h('b', {}, c.ten), h('span.tt-chang', {}, h('span.phu', {}, tt), sao(t.sao)));
  }), m.thi ? dongThi(m) : null);
}
async function mucBaiHoc() {
  const dangLeo = mach.find((m) => m.id === kho().mach) || mach[0], the = h('section.rong');
  if (!monXem) { monXem = dangLeo.mon; nuiMo = dangLeo; }
  const hang = async (m) => {
    const mo = m === nuiMo, xong = demChang(m), n = m.chang.length, t = diemThi(m);
    return h('li' + (mo ? '.mo' : ''), {}, h('button.hang-nui', { type: 'button', 'aria-expanded': String(mo), 'data-nui': m.id, onclick: () => ve(m) }, tranhNui(m),
      h('span', {}, h('b', {}, m.ten), h('span.phu', {}, `${xong}/${n} chặng, ${demSao(m)}/${n * 3} sao${t ? `, thi ${chuDiem(t.cao)} điểm` : ''}`), h('span.thanh', {}, h('span', { style: `width:${(xong / n) * 100}%` }))), hinh('xuong')), mo ? await cacChang(m) : null);
  };
  // Chạm lại núi đang mở thì gập vào. Núi phía trên gập lại thì cuộn theo, để dòng vừa chạm đứng yên tại chỗ
  async function ve(cham) {
    const dong = () => the.querySelector(`[data-nui="${cham && cham.id}"]`), khung = the.closest('.phu-huynh'), y = cham && dong().getBoundingClientRect().top;
    if (cham) nuiMo = nuiMo === cham ? null : cham;
    const ds = await Promise.all(mach.filter((m) => m.mon === monXem).map(hang));
    the.replaceChildren(h('div.chon-mon', {}, cacMon().map((x) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(x === monXem), onclick: () => { if (x === monXem) return; monXem = x; const cua = mach.filter((m) => m.mon === x); nuiMo = cua.length === 1 ? cua[0] : cua.find((m) => m.id === (kho().machMon || {})[x.id]) || null; ve(); } }, x.ten))), h('ul.cac-nui', {}, ds));
    if (cham) khung.scrollTop += dong().getBoundingClientRect().top - y;
  }
  await ve();
  return [the, dangXem() ? theSach() : null];
}

/* Quà */
function mucQua() {
  const xem = dangXem(), dsQua = h('ul.ds-qua');
  const veQua = () => dsQua.replaceChildren(...kho().thuong.slice().sort((a, b) => a.met - b.met).map((x) => h('li', {}, hinhMau('qua'), h('span', {}, h('b', {}, `${so(x.met)}\u00a0m`), ` ${x.qua}`),
    x.nhan ? h('span.phu', {}, 'Đã trao') : kho().met < x.met ? h('span.phu', {}, `Còn ${so(x.met - kho().met)} m`) : xem ? h('span.phu', {}, 'Đã đạt, chưa trao') : h('button.nut-phu', { type: 'button', onclick: () => { x.nhan = true; luu(); veQua(); } }, 'Trao quà'),
    xem ? null : h('button.nut-tron.nho', { type: 'button', 'aria-label': 'Xoá phần thưởng', onclick: () => { kho().thuong.splice(kho().thuong.indexOf(x), 1); luu(); veQua(); } }, hinh('dong')))));
  veQua();
  const met = h('input', { type: 'number', inputmode: 'numeric', min: '10', step: '10', id: 'q-met', placeholder: '200' }), qua = h('input', { type: 'text', id: 'q-ten', maxlength: '60', placeholder: 'Đi đá bóng' });
  return [h('section.rong', {}, h('h2', {}, `Con đang ở ${so(kho().met)}\u00a0m`), h('p', {}, 'Mỗi câu đúng ngay được 10 m, mỗi lượt khoảng 50 đến 70 m. Bố mẹ đặt mốc nào, leo tới đó thì con được quà.'), dsQua,
    xem ? h('p.phu', {}, `${kho().thuong.length ? '' : 'Chưa đặt phần thưởng nào. '}Thêm quà và đánh dấu đã trao thì làm ở trang Phụ huynh trên iPad của con.`)
      : h('form.them-qua', { onsubmit: (e) => { e.preventDefault(); const m = parseInt(met.value, 10), q = qua.value.trim(); if (!(m > 0) || !q) return; kho().thuong.push({ met: m, qua: q, nhan: false }); luu(); met.value = qua.value = ''; veQua(); } }, h('div.o-moc', {}, h('label', { for: 'q-met' }, 'Mốc (m)'), met), h('div', {}, h('label', { for: 'q-ten' }, 'Phần thưởng'), qua), h('button.nut', { type: 'submit' }, 'Thêm')))];
}
