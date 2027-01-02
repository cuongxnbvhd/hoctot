// BÀI KIỂM TRA HỌC KÌ: phần máy chấm (chọn đáp án, đúng sai, trả lời ngắn) và phần tự luận viết vào vở, có đồng hồ.
// Môn Văn: câu nào cũng về một bài đọc, bài nằm bên trái cả lúc trả lời lẫn lúc viết vở; buổi sau viết tiếp về đúng bài ấy.
// Môn Tiếng Anh: câu nào có bài đọc riêng thì bài ấy nằm bên trái; một bài nghe và bốn câu của nó nằm chung một màn (bai-nghe.js), nghe nhiều nhất hai lần.
//   Cách làm:  mach: cả bài một mạch, hết giờ tự nộp, thêm mấy phút chụp trang vở.   hai: buổi đầu phần máy chấm.   vo: buổi sau phần tự luận.   lai: thi lại phần máy chấm
//   Bài không có phần viết vở thì chỉ có một cách: làm một mạch, hết giờ tự nộp
// Đang làm tới đâu lưu tới đó, tắt app thì đồng hồ vẫn chạy. Phần tính toán ở de-kiem-tra.js, tấm mở đầu và bảng điểm ở tam-kt.js.
import { h, chu, hinh, hinhMau, hopHoi } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { boKtDo, dangXem, gomLuu, homNay, kho, ktDo, luuKtDo, ngayISO } from '../kho.js';
import { chuDiem, chuaQua, cuaKt, kiemTra, moKt, nguonKt, nuiCuaKt, taiChang, timCau, tinhTrang } from '../hoc-lieu.js';
import { SAP_HET, chonTuLuan, chuGio, conLai, diemCau, diemMay, diemToiDa, gopTuLuan, hetLuc, hoaDau, loiKt, phanMay, phanVo, raDe, soYDung, trangThai, baiCuaBo } from '../de-kiem-tra.js';
import { HET_CHO, anhTrongMay, catTrang, luotCat, maTrongMay, nop as nopVo, xoaAnh } from '../bai-viet.js';
import { demGio, ghiCau, lanGap } from '../lich-on.js';
import { MET, danTron, deBai, lopCau, napTieng } from './luot-hoc.js';
import { saiO } from './bai-thi.js';
import { kemBai, quenCho, veBai } from './bai-doc.js';
import { NGHE_TOI_DA, khoangNhom, manNghe, vaBaiNghe } from './bai-nghe.js';
import { dungMau, duMau } from '../giong-noi.js';
import { moAnh } from './nhan-xet.js';
import { dongHo, manDiem } from './tam-kt.js';
import DANG from '../dang-cau/index.js';

const cacBai = (ten) => (ten.length > 3 ? `là bài mấy, từ ${ten[0]} đến ${ten[ten.length - 1]}` : ten.join(', '));      // nhiều bài thì chỉ kể bài đầu, bài cuối
const PHUT = 60000, CHU_SO = { 2: 'hai', 3: 'ba', 4: 'bốn', 6: 'sáu', 8: 'tám' };
const CACH = { hai: (f) => ({ may: true, phut: f.buoi[0] }), vo: (f) => ({ vo: true, phut: f.buoi[1] }), mach: (f) => ({ may: true, vo: !!phanVo(f), phut: f.phut, tuNop: true }), lai: (f) => ({ may: true, phut: f.buoi[0] }) };

// Bài đã quá giờ mà app đang tắt: mở app ra là phải nộp ngay.
// Còn trong mấy phút chụp trang vở thì cũng vào thẳng màn chụp, vì iPad hay tắt app lúc mở máy ảnh
export const quaGio = (oBanDo) => kiemTra.find((k) => { const b = ktDo(k.id), t = b && trangThai(b, b.vo ? b.them : 0); return t === 'het' || (oBanDo && t === 'chup'); });

async function raMoi(k, f, cach) {
  // Đề theo bộ: buổi sau viết về đúng bộ đề của buổi đầu, còn lại thì lấy bộ em ít làm nhất
  const c = CACH[cach](f), boCu = ((f.bo_de && cuaKt(k).bo) || []).filter((x) => f.bo_de[x]), bo = !f.bo_de ? undefined : cach === 'vo' && boCu.length ? boCu[boCu.length - 1] : chonTuLuan(f, boCu.map((x) => [x]))[0], gap = f.bo_de ? () => boCu.filter((x) => x === bo).length : lanGap;
  const may = c.may ? raDe(f, await nguonKt(k), gap, cuaKt(k).cau, bo) : [], nghe = [...new Set(may.map((x) => x.cau.nghe).filter(Boolean))];
  await napTieng(may);
  if (!(await duMau(nghe))) throw new Error('Máy chưa tải xong tiếng của bài nghe. Em để máy có mạng vài phút rồi vào lại nhé, đồng hồ chưa chạy đâu.');
  const daLam = kho().viet.bai.filter((b) => b.y === `${k.id}/tl`).map((b) => b.de);
  return { ...c, cach, so: Date.now(), them: f.chup, het: hetLuc(c.phut), o: c.may ? 'cau' : 'vo', vt: 0, hang: may, tl: !c.vo ? null : f.bo_de ? [bo] : chonTuLuan(f, daLam), bo, anh: [], nghe: {} };
}
// Câu nào nay không còn trong kho bài thì vẫn giữ nguyên đề đã ra, chỉ mất tên bài
async function lamTiep(k) {
  if (luotCat.nay) await luotCat.nay;
  const b = ktDo(k.id);
  return b && { ...b, hang: await Promise.all(b.hang.map(async (x) => ({ y: { id: '', ten: '', ghi_nho: [''] }, chang: { id: '', ten: '' }, ...((await timCau(x.ma).catch(() => null)) || {}), ...x }))) };
}

// con: lượt mở này còn là lượt mới nhất không. Đợi nạp bài xong mà em đã sang chỗ khác thì không dựng màn nữa, kẻo hai màn cùng sống
export async function manKt(goc, id, cach, con = () => true) {
  const k = kiemTra.find((x) => x.id === id);
  if (!k) throw new Error('Không có bài kiểm tra này.');
  if (!moKt(k) && !ktDo(id) && !cuaKt(k).buoi && !dangXem()) throw new Error('Bài kiểm tra này chưa mở.');
  const veNha = () => { location.hash = '#/'; }, f = await taiChang(id);
  if (luotCat.nay && con()) goc.replaceChildren(h('div.bao-loi', {}, h('p', { role: 'status' }, 'Đang cất nốt ảnh trang vở…')));
  let cu = await lamTiep(k);
  if (!con()) return null;
  if (cu && f.bo_de && !f.bo_de[cu.bo]) { boKtDo(id); cu = null; }      // bộ đề không còn thì bỏ bài dở, đừng để em kẹt ở màn báo lỗi
  if (!cu && !CACH[cach]) { veNha(); return null; }
  const b = cu || await raMoi(k, f, phanVo(f) ? cach : 'mach'), anh = await Promise.all(b.anh.map(async (a) => ({ k: a, s: (await anhTrongMay(a)) || '' })));      // trang nào chưa mở được thì vẫn giữ mã, đừng bỏ khỏi bài
  if (!con()) return null;
  history.replaceState(null, '', `#/hoc/kt/${id}`);      // tải lại trang thì làm tiếp, không ra đề mới
  const { hang } = b, TRANG = f.trang || 6, loiMon = loiKt(k), bai = f.bo_de ? baiCuaBo(f, b.bo) : null, vo = b.vo ? gopTuLuan(f, b.tl) : null, tuoi = () => (b.vo ? b.them : 0);
  const baiNghe = b.nghe || (b.nghe = {});      // đã nghe mỗi bài mấy lần: cất cùng bài dở, tắt app mở lại cũng không được thêm lượt
  await napTieng(hang);
  if (!con()) return null;
  if (cu) vaBaiNghe(hang).forEach((khoa) => { delete baiNghe[khoa]; });
  let nhomMo = null;      // bài nghe đang mở: { a, b, ...manNghe }
  let hetCho = false, diem = null, dangNop = false, chuDh = '', nhac = null, luc = Date.now(), moMay = 0, daBao = '', baoHet = false, choAnh = null, ket = false, roi = false, anhHong = false;      // ket: máy hết chỗ, nộp chưa được;  roi: đã rời màn;  anhHong: có trang chưa cất được
  const gio = demGio(() => (!!nhomMo && nhomMo.dangDoc()) || b.o === 'vo' && Date.now() - luc < (f.bo_de ? f.buoi[1] : 20) * PHUT);      // cúi xuống viết vở thì màn hình không có ai chạm, vẫn là đang học
  const giu = () => { if (diem === null) hetCho = !luuKtDo(id, { ...b, anh: anh.map((a) => a.k), hang: hang.map(({ ma, cau, nho, du, phan }) => ({ ma, cau, nho, du, phan })) }); };

  const giua = h('div.giua'), chan = h('footer.chan-bai'), dai = h('div.dai-cau', { role: 'group', 'aria-label': 'Các câu trong phần này' }), dh = h('span.dong-ho', { role: 'timer' }), gocKt = h('div.goc-kt', {}, h('button.nut-phu', { type: 'button', onclick: hoiNop }, 'Nộp bài'));
  const cacPhan = f.phan.map((p, i) => ({ p, i, cua: hang.filter((x) => x.phan === i) })).filter(({ p, cua }) => (p.bai ? vo : cua.length));
  cacPhan.forEach((x) => { x.so = h('small'); x.nut = h('button', { type: 'button', onclick: () => (x.p.bai ? roiNghe(veVo) : mo(hang.indexOf(x.cua.find((y) => !y.du) || x.cua[0]))) }, x.p.ten, x.so); });
  const nav = h('nav.phan-kt', { 'aria-label': 'Các phần của bài' }, cacPhan.map((x) => x.nut));
  const nutThoat = () => h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: hoiThoat }, hinh('dong'));
  const dau = h('header.dau-bai.dau-kt', {}, nutThoat(), nav, dh, gocKt, dai), man = h('section.lam-bai');

  function veDau() {
    const nay = b.o === 'cau' ? hang[b.vt].phan : -1;
    cacPhan.forEach((x) => {
      const dang = x.p.bai ? b.o !== 'cau' : x.i === nay, du = x.cua.filter((y) => y.du).length;
      x.nut.className = !x.p.bai && du === x.cua.length ? 'xong' : ''; x.so.textContent = x.p.bai ? (x.p.bai.length < 2 ? `${chuDiem(diemToiDa(x.p))} điểm` : `${x.p.bai.length} ${loiMon.bai}${bai ? `, ${chuDiem(diemToiDa(x.p))} điểm` : ''}`) : `${du}/${x.cua.length} câu`;
      if (dang) x.nut.setAttribute('aria-current', 'step'); else x.nut.removeAttribute('aria-current');
      if (diem !== null && x.p.bai) x.nut.remove();
    });
    const cua = b.o === 'cau' ? hang.filter((x) => x.phan === nay) : [], dangMo = (j) => j === b.vt || (!!nhomMo && j >= nhomMo.a && j <= nhomMo.b);      // bốn câu của một bài nghe đang mở cùng lúc
    dai.hidden = !cua.length;
    dai.replaceChildren(...cua.map((x, i) => { const j = hang.indexOf(x), tt = diem !== null ? (x.dung ? 'đúng' : 'sai') : x.du ? 'đã làm' : 'chưa làm'; return h('button' + (diem !== null ? (x.dung ? '.dung' : '.sai') : x.du ? '.xong' : ''), { type: 'button', 'aria-label': `Câu ${i + 1}, ${tt}`, 'aria-current': dangMo(j) ? 'true' : null, onclick: () => mo(j) }, String(i + 1)); }));
  }
  const veChan = (truoc, tiep, tren = '') => { nhac = h('p.nhac-gio', { role: 'status', hidden: true }); chan.replaceChildren(tren, h('div.hang-chan', {}, truoc, nhac, tiep)); daBao = ''; };
  const nut = (ten, lam) => h('button.nut.lon', { type: 'button', onclick: lam }, ten), phu = (ten, lam) => h('button.nut-phu', { type: 'button', onclick: lam }, ten);

  // Rời bài nghe lúc đang đọc dở thì hỏi lại, vì lần nghe ấy vẫn tính
  function roiNghe(di) {
    if (diem !== null || !nhomMo || !nhomMo.dangDoc()) { dungMau(); nhomMo = null; return di(); }
    hopHoi('Bài nghe đang đọc dở', 'Sang câu khác thì bài nghe dừng lại, lần nghe này vẫn tính.', [['Sang câu khác', () => { dungMau(); nhomMo = null; di(); }, true], ['Nghe tiếp']]);
  }
  function mo(i) {
    const n = khoangNhom(hang, i);
    if (nhomMo && n && n[0] === nhomMo.a && b.o === 'cau') { b.vt = i; nhomMo.nhin(i - n[0]); veDau(); return giu(); }      // vẫn bài nghe ấy thì đừng dựng lại, kẻo ngắt tiếng
    roiNghe(() => (n ? moNghe(...n, i) : moCau(i)));
  }
  // Một bài nghe, các câu từ a tới c cùng một màn
  function moNghe(a, c, i) {
    b.o = 'cau'; b.vt = i;
    const ds = hang.slice(a, c + 1), dau1 = ds[0], xem = diem !== null, khoa = `${dau1.y.id}/${dau1.cau.nhom}`, cua = hang.filter((y) => y.phan === dau1.phan), so = (j) => cacNghe.findIndex(([x]) => x === j) + 1, cacNghe = [];
    hang.forEach((_, j) => { const n = khoangNhom(hang, j); if (n && n[0] === j) cacNghe.push(n); });
    nhomMo = { a, b: c, ...manNghe(ds, { ten: `Bài ${so(a)}`, so: (x) => cua.indexOf(x) + 1, xem, toiDa: NGHE_TOI_DA, daNghe: baiNghe[khoa] || 0, dem: (n) => { baiNghe[khoa] = n; giu(); }, doi: (x) => { b.vt = hang.indexOf(x); veDau(); giu(); } }) };
    giua.replaceChildren(nhomMo.cot);
    const dung = ds.filter((x) => x.dung).length, cuoi = c === hang.length - 1, sau = hang[c + 1];
    chan.className = 'chan-bai' + (!xem ? '' : dung === ds.length ? ' dung' : ' chua');
    veChan(a ? phu(khoangNhom(hang, a - 1) ? `Về bài nghe ${so(khoangNhom(hang, a - 1)[0])}` : 'Câu trước', () => mo(a - 1)) : '',
      nut(!cuoi ? (khoangNhom(hang, c + 1) ? `Sang bài nghe ${so(c + 1)}` : sau.phan !== dau1.phan ? `Sang phần ${f.phan[sau.phan].ten}` : 'Câu tiếp') : xem ? 'Về bản đồ' : vo ? `Sang ${loiMon.ngan}` : 'Nộp bài', () => (!cuoi ? mo(c + 1) : xem ? veNha() : vo ? roiNghe(veVo) : hoiNop())),
      xem ? h('div.phan-hoi.' + (dung === ds.length ? 'dung' : 'chua'), {}, h('strong', {}, `Đúng ${dung} trên ${ds.length} câu`), dung < ds.length ? h('p', {}, 'Em nghe lại bài, vừa nghe vừa nhìn lời ở trên.') : null) : '');
    dungMan(null, null, nhomMo.phim); nhomMo.nhin(i - a);
    veDau(); giu(); tich();
  }
  function moCau(i) {
    b.o = 'cau'; b.vt = i;
    const x = hang[i], { cau } = x, baiRieng = bai || (cau.doc ? x.y.bai : null), xem = diem !== null, p = f.phan[x.phan], cua = hang.filter((y) => y.phan === x.phan), cuoi = i === hang.length - 1, than = h('div.than-cau');
    const o = DANG[cau.dang].ve(than, xem ? cau : { ...cau, thi: true }, () => { x.nho = o.lay(); x.du = o.san(); veDau(); giu(); }, x.nho);
    x.nho = o.lay();        // nhớ luôn chỗ của từng ô, quay lại thì ô nào vẫn ở chỗ ấy
    if (xem) o.hien(x.dung);
    const de = deBai(saoLa(!xem ? 'nghi' : x.dung ? 'mung' : 'dong-vien'), `${bai ? p.ten : `Phần ${p.ten.toLowerCase().replace(',', '')}`}, câu ${cua.indexOf(x) + 1} trên ${cua.length}${bai ? `, ${chuDiem(p.diem)} điểm` : ''}`, cau);
    // Lời dặn nằm trong bóng nói của thầy, để dưới bàn phím số thì câu có hình bị khuất
    if (!xem) de.querySelector('.bong-noi').append(danTron(cau), cau.toi_gian ? h('p.dan-do', {}, 'Nhớ viết phân số ở dạng tối giản.') : '');
    giua.replaceChildren(h('div.cot-cau' + lopCau(cau), {}, de, than,
      xem && cau.giai ? h('div.o-loi-giai', {}, h('h2', {}, 'Lời giải'), h('ol.loi-giai', {}, cau.giai.map((g) => chu('li', g)))) : null));
    chan.className = 'chan-bai' + (!xem ? '' : x.dung ? ' dung' : ' chua');
    veChan(i ? phu('Câu trước', () => mo(i - 1)) : '', nut(!cuoi ? 'Câu tiếp' : xem ? 'Về bản đồ' : vo ? `Sang ${loiMon.ngan}` : 'Nộp bài', () => (!cuoi ? mo(i + 1) : xem ? veNha() : vo ? veVo() : hoiNop())),
      xem ? h('div.phan-hoi.' + (x.dung ? 'dung' : 'chua'), {}, h('strong', {}, x.dung ? 'Đúng rồi' : x.du ? 'Câu này em làm chưa đúng' : x.diem ? 'Câu này em làm chưa hết' : 'Câu này em chưa làm'), x.vi ? chu('p', x.vi) : null) : '');
    dungMan(xem ? cau.doc : null, baiRieng);
    // Câu dài thì cho hai ô một hàng, đỡ phải cuộn
    if (giua.scrollHeight > giua.clientHeight + 1) than.querySelectorAll('.dai').forEach((e) => e.classList.remove('dai'));
    // Câu xếp đoạn, câu chọn câu kết: cả đoạn văn nằm trong đề, thu chữ lại cho em thấy đủ bốn ô
    if (k.mon.id === 'anh' && giua.scrollHeight > giua.clientHeight + 40) de.classList.add('gon');
    veDau(); giu(); tich();
  }

  // Câu có bài đọc thì bài nằm bên trái. sang: đã chấm xong thì những đoạn có câu trả lời sáng lên;  phim: bàn phím chung của bài nghe, nằm riêng dưới các câu
  function dungMan(sang, canh = bai, phim = '') {
    const to = canh && veBai(canh, sang || []);
    man.className = 'lam-bai lam-kt' + (canh ? ' co-bai' : '') + (phim ? ' co-ban-phim' : ''); gocKt.before(dh); man.replaceChildren(dau, kemBai(to, giua), phim || '', chan); giua.scrollTop = 0;
    if (to && sang) queueMicrotask(() => to.sang(sang));      // đợi bài đặt lại chỗ cuộn cũ xong, kẻo mất lần cuộn tới đoạn sáng
  }

  function veVo() {
    dungMau(); nhomMo = null; b.o = 'vo'; luc = Date.now();
    const dan = h('p.dan-tl', {}, hinhMau('vo'), h('span', {}, h('b', {}, vo.bai.length < 2 ? 'Viết vào vở. ' : 'Làm vào vở. '), `${vo.bai.length < 2 ? '' : `${hoaDau(loiMon.bai)} nào trước cũng được, đầu mỗi ${loiMon.bai} ghi rõ ${cacBai(vo.bai.map((x) => x.ten.replace(' ', '\u00a0')))}. `}App nhận nhiều nhất ${CHU_SO[TRANG]} trang vở.`));
    giua.replaceChildren(h('div.cot-cau', {}, bai ? null : dan,
      h('div.to-de', {}, vo.bai.map((x) => h('article.bai-tl', {}, h('header', {}, h('b', {}, x.ten), h('span', {}, `${chuDiem(x.diem)} điểm`)), h('div.de-tl', {}, x.de.doc.split('\n').map((d) => chu('p', d)), x.de.dan ? h('p.dan-nhan', {}, x.de.dan.map((d) => h('span', {}, d))) : null)))), bai ? dan : null));
    chan.className = 'chan-bai';
    veChan(hang.length ? phu(bai ? `Về phần ${f.phan[0].ten.toLowerCase()}` : 'Về phần trước', () => mo(hang.length - 1)) : '', nut('Làm xong, chụp trang vở', veChup));
    dungMan(); veDau(); giu(); tich();
  }

  // Chụp các trang vở rồi nộp. Mỗi trang cất ngay vào máy, vì iPad có thể tắt app lúc mở máy ảnh
  function veChup() {
    const het = trangThai(b, tuoi()) === 'chup', bao = h('p.phu', { role: 'status' });
    dungMau(); nhomMo = null; b.o = 'chup'; baoHet = het;
    const nhan = async (e) => {
      const tep = [...e.target.files]; e.target.value = '';
      if (!tep.length) { moMay = 0; return; }
      moMay = Date.now(); bao.textContent = 'Đang xử lý ảnh…';
      const truoc = choAnh, nay = (async () => {
        let loi = truoc ? await truoc : '';
        if (!truoc) anhHong = false;
        const cho = TRANG - anh.length;
        if (tep.length > cho) loi = `App nhận nhiều nhất ${TRANG} trang, còn ${tep.length - cho} trang chưa lấy. Muốn đổi thì em bỏ bớt trang rồi chọn lại.`;
        for (const t of tep.slice(0, cho)) try { anh.push(await catTrang(`do/${id}/${Date.now()}-${anh.length}`, t)); giu(); } catch (x) { anhHong = true; loi = `${x.message || 'Chưa lưu được ảnh.'} Em chụp lại nhé.`; }
        return loi;
      })();
      choAnh = luotCat.nay = nay; const loi = await nay;
      if (choAnh !== nay) return;      // còn lượt chụp sau, đợi xong rồi vẽ lại một thể
      choAnh = luotCat.nay = null; moMay = 0;
      if (diem === null && !ket && !roi && b.o === 'chup') { veChup(); man.querySelector('[role="status"].phu').textContent = loi; }
    };
    const may = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: nhan }), san = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: nhan });
    const chup = (o) => { moMay = Date.now(); o.click(); }, bo = (a) => { anh.splice(anh.indexOf(a), 1); xoaAnh(a.k); veChup(); };
    const them = h('figure', {}, h('button.them', { type: 'button', onclick: () => chup(may) }, hinh('anh'), `Chụp trang ${anh.length + 1}`), h('button.nut-chu', { type: 'button', onclick: () => chup(san) }, 'Chọn ảnh có sẵn'));
    giua.replaceChildren(h('div.cot-cau', {}, h('div.hoi', {}, saoLa('mung'), h('div.bong-noi', {}, h('p.phu', {}, het ? 'Hết giờ làm bài rồi, em đặt bút xuống nhé' : hoaDau(loiMon.vo)), chu('h1.de', anh.length >= TRANG ? `Đủ ${CHU_SO[TRANG]} trang rồi, em nộp nhé.` : anh.length ? 'Đủ các trang chưa? Đủ rồi thì em nộp nhé.' : `Em chụp hết các trang vừa làm rồi nộp, nhiều nhất ${CHU_SO[TRANG]} trang.`))),
      h('div.chup-vo', {}, bao, h('div.cac-trang', {}, anh.map((a, i) => h('figure', {}, h('img.anh-vo', { src: a.s, alt: `Trang ${i + 1}`, onclick: () => moAnh(a.s) }), h('button.nut-tron.bo', { type: 'button', 'aria-label': `Bỏ trang ${i + 1}`, onclick: () => bo(a) }, hinh('dong')), h('figcaption', {}, `Trang ${i + 1}`))), anh.length < TRANG ? them : null), may, san)));
    chan.className = 'chan-bai';
    const khong = h('button.nut-chu', { type: 'button', onclick: () => hopHoi('Không chụp được ảnh?', 'Không sao, em cứ nộp. Rồi em đưa vở cho bố mẹ xem trực tiếp nhé.', [['Chụp lại', null, true], ['Nộp không có ảnh', () => nop()]]) }, 'Không chụp được');
    veChan([het ? '' : phu('Quay lại làm tiếp', () => veVo()), anh.length ? '' : khong], anh.length ? nut('Nộp bài', () => hoiThieu(() => nop())) : '');
    man.className = 'lam-bai lam-kt viet-vo';
    man.replaceChildren(h('header.dau-bai', {}, het ? '' : nutThoat(), h('span.met', {}, hinh('anh'), h('b', {}, 'Chụp trang vở')), h('div.day'), dh), giua, chan); giu(); tich();
  }

  // Mỗi giây xem đồng hồ một lần
  function tich() {
    if (diem !== null || dangNop || ket) return;
    const nay = Date.now(), lui = nay < b.moc;
    if (lui) b.het -= b.moc - nay;      // đồng hồ iPad bị vặn lùi thì giờ hết bài lùi theo
    b.moc = nay; if (lui) giu();
    const con = conLai(b), tt = trangThai(b, tuoi());
    if (tt === 'het' && !(moMay && Date.now() - moMay < 3 * PHUT)) return void nop(true);      // đang mở máy ảnh thì đợi nốt trang ấy
    if (tt === 'chup' && (b.o !== 'chup' || (!baoHet && !choAnh))) { document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); return veChup(); }
    const c = chuGio(tt === 'chup' ? con + b.them * PHUT : con);
    if (c !== chuDh || !dh.firstChild) { chuDh = c; dh.replaceChildren(dongHo(), c); dh.className = 'dong-ho' + (con <= SAP_HET ? ' gap' : ''); }
    const loi = hetCho ? 'Máy sắp hết chỗ. Em đừng tắt app trước khi nộp nhé.' : tt === 'qua' ? (b.o === 'vo' ? 'Hết giờ rồi. Em làm nốt ý đang dở rồi nộp nhé.' : 'Hết giờ rồi. Em làm nốt rồi nộp bài nhé.') : tt === 'lam' && con <= SAP_HET && b.o !== 'chup' ? (b.o === 'vo' ? `Sắp hết giờ. Em viết nốt ${loiMon.bai} đang dở nhé.` : 'Sắp hết giờ. Em làm nốt câu chắc nhất trước nhé.') : '';
    if (loi !== daBao && nhac) { daBao = loi; nhac.textContent = loi; nhac.hidden = !loi; }
  }

  function hoiThoat() {
    if (diem !== null || dangXem()) return veNha();
    hopHoi('Nghỉ giữa chừng?', `Bài làm được giữ nguyên, nhưng đồng hồ vẫn chạy. ${b.tuNop ? 'Hết giờ thì app tự nộp bài.' : 'Hết giờ app chỉ nhắc, em vẫn làm nốt được.'}`, [['Nghỉ', veNha, true], ['Làm tiếp']]);
  }
  // Còn câu chưa làm thì hỏi lại một lần, ghi rõ thiếu ở phần nào
  function hoiThieu(tiep, duRoi) {
    const thieu = cacPhan.filter((x) => !x.p.bai).map((x) => [x, x.cua.filter((y) => !y.du)]).filter(([, ds]) => ds.length);
    if (!thieu.length) return (duRoi || tiep)();
    const lam = [['Vẫn nộp', tiep, true]];
    if (trangThai(b, tuoi()) !== 'chup') lam.push(['Làm nốt', () => mo(hang.indexOf(thieu[0][1][0]))]); else lam.unshift(['Đóng', null, true]);
    hopHoi('Còn câu chưa làm xong', `${thieu.map(([x, ds]) => `Phần ${x.p.ten.toLowerCase().replace(',', '')} còn ${ds.length} câu`).join('. ')}. Câu bỏ trống thì không có điểm.`, lam);
  }
  function hoiNop() {
    if (vo) return hoiThieu(() => roiNghe(veChup));
    hoiThieu(() => nop(), () => hopHoi('Nộp bài nhé?', `Em đã làm đủ ${hang.length} câu. Nộp rồi thì không sửa được nữa.`, [['Xem lại đã', null, true], ['Nộp bài', () => nop()]]));
  }

  // Máy hết chỗ, chưa lưu được bài nộp: bài vẫn mở nguyên ở đây, đợi bố mẹ dọn máy rồi nộp lại
  function veKet(tuDong, loiKhac) {
    const lan = ket; ket = true;
    giua.replaceChildren(h('div.cot-cau', {}, h('div.hoi', {}, saoLa('dong-vien'), h('div.bong-noi', {}, h('p.phu', {}, 'Bài chưa nộp được'), h('h1.de', {}, loiKhac ? 'App gặp trục trặc nên chưa lưu được bài.' : 'Máy hết chỗ nên chưa lưu được bài.'),
      h('p', {}, h('b', {}, 'Em đừng tắt app. '), 'Bài em làm vẫn còn đây, em gọi bố mẹ giúp nhé.'))),
      loiKhac ? h('p', {}, 'Em chờ một lát rồi bấm Nộp lại.') : h('p', {}, h('b', {}, 'Bố mẹ giúp con: '), 'để nguyên app này, về màn hình chính, xoá bớt ảnh, video hay app không dùng trên iPad. Rồi quay lại đây bấm Nộp lại.'), h('p.phu', { role: 'status' }, lan ? `Vừa thử nộp lại lúc ${new Date().toLocaleTimeString('vi-VN')}, ${loiKhac ? 'vẫn chưa được' : 'máy vẫn chưa đủ chỗ'}.` : '')));
    chan.className = 'chan-bai'; chan.replaceChildren(h('div.hang-chan', {}, hetCho ? '' : phu('Trang Phụ huynh', () => { location.hash = '#/phu-huynh/cai-dat'; }), h('span.day'), nut('Nộp lại', () => nop(tuDong))));
    man.className = 'lam-bai lam-kt viet-vo'; man.replaceChildren(h('header.dau-bai', {}, h('b', {}, k.ten)), giua, chan);
  }
  async function nop(tuDong = false) {
    if (dangNop || diem !== null) return;
    dangNop = true; dungMau(); nhomMo = null;
    // Đang xử lý ảnh thì đợi, kể cả lượt chọn thêm lúc đang đợi. Trang nào hỏng thì để em chụp lại đã; em rời màn rồi thì thôi, bài dở còn đó
    let loiAnh = '';
    while (choAnh) loiAnh = await choAnh;
    if (roi || (loiAnh && !tuDong)) { dangNop = false; return; }
    if (b.so && b.so === cuaKt(k).so) return veNha();      // đề này đã nộp rồi
    document.querySelectorAll('.nen-mo').forEach((e) => e.remove());
    // Bố mẹ mở sớm thì đề có câu của chặng chưa học: chấm điểm bình thường nhưng không đưa vào lịch ôn
    const chuaHoc = nuiCuaKt(k).filter(chuaQua), daHoc = (x) => (x.chang.id === id ? !chuaHoc.length : !chuaHoc.some((m) => (m.thi && m.thi.id === x.chang.id) || m.chang.some((c) => c.id === x.chang.id && !tinhTrang(c.id).sao)));
    const metDau = kho().met, truoc = cuaKt(k);
    // Chấm và ghi kết quả một mạch, lưu một lần (gomLuu), nên tắt app giữa chừng hay máy hết chỗ cũng không cộng hai lần
    const ghi = () => {
      const nay = homNay(), kt = { ...truoc, ds: truoc.ds || [] };
      for (const x of hang) {
        const r = x.du ? DANG[x.cau.dang].ve(h('div'), x.cau, () => {}, x.nho).cham() : { dung: false }, p = f.phan[x.phan];
        x.dung = r.dung; x.diem = diemCau(p, x.cau, x.nho, r.dung);
        x.vi = r.dung ? '' : p.bac ? (soYDung(x.cau, x.nho) || x.du ? `Em làm đúng ${soYDung(x.cau, x.nho)} trên ${x.cau.cac_y.length} ý, được ${chuDiem(x.diem)} điểm.` : '') : x.du ? saiO(x, r) : '';
        if (daHoc(x)) ghiCau(x.ma, x.dung); else { nay.cau++; if (x.dung) nay.dung++; }
      }
      diem = hang.length ? diemMay(f, hang) : false;
      if (diem) {
        const met = hang.filter((x) => x.dung).length * MET.ngay, ct = phanMay(f).map((p, i) => ({ dung: diem.phan[i].dung, diem: diem.phan[i].diem, ...(p.bac ? { y: hang.filter((x) => f.phan[x.phan] === p).map((x) => soYDung(x.cau, x.nho)) } : {}) }));
        kho().met += met; nay.met += met;
        kt.ds = [...kt.ds, { ngay: ngayISO(), diem: diem.diem }].slice(-20); kt.lan = (truoc.lan || 0) + 1; kt.cau = hang.map((x) => x.ma);
        if (f.bo_de) kt.bo = [...(truoc.bo || []), b.bo].slice(-20);
        if (!truoc.may || diem.diem > truoc.may.diem) kt.may = { diem: diem.diem, ct };
        kt.vua = { diem: diem.diem, ct };
      }
      if (b.cach === 'hai') kt.buoi = kt.ds[kt.ds.length - 1].ngay; else if (vo) delete kt.buoi;
      kt.so = b.so; nay.luot++; kho().kt[id] = kt;
    };
    let duoc = true, loi = HET_CHO;
    try { if (vo) await nopVo({ y: `${id}/tl`, de: b.tl }, anh.map((a) => a.k), { id, ghi }); else duoc = gomLuu(ghi, id); } catch (e) { duoc = false; loi = e.message; }
    if (!duoc) { diem = null; dangNop = false; giu(); return veKet(tuDong, loi !== HET_CHO); }
    // Dọn ảnh nháp đã bỏ, chừa các trang của những bài đã nộp
    const giuLai = new Set(kho().viet.bai.flatMap((x) => x.khoa || []));
    if (!dangXem()) maTrongMay().then((ds) => ds.filter((a) => String(a).startsWith(`do/${id}/`) && !giuLai.has(a)).forEach(xoaAnh), () => {}); clearInterval(nhip); gio.dung();
    if (diem) { gocKt.replaceChildren(); dh.className = 'dong-ho'; dh.replaceChildren(`${chuDiem(diem.diem)} điểm`); }
    manDiem(goc, k, f, { metDau, truoc, vua: diem ? kho().kt[id].vua : null, vo: !!vo, tuDong, matTrang: tuDong && anhHong, xemLai: diem ? () => { goc.replaceChildren(man); mo(Math.max(0, hang.findIndex((x) => !x.dung))); } : null });
  }

  if (!cu) [bai, ...hang.map((x) => x.cau.doc && x.y.bai)].filter(Boolean).forEach(quenCho);      // vừa xem lại bài này ở chỗ khác thì vào thi vẫn đọc từ đầu
  goc.replaceChildren(man);
  const nhip = setInterval(tich, 1000), hien = () => { if (!document.hidden) tich(); };
  document.addEventListener('visibilitychange', hien);
  if (b.o === 'vo') veVo(); else if (b.o === 'chup') veChup(); else mo(b.vt);
  return { dung() { roi = true; giu(); dungMau(); clearInterval(nhip); document.removeEventListener('visibilitychange', hien); gio.dung(); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); } };
}
