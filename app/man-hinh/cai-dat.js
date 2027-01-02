// MỤC "CÀI ĐẶT" của trang phụ huynh, chỉ có trên máy của con: gửi tiến độ cho bố mẹ, sao lưu, giọng đọc.
import { h } from '../dom.js';
import { kho, luu, ngayISO, thayKho, xoaTienDo } from '../kho.js';
import { cachDay, coKho, dangXuat, doiChon, gui, layVe, nhanTiep, taiKhoan } from '../dong-bo.js';
import { oDangNhap } from './bo-me.js';
import { xoaAnh } from '../bai-viet.js';
import { coGiong, tenGiong } from '../giong-noi.js';
import { theVeApp } from '../thuong-hieu.js';

// Bật gửi tiến độ để bố mẹ xem ở máy khác
function theTuXa(veLai) {
  const the = h('section.xa');
  const ve = async (cu) => {
    const tk = taiKhoan(), dau = h('h2', {}, 'Bố mẹ xem từ xa');
    the.classList.toggle('rong', !tk);
    if (!tk) { the.replaceChildren(dau, h('p', {}, 'Đăng nhập một lần trên máy này. Sau đó bố mẹ mở app ở điện thoại hoặc máy tính, đăng nhập cùng tài khoản là thấy app của con.'), oDangNhap('hoc', sauDangNhap, 'Bật xem từ xa')); return; }
    if (cu) {
      the.replaceChildren(dau, h('p', {}, 'Tài khoản này đã có tiến độ từ trước. Cháu học tiếp phần nào?'), h('div.hang-nut', {}, cu.map((d) => h('button.nut.vien', { type: 'button', onclick: () => { const { ma } = kho(); thayKho({ ...d.dl, ma }); nhanTiep(d.id); veLai(); } }, `${d.ten}, ${d.dl.met.toLocaleString('vi-VN')} m`)), h('button.nut.vien', { type: 'button', onclick: () => { nhanTiep(null); ve(); } }, 'Bắt đầu mới')));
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

function theSaoLuu(veLai) {
  const bao = h('p.phu', { 'aria-live': 'polite' }, kho().saoLuu ? `Lần sao lưu gần nhất: ${kho().saoLuu}` : 'Chưa sao lưu lần nào.');
  async function saoLuu() {
    const f = new File([JSON.stringify(kho())], `hoc-tot-${ngayISO()}.json`, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 0) await navigator.share({ files: [f] });
      else { const a = h('a', { href: URL.createObjectURL(f), download: f.name }); a.click(); }
      kho().saoLuu = ngayISO(); luu(); bao.textContent = 'Đã sao lưu. Trên iPad, chọn "Lưu vào Tệp" để giữ file.';
    } catch (e) { if (e.name !== 'AbortError') bao.textContent = 'Chưa sao lưu được: ' + e.message; }
  }
  const chonFile = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { thayKho(JSON.parse(await chonFile.files[0].text())); veLai(); } catch (e) { bao.textContent = 'Không khôi phục được. ' + e.message; } } });
  let chac = false;
  const nutXoa = h('button.nut-phu', { type: 'button', onclick: () => { if (!chac) { chac = true; nutXoa.textContent = 'Chạm lần nữa để xoá hết tiến độ'; setTimeout(() => { chac = false; nutXoa.textContent = 'Học lại từ đầu'; }, 5000); return; } xoaAnh(); xoaTienDo(); location.hash = '#/'; } }, 'Học lại từ đầu');
  return h('section', {}, h('h2', {}, 'Sao lưu'), h('p', {}, coKho() ? 'Đã bật "Bố mẹ xem từ xa" thì kho gia đình giữ thêm một bản. Chưa bật thì mỗi tuần sao lưu một lần, vì xoá app là mất.' : 'Tiến độ chỉ nằm trong máy này. Xoá biểu tượng app là mất, nên mỗi tuần sao lưu một lần.'), bao,
    h('div.hang-nut', {}, h('button.nut-phu', { type: 'button', onclick: saoLuu }, 'Sao lưu'), h('button.nut-phu', { type: 'button', onclick: () => chonFile.click() }, 'Khôi phục'), nutXoa, chonFile));
}

export const mucCaiDat = ({ veLai }) => [coKho() ? theTuXa(veLai) : null, theSaoLuu(veLai),
  h('section.giong', {}, h('h2', {}, 'Giọng giảng bài'), h('p', {}, coGiong() ? `Bài có tiếng tạo sẵn thì phát tiếng đó. Bài chưa có thì dùng giọng "${tenGiong()}" của máy.` : 'Bài có tiếng tạo sẵn thì phát tiếng đó. Bài chưa có thì chỉ chạy chữ, vì máy này chưa có giọng đọc tiếng Việt. Trên iPad: Cài đặt, Trợ năng, Nội dung được đọc, Giọng nói, Tiếng Việt.')), theVeApp()];
