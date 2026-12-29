// CON XEM NHẬN XÉT của bố mẹ: tấm tự mở ở bản đồ khi có nhận xét mới, và danh sách bài đã viết trong tấm của chặng.
import { h, chu, hinh } from '../dom.js';
import { dangXem, kho, luu } from '../kho.js';
import { chuDiem, phanCua, taiChang } from '../hoc-lieu.js';
import { cachDay } from '../dong-bo.js';
import { MET_VIET, baiCua, diemBai, layAnh, nhanXet, soTrang, suaXong, tongDiem, vietLai } from '../bai-viet.js';

// Bài viết thuộc ý nào, đề nào
export async function deCua(b) {
  const [id, k] = b.y.split('/'), y = (await taiChang(id)).y.find((x) => x.id === k), de = y.viet.de[b.de];
  return { y, viet: y.viet, de, phe: de.phe[b.phe], phan: phanCua(y.viet, de) };
}
// Xem ảnh trang vở thật to, chạm lần nữa thì về cỡ vừa màn
export function moAnh(anh, ten = 'Trang vở') {
  const dong = () => nen.remove(), a = h('img', { src: anh, alt: ten, onclick: () => a.classList.toggle('to') });
  const nen = h('div.nen-mo.xem-anh', { onclick: (e) => { if (e.target === nen) dong(); } }, h('div.o-anh', {}, a), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong')));
  document.body.append(nen);
}

const veVo = (b) => { location.hash = `#/hoc/y/${b.y}`; };
export async function moNhanXet(b, laCon) {
  const { viet, de } = await deCua(b), nx = nhanXet(b), diem = nx.lai ? null : diemBai(viet, nx.dat), can = nx.dat.includes(false) || nx.dat.includes(0.5) || nx.chu === 2 || !!(nx.sai || []).length, dang = kho().viet.do;
  const dong = () => nen.remove(), anh = h('div');
  const deSau = (ten) => h('button.nut.vien', { type: 'button', onclick: () => { b.xem = 'sau'; luu(); dong(); } }, ten);
  // Đang dở một bài khác thì viết nốt bài ấy đã, bản đồ sẽ mời viết lại sau
  const chanLai = () => (dang && dang.lai !== b.id ? [h('p.phu', {}, `Em làm nốt bài đang dở đã, rồi ${viet.toan ? 'làm' : 'viết'} lại bài này.`), deSau('Em biết rồi')]
    : [deSau('Để sau'), h('button.nut', { type: 'button', onclick: () => { if (!dang) vietLai(b); dong(); veVo(b); } }, `${viet.toan ? 'Làm' : 'Viết'} ${dang ? 'tiếp' : `lại, +${MET_VIET.sua} m`}`)]);
  const nen = h('div.nen-mo', {}, h('section.tam.tam-nx', { role: 'dialog', 'aria-label': 'Nhận xét của bố mẹ' },
    h('header', {}, h('div', {}, h('p.phu', {}, de.hoi), h('h2', {}, laCon ? (nx.lai ? `Bố mẹ muốn em ${viet.toan ? 'làm' : 'viết'} lại bài này` : 'Bố mẹ đã xem bài của em') : `Nhận xét cho ${kho().ten}`)), laCon && !b.xem ? null : h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
    h('p.loi-nx', {}, nx.loi), diem === null ? null : h('p.diem-nx', {}, viet.toan ? 'Điểm bài làm ' : 'Điểm bài viết ', h('b', {}, `${chuDiem(diem)} / ${chuDiem(tongDiem(viet))}`)), anh,
    h('ul.cac-nx', {}, viet.muc.map((m, i) => nx.dat[i] !== null && h('li' + (nx.dat[i] === true ? '.dat' : ''), {}, hinh(nx.dat[i] === true ? 'tich' : 'but'), h('span', {}, h('b', {}, `${m.ten}: `), nx.dat[i] === true ? 'được rồi' : `${nx.dat[i] ? 'được một nửa, ' : ''}${m.sua_ngan}`)))),
    (nx.sai || []).length ? h('p', {}, h('b', {}, 'Chính tả: '), nx.sai.map(([x, y], i) => [i ? ', ' : '', h('s', {}, x), ' ', h('b', {}, y)]), '. Mai app sẽ hỏi lại các chữ này.') : null,
    laCon && b.xem !== 'xong' ? h('footer', {}, nx.lai ? chanLai() : [can ? deSau('Để sau') : null,
      h('button.nut', { type: 'button', onclick: () => { suaXong(b); dong(); dispatchEvent(new Event('hashchange')); } }, `${can ? 'Em sửa trong vở rồi' : 'Em xem rồi'}, +${MET_VIET.sua} m`)]) : null));
  document.body.append(nen);
  const cac = (await Promise.all(Array.from({ length: soTrang(b) }, (_, i) => layAnh(b, i).catch(() => null)))).filter(Boolean);
  if (cac.length) anh.replaceWith(h('div.cac-nho', {}, cac.map((a) => h('button.anh-nho', { type: 'button', 'aria-label': 'Xem trang vở', onclick: () => moAnh(a) }, h('img', { src: a, alt: '' })))));
}
export async function moNhanXetMoi() {
  const b = kho().viet.bai.find((x) => x.nx && !x.xem);
  if (b && !document.querySelector('.nen-mo')) await moNhanXet(b, true);
}
export function cacBaiDaViet(nd) {
  const ds = nd.y.flatMap((y) => (y.viet ? baiCua(`${nd.id}/${y.id}`) : [])).sort((a, b) => (a.luc < b.luc ? 1 : -1)).slice(0, 4);
  if (!ds.length) return null;
  return h('div.da-viet', {}, h('h3', {}, 'Bài em đã viết'), ds.map((b) => {
    const de = nd.y.find((y) => b.y === `${nd.id}/${y.id}`).viet.de[b.de], nx = nhanXet(b);
    return h('button.dong-bai', { type: 'button', disabled: !nx, onclick: () => { document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); moNhanXet(b, !dangXem()); } }, chu('span', de.hoi), h('span.phu', {}, nx ? (b.xem === 'xong' ? 'Xem nhận xét' : nx.lai ? 'Bố mẹ dặn viết lại' : 'Có nhận xét, chưa sửa') : `Nộp ${cachDay(b.luc)}, chờ bố mẹ xem`));
  }));
}
