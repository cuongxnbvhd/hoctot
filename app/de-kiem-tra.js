// BÀI KIỂM TRA HỌC KÌ, phần tính toán: ra đề từ nhiều núi, cộng điểm, tính giờ. Không đụng màn hình, không đụng kho, nên thử được bằng Node.
// Khung đề nằm trong noi-dung/toan/kiem-tra/<mã>.json, thêm bài kiểm tra mới chỉ thêm file và một dòng "kiem_tra" trong muc-luc.json:
//   phut: số phút cả bài;  buoi: [phần máy chấm, phần tự luận] khi chia hai buổi;  chup: số phút thêm để chụp trang vở
//   phan: [{ ten, dang, diem, lay }]   diem: điểm một câu.  Câu đúng sai bốn ý thì thay "diem" bằng "bac": điểm khi đúng 0, 1, 2, 3, 4 ý
//         [{ ten, bai }]               phần tự luận: mỗi bài { ten, diem, muc, de }, xem gopTuLuan
//   lay:  [{ tu, cau }]                tu: mã chặng "he4", một ý "he4/b" hay đúng một câu "he4/b4".  cau: [dễ, vừa, khó], hoặc một số: mức nào cũng được
//   bo:   mã những câu học thì hay mà không hợp đề thi;  y: câu soạn riêng cho bài này
import { taoCau, tron } from './tao-cau.js';

export const phanMay = (kt) => kt.phan.filter((p) => p.dang);
export const phanVo = (kt) => kt.phan.find((p) => p.bai);

/* Ra đề */
const khop = (t, x) => { const [id, k] = t.split('/'); return x.chang.id === id && (!k || x.y.id === k || x.cau.id === k); };
// Những câu mà một hàng của khung được lấy
export const nguonHang = (kt, p, r, nguon) => nguon.filter((x) => x.cau.dang === p.dang && !x.cau.doc && !(kt.bo || []).includes(x.ma) && r.tu.some((t) => khop(t, x)));

// nguon: mọi câu [{ ma, cau, y, chang }] của các núi và câu soạn riêng.  gap(ma): em gặp câu ấy mấy lần rồi.  truoc: mã các câu của đề lần trước
// Trong một hàng thì nhường lần lượt: câu không có ở đề trước, chặng rồi ý chưa có câu nào trong đề, câu em ít gặp. Còn lại thì bốc thăm
export function raDe(kt, nguon, gap = () => 0, truoc = []) {
  const dem = new Map(), co = new Set(), de = [], so = (k) => dem.get(k) || 0;
  phanMay(kt).forEach((p) => {
    const ds = [];
    for (const r of p.lay) for (const [i, n] of [].concat(r.cau).entries()) for (let k = 0; k < n; k++) {
      const hang = (x) => [Number(truoc.includes(x.ma)), so(x.chang.id), so(x.y), gap(x.ma)];
      const x = tron(nguonHang(kt, p, r, nguon).filter((c) => !co.has(c.ma) && (!Array.isArray(r.cau) || c.cau.muc === i + 1)))
        .map((c) => [hang(c), c]).sort(([a], [b]) => { const j = a.findIndex((v, t) => v !== b[t]); return j < 0 ? 0 : a[j] - b[j]; })[0];
      if (!x) throw new Error(`${kt.id}: phần "${p.ten}" thiếu câu ở ${r.tu.join(', ')}`);
      const c = x[1]; co.add(c.ma); ds.push(c); dem.set(c.y, so(c.y) + 1);
      if (c.chang.id !== kt.id) dem.set(c.chang.id, so(c.chang.id) + 1);      // câu soạn riêng không thuộc chặng nào
    }
    ds.sort((a, b) => a.cau.muc - b.cau.muc).forEach((x) => de.push({ ...x, phan: kt.phan.indexOf(p), cau: taoCau(x.cau, gap(x.ma), x.ma) }));
  });
  return de;
}
// Mỗi bài tự luận lấy một đề; đề nào em làm ít lần nhất thì lấy trước, bằng nhau thì lấy đề làm lâu nhất rồi, để không gặp lại ngay đề vừa làm. daLam: các lần trước, mỗi lần [số đề của bài 1, bài 2, ...]
export const chonTuLuan = (kt, daLam = []) => phanVo(kt).bai.map((b, i) => { const da = daLam.map((x) => x && x[i]), lan = (d) => da.filter((x) => x === d).length; return tron([...b.de.keys()]).sort((x, y) => lan(x) - lan(y) || da.lastIndexOf(x) - da.lastIndexOf(y))[0]; });

// Phần tự luận của một lần thi, xếp lại như một bài viết vở để dùng chung phần chấm: mục của các bài nối nhau, mỗi mục nhớ mình thuộc bài nào
//   Bài: { ten, diem, muc: [như "muc" của viết vở], de: [{ hoi, doc, hinh, mau }] }, mau có một bước cho mỗi mục nên chấm mục nào thì nhìn đúng bước ấy
export function gopTuLuan(kt, chon) {
  const { bai } = phanVo(kt);
  return { toan: true, muc: bai.flatMap((b, i) => b.muc.map((m, j) => ({ ...m, bai: i, buoc: j }))), bai: bai.map((b, i) => ({ ten: b.ten, diem: b.diem, muc: b.muc, de: b.de[chon[i]] })) };
}

/* Điểm. Cộng theo phần trăm điểm cho khỏi lệch kiểu 0,1 + 0,2 */
export const cong = (ds) => ds.reduce((t, x) => t + Math.round(x * 100), 0) / 100;
export const soCau = (p) => p.lay.reduce((t, r) => t + [].concat(r.cau).reduce((a, b) => a + b, 0), 0);
export const diemToiDa = (p) => (p.bai ? cong(p.bai.map((b) => b.diem)) : cong(Array(soCau(p)).fill(p.bac ? p.bac[p.bac.length - 1] : p.diem)));
export const soYDung = (cau, nho) => cau.cac_y.filter((y, i) => nho && nho[i] === y.dung).length;
// Điểm một câu. dung: cả câu đúng; câu đúng sai bốn ý thì đếm từng ý, ý bỏ trống không được tính
export const diemCau = (p, cau, nho, dung) => (p.bac ? p.bac[soYDung(cau, nho)] : dung ? p.diem : 0);
// hang: [{ phan, diem, dung }] đã chấm từng câu. Trả về điểm từng phần máy chấm và tổng
export function diemMay(kt, hang) {
  const phan = phanMay(kt).map((p) => { const cua = hang.filter((x) => kt.phan[x.phan] === p); return { ten: p.ten, so: soCau(p), dung: cua.filter((x) => x.dung).length, diem: cong(cua.map((x) => x.diem)), tren: diemToiDa(p) }; });
  return { phan, diem: cong(phan.map((p) => p.diem)), tren: cong(phan.map((p) => p.tren)) };
}
// Điểm phần tự luận theo từng bài. dat: [true | 0.5 | false] theo từng mục đã gộp
export const diemVo = (gop, dat) => gop.bai.map((b, i) => cong(gop.muc.map((m, k) => (m.bai === i ? m.diem * Number(dat[k] || 0) : 0))));

/* Giờ. Chỉ lưu giờ kết thúc, nên iPad tắt màn hay tắt app thì đồng hồ vẫn trôi đúng */
const PHUT = 60000;
export const SAP_HET = 5 * PHUT;
export const hetLuc = (phut, nay = Date.now()) => nay + phut * PHUT;
// b: { het, phut, tuNop }.  "lam" còn giờ;  "qua" quá giờ mà chỉ nhắc;  "chup" hết giờ, đang trong mấy phút chụp trang vở;  "het" phải nộp
// Đồng hồ máy bị vặn lùi thì thời gian còn lại cũng không quá số phút của bài
export const conLai = (b, nay = Date.now()) => Math.min(b.het - nay, b.phut * PHUT);
export function trangThai(b, chup = 0, nay = Date.now()) {
  const con = conLai(b, nay);
  return con > 0 ? 'lam' : !b.tuNop ? 'qua' : con > -chup * PHUT ? 'chup' : 'het';
}
// Chữ trên đồng hồ: còn nhiều thì chỉ ghi phút, năm phút cuối mới đếm giây
export function chuGio(ms) {
  if (ms <= 0) return 'Hết giờ';
  if (ms > SAP_HET) return `${Math.ceil(ms / PHUT)} phút`;
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
