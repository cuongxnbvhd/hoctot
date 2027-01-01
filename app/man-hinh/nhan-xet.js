// CON XEM NHẬN XÉT của bố mẹ: tấm tự mở ở bản đồ khi có nhận xét mới, và danh sách bài đã viết trong tấm của chặng.
import { h, chu, hinh } from '../dom.js';
import { dangXem, kho, luu } from '../kho.js';
import { chuDiem, kiemTra, phanCua, taiChang } from '../hoc-lieu.js';
import { diemVo, gopTuLuan, hoaDau, loiKt } from '../de-kiem-tra.js';
import { veHinh } from '../hinh-ve.js';
import { cachDay } from '../dong-bo.js';
import { MET_VIET, baiCua, diemBai, layAnh, nhanXet, soTrang, suaXong, tongDiem, vietLai } from '../bai-viet.js';

// Bài viết thuộc ý nào, đề nào. Phần tự luận của bài kiểm tra thì có thêm kt: bài kiểm tra ấy
export async function deCua(b) {
  const kt = kiemTra.find((k) => b.y === `${k.id}/tl`);
  if (kt) return { kt, viet: gopTuLuan(await taiChang(kt.id), b.de), de: { hoi: `${hoaDau(loiKt(kt).vo)}, ${kt.ten}` } };
  const [id, k] = b.y.split('/'), y = (await taiChang(id)).y.find((x) => x.id === k), de = y.viet.de[b.de];
  return { y, viet: y.viet, de, phe: de.phe[b.phe], phan: phanCua(y.viet, de) };
}
// Đề dài có cả ghi chú, câu gợi ý ở dưới: trong danh sách thì chỉ kể câu lệnh và lời dịch
export const tenDe = (de) => de.hoi.split('\n').slice(0, 2).join(' ');
// Xem ảnh trang vở thật to, chạm lần nữa thì về cỡ vừa màn
export function moAnh(anh, ten = 'Trang vở') {
  const dong = () => nen.remove(), a = h('img', { src: anh, alt: ten, onclick: () => a.classList.toggle('to') });
  const nen = h('div.nen-mo.xem-anh', { onclick: (e) => { if (e.target === nen) dong(); } }, h('div.o-anh', {}, a), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong')));
  document.body.append(nen);
}

// Bài giải mẫu của một bài tự luận, gập sẵn. Môn Văn thì là bài mẫu đủ điểm, từng đoạn một
export const baiGiai = ({ de: { dich, ...de } }, van, dichCho = dich) => van ? h('details.doan-mau', {}, h('summary', {}, dichCho ? 'Bài mẫu đủ điểm, có bản dịch' : 'Bài mẫu được đủ điểm'), h('div.bai-doc-mau', {}, de.mau.map((d) => chu('p', d)), dichCho ? h('div.ban-dich', {}, h('b', {}, 'Bản dịch'), dichCho.map((d) => chu('p', d))) : null)) : h('details.doan-mau', {}, h('summary', {}, 'Xem bài giải mẫu'), de.hinh ? veHinh(de.hinh) : null, veHinh({ loai: 'vo', dong: de.mau.flatMap((d) => d.split('\n')) }));
// Con xem lại phần tự luận đã chấm: từng bài được mấy điểm, mục nào cần sửa, kèm bài giải mẫu
function moTuLuan(b, { kt, viet }, nx) {
  const dong = () => nen.remove(), anh = h('div'), tung = diemVo(viet, nx.dat), ten = hoaDau(loiKt(kt).ngan);
  const nen = h('div.nen-mo', {}, h('section.tam.tam-nx', { role: 'dialog', 'aria-label': hoaDau(loiKt(kt).vo) },
    h('header', {}, h('div', {}, h('p.phu', {}, kt.ten), h('h2', {}, `${ten}: ${chuDiem(nx.diem)} điểm`)), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
    nx.loi ? h('p.loi-nx', {}, nx.loi) : null, anh,
    viet.bai.map((x, i) => h('div.mot-bai', {}, h('h3', {}, `${x.ten}: ${chuDiem(tung[i])} trên ${chuDiem(x.diem)} điểm`), h('div.de-toan', {}, x.de.doc.split('\n').map((d) => chu('p', d)), x.de.nghia && dangXem() ? h('p.phu', {}, x.de.nghia) : null),
      h('ul.cac-nx', {}, viet.muc.map((m, j) => m.bai === i && mucNx(m, nx.dat[j], true))), baiGiai(x, viet.van, dangXem() && x.de.dich))), chinhTa(nx)));
  document.body.append(nen); hienAnh(b, anh);
}
const chinhTa = (nx) => ((nx.sai || []).length ? h('p', {}, h('b', {}, 'Chính tả: '), nx.sai.map(([x, y], i) => [i ? ', ' : '', h('s', {}, x), ' ', h('b', {}, y)]), '. Mai app sẽ hỏi lại các chữ này.') : null);
// kt: bài kiểm tra ghi thành câu trọn, không thì việc phải sửa nghe như lời khen
const mucNx = (m, d, kt) => h('li' + (d === true ? '.dat' : ''), {}, hinh(d === true ? 'tich' : 'but'), h('span', {}, h('b', {}, `${m.ten}: `), d === true ? 'được rồi' : kt ? `${d ? 'được một nửa' : 'chưa được'}. Em cần ${m.sua_ngan}.` : `${d ? 'được một nửa, ' : ''}${m.sua_ngan}`));
async function hienAnh(b, cho) {
  const cac = (await Promise.all(Array.from({ length: soTrang(b) }, (_, i) => layAnh(b, i).catch(() => null)))).filter(Boolean);
  if (cac.length) cho.replaceWith(h('div.cac-nho', {}, cac.map((a) => h('button.anh-nho', { type: 'button', 'aria-label': 'Xem trang vở', onclick: () => moAnh(a) }, h('img', { src: a, alt: '' })))));
}

const veVo = (b) => { location.hash = `#/hoc/y/${b.y}`; };
export async function moNhanXet(b, laCon) {
  const cua = await deCua(b);
  if (cua.kt) return moTuLuan(b, cua, nhanXet(b));
  const { viet, de } = cua, nx = nhanXet(b), diem = nx.lai ? null : diemBai(viet, nx.dat), can = nx.dat.includes(false) || nx.dat.includes(0.5) || nx.chu === 2 || !!(nx.sai || []).length, dang = kho().viet.do;
  const dong = () => nen.remove(), anh = h('div');
  const deSau = (ten) => h('button.nut.vien', { type: 'button', onclick: () => { b.xem = 'sau'; luu(); dong(); } }, ten);
  // Đang dở một bài khác thì viết nốt bài ấy đã, bản đồ sẽ mời viết lại sau
  const chanLai = () => (dang && dang.lai !== b.id ? [h('p.phu', {}, `Em làm nốt bài đang dở đã, rồi ${viet.toan ? 'làm' : 'viết'} lại bài này.`), deSau('Em biết rồi')]
    : [deSau('Để sau'), h('button.nut', { type: 'button', onclick: () => { if (!dang) vietLai(b); dong(); veVo(b); } }, `${viet.toan ? 'Làm' : 'Viết'} ${dang ? 'tiếp' : `lại, +${MET_VIET.sua} m`}`)]);
  const nen = h('div.nen-mo', {}, h('section.tam.tam-nx', { role: 'dialog', 'aria-label': `${viet.khong_cham ? 'Lời nhắn' : 'Nhận xét'} của bố mẹ` },
    h('header', {}, h('div', {}, h('p.phu', {}, tenDe(de)), h('h2', {}, laCon ? (nx.lai ? `Bố mẹ muốn em ${viet.toan ? 'làm' : 'viết'} lại bài này` : `Bố mẹ đã ${viet.khong_cham ? 'đọc thơ' : 'xem bài'} của em`) : `${viet.khong_cham ? 'Lời nhắn' : 'Nhận xét'} cho ${kho().ten}`)), laCon && !b.xem ? null : h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
    h('p.loi-nx', {}, nx.loi), diem === null ? null : h('p.diem-nx', {}, viet.toan ? 'Điểm bài làm ' : 'Điểm bài viết ', h('b', {}, `${chuDiem(diem)} / ${chuDiem(tongDiem(viet))}`)), anh,
    viet.muc.length ? h('ul.cac-nx', {}, viet.muc.map((m, i) => nx.dat[i] !== null && mucNx(m, nx.dat[i]))) : null,
    chinhTa(nx),
    laCon && b.xem !== 'xong' ? h('footer', {}, nx.lai ? chanLai() : [can ? deSau('Để sau') : null,
      h('button.nut', { type: 'button', onclick: () => { suaXong(b); dong(); dispatchEvent(new Event('hashchange')); } }, `${can ? 'Em sửa trong vở rồi' : 'Em xem rồi'}, +${MET_VIET.sua} m`)]) : null));
  document.body.append(nen); await hienAnh(b, anh);
}
export async function moNhanXetMoi() {
  const b = kho().viet.bai.find((x) => x.nx && !x.xem);
  if (!b || document.querySelector('.nen-mo')) return;
  if (b.y.endsWith('/tl')) location.hash = `#/hoc/kt-diem/${b.y.slice(0, -3)}`; else await moNhanXet(b, true);      // bài kiểm tra thì mở màn đủ điểm
}
export function cacBaiDaViet(nd) {
  const ds = nd.y.flatMap((y) => (y.viet ? baiCua(`${nd.id}/${y.id}`) : [])).sort((a, b) => (a.luc < b.luc ? 1 : -1)).slice(0, 4);
  if (!ds.length) return null;
  return h('div.da-viet', {}, h('h3', {}, 'Bài em đã viết'), ds.map((b) => {
    const v = nd.y.find((y) => b.y === `${nd.id}/${y.id}`).viet, de = v.de[b.de], nx = nhanXet(b), tho = v.khong_cham;
    return h('button.dong-bai', { type: 'button', disabled: !nx, onclick: () => { document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); moNhanXet(b, !dangXem()); } }, chu('span', tenDe(de)), h('span.phu', {}, nx ? (b.xem === 'xong' ? `Xem ${tho ? 'lời nhắn' : 'nhận xét'}` : nx.lai ? 'Bố mẹ dặn viết lại' : tho ? 'Có lời nhắn' : 'Có nhận xét, chưa sửa') : `Nộp ${cachDay(b.luc)}, chờ bố mẹ xem`));
  }));
}
