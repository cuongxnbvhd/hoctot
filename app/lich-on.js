// Lịch ôn: câu sai ngày mai gặp lại; câu đúng giãn dần 3, 7, 16, 35 ngày.
import { kho, luu, ngayISO, homNay } from './kho.js';
const KHOANG = [1, 3, 7, 16, 35];

// Đã gặp câu này mấy lần, tính cả lần làm lại trong lượt. Dữ liệu cũ chưa đếm riêng thì lấy số lần đúng cộng số lần sai.
const soGap = (c) => (c ? c.v ?? c.d + c.s : 0);
export const lanGap = (ma) => soGap(kho().cau[ma]);
export function themLanGap(ma) { const c = kho().cau[ma]; if (c) c.v = soGap(c) + 1; }

export function ghiCau(ma, dungNgay) {
  const nay = ngayISO();
  const c = kho().cau[ma];
  const t = c || { h: 2, den: nay, d: 0, s: 0 };
  if (!dungNgay) t.h = 0;
  else if (c && c.den <= nay) t.h = Math.min(t.h + 1, KHOANG.length - 1);
  if (!c || !dungNgay || c.den <= nay) t.den = ngayISO(KHOANG[t.h]);
  t.v = soGap(t) + 1;
  if (dungNgay) t.d++; else t.s++;
  kho().cau[ma] = t;
  const n = homNay();
  n.cau++; if (dungNgay) n.dung++;
  luu();
}

// Đếm giờ học thật: bỏ qua lúc tắt màn hình hoặc để máy đó quá 90 giây. dangNghe: đang nghe giảng thì không cần chạm vẫn tính
export function demGio(dangNghe = () => false) {
  let cuoi = Date.now();
  const cham = () => { cuoi = Date.now(); };
  addEventListener('pointerdown', cham, true); addEventListener('keydown', cham, true);
  const dongHo = setInterval(() => { if (!document.hidden && (dangNghe() || Date.now() - cuoi < 90000)) { homNay().giay += 5; luu(); } }, 5000);
  return { cham, dung() { clearInterval(dongHo); removeEventListener('pointerdown', cham, true); removeEventListener('keydown', cham, true); } };
}

export const denHan = () => Object.entries(kho().cau).filter(([, c]) => c.den <= ngayISO()).sort((a, b) => a[1].h - b[1].h).map(([ma]) => ma);

// Chuỗi ngày học: được nghỉ 1 ngày xen giữa mà không mất chuỗi
const coHoc = (lech) => { const n = kho().ngay[ngayISO(lech)]; return !!n && n.luot > 0; };
export function chuoiNgay() {
  let dem = 0, nghi = 0;
  for (let i = coHoc(0) ? 0 : -1; nghi < 2 && i > -1000; i--) { if (coHoc(i)) { dem++; nghi = 0; } else nghi++; }
  return dem;
}
export const bayNgay = () => Array.from({ length: 7 }, (_, i) => ({ ngay: ngayISO(i - 6), hoc: coHoc(i - 6), ...(kho().ngay[ngayISO(i - 6)] || { giay: 0, cau: 0, dung: 0 }) }));
