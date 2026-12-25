// BẢN ĐỒ CHẶNG: đường leo từ lớp 6 lên lớp 8, cùng việc nên làm hôm nay.
import { h, hinh, hinhMau, sao } from '../dom.js';
import { canhBanDo } from '../canh-nui.js';
import { saoLa } from '../nhan-vat.js';
import { dangXem, kho } from '../kho.js';
import { mach, nui, taiChang, tinhTrang, viecTiep, yXong } from '../hoc-lieu.js';
import { bayNgay, chuoiNgay, denHan } from '../lich-on.js';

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
    return h('span.nhan-lop', { style: `top:${Y(i) + 42}px;${phai(i) ? 'right' : 'left'}:16px` }, 'Lớp ' + l);
  });
  const tram = m.chang.map((c, i) => {
    const t = tinhTrang(c.id);
    const lt = i === vt && tiep;
    return h('button.tram' + (t.sao ? '.xong' : '') + (lt ? '.dang' : '') + (phai(i) ? '' : '.trai'), { type: 'button', style: `left:${X(i)}px;top:${Y(i)}px;--rong:${Math.max(120, (phai(i) ? W - X(i) : X(i)) - 62)}px`, onclick: () => mo(c) },
      h('span.cot-moc', {}, String(i + 1)), h('span.ten-tram', {}, h('b', {}, c.ten), t.sao || !lt ? sao(t.sao) : h('span.o-day', {}, 'Em đang ở đây')));
  });
  const rongBan = Math.min(92, (phai(vt) ? X(vt) : W - X(vt)) - 50);
  const ban = h('div.ban-dong-hanh', { style: `width:${rongBan}px;top:${Y(vt) + 44}px;left:${phai(vt) ? X(vt) - 48 - rongBan : X(vt) + 48}px` }, saoLa(tiep ? 'leo' : 'mung'));
  khung.replaceChildren(h('div.dia-hinh', { style: `height:${H}px` }, nen, nhanLop, h('span.dich', { style: `left:${canh.dinh[0]}px;top:${canh.dinh[1] + 112}px` }, m.dich), tram, ban));
  khung.scrollTop = Math.max(0, Y(vt) - khung.clientHeight * 0.6);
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

  const viec = h('section.viec', {});
  const theHoc = tiep && h('div.the-viec.chinh', {},
    h('p.phu', {}, tiep.chang.ten), h('h2', {}, tiep.ten),
    h('p', {}, `${{ 'kiem-tra': 'Vài câu ngắn', y: 'Nghe giảng rồi làm vài câu' }[tiep.loai] || '8 câu trộn cả chặng'}, khoảng ${tiep.phut} phút.`),
    h('button.nut.lon', { type: 'button', onclick: () => { location.hash = `#/hoc/${tiep.loai}/${tiep.chang.id}${tiep.y ? '/' + tiep.y.id : ''}`; } }, hinh('phat'), tiep.loai === 'y' ? 'Học tiếp' : 'Bắt đầu'));
  const theOn = on.length ? h('div.the-viec.on' + (uuTienOn ? '.gap' : ''), {}, hinhMau('on'), h('div', {}, h('h2', {}, `${on.length} câu cần ôn lại`), h('p', {}, 'Vài phút là xong')),
    h('button.nut', { type: 'button', onclick: () => { location.hash = '#/hoc/on'; } }, `Ôn ${Math.min(8, on.length)} câu`)) : null;
  viec.append(...(uuTienOn ? [theOn, theHoc] : [theHoc, theOn]).filter(Boolean));
  if (!tiep && !on.length) viec.append(h('div.the-viec.chinh', {}, h('h2', {}, 'Em đã lấy đủ sao của mạch này'), h('p', {}, 'Vài ngày nữa app sẽ nhắc những câu cần ôn lại.')));

  const so = (x) => x.toLocaleString('vi-VN');
  const tongSao = m.chang.reduce((a, c) => a + tinhTrang(c.id).sao, 0);
  const day = moc ? Math.round(((kho().met - (truoc ? truoc.met : 0)) / (moc.met - (truoc ? truoc.met : 0))) * 100) : 100;
  goc.replaceChildren(h('div.trang-chinh', {},
    khung,
    h('aside.bang-ben', {},
      h('header', {}, h('div', {}, h('h1', {}, `Chào ${kho().ten}!`), dangXem() ? null : h('a.nut-phu', { href: '#/phu-huynh' }, hinh('nguoi'), 'Phụ huynh')), saoLa('chao', { nua: true })),
      mach.length > 1 ? h('div.chon-mach', {}, mach.map((x) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(x === m), onclick: () => { machChon = x; kho().mach = x.id; manBanDo(goc); } }, `${x.mon.ten}: ${x.ten}`))) : null,
      viec,
      h('dl.chi-so', {},
        h('div', {}, hinhMau('lua'), h('dd', {}, String(chuoi)), h('dt', {}, 'ngày liền')),
        h('div', {}, hinhMau('nui'), h('dd', {}, so(kho().met)), h('dt', {}, 'mét đã leo')),
        h('div', {}, hinhMau('sao'), h('dd', {}, String(tongSao)), h('dt', {}, `trên ${m.chang.length * 3} sao`))),
      h('section.do-cao', {},
        moc ? [h('p', {}, h('b', {}, moc.ten), ` còn ${so(moc.met - kho().met)}\u00a0m`), h('div.thanh', {}, h('span', { style: `width:${Math.max(4, day)}%` }))] : h('p', {}, 'Em đã leo cao hơn mọi ngọn núi trong danh sách.'),
        qua ? h('p.qua', {}, hinhMau('qua'), h('span', {}, kho().met >= qua.met ? `Đã đạt ${so(qua.met)} m, nhớ nhận quà: ${qua.qua}` : `${qua.qua} khi tới ${so(qua.met)}\u00a0m`)) : null),
      h('section.tuan', {}, h('div.cham-ngay', {}, bayNgay().map((d, i) => h('span' + (d.hoc ? '.co' : '') + (i === 6 ? '.nay' : ''), { title: d.ngay }, i === 6 ? 'Nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(d.ngay + 'T12:00').getDay()])))))));
  const ve = () => veBanDo(khung, m, tiep, moChang);
  ve();
  let w = khung.clientWidth;
  const theo = () => { if (khung.isConnected && khung.clientWidth !== w) { w = khung.clientWidth; ve(); } };
  addEventListener('resize', theo);
  return { dung() { removeEventListener('resize', theo); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); } };
}
