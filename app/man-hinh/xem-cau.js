// BỐ MẸ XEM TỪNG CÂU CON CHƯA VỮNG: danh sách ngắn gọn trong mục Tổng quan, chạm vào một câu thì hiện câu ấy như trang của con, kèm đáp án và cách giải
import { h, chu, hinh, hopHoi } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { kho } from '../kho.js';
import { timCau, timChang } from '../hoc-lieu.js';
import { taoCau } from '../tao-cau.js';
import { lanGap } from '../lich-on.js';
import { cachDay } from '../dong-bo.js';
import { GIAO_TOI_DA, conGiao, giao, giaoNay, yeuNhat } from '../giao-lai.js';
import { dungMau } from '../giong-noi.js';
import { khungNghe } from '../nghe.js';
import { deBai, lopCau, napTieng } from './luot-hoc.js';
import { kemBai, veBai } from './bai-doc.js';
import { cauLe } from './bai-nghe.js';
import DANG from '../dang-cau/index.js';

const HIEN = 4;      // hiện sẵn mấy bài, còn lại chạm nút mới hiện
// Câu số mấy trong bài. Từ tiếng Anh và chữ hay viết sai thì ghi luôn chữ ấy
const nhan = ({ ma, y }) => { const [id, c] = ma.split('/'); return id.startsWith('tu:') ? c : id === 'chinh-ta' ? c.split('|')[1] : `Câu ${y.cau.findIndex((x) => x.id === c) + 1}`; };

// Bấm giao: nút khoá lại tới khi gửi xong, hỏng thì báo và cho bấm lại
async function bamGiao(nut, ds) {
  nut.disabled = true;
  try { await giao(ds); return true; } catch (e) { nut.disabled = false; hopHoi('Chưa giao được', `${e.message} Bố mẹ bấm lại sau nhé.`, [['Đóng']]); return false; }
}
// Khung cuối danh sách: chưa giao thì là nút, giao rồi thì báo con làm tới đâu, con làm xong thì báo kết quả trong hai ngày
function khungGiao(ds, veLai) {
  const g = giaoNay(), con = conGiao(g || null).length, n = g ? g.ma.length : 0, nut = (lop, chuNut, ma) => h(lop, { type: 'button', onclick: async (e) => { if (await bamGiao(e.currentTarget, ma)) veLai(); } }, chuNut);
  if (con) return h('div.giao', {}, h('p', {}, h('b', {}, `Đã giao ${n} câu, ${cachDay(g.luc)}. `), g.cho ? 'iPad của con nhận khi có mạng và đang mở app.' : con < n ? `Con làm được ${n - con} câu, còn ${con} câu.` : 'Con chưa làm.'), nut('button.nut-chu', 'Bỏ giao', []));
  const dung = n ? Object.values(g.kq).filter(Boolean).length : 0, moi = n && Date.now() - new Date(g.xong) < 172800000;
  const xong = moi ? h('p.xong', {}, h('b', {}, `Con đã làm lại ${n} câu bố mẹ giao, ${cachDay(g.xong)}. `), dung === n ? 'Con đúng ngay hết.' : dung ? `Đúng ngay ${dung} câu, còn ${n - dung} câu chưa vững.` : 'Con chưa đúng ngay câu nào, mai app hỏi lại.') : null;
  return xong || ds.length ? h('div.giao', {}, xong, ds.length ? nut('button.nut', ds.length > GIAO_TOI_DA ? `Giao con làm lại ${GIAO_TOI_DA} câu yếu nhất` : ds.length > 1 ? `Giao con làm lại cả ${ds.length} câu` : 'Giao con làm lại câu này', yeuNhat(ds.map((m) => m.ma))) : null) : null;
}

// Chưa vững (h = 0): lần gần nhất phải thử lại hay xem gợi ý, sang hôm khác chưa làm đúng ngay được. Con tiến bộ là tự bớt
export async function theCauChuaVung(goc, veLai) {
  const theoY = new Map();
  for (const [ma, c] of Object.entries(kho().cau)) {
    const m = c.h ? null : await timCau(ma).catch(() => null);
    if (m) theoY.set(m.y, [...(theoY.get(m.y) || []), m]);
  }
  const nhom = [...theoY.values()].sort((a, b) => b.length - a.length);
  nhom.forEach((g) => g.sort((a, b) => nhan(a).localeCompare(nhan(b), 'vi', { numeric: true })));
  const ds = nhom.flat(), mon = (m) => { const t = timChang(m.chang.id); return t ? t.mach.mon.ten : 'Văn'; };
  const dong = (g) => h('li', {}, h('b', {}, g[0].y.ten), h('span.phu', {}, `${mon(g[0])}, ${g[0].chang.ten}`),
    h('div.cac-cau', {}, g.map((m) => h('button.nut.diu', { type: 'button', onclick: () => xemCau(goc, ds, ds.indexOf(m), veLai) }, nhan(m)))));
  if (!ds.length) return h('section', {}, h('h2', {}, 'Câu con chưa vững'), h('div.chua-co', {}, saoLa('chao'), h('p', {}, Object.keys(kho().cau).length ? 'Lúc này không có câu nào chưa vững.' : 'Con làm vài lượt thì mục này mới có số liệu.')), khungGiao(ds, veLai));
  const ul = h('ul.ds', {}, nhom.slice(0, HIEN).map(dong));
  const them = nhom.length > HIEN ? h('button.nut-phu', { type: 'button', onclick: () => { ul.append(...nhom.slice(HIEN).map(dong)); them.remove(); } }, `Xem thêm ${nhom.length - HIEN} bài`) : null;
  return h('section', {}, h('h2', {}, `${ds.length} câu con chưa vững`), h('p.phu', {}, 'Là câu gần đây con chưa làm được, hoặc phải thử lại, xem gợi ý mới làm được. Chạm vào để xem câu ấy và cách giải. Hôm sau con làm đúng ngay thì câu ấy tự hết.'), ul, them, khungGiao(ds, veLai));
}

async function xemCau(goc, ds, dau, veLai) {
  const cu = [...goc.childNodes], khung = goc.querySelector('.phu-huynh'), cuon = khung.scrollTop;
  let daGiao = false;
  const dong = () => { dungMau(); goc.replaceChildren(...cu); khung.scrollTop = cuon; if (daGiao) veLai(); };
  // Giao riêng câu đang xem
  const nutGiao = ({ ma }) => {
    const con = conGiao(giaoNay() || null), co = con.includes(ma), day = con.length >= GIAO_TOI_DA;
    return h('button.nut-phu', { type: 'button', disabled: co || day, onclick: async (e) => { const nut = e.currentTarget; if (await bamGiao(nut, [ma])) { daGiao = true; nut.textContent = 'Đã giao'; } } }, co ? 'Đã giao' : day ? `Đã đủ ${GIAO_TOI_DA} câu` : 'Giao làm lại');
  };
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
      h('footer.chan-bai', {}, h('div.hang-chan', {}, i ? h('button.nut-phu', { type: 'button', onclick: () => mo(i - 1) }, 'Câu trước') : null, nutGiao(m), h('span.day'),
        h('button.nut.lon', { type: 'button', onclick: () => (i < ds.length - 1 ? mo(i + 1) : dong()) }, i < ds.length - 1 ? 'Câu tiếp' : 'Về số liệu')))));
    if (bai) bai.sang(cau.doc);
  })(dau);
}
