// Đọc các file trong noi-dung/. Thêm môn, thêm mạch, thêm chặng chỉ cần thêm file, không sửa mã.
import { baiDo, kho, ktDo } from './kho.js';
import { cauOn } from './luyen-tu.js';
import { loiKt } from './de-kiem-tra.js';

const tai = async (d) => { const r = await fetch('noi-dung/' + d); if (!r.ok) throw new Error('Không mở được ' + d); return r.json(); };
export let mach = [];      // mọi mạch đang hiện của mọi môn
export let nui = [];
export let kiemTra = [];   // các bài kiểm tra học kì, mỗi bài lấy câu từ nhiều mạch
const noi = {};            // mã chặng, mã bài thi, mã bài kiểm tra -> { chang, mach }
const daTai = {};
let tatCa = [];            // [mạch, mọi chặng của mạch], kể cả chặng cần trang sách riêng mà máy chưa có

export async function khoiTao() {
  nui = await tai('moc-nui.json');
  tatCa = []; kiemTra = [];
  for (const m of await tai('mon.json')) {
    const ml = await tai(`${m.thu_muc}/muc-luc.json`);
    ml.mach.forEach((x) => { const y = { ...x, mon: m }; tatCa.push([y, y.chang]); [...y.chang, ...(y.thi ? [y.thi] : [])].forEach((c) => { noi[c.id] = { chang: c, mach: y }; }); });
    (ml.kiem_tra || []).forEach((k) => { const x = { ...k, mon: m, chang: [] }; kiemTra.push(x); noi[k.id] = { chang: k, mach: x }; });
  }
  locNui();
}
// Chặng dùng trang sách của nhà mình ("sach" trong muc-luc.json) chỉ hiện khi iPad của con đã tải đủ trang, xem trang-sach.js
export const changRieng = () => tatCa.flatMap(([, ds]) => ds.filter((c) => c.sach));
export function locNui() {
  tatCa.forEach(([m, ds]) => { m.chang = ds.filter((c) => !c.sach || kho().sach[c.id]); });
  mach = tatCa.map(([m]) => m).filter((m) => m.chang.length);
}
export const timChang = (id) => noi[id];
export const taiChang = (id) => (daTai[id] = daTai[id] || tai(`${noi[id].mach.mon.thu_muc}/${noi[id].chang.file}`).catch((e) => { delete daTai[id]; throw e; }));

// Chữ em hay viết sai, bố mẹ ghi lại lúc chấm bài: mã "chinh-ta/<chữ sai>|<chữ đúng>", không nằm trong file nào
const CHINH_TA = { chang: { id: 'chinh-ta', ten: 'Chính tả' }, y: { id: 'chinh-ta', ten: 'Chữ em hay viết nhầm', ghi_nho: ['Viết xong, đọc lại một lượt chỉ để soi chính tả.'] } };
function cauChinhTa(ma, [sai, dung]) {
  return { ma, ...CHINH_TA, cau: { id: 'chinh-ta', dang: 'chon', muc: 1, de: 'Cách viết nào đúng?', dung, nhieu: [{ c: sai, vi: `Lần trước em viết "${sai}" trong vở. Viết đúng là "${dung}".` }], giai: [`Viết đúng là **${dung}**. Em viết chữ này ra nháp ba lần cho quen tay.`] } };
}
// Môn của một câu, để lượt học môn nào chỉ ôn xen câu của môn ấy
export const monCua = (ma) => { const id = ma.split('/')[0].replace('tu:', ''); return id === 'chinh-ta' ? 'van' : noi[id] && noi[id].mach.mon.id; };

export async function timCau(ma) {
  const [id, idCau] = ma.split('/');
  if (id === 'chinh-ta') return cauChinhTa(ma, idCau.split('|'));
  if (id.startsWith('tu:')) { const c = id.slice(3), k = kho().cau[ma]; return noi[c] ? cauOn(await taiChang(c), idCau, k ? k.h : 0) || null : null; }      // một từ tiếng Anh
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

// Bài đọc kèm một chặng của núi khác ("sau" trong muc-luc.json): các chặng của núi m đã tới lúc đọc mà em chưa đọc
export const baiDoi = (m) => m.chang.filter((c) => c.sau && tinhTrang(c.sau).sao && !tinhTrang(c.id).sao && daMo(m, c));
// Núi đang leo. Đổi núi thì ghi vào kho; ve: núi sẽ quay về khi đọc xong bài kèm
let nuiChon = null;
export function nuiDang() { if (!mach.includes(nuiChon)) nuiChon = mach.find((m) => m.id === kho().mach) || mach[0]; return nuiChon; }
export function chonNui(m, ve) { const k = kho(); nuiChon = m; k.mach = m.id; k.machMon = { ...k.machMon, [m.mon.id]: m.id }; k.veNui = ve; }

// Bài thi cuối núi: mở khi mọi chặng đã có sao. Kết quả: { cao: điểm cao nhất, ds: [{ ngay, diem }] }
export const THI = { cau: 20, phut: 25 };
export const moThi = (m) => !!m.thi && !chuaQua(m);
export const diemThi = (m) => kho().thi[m.id] || null;
export const chuDiem = (x) => x.toLocaleString('vi-VN');

// Bài kiểm tra học kì: mở khi mọi chặng của các núi trong bài đã có sao, hoặc bố mẹ bấm Mở sớm
// kho().kt[mã]: { som: bố mẹ mở sớm, lan: đã thi mấy lần, ds: [{ ngay, diem }] điểm phần máy chấm mỗi lần, may: lần cao nhất { diem, ct: từng phần }, vua: lần gần nhất, cau: mã các câu của đề gần nhất, buoi: ngày làm buổi đầu, còn đợi buổi tự luận, bo: [các bộ đề đã làm] của môn Văn }
// Phần tự luận là một bài trong viet.bai: { y: "<mã>/tl", de: [số đề của từng bài] }, bố mẹ chấm thì nx có thêm diem
export const cuaKt = (k) => kho().kt[k.id] || {};
export const nuiCuaKt = (k) => k.nui.map((id) => mach.find((m) => m.id === id)).filter(Boolean);
export const moKt = (k) => { const ds = nuiCuaKt(k); return !!cuaKt(k).som || (ds.length === k.nui.length && ds.every((m) => !chuaQua(m))); };
// Mọi câu dùng để ra đề: của các chặng, của bài thi cuối núi và câu soạn riêng
export async function nguonKt(k) {
  if ((await taiChang(k.id)).bo_de) return [];      // môn Văn: câu hỏi nằm sẵn trong bộ đề
  const file = await Promise.all([...nuiCuaKt(k).flatMap((m) => [...m.chang, ...(m.thi ? [m.thi] : [])]), k].map((c) => taiChang(c.id)));
  return file.flatMap((c) => c.y.flatMap((y) => y.cau.map((cau) => ({ ma: `${c.id}/${cau.id}`, cau, y, chang: c }))));
}

// Chặng có phần viết vở thì phải viết mới qua được, nên không mời "Kiểm tra nhanh"
export const coViet = (nd) => nd.y.some((y) => y.viet);
// Các đoạn của một bài viết dài (mỗi đề có thể có bộ đoạn riêng); bài một đoạn thì không có
export const phanCua = (viet, de = viet.de[0]) => de.phan || viet.phan || null;
// Việc nên làm tiếp trong một mạch
export async function viecTiep(m) {
  const cacKt = kiemTra.filter((k) => k.nui.includes(m.id)), viecKt = (kt, ten, viec, phut) => ({ loai: 'kt', kt, ten, viec, phut, chang: chuaQua(m) }), gap = (k) => { const b = ktDo(k.id); return b.het - (b.tuNop ? 1e13 : 0); }, dangKt = kiemTra.filter((k) => { const b = ktDo(k.id); return b && (cacKt.includes(k) || (b.tuNop && k.mon === m.mon)); }).sort((x, y) => gap(x) - gap(y))[0];      // nhiều bài cùng dở thì mời bài sắp tự nộp trước, kể cả bài của núi khác
  if (dangKt) return viecKt(dangKt, 'Làm tiếp bài kiểm tra', 'Đồng hồ vẫn đang chạy', dangKt.phut);
  const { do: dangDo, gac } = kho().viet, dang = [dangDo, ...Object.values(gac || {})].find((d) => d && m.chang.some((c) => c.id === d.y.split('/')[0])), cd = dang && m.chang.find((c) => c.id === dang.y.split('/')[0]);
  if (cd) { const y = (await taiChang(cd.id)).y.find((k) => k.id === dang.y.split('/')[1]); if (y) return { loai: 'y', chang: cd, y, ten: `${y.viet.toan ? 'Làm' : 'Viết'} tiếp bài đang dở`, phut: 8, viec: 'Làm tiếp từ chỗ vừa nghỉ' }; }
  const lai = kho().viet.bai.find((b) => b.nx && b.nx.lai && b.xem !== 'xong' && m.chang.some((c) => c.id === b.y.split('/')[0]));
  if (lai) { const [id, k] = lai.y.split('/'), chang = m.chang.find((c) => c.id === id), y = (await taiChang(id)).y.find((x) => x.id === k); if (y) return { loai: 'y', chang, y, lai, ten: `${y.viet.toan ? 'Làm' : 'Viết'} lại bài bố mẹ dặn`, phut: 10, viec: y.viet.de[lai.de].hoi.replace(/[.?]$/, '') }; }
  const thi = (ten) => ({ loai: 'thi', mach: m, ten, phut: THI.phut }), t = diemThi(m);
  if (m.thi && baiDo(m.id)) return thi('Làm tiếp bài thi');
  const kt2 = cacKt.find((k) => cuaKt(k).buoi), kt1 = cacKt.find((k) => moKt(k) && !cuaKt(k).lan);
  if (kt2) { const { buoi, phan } = await taiChang(kt2.id), so = phan[phan.length - 1].bai.length; return viecKt(kt2, `Làm ${loiKt(kt2).vo}`, `${so} ${loiKt(kt2).bai} viết vào vở`, buoi[1]); }
  for (const c of m.chang) {
    const t = tinhTrang(c.id);
    if (t.sao > 0) continue;
    const nd = await taiChang(c.id);
    const y = nd.y.find((k) => !yXong(nd, k));
    const batDau = nd.y.some((k) => yXong(nd, k));
    if (!batDau && !t.kiemTra && !coViet(nd)) return { loai: 'kiem-tra', chang: c, ten: 'Kiểm tra nhanh', phut: 4 };
    if (y) return { loai: 'y', chang: c, y, ten: y.ten, phut: !y.viet ? 12 : (phanCua(y.viet) || []).length > 1 ? 40 : 20, viec: y.viet ? 'Nghe giảng, viết vở' : 'Nghe giảng, làm bài' };
    return { loai: 'thu-thach', chang: c, ten: 'Thử thách lên đỉnh chặng', phut: 8 };
  }
  if (m.thi && !t) return thi('Bài thi lên đỉnh núi');
  if (kt1) return viecKt(kt1, kt1.ten, loiKt(kt1).moi, kt1.phut);      // xong cả chặng lẫn bài thi của núi đang leo mới mời
  const c = m.chang.find((x) => tinhTrang(x.id).sao < 3);
  if (c) return { loai: 'thu-thach', chang: c, ten: 'Thử thách lấy đủ 3 sao', phut: 8 };
  return m.thi && t.cao < 10 ? thi('Thi lại lấy điểm 10') : null;
}
