// BỐ MẸ XEM TỪ XA: đăng nhập, lấy tiến độ của con về, rồi mở đúng app của con ở chế độ chỉ xem.
import { h, hinh } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { xemKho } from '../kho.js';
import { mach, taiChang, timChang } from '../hoc-lieu.js';
import { baiCho, boCham, layNhanXet } from '../bai-viet.js';
import { layGiao, xemMay } from '../giao-lai.js';
import { cachDay, dangNhap, dangXuat, layVe, quenMatKhau, taiKhoan } from '../dong-bo.js';

const KHOA = 'hoctot.con';      // bản lấy về gần nhất, để mở là thấy ngay kể cả khi mất mạng
let ds = [], chon = '', loi = '', thanh = null, dong = null, dangTai = null;
try { const c = JSON.parse(localStorage.getItem(KHOA) || '{}'); ds = c.ds || []; chon = c.chon || ''; } catch (e) { /* lấy lại từ đầu */ }
const con = () => ds.find((d) => d.id === chon) || ds[0];
const xemCon = (doiNgay) => { xemMay(con().id); xemKho(con().dl, doiNgay); };

// Ô đăng nhập dùng chung cho máy bố mẹ và máy của con
export function oDangNhap(vai, xong, chuNut) {
  const email = h('input', { type: 'email', id: 'dn-email', autocomplete: 'username', autocapitalize: 'none', required: true });
  const mk = h('input', { type: 'password', id: 'dn-mk', autocomplete: 'current-password', required: true });
  const bao = h('p.bao-loi-dn', { role: 'alert' }), nut = h('button.nut', { type: 'submit' }, chuNut);
  return h('form.dang-nhap', { onsubmit: async (e) => {
    e.preventDefault(); nut.disabled = true; bao.textContent = '';
    try { await dangNhap(email.value.trim(), mk.value, vai); await xong(); } catch (x) { bao.textContent = x.message; nut.disabled = false; }
  } }, h('label', { for: 'dn-email' }, 'Email gia đình'), email, h('label', { for: 'dn-mk' }, 'Mật khẩu'), mk, bao, nut,
  h('button.nut-chu', { type: 'button', onclick: async () => {
    if (!email.value.trim()) { bao.textContent = 'Nhập email trước đã.'; email.focus(); return; }
    try { await quenMatKhau(email.value.trim()); bao.textContent = 'Đã gửi thư đặt lại mật khẩu, xem cả mục thư rác.'; } catch (x) { bao.textContent = x.message; }
  } }, 'Quên mật khẩu?'));
}

export function manDangNhap(goc, xong) {
  goc.replaceChildren(h('section.man-dang-nhap', {}, h('div.tam', {},
    h('header', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Quay lại', onclick: () => { location.hash = '#/'; } }, hinh('lui')), h('h1', {}, 'Bố mẹ đăng nhập')),
    h('p', {}, 'Xem app như con đang học: bản đồ, bài giảng, bài tập và số liệu. Bấm thử thoải mái, tiến độ của con không đổi.'),
    oDangNhap('xem', async () => { await lamMoi(); location.hash = '#/'; xong(); }, 'Đăng nhập')), saoLa('chao')));
}

export async function lamMoi() {
  if (dangTai) return dangTai;
  dangTai = (async () => {
    const cu = con() ? con().luc : '';
    try { ds = await layVe(); loi = ''; localStorage.setItem(KHOA, JSON.stringify({ ds, chon })); } catch (e) { loi = e.message; if (e.hetPhien) { thoat(); return false; } }
    if (con()) xemCon(!location.hash.startsWith('#/hoc'));   // đang làm thử một bài thì để yên, xong bài mới đổi số
    const giaoMoi = con() && (await Promise.all([layGiao(ds.map((d) => d.id)), layNhanXet()]))[0];
    veThanh();
    return !!con() && (giaoMoi || con().luc !== cu);
  })();
  try { return await dangTai; } finally { dangTai = null; }
}
function thoat() { dangXuat(); boCham(); ds = []; chon = ''; localStorage.removeItem(KHOA); location.hash = '#/'; location.reload(); }

async function dangHoc(c) {
  const [, , loai, id, y] = (c.dang || '').split('/');
  if (!/^#\/hoc\//.test(c.dang || '') || Date.now() - new Date(c.luc) > 180000) return '';
  if (loai === 'on') return 'các câu ôn lại';
  if (loai === 'giao') return 'các câu bố mẹ giao';
  if (loai === 'thi') return `Bài thi, ${(mach.find((m) => m.id === id) || { ten: '' }).ten}`;
  if (!timChang(id)) return '';
  if (loai.startsWith('kt')) { const k = timChang(id); return k.chang.ten + (k.mach.mon.id === 'van' ? ', môn Văn' : ''); }
  const nd = await taiChang(id), k = nd.y.find((x) => x.id === y);
  return loai === 'y' && k ? k.ten : `${loai === 'thu-thach' ? 'Thử thách' : 'Kiểm tra nhanh'}, ${nd.ten}`;
}
async function veThanh() {
  if (!thanh) return;
  const c = con(), hoc = c ? await dangHoc(c).catch(() => '') : '', trongBai = location.hash.startsWith('#/hoc');
  const so = location.hash.startsWith('#/phu-huynh');
  const cho = c && !trongBai && !so ? baiCho().length : 0;
  const cap = c ? `Cập nhật ${cachDay(c.luc)}` : '';
  dong.replaceChildren(h('b', {}, !c ? 'Chưa có tiến độ' : trongBai ? 'Đang xem thử' : hoc ? `${c.ten} đang học` : `App của ${c.ten}`),
    trongBai ? h('span', {}, 'Không tính vào tiến độ của con') : cho ? h('a', { href: '#/phu-huynh/bai-viet' }, `Có ${cho} bài viết chờ bố mẹ xem`) : hoc && !loi ? (c.dang.startsWith('#/hoc/kt') ? h('span', {}, hoc) : h('a', { href: c.dang }, hoc)) : h('span', {}, loi ? `${loi} ${cap}` : cap));
  thanh.querySelector('.den-so').textContent = so ? 'Bản đồ' : 'Số liệu';
}

// Bật chế độ xem: thanh trên cùng, tự lấy số mới mỗi phút. veLai: vẽ lại màn đang mở
export async function batCheDoXem(veLai) {
  if (thanh) return;
  dong = h('p.chu-thanh', { role: 'status' });
  thanh = h('div.thanh-xem', {}, saoLa('chao', { nua: true }), dong,
    h('button.nut-phu.den-so', { type: 'button', onclick: () => { location.hash = location.hash.startsWith('#/phu-huynh') ? '#/' : '#/phu-huynh'; } }, 'Số liệu'),
    h('button.nut-phu', { type: 'button', onclick: () => { if (confirm('Đăng xuất khỏi máy này?')) thoat(); } }, 'Thoát'));
  document.body.classList.add('xem-con'); document.body.prepend(thanh);
  addEventListener('hashchange', veThanh);
  if (con()) xemCon();
  veThanh();
  const hoi = async () => { if (document.hidden) return; const moi = await lamMoi(); if (moi && !location.hash.startsWith('#/hoc') && !document.querySelector('.nen-mo, .cham-bai, .xem-cau')) veLai(); };
  document.addEventListener('visibilitychange', hoi); addEventListener('online', hoi); setInterval(hoi, 60000);
  if (con()) hoi(); else await lamMoi();
}
export const coCon = () => !!con();
export const cacCon = () => ds.map((d) => ({ id: d.id, ten: d.ten, luc: d.luc, dang: d === con() }));
export function chonCon(id) { chon = id; localStorage.setItem(KHOA, JSON.stringify({ ds, chon })); xemCon(); veThanh(); }
export function manChuaCo(goc) {
  goc.replaceChildren(h('div.bao-loi', {}, saoLa('nghi'), h('h1', {}, 'Chưa có tiến độ của con'),
    h('p', {}, loi || `Trên iPad của con: mở app, vào Phụ huynh, mở mục Cài đặt, ở khung "Bố mẹ xem từ xa" đăng nhập bằng ${taiKhoan().email}. Màn này sẽ tự hiện ra sau khoảng một phút.`)));
}
