// BỐ MẸ CHẤM BÀI VIẾT TAY: ảnh trang vở bên trái; đáp án mẫu, các mục Đạt / Chưa, lời nhận xét soạn sẵn bên phải.
// Mở được ở máy của bố mẹ, hoặc ngay trên máy của con trong trang Phụ huynh.
import { h, hinh } from '../dom.js';
import { dangXem, kho } from '../kho.js';
import { veHinh } from '../hinh-ve.js';
import { cachDay } from '../dong-bo.js';
import { baiCho, guiNhanXet, layAnh, nhanXet, soanLoi } from '../bai-viet.js';
import { deCua, moAnh, moNhanXet } from './nhan-xet.js';

// Mục "Bài viết" ở trang phụ huynh. Chưa có bài nào thì không hiện
export async function theBaiViet(goc, veLai) {
  const ds = await Promise.all(kho().viet.bai.slice(-6).reverse().map(async (b) => ({ b, de: await deCua(b).then((x) => x.de.hoi).catch(() => null) }))), cho = baiCho().length;
  if (!ds.length) return null;
  return h('section.rong.bai-viet', {}, h('h2', {}, cho ? `Bài viết tay: ${cho} bài chờ bố mẹ xem` : 'Bài viết tay của con'), h('ul.ds-qua', {}, ds.filter((x) => x.de).map(({ b, de }) => h('li', {}, h('span', {}, h('b', {}, de), h('span.phu', {}, ` Nộp ${cachDay(b.luc)}`)),
    nhanXet(b) ? h('button.nut-phu', { type: 'button', onclick: () => moNhanXet(b, false) }, 'Đã chấm, xem lại') : h('button.nut', { type: 'button', onclick: () => manCham(goc, b, veLai) }, 'Xem và chấm')))));
}

async function manCham(goc, b, veLai) {
  const { viet, de, phe } = await deCua(b), dat = viet.muc.map(() => null), xa = dangXem();
  let chu = null, tuSua = false;
  const loi = h('textarea', { id: 'loi-nx', rows: '4', oninput: () => { tuSua = true; } }), bao = h('p.bao-loi-dn', { role: 'alert' });
  const nutGui = h('button.nut.lon', { type: 'button', disabled: true, onclick: gui }, xa ? 'Gửi cho con' : 'Lưu nhận xét');
  const doi = () => { const du = dat.every((x) => x !== null) && chu !== null; nutGui.disabled = !du; if (!tuSua && dat.some((x) => x !== null)) loi.value = soanLoi(viet, dat, chu); };
  // Hàng nút chọn một
  const chonMot = (ds, chon) => h('div.chon-mot', {}, ds.map((t, i) => h('button.nut-phu', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); chon(i); doi(); } }, t)));
  const cacChu = h('div.cac-chu'), themChu = () => { const o = (ten) => h('input', { type: 'text', maxlength: '30', 'aria-label': ten, placeholder: ten, autocapitalize: 'none', autocomplete: 'off' }); if (cacChu.children.length < 5) cacChu.append(h('div', {}, o('Con viết'), o('Viết đúng'))); };
  themChu();

  async function gui() {
    nutGui.disabled = true; bao.textContent = '';
    const sai = [...cacChu.children].map((d) => [...d.querySelectorAll('input')].map((x) => x.value.trim())).filter(([x, y]) => x && y);
    try { await guiNhanXet(b, { luc: new Date().toISOString(), dat, chu, sai, loi: loi.value.trim() || soanLoi(viet, dat, chu) }); veLai(); } catch (e) { bao.textContent = `Chưa gửi được. ${e.message}`; nutGui.disabled = false; }
  }
  const khungAnh = h('div.khung-anh');
  async function veAnh() {
    if (!b.anh) return khungAnh.replaceChildren(h('p', {}, 'Bài này không có ảnh. Con viết trong vở, bố mẹ mở vở ra xem nhé.'));
    khungAnh.replaceChildren(h('p.phu', { role: 'status' }, 'Đang mở ảnh trang vở…'));
    let a = null, vi = '';
    try { a = await layAnh(b); } catch (e) { vi = e.message; }
    if (a) khungAnh.replaceChildren(h('button.anh-vo', { type: 'button', 'aria-label': 'Phóng to trang vở', onclick: () => moAnh(a) }, h('img', { src: a, alt: 'Trang vở của con' })), h('p.phu', {}, 'Chạm vào ảnh để xem to.'));
    else khungAnh.replaceChildren(h('p', {}, `Chưa mở được ảnh. ${b.gui || !xa ? vi : 'iPad của con chưa gửi ảnh lên, có thể đang mất mạng.'}`), h('button.nut-phu', { type: 'button', onclick: veAnh }, 'Thử lại'));
  }
  veAnh();
  goc.replaceChildren(h('section.phu-huynh.cham-bai', {},
    h('header', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Quay lại', onclick: veLai }, hinh('lui')), h('h1', {}, `Bài viết của ${kho().ten}`)),
    h('div.hai-cham', {},
      h('div', {}, h('section', {}, h('p.phu', {}, 'Đề bài'), h('h2', {}, de.hoi), h('p', {}, 'Con chọn: ', h('b', {}, phe.ten)), khungAnh)),
      h('div', {},
        h('section', {}, h('h2', {}, 'Đáp án mẫu'), veHinh({ loai: 'vo', dong: phe.mau, nhan: viet.khung.map((x) => x.ten) }), h('p.phu', {}, 'Đây chỉ là một cách viết. Con viết chuyện khác, lời khác vẫn đúng, miễn là đủ các mục dưới đây.')),
        h('section', {}, h('h2', {}, 'Bài của con đã có chưa?'), h('ul.muc-cham', {}, viet.muc.map((m, i) => h('li', {}, h('div', {}, h('b', {}, `${m.ten}: `), m.dat, h('p.phu', {}, `Chưa đạt là: ${m.chua}`)), chonMot(['Đạt', 'Chưa'], (k) => { dat[i] = k === 0; }))))),
        h('section', {}, h('h2', {}, 'Chữ viết'), h('p', {}, 'Bố mẹ đọc cả bài một lượt, phải đoán mấy chữ?'), chonMot(['Không chữ nào', '1 đến 3 chữ', 'Nhiều hơn'], (k) => { chu = k; }),
          h('p.phu', {}, 'Có chữ sai chính tả thì ghi vào đây, hôm sau app hỏi lại con. Không có thì bỏ trống.'), cacChu, h('button.nut-chu', { type: 'button', onclick: themChu }, 'Thêm một chữ')),
        h('section', {}, h('h2', {}, h('label', { for: 'loi-nx' }, 'Lời nhận xét cho con')), h('p.phu', {}, 'App soạn sẵn theo các ô trên. Bố mẹ sửa lại cho giống lời mình nói với con.'), loi, bao, nutGui)))));
}
