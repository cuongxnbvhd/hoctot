// BỐ MẸ CHẤM PHẦN TỰ LUẬN của bài kiểm tra học kì: chấm từng bài một, mỗi mục Đạt, Một nửa hay Chưa, app tự cộng điểm.
// Môn Văn, môn Tiếng Anh thì có thêm bài con đã đọc (nếu đề hỏi về một bài đọc), bài mẫu chưa đủ điểm và ô ghi chữ sai. Môn Tiếng Anh có lời dịch đề, dịch bài mẫu.
// Mở được từ xa hoặc ngay trên iPad của con, như màn chấm bài viết tay ở cham-bai.js.
import { h, chu, hinh } from '../dom.js';
import { dangXem, kho } from '../kho.js';
import { cachDay } from '../dong-bo.js';
import { chuDiem, cuaKt } from '../hoc-lieu.js';
import { cong, diemVo, hoaDau, loiKt } from '../de-kiem-tra.js';
import { baiCho, guiNhanXet, nhanXet, soanLoi } from '../bai-viet.js';
import { boDo, giuDo, layDo } from '../cham-do.js';
import { baiGiai } from './nhan-xet.js';
import { LUA, chonMot, docLai, khungAnh, mauYeu, oChuSai } from './cham-bai.js';
import { chuBai } from './bai-doc.js';

export function manChamKt(goc, b, { kt, viet }, veLai, chamTiep, vuaXong) {
  const { muc, bai } = viet, nho = layDo(b, muc.length), dat = nho ? nho.dat : muc.map(() => null), xa = dangXem(), con = baiCho().length, { may } = cuaKt(kt), cu = Math.max(-1, ...kho().viet.bai.filter((x) => x.y === b.y && x.id !== b.id && nhanXet(x)).map((x) => nhanXet(x).diem)), tren = cong(bai.map((x) => x.diem));
  const van = viet.van, mot1 = bai.length < 2, { vo: phanViet, bai: mot } = loiKt(kt), chuSai = van && oChuSai(nho && nho.sai, () => giu());
  let tuSua = !!nho && typeof nho.loi === 'string', dang = (muc.find((_, j) => dat[j] === null) || muc[0]).bai;
  const loi = h('textarea', { id: 'loi-nx', rows: '3', oninput: () => { tuSua = true; giu(); } }), bao = h('p.bao-loi-dn', { role: 'alert' }), nutGui = h('button.nut.lon', { type: 'button', onclick: gui });
  const oDiem = h('b'), dongTong = h('p.phu', { role: 'status' }), the = h('div.chon-mon.chon-bai'), khung = h('div.mot-bai');
  const giu = () => giuDo({ id: b.id, dat, loi: tuSua ? loi.value : null, ...(van ? { sai: chuSai.lay() } : {}) });
  if (tuSua) loi.value = nho.loi;
  const nutCham = (m, j) => { const ds = m.nua ? LUA : LUA.filter(([, v]) => v !== 0.5); return chonMot(ds.map(([t]) => t), (n) => { dat[j] = ds[n][1]; giu(); doi(); }, ds.findIndex(([, v]) => v === dat[j])); };      // mục 0,25 điểm không chia đôi được
  const cua = (i) => muc.map((m, j) => [m, j]).filter(([m]) => m.bai === i);

  function doi() {
    const tung = diemVo(viet, dat), tong = cong(tung), thieu = dat.filter((x) => x === null).length;
    oDiem.textContent = `${chuDiem(tong)} / ${chuDiem(tren)}`;
    dongTong.textContent = may ? `Máy đã chấm ${chuDiem(may.diem)} trên ${chuDiem(cong([10, -tren]))}. ${cu >= 0 && thieu ? `Lần trước ${phanViet} được ${chuDiem(cu)} điểm. Lần này thấp hơn thì app giữ lần cao.` : cu > tong ? `Lần trước ${phanViet} được ${chuDiem(cu)} điểm, app giữ lần cao hơn, cả bài vẫn là ${chuDiem(cong([may.diem, cu]))} điểm.` : `Cả bài đang là ${chuDiem(cong([may.diem, tong]))} điểm.`}` : '';
    the.replaceChildren(...bai.map((x, i) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(i === dang), onclick: () => { dang = i; veMot(); } }, x.ten, h('small', {}, cua(i).some(([, j]) => dat[j] === null) ? 'chưa xong' : `${chuDiem(tung[i])} / ${chuDiem(x.diem)}`))));
    nutGui.disabled = !!thieu; nutGui.textContent = thieu ? `Còn ${thieu} mục chưa chấm` : xa ? 'Gửi cho con' : 'Lưu nhận xét';
    if (!tuSua) loi.value = dat.some((x) => x !== null) ? soanLoi(viet, dat, 1) : '';
  }
  function veMot() {
    const x = bai[dang], cac = cua(dang), dan = (ten, s) => (s ? chu('p.phu', `**${ten}:** ${s}`) : null);
    khung.replaceChildren(
      h('section', {}, h('h2', {}, mot1 ? 'Đề bài' : `Đề ${x.ten.toLowerCase()}`), h('div.de-toan', {}, x.de.doc.split('\n').map((d) => chu('p', d)), x.de.nghia ? h('p.phu', {}, x.de.nghia) : null), viet.doc ? docLai('Xem bài con đã đọc', chuBai({ bai: viet.doc }, { doc: true })) : null, baiGiai(x, van), x.de.yeu ? mauYeu(x.de.yeu, x.diem, x.de.dich && x.de.yeu.diem * 2 === x.diem ? 'Bài mẫu chỉ được một nửa, và vì sao' : undefined) : null,
        h('p.phu', {}, van ? 'Đây chỉ là một cách viết. Con viết ý khác, lời khác vẫn đúng, miễn là đủ các mục dưới đây.' : 'Con làm cách khác mà đúng thì vẫn được đủ điểm.')),
      h('section', {}, h('h2', {}, `${x.ten} của con đã có chưa?`),
        h('ul.muc-cham', {}, cac.map(([m, j]) => h('li', {}, h('div', {}, h('b', {}, `${m.ten} (${chuDiem(m.diem)} điểm)`), dan('Đạt', m.dat), dan('Một nửa', m.nua), dan('Chưa', m.chua), dan('Riêng đề này', (x.de.cham || [])[m.buoc])),
          nutCham(m, j)))),
        h('div.hang-nut', {}, h('button.nut-chu', { type: 'button', onclick: () => { cac.forEach(([, j]) => { dat[j] = false; }); giu(); veMot(); } }, `Con bỏ trống ${mot} này`), dang < bai.length - 1 ? h('button.nut-phu', { type: 'button', onclick: () => { dang++; veMot(); the.scrollIntoView({ block: 'center' }); } }, `Sang ${bai[dang + 1].ten.toLowerCase()}`) : null)));
    doi();
  }
  async function gui() {
    nutGui.disabled = true; bao.textContent = '';
    try { await guiNhanXet(b, { luc: new Date().toISOString(), dat, chu: 1, sai: van ? chuSai.du() : [], diem: cong(diemVo(viet, dat)), loi: loi.value.trim() || soanLoi(viet, dat, 1) }); } catch (e) { bao.textContent = `Chưa ${xa ? 'gửi' : 'lưu'} được. ${e.message}`; nutGui.disabled = false; return; }
    boDo(b);
    chamTiep();
  }
  goc.replaceChildren(h('section.phu-huynh.cham-bai', {},
    h('header', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Quay lại', onclick: veLai }, hinh('lui')), h('div', {}, h('h1', {}, `${hoaDau(phanViet)} của ${kho().ten}`), h('p.phu', { role: 'status' }, `${vuaXong ? (xa ? 'Đã gửi bài trước. ' : 'Đã lưu bài trước. ') : ''}${kt.ten}${loiKt(kt).mon}, nộp ${cachDay(b.luc)}.${con > 1 ? ` Còn ${con} bài chờ chấm.` : ''}`))),
    h('div.hai-cham', {},
      h('div', {}, h('section', {}, h('h2', {}, 'Trang vở của con'), khungAnh(b))),
      h('div', {}, h('section', {}, h('div.tong-diem', {}, h('span', {}, `Điểm ${mot1 ? bai[0].ten.toLowerCase() : van ? 'phần viết' : 'tự luận'}`), oDiem), mot1 ? null : the, dongTong), khung,
        van ? h('section', {}, h('h2', {}, 'Chính tả'), chuSai.khung) : null,
        h('section', {}, h('h2', {}, h('label', { for: 'loi-nx' }, 'Lời nhận xét cho con')), h('p.phu', {}, 'App soạn sẵn theo các ô trên. Bố mẹ sửa lại cho giống lời mình nói với con.'), loi, bao, nutGui)))));
  veMot();
}
