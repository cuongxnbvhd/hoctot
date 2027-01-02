// MỘT LƯỢT HỌC: nghe giảng (nếu là ý mới) -> làm câu hỏi -> tổng kết.
import { h, chu, hinh, hinhMau, hopHoi, sao } from '../dom.js';
import { saoLa, saoLaSVG } from '../nhan-vat.js';
import { dangXem, kho, luu, homNay } from '../kho.js';
import { baiDoi, chonNui, mach, monCua, taiChang, timCau, timChang, tinhTrang } from '../hoc-lieu.js';
import { taoCau, tron, chon1, loiCua, mauCua } from '../tao-cau.js';
import { demGio, ghiCau, denHan, lanGap } from '../lich-on.js';
import { boGiao, conGiao, ghiGiao } from '../giao-lai.js';
import { bao, chuanBi, dungMau, moMau, napMau } from '../giong-noi.js';
import { cauLuyen, luotTu, tuCuaY } from '../luyen-tu.js';
import { khungNghe } from '../nghe.js';
import { cauLe, ketThe, khoangNhom, khungBaiNghe, luoiCau } from './bai-nghe.js';
import { veHinh } from '../hinh-ve.js';
import { giangBai } from './giang-bai.js';
import { kemBai, quenCho, veBai } from './bai-doc.js';
import { itDong, manKetQua } from './ket-qua.js';
import { dangVietDo, manViet } from './viet-vo.js';
import DANG from '../dang-cau/index.js';

export const MET = { ngay: 10, goi: 5 };
const KHEN = ['Đúng rồi!', 'Chính xác!', 'Chuẩn luôn!', 'Giỏi lắm!'];

// Sao và chấm màu bắn ra khi trả lời đúng
function banSao(tu) {
  if (itDong()) return;
  const mau = ['#FFC72E', '#FF6A1A', '#1B6BE8', '#2DB24A', '#FF5A6E'];
  const no = h('span.no-sao', { 'aria-hidden': 'true' }, Array.from({ length: 14 }, (_, i) => {
    const g = (i / 14) * Math.PI * 2, r = 70 + (i % 3) * 26;
    return h('i' + (i % 2 ? '.tron' : ''), { style: `--x:${(Math.cos(g) * r).toFixed(0)}px;--y:${(Math.sin(g) * r * 0.8 - 20).toFixed(0)}px;background:${mau[i % 5]}` });
  }));
  tu.append(no);
  setTimeout(() => no.remove(), 1050);
}

// Mỗi lượt có sẵn khung độ khó: mấy câu dễ, mấy câu vừa, mấy câu nâng cao. Làm lại thì câu đổi, sức nặng vẫn thế
export const KHUNG = { y: [2, 3, 2], viet: [1, 2, 2], tu: [3, 4, 3], 'kiem-tra': [2, 2, 1], 'thu-thach': [3, 3, 2] };      // viet: ý có phần viết vở thì ít câu hơn; tu: ý "Từ và âm"
const TAY = [0, 2, 2];                 // ý "Từ và âm": bốn câu soạn tay, còn lại máy ra từ danh sách từ
export const deDenKho = (ds) => ds.sort((a, b) => a.cau.muc - b.cau.muc);
// Câu cùng một bài đọc thì đứng liền nhau, sau các câu không cần bài đọc; trong mỗi nhóm vẫn từ dễ đến khó
const nhom = (m) => (m.cau.doc && !m.on ? 1 + m.chang.y.indexOf(m.y) : 0);
const theoBai = (ds) => deDenKho(ds).sort((a, b) => nhom(a) - nhom(b));
const cauTay = (nd, y) => y.cau.map((c) => ({ ma: `${nd.id}/${c.id}`, cau: c, y, chang: nd }));
// Bài nghe nhiều câu (bai-nghe.js) thì hỏi trọn cả bài, đúng thứ tự đã soạn: lấy mấy bài em ít gặp nhất, rồi bớt số câu ấy khỏi khung
export const lanNhom = (ds) => Math.min(...ds.map((m) => lanGap(m.ma)));
export function layBaiNghe(tatCa, can, khung = [], dao = (x) => x) {
  const cac = new Map(), ten = (m) => `${m.chang.id}/${m.y.id}/${m.cau.nhom}`;
  tatCa.filter((m) => m.cau.nhom).forEach((m) => cac.set(ten(m), [...(cac.get(ten(m)) || []), m]));
  const nghe = dao([...cac.values()]).sort((a, b) => lanNhom(a) - lanNhom(b)).slice(0, can).flat();
  return [nghe, khung.map((n, i) => Math.max(0, n - nghe.filter((m) => m.cau.muc === i + 1).length))];
}
export const cauCua = (nd, y) => [...cauTay(nd, y), ...cauLuyen(nd, y)];
// Nạp sổ câu mẫu tiếng Anh nếu trong lượt có câu cần nghe
export const napTieng = async (hang) => { const m = hang.map((x) => timChang(x.chang.id)).find((x) => x && x.mach.mon.giong_mau); if (m) await moMau(m.mach.mon.id); };

// Lấy câu theo khung, rải đều các ý, ưu tiên câu ít gặp nhất. daCo: mấy câu đã lấy sẵn (bài nghe), để câu lẻ rơi vào ý còn lại
export function layTheoKhung(tatCa, khung, daCo = []) {
  const dem = new Map(), ds = []; daCo.forEach((m) => dem.set(m.y, (dem.get(m.y) || 0) + 1));
  khung.forEach((can, i) => {
    const con = tatCa.filter((m) => m.cau.muc === i + 1 && !m.cau.nhom && !ds.some((x) => x.ma === m.ma));      // một từ tiếng Anh có câu ở cả ba mức, chỉ hỏi một lần
    for (let k = 0; k < can && con.length; k++) {
      const m = con.sort((a, b) => (dem.get(a.y) || 0) - (dem.get(b.y) || 0) || lanGap(a.ma) - lanGap(b.ma)).shift();
      dem.set(m.y, (dem.get(m.y) || 0) + 1); ds.push(m);
    }
  });
  return ds;
}

// Ý học ngay trước ý này trong cùng một mạch, nếu em đã học
async function yTruoc(nd, y) {
  const i = nd.y.indexOf(y), chang = timChang(nd.id).mach.chang, j = chang.findIndex((c) => c.id === nd.id);
  const cu = i ? nd : j > 0 ? await taiChang(chang[j - 1].id).catch(() => null) : null, k = cu && (i ? nd.y[i - 1] : cu.y[cu.y.length - 1]);
  return k && kho().y[`${cu.id}/${k.id}`] ? cauCua(cu, k) : [];
}

export async function chonCau({ loai, nd, y }) {
  if (loai === 'on') return deDenKho(tron((await Promise.all(denHan().slice(0, 8).map(timCau))).filter(Boolean).map((m) => ({ ...m, on: true }))));
  if (loai === 'giao') return deDenKho((await Promise.all(conGiao().map(async (ma) => { const m = await timCau(ma).catch(() => null); return m ? { ...m, on: true, giao: ma } : boGiao(ma); }))).filter(Boolean));
  if (loai !== 'y') {
    const tatCa = nd.y.flatMap((k) => cauCua(nd, k)), [nghe, con] = layBaiNghe(tatCa, 1, KHUNG[loai], tron);
    if (loai === 'thu-thach' && tatCa.every((m) => m.cau.nhom)) return nd.y.flatMap((k) => layBaiNghe(cauCua(nd, k), 1, [], tron)[0]);      // chặng chỉ có bài nghe: mỗi ý một bài bốn câu, đủ thử thách 8 câu
    return [...theoBai(tron(layTheoKhung(tron(tatCa), con, nghe))), ...nghe];
  }
  // Lần đầu học thì đi đúng thứ tự đã soạn, học lại thì đảo trong từng nấc
  const cuaY = cauCua(nd, y), lan = (kho().y[`${nd.id}/${y.id}`] || {}).lan || 0, lanDau = !lan, tu = tuCuaY(y).length > 0, cuaTay = cauTay(nd, y), [nghe, khung] = layBaiNghe(cuaTay, y.bai_nghe || 1, tu ? TAY : y.viet ? KHUNG.viet : KHUNG.y);      // bai_nghe: mỗi lượt nghe mấy bài, không ghi là một
  const cu1 = layTheoKhung(lanDau ? cuaTay : tron(cuaTay), khung), ds = tu ? deDenKho(luotTu(nd, y, cu1, lan)) : cu1;
  // Xen hai câu bài cũ cùng môn đã đến hẹn ôn (ý có phần viết vở, ý "Từ và âm" thì một câu); chưa có câu nào đến hẹn thì hỏi lại một câu của bài ngay trước
  let cu = (await Promise.all(denHan().filter((ma) => monCua(ma) === timChang(nd.id).mach.mon.id && !cuaY.some((m) => m.ma === ma)).slice(0, y.viet || tu ? 1 : 2).map(timCau))).filter(Boolean);
  if (!cu.length) cu = layTheoKhung(tron(await yTruoc(nd, y)), [0, 1, 0]);
  const moi = lanDau ? ds : deDenKho(tron(ds));
  return [...theoBai([...moi, ...cu.map((m) => ({ ...m, on: true }))]), ...nghe];
}

// Đề bài trong bóng nói của sao la
// Dặn thêm ở câu tính bằng máy tính cầm tay (lớp 9) của bài thi, bài kiểm tra: chấm một lần nên làm tròn sớm là mất điểm oan
export const danTron = (cau) => (cau.dang === 'dien' && /làm tròn/i.test(cau.de) ? h('p.dan-do', {}, 'Bấm máy một lượt, chỉ làm tròn ở kết quả cuối.') : '');
export const lopCau = (cau) => `.loai-${cau.dang}${cau.cau_goc || cau.so ? '.ca' : ''}`;      // ca: gõ cả câu, hay bàn phím có thêm hàng số, phải chừa chỗ
export const deBai = (ban, dong, cau) => h('div.hoi', {}, ban, h('div.bong-noi', {}, h('p.phu', {}, dong), chu('h1.de', cau.de), cau.hinh ? h('div.hinh-de', {}, veHinh(cau.hinh)) : null));

export async function manHoc(goc, { loai, idChang, idY }) {
  const nd = idChang ? await taiChang(idChang) : null;
  const y = idY ? nd.y.find((k) => k.id === idY) : null;
  const hang = await chonCau({ loai, nd, y });
  const thi = loai === 'kiem-tra' || loai === 'thu-thach';
  const kq = { dung: 0, cau: 0, met: 0, sai: [] };
  const metDau = kho().met;
  const daDoc = new Set();
  let vt = 0, giang = null;
  const gio = demGio(() => !!giang && (!giang.dangViet || giang.dangViet()));
  const dung = () => { gio.dung(); dungMau(); if (giang) giang.dung(); document.querySelectorAll('.nen-mo').forEach((e) => e.remove()); };
  const veNha = () => { location.hash = '#/'; };

  function hoiThoat() {
    if (!kq.cau) return veNha();
    hopHoi('Nghỉ giữa chừng?', 'Những câu đã làm vẫn được lưu, nhưng lượt này chưa tính là học xong.', [['Nghỉ', veNha, true], ['Học tiếp']]);
  }

  function moGhiNho(k) {
    const dong = () => nen.remove();
    const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam', { role: 'dialog', 'aria-label': 'Ghi nhớ' },
      h('header', {}, h('h2', {}, 'Ghi nhớ: ' + k.ten), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
      h('ul.ghi-nho', {}, k.ghi_nho.map((g) => chu('li', g)))));
    document.body.append(nen);
  }

  // Lần đầu gặp một bài đọc trong lượt này: cho em đọc trọn bài, chưa hỏi gì
  // Bài chia nhiều phần thì đọc xong phần này mới sang phần sau; ý nào em học xong rồi, hay bố mẹ xem thử, thì phần nào cũng mở sẵn
  function docBai(m) {
    daDoc.add(m.y); quenCho(m.y.bai);
    const cu = dangXem() || !!kho().y[`${m.chang.id}/${m.y.id}`], xongHet = () => cu || daToi >= bai.so - 1, nut = h('button.nut.lon', { type: 'button', onclick: () => { if (xongHet()) return hetBai(); bai.mo(bai.nay() + 1); khoa(); } });
    let daToi = 0;
    const bai = veBai(m.y.bai, [], { toi: cu ? Infinity : 1, doi: (i) => { daToi = Math.max(daToi, i); ve(); } }), hetBai = () => { quenCho(m.y.bai); hoiCau(); };
    const khoa = () => { nut.disabled = true; setTimeout(() => { nut.disabled = false; }, 600); };      // lỡ chạm hai lần thì không trôi mất bài đọc, không nhảy cóc một phần
    const ve = () => { nut.textContent = xongHet() ? 'Em đọc xong rồi' : `Đọc tiếp phần ${bai.nay() + 2}`; };
    ve();
    goc.replaceChildren(h('section.lam-bai.co-bai', {},
      h('header.dau-bai', {}, nutThoat(), h('div.thanh', { role: 'img', 'aria-label': `Câu ${vt + 1} trên ${hang.length}` }, h('span', { style: `width:${(vt / hang.length) * 100}%` })), h('span.met', {}, 'Đọc bài')),
      h('div.doc-truoc', {}, bai.khung),
      h('footer.chan-bai', {}, h('div.hang-chan', {}, h('p.phu', {}, bai.so < 2 ? 'Em đọc chậm hết bài một lượt. Lúc trả lời, bài vẫn nằm ngay bên cạnh.' : cu ? `Bài này chia làm ${bai.so} phần. Chạm vào số để sang phần khác.` : `Bài này dài, chia làm ${bai.so} phần. Em đọc chậm từng phần, lúc trả lời vẫn lật lại được.`), h('span.day'), nut))));
    khoa();
  }
  const nutThoat = () => h('button.nut-tron', { type: 'button', 'aria-label': 'Thoát', onclick: hoiThoat }, hinh('dong'));

  function hoiCau() {
    dungMau();
    if (vt >= hang.length) return y && y.viet ? vietVo({ dung: kq.dung, cau: kq.cau, metDau, sai: [...new Set(kq.sai.map((m) => m.y))].map((k) => `**${k.ten}:** ${k.ghi_nho[0]}`) }) : tongKet();
    const m = hang[vt], n = khoangNhom(hang, vt);
    if (n) return hoiNghe(hang.slice(n[0], n[1] + 1));
    if (m.cau.doc && !m.on && !daDoc.has(m.y)) return docBai(m);
    const cau = cauLe(m, taoCau(m.cau, lanGap(m.ma), m.ma));
    const goi = cau.goi_y || [];
    let lan = 0, daGoi = 0, soNhac = 0, xong = false, saiDau = null;      // saiDau: câu ghép từ, lần đầu em ghép sai những từ nào
    const than = h('div.than-cau');
    const cacGoi = h('ul.goi-y', { 'aria-live': 'polite' });
    const phanHoi = h('div.phan-hoi', { 'aria-live': 'polite' }), loiGiai = h('div.o-loi-giai');
    const ban = saoLa('nghi');
    const dang = (kieu) => { ban.innerHTML = saoLaSVG(kieu); ban.classList.remove('nay'); void ban.offsetWidth; ban.classList.add('nay'); };
    const nutChinh = h('button.nut.lon', { type: 'button', disabled: true, onclick: () => (xong ? tiep() : chamBai()) }, 'Kiểm tra');
    const o = DANG[cau.dang].ve(than, cau, () => { nutChinh.disabled = !xong && !o.san(); if (!xong) noi(''); });
    const soLan = thi ? 1 : o.soLan || 2;
    // Hết gợi ý mà vẫn bí thì chính nút ấy mở lời giải; lượt kiểm tra không có gợi ý thì là nút bỏ qua. Không câu nào giữ em lại
    const nutGoi = h('button.nut-phu', { type: 'button', onclick: () => (conGoi() ? themGoi() : chiuThua()) }), conGoi = () => !thi && daGoi < goi.length;
    const veGoi = () => nutGoi.replaceChildren(...(conGoi() ? [hinh('den'), 'Gợi ý'] : [thi ? 'Bỏ qua' : 'Lời giải']));
    veGoi();

    function themGoi() {
      if (conGoi()) { cacGoi.append(chu('li', goi[daGoi++])); cacGoi.lastChild.scrollIntoView({ block: 'nearest' }); }
      veGoi();
      if (!conGoi()) { nutGoi.disabled = true; setTimeout(() => { nutGoi.disabled = false; }, 600); }      // lỡ chạm hai lần thì không lộ lời giải
    }
    function chiuThua() { dungMau(); saiDau = saiDau || (m.tu || []).map((_, i) => i); ketThuc(false); }
    function noi(lop, ...con) { phanHoi.className = 'phan-hoi ' + lop; chan.className = 'chan-bai ' + lop; phanHoi.replaceChildren(...con.filter(Boolean)); }
    function chamBai() {
      const r = o.cham();
      if (r.nhac && ++soNhac < 3) return noi('nhac', chu('p', r.nhac));
      dungMau(); bao(r.dung);
      if (r.dung) return ketThuc(true);
      lan++; saiDau = saiDau || r.sai;
      // Đã xem gợi ý mà vẫn sai thì xem lời giải rồi sang câu khác, mai gặp lại. Sai lần đầu thì gợi ý tự hiện, nên không câu nào phải làm quá hai lần
      if (daGoi || lan >= soLan || r.nhac) return ketThuc(false, r.nhac || (cau.dang === 'chon' ? r.vi : ''));
      o.thuLai();
      nutChinh.disabled = true;
      dang('dong-vien');
      noi('chua', h('strong', {}, 'Chưa đúng, thử lại nhé'), chu('p', r.vi || 'Em xem gợi ý ở trên rồi làm lại.'));
      themGoi();
    }
    function ketThuc(dungRoi, vi) {
      xong = true;
      const ngay = dungRoi && lan === 0 && daGoi === 0;
      const met = !dungRoi ? 0 : ngay ? MET.ngay : MET.goi;
      if (m.giao) ghiGiao(m.giao, ngay);
      (m.tu || [m.ma]).forEach((ma, i) => ghiCau(ma, ngay || (!!m.tu && !(saiDau || []).includes(i)), i > 0)); (m.kem || []).forEach((ma) => ghiCau(ma, ngay, true));
      kq.cau++; if (ngay) kq.dung++; else kq.sai.push(m);
      kho().met += met; kq.met += met; homNay().met += met; luu();
      o.hien(dungRoi);
      if (bai) bai.sang(cau.doc);
      if (nghe) nghe.hien();
      const giai = (cau.giai || []).map((g) => chu('li', g));
      dang(dungRoi ? 'mung' : 'dong-vien');
      if (dungRoi) { noi('dung', h('strong', {}, chon1(KHEN), h('span.cong-met', {}, `+${met} m`))); banSao(ban); }
      else {
        noi('chua', h('strong', {}, giai.length ? 'Mình cùng xem lời giải nhé' : 'Chưa đúng'), chu('p', `${vi ? vi + ' ' : ''}Câu này mai mình làm lại.`));
        if (giai.length) loiGiai.replaceChildren(h('h2', {}, 'Lời giải'), h('ol.loi-giai', {}, giai));
      }
      nutGoi.remove();
      nutChinh.disabled = false; nutChinh.textContent = vt + 1 < hang.length ? 'Câu tiếp' : y && y.viet ? (y.viet.toan ? 'Làm bài vào vở' : 'Viết vào vở') : 'Xem kết quả';
      ve();
      const hienRa = loiGiai.firstChild ? loiGiai : than.querySelector('.sua-lai');      // lời giải, dòng sửa lại không được khuất dưới thanh xanh
      if (hienRa) hienRa.scrollIntoView({ block: 'nearest' });
    }
    const ve = () => { thanh.style.width = `${((vt + (xong ? 1 : 0)) / hang.length) * 100}%`; soMet.textContent = `+${kq.met} m`; };
    const tiep = () => { vt++; hoiCau(); };
    const thanh = h('span'), soMet = h('b'), bai = cau.doc ? veBai(m.y.bai, cau.doc) : null, nghe = cau.nghe ? khungNghe(cau.nghe, { tuDoc: true }) : null;
    const chan = h('footer.chan-bai', {}, phanHoi, h('div.hang-chan', {}, nutGoi, thi ? null : h('button.nut-phu', { type: 'button', onclick: () => moGhiNho(m.y) }, hinh('sach'), 'Ghi nhớ'), h('span.day'), nutChinh));
    goc.replaceChildren(h('section.lam-bai' + (bai ? '.co-bai' : ''), {},
      h('header.dau-bai', {}, nutThoat(),
        h('div.thanh', { role: 'img', 'aria-label': `Câu ${vt + 1} trên ${hang.length}` }, thanh), h('span.met', {}, hinhMau('nui'), soMet)),
      kemBai(bai, h('div.giua', {}, h('div.cot-cau' + lopCau(cau), {},
        deBai(ban, m.giao ? `Làm lại: ${m.y.ten}` : m.on ? `Ôn bài cũ: ${m.y.ten}` : `Câu ${vt + 1}${m.cau.muc === 3 ? ', nâng cao' : ''}: ${m.y.ten}`, cau),
        nghe && nghe.khung, than, cacGoi, loiGiai))),
      chan));
    ve();
  }

  // Một bài nghe, mấy câu cùng màn: nghe bao nhiêu lần cũng được, làm đủ rồi kiểm tra một thể. Câu sai được nghe lại mà sửa một lần
  function hoiNghe(ds) {
    const gap = lanNhom(ds), cac = ds.map((m) => taoCau(m.cau, gap, m.ma)), { y: yNay, cau: { nhom: ten } } = ds[0], kqua = ds.map(() => null), dau = ds.map(() => false), sai = ds.map(() => false), daNhac = ds.map(() => false);      // kqua: câu nào xong thì đúng hay sai;  dau: đúng ngay lần đầu;  daNhac: thiếu dấu phẩy trên thì nhắc một lần, chưa tính là sai
    let xong = false;
    const phanHoi = h('div.phan-hoi', { 'aria-live': 'polite' }), thanh = h('span'), soMet = h('b'), nghe = khungBaiNghe(cac[0].nghe, { ten: 'Bài nghe', ...yNay.nhom[ten], so: ds.length });
    const conLai = () => ds.map((_, i) => i).filter((i) => kqua[i] === null), du = () => conLai().every((i) => luoi.the[i].o.san());
    const nutChinh = h('button.nut.lon', { type: 'button', disabled: true, onclick: () => (xong ? tiep() : cham()) }, 'Kiểm tra'), nutBo = h('button.nut-phu', { type: 'button', onclick: hoiBo }, thi ? 'Bỏ qua' : 'Lời giải');
    const luoi = luoiCau(ds.map((_, i) => ({ cau: cac[i], so: vt + i + 1, doi: () => { if (!xong) { nutChinh.disabled = !du(); noi(''); } } })));
    const chan = h('footer.chan-bai', {}, phanHoi, h('div.hang-chan', {}, nutBo, thi ? null : h('button.nut-phu', { type: 'button', onclick: () => moGhiNho(yNay) }, hinh('sach'), 'Ghi nhớ'), h('span.day'), nutChinh));
    const noi = (lop, ...con) => { phanHoi.className = 'phan-hoi ' + lop; chan.className = 'chan-bai ' + lop; phanHoi.replaceChildren(...con); };
    const chot = (i, dung, vi) => { kqua[i] = dung; ketThe(luoi.the[i], { cau: cac[i], xem: { dung, vi } }); };
    const ve = () => { thanh.style.width = `${((vt + (xong ? ds.length : 0)) / hang.length) * 100}%`; soMet.textContent = `+${kq.met} m`; };
    function cham() {
      conLai().forEach((i) => {
        const t = luoi.the[i], r = t.o.cham();
        if (r.dung) { dau[i] = !sai[i]; return chot(i, true); }
        if (r.nhac && !daNhac[i]) daNhac[i] = true;
        else if (thi || sai[i] || t.o.soLan === 1) return chot(i, false, r.vi || r.nhac);
        else sai[i] = true;
        t.o.thuLai(); t.khung.classList.add('lam-lai'); t.loi.replaceChildren(chu('p.vi-the', r.vi || r.nhac || (cac[i].goi_y || [])[0] || 'Em nghe lại rồi sửa câu này nhé.'));
      });
      bao(!conLai().length && !kqua.includes(false));
      const con = conLai();
      if (!con.length) return ketThuc();
      nutChinh.disabled = true; luoi.nhin(con[0]);
      noi('chua', h('strong', {}, `Còn ${con.length} câu chưa đúng`), h('p', {}, 'Em nghe lại một lượt, rồi sửa những câu viền hồng.'));
    }
    function hoiBo() {
      const bo = () => { conLai().forEach((i) => { const o = luoi.the[i].o, r = o.san() ? o.cham() : {}; dau[i] = !!r.dung && !sai[i]; chot(i, !!r.dung, r.vi); }); ketThuc(); };
      if (thi || sai.includes(true)) return bo();
      hopHoi('Xem lời giải luôn?', 'Em nghe thêm một lần nữa rồi đoán thử cũng được. Xem lời giải thì mấy câu này mai mình làm lại.', [['Xem lời giải', bo, true], ['Để em thử']]);
    }
    function ketThuc() {
      xong = true;
      const dung = kqua.filter(Boolean).length, met = dau.filter(Boolean).length * MET.ngay + (dung - dau.filter(Boolean).length) * MET.goi;
      ds.forEach((m, i) => { ghiCau(m.ma, dau[i]); kq.cau++; if (dau[i]) kq.dung++; else kq.sai.push(m); });
      kho().met += met; kq.met += met; homNay().met += met; luu();
      nghe.hienLoi(); nutBo.remove(); if (luoi.phim) luoi.phim.remove();
      noi(dung === ds.length ? 'dung' : 'chua', h('strong', {}, dung === ds.length ? `${chon1(KHEN)}` : `Đúng ${dung} trên ${ds.length} câu`, met ? h('span.cong-met', {}, `+${met} m`) : ''), h('p', {}, dung === ds.length ? 'Muốn nghe lại thì bấm nút xanh, vừa nghe vừa nhìn lời.' : 'Em nghe lại một lượt, vừa nghe vừa nhìn lời. Câu nào sai thì mai mình làm lại.'));
      nutChinh.disabled = false; nutChinh.textContent = vt + ds.length < hang.length ? 'Câu tiếp' : 'Xem kết quả'; ve();
    }
    const tiep = () => { vt += ds.length; hoiCau(); };
    goc.replaceChildren(h('section.lam-bai' + (luoi.phim ? '.co-ban-phim' : ''), {},
      h('header.dau-bai', {}, nutThoat(), h('div.thanh', { role: 'img', 'aria-label': `Câu ${vt + 1} trên ${hang.length}` }, thanh), h('span.met', {}, hinhMau('nui'), soMet)),
      h('div.giua', {}, h('div.cot-cau.cot-nghe', {}, nghe.khung, luoi.khung)), luoi.phim || '', chan));
    ve();
  }

  // Ý có phần viết vở: viết xong, nộp bài rồi mới tính là học xong ý này. Đang viết dở thì lần sau vào thẳng đây
  function vietVo(kqCau) {
    giang = manViet(goc, { nd, y, kqCau, thoat: veNha, xong: (d, coAnh, roi) => {
      giang = null; ghiXongY();
      if (roi) return;
      const c = d.kq;
      manKetQua(goc, { metDau: c.metDau, tieuDe: y.viet.khong_cham ? 'Em làm xong bài thơ rồi' : `Em ${y.viet.toan ? 'làm' : 'viết'} xong bài rồi`, loiNhan: (coAnh ? 'Bài đã nộp. Bố mẹ xem xong, lời nhận xét sẽ hiện ngay ở bản đồ.' : 'Em đưa vở cho bố mẹ xem nhé. Lời nhận xét sẽ hiện ngay ở bản đồ.').replace('nhận xét', y.viet.khong_cham ? 'nhắn' : '$&'),
        dung: c.cau ? [c.dung, c.cau, 'đúng ngay lần đầu'] : null, xemLai: c.sai, nut: h('button.nut.lon', { type: 'button', onclick: veNha }, 'Về bản đồ') });
    } });
  }
  function ghiXongY() {
    gio.dung(); homNay().luot++;
    const k = `${nd.id}/${y.id}`, cu = kho().y[k] || { lan: 0 };
    kho().y[k] = { ...cu, ngay: new Date().toISOString().slice(0, 10), lan: cu.lan + 1 }; luu();
  }

  // Vừa qua chặng này mà có bài kèm tới lúc đọc thì mời, mỗi bài một lần. Đọc xong bài kèm thì về lại núi đang leo dở
  function nutCuoi(doiTruoc) {
    const c = mach.flatMap(baiDoi).find((x) => !doiTruoc.includes(x)), { chang, mach: nuiNay } = timChang(nd.id), xongKem = chang.sau && tinhTrang(nd.id).sao;
    const ve = xongKem && mach.find((m) => m.id === kho().veNui), veDo = () => { if (ve) { chonNui(ve); luu(); } veNha(); };
    if (!c) return { nut: h('button.nut.lon', { type: 'button', onclick: veDo }, ve ? `Leo tiếp núi ${ve.ten}` : 'Về bản đồ') };
    const tg = h('small', {}, `Sách Ngữ văn ${c.lop}`); taiChang(c.id).then((x) => { tg.textContent = `${x.y[0].bai.tg}, sách Ngữ văn ${c.lop}`; }, () => {});
    const doc = async () => { chonNui(timChang(c.id).mach, (ve || nuiNay).id); luu(); location.hash = `#/hoc/y/${c.id}/${(await taiChang(c.id)).y[0].id}`; };
    return { moi: h('div.moi-doc', {}, hinhMau('vo'), h('p', {}, c.moi), h('b', {}, c.ten, tg)),
      nut: [h('button.nut.lon', { type: 'button', onclick: doc }, 'Đọc luôn'), h('button.nut-phu', { type: 'button', onclick: veDo }, 'Để sau, về bản đồ')] };
  }

  function tongKet() {
    const doiTruoc = mach.flatMap(baiDoi);
    if (loai === 'y') ghiXongY(); else { gio.dung(); homNay().luot++; }
    let tieuDe = 'Xong một lượt', loiNhan = '', soSao = null;
    if (loai === 'y') {
      tieuDe = `Xong ý: ${y.ten}`;
      loiNhan = kq.sai.length ? 'Những câu chưa chắc sẽ quay lại vào ngày mai.' : 'Em làm đúng hết ngay từ lần đầu.';
    } else if (loai === 'kiem-tra') {
      const t = tinhTrang(nd.id), dat = kq.dung / kq.cau >= 0.8;
      t.kiemTra = { dung: kq.dung, tong: kq.cau };
      if (dat) { t.sao = Math.max(t.sao, 1); nd.y.forEach((k) => { const ma = `${nd.id}/${k.id}`; kho().y[ma] = kho().y[ma] || { vuot: true, lan: 0 }; }); }
      kho().chang[nd.id] = t;
      tieuDe = dat ? 'Em vượt chặng này rồi' : 'Đã biết em cần ôn phần nào';
      loiNhan = dat ? `Phần "${nd.ten}" em nắm chắc, đi chặng tiếp theo thôi. Muốn lấy đủ 3 sao thì vào Thử thách.` : 'Mình sẽ học lại từng ý, mỗi ý một lượt ngắn.';
    } else if (loai === 'thu-thach') {
      const t = tinhTrang(nd.id);
      soSao = kq.dung === kq.cau ? 3 : kq.dung >= kq.cau * 0.75 ? 2 : kq.dung >= kq.cau * 0.6 ? 1 : 0;
      t.sao = Math.max(t.sao, soSao); kho().chang[nd.id] = t;
      tieuDe = [kq.dung >= kq.cau * 0.4 ? 'Chưa tới đỉnh, sắp rồi' : 'Chặng này mình học lại từng ý nhé', 'Em đã lên đỉnh chặng', 'Lên đỉnh rất vững', 'Tuyệt đối, đủ 3 sao'][soSao];
      loiNhan = soSao < 3 ? 'Ôn lại những phần dưới đây rồi thử lần nữa để lấy thêm sao.' : 'Phần này em nắm rất chắc.';
    } else if (loai === 'giao') {
      tieuDe = 'Xong việc bố mẹ giao';
      loiNhan = kq.sai.length ? 'Câu nào chưa chắc thì mai mình làm lại.' : 'Em làm đúng hết ngay từ lần đầu.';
    } else loiNhan = 'Mỗi lần nhớ lại đúng, câu đó sẽ lâu hơn mới hỏi lại.';
    const cuoi = nd ? nutCuoi(doiTruoc) : { nut: h('button.nut.lon', { type: 'button', onclick: veNha }, 'Về bản đồ') };      // lượt ôn câu không thuộc chặng nào
    luu();
    const yeu = [...new Map(kq.sai.map((m) => [m.y.ten, m])).values()];
    manKetQua(goc, { metDau, dau: soSao !== null ? h('div.sao-to', {}, sao(soSao)) : null, vui: soSao === 3, tieuDe, loiNhan, dung: [kq.dung, kq.cau, 'đúng ngay lần đầu'],
      xemLai: yeu.map((m) => `**${m.y.ten}:** ${m.y.ghi_nho[0]}`), ...cuoi });
  }

  if (!hang.length) { goc.replaceChildren(h('div.bao-loi', {}, h('h1', {}, 'Hôm nay chưa có câu nào cần ôn'), h('button.nut', { type: 'button', onclick: veNha }, 'Về bản đồ'))); return { dung }; }
  if (y && y.viet && dangVietDo(`${nd.id}/${y.id}`)) { vietVo(); return { dung }; }
  const coGiang = y && y.giang;      // câu tổng hợp của bài thi không có phần giảng
  if (coGiang) { await chuanBi(timChang(nd.id).mach.mon.id, y.giang.flatMap(loiCua)); napMau(y.giang.flatMap(mauCua)); } else await napTieng(hang);
  if (coGiang) giang = giangBai(goc, y, { bai: nd.ten, phan: nd.y.indexOf(y) + 1, thoat: veNha, xong: (nghe) => { giang = null; const k = `nghe:${nd.id}/${y.id}`; if (nghe) { kho().y[k] = (kho().y[k] || 0) + 1; luu(); } gio.cham(); hoiCau(); } });
  else hoiCau();
  return { dung };
}
