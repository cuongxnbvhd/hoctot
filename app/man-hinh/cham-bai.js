// BỐ MẸ CHẤM BÀI VIẾT TAY: ảnh trang vở bên trái; đáp án mẫu, các mục Đạt / Chưa, lời nhận xét soạn sẵn bên phải.
// Bài thơ em tự làm (viet.khong_cham) thì không có mục chấm, không điểm: bố mẹ đọc rồi gửi một lời, có câu khen, câu hỏi soạn sẵn.
// Mở được ở máy của bố mẹ, hoặc ngay trên máy của con trong trang Phụ huynh.
import { h, chu, hinh } from '../dom.js';
import { saoLa } from '../nhan-vat.js';
import { dangXem, kho } from '../kho.js';
import { veHinh } from '../hinh-ve.js';
import { cachDay } from '../dong-bo.js';
import { chuDiem } from '../hoc-lieu.js';
import { baiCho, diemBai, guiNhanXet, layAnh, nhanXet, soTrang, soanLoi, tongDiem } from '../bai-viet.js';
import { boDo, giuDo, layDo } from '../cham-do.js';
import { chuBai } from './bai-doc.js';
import { manChamKt } from './cham-kt.js';
import { deCua, moAnh, moNhanXet, tenDe } from './nhan-xet.js';

const chuNgay = (d) => `${d.getDate()}/${d.getMonth() + 1}`, chuThang = (d) => `Tháng ${d.getMonth() + 1}${d.getFullYear() === new Date().getFullYear() ? '' : ` năm ${d.getFullYear()}`}`;
let thangMo = null;      // tháng nào đang mở ở danh sách bài đã chấm

// Mở bài chờ lâu nhất để chấm. Hết bài chờ thì quay về
export const chamTiep = (goc, veLai) => (baiCho().length ? manCham(goc, baiCho()[0], veLai).catch(veLai) : veLai());

// MỤC "BÀI VIẾT" của trang phụ huynh: bài chờ chấm nằm trên, bài cũ trước; bài đã chấm gom theo tháng, chạm vào tháng mới mở
export async function mucBaiViet({ goc, veLai }) {
  const ds = (await Promise.all(kho().viet.bai.map(async (b) => ({ b, d: new Date(b.luc), nx: nhanXet(b), ...(await deCua(b).catch(() => ({}))) })))).filter((x) => x.de);
  if (!ds.length) return [h('section.rong', {}, h('div.chua-co', {}, saoLa('chao'), h('p', {}, 'Con chưa nộp bài viết nào. Bài viết tay nằm trong môn Văn, môn Tiếng Anh và Toán lớp 9, con nộp là bố mẹ thấy ở đây.')))];
  const toanTho = (cac) => cac.every((x) => x.viet.khong_cham), cho = ds.filter((x) => !x.nx), xong = ds.filter((x) => x.nx).reverse(), thang = [...new Set(xong.map((x) => chuThang(x.d)))];
  const hang = (x, phu, nut) => h('li', {}, h('span', {}, h('b', {}, tenDe(x.de)), h('span.phu', {}, phu)), nut);
  const theCho = h('section.rong.bai-cho', {}, h('h2', {}, cho.length ? `${toanTho(cho) ? 'Chờ bố mẹ đọc' : 'Chờ chấm'}: ${cho.length} bài` : `Không còn bài nào chờ ${toanTho(ds) ? 'bố mẹ' : 'chấm'}`), cho.length ? h('ul.ds-bai', {}, cho.map((x) => hang(x, `${x.b.lai ? 'Bài viết lại, nộp' : 'Nộp'} ${cachDay(x.b.luc)}`, h('button.nut.diu', { type: 'button', onclick: () => manCham(goc, x.b, veLai) }, x.viet.khong_cham ? 'Đọc thơ' : 'Chấm')))) : h('p.phu', {}, 'Con nộp bài mới thì bài hiện ở đây.'));
  if (!xong.length) return [theCho];
  if (!thang.includes(thangMo)) thangMo = thang[0];
  const cacThang = h('ul.cac-thang'), ve = () => cacThang.replaceChildren(...thang.map((t) => {
    const cua = xong.filter((x) => chuThang(x.d) === t), mo = t === thangMo;
    return h('li' + (mo ? '.mo' : ''), {}, h('button.hang-thang', { type: 'button', 'aria-expanded': String(mo), onclick: () => { thangMo = mo ? '' : t; ve(); } }, h('b', {}, t), h('span.phu', {}, `${cua.length} bài`), hinh('xuong')),
      mo ? h('ul.ds-bai', {}, cua.map((x) => { const dat = x.nx.dat.filter(Boolean).length, tong = x.nx.dat.length, diem = diemBai(x.viet, x.nx.dat); return hang(x, `Ngày ${chuNgay(x.d)}, ${x.nx.lai ? 'đã bảo viết lại' : x.viet.khong_cham ? 'đã nhắn lại cho con' : diem !== null ? `${chuDiem(diem)} trên ${chuDiem(tongDiem(x.viet))} điểm` : dat === tong ? 'đạt đủ các mục' : `đạt ${dat} trên ${tong} mục`}`, h('button.nut-phu', { type: 'button', onclick: () => moNhanXet(x.b, false) }, 'Xem lại')); })) : null);
  }));
  ve();
  return [theCho, h('section.rong', {}, h('h2', {}, `${toanTho(xong) ? 'Đã đọc' : 'Đã chấm'}: ${xong.length} bài`), tomTat(xong), cacThang)];
}
// Nhìn lại các bài đã chấm: mục nào con hay thiếu (8 bài gần đây), chữ nào hay sai
function tomTat(xong) {
  const thieu = {}, gan = xong.filter((x) => !x.kt && !x.viet.khong_cham).slice(0, 8);      // bài kiểm tra đã có bảng điểm riêng, bài thơ thì không chấm
  gan.forEach((x) => x.viet.muc.forEach((m, i) => { if (x.nx.dat[i] === false) thieu[m.ten] = (thieu[m.ten] || 0) + 1; }));
  const [ten, n] = Object.entries(thieu).sort((a, b) => b[1] - a[1])[0] || [], chu = [...new Set(xong.flatMap((x) => (x.nx.sai || []).map(([, dung]) => dung)))].slice(0, 5);
  return n > 1 || chu.length ? h('div.tom-tat', {}, n > 1 ? h('p', {}, h('b', {}, 'Con hay thiếu: '), `mục ${ten}, ${n} trong ${gan.length} bài gần đây.`) : null, chu.length ? h('p', {}, h('b', {}, 'Chữ hay viết sai: '), `${chu.join(', ')}.`) : null) : null;
}

// Ba mức chấm một mục, và hàng nút chọn một, dùng chung với cham-kt.js
export const LUA = [['Đạt', true], ['Một nửa', 0.5], ['Chưa', false]];
export const chonMot = (ds, chon, san) => h('div.chon-mot', {}, ds.map((t, i) => h('button.nut-phu', { type: 'button', 'aria-pressed': String(i === san), onclick: (e) => { e.currentTarget.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); chon(i); } }, t)));
// Khung ảnh các trang vở của một bài, chạm vào thì xem to
export function khungAnh(b) {
  const khung = h('div.khung-anh'), xa = dangXem();
  async function veAnh() {
    if (!b.anh) return khung.replaceChildren(h('p', {}, 'Bài này không có ảnh. Con viết trong vở, bố mẹ mở vở ra xem nhé.'));
    khung.replaceChildren(h('p.phu', { role: 'status' }, 'Đang mở ảnh trang vở…'));
    let vi = '';
    const cac = [], thieu = [];      // trang nào chưa mở được thì nói, vẫn hiện các trang còn lại
    for (let i = 0; i < soTrang(b); i++) try { const s = await layAnh(b, i); if (s) cac.push(s); else thieu.push(i + 1); } catch (e) { thieu.push(i + 1); vi = e.message; }
    const a = cac[0];
    if (soTrang(b) > 1 && a) khung.replaceChildren(h('div.hang-anh', {}, cac.map((s, i) => h('button', { type: 'button', 'aria-label': `Phóng to trang ${i + 1}`, onclick: () => moAnh(s) }, h('img', { src: s, alt: `Trang ${i + 1}` })))), h('p.phu', {}, thieu.length ? `Trang ${thieu.join(', ')} chưa mở được. Bố mẹ xem trong vở của con, hoặc lát nữa thử lại.` : `${cac.length} trang. Chạm vào trang nào để xem to.`), thieu.length ? h('button.nut-phu', { type: 'button', onclick: veAnh }, 'Thử lại') : '');
    else if (a) khung.replaceChildren(h('button.anh-vo', { type: 'button', 'aria-label': 'Phóng to trang vở', onclick: () => moAnh(a) }, h('img', { src: a, alt: 'Trang vở của con' })), h('p.phu', {}, 'Chạm vào ảnh để xem to.'));
    else khung.replaceChildren(h('p', {}, `Chưa mở được ảnh. ${b.gui || !xa ? vi : 'iPad của con chưa gửi ảnh lên, có thể đang mất mạng.'}`), h('button.nut-phu', { type: 'button', onclick: veAnh }, 'Thử lại'));
  }
  veAnh();
  return khung;
}

// Bài mẫu chưa đủ điểm, kèm vì sao, để bố mẹ có cái mà so
export const mauYeu = (y, tren, ten = `Bài chỉ được ${chuDiem(y.diem)} trên ${chuDiem(tren)} điểm, và vì sao`) => h('details.doan-mau', {}, h('summary', {}, ten), h('div.bai-doc-mau', {}, y.bai.map((x) => chu('p', x))), h('ul.vi-sao', {}, y.vi.map((x) => chu('li', x))));

// Ô ghi chữ con viết sai, hôm sau app hỏi lại con. lay: mọi dòng đang có;  du: những dòng đã ghi đủ cả hai ô
export function oChuSai(san, giu) {
  const cacChu = h('div.cac-chu'), them = (x = []) => { const o = (ten, i) => h('input', { type: 'text', maxlength: '30', 'aria-label': ten, placeholder: ten, autocapitalize: 'none', autocomplete: 'off', value: x[i] || '', oninput: () => giu() }); if (cacChu.children.length < 5) cacChu.append(h('div', {}, o('Con viết', 0), o('Viết đúng', 1))); };
  (san && san.length ? san : [[]]).forEach(them);
  const lay = () => [...cacChu.children].map((d) => [...d.querySelectorAll('input')].map((x) => x.value.trim()));
  return { lay: () => lay().filter(([x, y]) => x || y), du: () => lay().filter(([x, y]) => x && y),
    khung: [h('p.phu', {}, 'Có chữ sai chính tả thì ghi vào đây, hôm sau app hỏi lại con. Không có thì bỏ trống.'), cacChu, h('button.nut-chu', { type: 'button', onclick: () => them() }, 'Thêm một chữ')] };
}
// Bài môn Văn mà đề hỏi tới, gập sẵn
export const docLai = (ten, s) => h('details.doc-lai', {}, h('summary', {}, ten), chu('p.bai-tho', s));

async function manCham(goc, b, veLai, vuaXong = false) {
  const cua = await deCua(b), tiepTheo = () => { const tiep = baiCho()[0]; if (tiep) manCham(goc, tiep, veLai, true).catch(veLai); else veLai(); };      // còn bài chờ thì mở luôn bài kế tiếp
  if (cua.kt) return manChamKt(goc, b, cua, veLai, tiepTheo, vuaXong);
  const { y, viet, de, phe, phan } = cua, nho = layDo(b, viet.muc.length) || {}, dat = nho.dat || viet.muc.map(() => null), xa = dangXem(), con = baiCho().length;
  const toan = viet.toan, tho = viet.khong_cham;      // bài Toán, bài thơ không chấm chữ viết
  let soChu = toan || tho ? 1 : nho.chu ?? null, tuSua = !!tho || typeof nho.loi === 'string', lai = !!nho.lai, dangGui = false;
  const loi = h('textarea', { id: 'loi-nx', rows: '4', oninput: () => { tuSua = true; if (tho) doi(); giu(); } }), bao = h('p.bao-loi-dn', { role: 'alert' });
  const nutGui = h('button.nut.lon', { type: 'button', disabled: true, onclick: gui });
  const oDiem = h('b'), coDiem = diemBai(viet, dat) !== null;
  const doi = () => { oDiem.textContent = `${chuDiem(diemBai(viet, dat) || 0)} / ${chuDiem(tongDiem(viet))}`; const du = dat.every((x) => x !== null) && soChu !== null; nutGui.textContent = lai ? `${xa ? 'Gửi' : 'Lưu'}, bảo con ${toan ? 'làm' : 'viết'} lại` : tho && !loi.value.trim() ? 'Nhắn cho con một câu đã' : xa ? 'Gửi cho con' : tho ? 'Lưu lời nhắn' : 'Lưu nhận xét'; if (!tuSua) loi.value = lai || dat.some((x) => x !== null) ? soanLoi(viet, dat, soChu, lai) : ''; nutGui.disabled = dangGui || (!(tho ? loi.value.trim() : du) && !lai); cauSan.forEach((b) => b.setAttribute('aria-pressed', String(coCau(b.textContent)))); };
  // Bài thơ: chạm vào câu soạn sẵn thì câu ấy vào lời nhắn, chạm lần nữa thì bỏ ra. Câu bố mẹ đã sửa vài chữ (còn bốn tiếng đầu hoặc bốn tiếng cuối)
  // vẫn tính là đang có: không thêm câu gốc vào nữa, cũng không tự xoá chữ của bố mẹ, chỉ đưa con trỏ tới ô lời nhắn. Câu bảo viết lại cũng theo cách ấy
  const coCau = (c) => { const t = c.split(' '); return [t.slice(0, 4), t.slice(-4)].some((x) => loi.value.includes(x.join(' '))); };
  const them = (c) => { if (!coCau(c)) loi.value = `${loi.value.trim()} ${c}`.trim(); }, bo = (c) => { loi.value = loi.value.replace(c, ' ').replace(/ {2,}/g, ' ').trim(); };
  const cauSan = !tho ? [] : [...tho.khen, ...tho.hoi].map((c) => h('button.nut-phu.cau-san', { type: 'button', onclick: () => { if (loi.value.includes(c)) bo(c); else if (coCau(c)) loi.focus(); else them(c); doi(); giu(); } }, c)), cauLai = tho && soanLoi(viet, dat, soChu, true);
  const chuSai = oChuSai(nho.sai, () => giu());
  const giu = () => giuDo({ id: b.id, dat, chu: soChu, sai: chuSai.lay(), lai, loi: tuSua ? loi.value : null }), chon = (lam) => (k) => { lam(k); doi(); giu(); };
  if (tuSua) loi.value = nho.loi || '';

  async function gui() {
    dangGui = nutGui.disabled = true; bao.textContent = '';
    const sai = chuSai.du();
    try { await guiNhanXet(b, { luc: new Date().toISOString(), dat, chu: soChu, sai, loi: loi.value.trim() || soanLoi(viet, dat, soChu, lai), ...(lai ? { lai } : {}) }); } catch (e) { bao.textContent = `Chưa ${xa ? 'gửi' : 'lưu'} được. ${e.message}`; dangGui = false; doi(); return; }
    boDo(b); tiepTheo();
  }
  doi();
  // Mục 0,25 điểm không chia đôi được, mục không có điểm cũng vậy
  const nutCham = (m, i) => { const ds = !m.diem || m.diem === 0.25 ? LUA.filter(([, v]) => v !== 0.5) : LUA; return chonMot(ds.map(([t]) => t), chon((k) => { dat[i] = ds[k][1]; }), ds.findIndex(([, v]) => v === dat[i])); };
  const cu = b.lai && kho().viet.bai.find((x) => x.id === b.lai), dan = cu && nhanXet(cu);
  goc.replaceChildren(h('section.phu-huynh.cham-bai', {},
    h('header', {}, h('button.nut-tron', { type: 'button', 'aria-label': 'Quay lại', onclick: veLai }, hinh('lui')), h('div', {}, h('h1', {}, `${toan ? 'Bài làm' : 'Bài viết'} của ${kho().ten}`), h('p.phu', { role: 'status' }, `${vuaXong ? (xa ? 'Đã gửi bài trước. ' : 'Đã lưu bài trước. ') : ''}${con > 1 ? `Còn ${con} bài chờ ${tho ? 'bố mẹ đọc' : 'chấm'}.` : vuaXong ? 'Đây là bài cuối.' : ''}`))),
    h('div.hai-cham', {},
      h('div', {}, h('section', {}, h('p.phu', {}, 'Đề bài'), h('h2', {}, de.hoi), toan ? chu('p.de-toan', de.doc) : de.doc ? (phan ? docLai('Đọc bài trong đề', chuBai(y, de)) : chu('p.bai-tho', chuBai(y, de))) : null, de.phe.length > 1 ? h('p', {}, 'Con chọn: ', h('b', {}, phe.ten)) : null, phan && b.li && b.li.length ? h('p', {}, 'Hai ý con định viết: ', h('b', {}, b.li.map((i) => phe.li[i].c).join('; '))) : null, b.dem ? h('p', {}, 'Con đếm được khoảng ', h('b', {}, `${b.dem} chữ`), '.') : null, dan ? h('p.phu', {}, `Đây là bài ${toan ? 'làm' : 'viết'} lại. Lần trước bố mẹ dặn: ${dan.loi}`) : null, khungAnh(b))),
      h('div', {},
        coDiem ? h('section', {}, h('div.tong-diem', {}, h('span', {}, toan ? 'Điểm bài làm' : 'Điểm bài viết'), oDiem), h('p.phu', {}, toan ? 'App tự cộng theo các ô bên dưới. Mỗi bước chấm riêng, như thầy cô chấm bài thi.' : `App tự cộng theo các ô bên dưới, ${tongDiem(viet) === 4 ? 'thang 4 điểm như phần viết trong đề kiểm tra' : `thang ${chuDiem(tongDiem(viet))} điểm như trong đề thi`}.`)) : null,
        h('section', {}, h('h2', {}, tho ? `Bài thơ mẫu: ${phe.ten}` : phan && !toan ? 'Bài mẫu' : 'Đáp án mẫu'), tho ? h('div.tho-mau', {}, veHinh({ loai: 'vo', dong: phe.mau[0] })) : phan ? h('div.cac-mau', {}, phan.map((p, i) => h('details.doan-mau', { open: phan.length === 1 }, h('summary', {}, p.ten, de.cau ? chu('span.cau-hoi', de.cau[i]) : null), veHinh({ loai: 'vo', dong: phe.mau[i], nhan: p.khung.map((x) => x.ten) })))) : veHinh({ loai: 'vo', dong: phe.mau, nhan: viet.khung.map((x) => x.ten) }), h('p.phu', {}, toan ? 'Con làm cách khác mà đúng thì vẫn được đủ điểm. Lỡ tính nhầm một chỗ thì chỉ trừ ở bước ấy, bước sau làm đúng cách vẫn có điểm.' : tho ? 'Để bố mẹ biết đề này có thể viết thế nào thôi, không phải để so. Thơ của con khác hẳn vẫn tốt.' : 'Đây chỉ là một cách viết. Con viết chuyện khác, lời khác vẫn đúng, miễn là đủ các mục dưới đây.'), phe.dich ? h('details.doan-mau', {}, h('summary', {}, 'Bản dịch bài mẫu'), h('div.bai-doc-mau', {}, chu('p', phe.dich))) : null, de.yeu ? mauYeu(de.yeu, tongDiem(viet)) : null),
        tho ? h('section', {}, h('h2', {}, 'Bài thơ này không chấm điểm'), h('p', {}, 'Bố mẹ đọc to lên một lượt, rồi nhắn cho con một lời: khen đúng một chỗ, hỏi thêm một câu.'), h('p.phu', {}, 'Chạm vào câu nào hợp thì câu ấy vào lời nhắn ở cuối trang, sửa lại được.'), h('ul.muc-cham', {}, [['Khen', 0, tho.khen.length], ['Hỏi', tho.khen.length]].map(([ten, tu, toi]) => h('li', {}, h('b', {}, ten), cauSan.slice(tu, toi)))))
        : h('section', {}, h('h2', {}, 'Bài của con đã có chưa?'), h('ul.muc-cham', {}, viet.muc.map((m, i) => h('li', {}, h('div', {}, h('b', {}, `${m.ten}${m.diem ? ` (${chuDiem(m.diem)} điểm)` : ''}: `), chu('span', m.dat), m.nua ? chu('p.phu', `Một nửa là: ${m.nua}`) : null, chu('p.phu', `Chưa đạt là: ${m.chua}`), de.cham && de.cham[i] ? chu('p.phu', `**Riêng đề này:** ${de.cham[i]}`) : null), nutCham(m, i))))),
        toan ? null : h('section', {}, h('h2', {}, tho ? 'Chính tả' : 'Chữ viết'), tho ? null : h('p', {}, 'Bố mẹ đọc cả bài một lượt, phải đoán mấy chữ?'), tho ? null : chonMot(['Không chữ nào', '1 đến 3 chữ', 'Nhiều hơn'], chon((k) => { soChu = k; }), soChu),
          chuSai.khung),
        h('section', {}, h('h2', {}, 'Con làm gì tiếp?'), chonMot([tho ? 'Giữ bài này' : 'Sửa vài chỗ', toan ? 'Làm lại cả bài' : 'Viết lại cả bài'], chon((k) => { lai = k === 1; if (tho) (lai ? them : bo)(cauLai); }), lai ? 1 : 0),
          h('p.phu', {}, toan ? 'Làm lại cả bài thì con làm từ đầu, vẫn đề này, rồi chụp nộp bài mới. Bài cũ vẫn được giữ.' : `Viết lại cả bài thì con làm lại từ đầu, vẫn đề này, rồi chụp nộp bài mới. ${tho ? 'Bài cũ vẫn được giữ.' : 'Không cần chấm hết các ô trên, và bài cũ vẫn được giữ.'}`)),
        h('section', {}, h('h2', {}, h('label', { for: 'loi-nx' }, tho ? 'Lời nhắn cho con' : 'Lời nhận xét cho con')), h('p.phu', {}, tho ? 'Câu bố mẹ chọn nằm ở đây. Thêm vào đúng một chữ, một dòng của con mà bố mẹ thích thì con vui nhất.' : 'App soạn sẵn theo các ô trên. Bố mẹ sửa lại cho giống lời mình nói với con.'), loi, bao, nutGui)))));
}
