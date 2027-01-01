// BÀN PHÍM CHỮ của riêng app, để máy không tự sửa chính tả hộ em.
//   so: thêm hàng phím số;  cach: có phím dấu cách;  phay: có phím dấu phẩy, khi gõ cả câu
//   noi(f): chữ gõ vào đâu. Bài nghe có bốn ô chung một bàn phím, em chạm ô nào thì nối sang ô ấy
import { h, hinh } from './dom.js';

export function banPhim({ so = false, cach = false, phay = false }) {
  let nhan = null;
  const go = (p) => { if (nhan) nhan(p); }, ten = { xoa: 'Xoá', ' ': 'Dấu cách', ',': 'Dấu phẩy', ':': 'Dấu hai chấm' };
  const phim = (p, chu = p, lop = '') => h('button.phim' + lop, { type: 'button', 'aria-label': ten[p] || p, onclick: () => go(p) }, chu);
  const hang = ['qwertyuiop', 'asdfghjkl', "zxcvbnm'"].map((d, i) => h('div', {}, [...d].map((c) => phim(c)), i === 2 ? phim('xoa', hinh('xoa'), '.r') : null));
  const khung = h('div.phim-chu' + (so ? '.co-so' : ''), {}, so ? h('div.hang-so-phim', {}, [...'1234567890'].map((c) => phim(c)), phim(':')) : null, hang,
    cach ? h('div', {}, phay ? phim(',', ',', '.phay') : null, phim(' ', 'dấu cách', '.cach')) : null);
  const nghe = (e) => {
    if (!khung.isConnected) { removeEventListener('keydown', nghe); return; }
    if ((e.target.closest && e.target.closest('input')) || e.ctrlKey || e.metaKey) return;
    if (/^[a-z']$/i.test(e.key) || (so && /^[\d:]$/.test(e.key)) || (phay && e.key === ',')) go(e.key.toLowerCase());
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { if (cach) go(' '); }
    else if (e.key === 'Backspace') go('xoa');
  };
  addEventListener('keydown', nghe);
  return { khung, noi: (f) => { nhan = f; } };
}
