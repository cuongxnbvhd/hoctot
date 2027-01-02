// BẢN ĐỒ CHẶNG: đường leo từ lớp 6 lên lớp 8, cùng việc nên làm hôm nay.
import { h, hinh, hinhMau, hopHoi, sao } from '../dom.js';
import { canhBanDo } from '../canh-nui.js';
import { saoLa } from '../nhan-vat.js';
import { chanHieu } from '../thuong-hieu.js';
import { baiDo, dangXem, kho, ktDo } from '../kho.js';
import { THI, chonNui, chuDiem, chuaQua, coViet, cuaKt, daMo, diemThi, mach, moThi, nui, nuiDang, taiChang, tinhTrang, viecTiep, yXong } from '../hoc-lieu.js';
import { bayNgay, chuoiNgay, denHan } from '../lich-on.js';
import { conGiao } from '../giao-lai.js';
import { cacMon, demSao, mauMon, moChonNui, theMon } from './chon-nui.js';
import { cacBaiDaViet, moNhanXet, moNhanXetMoi } from './nhan-xet.js';
import { demKt, moTamKt } from './tam-kt.js';

const mocTiep = () => nui.find((n) => n.met > kho().met) || null;

function veBanDo(khung, m, tiep, mo, vaoThi) {
  const W = khung.clientWidth, n = m.chang.length, B = 148, H = (m.thi ? 468 : 440) + (n - 1) * B;     // có bài thi thì biển trên đỉnh cao thêm một dòng
  const X = (i) => W * (0.5 + 0.23 * Math.sin(i * 1.2 + 3.6));
  const Y = (i) => H - 96 - i * B;
  const vt = tiep && tiep.chang ? m.chang.findIndex((c) => c.id === tiep.chang.id) : n - 1;
  const canh = canhBanDo({ W, H, B, chang: m.chang, X, Y, vt });
  const nen = h('div.canh', { 'aria-hidden': 'true', html: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${canh.truoc}${canh.duong(vt, !!diemThi(m))}</svg>` });
  const phai = (i) => X(i) < W / 2;     // tên chặng nằm bên phải cột mốc
  const nhanLop = [...new Set(m.chang.map((c) => c.lop))].map((l) => {
    const i = m.chang.findIndex((c) => c.lop === l);
    const benPhai = i === vt + 1 ? phai(vt) : phai(i);     // ngay trên đầu sao la thì đứng sang bên kia cho khỏi bị che
    return h('span.nhan-lop', { style: `top:${Y(i) + 42}px;${benPhai ? 'right' : 'left'}:16px` }, 'Lớp ' + l);
  });
  const tram = m.chang.map((c, i) => {
    const t = tinhTrang(c.id);
    const lt = i === vt && tiep && tiep.chang, khoa = !daMo(m, c);
    return h('button.tram' + (t.sao ? '.xong' : '') + (lt ? '.dang' : '') + (khoa ? '.khoa' : '') + (phai(i) ? '' : '.trai'), { type: 'button', style: `left:${X(i)}px;top:${Y(i)}px;--rong:${Math.max(120, (phai(i) ? W - X(i) : X(i)) - 62)}px`, onclick: () => mo(c) },
      h('span.cot-moc', {}, String(i + 1), khoa ? h('span.o-khoa', {}, hinh('khoa')) : null), h('span.ten-tram', {}, h('b', {}, c.ten), khoa ? h('span.chua-mo', {}, 'Chưa mở') : t.sao || !lt ? sao(t.sao) : h('span.o-day', {}, 'Em đang ở đây')));
  });
  const rongBan = Math.min(92, (phai(vt) ? X(vt) : W - X(vt)) - 50);
  const ban = h('div.ban-dong-hanh', { style: `width:${rongBan}px;top:${Y(vt) + 44}px;left:${phai(vt) ? X(vt) - 48 - rongBan : X(vt) + 48}px` }, saoLa(tiep ? 'leo' : 'mung'));
  // Biển trên đỉnh núi cũng là cửa vào bài thi
  const t = diemThi(m), cho = !!tiep && tiep.loai === 'thi', viTri = { style: `left:${canh.dinh[0]}px;top:${canh.dinh[1] + 80}px` };
  const bien = !m.thi ? h('span.dich', viTri, m.dich) : h('button.dich' + (moThi(m) ? '' : '.khoa') + (cho ? '.cho' : ''), { ...viTri, type: 'button', onclick: vaoThi }, m.dich,
    h('span.bien-thi', {}, moThi(m) ? null : hinh('khoa'), baiDo(m.id) ? 'Bài thi đang làm dở' : t ? `Bài thi: ${chuDiem(t.cao)} điểm` : moThi(m) ? 'Vào bài thi' : 'Bài thi chưa mở'));
  khung.replaceChildren(h('div.dia-hinh', { style: `height:${H}px` }, nen, nhanLop, bien, tram, ban));
  // Đỉnh nằm lệch mà tên núi dài thì nhích biển vào cho khỏi lòi mép màn điện thoại
  const nua = bien.offsetWidth / 2 + 8;
  bien.style.left = `${Math.min(W - nua, Math.max(nua, canh.dinh[0]))}px`;
  // Màn hẹp thì tên chặng xuống nhiều dòng: đẩy nhãn lớp xuống dưới tên cho khỏi đè
  const o = (e) => e.getBoundingClientRect(), ten = [...khung.querySelectorAll('.ten-tram')].map(o);
  nhanLop.forEach((e) => { const a = o(e), b = ten.find((t) => t.top < a.top && t.bottom + 3 > a.top && t.left < a.right && t.right > a.left); if (b) e.style.marginTop = `${Math.ceil(b.bottom + 3 - a.top)}px`; });
  khung.scrollTop = Math.max(0, Y(vt) - khung.clientHeight * 0.6);
}

// Chạm vào chặng còn khoá, hoặc bài thi (không có c): chỉ cho em chặng phải qua trước. Bố mẹ xem từ xa thì vẫn mở xem trước được
function baoKhoa(m, c) {
  const truoc = chuaQua(m), so = (x) => m.chang.indexOf(x) + 1, xem = dangXem();
  hopHoi(c ? `Chặng ${so(c)} chưa mở` : 'Bài thi chưa mở',
    xem ? `Con phải qua chặng ${so(truoc)}, ${truoc.ten}, rồi leo dần lên đây. Bố mẹ vẫn xem trước ${c ? 'bài' : 'đề thi'} được.`
      : c ? `Leo núi thì đi từ thấp lên cao. Em lấy ít nhất 1\u00a0sao ở chặng ${so(truoc)}, ${truoc.ten}, rồi leo tiếp nhé.`
      : `Bài thi nằm trên đỉnh núi. Chặng nào cũng có ít nhất 1\u00a0sao thì bài thi mở ra. Giờ em leo tiếp chặng ${so(truoc)}, ${truoc.ten} nhé.`,
    [['Đóng', null, true], [xem ? 'Xem trước' : `Đến chặng ${so(truoc)}`, () => (xem && !c ? moThiTam(m) : moChang(xem ? c : truoc))]]);
}

// Tấm mở đầu bài thi: luật thi và điểm những lần trước
const diThi = (m) => { location.hash = `#/hoc/thi/${m.id}`; };
// Dòng nhỏ trên việc tiếp theo, khi việc ấy là bài kiểm tra học kì
function dongKt({ kt, ten }) {
  const [xong, n] = demKt(kt);
  return ten !== kt.ten ? kt.ten + (cuaKt(kt).buoi && !ktDo(kt.id) ? ', buổi thứ hai' : '') : xong < n ? 'Bố mẹ đã mở sớm' : `Đã qua đủ ${n} chặng`;
}
function moThiTam(m) {
  const dong = () => nen.remove(), t = diemThi(m), dangDo = !!baiDo(m.id);
  const luat = h('ul.ghi-nho', {}, h('li', {}, `Em làm trong khoảng ${THI.phut} phút, không có gợi ý. Lấy sẵn giấy nháp nhé.`), h('li', {}, 'Câu nào khó thì bỏ qua, làm xong câu khác rồi quay lại.'), h('li', {}, 'Nộp bài xong mới chấm điểm và xem lời giải. Thi lại thì gặp câu khác.'));
  taiChang(m.thi.id).then((d) => { if (d.de.some((r) => r.nghe)) luat.prepend(h('li', {}, 'Mở đầu là một bài nghe. Em ngồi chỗ yên tĩnh, hoặc cắm tai nghe.')); }).catch(() => {});
  const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam', { role: 'dialog', 'aria-label': 'Bài thi' },
    h('header', {}, h('span.so-chang', {}, hinhMau('dinh')), h('div', {}, h('p.phu', {}, m.ten), h('h2', {}, 'Bài thi lên đỉnh núi')), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
    h('p', {}, `${THI.cau} câu trộn từ mọi chặng, mỗi câu 0,5 điểm. Bài trọng tâm có nhiều câu hơn, 4 câu cuối là câu nâng cao để lấy điểm 10.`),
    luat,
    t ? h('p', {}, h('b', {}, `Điểm cao nhất: ${chuDiem(t.cao)}. `), t.ds.length > 1 ? `Các lần gần đây: ${t.ds.slice(-6).map((x) => chuDiem(x.diem)).join('; ')}.` : null) : null,
    h('footer', {}, h('button.nut', { type: 'button', onclick: () => { dong(); diThi(m); } }, dangDo ? 'Làm tiếp' : t ? 'Thi lại' : 'Vào thi'))));
  document.body.append(nen);
}

async function moChang(c) {
  const so = mach.find((m) => m.chang.includes(c)).chang.indexOf(c) + 1;
  const nd = await taiChang(c.id);
  const t = tinhTrang(c.id);
  const dong = () => nen.remove();
  const di = (d) => { dong(); location.hash = d; };
  const xongHet = nd.y.every((y) => yXong(nd, y));
  const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam', { role: 'dialog', 'aria-label': nd.ten },
    h('header', {}, h('span.so-chang', {}, String(so)), h('div', {}, h('p.phu', {}, nd.sgk), h('h2', {}, nd.ten)), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
    h('p', {}, nd.mo_ta),
    h('div.cac-y', {}, nd.y.map((y) => h('button.y', { type: 'button', onclick: () => di(`#/hoc/y/${c.id}/${y.id}`) },
      h('span.o-y' + (yXong(nd, y) ? '.xong' : ''), {}, hinh(yXong(nd, y) ? 'tich' : 'sach')), h('span', {}, y.ten), h('span.phu', {}, yXong(nd, y) ? 'Học lại' : y.viet ? 'Nghe giảng, viết vở' : 'Nghe giảng và làm bài')))),
    cacBaiDaViet(nd),
    h('footer', {},
      !xongHet && !t.kiemTra && !coViet(nd) ? h('button.nut.vien', { type: 'button', onclick: () => di(`#/hoc/kiem-tra/${c.id}`) }, 'Kiểm tra nhanh') : null,
      h('button.nut' + (xongHet ? '' : '.vien'), { type: 'button', onclick: () => di(`#/hoc/thu-thach/${c.id}`) }, 'Thử thách 8 câu ', sao(t.sao)))));
  document.body.append(nen);
}

export async function manBanDo(goc) {
  const m = nuiDang();
  const tiep = await viecTiep(m), choThi = !!tiep && tiep.loai === 'thi', choKt = !!tiep && tiep.loai === 'kt', ktDang = choKt && !!ktDo(tiep.kt.id);
  const giao = ktDang ? [] : conGiao(), on = giao.length ? [] : denHan();      // bố mẹ giao thì việc ấy đứng đầu, câu cần ôn để sau
  const moc = mocTiep();
  const truoc = [...nui].reverse().find((n) => n.met <= kho().met);
  const qua = kho().thuong.filter((x) => !x.nhan).sort((a, b) => a.met - b.met)[0];
  const chuoi = chuoiNgay();
  const uuTienOn = on.length >= 6;
  const khung = h('div.ban-do', { tabindex: '-1' });

  const doi = (x) => { chonNui(x); manBanDo(goc); };
  const doiMon = (mon) => { if (mon !== m.mon) doi(mach.find((x) => x.mon === mon && x.id === (kho().machMon || {})[mon.id]) || mach.find((x) => x.mon === mon)); };
  const nhieu = mach.length > 1;
  const tenNui = [hinhMau('dinh'), h('span', {}, h('b', {}, m.ten), h('span.sao-nui', {}, hinhMau('sao'), `${demSao(m)}/${m.chang.length * 3} sao`))];
  const motMon = cacMon().length < 2;
  // Tập của môn đang học: thẻ môn, ngọn núi đang leo, việc tiếp theo. Cao như nhau dù có bao nhiêu mạch
  const theHoc = h('div.tap' + (motMon ? '.mot-mon' : ''), { style: `--mon:${mauMon(m.mon)}` }, theMon(m.mon, doiMon),
    h('div.khung-tap', {},
      nhieu ? h('button.nui-dang', { type: 'button', 'aria-label': `Đang leo: ${m.ten}. Chạm để chọn núi khác`, onclick: () => moChonNui(m, doi) }, tenNui, h('span.doi-nui', {}, hinh('xuong'))) : h('div.nui-dang', {}, tenNui),
      giao.length ? h('div.viec-tiep', {}, h('p.phu', {}, 'Bố mẹ giao'), h('h2', {}, `Làm ${giao.length < kho().giao.ma.length ? 'nốt' : 'lại'} ${giao.length} câu`), h('p', {}, `Chừng ${giao.length + 2} phút, xong thì leo tiếp`),
        h('button.nut.lon', { type: 'button', onclick: () => { location.hash = '#/hoc/giao'; } }, hinh('phat'), 'Làm ngay'))
        : tiep ? h('div.viec-tiep', {}, h('p.phu', {}, choThi ? (chuaQua(m) ? 'Bài thi đang làm dở' : 'Đã qua mọi chặng') : choKt ? dongKt(tiep) : tiep.chang.ten), h('h2', {}, tiep.ten),
        h('p', {}, `${{ 'kiem-tra': 'Vài câu ngắn', y: tiep.viec, kt: tiep.viec, thi: `${THI.cau} câu, có chấm điểm` }[tiep.loai] || '8 câu trộn cả chặng'}${ktDang ? '' : `, ${tiep.phut} phút`}`),
        h('button.nut.lon', { type: 'button', onclick: () => { if (choKt) moTamKt(tiep.kt); else if (choThi) { if (baiDo(m.id)) diThi(m); else moThiTam(m); } else if (tiep.lai) moNhanXet(tiep.lai, !dangXem()); else location.hash = `#/hoc/${tiep.loai}/${tiep.chang.id}${tiep.y ? '/' + tiep.y.id : ''}`; } }, hinh('phat'), tiep.loai === 'y' ? 'Học tiếp' : choKt ? (ktDang ? 'Làm tiếp' : cuaKt(tiep.kt).buoi ? 'Vào làm' : 'Vào kiểm tra') : choThi ? (baiDo(m.id) ? 'Làm tiếp' : 'Vào thi') : 'Bắt đầu'))
        : h('div.viec-tiep', {}, h('h2', {}, 'Em đã lấy đủ sao của núi này'), h('p', {}, 'Vài ngày nữa app sẽ nhắc ôn lại.'), nhieu ? h('button.nut.lon', { type: 'button', onclick: () => moChonNui(m, doi) }, 'Chọn núi khác') : null)));
  const theOn = on.length ? h('div.the-viec.on' + (uuTienOn ? '.gap' : ''), {}, hinhMau('on'), h('div', {}, h('h2', {}, `${on.length} câu cần ôn`), h('p', {}, 'Vài phút là xong')),
    h('button.nut', { type: 'button', onclick: () => { location.hash = '#/hoc/on'; } }, `Ôn ${Math.min(8, on.length)} câu`)) : null;
  const viec = h('section.viec', {}, uuTienOn ? [theOn, theHoc] : [theHoc, theOn]);

  const so = (x) => x.toLocaleString('vi-VN');
  const day = moc ? Math.round(((kho().met - (truoc ? truoc.met : 0)) / (moc.met - (truoc ? truoc.met : 0))) * 100) : 100;
  goc.replaceChildren(h('div.trang-chinh', {},
    khung,
    h('aside.bang-ben', {},
      h('header' + (motMon && !(theOn && uuTienOn) ? '.ngoi-thap' : ''), {}, h('div', {}, h('h1', {}, `Chào ${kho().ten}!`), dangXem() ? null : h('a.nut-phu', { href: '#/phu-huynh' }, hinh('nguoi'), 'Phụ huynh')), saoLa('chao', { nua: true })),
      viec,
      h('section.hanh-trang', {},
        h('div.tuan', {}, h('p.dau-hang', {}, hinhMau('lua'), h('b', {}, `${chuoi} ngày liền`)),
          h('div.cham-ngay', {}, bayNgay().map((d, i) => h('span' + (d.hoc ? '.co' : '') + (i === 6 ? '.nay' : ''), { title: d.ngay }, i === 6 ? 'Nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(d.ngay + 'T12:00').getDay()])))),
        h('div.do-cao', {}, h('p.dau-hang', {}, hinhMau('nui'), h('b', {}, `${so(kho().met)}\u00a0m`), h('span.phu', {}, moc ? `${moc.ten} còn ${so(moc.met - kho().met)}\u00a0m` : 'Cao hơn mọi ngọn núi')),
          moc ? h('div.thanh', {}, h('span', { style: `width:${Math.max(4, day)}%` })) : null,
          qua ? h('p.qua', {}, hinhMau('qua'), h('span', {}, kho().met >= qua.met ? `Đã đạt ${so(qua.met)} m, nhớ nhận quà: ${qua.qua}` : `${qua.qua} khi tới ${so(qua.met)}\u00a0m`)) : null)),
      chanHieu(!!theOn))));
  const ve = () => veBanDo(khung, m, tiep, (c) => (daMo(m, c) ? moChang(c) : baoKhoa(m, c)), () => (moThi(m) ? moThiTam(m) : baoKhoa(m)));
  ve();
  if (!dangXem()) moNhanXetMoi();
  let w = khung.clientWidth;
  const theo = () => { if (khung.isConnected && khung.clientWidth !== w) { w = khung.clientWidth; ve(); } };
  addEventListener('resize', theo);
  return { dung() { removeEventListener('resize', theo); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); } };
}
