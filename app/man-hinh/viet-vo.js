// VIẾT VÀO VỞ, sau các câu hỏi của một ý có "viet".
//   Một đoạn:    chọn phe -> ghép câu mở đầu -> viết tay -> tự soát -> chụp trang vở.
//   Bài dài (viet.phan): chọn đề -> đọc bài mẫu của đề khác -> chọn ý, ghi dàn ý -> viết từng đoạn -> tự soát -> chụp các trang.
//   Văn 9: đoạn văn (một "phan", có điểm) hay mấy câu trả lời (đề có "cau", mỗi phan một câu) cũng đi lối bài dài; có viet.dem thì lúc tự soát em đếm chữ.
//   Bài thơ em tự làm (viet.khong_cham): như đoạn văn, nhưng không có mục chấm, không có điểm; bài mẫu để từng dòng thơ.
//   Bài Toán (viet.toan): như bài dài một đoạn, app tự đưa đề em ít gặp nhất, không chọn ý, không dàn ý.
// Đang ở bước nào đều được lưu lại, vì iPad cũ có thể tắt app lúc mở máy ảnh, và em có thể nghỉ giữa chừng.
import { h, chu, hinh, hopHoi } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { dangXem, kho, luu } from '../kho.js';
import { bao } from '../giong-noi.js';
import { veHinh } from '../hinh-ve.js';
import { HET_CHO, catTrang, docAnh, khoaDo, luotCat, nop, xoaAnh } from '../bai-viet.js';
import { phanCua } from '../hoc-lieu.js';
import { chuBai } from './bai-doc.js';
import { moAnh } from './nhan-xet.js';
import GHEP from '../dang-cau/ghep-cau.js';
import { cauGhep } from '../cau-chu.js';

const BUOC = { chon: 'Chọn ý', ghep: 'Ghép câu', vo: 'Viết vào vở', soat: 'Tự soát bài', chup: 'Chụp trang vở' }, BUOC_DAI = { chon: 'Chọn đề', doc: 'Đọc bài mẫu', dany: 'Dàn ý', doan: 'Viết từng đoạn', soat: 'Tự soát bài', chup: 'Chụp trang vở' }, BUOC_TOAN = { doc: 'Xem bài mẫu', doan: 'Giải vào vở', soat: 'Dò lại bài', chup: 'Chụp trang vở' };
const TRANG = 6;      // bài dài chụp được nhiều nhất chừng này trang
// Ba câu hỏi lúc chọn ý, bài nào không phải nêu ý kiến thì ghi lại ở "hoi"
const HOI = ['Em chọn ý nào? Chọn ý nào cũng được, miễn là nói được vì sao.', 'Vì sao em nghĩ thế? Em nói to lí do lên, rồi chọn.', 'Em có lí do khác'];
const baiDo = (y) => { const { do: d, gac } = kho().viet; return d && d.y === y ? d : (gac || {})[y]; };
export const dangVietDo = (y) => !dangXem() && !!baiDo(y);
// Mở bài của ý này ra viết. Bài khác đang dở thì gác lại, không mất
function moBai(ma, v, kq) {
  const k = kho().viet, cu = !dangXem() && baiDo(ma);
  if (cu && cu === k.do) return;
  if (k.do && !dangXem()) (k.gac = k.gac || {})[k.do.y] = k.do;
  if (cu) { delete k.gac[ma]; k.do = cu; return; }
  // Viết tiếp bài hôm trước thì giữ đúng đề, đúng bên đã chọn
  const truoc = [...k.bai].reverse().find((b) => (v.theo || []).includes(b.y));
  k.do = { y: ma, buoc: 'chon', kq, soat: [], ...(truoc ? { de: truoc.de, phe: truoc.phe, tiep: true } : {}) };
}

// kqCau: kết quả các câu hỏi vừa làm, giữ lại để hiện ở màn cuối.  xong(d, có ảnh hay không, em đã rời màn chưa)
export function manViet(goc, { nd, y, kqCau, thoat, xong }) {
  const v = y.viet, hoi = v.hoi || HOI, ma = `${nd.id}/${y.id}`;
  moBai(ma, v, kqCau);
  const tho = !!v.khong_cham, dai = !!phanCua(v), ngan = dai && !v.toan && (tho || !!v.muc[0].diem) && (!!v.de[0].cau || phanCua(v).length === 1), BC = v.toan ? BUOC_TOAN : ngan ? { ...BUOC_DAI, doan: BUOC.vo } : dai ? BUOC_DAI : BUOC, tenBuoc = Object.keys(BC);
  const d = kho().viet.do, de = () => v.de[d.de], phe = () => de().phe[d.phe], li = () => phe().li[d.li], phan = () => phanCua(v, de());
  let luc = 0, nhac, chan, roi = false, dangChep = false;      // roi: em đã rời màn, đừng vẽ gì nữa;  dangChep: đang nộp, đợi một chút chứ đừng thoát
  luu();

  const di = (buoc) => { d.buoc = buoc; luu(); ve(); };
  const noi = (lop, ...con) => { nhac.className = 'phan-hoi ' + lop; chan.className = 'chan-bai ' + lop; nhac.replaceChildren(...con); };
  const nut = (ten, lam, tt) => h('button.nut.lon', { type: 'button', onclick: lam, ...tt }, ten);
  const phu = (ten, lam, h1) => h('button.nut-phu', { type: 'button', onclick: lam }, h1 ? hinh(h1) : null, ten);
  const baiTho = () => (!de().doc ? null : v.toan ? chu('p.de-toan', de().doc) : dai ? h('details.doc-lai', { open: ngan }, h('summary', {}, 'Đọc lại bài'), chu('p.bai-tho', chuBai(y, de()))) : chu('p.bai-tho', chuBai(y, de())));
  const moVo = () => (d.tiep ? h('p.cau-mo', {}, 'Em viết tiếp bài hôm trước. Mở lại trang vở ấy, để bên cạnh mà nhìn.') : null);
  const nghi = () => dangChep || hopHoi('Nghỉ một lát?', 'Bài đang làm được giữ nguyên. Lần sau em vào là làm tiếp từ đúng chỗ này.', [['Nghỉ', () => dangChep || thoat(), true], ['Làm tiếp']]);
  // Khung chung của năm bước: sao la hỏi ở trên, việc phải làm ở giữa, nút ở chân
  function man(hoi, than, { dang = 'noi', dong, cacNut }) {
    const i = tenBuoc.indexOf(d.buoc);
    nhac = h('div.phan-hoi', { 'aria-live': 'polite' });
    chan = h('footer.chan-bai', {}, nhac, cacNut.length ? h('div.hang-chan', {}, cacNut) : null);
    goc.replaceChildren(h('section.lam-bai.viet-vo', {},
      h('header.dau-bai', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: nghi }, hinh('dong')),
        h('div.thanh', { role: 'img', 'aria-label': `Bước ${i + 1} trên ${tenBuoc.length}` }, h('span', { style: `width:${((i + 1) / tenBuoc.length) * 100}%` })), h('span.met', {}, hinh('but'), h('b', {}, BC[d.buoc]))),
      h('div.giua', {}, h('div.cot-cau', {}, h('div.hoi', {}, saoLa(dang), h('div.bong-noi', {}, dong ? h('p.phu', {}, dong) : null, chu('h1.de', hoi))), than)), chan));
  }

  // Bài dài: bài mẫu cho em đọc là của đề khác (hoặc phe khác) trong cùng ý, để em không chép được
  function mau() {
    if (v.mau_doc) return { ten: v.mau_doc.ten, doan: v.mau_doc.doan.map((x) => (Array.isArray(x) ? chu(`p.${x[0]}`, x[1]) : chu('p', x))) };
    const i = (d.de + 1) % v.de.length, k = v.de[i], p = k.phe[i === d.de ? (d.phe + 1) % k.phe.length : 0];
    if (p === phe()) return null;
    if (v.toan) return { ten: k.hoi, doan: [chu('p.de-toan', k.doc), veHinh({ loai: 'vo', dong: p.mau[0], nhan: phanCua(v, k)[0].khung.map((q) => q.ten) })] };
    if (tho) return { ten: k.hoi, doan: [chu('p.bai-tho', `**${p.ten}**\n${p.mau[0].join('\n')}`)] };
    const lien = !!v.muc[0].diem;      // bài văn thì nối thành đoạn; dàn ý, văn bản thì để từng dòng
    return { ten: k.hoi, doan: [ngan && k.doc && k.doc !== de().doc ? chu('p.bai-tho', chuBai(y, k)) : null, ...phanCua(v, k).map((q, a) => h('div', {}, lien ? h('span.phu', {}, k.cau ? `${q.ten}: ` : q.ten, k.cau ? chu('span', k.cau[a]) : null) : null, lien ? chu('p', p.mau[a].join(' ')) : p.mau[a].map((x, b) => chu('p', phanCua(v, k).length === 1 ? `**${q.khung[b].ten}:** ${x}` : x))))] };
  }
  const sauDoc = () => ((phe().li || []).length || phan().some((p) => p.nhap) ? 'dany' : 'doan');
  const doiDuoc = () => !v.toan && (!d.lai || de().phe.length > 1);
  const chonLai = () => { delete d.li; delete d.xong; delete d.doan; if (de().phe.length > 1) delete d.phe; else if (!d.lai) { delete d.phe; delete d.de; } di('chon'); };
  function moMau() {
    const m = mau(), dong = () => nen.remove(), nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam', { role: 'dialog', 'aria-label': 'Bài mẫu' }, h('header', {}, h('div', {}, h('p.phu', {}, 'Bài mẫu, đề khác'), h('h2', {}, m.ten)), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))), h('div.bai-doc-mau', {}, m.doan)));
    document.body.append(nen);
  }
  const nutMau = () => (mau() ? phu('Bài mẫu', moMau, 'sach') : null);

  const buoc = {
    chon() {
      const chon = (de1, ds, k, lui) => man(de1, [lui ? baiTho() : null, h('div.cac-lua.dai', {}, ds.map(([ten, i]) => h('button.lua', { type: 'button', onclick: () => { d[k] = i; luu(); buoc.chon(); } }, ten)))],
        { dang: 'nghi', dong: k !== 'de' ? de().hoi : v.de[0].cau ? 'Hôm nay em trả lời mấy câu hỏi, viết vào vở' : tho ? 'Hôm nay em tự làm một bài thơ' : ngan ? `Hôm nay em viết một ${v.dem ? 'đoạn văn' : 'câu trả lời'} vào vở` : dai ? 'Hôm nay em viết một bài dài, từng đoạn một' : `Hôm nay em viết ${v.khung.length} câu`, cacNut: lui && !(d.lai && lui === 'de') ? [phu('Chọn lại', () => { delete d[lui]; luu(); buoc.chon(); }, 'lui')] : [] });
      const lan = (i) => kho().viet.bai.filter((b) => b.y === ma && b.de === i).length;
      if (v.toan && d.de === undefined) d.de = [...v.de.keys()].sort((a, b) => lan(a) - lan(b))[0];
      if (d.de === undefined) return chon(ngan ? 'Em chọn một đề nhé. Đề nào cũng vừa sức em.' : 'Em muốn viết về chuyện gì?', v.de.map((x, i) => [x.hoi, i]).sort((a, b) => lan(a[1]) - lan(b[1])), 'de');
      if (d.phe === undefined && de().phe.length === 1) d.phe = 0;
      if (d.phe === undefined) return chon(hoi[0], de().phe.map((x, i) => [x.ten, i]), 'phe', 'de');
      if (dai) return di(mau() && !d.lai ? 'doc' : sauDoc());
      if (d.li === undefined) return chon(hoi[1], [...phe().li.map((x, i) => [x.c, i]), [hoi[2], -1]], 'li', 'phe');
      return di(d.li < 0 ? 'vo' : 'ghep');
    },
    ghep() {
      const cau = li(), than = h('div.than-cau');
      let lan = 0, soNhac = 0, xongCau = false;
      const chinh = nut('Kiểm tra', () => {
        if (xongCau) return di('vo');
        const r = o.cham();
        if (r.nhac && ++soNhac < 3) return noi('nhac', chu('p', r.nhac));
        bao(r.dung);
        if (!r.dung && !r.nhac && ++lan < 2) { o.thuLai(); chinh.disabled = true; return noi('chua', h('strong', {}, 'Chưa đúng, thử lại nhé'), chu('p', r.vi)); }
        hienCau(r.dung);
      }, { disabled: true });
      const hienCau = (dung) => {
        xongCau = true; xemCau.remove(); chinh.disabled = false; o.hien(); d.cau = than.querySelector('.dong-ghep').textContent; luu();
        chinh.textContent = 'Mở vở ra viết';
        noi(dung ? 'dung' : 'nhac', h('strong', {}, dung ? 'Câu này đọc xuôi tai rồi!' : 'Câu ghép xong là thế này'), h('p', {}, 'Em đọc to câu ấy một lần. Lát nữa chép vào vở được luôn.'));
      }, xemCau = phu('Lời giải', () => hienCau(false));
      const o = GHEP.ve(than, cau, () => { if (!xongCau) { chinh.disabled = !o.san(); noi(''); } });
      man(v.ghep, than, { dang: 'nghi', dong: de().hoi, cacNut: [phu('Chọn lại', () => { delete d.li; delete d.cau; di('chon'); }, 'lui'), xemCau, h('span.day'), chinh] });
    },
    // Đọc trọn một bài mẫu, đề khác đề em chọn, rồi mới viết
    doc() {
      luc = Date.now();
      man(v.toan ? 'Trước khi làm, em xem kĩ một bài giải mẫu nhé. Bài mẫu trình bày thế nào thì lát nữa em trình bày như thế.' : `Trước khi ${tho ? 'làm thơ, em đọc thử' : 'viết, em đọc trọn'} một bài mẫu nhé.`, [h('p.cau-mo', {}, h('span.phu', {}, 'Bài mẫu này làm đề khác:'), h('b', {}, mau().ten)), h('div.bai-doc-mau', {}, mau().doan)],
        { dong: de().hoi, cacNut: [doiDuoc() ? phu('Chọn lại', chonLai, 'lui') : null, h('span.day'), nut(v.toan ? 'Em xem xong rồi' : 'Em đọc xong rồi', () => di(sauDoc()))] });
    },
    // Dàn ý: chọn ý trong kho (có ý lạc) trước, đủ ý rồi mới hiện cả dàn ý để ghi ra nháp. Bài một đoạn không có kho ý thì mỗi ô của khung một dòng, lời gợi lấy từ "nhap"
    dany() {
      const { li: ds = [], thua = [] } = phe(), cac = phan(), can = ds.length ? v.chon : 0, da = d.li = d.li || [], du = da.length >= can;
      const kho1 = ds.map((x, i) => [x, i]); thua.forEach((x, k) => kho1.splice((d.de * 2 + d.phe + k * 2 + 1) % (kho1.length + 1), 0, [x, -1]));
      luc = Date.now();
      const tenY = cac.filter((p) => p.y).map((p) => p.ten), hang = (ten, s1) => h('div.cho' + (s1 ? '' : '.cho-trong'), {}, h('b.nhan-y', {}, ten), h('span', {}, s1 || 'Chạm vào một ý bên dưới'));
      const y1 = (i) => da[i] !== undefined && ds[da[i]].c, cham1 = ([x, i]) => { if (i < 0) return noi('nhac', chu('p', x.vi)); if (da.includes(i)) da.splice(da.indexOf(i), 1); else da.push(i); luu(); buoc.dany(); };
      const hangY = () => Array.from({ length: can }, (_, i) => hang(tenY[i] || `Ý ${i + 1}`, y1(i))); let so = 0;
      man(!du ? hoi[1] : cac.length > 1 || !can ? 'Em ghi dàn ý ra nháp nhé. Mỗi dòng vài chữ thôi.' : 'Hai ý này được đấy. Giờ em viết dàn ý nhé.', [baiTho(), moVo(),
        h('div.dan-y', {}, !du || (cac.length === 1 && can) ? hangY() : cac.length === 1 ? cac[0].khung.map((k, i) => hang(k.ten, cac[0].nhap.split('\n')[i])) : cac.map((p) => hang(p.ten, p.y ? y1(so++) : p.nhap || 'Để viết sau'))),
        du ? null : h('div.kho-y', {}, kho1.map((x) => h('button.lua', { type: 'button', 'aria-pressed': String(da.includes(x[1])), onclick: () => cham1(x) }, x[0].c)))],
      { dang: 'nghi', dong: de().hoi, cacNut: [da.length || doiDuoc() ? phu('Chọn lại', () => { if (da.length) { d.li = []; luu(); buoc.dany(); } else chonLai(); }, 'lui') : null, nutMau(), h('span.day'), nut('Xong dàn ý', () => di('doan'), { disabled: !du })] });
    },
    // Viết lần lượt từng đoạn, chạm vào đoạn nào cũng mở được, nghỉ lúc nào cũng được
    doan() {
      const cac = phan(), xongRoi = d.xong = d.xong || cac.map(() => false), n = Math.min(d.doan || 0, cac.length - 1), p = cac[n], goi = p.goi_y || [], cacGoi = h('ul.goi-y', { 'aria-live': 'polite' });
      const y1 = p.y ? phe().li[d.li[cac.slice(0, n).filter((x) => x.y).length]] : null, cu = d.lai && kho().viet.bai.find((b) => b.id === d.lai);
      let k = 0; luc = Date.now();
      const bi = goi.length ? phu('Em bí quá', () => { cacGoi.append(chu('li', goi[k++])); if (k >= goi.length) bi.disabled = true; cacGoi.lastChild.scrollIntoView({ block: 'nearest' }); }, 'den') : null;
      const sang = (i) => { d.doan = i; luu(); buoc.doan(); };
      man(de().cau ? `**${p.ten}.** ${de().cau[n]}` : cac.length > 1 ? `${p.ten}${y1 ? `: ${y1.c}` : ''}` : v.toan ? 'Em giải bài này vào vở nhé. Xong thì quay lại đây.' : 'Em viết vào vở nhé. Xong thì quay lại đây.', [
        cu ? h('p.cau-mo', {}, h('span.phu', {}, 'Bố mẹ dặn:'), h('b', {}, cu.nx.loi)) : moVo(),
        cac.length > 1 ? h('div.cac-phan' + (cac.length > 5 ? '.ba' : ''), {}, cac.map((x, i) => h('button' + (i === n ? '.dang' : xongRoi[i] ? '.xong' : ''), { type: 'button', 'aria-current': i === n ? 'step' : null, onclick: () => sang(i) }, h('span.o', {}, xongRoi[i] ? hinh('tich') : String(i + 1)), x.ten))) : null,
        cac.length === 1 && d.li && d.li.length ? h('p.cau-mo', {}, h('span.phu', {}, 'Ý em chọn:'), h('b', {}, d.li.map((i) => phe().li[i].c).join('; '))) : null,
        baiTho(), h('ol.khung-viet', {}, p.khung.map((x) => h('li', {}, h('b.nhan-y', {}, x.ten), h('div', {}, chu('p', x.viec), x.dau ? chu('p.phu', `Mở đầu bằng: ${x.dau}`) : null)))), cacGoi],
      { dong: de().hoi, cacNut: [bi, nutMau(), phu(v.toan ? 'Để mai làm tiếp' : 'Để mai viết tiếp', thoat), h('span.day'), nut(de().cau && cac.length > 1 ? 'Xong câu này' : cac.length > 1 ? 'Xong đoạn này' : v.toan ? 'Em làm xong rồi' : 'Em viết xong rồi', () => {
        xongRoi[n] = true; luc = 0;
        const con = [...cac.keys()].map((i) => (n + 1 + i) % cac.length).find((i) => !xongRoi[i]);
        if (con === undefined) di('soat'); else sang(con);
      })] });
    },
    vo() {
      const goi = v.goi_y || [], cacGoi = h('ul.goi-y', { 'aria-live': 'polite' });
      let k = 0;
      const bi = goi.length ? phu('Em bí quá', () => { cacGoi.append(chu('li', goi[k++])); if (k >= goi.length) bi.disabled = true; cacGoi.lastChild.scrollIntoView({ block: 'nearest' }); }, 'den') : null;
      luc = Date.now();
      const cu = d.lai && kho().viet.bai.find((b) => b.id === d.lai);
      man('Em viết vào vở nhé. Xong thì quay lại đây.', [
        baiTho(), moVo(), cu ? h('p.cau-mo', {}, h('span.phu', {}, 'Bố mẹ dặn:'), h('b', {}, cu.nx.loi)) : null, d.cau ? h('p.cau-mo', {}, h('span.phu', {}, 'Câu em vừa ghép, chép vào vở được luôn:'), h('b', {}, d.cau)) : null,
        h('ol.khung-viet', {}, v.khung.map((x) => h('li', {}, h('b.nhan-y', {}, x.ten), h('div', {}, chu('p', x.viec), x.dau ? chu('p.phu', `Mở đầu bằng: ${x.dau}`) : null)))), cacGoi],
      { dong: de().hoi, cacNut: [bi, h('span.day'), nut('Em viết xong rồi', () => { luc = 0; di('soat'); })] });
    },
    soat() {
      if (d.soatXong && v.hai_bai && !d.hai) return soHaiBai();
      if (d.soatXong) return di('chup');
      let daNhac = false;
      const o = (x, i) => { const e = h('button.o-soat', { type: 'button', 'aria-pressed': String(!!d.soat[i]), onclick: () => { d.soat[i] = !d.soat[i]; luu(); e.setAttribute('aria-pressed', String(d.soat[i])); } }, h('span.o-tich', {}, hinh('tich')), chu('span', x)); return e; };
      man(v.toan ? 'Em dò lại từng dòng trong vở, rồi chạm vào việc nào em đã làm.' : 'Em đọc to cả bài lên một lượt, rồi chạm vào dòng nào em đã làm được.', [v.dem ? demChu() : null, h('div.cac-soat', {}, v.soat.map(o))], { dang: 'nghi', dong: v.toan ? 'Dò lại một lượt là giữ được nhiều điểm nhất' : 'Người viết giỏi nào cũng đọc lại bài mình', cacNut: [h('span.day'), nut('Soát xong', () => {
        if (!daNhac && v.soat.some((_, i) => !d.soat[i])) { daNhac = true; return noi('nhac', h('p', {}, 'Còn dòng chưa đánh dấu. Em sửa ngay trong vở đi, gạch rồi viết lại cũng được. Sửa xong thì chạm "Soát xong" lần nữa.')); }
        d.soatXong = true; luu(); buoc.soat();
      })] });
    },
    async chup() {
      if (luotCat.nay) { man('Đang cất nốt ảnh trang vở…', null, { cacNut: [] }); await luotCat.nay; }
      // Kho ảnh lỗi một lúc thì vẫn giữ mã trang (s: ''), lúc nộp đọc lại. Trang không còn trong máy thì mới bỏ
      const anh = []; for (const k of khoaDo(d)) { const s = await docAnh(k).catch(() => ''); if (s !== undefined) anh.push({ k, s }); }
      if (roi) return;
      const toiDa = dai ? TRANG : 1;
      const bao1 = h('p.phu', { role: 'status' }, anh.some((a) => !a.s) ? 'Có trang máy chưa mở ra được, nhưng ảnh vẫn còn. Em cứ làm tiếp.' : '');
      let choAnh = null, dangNop = false;
      const nhanAnh = async (e) => {
        const f = e.target.files[0]; e.target.value = '';
        if (!f) return;
        bao1.textContent = 'Đang xử lý ảnh…';
        const truoc = choAnh, nay = (async () => {
          const loi = truoc ? await truoc : '';
          if (anh.length >= toiDa) return dai ? `Đủ ${toiDa} trang rồi nên ảnh vừa chụp chưa được lấy.` : 'App giữ ảnh chụp trước. Muốn đổi thì em bấm Chụp lại.';
          try { anh.push(await catTrang(`do/${ma}/${Date.now()}-${anh.length}`, f)); giu(); return loi; } catch (x) { return `${x.message || 'Chưa lưu được ảnh.'} Em chụp lại nhé.`; }
        })();
        choAnh = luotCat.nay = nay; const loi = await nay;
        if (choAnh !== nay) return;      // còn lượt chụp sau, đợi xong rồi vẽ lại một thể
        choAnh = luotCat.nay = null;
        if (!roi && !dangNop) { bao1.textContent = loi; veAnh(); }
      };
      const giu = () => { if (!dangXem()) { d.anh = anh.map((a) => a.k); luu(); } }, bo = (a) => { anh.splice(anh.indexOf(a), 1); giu(); xoaAnh(a.k); veAnh(); };
      const mayAnh = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: nhanAnh }), coSan = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: nhanAnh });
      const nutNop = nut('Nộp bài', () => gui(true));
      const gui = async (coAnh) => {
        if (dangNop) return;
        dangNop = nutNop.disabled = true;
        const hong = (loi) => { dangChep = dangNop = nutNop.disabled = false; if (roi) return; bao1.textContent = loi; veAnh(); };
        // Đang xử lý ảnh thì đợi, kể cả lượt chụp thêm lúc đang đợi. Em rời màn rồi thì thôi, bài dở còn đó
        let loiAnh = '';
        while (choAnh) loiAnh = await choAnh;
        if (roi) return;
        if (coAnh && loiAnh) return hong(loiAnh);
        dangChep = true;
        const co = coAnh || anh.length > 0;      // bấm nộp không ảnh lúc ảnh còn đang xử lý, nay ảnh đã xong thì nộp kèm luôn
        for (const [i, a] of anh.entries()) if (!a.s && !(a.s = await docAnh(a.k).catch(() => ''))) return hong(`Máy chưa mở được ảnh trang ${i + 1}. Em chờ một lát rồi nộp lại, hoặc bỏ trang ấy và chụp lại.`);
        try { await nop({ y: ma, de: d.de, phe: d.phe, li: d.li, ...(soChu() ? { dem: soChu() } : {}), ...(d.lai ? { lai: d.lai } : {}) }, co ? anh.map((a) => a.s) : []); } catch (x) { return hong(x.message === HET_CHO ? 'Máy hết chỗ nên chưa nộp được. Em đừng tắt app, gọi bố mẹ xoá bớt ảnh, video trên iPad rồi nộp lại nhé.' : 'Máy chưa lưu được ảnh. Em thử chụp lại, hoặc nộp không có ảnh.'); }
        xong(d, co, roi);
      };
      const khong = h('button.nut-chu', { type: 'button', onclick: () => hopHoi('Không chụp được ảnh?', 'Không sao, em cứ nộp. Rồi em đưa vở cho bố mẹ xem trực tiếp nhé.', [[anh.length ? 'Chụp tiếp' : 'Chụp lại', null, true], ['Nộp không có ảnh', () => gui(false)]]) }, 'Không chụp được');
      const them = () => h('div.hang-nut', {}, h('button.nut.lon', { type: 'button', onclick: () => mayAnh.click() }, hinh('anh'), 'Chụp trang vở'), phu('Chọn ảnh có sẵn', () => coSan.click()));
      const veAnh = () => (dai && anh.length
        ? man(anh.length < toiDa ? 'Đủ các trang chưa? Đủ rồi thì em nộp nhé.' : 'Đủ sáu trang rồi, em nộp nhé.', h('div.chup-vo', {}, bao1, h('div.cac-trang', {}, anh.map((a, i) => h('figure', {}, h('img.anh-vo', { src: a.s, alt: a.s ? `Trang ${i + 1}` : 'Chưa mở', onclick: () => a.s && moAnh(a.s) }), h('button.nut-tron.bo', { type: 'button', 'aria-label': `Bỏ trang ${i + 1}`, onclick: () => bo(a) }, hinh('dong')), h('figcaption', {}, `Trang ${i + 1}`))),
          anh.length < toiDa ? h('figure', {}, h('button.them', { type: 'button', onclick: () => mayAnh.click() }, hinh('anh'), `Chụp trang ${anh.length + 1}`), h('button.nut-chu', { type: 'button', onclick: () => coSan.click() }, 'Chọn ảnh có sẵn')) : null), mayAnh, coSan), { dang: 'mung', dong: de().hoi, cacNut: [h('span.day'), nutNop] })
        : anh.length ? man('Ảnh có rõ chữ, đủ cả bài chưa? Được rồi thì em nộp nhé.', h('div.chup-vo', {}, bao1, h('img.anh-vo', { src: anh[0].s, alt: 'Ảnh trang vở của em' })), { dang: 'mung', dong: de().hoi, cacNut: [phu('Chụp lại', () => bo(anh[0]), 'anh'), h('span.day'), nutNop] })
        : man(dai ? 'Giờ em chụp từng trang vở để bố mẹ xem.' : 'Giờ em chụp trang vở để bố mẹ xem.', h('div.chup-vo', {}, h('ul.ghi-nho', {}, ['Để vở ở chỗ sáng, đừng để bóng tay che chữ.', dai ? 'Mỗi trang chụp một ảnh, lần lượt từ trang đầu.' : 'Cầm máy thẳng phía trên trang vở, thấy đủ cả bài.', ...(dai && d.tiep ? ['Chụp cả trang em viết hôm trước cho đủ bài.'] : [])].map((t) => h('li', {}, t))), bao1,
          them(), mayAnh, coSan), { dang: 'mung', dong: de().hoi, cacNut: [khong] }));
      veAnh();
    },
  };
  // Đặt hai bài mẫu cạnh nhau: một bài khen chung chung, một bài có chuyện thật
  function soHaiBai() {
    const x = v.hai_bai, tiep = nut('Chụp trang vở', () => { d.hai = 'that'; di('chup'); }, { disabled: true });
    const bai = (k) => h('button.lua.bai-mau', { type: 'button', 'aria-pressed': 'false', onclick: (e) => {
      e.currentTarget.parentNode.querySelectorAll('.lua').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      tiep.disabled = false; tiep.textContent = k === 'that' ? 'Chụp trang vở' : 'Em thêm rồi, chụp thôi';
      noi(k === 'that' ? 'dung' : 'nhac', chu('p', x[k === 'that' ? 'khen' : 'nhac']));
    } }, veHinh({ loai: 'vo', dong: x[k] }));
    man(x.hoi, h('div.hai-bai', {}, bai('chung'), bai('that')), { dang: 'nghi', dong: 'Soát thêm một điều nữa', cacNut: [h('span.day'), tiep] });
  }
  // Em đếm chữ bằng cách nhân: số dòng với số chữ của một dòng. App tính hộ và nói dài hay ngắn
  const soChu = () => (v.dem && d.dem ? Math.round((d.dem[0] || 0) * (d.dem[1] || 0) / 10) * 10 : 0);
  function demChu() {
    const kq = h('p', { role: 'status' }), [it, nhieu] = v.dem;
    const noi1 = () => { const n = soChu(); kq.replaceChildren(chu('span', !n ? `${de().cau ? 'Đoạn văn' : 'Đề'} cần khoảng ${v.dem[2]} chữ. Em đếm số dòng${de().cau ? ' của riêng đoạn ấy' : ''}, rồi đếm chữ của một dòng dài vừa.` : `Khoảng **${n} chữ**. ${n < it ? 'Còn ngắn. Em xem chỗ nào nói vội thì viết thêm một, hai câu.' : n > nhieu ? 'Hơi dài. Em gạch bớt câu nào nói lại ý cũ.' : 'Vừa đủ rồi đấy.'}`)); };
    const o = (ten, i, max) => h('label', {}, ten, h('input', { type: 'number', inputmode: 'numeric', min: '0', max: String(max), value: (d.dem || [])[i] || '', oninput: (e) => { d.dem = d.dem || [0, 0]; d.dem[i] = Math.max(0, Math.min(max, Math.floor(Number(e.target.value) || 0))); luu(); noi1(); } }));
    noi1();
    return h('div.dem-chu', {}, h('div', {}, o('Số dòng', 0, 80), h('b', { 'aria-hidden': 'true' }, '×'), o('Chữ trong một dòng', 1, 30)), kq);
  }
  const ve = () => buoc[d.buoc]();
  ve();
  // Lúc em cúi xuống viết vở thì màn hình không có ai chạm, vẫn tính là đang học, tối đa 20 phút
  return { dung() { luc = 0; roi = true; }, dangViet: () => luc > 0 && Date.now() - luc < 1200000 };
}
