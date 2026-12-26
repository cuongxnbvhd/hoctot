// TRANG PHỤ HUYNH: khoá bằng mã 4 số.
import { h, hinh, hinhMau, sao } from '../dom.js';
import { dangXem, kho, luu, thayKho, xoaTienDo, ngayISO } from '../kho.js';
import { cachDay, coKho, dangXuat, doiChon, gui, layVe, nhanTiep, taiKhoan } from '../dong-bo.js';
import { cacCon, chonCon, oDangNhap } from './bo-me.js';
import { theBaiViet } from './cham-bai.js';
import { xoaAnh } from '../bai-viet.js';
import { chuDiem, diemThi, mach, moThi, taiChang, tinhTrang, timCau, viecTiep } from '../hoc-lieu.js';
import { bayNgay, chuoiNgay } from '../lich-on.js';
import { coGiong, tenGiong } from '../giong-noi.js';
import { saoLa } from '../nhan-vat.js';

let daMo = false;
const phut = (g) => Math.round(g / 60);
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

function bieuDo() {
  const ds = bayNgay().map((d) => ({ ...d, phut: phut(d.giay) }));
  const max = Math.max(20, ...ds.map((d) => d.phut));
  const ten = (d) => { const x = new Date(d.ngay + 'T12:00'); return `${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
  const cao = ds.reduce((a, d, i) => (d.phut > ds[a].phut ? i : a), 0);
  const chuGiai = h('p.phu', { 'aria-live': 'polite' }, 'Chạm vào từng cột để xem chi tiết.');
  const xem = (d) => { chuGiai.textContent = `${ten(d)}: ${d.phut} phút, ${d.cau} câu, đúng ngay ${d.dung} câu.`; };
  return h('figure.bieu-do', {}, h('div.cot-cac-ngay', {}, ds.map((d, i) => h('button.cot-ngay', { type: 'button', 'aria-label': `${ten(d)}, ${d.phut} phút`, onclick: () => xem(d), onpointerenter: () => xem(d), onfocus: () => xem(d) },
    h('span.than-cot', {}, (i === cao && d.phut) || i === 6 ? h('b', {}, `${d.phut}`) : null, h('i', { style: `height:${(d.phut / max) * 100}%` })), h('span', {}, ten(d))))), h('div.duoi-bieu-do', {}, chuGiai,
  h('details', {}, h('summary', {}, 'Xem dạng bảng'), h('table', {}, h('thead', {}, h('tr', {}, ['Ngày', 'Phút', 'Số câu', 'Đúng ngay'].map((t) => h('th', {}, t)))), h('tbody', {}, ds.map((d) => h('tr', {}, [ten(d), d.phut, d.cau, d.dung].map((t) => h('td', {}, t)))))))));
}

// Trên iPad của con: bật gửi tiến độ để bố mẹ xem ở máy khác
function theTuXa(goc) {
  const the = h('section.xa');
  const ve = async (cu) => {
    const tk = taiKhoan(), dau = h('h2', {}, 'Bố mẹ xem từ xa');
    the.classList.toggle('rong', !tk);
    if (!tk) { the.replaceChildren(dau, h('p', {}, 'Đăng nhập một lần trên máy này. Sau đó bố mẹ mở app ở điện thoại hoặc máy tính, đăng nhập cùng tài khoản là thấy app của con.'), oDangNhap('hoc', sauDangNhap, 'Bật xem từ xa')); return; }
    if (cu) {
      the.replaceChildren(dau, h('p', {}, 'Tài khoản này đã có tiến độ từ trước. Cháu học tiếp phần nào?'), h('div.hang-nut', {}, cu.map((d) => h('button.nut.vien', { type: 'button', onclick: () => { const { ma } = kho(); thayKho({ ...d.dl, ma }); nhanTiep(d.id); trang(goc); } }, `${d.ten}, ${d.dl.met.toLocaleString('vi-VN')} m`)), h('button.nut.vien', { type: 'button', onclick: () => { nhanTiep(null); ve(); } }, 'Bắt đầu mới')));
      return;
    }
    if (tk.cho) { the.replaceChildren(dau, h('p.phu', { role: 'status' }, tk.loi || 'Đang xem tài khoản đã có tiến độ chưa…'), ...(tk.loi ? [h('div.hang-nut', {}, h('button.nut-phu', { type: 'button', onclick: sauDangNhap }, 'Thử lại'), h('button.nut-phu', { type: 'button', onclick: () => { dangXuat(); ve(); } }, 'Đăng xuất'))] : [])); return; }
    the.replaceChildren(dau, h('p', {}, `Đang gửi tới ${tk.email}. Bố mẹ đăng nhập tài khoản này ở máy khác là thấy app của con.`), h('p.phu', {}, tk.loi ? `${tk.loi} Sẽ tự gửi lại khi có mạng.` : tk.luc ? `Lần gửi gần nhất: ${cachDay(tk.luc)}.` : 'Đang gửi lần đầu…'),
      h('div.hang-nut', {}, h('button.nut-phu', { type: 'button', onclick: () => gui() }, 'Gửi ngay'), h('button.nut-phu', { type: 'button', onclick: () => { dangXuat(); ve(); } }, 'Ngừng gửi')));
  };
  async function sauDangNhap() {
    const moi = !kho().met && !Object.keys(kho().cau).length;
    if (!moi) { nhanTiep(null); return ve(); }
    doiChon(); ve();
    let cu;
    try { cu = (await layVe()).filter((d) => d.dl.met > 0); } catch (e) { doiChon(e.message); return ve(); }
    if (cu.length) return ve(cu);
    nhanTiep(null); return ve();
  }
  const nghe = () => { if (!the.isConnected) { removeEventListener('dong-bo', nghe); return; } if (taiKhoan() && !taiKhoan().cho) ve(); };
  addEventListener('dong-bo', nghe);
  if (taiKhoan() && taiKhoan().cho) sauDangNhap(); else ve();
  return the;
}

// Bố mẹ xem từ xa: hôm nay thế nào, con đang ở đâu
async function theHomNay() {
  const n = kho().ngay[ngayISO()], m = mach.find((x) => x.id === kho().mach) || mach[0], t = await viecTiep(m), ds = cacCon();
  return h('section.rong.hom-nay', {}, ds.length > 1 ? h('div.hang-nut', {}, ds.map((d) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(d.dang), onclick: () => { chonCon(d.id); location.hash = '#/'; } }, d.ten))) : null,
    h('h2', {}, n && n.cau ? `Hôm nay ${kho().ten} đã học ${phut(n.giay) || 'chưa tới 1'} phút, làm ${n.cau} câu, đúng ngay ${n.dung} câu` : `Hôm nay ${kho().ten} chưa làm câu nào`),
    t && t.loai === 'thi' ? h('p', {}, `Đã qua đủ ${m.chang.length} chặng của núi ${m.ten}. Việc tiếp theo: ${t.ten}.`) : t ? h('p', {}, `Đang ở chặng ${m.chang.indexOf(t.chang) + 1} trên ${m.chang.length}: ${t.chang.ten}. Việc tiếp theo: ${t.ten}.`) : h('p', {}, 'Đã lấy đủ sao của mạch này.'));
}

// Điểm bài thi cuối núi, nằm sau các chặng của núi đó
function dongThi(m) {
  const t = diemThi(m), cuoi = t && t.ds[t.ds.length - 1];
  return h('li.thi' + (t ? '.xong' : ''), {}, h('span.so-chang', { 'aria-hidden': 'true' }, hinhMau('dinh')), h('b', {}, 'Bài thi cuối núi'),
    h('span.tt-chang', {}, h('span.phu', {}, t ? (t.ds.length < 2 ? `Thi ngày ${+cuoi.ngay.slice(8)}/${+cuoi.ngay.slice(5, 7)}` : `Thi ${t.ds.length} lần${cuoi.diem < t.cao ? `, vừa rồi ${chuDiem(cuoi.diem)}` : ''}`) : moThi(m) ? 'Chưa thi' : 'Chưa mở'), t ? h('b.diem', {}, `${chuDiem(t.cao)} điểm`) : null));
}

async function trang(goc) {
  const xem = dangXem();
  const tong = bayNgay().reduce((a, d) => ({ giay: a.giay + d.giay, cau: a.cau + d.cau, dung: a.dung + d.dung }), { giay: 0, cau: 0, dung: 0 });
  // Ý nào đang yếu: tỉ lệ sai cao trong các câu đã làm
  const theoY = {};
  for (const [ma, c] of Object.entries(kho().cau)) {
    const m = await timCau(ma).catch(() => null);
    if (!m) continue;
    const k = `${m.chang.id}/${m.y.id}`;
    const t = (theoY[k] = theoY[k] || { ten: m.y.ten, chang: m.chang.ten, d: 0, s: 0 });
    t.d += c.d; t.s += c.s;
  }
  const yeu = Object.values(theoY).filter((t) => t.s >= 2 && t.s / (t.d + t.s) >= 0.35).sort((a, b) => b.s / (b.d + b.s) - a.s / (a.d + a.s)).slice(0, 5);
  const cacChang = [];
  for (const m of mach) for (const c of m.chang) { const nd = await taiChang(c.id).catch(() => null); if (nd) cacChang.push({ c, nd, m }); }
  const trangThai = ({ c, nd }) => { const t = tinhTrang(c.id); const n = nd.y.filter((y) => kho().y[`${nd.id}/${y.id}`]).length; return t.sao >= 2 ? 'Vững' : t.sao === 1 ? 'Đã qua' : n ? `Đang học, ${n}/${nd.y.length} ý` : t.kiemTra ? `Kiểm tra được ${t.kiemTra.dung}/${t.kiemTra.tong}` : 'Chưa học'; };
  const nghe = Object.entries(kho().y).filter(([k]) => k.startsWith('nghe:')).reduce((a, [, v]) => a + v, 0);

  const dsQua = h('ul.ds-qua');
  const veQua = () => dsQua.replaceChildren(...kho().thuong.slice().sort((a, b) => a.met - b.met).map((x) => h('li', {}, h('span', {}, h('b', {}, `${x.met.toLocaleString('vi-VN')}\u00a0m`), ` ${x.qua}`),
    x.nhan ? h('span.phu', {}, 'Đã trao') : kho().met < x.met ? h('span.phu', {}, `Còn ${(x.met - kho().met).toLocaleString('vi-VN')} m`) : xem ? h('span.phu', {}, 'Đã đạt, chưa trao') : h('button.nut-phu', { type: 'button', onclick: () => { x.nhan = true; luu(); veQua(); } }, 'Trao quà'),
    xem ? null : h('button.nut-tron.nho', { type: 'button', 'aria-label': 'Xoá phần thưởng', onclick: () => { kho().thuong.splice(kho().thuong.indexOf(x), 1); luu(); veQua(); } }, hinh('dong')))));
  veQua();
  const met = h('input', { type: 'number', inputmode: 'numeric', min: '10', step: '10', id: 'q-met', placeholder: '200' }), qua = h('input', { type: 'text', id: 'q-ten', maxlength: '60', placeholder: 'Đi đá bóng' });
  const bao = h('p.phu', { 'aria-live': 'polite' }, kho().saoLuu ? `Lần sao lưu gần nhất: ${kho().saoLuu}` : 'Chưa sao lưu lần nào.');

  async function saoLuu() {
    const f = new File([JSON.stringify(kho())], `hoc-tot-${ngayISO()}.json`, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 0) await navigator.share({ files: [f] });
      else { const a = h('a', { href: URL.createObjectURL(f), download: f.name }); a.click(); }
      kho().saoLuu = ngayISO(); luu(); bao.textContent = 'Đã sao lưu. Trên iPad, chọn "Lưu vào Tệp" để giữ file.';
    } catch (e) { if (e.name !== 'AbortError') bao.textContent = 'Chưa sao lưu được: ' + e.message; }
  }
  const chonFile = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { thayKho(JSON.parse(await chonFile.files[0].text())); bao.textContent = 'Đã khôi phục tiến độ.'; trang(goc); } catch (e) { bao.textContent = 'Không khôi phục được. ' + e.message; } } });
  let chac = false;
  const nutXoa = h('button.nut-phu', { type: 'button', onclick: () => { if (!chac) { chac = true; nutXoa.textContent = 'Chạm lần nữa để xoá hết tiến độ'; setTimeout(() => { chac = false; nutXoa.textContent = 'Học lại từ đầu'; }, 5000); return; } xoaAnh(); xoaTienDo(); veNha(); } }, 'Học lại từ đầu');

  const homNayXa = xem ? await theHomNay() : null, baiViet = await theBaiViet(goc, () => trang(goc));
  const cu = goc.querySelector('.phu-huynh'), cuon = cu ? cu.scrollTop : 0;   // vẽ lại khi có số mới thì giữ nguyên chỗ đang đọc
  goc.replaceChildren(h('section.phu-huynh', {},
    h('header', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Về bản đồ', onclick: veNha }, hinh('lui')), h('h1', {}, `Việc học của ${kho().ten}`)),
    h('div.luoi', {},
      homNayXa,
      baiViet,
      h('section.rong.bay-ngay', {}, h('h2', {}, 'Số phút học 7 ngày qua'),
        h('dl.so-lieu', {}, [['Tổng cộng', `${phut(tong.giay)} phút`], ['Đúng ngay lần đầu', tong.cau ? `${Math.round((tong.dung / tong.cau) * 100)}%` : 'Chưa có'], ['Chuỗi ngày học', `${chuoiNgay()} ngày`], ['Nghe hết bài giảng', `${nghe} lần`]].map(([t, so]) => h('div', {}, h('dt', {}, t), h('dd', {}, so)))), bieuDo()),
      h('section.rong', {}, h('h2', {}, 'Các chặng'), mach.map((m) => [mach.length > 1 ? h('h3.ten-mach', {}, m.ten) : null, h('ol.cac-chang', {}, cacChang.filter((x) => x.m === m).map((x) => { const t = tinhTrang(x.c.id).sao, tt = trangThai(x); return h('li' + (t ? '.xong' : tt === 'Chưa học' ? '' : '.dang'), {}, h('span.so-chang', { 'aria-hidden': 'true' }, String(m.chang.indexOf(x.c) + 1)), h('b', {}, x.c.ten), h('span.tt-chang', {}, h('span.phu', {}, tt), sao(t))); }), m.thi ? dongThi(m) : null)])),
      h('section', {}, h('h2', {}, 'Phần đang yếu'), yeu.length ? h('ul.ds', {}, yeu.map((t) => h('li', {}, h('b', {}, t.ten), h('span.phu', {}, `${t.chang}. Sai ${t.s} trong ${t.d + t.s} lần làm`)))) : null, yeu.length ? (yeu.length < 4 ? h('div.chua-co.loi-khuyen', {}, saoLa('chao'), h('p', {}, 'Cho cháu nghe lại bài giảng phần này, rồi mới làm bài.')) : null) : h('div.chua-co', {}, saoLa('chao'), h('p', {}, tong.cau ? 'Chưa thấy phần nào yếu rõ rệt.' : 'Cháu làm vài lượt thì mục này mới có số liệu.'))),
      h('section', {}, h('h2', {}, 'Phần thưởng'), h('p', {}, `Mỗi câu đúng ngay được 10 m, mỗi lượt khoảng 50 đến 70 m. Cháu đang ở ${kho().met.toLocaleString('vi-VN')}\u00a0m.`), dsQua, xem && !kho().thuong.length ? h('p.phu', {}, 'Chưa đặt phần thưởng nào.') : null,
        xem ? null : h('form.them-qua', { onsubmit: (e) => { e.preventDefault(); const m = parseInt(met.value, 10), q = qua.value.trim(); if (!(m > 0) || !q) return; kho().thuong.push({ met: m, qua: q, nhan: false }); luu(); met.value = qua.value = ''; veQua(); } }, h('div.o-moc', {}, h('label', { for: 'q-met' }, 'Mốc (m)'), met), h('div', {}, h('label', { for: 'q-ten' }, 'Phần thưởng'), qua), h('button.nut.vien', { type: 'submit' }, 'Thêm'))),
      ...(xem ? [] : [
        h('h2.nhom', {}, 'Cài đặt máy này'),
        coKho() ? theTuXa(goc) : null,
        h('section', {}, h('h2', {}, 'Sao lưu'), h('p', {}, coKho() ? 'Đã bật "Bố mẹ xem từ xa" thì kho gia đình giữ thêm một bản. Chưa bật thì mỗi tuần sao lưu một lần, vì xoá app là mất.' : 'Tiến độ chỉ nằm trong máy này. Xoá biểu tượng app là mất, nên mỗi tuần sao lưu một lần.'), bao, h('div.hang-nut', {}, h('button.nut-phu', { type: 'button', onclick: saoLuu }, 'Sao lưu'), h('button.nut-phu', { type: 'button', onclick: () => chonFile.click() }, 'Khôi phục'), nutXoa, chonFile)),
        h('section.giong', {}, h('h2', {}, 'Giọng giảng bài'), h('p', {}, coGiong() ? `Bài có tiếng tạo sẵn thì phát tiếng đó. Bài chưa có thì dùng giọng "${tenGiong()}" của máy.` : 'Bài có tiếng tạo sẵn thì phát tiếng đó. Bài chưa có thì chỉ chạy chữ, vì máy này chưa có giọng đọc tiếng Việt. Trên iPad: Cài đặt, Trợ năng, Nội dung được đọc, Giọng nói, Tiếng Việt.')),
      ]))));
  goc.querySelector('.phu-huynh').scrollTop = cuon;
}
