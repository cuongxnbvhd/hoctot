// LOA CÂU MẪU của môn Tiếng Anh: nút loa nhỏ cạnh một câu, một từ, và khung nghe của câu hỏi.
import { h, hinh } from './dom.js';
import { napMau, phatMau } from './giong-noi.js';

// phat: việc làm thay cho phát luôn (bài giảng còn phải dừng lời cô trước)
export function nutLoa(loi, lop = '', phat = phatMau) {
  const e = h('button.nut-loa' + lop, { type: 'button', 'aria-label': 'Nghe đọc mẫu', onclick: (v) => { v.stopPropagation(); phat(loi, { nut: e }); } }, hinh('loa'));
  return e;
}
// Nghe lại bao nhiêu lần cũng được; làm xong mới hiện lời. tuDoc: vào câu là đọc luôn một lượt
export function khungNghe(loi, { tuDoc = false, hien = false } = {}) {
  const nut = h('button.nut-nghe', { type: 'button', onclick: () => phatMau(loi, { nut }) }, hinh('loa'), 'Nghe');
  const khung = h('div.khung-nghe', {}, nut, h('button.nut-phu', { type: 'button', onclick: () => phatMau(loi, { nut, toc: 0.7 }) }, 'Nghe chậm'));
  napMau([loi]);
  const hienLoi = () => { if (/\s/.test(loi) && !khung.querySelector('.loi-nghe')) khung.append(h('p.loi-nghe', {}, loi.split('\n').map((d) => h('span', {}, d)))); };
  if (hien) hienLoi(); else if (tuDoc) setTimeout(() => { if (khung.isConnected) phatMau(loi, { nut, tuDoc: true }); }, 450);
  return { khung, hien: hienLoi };
}
