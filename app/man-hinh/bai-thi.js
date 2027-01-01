// BÀI THI CUỐI NÚI: 20 câu trộn từ mọi chặng, mỗi câu 0,5 điểm. Làm như thi thật: không gợi ý, chưa báo đúng sai,
// bỏ qua hay quay lại câu nào cũng được. Nộp bài rồi mới chấm điểm và xem lời giải.
import { h, chu, hinh, hopHoi } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { baiDo, dangXem, gomLuu, homNay, kho, luuBaiDo, ngayISO } from '../kho.js';
import { chuDiem, diemThi, mach, taiChang, timCau } from '../hoc-lieu.js';
import { taoCau, tron } from '../tao-cau.js';
import { moiDap } from '../cau-chu.js';
import { demGio, ghiCau, lanGap } from '../lich-on.js';
import { MET, cauCua, danTron, deBai, deDenKho, lanNhom, layBaiNghe, layTheoKhung, lopCau, napTieng } from './luot-hoc.js';
import { dungMau } from '../giong-noi.js';
import { khungNghe } from '../nghe.js';
import { kemBai, veBai, quenCho } from './bai-doc.js';
import { khoangNhom, manNghe, vaBaiNghe } from './bai-nghe.js';
import { manKetQua } from './ket-qua.js';
import DANG from '../dang-cau/index.js';

const LOAI = [
  [10, 'Điểm 10 tuyệt đối!', 'Em làm đúng cả những câu khó nhất.'],
  [8, 'Loại Giỏi, em chắc tay lắm', 'Xem lại mấy câu sai, lần sau nhắm điểm 10 nhé.'],
  [6.5, 'Loại Khá, làm tốt lắm', 'Ôn thêm những phần dưới đây là lên loại Giỏi.'],
  [5, 'Em đã đạt', 'Nền đã có rồi. Ôn lại những phần dưới đây, lần sau điểm sẽ cao hơn.'],
  [0, 'Lần này chưa đạt, mình ôn thêm nhé', 'Bài thi chỉ cho em biết cần ôn phần nào. Học lại những phần dưới đây rồi thi lại, em sẽ gặp câu khác.'],
];

// Các câu của một bài đọc trong đề: mức nào đủ câu nhìn vào bài thì chỉ lấy câu ấy
export const layMotBai = (bai, khung) => layTheoKhung(tron(bai.filter(({ cau }) => cau.doc || bai.filter((x) => x.cau.doc && x.cau.muc === cau.muc).length < khung[cau.muc - 1])), khung);

// Ra đề theo khung "de" trong file bài thi. Câu ít gặp được lấy trước, câu gặp lại thì đổi số hoặc đổi đề.
// Hàng có "mot": chọn một ý trong "tu" (một bài đọc) rồi hỏi mấy câu liền về bài ấy, mức nào thiếu mới lấy câu không cần bài đọc và xếp nó vào phần đầu đề; các hàng khác không lấy câu phải nhìn vào bài đọc
// Hàng có "nghe": 1 thì lấy trọn một bài nghe nhiều câu trong "tu", nằm đầu đề như đề thật
export async function chonDe(m) {
  const ds = [], baiDoc = [], baiNghe = [];
  for (const r of (await taiChang(m.thi.id)).de) {
    const nguon = [];
    for (const t of r.tu) { const [id, idY] = t.split('/'), c = await taiChang(id); c.y.filter((y) => !idY || y.id === idY).forEach((y) => nguon.push(...cauCua(c, y))); }
    if (r.nghe) { baiNghe.push(...layBaiNghe(nguon, r.nghe, [], tron)[0]); continue; }
    if (!r.mot) { ds.push(...layTheoKhung(tron(nguon.filter((x) => !x.cau.doc)), r.cau)); continue; }
    const gap = (y) => nguon.reduce((t, x) => t + (x.y === y ? lanGap(x.ma) : 0), 0), y = tron([...new Set(nguon.map((x) => x.y))]).sort((a, b) => gap(a) - gap(b))[0];
    const lay = layMotBai(nguon.filter((x) => x.y === y), r.cau);
    ds.push(...lay.filter((x) => !x.cau.doc)); baiDoc.push(...deDenKho(tron(lay.filter((x) => x.cau.doc))));
  }
  const gapNghe = (x) => lanNhom(baiNghe.filter((z) => z.y === x.y && z.cau.nhom === x.cau.nhom));
  return [...baiNghe, ...deDenKho(tron(ds)), ...baiDoc].map((x) => ({ ...x, cau: taoCau(x.cau, x.cau.nhom ? gapNghe(x) : lanGap(x.ma), x.ma) }));
}

// Câu sai thì nói rõ sai ở đâu, để lúc xem lại em biết mình đã trả lời gì
export function saiO({ cau, nho }, r) {
  if (r.nhac) return cau.cau_goc && /chưa trọn/.test(r.nhac) ? 'Câu này em viết chưa hết.' : r.nhac;
  if (cau.dang === 'chon') return r.vi;
  if (cau.cau_goc) return r.vi || 'Em đọc đáp án bên trên, so từng chữ với câu của em.';
  if (cau.dang === 'go-chu') return `Em viết “${nho.trim()}”, còn đáp án là **${moiDap(cau)[0]}**.`;
  if (cau.dang === 'dien-khung') return `Em điền đúng ${nho.o.filter((x, i) => x === cau.dap[i]).length} trên ${cau.dap.length} chỗ trống.`;
  if (cau.dang === 'dung-sai') return `Em làm đúng ${nho.filter((x, i) => x === cau.cac_y[i].dung).length} trên ${cau.cac_y.length} ý, câu này phải đúng cả ${cau.cac_y.length} ý mới có điểm.`;
  if (cau.dang === 'xep-chu') return `Em xếp thành “${nho.xep.map((i) => cau.tu[i]).join('')}”.`;
  if (cau.trong_cau) return (cau.vi || [])[nho] || `Em chọn chỗ ${'ABCDE'[nho]}, còn chỗ sai là ${'ABCDE'[cau.sai]}.`;
  if (cau.dang === 'tim-loi') return `Em chọn dòng ${nho + 1}, còn dòng sai là dòng ${cau.sai + 1}.`;
  if (cau.dang === 'ghep') return `Em ghép đúng ${Object.keys(nho.noi).filter((t) => nho.noi[t] === +t).length} trên ${cau.cap.length} cặp.`;
  return '';
}

// Bài đang làm dở. Câu nào nay không còn trong kho bài thì bỏ, ra đề mới
async function lamTiep(m) {
  const b = baiDo(m.id);
  if (!b) return null;
  const hang = await Promise.all(b.hang.map(async (x) => { const c = await timCau(x.ma); return c && { ...c, ...x }; }));
  return hang.every(Boolean) ? { vt: b.vt, hang } : null;
}

// Mỗi câu trong hang: { ma, cau, y, chang, nho: bài em đang làm, du: đã trả lời đủ chưa }, chấm xong có thêm dung và vi
export async function manThi(goc, idMach) {
  const m = mach.find((x) => x.id === idMach && x.thi);
  if (!m) throw new Error('Ngọn núi này chưa có bài thi.');
  const cu = await lamTiep(m), hang = cu ? cu.hang : await chonDe(m), n = hang.length, gio = demGio();
  await napTieng(hang); vaBaiNghe(hang);
  hang.forEach((x) => { if (x.y.bai && x.y.bai.phan) quenCho(x.y.bai); });      // vừa học hay vừa xem lại bài này thì vào thi vẫn đọc từ phần 1
  let vt = 0, o = null, diem = null, daLam = !!cu, nhomMo = null;      // nhomMo: bài nghe nhiều câu đang mở
  const veNha = () => { location.hash = '#/'; };
  const chuaLam = () => hang.map((x, i) => (x.du ? 0 : i + 1)).filter(Boolean);
  const giu = () => { if (daLam && diem === null) luuBaiDo({ mach: m.id, vt, hang: hang.map(({ ma, cau, nho, du }) => ({ ma, cau, nho, du })) }); };

  const giua = h('div.giua'), chan = h('footer.chan-bai');
  const so = hang.map((_, i) => h('button', { type: 'button', onclick: () => mo(i) }, String(i + 1)));
  const phai = h('div.goc-thi', {}, h('button.nut-phu', { type: 'button', onclick: hoiNop }, 'Nộp bài'));
  const dau = h('header.dau-bai.dau-thi', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: hoiThoat }, hinh('dong')), h('div.dai-cau', { role: 'group', 'aria-label': 'Các câu trong bài' }, so), phai), man = h('section.lam-bai');

  function veDai() {
    hang.forEach((x, i) => {
      so[i].className = diem !== null ? (x.dung ? 'dung' : 'sai') : x.du ? 'xong' : '';
      so[i].setAttribute('aria-label', `Câu ${i + 1}, ${diem !== null ? (x.dung ? 'đúng' : 'sai') : x.du ? 'đã làm' : 'chưa làm'}`);
      if (i === vt || (nhomMo && i >= nhomMo.a && i <= nhomMo.b)) so[i].setAttribute('aria-current', 'true'); else so[i].removeAttribute('aria-current');
    });
  }

  // Một bài nghe, mấy câu cùng màn
  function moNghe(a, c, i) {
    vt = i;
    const ds = hang.slice(a, c + 1), xem = diem !== null, cuoi = c === n - 1, dung = ds.filter((x) => x.dung).length;
    nhomMo = { a, b: c, ...manNghe(ds, { ten: 'Bài nghe', so: (x) => hang.indexOf(x) + 1, xem, doi: (x) => { vt = hang.indexOf(x); daLam = true; veDai(); giu(); } }) };
    giua.replaceChildren(nhomMo.cot); man.className = 'lam-bai' + (nhomMo.phim ? ' co-ban-phim' : ''); man.replaceChildren(dau, giua, nhomMo.phim, chan); giua.scrollTop = 0; nhomMo.nhin(i - a);
    chan.className = 'chan-bai' + (!xem ? '' : dung === ds.length ? ' dung' : ' chua');
    chan.replaceChildren(xem ? h('div.phan-hoi.' + (dung === ds.length ? 'dung' : 'chua'), {}, h('strong', {}, `Đúng ${dung} trên ${ds.length} câu`)) : '',
      h('div.hang-chan', {}, a ? h('button.nut-phu', { type: 'button', onclick: () => mo(a - 1) }, 'Câu trước') : null, h('span.day'),
        h('button.nut.lon', { type: 'button', onclick: () => (!cuoi ? mo(c + 1) : xem ? veNha() : hoiNop()) }, !cuoi ? 'Câu tiếp' : xem ? 'Về bản đồ' : 'Nộp bài')));
    veDai(); giu();
  }
  function mo(i) {
    const g = khoangNhom(hang, i);
    if (g && nhomMo && nhomMo.a === g[0]) { vt = i; nhomMo.nhin(i - g[0]); veDai(); return giu(); }      // vẫn bài nghe ấy thì đừng dựng lại, kẻo ngắt tiếng
    dungMau(); nhomMo = null;
    if (g) return moNghe(...g, i);
    vt = i;
    const x = hang[i], { cau } = x, xem = diem !== null, cuoi = i === n - 1, than = h('div.than-cau'), bai = cau.doc ? veBai(x.y.bai, xem ? cau.doc : []) : null;      // đang thi thì không mở sẵn phần có câu trả lời, em tự lật mà tìm
    o = DANG[cau.dang].ve(than, xem ? cau : { ...cau, thi: true }, () => { x.nho = o.lay(); x.du = o.san(); daLam = true; veDai(); giu(); }, x.nho);
    x.nho = o.lay();        // nhớ luôn chỗ của từng ô, quay lại thì ô nào vẫn ở chỗ ấy
    if (xem) o.hien(x.dung);
    giua.replaceChildren(h('div.cot-cau' + lopCau(cau), {},
      deBai(saoLa(!xem ? 'nghi' : x.dung ? 'mung' : 'dong-vien'), `Câu ${i + 1}${x.cau.muc === 3 ? ', nâng cao' : ''}${xem ? `: ${x.y.ten}` : ''}`, cau),
      cau.nghe ? khungNghe(cau.nghe, { hien: xem }).khung : null, than,
      !xem && cau.toi_gian ? h('p.dan-do', {}, 'Nhớ viết phân số ở dạng tối giản.') : null,
      xem && cau.giai ? h('div.o-loi-giai', {}, h('h2', {}, 'Lời giải'), h('ol.loi-giai', {}, cau.giai.map((g) => chu('li', g)))) : null));
    man.className = 'lam-bai' + (bai ? ' co-bai' : '');
    man.replaceChildren(dau, kemBai(bai, giua), chan);
    if (!xem && m.chang[0].lop > 8) giua.querySelector('.bong-noi').append(danTron(cau));
    if (bai && xem) bai.sang(cau.doc);
    giua.scrollTop = 0;
    chan.className = 'chan-bai' + (!xem ? '' : x.dung ? ' dung' : ' chua');
    chan.replaceChildren(
      xem ? h('div.phan-hoi.' + (x.dung ? 'dung' : 'chua'), {}, h('strong', {}, x.dung ? 'Đúng rồi' : x.du ? 'Câu này em làm sai' : 'Câu này em chưa làm'), x.vi ? chu('p', x.vi) : null) : '',
      h('div.hang-chan', {}, i ? h('button.nut-phu', { type: 'button', onclick: () => mo(i - 1) }, 'Câu trước') : null, h('span.day'),
        h('button.nut.lon', { type: 'button', onclick: () => (!cuoi ? mo(i + 1) : xem ? veNha() : hoiNop()) }, !cuoi ? 'Câu tiếp' : xem ? 'Về bản đồ' : 'Nộp bài')));
    veDai(); giu();
  }

  function hoiThoat() {
    if (!daLam || diem !== null || dangXem()) return veNha();
    hopHoi('Nghỉ giữa chừng?', 'Bài thi được giữ nguyên, lần sau em vào làm tiếp.', [['Nghỉ', veNha, true], ['Làm tiếp']]);
  }
  function hoiNop() {
    const thieu = chuaLam();
    if (!thieu.length) hopHoi('Nộp bài nhé?', `Em đã làm đủ ${n} câu. Nộp rồi thì không sửa được nữa.`, [['Xem lại đã', null, true], ['Nộp bài', nop]]);
    else hopHoi('Còn câu chưa làm', `${thieu.length > 8 ? `Em còn ${thieu.length} câu chưa làm` : `Em chưa làm câu ${thieu.join(', ')}`}. Nộp bây giờ thì những câu ấy không có điểm.`, [['Vẫn nộp', nop, true], ['Làm nốt', () => mo(thieu[0] - 1)]]);
  }

  function nop() {
    const metDau = kho().met, truoc = diemThi(m) || { cao: 0, ds: [] };
    let dung = 0;
    // Chấm và ghi một mạch, lưu chắc rồi mới bỏ bài dở. Máy hết chỗ thì mọi thứ như chưa nộp
    const duoc = gomLuu(() => {
      for (const x of hang) {
        const r = x.du ? DANG[x.cau.dang].ve(h('div'), x.cau, () => {}, x.nho).cham() : { dung: false };
        x.dung = r.dung; x.vi = r.dung || !x.du ? '' : saiO(x, r);
        ghiCau(x.ma, x.dung);
      }
      dung = hang.filter((x) => x.dung).length;
      const met = dung * MET.ngay, nay = homNay();
      diem = (dung * 10) / n;
      kho().met += met; nay.met += met; nay.luot++;
      kho().thi[m.id] = { cao: Math.max(truoc.cao, diem), ds: [...truoc.ds, { ngay: ngayISO(), diem }].slice(-20) };
    }, true);
    if (!duoc) { diem = null; giu(); return hopHoi('Máy hết chỗ nên chưa lưu được bài', 'Em đừng tắt app. Bài em làm vẫn còn đây, em gọi bố mẹ xoá bớt ảnh, video trên iPad rồi bấm Nộp lại nhé.', [['Đóng', null, true], ['Nộp lại', nop]]); }
    gio.dung(); dungMau(); nhomMo = null;
    phai.replaceChildren(h('span.met', {}, `${chuDiem(diem)} điểm`));
    // Sai nhiều ở chặng nào thì nhắc chặng ấy trước
    const sai = new Map();
    hang.filter((x) => !x.dung).forEach((x) => { const ten = x.chang.id === m.thi.id ? x.y.ten : x.chang.ten; sai.set(ten, [...(sai.get(ten) || []), x]); });
    const [, tieuDe, loiNhan] = LOAI.find(([tu]) => diem >= tu);
    manKetQua(goc, { metDau, dau: h('p.diem-thi', {}, h('b', {}, chuDiem(diem)), h('span', {}, 'điểm')), vui: diem === 10, tieuDe,
      loiNhan: truoc.ds.length && diem > truoc.cao ? `Cao hơn mọi lần trước. ${loiNhan}` : loiNhan, dung: [dung, n, 'câu đúng'],
      xemLai: [...sai].sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([ten, ds]) => `**${ten}**, sai ${ds.length} câu: ${ds[0].y.ghi_nho[0]}`),
      nut: [h('button.nut.lon', { type: 'button', onclick: () => { goc.replaceChildren(man); mo(Math.max(0, hang.findIndex((x) => !x.dung))); } }, 'Xem lại bài'), h('button.nut.lon.vien', { type: 'button', onclick: veNha }, 'Về bản đồ')] });
  }

  goc.replaceChildren(man);
  mo(cu ? cu.vt : 0);
  return { dung() { gio.dung(); dungMau(); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); } };
}
