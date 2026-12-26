// MỘT LƯỢT HỌC: nghe giảng (nếu là ý mới) -> làm câu hỏi -> tổng kết.
import { h, chu, hinh, hinhMau, sao } from '../dom.js';
import { saoLa, saoLaSVG } from '../nhan-vat.js';
import { canhKetQua } from '../canh-nui.js';
import { kho, luu, homNay } from '../kho.js';
import { nui, taiChang, timCau, timChang, tinhTrang } from '../hoc-lieu.js';
import { taoCau, tron, chon1, loiCua } from '../tao-cau.js';
import { ghiCau, denHan, lanGap, themLanGap } from '../lich-on.js';
import { bao, chuanBi } from '../giong-noi.js';
import { veHinh } from '../hinh-ve.js';
import { giangBai } from './giang-bai.js';
import DANG from '../dang-cau/index.js';

const MET = { ngay: 10, goi: 5 };
const KHEN = ['Đúng rồi!', 'Chính xác!', 'Chuẩn luôn!', 'Giỏi lắm!'];
const itDong = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Sao và chấm màu bắn ra khi trả lời đúng
function banSao(tu) {
  if (itDong()) return;
  const mau = ['#FFC72E', '#FF6A1A', '#1B6BE8', '#2DB24A', '#FF5A6E'];
  const no = h('span.no-sao', { 'aria-hidden': 'true' }, Array.from({ length: 14 }, (_, i) => {
    const g = (i / 14) * Math.PI * 2, r = 70 + (i % 3) * 26;
    return h('i' + (i % 2 ? '.tron' : ''), { style: `--x:${(Math.cos(g) * r).toFixed(0)}px;--y:${(Math.sin(g) * r * 0.8 - 20).toFixed(0)}px;background:${mau[i % 5]}` });
  }));
  tu.append(no);
  setTimeout(() => no.remove(), 1050);
}

// Mỗi lượt có sẵn khung độ khó: mấy câu dễ, mấy câu vừa, mấy câu nâng cao. Làm lại thì câu đổi, sức nặng vẫn thế
export const KHUNG = { y: [2, 3, 2], 'kiem-tra': [2, 2, 1], 'thu-thach': [3, 3, 2] };
const deDenKho = (ds) => ds.sort((a, b) => a.cau.muc - b.cau.muc);
const cauCua = (nd, y) => y.cau.map((c) => ({ ma: `${nd.id}/${c.id}`, cau: c, y, chang: nd }));

// Lấy câu theo khung, rải đều các ý, ưu tiên câu ít gặp nhất
function layTheoKhung(tatCa, khung) {
  const dem = new Map(), ds = [];
  khung.forEach((can, i) => {
    const con = tatCa.filter((m) => m.cau.muc === i + 1);
    for (let k = 0; k < can && con.length; k++) {
      const m = con.sort((a, b) => (dem.get(a.y) || 0) - (dem.get(b.y) || 0) || lanGap(a.ma) - lanGap(b.ma)).shift();
      dem.set(m.y, (dem.get(m.y) || 0) + 1); ds.push(m);
    }
  });
  return ds;
}

// Ý học ngay trước ý này trong cùng một mạch, nếu em đã học
async function yTruoc(nd, y) {
  const i = nd.y.indexOf(y), chang = timChang(nd.id).mach.chang, j = chang.findIndex((c) => c.id === nd.id);
  const cu = i ? nd : j > 0 ? await taiChang(chang[j - 1].id).catch(() => null) : null, k = cu && (i ? nd.y[i - 1] : cu.y[cu.y.length - 1]);
  return k && kho().y[`${cu.id}/${k.id}`] ? cauCua(cu, k) : [];
}

export async function chonCau({ loai, nd, y }) {
  if (loai === 'on') return deDenKho(tron((await Promise.all(denHan().slice(0, 8).map(timCau))).filter(Boolean).map((m) => ({ ...m, on: true }))));
  if (loai !== 'y') return deDenKho(tron(layTheoKhung(tron(nd.y.flatMap((k) => cauCua(nd, k))), KHUNG[loai])));
  // Lần đầu học thì đi đúng thứ tự đã soạn, học lại thì đảo trong từng nấc
  const cuaY = cauCua(nd, y), lanDau = !(kho().y[`${nd.id}/${y.id}`] || {}).lan;
  const ds = layTheoKhung(lanDau ? cuaY : tron(cuaY), KHUNG.y);
  // Xen hai câu bài cũ đã đến hẹn ôn; chưa có câu nào đến hẹn thì hỏi lại một câu của bài ngay trước
  let cu = (await Promise.all(denHan().filter((ma) => !cuaY.some((m) => m.ma === ma)).slice(0, 2).map(timCau))).filter(Boolean);
  if (!cu.length) cu = layTheoKhung(tron(await yTruoc(nd, y)), [0, 1, 0]);
  const moi = lanDau ? ds : deDenKho(tron(ds));
  return deDenKho([...moi, ...cu.map((m) => ({ ...m, on: true }))]);
}

export async function manHoc(goc, { loai, idChang, idY }) {
  const nd = idChang ? await taiChang(idChang) : null;
  const y = idY ? nd.y.find((k) => k.id === idY) : null;
  const hang = await chonCau({ loai, nd, y });
  const thi = loai === 'kiem-tra' || loai === 'thu-thach';
  const kq = { dung: 0, cau: 0, met: 0, sai: [] };
  const metDau = kho().met;
  let vt = 0, giang = null, lai = 0, chamCuoi = Date.now(), xongLuot = false;

  // Đếm thời gian học thật: bỏ qua lúc tắt màn hình hoặc để máy đó quá 90 giây
  const cham = () => { chamCuoi = Date.now(); };
  addEventListener('pointerdown', cham, true); addEventListener('keydown', cham, true);
  const dongHo = setInterval(() => { if (!document.hidden && !xongLuot && (giang || Date.now() - chamCuoi < 90000)) { homNay().giay += 5; luu(); } }, 5000);
  const dung = () => { clearInterval(dongHo); removeEventListener('pointerdown', cham, true); removeEventListener('keydown', cham, true); if (giang) giang.dung(); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); };
  const veNha = () => { location.hash = '#/'; };

  function hoiThoat() {
    if (!kq.cau) return veNha();
    const nen = h('div.nen-mo', {}, h('section.tam.nho', { role: 'dialog', 'aria-label': 'Nghỉ giữa chừng' }, h('h2', {}, 'Nghỉ giữa chừng?'), h('p', {}, 'Những câu đã làm vẫn được lưu, nhưng lượt này chưa tính là học xong.'),
      h('footer', {}, h('button.nut.vien', { type: 'button', onclick: () => { nen.remove(); veNha(); } }, 'Nghỉ'), h('button.nut', { type: 'button', onclick: () => nen.remove() }, 'Học tiếp'))));
    document.body.append(nen);
  }

  function moGhiNho(k) {
    const dong = () => nen.remove();
    const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam', { role: 'dialog', 'aria-label': 'Ghi nhớ' },
      h('header', {}, h('h2', {}, 'Ghi nhớ: ' + k.ten), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
      h('ul.ghi-nho', {}, k.ghi_nho.map((g) => chu('li', g)))));
    document.body.append(nen);
  }

  function hoiCau() {
    if (vt >= hang.length) return tongKet();
    const m = hang[vt];
    const cau = taoCau(m.cau, lanGap(m.ma), m.ma);
    const goi = cau.goi_y || [];
    let lan = 0, daGoi = 0, xong = false;
    const than = h('div.than-cau');
    const cacGoi = h('ul.goi-y', { 'aria-live': 'polite' });
    const phanHoi = h('div.phan-hoi', { 'aria-live': 'polite' }), loiGiai = h('div.o-loi-giai');
    const ban = saoLa('nghi');
    const dang = (kieu) => { ban.innerHTML = saoLaSVG(kieu); ban.classList.remove('nay'); void ban.offsetWidth; ban.classList.add('nay'); };
    const nutChinh = h('button.nut.lon', { type: 'button', disabled: true, onclick: () => (xong ? tiep() : chamBai()) }, 'Kiểm tra');
    const o = DANG[cau.dang].ve(than, cau, () => { nutChinh.disabled = !xong && !o.san(); if (!xong) noi(''); });
    const soLan = thi ? 1 : o.soLan || 3;
    const nutGoi = !thi && goi.length ? h('button.nut-phu', { type: 'button', onclick: () => themGoi() }, hinh('den'), 'Gợi ý') : null;

    function themGoi() {
      if (daGoi < goi.length) { cacGoi.append(chu('li', goi[daGoi++])); cacGoi.lastChild.scrollIntoView({ block: 'nearest' }); }
      if (daGoi >= goi.length && nutGoi) nutGoi.disabled = true;
    }
    function noi(lop, ...con) { phanHoi.className = 'phan-hoi ' + lop; chan.className = 'chan-bai ' + lop; phanHoi.replaceChildren(...con.filter(Boolean)); }
    function chamBai() {
      const r = o.cham();
      if (r.nhac) return noi('nhac', chu('p', r.nhac));
      bao(r.dung);
      if (r.dung) return ketThuc(true);
      lan++;
      if (lan >= soLan) return ketThuc(false, cau.dang === 'chon' ? r.vi : '');
      o.thuLai();
      nutChinh.disabled = true;
      dang('dong-vien');
      noi('chua', h('strong', {}, 'Chưa đúng, thử lại nhé'), chu('p', r.vi || 'Em xem gợi ý ở trên rồi làm lại.'));
      themGoi();
    }
    function ketThuc(dungRoi, vi) {
      xong = true;
      const ngay = dungRoi && lan === 0 && daGoi === 0;
      const met = !dungRoi ? 0 : ngay && !m.lai ? MET.ngay : MET.goi;
      if (m.lai) themLanGap(m.ma); else { ghiCau(m.ma, ngay); kq.cau++; if (ngay) kq.dung++; else kq.sai.push(m); }
      kho().met += met; kq.met += met; homNay().met += met; luu();
      o.hien(dungRoi);
      if (!dungRoi && !thi && !m.lai && lai < 3) { lai++; hang.push({ ...m, lai: true }); }
      const giai = (cau.giai || []).map((g) => chu('li', g));
      dang(dungRoi ? 'mung' : 'dong-vien');
      if (dungRoi) { noi('dung', h('strong', {}, chon1(KHEN), h('span.cong-met', {}, `+${met} m`)), cau.them ? chu('p', cau.them) : null); banSao(ban); }
      else {
        noi('chua', h('strong', {}, giai.length ? 'Mình cùng xem lời giải nhé' : 'Chưa đúng'), vi ? chu('p', vi) : null);
        if (giai.length) loiGiai.replaceChildren(h('h2', {}, 'Lời giải'), h('ol.loi-giai', {}, giai));
      }
      if (nutGoi) nutGoi.remove();
      nutChinh.disabled = false; nutChinh.textContent = vt + 1 < hang.length ? 'Câu tiếp' : 'Xem kết quả';
      ve();
      if (loiGiai.firstChild) loiGiai.scrollIntoView({ block: 'nearest' });
    }
    const ve = () => { thanh.style.width = `${((vt + (xong ? 1 : 0)) / hang.length) * 100}%`; soMet.textContent = `+${kq.met} m`; };
    const tiep = () => { vt++; hoiCau(); };
    const thanh = h('span'), soMet = h('b');
    const chan = h('footer.chan-bai', {}, phanHoi, h('div.hang-chan', {}, nutGoi, thi ? null : h('button.nut-phu', { type: 'button', onclick: () => moGhiNho(m.y) }, hinh('sach'), 'Ghi nhớ'), h('span.day'), nutChinh));
    goc.replaceChildren(h('section.lam-bai', {},
      h('header.dau-bai', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: hoiThoat }, hinh('dong')),
        h('div.thanh', { role: 'img', 'aria-label': `Câu ${vt + 1} trên ${hang.length}` }, thanh), h('span.met', {}, hinhMau('nui'), soMet)),
      h('div.giua', {}, h('div.cot-cau.loai-' + cau.dang, {},
        h('div.hoi', {}, ban, h('div.bong-noi', {},
          h('p.phu', {}, m.lai ? 'Thử lại với câu cùng kiểu' : m.on ? `Ôn bài cũ: ${m.y.ten}` : `Câu ${vt + 1}${m.cau.muc === 3 ? ', nâng cao' : ''}: ${m.y.ten}`),
          chu('h1.de', cau.de), cau.hinh ? h('div.hinh-de', {}, veHinh(cau.hinh)) : null)),
        than, cacGoi, loiGiai)),
      chan));
    ve();
  }

  function tongKet() {
    xongLuot = true;
    const n = homNay(); n.luot++;
    let tieuDe = 'Xong một lượt', loiNhan = '', soSao = null;
    if (loai === 'y') {
      const k = `${nd.id}/${y.id}`, cu = kho().y[k] || { lan: 0 };
      kho().y[k] = { ...cu, ngay: new Date().toISOString().slice(0, 10), lan: cu.lan + 1 };
      tieuDe = `Xong ý: ${y.ten}`;
      loiNhan = kq.sai.length ? 'Những câu chưa chắc sẽ quay lại vào ngày mai.' : 'Em làm đúng hết ngay từ lần đầu.';
    } else if (loai === 'kiem-tra') {
      const t = tinhTrang(nd.id), dat = kq.dung / kq.cau >= 0.8;
      t.kiemTra = { dung: kq.dung, tong: kq.cau };
      if (dat) { t.sao = Math.max(t.sao, 1); nd.y.forEach((k) => { const ma = `${nd.id}/${k.id}`; kho().y[ma] = kho().y[ma] || { vuot: true, lan: 0 }; }); }
      kho().chang[nd.id] = t;
      tieuDe = dat ? 'Em vượt chặng này rồi' : 'Đã biết em cần ôn phần nào';
      loiNhan = dat ? `Phần "${nd.ten}" em nắm chắc, đi chặng tiếp theo thôi. Muốn lấy đủ 3 sao thì vào Thử thách.` : 'Mình sẽ học lại từng ý, mỗi ý một lượt ngắn.';
    } else if (loai === 'thu-thach') {
      const t = tinhTrang(nd.id);
      soSao = kq.dung === kq.cau ? 3 : kq.dung >= kq.cau * 0.75 ? 2 : kq.dung >= kq.cau * 0.6 ? 1 : 0;
      t.sao = Math.max(t.sao, soSao); kho().chang[nd.id] = t;
      tieuDe = [kq.dung >= kq.cau * 0.4 ? 'Chưa tới đỉnh, sắp rồi' : 'Chặng này mình học lại từng ý nhé', 'Em đã lên đỉnh chặng', 'Lên đỉnh rất vững', 'Tuyệt đối, đủ 3 sao'][soSao];
      loiNhan = soSao < 3 ? 'Ôn lại những phần dưới đây rồi thử lần nữa để lấy thêm sao.' : 'Phần này em nắm rất chắc.';
    } else loiNhan = 'Mỗi lần nhớ lại đúng, câu đó sẽ lâu hơn mới hỏi lại.';
    luu();
    const quaNui = nui.filter((x) => x.met > metDau && x.met <= kho().met);
    const quaTang = kho().thuong.filter((x) => !x.nhan && x.met > metDau && x.met <= kho().met);
    const yeu = [...new Map(kq.sai.map((m) => [m.y.ten, m])).values()];
    // Ngọn núi đang leo: nếu vừa vượt thì vẽ ngọn đó, sao la lên tới đỉnh
    const so = (x) => x.toLocaleString('vi-VN');
    const nuiNay = quaNui[quaNui.length - 1] || nui.find((x) => x.met > kho().met) || nui[nui.length - 1];
    const chanNui = ([...nui].reverse().find((x) => x.met < nuiNay.met) || { met: 0 }).met;
    const phan = (x) => Math.max(0, Math.min(1, (x - chanNui) / (nuiNay.met - chanNui)));
    const canh = h('div.canh', { 'aria-hidden': 'true', html: canhKetQua() }), nguoiLeo = saoLa(quaNui.length || soSao === 3 ? 'mung' : 'leo'), doCao = h('b', {}, so(kho().met));
    goc.replaceChildren(h('section.tong-ket', {},
      h('div.canh-ket-qua', {}, canh, h('p.bien-nui', {}, h('b', {}, nuiNay.ten), ` ${so(nuiNay.met)} m`), nguoiLeo),
      h('div.noi-dung', {},
        soSao !== null ? h('div.sao-to', {}, sao(soSao)) : null,
        h('h1', {}, tieuDe), h('p', {}, loiNhan),
        h('dl.chi-so', {}, h('div', {}, hinhMau('len'), h('dd', {}, `+${kq.met}`), h('dt', {}, 'mét vừa leo')), h('div', {}, hinhMau('dich'), h('dd', {}, `${kq.dung}/${kq.cau}`), h('dt', {}, 'đúng ngay lần đầu')), h('div', {}, hinhMau('nui'), h('dd', {}, doCao), h('dt', {}, 'mét tất cả'))),
        quaNui.map((x) => h('p.moc-moi', {}, hinhMau('nui'), h('span', {}, `Em vừa vượt ${x.ten} (${x.noi}), cao ${so(x.met)} m.`))),
        quaTang.map((x) => h('p.moc-moi', {}, hinhMau('qua'), h('span', {}, `Em đạt mốc quà ${so(x.met)} m: ${x.qua}. Nói với người lớn để nhận nhé.`))),
        yeu.length ? h('div.can-on', {}, h('h2', {}, 'Nên xem lại'), h('ul.ghi-nho', {}, yeu.map((m) => chu('li', `**${m.y.ten}:** ${m.y.ghi_nho[0]}`)))) : null,
        h('button.nut.lon', { type: 'button', onclick: veNha }, 'Về bản đồ'))));
    leoLen(canh, nguoiLeo, doCao, phan(metDau), phan(kho().met), metDau, kho().met);
  }

  // Cho sao la đi dọc con đường từ độ cao cũ tới độ cao mới
  function leoLen(canh, nguoiLeo, doCao, tu, den, m0, m1) {
    const svg = canh.querySelector('svg'), duong = canh.querySelector('.duong-len'), dai = duong.getTotalLength();
    const dat = (p) => {
      const d = duong.getPointAtLength(dai * p), k = svg.getScreenCTM(), b = canh.getBoundingClientRect();
      duong.style.strokeDasharray = `${dai * p} ${dai + 60}`;
      nguoiLeo.style.transform = `translate(${(d.x * k.a + k.e - b.left).toFixed(1)}px,${(d.y * k.d + k.f - b.top).toFixed(1)}px)`;
    };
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
    const xoay = () => { if (nguoiLeo.isConnected) dat(den); else removeEventListener('resize', xoay); };
    addEventListener('resize', xoay);
  }

  if (!hang.length) { goc.replaceChildren(h('div.bao-loi', {}, h('h1', {}, 'Hôm nay chưa có câu nào cần ôn'), h('button.nut', { type: 'button', onclick: veNha }, 'Về bản đồ'))); return { dung }; }
  if (y) await chuanBi(timChang(nd.id).mach.mon.id, y.giang.flatMap(loiCua));
  if (y) giang = giangBai(goc, y, { thoat: veNha, xong: (nghe) => { giang = null; const k = `nghe:${nd.id}/${y.id}`; if (nghe) { kho().y[k] = (kho().y[k] || 0) + 1; luu(); } cham(); hoiCau(); } });
  else hoiCau();
  return { dung };
}
