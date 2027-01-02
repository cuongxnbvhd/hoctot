// BÀI KIỂM TRA HỌC KÌ nhìn từ ngoài: thẻ trong tấm chọn núi, tấm mở đầu, bảng điểm từng phần, màn điểm. Màn làm bài ở kiem-tra.js.
import { h, chu, hinh, hinhMau, hopHoi } from '../dom.js';
import { dangXem, kho, ktDo, luu } from '../kho.js';
import { chuDiem, chuaQua, cuaKt, kiemTra, moKt, nuiCuaKt, taiChang, tinhTrang } from '../hoc-lieu.js';
import { moMau } from '../giong-noi.js';
import { baiCuaBo, cong, diemToiDa, loiKt, phanMay, phanVo, soCau } from '../de-kiem-tra.js';
import { nhanXet } from '../bai-viet.js';
import { moNhanXet } from './nhan-xet.js';
import { nutThuLoa } from './bai-nghe.js';
import { manKetQua } from './ket-qua.js';

const V = '#1A2150';
export const dongHo = () => h('span.hinh', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9.5 1.8h5"/></svg>' });
export const tranhKt = () => h('span.tranh-nui', { html: `<svg viewBox="0 0 300 146" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="300" height="146" fill="#FFE39A"/><path d="M0 150V118Q60 88 120 112T240 104T300 96V150Z" fill="#8ED27A"/><path d="M0 150V134Q80 112 160 130T300 122V150Z" fill="#5DBB55"/><g stroke="${V}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M104 18h78l16 16v92h-94z" fill="#fff"/><path d="M182 18v16h16" fill="#DCE8FF"/><path d="M146 48h36M146 70h36M146 92h24" stroke="#8FA3CF"/><path d="M116 47l6 6 11-12M116 69l6 6 11-12" fill="none" stroke="#2DB24A" stroke-width="5"/><path d="M117 86h13v13h-13z" fill="#fff"/><circle cx="212" cy="98" r="27" fill="#FF8A3C"/><circle cx="212" cy="98" r="18" fill="#fff"/><path d="M212 87v12l8 5M205 66h14" fill="none"/></g></svg>` });

/* Điểm và việc đang chờ */
export const chuNgay = (iso) => `${+iso.slice(8, 10)}/${+iso.slice(5, 7)}`;
export const demKt = (k) => { const ds = nuiCuaKt(k).flatMap((m) => m.chang); return [ds.filter((c) => tinhTrang(c.id).sao).length, ds.length]; };
// may: lần máy chấm cao nhất;  tl: điểm tự luận cao nhất bố mẹ đã chấm, chưa chấm thì null;  cho: có bài tự luận đang đợi chấm;  tong: điểm cả bài, bài máy chấm hết thì là điểm máy
export function diemKt(k) {
  const kt = cuaKt(k), bai = kho().viet.bai.filter((b) => b.y === `${k.id}/tl`), cham = bai.filter(nhanXet), tl = cham.length ? Math.max(...cham.map((b) => nhanXet(b).diem)) : null;
  return { may: kt.may || null, tl, cho: bai.some((b) => !nhanXet(b)), bai: cham.find((b) => nhanXet(b).diem === tl) || null, tong: !kt.may || (tl === null && !k.may_cham_het) ? null : cong([kt.may.diem, tl || 0]) };
}
const tongMay = (f) => cong(phanMay(f).map(diemToiDa));
// Bảng điểm từng phần. ct: điểm các phần máy chấm;  tl: [chữ nhỏ, điểm hay "…"] của phần viết vở, nếu bài có
export function bangDiem(f, ct, tl) {
  const dong = (ten, phu, d, tren, doi) => h('li' + (doi ? '.doi' : ''), {}, h('span', {}, h('b', {}, ten), h('span.phu', {}, phu)), h('b', {}, `${d === null ? '…' : chuDiem(d)} / ${chuDiem(tren)}`));
  const vo = phanVo(f);
  return h('ul.bang-diem', {}, phanMay(f).map((p, i) => dong(p.ten, !p.bac ? `đúng ${ct[i].dung} trên ${soCau(p)} câu` : ct[i].y.length === 1 ? `đúng ${ct[i].y[0]} trên ${p.bac.length - 1} ý` : ct[i].y.map((y, j) => `câu ${j + 1} đúng ${y} ý`).join(', '), ct[i].diem, diemToiDa(p))),
    vo ? dong(vo.ten, tl[0], tl[1], diemToiDa(vo), tl[1] === null) : null);
}

/* Thẻ trong tấm chọn núi */
export function tinhTrangKt(k) {
  const d = diemKt(k), [xong, n] = demKt(k), kt = cuaKt(k);
  if (ktDo(k.id)) return ['vao', 'Đang làm dở', 'Vào làm tiếp'];
  if (kt.buoi) return ['vao', 'Còn buổi 2', d.tong === null ? `Còn ${loiKt(k).vo}` : `Đang giữ ${chuDiem(d.tong)} điểm`];
  if (d.tong !== null) return ['xong', 'Đã thi', `${chuDiem(d.tong)} trên 10 điểm`];
  if (d.may) return ['cho', 'Chờ bố mẹ', `Máy chấm ${chuDiem(d.may.diem)} điểm`];
  return moKt(k) ? ['vao', 'Vào thi', xong === n ? `Đã đủ ${n} chặng` : 'Bố mẹ đã mở sớm'] : ['khoa', 'Chưa mở', `${xong}/${n} chặng`];
}
export function theKt(k, chon) {
  const [kieu, nhan, so] = tinhTrangKt(k);
  return h('button.the-nui.kiem-tra' + (kieu === 'khoa' ? '.khoa' : ''), { type: 'button', onclick: chon }, tranhKt(), h('b', {}, k.ten),
    h('span.lop-nui', {}, h('span.phu', {}, `${k.phut} phút, 10 điểm`), h(`span.nhan-nui.${kieu}`, {}, kieu === 'khoa' ? hinh('khoa') : null, nhan)), h('span.so-nui', {}, h('span', {}, so)));
}

/* Tấm mở đầu */
export async function moTamKt(k) {
  const [xong, n] = demKt(k), f = await taiChang(k.id), d = diemKt(k), kt = cuaKt(k);
  if (ktDo(k.id)) { location.hash = `#/hoc/kt/${k.id}`; return; }
  if (!moKt(k) && !kt.buoi) {      // đã làm buổi đầu thì làm nốt được, dù sau đó núi có thêm chặng mới
    const con = nuiCuaKt(k).filter(chuaQua).map((m) => m.ten), xem = dangXem();
    hopHoi('Bài kiểm tra chưa mở', xem ? `Con đã qua ${xong} trên ${n} chặng. Qua đủ thì bài tự mở. Bố mẹ vẫn xem trước được một đề.` : `Em đã qua ${xong} trên ${n} chặng. Qua đủ ${n} chặng thì bài mở ra. ${con.length > 1 ? 'Các núi' : 'Núi'} còn chặng chưa qua: ${con.join('; ')}.`, [['Đóng', null, xem], ...(xem ? [['Xem trước', () => chonCach(k, f)]] : [])]);
    return;
  }
  if (kt.buoi) tamBuoiSau(k, f, d, kt); else if (d.may) tamThiLai(k, f, d, kt); else chonCach(k, f);
}
const di = (k, cach) => { location.hash = `#/hoc/kt/${k.id}/${cach}`; };
function moTam(k, dongTren, than) {
  const dong = () => nen.remove(), nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam.tam-kt', { role: 'dialog', 'aria-label': k.ten },
    h('header', {}, h('span.so-chang', {}, hinhMau('vo')), h('div', {}, h('p.phu', {}, dongTren), h('h2', {}, k.ten)), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))), than(dong)));
  document.body.append(nen);
}
const coNghe = (f) => f.y && f.y.some((y) => y.nhom);
export function chonCach(k, f) {
  if (coNghe(f)) moMau(k.mon.id);      // để nút thử loa có tiếng
  const nui = nuiCuaKt(k), loi = loiKt(k), may = phanMay(f), vo = phanVo(f), so = may.reduce((t, p) => t + soCau(p), 0), [b1, b2] = f.buoi || [], y = (...ds) => h('ul', {}, ds.map((x) => h('li', {}, x)));
  const nut = (dong, cach, lop, ten, nhan, ...ds) => h('button' + lop, { type: 'button', onclick: () => { dong(); di(k, cach); } }, h('span.ten-cach', {}, h('b', {}, ten), nhan ? h('span.nhan-nui', {}, nhan) : null), y(...ds));
  moTam(k, `${k.mon.ten} 9, từ ${nui[0].ten} đến ${nui[nui.length - 1].ten}`, (dong) => [
    h('div.cac-phan-kt' + (f.phan.length < 3 ? '.hai' : f.phan.length > 4 ? '.nam' : ''), {}, f.phan.map((p) => h('div', {}, h('b', {}, p.ten), h('span', {}, `${p.bai ? `${p.bai.length}\u00a0${loi.bai}` : `${soCau(p)}\u00a0câu`},${f.phan.length > 4 ? '\n' : ' '}${chuDiem(diemToiDa(p))}\u00a0điểm`), h('span.phu', {}, p.bai ? 'Làm vào vở' : 'Làm trên máy')))),
    ...(vo ? [h('h3', {}, 'Em muốn làm thế nào?'), h('div.cach-lam', {}, nut(dong, 'hai', '.nen', 'Chia hai buổi', 'Hợp lần đầu', `Buổi này: ${so} câu trên máy, ${b1} phút.`, `Buổi sau, hôm khác cũng được: ${loi.may(vo.bai.length)}, ${b2} phút.`, 'Hết giờ app chỉ nhắc, em vẫn làm nốt được.'),
      nut(dong, 'mach', '', 'Một mạch như thi thật', '', `${loi.cac} liền nhau, ${f.phut} phút.`, `Hết giờ còn thêm ${f.chup} phút để chụp trang vở, rồi app tự nộp bài.`))]
      : [h('ul.ghi-nho', {}, h('li', {}, `${so} câu chọn đáp án, làm liền một mạch trong ${f.phut} phút. Hết giờ thì app tự nộp bài.`), h('li', {}, 'Câu nào khó thì bỏ qua, làm xong câu khác rồi quay lại. Câu bỏ trống thì không có điểm.'))]),
    h('p.phu', {}, `Chuẩn bị sẵn giấy nháp${vo ? `, ${loi.do}. Bấm chọn` : ' và bút. Bấm Vào làm'} là đồng hồ chạy ngay, thoát ra ngoài đồng hồ vẫn chạy.`),
    coNghe(f) ? h('div.thu-truoc', {}, nutThuLoa(), h('p', {}, 'Bài có phần nghe, mỗi bài chỉ nghe hai lần. Em ngồi chỗ yên tĩnh và thử loa trước nhé.')) : null,
    vo ? null : chanVao(k, 'mach', dong)]);
}

const chanVao = (k, cach, dong, them) => h('footer', {}, them, h('button.nut.vien', { type: 'button', onclick: dong }, 'Để sau'), h('button.nut', { type: 'button', onclick: () => { dong(); di(k, cach); } }, 'Vào làm, tính giờ'));
// Bố mẹ chấm tự luận rồi thì lúc nào cũng mở lại được lời dặn và bài giải mẫu
const xemTl = (k, d) => (d.bai ? h('button.nut-chu', { type: 'button', onclick: () => moNhanXet(d.bai, true) }, `Xem lại ${loiKt(k).ngan}`) : null);
// Đã làm buổi đầu, còn phần tự luận
function tamBuoiSau(k, f, d, kt) {
  const loi = loiKt(k), vo = phanVo(f), so = phanMay(f).reduce((t, p) => t + soCau(p), 0), hang = (lop, icon, ten, phu, diem) => h('li' + lop, {}, h('span.o-y' + lop, {}, hinh(icon)), h('span', {}, h('b', {}, ten), h('span.phu', {}, phu)), h('b', {}, diem));
  moTam(k, 'Buổi thứ hai', (dong) => [
    h('ul.hai-buoi', {}, hang('.xong', 'tich', `Buổi 1: ${so} câu trên máy`, `Nộp ngày ${chuNgay(kt.buoi)}`, `${chuDiem(kt.vua.diem)} / ${chuDiem(tongMay(f))}`), hang('', 'but', `Buổi 2: ${loi.may(vo.bai.length)}`, `Viết vào vở, ${f.buoi[1]} phút`, `… / ${chuDiem(diemToiDa(vo))}`)), xemTl(k, d),
    h('p', {}, `Chuẩn bị sẵn ${loi.do}. ${f.bo_de && baiCuaBo(f, 0) ? 'Em viết tiếp về đúng bài đã đọc ở buổi 1, bài ấy vẫn nằm ngay bên cạnh. ' : ''}Hết giờ app chỉ nhắc, em vẫn làm nốt được.`),
    // Làm lại cả bài mà đổi ý thì bỏ được buổi 2, điểm tự luận lần trước vẫn giữ
    chanVao(k, 'vo', dong, d.tong === null ? null : [h('button.nut-chu', { type: 'button', onclick: () => { dong(); delete kho().kt[k.id].buoi; luu(); moTamKt(k); } }, 'Bỏ buổi 2, giữ điểm cũ'), h('span.day')])]);
}
function tamThiLai(k, f, d, kt) {
  // Máy chỉ chấm một, hai điểm (cuối năm môn Văn) thì nút chính là làm lại cả bài
  const loi = loiKt(k), itMay = tongMay(f) < 3, caBai = (dong) => () => { dong(); chonCach(k, f); }, motMay = (dong) => () => { dong(); di(k, 'lai'); };
  const so = phanMay(f).reduce((t, p) => t + soCau(p), 0), cuoi = kt.ds[kt.ds.length - 1];
  moTam(k, `Em đã thi ${kt.lan} lần, lần gần nhất ngày ${chuNgay(cuoi.ngay)}`, (dong) => [
    h('div.diem-kt', {}, h('p.diem-thi', {}, h('b', {}, chuDiem(d.tong === null ? d.may.diem : d.tong)), h('span', {}, `trên ${d.tong === null ? chuDiem(tongMay(f)) : 10} điểm`))),
    bangDiem(f, d.may.ct, d.tl === null ? ['bố mẹ chưa chấm', null] : ['bố mẹ đã chấm', d.tl]), xemTl(k, d),
    h('p', {}, h('b', {}, 'Thi lại thì gặp đề khác. '), `${k.may_cham_het ? 'App giữ lần điểm cao nhất.' : `Điểm cả bài lấy lần máy chấm cao nhất, cộng điểm ${loi.ngan} bố mẹ đã chấm.`} Làm lại thấp hơn cũng không mất điểm cũ.`),
    k.may_cham_het ? h('footer', {}, h('button.nut.vien', { type: 'button', onclick: dong }, 'Để sau'), h('button.nut', { type: 'button', onclick: caBai(dong) }, 'Thi lại')) : h('footer', {}, h('button.nut-chu', { type: 'button', onclick: (itMay ? motMay : caBai)(dong) }, itMay ? `Chỉ thi lại ${so} câu trên máy` : `Làm lại cả ${loi.ngan}`), h('span.day'), h('button.nut', { type: 'button', onclick: (itMay ? caBai : motMay)(dong) }, itMay ? 'Làm lại cả bài' : `Thi lại ${so} câu trên máy`))]);
}

/* Khung ở trang Phụ huynh, mục Bài học: mở sớm trên iPad của con, xem điểm từng phần */
export async function theKtPh(mon, veLai) {
  const cac = kiemTra.filter((k) => k.mon === mon);
  if (!cac.length) return null;
  const xem = dangXem(), dong = async (k) => {
    const f = await taiChang(k.id), [xong, n] = demKt(k), kt = cuaKt(k), d = diemKt(k), con = nuiCuaKt(k).length < k.nui.length;
    const mo = () => hopHoi('Mở sớm bài kiểm tra?', `Con còn ${n - xong} chặng chưa học. ${loiKt(k).som}, điểm có thể thấp hơn sức của con.`, [['Để sau', null, true], ['Mở sớm', () => { kho().kt[k.id] = { ...cuaKt(k), som: true }; luu(); veLai(); }]]);
    const phu = d.may ? `Làm ngày ${chuNgay(kt.ds[kt.ds.length - 1].ngay)}, thi ${kt.lan} lần${d.cho ? `, ${loiKt(k).vo} chờ bố mẹ chấm` : kt.buoi ? `, con còn ${loiKt(k).buoi}` : ''}` : moKt(k) ? `${kt.som && xong < n ? 'Bố mẹ đã mở sớm' : `Con đã qua đủ ${n} chặng`}, chưa làm bài` : `Con đã qua ${xong} trên ${n} chặng. Đủ ${n} chặng thì bài tự mở.`;
    return [h('li', {}, tranhKt(), h('span', {}, h('b', {}, k.ten), h('span.phu', {}, phu), d.may || con ? null : h('span.thanh', {}, h('span', { style: `width:${(xong / n) * 100}%` }))),
      d.may ? h('b.diem-ph', {}, d.tong === null ? `${chuDiem(d.may.diem)} / ${chuDiem(tongMay(f))} điểm` : `${chuDiem(d.tong)} điểm`) : moKt(k) ? null : xem ? h('p.phu', {}, 'Muốn mở sớm thì vào trang Phụ huynh trên iPad của con.') : h('button.nut.diu', { type: 'button', onclick: mo }, 'Mở sớm')),
    d.may ? h('li.ca-hang', {}, bangDiem(f, d.may.ct, d.tl === null ? [kt.buoi && !d.cho ? 'con chưa làm' : 'chưa chấm', null] : ['bố mẹ đã chấm', d.tl])) : null];
  };
  return h('section.rong', {}, h('h2', {}, `Bài kiểm tra ${mon.ten} 9`), h('ul.ds-kt', {}, await Promise.all(cac.map(dong))));
}

/* Màn điểm */
const LOAI = [
  [10, 'Điểm 10 tuyệt đối!', 'Em làm đúng cả những câu khó nhất.'], [8, 'Loại Giỏi!', 'Em chắc tay lắm. Lần sau nhắm điểm 10 nhé.'], [6.5, 'Loại Khá!', 'Ôn thêm những câu sai là lên loại Giỏi.'],
  [5, 'Em đã đạt!', 'Nền đã có rồi, ôn lại những câu sai rồi thi lại nhé.'], [0, 'Lần này chưa đạt.', 'Bài kiểm tra chỉ cho em biết cần ôn phần nào. Ôn xong mình thi lại nhé.'],
];
// Vừa nộp xong:  vua: điểm lần này của phần máy chấm;  vo: vừa nộp tự luận;  truoc: kết quả các lần trước.   Không có gì vừa nộp thì là lúc bố mẹ chấm xong
export function manDiem(goc, k, f, { metDau = kho().met, truoc = {}, vua = null, vo = false, tuDong = false, matTrang = false, xemLai = null } = {}) {
  const { vo: phanViet, ngan } = loiKt(k), het = k.may_cham_het, d = diemKt(k), kt = cuaKt(k), veNha = () => { location.hash = '#/'; }, moi = !!vua || vo, may = vua || d.may, tMay = tongMay(f), con = chuDiem(cong([10, -tMay])), du = !moi && d.tong !== null;
  const nhan = (lop, icon, chu1) => h('span.doi-diem' + lop, {}, icon, chu1), diemBai = du ? d.tong : het ? may.diem : null, loai = diemBai !== null && LOAI.find(([x]) => diemBai >= x);
  const the = het ? (d.tong > may.diem ? nhan('.du', hinh('tich'), `App đang giữ lần cao nhất: ${chuDiem(d.tong)} điểm`) : null) : du ? nhan('.du', hinh('tich'), 'Đã đủ điểm cả bài') : kt.buoi && d.tong === null ? nhan('', dongHo(), `Còn ${con} điểm ở buổi sau`) : d.cho && d.tong === null ? nhan('', dongHo(), `Còn ${con} điểm đợi bố mẹ`) : d.tong !== null ? nhan('.du', hinh('tich'), `Cả bài${kt.buoi || d.cho ? ' đang giữ' : ''}: ${chuDiem(d.tong)} điểm`) : null;
  const tl = du || (!kt.buoi && !d.cho && d.tl !== null) ? ['bố mẹ đã chấm', d.tl] : [kt.buoi ? 'làm ở buổi sau' : 'bố mẹ chưa chấm', null];
  // Bố mẹ vừa chấm bài nào thì đọc lời của bài ấy, dù điểm cả bài vẫn lấy lần tự luận cao nhất
  const bai = du && (kho().viet.bai.filter((b) => b.y === `${k.id}/tl` && nhanXet(b) && !b.xem).pop() || d.bai), nx = du && nhanXet(bai), thap = du && nx.diem < d.tl ? `Lần này ${phanViet} được ${chuDiem(nx.diem)} điểm, app giữ lần cao hơn là ${chuDiem(d.tl)} điểm. ` : '', cao = vua && truoc.may && vua.diem > truoc.may.diem, yeu = vua && !cao && vua.diem < tMay / 2;
  if (du) { bai.xem = 'xong'; luu(); }
  manKetQua(goc, { metDau, vui: diemBai >= 5, dung: null, xemLai: [], gon: true,
    dau: h('div.diem-kt', {}, h('p.phu', {}, k.ten + loiKt(k).mon), h('p.diem-thi', {}, h('b', {}, chuDiem(du ? d.tong : may.diem)), h('span', {}, `trên ${du ? 10 : chuDiem(tMay)} điểm`)), the),
    // Điểm thấp thì không khen giỏi, chỉ động viên
    tieuDe: du ? `Bố mẹ chấm xong rồi. ${loai[1]}` : tuDong ? 'Hết giờ, app nộp bài giúp em rồi' : cao ? 'Cao hơn lần trước rồi!' : het ? loai[1] : yeu ? 'Nộp bài xong rồi!' : 'Nộp bài xong rồi, giỏi lắm!',
    loiNhan: (matTrang ? 'Có trang vở chưa cất được, em đưa vở cho bố mẹ xem trực tiếp nhé. ' : '') + (yeu && !het ? 'Câu nào chưa làm được thì mình ôn lại rồi thi lại nhé. ' : '') + (het ? (tuDong || cao ? loai[1] + ' ' : '') + loai[2] : du ? thap + (nx.loi ? `Bố mẹ dặn: ${nx.loi}` : loai[2]) : kt.buoi ? `Đây mới là điểm phần máy chấm. Hôm nào sẵn vở bút thì em làm nốt ${phanViet} nhé.` : d.cho ? `Đây mới là điểm phần máy chấm. Bố mẹ chấm xong ${phanViet} thì điểm cả bài hiện ở đây.` : `Điểm cả bài lấy lần máy chấm cao nhất, cộng điểm ${ngan} bố mẹ đã chấm.`),
    moi: bangDiem(f, may.ct, tl),
    nut: [xemLai ? h('button.nut.lon', { type: 'button', onclick: xemLai }, 'Xem lại bài') : du ? h('button.nut.lon', { type: 'button', onclick: () => moNhanXet(bai, true) }, 'Xem lại bài') : null, h('button.nut.lon' + (xemLai || du ? '.vien' : ''), { type: 'button', onclick: veNha }, 'Về bản đồ')] });
}
export async function manDiemKt(goc, k) {
  if (diemKt(k).tong === null || k.may_cham_het) { location.hash = '#/'; return null; }
  manDiem(goc, k, await taiChang(k.id));
  return { dung() { document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); } };
}
