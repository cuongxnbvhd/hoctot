// BẢN ĐỒ CHẶNG: đường leo từ lớp 6 lên lớp 8, cùng việc nên làm hôm nay.
import { h, hinh, hinhMau, sao } from '../dom.js';
import { canhBanDo } from '../canh-nui.js';
import { saoLa } from '../nhan-vat.js';
import { dangXem, kho } from '../kho.js';
import { chuaQua, daMo, mach, nui, taiChang, tinhTrang, viecTiep, yXong } from '../hoc-lieu.js';
import { bayNgay, chuoiNgay, denHan } from '../lich-on.js';
import { cacMon, demSao, mauMon, moChonNui, theMon } from './chon-nui.js';

export const mocTiep = () => nui.find((n) => n.met > kho().met) || null;

export function veBanDo(khung, m, tiep, mo) {
  const W = khung.clientWidth, n = m.chang.length, B = 148, H = 440 + (n - 1) * B;
  const X = (i) => W * (0.5 + 0.23 * Math.sin(i * 1.2 + 3.6));
  const Y = (i) => H - 96 - i * B;
  const vt = tiep ? m.chang.findIndex((c) => c.id === tiep.chang.id) : n - 1;
  const canh = canhBanDo({ W, H, B, chang: m.chang, X, Y, vt });
  const nen = h('div.canh', { 'aria-hidden': 'true', html: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${canh.truoc}${canh.duong(vt)}</svg>` });
  const phai = (i) => X(i) < W / 2;     // tên chặng nằm bên phải cột mốc
  const nhanLop = [...new Set(m.chang.map((c) => c.lop))].map((l) => {
    const i = m.chang.findIndex((c) => c.lop === l);
    const benPhai = i === vt + 1 ? phai(vt) : phai(i);     // ngay trên đầu sao la thì đứng sang bên kia cho khỏi bị che
    return h('span.nhan-lop', { style: `top:${Y(i) + 42}px;${benPhai ? 'right' : 'left'}:16px` }, 'Lớp ' + l);
  });
  const tram = m.chang.map((c, i) => {
    const t = tinhTrang(c.id);
    const lt = i === vt && tiep, khoa = !daMo(m, c);
    return h('button.tram' + (t.sao ? '.xong' : '') + (lt ? '.dang' : '') + (khoa ? '.khoa' : '') + (phai(i) ? '' : '.trai'), { type: 'button', style: `left:${X(i)}px;top:${Y(i)}px;--rong:${Math.max(120, (phai(i) ? W - X(i) : X(i)) - 62)}px`, onclick: () => mo(c) },
      h('span.cot-moc', {}, String(i + 1), khoa ? h('span.o-khoa', {}, hinh('khoa')) : null), h('span.ten-tram', {}, h('b', {}, c.ten), khoa ? h('span.chua-mo', {}, 'Chưa mở') : t.sao || !lt ? sao(t.sao) : h('span.o-day', {}, 'Em đang ở đây')));
  });
  const rongBan = Math.min(92, (phai(vt) ? X(vt) : W - X(vt)) - 50);
  const ban = h('div.ban-dong-hanh', { style: `width:${rongBan}px;top:${Y(vt) + 44}px;left:${phai(vt) ? X(vt) - 48 - rongBan : X(vt) + 48}px` }, saoLa(tiep ? 'leo' : 'mung'));
  khung.replaceChildren(h('div.dia-hinh', { style: `height:${H}px` }, nen, nhanLop, h('span.dich', { style: `left:${canh.dinh[0]}px;top:${canh.dinh[1] + 80}px` }, m.dich), tram, ban));
  // Màn hẹp thì tên chặng xuống nhiều dòng: đẩy nhãn lớp xuống dưới tên cho khỏi đè
  const o = (e) => e.getBoundingClientRect(), ten = [...khung.querySelectorAll('.ten-tram')].map(o);
  nhanLop.forEach((e) => { const a = o(e), b = ten.find((t) => t.top < a.top && t.bottom + 3 > a.top && t.left < a.right && t.right > a.left); if (b) e.style.marginTop = `${Math.ceil(b.bottom + 3 - a.top)}px`; });
  khung.scrollTop = Math.max(0, Y(vt) - khung.clientHeight * 0.6);
}

// Chạm vào chặng còn khoá: chỉ cho em chặng phải qua trước. Bố mẹ xem từ xa thì vẫn mở xem trước được
function baoKhoa(m, c) {
  const truoc = chuaQua(m), so = (x) => m.chang.indexOf(x) + 1, dong = () => nen.remove(), xem = dangXem();
  const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam.nho', { role: 'dialog', 'aria-label': 'Chặng chưa mở' },
    h('h2', {}, `Chặng ${so(c)} chưa mở`),
    h('p', {}, xem ? `Con phải qua chặng ${so(truoc)}, ${truoc.ten}, rồi leo dần lên đây. Bố mẹ vẫn xem trước bài được.` : `Leo núi thì đi từ thấp lên cao. Em lấy ít nhất 1\u00a0sao ở chặng ${so(truoc)}, ${truoc.ten}, rồi leo tiếp nhé.`),
    h('footer', {}, h('button.nut.vien', { type: 'button', onclick: dong }, 'Đóng'),
      h('button.nut', { type: 'button', onclick: () => { dong(); moChang(xem ? c : truoc); } }, xem ? 'Xem trước' : `Đến chặng ${so(truoc)}`))));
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
      h('span.o-y' + (yXong(nd, y) ? '.xong' : ''), {}, hinh(yXong(nd, y) ? 'tich' : 'sach')), h('span', {}, y.ten), h('span.phu', {}, yXong(nd, y) ? 'Học lại' : 'Nghe giảng và làm bài')))),
    h('footer', {},
      !xongHet && !t.kiemTra ? h('button.nut.vien', { type: 'button', onclick: () => di(`#/hoc/kiem-tra/${c.id}`) }, 'Kiểm tra nhanh') : null,
      h('button.nut' + (xongHet ? '' : '.vien'), { type: 'button', onclick: () => di(`#/hoc/thu-thach/${c.id}`) }, 'Thử thách 8 câu ', sao(t.sao)))));
  document.body.append(nen);
}

let machChon = null;
export async function manBanDo(goc) {
  if (!mach.includes(machChon)) machChon = mach.find((m) => m.id === kho().mach) || mach[0];
  const m = machChon;
  const tiep = await viecTiep(m);
  const on = denHan();
  const moc = mocTiep();
  const truoc = [...nui].reverse().find((n) => n.met <= kho().met);
  const qua = kho().thuong.filter((x) => !x.nhan).sort((a, b) => a.met - b.met)[0];
  const chuoi = chuoiNgay();
  const uuTienOn = on.length >= 6;
  const khung = h('div.ban-do', { tabindex: '-1' });

  const doi = (x) => { machChon = x; kho().mach = x.id; kho().machMon = { ...kho().machMon, [x.mon.id]: x.id }; manBanDo(goc); };
  const doiMon = (mon) => { if (mon !== m.mon) doi(mach.find((x) => x.mon === mon && x.id === (kho().machMon || {})[mon.id]) || mach.find((x) => x.mon === mon)); };
  const nhieu = mach.length > 1;
  const tenNui = [hinhMau('dinh'), h('span', {}, h('b', {}, m.ten), h('span.sao-nui', {}, hinhMau('sao'), `${demSao(m)}/${m.chang.length * 3} sao`))];
  const motMon = cacMon().length < 2;
  // Tập của môn đang học: thẻ môn, ngọn núi đang leo, việc tiếp theo. Cao như nhau dù có bao nhiêu mạch
  const theHoc = h('div.tap' + (motMon ? '.mot-mon' : ''), { style: `--mon:${mauMon(m.mon)}` }, theMon(m.mon, doiMon),
    h('div.khung-tap', {},
      nhieu ? h('button.nui-dang', { type: 'button', 'aria-label': `Đang leo: ${m.ten}. Chạm để chọn núi khác`, onclick: () => moChonNui(m, doi) }, tenNui, h('span.doi-nui', {}, hinh('xuong'))) : h('div.nui-dang', {}, tenNui),
      tiep ? h('div.viec-tiep', {}, h('p.phu', {}, tiep.chang.ten), h('h2', {}, tiep.ten),
        h('p', {}, `${{ 'kiem-tra': 'Vài câu ngắn', y: 'Nghe giảng, làm bài' }[tiep.loai] || '8 câu trộn cả chặng'}, ${tiep.phut} phút`),
        h('button.nut.lon', { type: 'button', onclick: () => { location.hash = `#/hoc/${tiep.loai}/${tiep.chang.id}${tiep.y ? '/' + tiep.y.id : ''}`; } }, hinh('phat'), tiep.loai === 'y' ? 'Học tiếp' : 'Bắt đầu'))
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
          qua ? h('p.qua', {}, hinhMau('qua'), h('span', {}, kho().met >= qua.met ? `Đã đạt ${so(qua.met)} m, nhớ nhận quà: ${qua.qua}` : `${qua.qua} khi tới ${so(qua.met)}\u00a0m`)) : null)))));
  const ve = () => veBanDo(khung, m, tiep, (c) => (daMo(m, c) ? moChang(c) : baoKhoa(m, c)));
  ve();
  let w = khung.clientWidth;
  const theo = () => { if (khung.isConnected && khung.clientWidth !== w) { w = khung.clientWidth; ve(); } };
  addEventListener('resize', theo);
  return { dung() { removeEventListener('resize', theo); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); } };
}
