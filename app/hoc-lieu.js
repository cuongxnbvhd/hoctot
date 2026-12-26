// Đọc các file trong noi-dung/. Thêm môn, thêm mạch, thêm chặng chỉ cần thêm file, không sửa mã.
import { baiDo, kho } from './kho.js';

const tai = async (d) => { const r = await fetch('noi-dung/' + d); if (!r.ok) throw new Error('Không mở được ' + d); return r.json(); };
export let mach = [];      // mọi mạch của mọi môn
export let nui = [];
const noi = {};            // mã chặng, mã bài thi -> { chang, mach }
const daTai = {};

export async function khoiTao() {
  nui = await tai('moc-nui.json');
  mach = [];
  for (const m of await tai('mon.json')) {
    const ml = await tai(`${m.thu_muc}/muc-luc.json`);
    ml.mach.forEach((x) => { const y = { ...x, mon: m }; mach.push(y); [...y.chang, ...(y.thi ? [y.thi] : [])].forEach((c) => { noi[c.id] = { chang: c, mach: y }; }); });
  }
}
export const timChang = (id) => noi[id];
export const taiChang = (id) => (daTai[id] = daTai[id] || tai(`${noi[id].mach.mon.thu_muc}/${noi[id].chang.file}`).catch((e) => { delete daTai[id]; throw e; }));

export async function timCau(ma) {
  const [id, idCau] = ma.split('/');
  if (!noi[id]) return null;
  const c = await taiChang(id);
  for (const y of c.y) { const cau = y.cau.find((x) => x.id === idCau); if (cau) return { ma, cau, y, chang: c }; }
  return null;
}

export const tinhTrang = (id) => ({ sao: 0, ...(kho().chang[id] || {}) });
export const yXong = (chang, y) => !!kho().y[`${chang.id}/${y.id}`];

// Leo từ thấp lên cao: chặng mở ra khi mọi chặng bên dưới đã có sao. Chặng đã có sao thì luôn mở để học lại
export const chuaQua = (m) => m.chang.find((c) => !tinhTrang(c.id).sao);
export const daMo = (m, c) => { const x = chuaQua(m); return !x || tinhTrang(c.id).sao > 0 || c === x; };

// Bài thi cuối núi: mở khi mọi chặng đã có sao. Kết quả: { cao: điểm cao nhất, ds: [{ ngay, diem }] }
export const THI = { cau: 20, phut: 25 };
export const moThi = (m) => !!m.thi && !chuaQua(m);
export const diemThi = (m) => kho().thi[m.id] || null;
export const chuDiem = (x) => x.toLocaleString('vi-VN');

// Việc nên làm tiếp trong một mạch
export async function viecTiep(m) {
  for (const c of m.chang) {
    const t = tinhTrang(c.id);
    if (t.sao > 0) continue;
    const nd = await taiChang(c.id);
    const y = nd.y.find((k) => !yXong(nd, k));
    const batDau = nd.y.some((k) => yXong(nd, k));
    if (!batDau && !t.kiemTra) return { loai: 'kiem-tra', chang: c, ten: 'Kiểm tra nhanh', phut: 4 };
    if (y) return { loai: 'y', chang: c, y, ten: y.ten, phut: 12 };
    return { loai: 'thu-thach', chang: c, ten: 'Thử thách lên đỉnh chặng', phut: 8 };
  }
  const thi = (ten) => ({ loai: 'thi', mach: m, ten, phut: THI.phut }), t = diemThi(m);
  if (m.thi && baiDo(m.id)) return thi('Làm tiếp bài thi');
  if (m.thi && !t) return thi('Bài thi lên đỉnh núi');
  const c = m.chang.find((x) => tinhTrang(x.id).sao < 3);
  if (c) return { loai: 'thu-thach', chang: c, ten: 'Thử thách lấy đủ 3 sao', phut: 8 };
  return m.thi && t.cao < 10 ? thi('Thi lại lấy điểm 10') : null;
}
