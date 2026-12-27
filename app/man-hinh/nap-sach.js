// KHUNG "TRANG SÁCH CỦA NHÀ MÌNH" ở mục Bài học, chỉ có trên máy bố mẹ: chọn file PDF, app gửi các trang cần dùng lên kho gia đình.
import { h } from '../dom.js';
import { kho } from '../kho.js';
import { changRieng } from '../hoc-lieu.js';
import { taiKhoan } from '../dong-bo.js';
import { napSach, tenCuon, trangCan, trangDaGui } from '../trang-sach.js';

export function theSach() {
  const can = trangCan();
  if (!can.length || !taiKhoan()) return null;
  const ds = h('ul.ds'), bao = h('p.phu', { role: 'status' }), o = h('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, hidden: true });
  const nut = h('button.nut', { type: 'button', onclick: () => o.click() }, 'Chọn file sách');
  const ve = async () => {
    const co = await trangDaGui(), cuon = [...new Set(can.map((id) => id.slice(0, 4)))], du = can.every((id) => co.includes(id)), chua = changRieng().filter((c) => !kho().sach[c.id]);
    ds.replaceChildren(...cuon.map((q) => {
      const cua = can.filter((id) => id.startsWith(q)), n = cua.filter((id) => co.includes(id)).length;
      return h('li', {}, h('b', {}, tenCuon(q)), h('span.phu', {}, `${n === cua.length ? `Đã có đủ ${n} trang` : n ? `Mới có ${n} trên ${cua.length} trang` : `Cần ${cua.length} trang`} cho bài ${changRieng().filter((c) => c.sach[q]).map((c) => c.ten).join(', ')}`));
    }));
    nut.hidden = du;
    bao.textContent = !du ? '' : chua.length ? 'Đã gửi đủ trang. Mở app trên iPad khi có mạng, chừng hai phút sau các bài này hiện ra.' : 'iPad của con đã tải đủ, tắt mạng vẫn học được.';
  };
  o.onchange = async () => {
    const file = [...o.files], hong = []; o.value = ''; nut.disabled = true;
    for (const f of file) { bao.textContent = `Đang mở ${f.name}`; try { await napSach(f, (i, n) => { bao.textContent = `${f.name}: đang gửi trang ${i + 1} trên ${n}`; }); } catch (e) { hong.push(e.message); } }
    nut.disabled = false; await ve().catch((e) => hong.push(e.message));
    if (hong.length) bao.textContent = hong.join(' ');
  };
  ve().catch((e) => { bao.textContent = e.message; });
  return h('section.rong.nap-sach', {}, h('h2', {}, 'Trang sách của nhà mình'),
    h('p', {}, `Có ${changRieng().length} bài trong sách còn bản quyền nên app không chép sẵn. Bố mẹ chọn file PDF của sách, app lấy đúng mấy trang cần dùng, cất vào kho riêng chỉ nhà mình mở được.`), ds, bao, nut, o);
}
