// VIẾT VÀO VỞ, sau các câu hỏi của một ý có "viet": chọn phe -> ghép câu mở đầu -> viết tay -> tự soát -> chụp trang vở.
// Đang ở bước nào đều được lưu lại, vì iPad cũ có thể tắt app lúc mở máy ảnh, và em có thể nghỉ giữa chừng.
import { h, chu, hinh, hopHoi } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { dangXem, kho, luu } from '../kho.js';
import { bao } from '../giong-noi.js';
import { veHinh } from '../hinh-ve.js';
import { anhTrongMay, cat, nop, thuAnh } from '../bai-viet.js';
import { chuBai } from './bai-doc.js';
import GHEP, { cauGhep } from '../dang-cau/ghep-cau.js';

const BUOC = ['chon', 'ghep', 'vo', 'soat', 'chup'], TEN = ['Chọn ý', 'Ghép câu', 'Viết vào vở', 'Tự soát bài', 'Chụp trang vở'];
// Ba câu hỏi lúc chọn ý, bài nào không phải nêu ý kiến thì ghi lại ở "hoi"
const HOI = ['Em chọn ý nào? Chọn ý nào cũng được, miễn là nói được vì sao.', 'Vì sao em nghĩ thế? Em nói to lí do lên, rồi chọn.', 'Em có lí do khác'];
export const dangVietDo = (y) => !dangXem() && !!kho().viet.do && kho().viet.do.y === y;

// kqCau: kết quả các câu hỏi vừa làm, giữ lại để hiện ở màn cuối.  xong(d, có ảnh hay không)
export function manViet(goc, { nd, y, kqCau, thoat, xong }) {
  const v = y.viet, hoi = v.hoi || HOI, ma = `${nd.id}/${y.id}`;
  if (!dangVietDo(ma)) kho().viet.do = { y: ma, buoc: 'chon', kq: kqCau, soat: [] };
  const d = kho().viet.do, de = () => v.de[d.de], phe = () => de().phe[d.phe], li = () => phe().li[d.li];
  let luc = 0, nhac, chan;
  luu();

  const di = (buoc) => { d.buoc = buoc; luu(); ve(); };
  const noi = (lop, ...con) => { nhac.className = 'phan-hoi ' + lop; chan.className = 'chan-bai ' + lop; nhac.replaceChildren(...con); };
  const nut = (ten, lam, tt) => h('button.nut.lon', { type: 'button', onclick: lam, ...tt }, ten);
  const phu = (ten, lam, h1) => h('button.nut-phu', { type: 'button', onclick: lam }, h1 ? hinh(h1) : null, ten);
  const baiTho = () => (de().doc ? chu('p.bai-tho', chuBai(y, de())) : null);
  const nghi = () => hopHoi('Nghỉ một lát?', 'Bài đang viết được giữ nguyên. Lần sau em vào là làm tiếp từ đúng chỗ này.', [['Nghỉ', thoat, true], ['Viết tiếp']]);
  // Khung chung của năm bước: sao la hỏi ở trên, việc phải làm ở giữa, nút ở chân
  function man(hoi, than, { dang = 'noi', dong, cacNut }) {
    const i = BUOC.indexOf(d.buoc);
    nhac = h('div.phan-hoi', { 'aria-live': 'polite' });
    chan = h('footer.chan-bai', {}, nhac, cacNut.length ? h('div.hang-chan', {}, cacNut) : null);
    goc.replaceChildren(h('section.lam-bai.viet-vo', {},
      h('header.dau-bai', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: nghi }, hinh('dong')),
        h('div.thanh', { role: 'img', 'aria-label': `Bước ${i + 1} trên ${BUOC.length}` }, h('span', { style: `width:${((i + 1) / BUOC.length) * 100}%` })), h('span.met', {}, hinh('but'), h('b', {}, TEN[i]))),
      h('div.giua', {}, h('div.cot-cau', {}, h('div.hoi', {}, saoLa(dang), h('div.bong-noi', {}, dong ? h('p.phu', {}, dong) : null, chu('h1.de', hoi))), than)), chan));
  }

  const buoc = {
    chon() {
      const chon = (de1, ds, k, lui) => man(de1, [lui ? baiTho() : null, h('div.cac-lua.dai', {}, ds.map(([ten, i]) => h('button.lua', { type: 'button', onclick: () => { d[k] = i; luu(); buoc.chon(); } }, ten)))],
        { dang: 'nghi', dong: k === 'de' ? `Hôm nay em viết ${v.khung.length} câu` : de().hoi, cacNut: lui && !(d.lai && lui === 'de') ? [phu('Chọn lại', () => { delete d[lui]; luu(); buoc.chon(); }, 'lui')] : [] });
      const lan = (i) => kho().viet.bai.filter((b) => b.y === ma && b.de === i).length;
      if (d.de === undefined) return chon('Em muốn viết về chuyện gì?', v.de.map((x, i) => [x.hoi, i]).sort((a, b) => lan(a[1]) - lan(b[1])), 'de');
      if (d.phe === undefined) return chon(hoi[0], de().phe.map((x, i) => [x.ten, i]), 'phe', 'de');
      if (d.li === undefined) return chon(hoi[1], [...phe().li.map((x, i) => [x.c, i]), [hoi[2], -1]], 'li', 'phe');
      return di(d.li < 0 ? 'vo' : 'ghep');
    },
    ghep() {
      const cau = li(), than = h('div.than-cau');
      let lan = 0, xongCau = false;
      const chinh = nut('Kiểm tra', () => {
        if (xongCau) return di('vo');
        const r = o.cham();
        if (r.nhac) return noi('nhac', chu('p', r.nhac));
        bao(r.dung);
        if (!r.dung && ++lan < 3) { o.thuLai(); chinh.disabled = true; return noi('chua', h('strong', {}, 'Chưa đúng, thử lại nhé'), chu('p', r.vi)); }
        xongCau = true; o.hien(); d.cau = than.querySelector('.dong-ghep').textContent; luu();
        chinh.textContent = 'Mở vở ra viết';
        noi(r.dung ? 'dung' : 'nhac', h('strong', {}, r.dung ? 'Câu này đọc xuôi tai rồi!' : 'Câu ghép xong là thế này'), h('p', {}, 'Em đọc to câu ấy một lần. Lát nữa chép vào vở được luôn.'));
      }, { disabled: true });
      const o = GHEP.ve(than, cau, () => { if (!xongCau) { chinh.disabled = !o.san(); noi(''); } });
      man(v.ghep, than, { dang: 'nghi', dong: de().hoi, cacNut: [phu('Chọn lại', () => { delete d.li; delete d.cau; di('chon'); }, 'lui'), h('span.day'), chinh] });
    },
    vo() {
      const goi = v.goi_y || [], cacGoi = h('ul.goi-y', { 'aria-live': 'polite' });
      let k = 0;
      const bi = goi.length ? phu('Em bí quá', () => { cacGoi.append(chu('li', goi[k++])); if (k >= goi.length) bi.disabled = true; cacGoi.lastChild.scrollIntoView({ block: 'nearest' }); }, 'den') : null;
      luc = Date.now();
      const cu = d.lai && kho().viet.bai.find((b) => b.id === d.lai);
      man('Em viết vào vở nhé. Xong thì quay lại đây.', [
        baiTho(), cu ? h('p.cau-mo', {}, h('span.phu', {}, 'Bố mẹ dặn:'), h('b', {}, cu.nx.loi)) : null, d.cau ? h('p.cau-mo', {}, h('span.phu', {}, 'Câu em vừa ghép, chép vào vở được luôn:'), h('b', {}, d.cau)) : null,
        h('ol.khung-viet', {}, v.khung.map((x) => h('li', {}, h('b.nhan-y', {}, x.ten), h('div', {}, chu('p', x.viec), x.dau ? h('p.phu', {}, `Mở đầu bằng: ${x.dau}`) : null)))), cacGoi],
      { dong: de().hoi, cacNut: [bi, h('span.day'), nut('Em viết xong rồi', () => { luc = 0; di('soat'); })] });
    },
    soat() {
      if (d.soatXong && v.hai_bai && !d.hai) return soHaiBai();
      if (d.soatXong) return di('chup');
      let daNhac = false;
      const o = (x, i) => { const e = h('button.o-soat', { type: 'button', 'aria-pressed': String(!!d.soat[i]), onclick: () => { d.soat[i] = !d.soat[i]; luu(); e.setAttribute('aria-pressed', String(d.soat[i])); } }, h('span.o-tich', {}, hinh('tich')), chu('span', x)); return e; };
      man('Em đọc to cả bài lên một lượt, rồi chạm vào dòng nào em đã làm được.', h('div.cac-soat', {}, v.soat.map(o)), { dang: 'nghi', dong: 'Người viết giỏi nào cũng đọc lại bài mình', cacNut: [h('span.day'), nut('Soát xong', () => {
        if (!daNhac && v.soat.some((_, i) => !d.soat[i])) { daNhac = true; return noi('nhac', h('p', {}, 'Còn dòng chưa đánh dấu. Em sửa ngay trong vở đi, gạch rồi viết lại cũng được. Sửa xong thì chạm "Soát xong" lần nữa.')); }
        d.soatXong = true; luu(); buoc.soat();
      })] });
    },
    async chup() {
      let anh = d.anh ? await anhTrongMay('do') : null;
      const bao1 = h('p.phu', { role: 'status' });
      const nhanAnh = async (e) => {
        const f = e.target.files[0]; e.target.value = '';
        if (!f) return;
        bao1.textContent = 'Đang xử lý ảnh…';
        try { anh = await thuAnh(f); if (!dangXem()) { await cat('do', anh); d.anh = true; luu(); } bao1.textContent = ''; } catch (x) { bao1.textContent = `${x.message || 'Chưa lưu được ảnh.'} Em chụp lại nhé.`; }
        veAnh();
      };
      const mayAnh = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: nhanAnh }), coSan = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: nhanAnh });
      const nutNop = nut('Nộp bài', () => gui(true));
      const gui = async (coAnh) => { nutNop.disabled = true; try { await nop({ y: ma, de: d.de, phe: d.phe, li: d.li, ...(d.lai ? { lai: d.lai } : {}) }, coAnh ? anh : null); xong(d, coAnh); } catch (x) { nutNop.disabled = false; bao1.textContent = 'Máy chưa lưu được ảnh. Em thử chụp lại, hoặc nộp không có ảnh.'; } };
      const khong = h('button.nut-chu', { type: 'button', onclick: () => hopHoi('Không chụp được ảnh?', 'Không sao, em cứ nộp. Rồi em đưa vở cho bố mẹ xem trực tiếp nhé.', [['Chụp lại', null, true], ['Nộp không có ảnh', () => gui(false)]]) }, 'Không chụp được');
      const veAnh = () => (anh
        ? man('Ảnh có rõ chữ, đủ cả bài chưa? Được rồi thì em nộp nhé.', h('div.chup-vo', {}, h('img.anh-vo', { src: anh, alt: 'Ảnh trang vở của em' }), bao1), { dang: 'mung', dong: de().hoi, cacNut: [phu('Chụp lại', () => { anh = null; veAnh(); }, 'anh'), h('span.day'), nutNop] })
        : man('Giờ em chụp trang vở để bố mẹ xem.', h('div.chup-vo', {}, h('ul.ghi-nho', {}, ['Để vở ở chỗ sáng, đừng để bóng tay che chữ.', 'Cầm máy thẳng phía trên trang vở, thấy đủ cả bài.'].map((t) => h('li', {}, t))), bao1,
          h('div.hang-nut', {}, h('button.nut.lon', { type: 'button', onclick: () => mayAnh.click() }, hinh('anh'), 'Chụp trang vở'), phu('Chọn ảnh có sẵn', () => coSan.click())), mayAnh, coSan), { dang: 'mung', dong: de().hoi, cacNut: [khong] }));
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
  const ve = () => buoc[d.buoc]();
  ve();
  // Lúc em cúi xuống viết vở thì màn hình không có ai chạm, vẫn tính là đang học, tối đa 20 phút
  return { dung() { luc = 0; }, dangViet: () => luc > 0 && Date.now() - luc < 1200000 };
}
