// Trang sách thật cho các bộ thử cần xem bằng mắt: lấy từ thư mục "Sách Ngữ văn 6-9" cạnh thư mục dự án (đổi chỗ thì đặt biến SACH_PDF).
// Không có thư mục ấy thì bỏ qua, chỗ trang sách trong ảnh chụp sẽ ghi "Trang này chưa có trong máy".
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { GOC } from './dk.mjs';
import { tachAnh } from '../../app/doc-pdf.js';

const O = process.env.SACH_PDF || join(GOC, '..', 'Sách Ngữ văn 6-9'), cuon = {};
function anhCua(q) {
  if (!cuon[q]) { const f = readdirSync(O).find((x) => x.normalize('NFC').startsWith(`Ngữ văn ${q[1]} - tập ${q[3] === '1' ? 'một' : 'hai'}`)); cuon[q] = tachAnh(readFileSync(join(O, f))); }
  return cuon[q];
}
// m: một máy của dk.mjs, đã mở app. ds: các ý sắp xem
export async function catTrangSach(m, ds) {
  const ma = new Set(ds.flatMap((y) => (y.bai ? y.bai.doan : []).flatMap((d) => (d && d.anh ? d.anh.map((x) => x[0]) : []))));
  if (!ma.size || !existsSync(O)) return;
  for (const id of ma) await m.js(`await (await import('/app/bai-viet.js')).cat('sach/${id}', 'data:image/jpeg;base64,${Buffer.from(anhCua(id.slice(0, 4))[Number(id.slice(5))]).toString('base64')}')`);
}
