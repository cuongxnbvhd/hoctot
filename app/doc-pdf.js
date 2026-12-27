// Lấy ảnh các trang trong một file PDF chụp trang: mỗi trang là một ảnh JPEG nằm nguyên trong file, trang bìa là số 0.
// Dùng cho cả app (bố mẹ nạp trang sách) lẫn bộ thử.
export function tachAnh(byte) {
  const s = new TextDecoder('latin1').decode(byte), tim = /<<([^<>]*?\/DCTDecode[^<>]*)>>\s*stream\r?\n/g, ds = [];
  for (let m = tim.exec(s); m; m = tim.exec(s)) {
    const dai = Number((/\/Length (\d+)/.exec(m[1]) || [])[1]);
    if (!dai) continue;
    ds.push(byte.subarray(tim.lastIndex, tim.lastIndex + dai)); tim.lastIndex += dai;
  }
  return ds;
}
