// Bài đọc môn Văn chia đoạn, chia phần ra sao (cách ghi: xem man-hinh/bai-doc.js). Để riêng vì máy soát và bộ thử cũng dùng.
// Số thứ tự của từng mục trong doan; chỗ cách khổ, chú thích cuối trang không có số nên là 0
export const soDoan = (b) => { let so = 0; return b.doan.map((d) => (d && !d.chu ? ++so : 0)); };
// Bài chia mấy phần, mỗi phần gồm những mục nào của doan. Bài không chia thì là một phần
export function cacPhan(b) {
  const so = soDoan(b), dau = (b.phan || [{ tu: 1 }]).map((p, i) => (i ? so.indexOf(p.tu) : 0));
  return dau.map((d, i) => {
    const muc = b.doan.map((_, k) => k).filter((k) => k >= d && (i === dau.length - 1 || k < dau[i + 1]));
    while (b.phan && !b.doan[muc[muc.length - 1]]) muc.pop();      // khổ cuối của phần không cần dòng trống theo sau
    return { ten: b.phan && b.phan[i].ten, muc };
  });
}
