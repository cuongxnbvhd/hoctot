// BỐ MẸ XEM TỪNG CÂU CON CHƯA VỮNG: danh sách ngắn gọn trong mục Tổng quan, chạm vào một câu thì hiện câu ấy như trang của con, kèm đáp án và cách giải
import { h, chu, hinh } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { kho } from '../kho.js';
import { timCau, timChang } from '../hoc-lieu.js';
import { taoCau } from '../tao-cau.js';
import { lanGap } from '../lich-on.js';
import { dungMau } from '../giong-noi.js';
import { khungNghe } from '../nghe.js';
import { deBai, lopCau, napTieng } from './luot-hoc.js';
import { kemBai, veBai } from './bai-doc.js';
import { cauLe } from './bai-nghe.js';
import DANG from '../dang-cau/index.js';

const HIEN = 4;      // hiện sẵn mấy bài, còn lại chạm nút mới hiện
// Câu số mấy trong bài. Từ tiếng Anh và chữ hay viết sai thì ghi luôn chữ ấy
const nhan = ({ ma, y }) => { const [id, c] = ma.split('/'); return id.startsWith('tu:') ? c : id === 'chinh-ta' ? c.split('|')[1] : `Câu ${y.cau.findIndex((x) => x.id === c) + 1}`; };

// Chưa vững (h = 0): lần gần nhất phải thử lại hay xem gợi ý, sang hôm khác chưa làm đúng ngay được. Con tiến bộ là tự bớt
export async function theCauChuaVung(goc) {
  const theoY = new Map();
  for (const [ma, c] of Object.entries(kho().cau)) {
    const m = c.h ? null : await timCau(ma).catch(() => null);
    if (m) theoY.set(m.y, [...(theoY.get(m.y) || []), m]);
  }
  const nhom = [...theoY.values()].sort((a, b) => b.length - a.length);
  nhom.forEach((g) => g.sort((a, b) => nhan(a).localeCompare(nhan(b), 'vi', { numeric: true })));
  const ds = nhom.flat(), mon = (m) => { const t = timChang(m.chang.id); return t ? t.mach.mon.ten : 'Văn'; };
  const dong = (g) => h('li', {}, h('b', {}, g[0].y.ten), h('span.phu', {}, `${mon(g[0])}, ${g[0].chang.ten}`),
    h('div.cac-cau', {}, g.map((m) => h('button.nut.diu', { type: 'button', onclick: () => xemCau(goc, ds, ds.indexOf(m)) }, nhan(m)))));
  if (!ds.length) return h('section', {}, h('h2', {}, 'Câu con chưa vững'), h('div.chua-co', {}, saoLa('chao'), h('p', {}, Object.keys(kho().cau).length ? 'Lúc này không có câu nào chưa vững.' : 'Con làm vài lượt thì mục này mới có số liệu.')));
  const ul = h('ul.ds', {}, nhom.slice(0, HIEN).map(dong));
  const them = nhom.length > HIEN ? h('button.nut-phu', { type: 'button', onclick: () => { ul.append(...nhom.slice(HIEN).map(dong)); them.remove(); } }, `Xem thêm ${nhom.length - HIEN} bài`) : null;
  return h('section', {}, h('h2', {}, `${ds.length} câu con chưa vững`), h('p.phu', {}, 'Là câu gần đây con chưa làm được, hoặc phải thử lại, xem gợi ý mới làm được. Chạm vào để xem câu ấy và cách giải. Hôm sau con làm đúng ngay thì câu ấy tự hết.'), ul, them);
}

async function xemCau(goc, ds, dau) {
  const cu = [...goc.childNodes], khung = goc.querySelector('.phu-huynh'), cuon = khung.scrollTop;
  const dong = () => { dungMau(); goc.replaceChildren(...cu); khung.scrollTop = cuon; };
  await napTieng(ds);
  (function mo(i) {
    dungMau();
    const m = ds[i], c = kho().cau[m.ma], lan = c.d + c.s, cau = cauLe(m, taoCau(m.cau, Math.max(0, lanGap(m.ma) - 1), m.ma)), than = h('div.than-cau'), bai = cau.doc ? veBai(m.y.bai, cau.doc) : null;
    const o = DANG[cau.dang].ve(than, cau, () => {}), giua = h('div.giua', {}, h('div.cot-cau' + lopCau(cau), {},
      deBai(saoLa('nghi'), `${lan ? `Con đúng ngay ${c.d} trong ${lan} lần` : 'Con viết nhầm trong vở'}: ${m.y.ten}`, cau),
      cau.nghe ? khungNghe(cau.nghe, { hien: true }).khung : null, than,
      cau.giai ? h('div.o-loi-giai', {}, h('h2', {}, 'Cách giải'), h('ol.loi-giai', {}, cau.giai.map((g) => chu('li', g)))) : null));
    o.hien(false);
    goc.replaceChildren(h('section.lam-bai.xem-cau' + (bai ? '.co-bai' : ''), {},
      h('header.dau-bai', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Về số liệu', onclick: dong }, hinh('dong')), h('b', {}, nhan(m)), h('span.phu', {}, `${i + 1} trên ${ds.length} câu chưa vững`)),
      kemBai(bai, giua),
      h('footer.chan-bai', {}, h('div.hang-chan', {}, i ? h('button.nut-phu', { type: 'button', onclick: () => mo(i - 1) }, 'Câu trước') : null, h('span.day'),
        h('button.nut.lon', { type: 'button', onclick: () => (i < ds.length - 1 ? mo(i + 1) : dong()) }, i < ds.length - 1 ? 'Câu tiếp' : 'Về số liệu')))));
    if (bai) bai.sang(cau.doc);
  })(dau);
}
