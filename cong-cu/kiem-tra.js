// SOÁT LỖI NỘI DUNG: chạy "node cong-cu/kiem-tra.js". Đọc mọi file trong noi-dung/ và báo chỗ sai.
// - Mọi đẳng thức $A = B$ được thử với nhiều số ngẫu nhiên (trừ công thức có dấu ~ ở đầu).
// - Câu chọn có "bang": đáp án đúng phải bằng biểu thức đó, các đáp án nhiễu phải khác.
// - Câu có "tham" được tạo thử 150 lần. Câu thay trong "khac" được soát y như câu gốc.
// - Mỗi ý phải đủ câu dễ, vừa, nâng cao ("muc"); câu không đổi số được thì phải có câu thay.
// - Phương trình (viết có dấu ~) được giải ra nghiệm: đáp số phải là nghiệm, đáp án nhiễu thì không; các dòng của
//   một bài giải phải cùng nghiệm, trừ dòng ghi là sai. Bài lời văn thì ghi thêm "pt" (xem SOAN-BAI.md).
// - Hệ phương trình, phương trình hai ẩn: máy giải ra nghiệm rồi soát đáp án, lời giải, từng ý đúng sai, xem kiem-tra-he.mjs.
// - Phương trình tích, có ẩn ở mẫu, bất phương trình, bất đẳng thức, giá trị lớn nhất nhỏ nhất: xem kiem-tra-bpt.mjs.
// - Căn bậc hai, căn bậc ba: tính chính xác, đọc cả điều kiện của chữ ghi trong đề, xem kiem-tra-can.mjs.
// - Tỉ số lượng giác, cạnh và góc của tam giác vuông, đáp số làm tròn: xem kiem-tra-luong-giac.mjs.
// - Phương trình bậc hai: Δ, công thức nghiệm, định lí Viète, tham số m, xem kiem-tra-bac-hai.mjs.
// - Góc nội tiếp, tứ giác nội tiếp, đa giác đều: dựng hình ngẫu nhiên rồi thử mọi khẳng định, xem kiem-tra-noi-tiep.mjs.
// - Hàm số: đề có $~y = 2x - 1$ (hoặc ghi "ham") thì máy thay toạ độ điểm, thay x vào hàm số rồi so với đáp án.
// - Hình phẳng: đo lại trên hình mọi số đo góc, độ dài, dấu bằng nhau, vuông góc, song song. Trên hình có dấu "?" hoặc chữ x
//   thì đo luôn chỗ ấy rồi so với đáp số của câu điền số.
// Ghi thêm mã chặng ("node cong-cu/kiem-tra.js pt1") thì in cả những chỗ máy KHÔNG soát được, phải tự làm lại bằng tay,
// và những chỗ chưa theo chuẩn soạn bài trong SOAN-BAI.md.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bang, cacBien, doc, gan, luonBang, ps, raChuoi, raThapPhan, soSanh, tinh, veCongThuc } from '../app/cong-thuc.js';
import { cacDiem, cacDoan, cacNet, dai, gocDo, lech, tru as hieu2 } from '../app/hinh-phang.js';
import { soTrenHinh, CHO_MEO } from '../app/bieu-do.js';
import { cacBan, taoCau, noiDung, congThucTrong, loiCua } from '../app/tao-cau.js';
import { chonTuLuan, cong, diemMay, diemVo, gopTuLuan, nguonHang, phanMay, phanVo, raDe, soCau as soCauPhan } from '../app/de-kiem-tra.js';
import { cachGhep, cauGhep, moiDap } from '../app/cau-chu.js';
import { cacPhan, coChu } from '../app/phan-bai.js';
import { tuCuaY } from '../app/luyen-tu.js';
import { boAnh, dangAnh, soatAnh } from './kiem-tra-anh.mjs';
import { soatBang, soatGhep, soatHe, soatY } from './kiem-tra-he.mjs';
import { soatBangBpt, soatBpt } from './kiem-tra-bpt.mjs';
import { bienMien } from '../app/khoang.js';
import { coCan, dieuKien, dkDung, ganDung, soatCan, soatRutGon, soatYCan } from './kiem-tra-can.mjs';
import { soatBangLG, soatDong, soatLuongGiac } from './kiem-tra-luong-giac.mjs';
import { soatDuongTron, soatHinhTron, soatNhipTron } from './kiem-tra-duong-tron.mjs';
import { bangTaiNghiem, nhoBang, soatBacHai, soatBangBacHai, soatMauBacHai } from './kiem-tra-bac-hai.mjs';
import { soatBoDe } from './kiem-tra-bo-de.mjs';
import { soatBoDeAnh } from './kiem-tra-bo-de-anh.mjs';
import { soatBangNT, soatHinhNT, soatVoNT } from './kiem-tra-noi-tiep.mjs';
import { doiKhoi, soatGiangKhoi, soatHinhKhoi, soatVoKhoi } from './kiem-tra-khoi.mjs';
import { HINH_TS, soatHinhTS, soatKS, soatMauKS, soatNhipKS } from './kiem-tra-tan-so.mjs';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const nd = (f) => join(goc, 'noi-dung', f);
const GIA_TRI = /^Tính giá trị của \$([^$~=]+)\$ (?:khi|tại) \$~[a-z] = [^$=]+\$$/;
const DANG = ['chon', 'dien', 'sap-xep', 'ghep', 'tim-loi', 'ghep-cau', 'go-chu', 'dien-khung', 'dung-sai'];
const DE_TINH = /^(?:Tính|Rút gọn về tối giản|Tính rồi rút gọn|Rút gọn rồi tính): \$([^$~]+)\$$/;
const TINH_DUOC = new RegExp(DE_TINH.source + '|\\$~[^$]*\\?[^$]*\\$');      // đề viết kiểu này thì máy tự tính được đáp số
const TIM_X = /[Tt]ìm \$x\$|[Gg]iải phương trình|nghiệm của phương trình/;      // đề hỏi nghiệm của phương trình ghi trong đề
const TAI = /(?:khi|tại) \$~([a-z]) = ([^$=]+)\$/;                              // "... khi $~x = -2$": thay số vào rồi tính
const HINH = ['thanh', 'truc', 'bang', 'toado', 'phang', 'cot', 'doan', 'quat', 'tranh', 'vat', 'cho', 'cau', 'vo'];
const TRUC = ['loai', 'ten', 'so', 'so2', 'chu', 'don_vi', 'tu', 'den', 'buoc', 'ghi', 'hoi', 'hoi2', 'giong', 'sang', 'cao'];
const BIEU_DO = { cot: TRUC, doan: TRUC, quat: ['loai', 'ten', 'so', 'trong', 'mau', 'kim', 'goc', 'hoi', 'sang', 'cao'], tranh: ['loai', 'ten', 'so', 'hinh', 'moi', 'hoi', 'cao'], vat: ['loai', 'kieu', 'ds', 'to', 'hang'] };
const PHANG = ['loai', 'diem', 'doan', 'dut', 'cam', 'xanh', 'duong', 'to', 'tron', 'cung', 'luoi', 'bang', 'goc', 'vuong', 'song', 'do', 'chu', 'ben', 'cham', 'xoay', 'cao', 'phac'];
const DINH_NGHIA = /\$~?(?:y|(?:y = )?f\(x\)) = ([^$=]*x[^$=]*)\$/g;               // $~y = 2x - 1$, $~f(x) = 2x - 1$, $~y = f(x) = 2x - 1$
const DIEM = /\(([^();$]+);([^();$]+)\)/;                                        // toạ độ (1; 2)
// Các trường được dùng ở mỗi chỗ; gõ sai tên trường thì app lặng lẽ bỏ qua, nên phải bắt ở đây
const TRUONG = {
  chang: ['id', 'ten', 'lop', 'sgk', 'mo_ta', 'y'], y: ['id', 'ten', 'giang', 'ghi_nho', 'cau', 'viet', 'bai', 'nhom', 'bai_nghe'], bai: ['ten', 'tg', 'nguon', 'tho', 'doan', 'phan', 'chu'],
  viet: ['theo', 'ghep', 'hoi', 'khung', 'goi_y', 'soat', 'hai_bai', 'uu_tien', 'muc', 'de'], bai_dai: ['toan', 'khong_cham', 'dem', 'theo', 'hoi', 'chon', 'mau_doc', 'phan', 'soat', 'uu_tien', 'muc', 'de'], phan: ['ten', 'y', 'nhap', 'khung', 'goi_y'], khung: ['ten', 'viec', 'dau'], muc: ['ten', 'diem', 'dat', 'nua', 'chua', 'khen', 'sua', 'sua_ngan'], yeu: ['diem', 'bai', 'vi'], de: ['hoi', 'doc', 'cau', 'cham', 'yeu', 'phan', 'phe', 'pt', 'dk'], phe: ['ten', 'mau', 'dich', 'li', 'thua'], li: ['c', 'manh', 'thua', 'cach'], hai_bai: ['hoi', 'chung', 'that', 'khen', 'nhac'],
  nhip: ['mo', 'noi', 'bang', 'cot', 'hinh', 'xoa', 'dang', 'cho', 'nghiem', 'chon', 'doan', 'dap', 'dung', 'khen', 'khen_lai', 'sua', 'toi_gian', 'tieng', 'tieng_dap', 'tieng_khen', 'tieng_khen_lai', 'tieng_sua', 'tu', 'nghe', 'giau', 'noi_theo', 'dk'],
  cau: ['id', 'dang', 'muc', 'khac', 'de', 'hinh', 'goi_y', 'giai', 'tham', 'voi', 'pt', 'hoi', 'nghiem', 'ham', 'qua', 'so_hinh', 'doc', 'nghe', 'nhom', 'dk', 'gt', 'cuc', 'tap'],
  chon: ['dung', 'nhieu', 'bang', 'loa'], 'go-chu': ['cau_goc', 'cau_go', 'goc', 'dap', 'vi', 'so'], 'dien-khung': ['khung', 'doan', 'dap'], dien: ['dap', 'kieu', 'toi_gian', 'truoc', 'don_vi', 'nhan'], 'dung-sai': ['cac_y'], 'sap-xep': ['buoc'], ghep: ['cap'], 'tim-loi': ['dong', 'sai', 'sua', 'vi', 'khong_kiem', 'trong_cau'], 'ghep-cau': ['manh', 'thua', 'cach', 'goc', 'san', 'cuoi'],
};
HINH.push(...HINH_TS); [TRUONG.cau, TRUONG.nhip, TRUONG.de].forEach((t) => t.push('ks')); TRUONG.cau.push('tg'); TRUONG.nhip.push('tg', 'hoi'); TRUONG.de.push('tg');      // phần tần số, xác suất, xem kiem-tra-tan-so.mjs
PHANG.push('cung_cam', 'cung_xanh', 'cung_dut', 'do_cung', 'tiep', 'ne'); [TRUONG.cau, TRUONG.nhip].forEach((t) => t.push('dt'));      // phần đường tròn, xem kiem-tra-duong-tron.mjs
[TRUONG.cau, TRUONG.nhip, TRUONG.de].forEach((t) => t.push('bh'));      // phương trình bậc hai, xem kiem-tra-bac-hai.mjs
PHANG.push('mui', 'noi'); [TRUONG.cau, TRUONG.nhip].forEach((t) => t.push('nt'));      // góc nội tiếp, tứ giác nội tiếp, đa giác đều, phép quay, xem kiem-tra-noi-tiep.mjs
HINH.push('khoi'); [TRUONG.cau, TRUONG.nhip].forEach((t) => t.push('kh'));      // hình trụ, hình nón, hình cầu, xem kiem-tra-khoi.mjs
const IT_NHAT_TU = [0, 2, 2];   // ý "Từ và âm" của môn Tiếng Anh: máy ra phần còn lại từ danh sách từ
const IT_NHAT = [2, 3, 2];      // số câu dễ, vừa, nâng cao tối thiểu của một ý; app/man-hinh/luot-hoc.js lấy câu theo khung này
export const THI = [6, 10, 4];     // số câu dễ, vừa, nâng cao của một bài thi cuối mạch: 20 câu, mỗi câu 0,5 điểm
const NOI_DUNG_CAU = ['de', 'dung', 'dap', 'buoc', 'cap', 'dong', 'manh', 'hinh', 'tham', 'nghe', 'cau_goc', 'cau_go', 'trong_cau', 'doan', 'goc', 'cac_y'];
const THAY = ['chao', 'noi', 'nghi', 'mung', 'dong-vien', 'leo'];

// Mọi phương trình một ẩn viết sau dấu ~ trong một chuỗi, kèm nghiệm: [{ p, an, ng }].
// ng là số (đã ra chuỗi), 'vô nghiệm' hoặc 'mọi số'. Không phải bậc nhất, có ô trống, có hai ẩn thì bỏ qua.
function phuongTrinh(s, loi = () => {}) {
  const kq = [];
  ('' + s).split('$').forEach((p, i) => { if (i % 2 && /^\s*~/.test(p)) p.split('=>').forEach((q) => { const g = giaiPT(q, loi); if (g) kq.push(g); }); });
  return kq;
}
function giaiPT(p, loi) {
  if (/Omega|tap\(|\[|\.\.\./.test(p)) return null;      // tập hợp, nửa khoảng
  if (/[?'<>]|!=|\/\/|_\|_|~~/.test(p)) return null;
  const n = doc(p);
  if (n.k !== 'qh' || n.dau.some((d) => d !== '=') || n.ve.some((x) => !x || x.k === 'toado')) return null;
  const an = [...cacBien(n)], hieu = (a, b, x) => { const bien = { [an[0]]: ps(x) }, u = tinh(a, bien), v = tinh(b, bien); return ps(u.t * v.m - v.t * u.m, u.m * v.m); };
  const hang = n.ve.filter((x) => !cacBien(x).size); if (an.length) hang.forEach((x) => { if (!luonBang(x, hang[0])) loi(`tính sai: ${p}`); });      // các vế toàn số phải bằng nhau
  if (an.length !== 1 || an[0] === 'f') return null;
  let ng = null;
  for (let k = 1; k < n.ve.length; k++) {
    const [a, b] = [n.ve[k - 1], n.ve[k]];
    if (!cacBien(a).size && !cacBien(b).size) continue;
    let f;
    const thu = (g) => { try { return [1, 2, 3, 4].map(g); } catch (e) { return null; } }, thang = (g) => g && bang(tru(g[2], g[1]), tru(g[1], g[0])) && bang(tru(g[3], g[2]), tru(g[1], g[0]));
    const tru = (u, v) => ps(u.t * v.m - v.t * u.m, u.m * v.m), d = (x) => hieu(a, b, x);
    f = thu(d);
    if (!thang(f)) f = thu((x) => { const g = d(x); return ps(g.t * BigInt(x), g.m); });      // x nằm ở mẫu, như 6/x = 3/4: nhân thêm x
    if (!thang(f)) return null;       // không phải bậc nhất
    const h = tru(f[1], f[0]);
    // f(1) + h (x - 1) = 0
    const g = h.t === 0n ? (f[0].t === 0n ? 'mọi số' : 'vô nghiệm') : raChuoi(ps(h.t * f[0].m - f[0].t * h.m, h.t * f[0].m));
    if (ng !== null && ng !== 'mọi số' && g !== 'mọi số' && g !== ng) loi(`các vế không khớp nhau: ${p}`);
    if (ng === null || ng === 'mọi số') ng = g;
  }
  return { p: p.trim(), an: an[0], ng };
}
const giaTri = (s) => { const c = congThucTrong(s) || (/^-?\d+$/.test(s) ? s : null); if (!c || /[=<>?~]/.test(c)) return null; const n = doc(c); return n.k === 'toado' || cacBien(n).size ? null : raChuoi(tinh(n)); };

// chi: các chặng đang soạn. Có ghi thì câu đổi số của các chặng khác chỉ thử 5 lần cho nhanh; lúc đóng gói thì chặng nào cũng thử đủ 150 lần
export function soat(chi = []) {
  const loi = new Set(), xem = [], nhac = [];      // xem: chỗ máy không soát được; nhac: [các chặng, chỗ chưa theo chuẩn soạn bài]
  const truong = (o, duoc, noi) => Object.keys(o).forEach((k) => { if (!duoc.includes(k)) loi.add(`${noi}: không có trường "${k}"`); });
  let soCau = 0, soCT = 0, soChang = 0, soNhip = 0, soThi = 0;
  const doc1 = (f) => { try { return JSON.parse(readFileSync(nd(f), 'utf8')); } catch (e) { loi.add(`${f}: ${existsSync(nd(f)) ? 'viết sai định dạng, ' + e.message : 'không có file này'}`); return null; } };

  // Hàm số đang nói tới: "f(3)" trong công thức được thay bằng giá trị của nó để soát như số thường
  let ham = null;
  const motPhan = new Set();      // câu mà máy mới soát được một phần
  let dk = [];      // điều kiện của chữ đang có hiệu lực, như ["x >= 0", "x != 4"]
  const thayHam = (p) => (ham ? p.replace(/f\(((?:[^()]|\([^()]*\))*)\)/g, (_, a) => `(${ham.replace(/x/g, `(${a})`)})`) : p);
  const nhoHam = (s) => { for (const m of ('' + s).matchAll(DINH_NGHIA)) if (!/[?']/.test(m[1])) ham = m[1]; };
  const tai = (h, x) => tinh(h, { x: typeof x === 'object' ? x : tinh(x) });
  // Soát các công thức trong một chuỗi; trả về vế cuối để dòng sau "= ..." nối tiếp
  function chuoi(s, noi, truoc) {
    if (typeof s !== 'string') { loi.add(`${noi}: thiếu chữ`); return null; }
    if (/[{}]/.test(s)) loi.add(`${noi}: còn dấu { } chưa thay: ${s}`);
    const manh = s.split('$');
    if (manh.length % 2 === 0) loi.add(`${noi}: lẻ dấu $: ${s}`);
    manh.filter((_, i) => !(i % 2)).join('').replace(/_{3,}/g, ' ').split('\n').forEach((d) => { for (const k of ['**', '~~', '__']) if (d.split(k).length % 2 === 0) loi.add(`${noi}: dấu ${k} phải mở và đóng trên cùng một dòng: ${d}`); });
    let cuoi = null;
    const dong = (i) => { let v = 0; for (let k = 0; k < i; k += 2) v += manh[k].split('\n').length - 1; return v; }, cacDong = s.split('\n');
    manh.forEach((p, i) => {
      if (!(i % 2)) return;
      soCT++;
      if (/[-+*:]\s*-/.test(p)) loi.add(`${noi}: số âm đứng sau dấu phép tính phải có ngoặc, ví dụ 5 - (-3): ${p}`);
      let n;
      try { n = doc(p); } catch (e) { loi.add(`${noi}: công thức "${p}": ${e.message}`); return; }
      if (/he\(/.test(p) && !/^\s*~/.test(p)) loi.add(`${noi}: hệ phương trình phải có ~ ở đầu: ${p}`);
      if (veCongThuc(p).includes('ct-loi')) loi.add(`${noi}: không vẽ được "${p}"`);
      if (/^\s*~/.test(p) || p.includes('?') || p.includes("'")) return;
      if (/f\(/.test(p)) { if (!ham || p.replace(/f\(/g, '').includes('f')) return; n = doc(thayHam(p)); }
      if (n.k !== 'qh') { cuoi = n; return; }
      const ve = n.ve[0] === null ? [cuoi || truoc, ...n.ve.slice(1)] : n.ve, dkNay = dkDung(dk, cacDong[dong(i)] || '');
      n.dau.forEach((d, k) => {
        if (!ve[k] || !ve[k + 1]) return;
        try {
          if (d === '=' && !(bangTaiNghiem(ve[k], ve[k + 1]) ?? luonBang(ve[k], ve[k + 1], dkNay))) loi.add(`${noi}: hai vế KHÔNG bằng nhau: ${p}`);
          if (d === '!=' && luonBang(ve[k], ve[k + 1], dkNay)) loi.add(`${noi}: hai vế lại bằng nhau: ${p}`);
          if (d === '~=') { const a = tinh(ve[k]), b = tinh(ve[k + 1]), t = gan(a) / gan(b); if (a.can && !ganDung(a, b, p.split('~=').pop())) loi.add(`${noi}: làm tròn sai: ${p}`); else if (Math.abs(t - 1) > 0.06) loi.add(`${noi}: hai vế không gần bằng nhau: ${p}`); }
          if ('<=>='.includes(d) && d !== '=' ) {
            const h = soSanh(tinh(ve[k]), tinh(ve[k + 1]));
            if (!{ '<': h < 0, '>': h > 0, '<=': h <= 0, '>=': h >= 0 }[d]) loi.add(`${noi}: so sánh sai: ${p}`);
          }
        } catch (e) { if (!/chưa có giá trị/.test(e.message)) loi.add(`${noi}: "${p}": ${e.message}`); }
      });
      cuoi = ve[ve.length - 1];
    });
    return cuoi;
  }
  const day = (ds, noi) => { let t = null; (ds || []).forEach((s, i) => { t = chuoi(s, `${noi} dòng ${i + 1}`, t) || t; }); };
  // Đo lại hình phẳng. Trả về số đo thật ở chỗ ghi "?" (hoặc x): {g: góc} hay {d: độ dài}
  function phang(h, noi) {
    Object.keys(h).forEach((k) => { if (!PHANG.includes(k)) loi.add(`${noi}: hình phẳng không có trường "${k}"`); });
    try {
      const P = cacDiem(h.diem), d = (s) => dai(hieu2(P[s[1]], P[s[0]])), v = (s) => hieu2(P[s[1]], P[s[0]]), hoi = {}, tach = (s) => (s || '').split(/\s+/).filter(Boolean), so = (t) => { const m = /^(\d+(?:,\d+)?)\s*(?:°|cm|m|km|dm|mm)?$/.exec(t); return m && Number(m[1].replace(',', '.')); };
      ['doan', 'dut', 'cam', 'xanh', 'duong'].forEach((k) => cacDoan(h[k]).forEach((s) => { if (d(s) < 1e-6) loi.add(`${noi}: đoạn ${s} dài bằng 0`); }));
      const cong = [...(h.tron || '').split(/\s+/).filter(Boolean).map((s) => `(${s})`), h.cung || '', h.cung_cam || '', h.cung_xanh || '', h.cung_dut || ''].flatMap((s) => cacNet(s)).concat((h.to || []).flatMap((s) => cacNet(s, true))).flat();
      cong.forEach(([a, b, t]) => { const o = t.slice(-1); [a, b, ...o].forEach((x) => { if (!P[x]) throw new Error(`hình: chưa có điểm ${x}`); }); if (o && Math.abs(d(o + a) / d(o + b) - 1) > 0.004) loi.add(`${noi}: cung ${a}${b} mà ${a}, ${b} không cách đều tâm ${o}`); });
      [...(h.cham || ''), ...Object.keys(h.chu || {}), ...Object.keys(h.ben || {})].forEach((t) => { if (!P[t]) loi.add(`${noi}: hình không có điểm ${t}`); });
      Object.values(h.ben || {}).forEach((x) => { if (!/^((tren|duoi)( (trai|phai))?|trai|phai)$/.test(x)) loi.add(`${noi}: tên điểm đặt ở phía "${x}" thì máy không hiểu`); });
      soatHinhNT(h, (t) => loi.add(`${noi}: ${t}`));
      if (h.phac) return {};
      (h.bang || '').split('|').forEach((n) => { const ds = tach(n); ds.forEach((s) => { if (Math.abs(d(s) / d(ds[0]) - 1) > 0.004) loi.add(`${noi}: trên hình ${s} không bằng ${ds[0]}`); }); });
      tach(h.vuong).forEach((g) => { if (Math.abs(gocDo(P, g) - 90) > 0.3) loi.add(`${noi}: góc ${g} trên hình là ${gocDo(P, g).toFixed(1)}, không vuông`); });
      tach(h.song).forEach((s, i, ds) => { if (lech(v(s), v(ds[0])) > 0.004 * d(s) * d(ds[0])) loi.add(`${noi}: trên hình ${s} không song song với ${ds[0]}`); });
      const nhom = {};
      (h.goc || []).forEach(([g, t = '', n]) => { const a = gocDo(P, g), x = so(t); if (x !== null && Math.abs(a - x) > 0.6) loi.add(`${noi}: góc ${g} ghi ${t} mà trên hình là ${a.toFixed(1)}°`); if (/^[?x]°?$/.test(t)) hoi.g = a; if (n) { if (nhom[n] !== undefined && Math.abs(nhom[n] - a) > 0.6) loi.add(`${noi}: hai góc cùng ký hiệu mà không bằng nhau (${g})`); nhom[n] = a; } });
      const gc = soatHinhTron(h, P, (t) => loi.add(`${noi}: ${t}`)); if (gc !== undefined) hoi.g = gc;
      let ti = 0;
      Object.entries(h.do || {}).forEach(([s, t]) => { const x = so(t); if (!x) return; const r = d(s) / x; if (ti && Math.abs(r / ti - 1) > 0.012) loi.add(`${noi}: ${s} ghi ${t}, không đúng tỉ lệ với đoạn khác trên hình`); ti = ti || r; });
      Object.entries(h.do || {}).forEach(([s, t]) => { if (ti && /^[?x](\s*(cm|m|km|dm|mm))?$/.test(t)) hoi.d = d(s) / ti; });
      return hoi;
    } catch (e) { loi.add(`${noi}: ${e.message}`); return {}; }
  }
  // Biểu đồ: đủ số cho mọi tên, số nằm trong trục và đọc được trên vạch, phần trăm cộng lại đủ 100
  function bieuDo(h, noi) {
    const sai = (t) => loi.add(`${noi}: ${t}`), so = (x) => { const g = tinh(String(x)); return Number(g.t) / Number(g.m); };
    Object.keys(h).forEach((k) => { if (!BIEU_DO[h.loai].includes(k)) sai(`hình "${h.loai}" không có trường "${k}"`); });
    if (h.loai === 'vat') { if (!['bi', 'the', 'xucxac'].includes(h.kieu) || !(h.ds || []).length) return sai('hình "vat" phải có kieu (bi, the, xucxac) và ds'); if (h.kieu === 'bi') h.ds.forEach(([n, m]) => { if (!(+n > 0) || !['đỏ', 'xanh', 'vàng', 'trắng', 'tím'].includes(m)) sai(`viên bi "${n} ${m}" không vẽ được`); }); const co = h.kieu === 'bi' ? h.ds.map((x) => x[1]) : h.ds; (h.to || []).forEach((t) => { if (!co.includes(t)) sai(`hình không có "${t}" để tô`); }); return; }
    if (!Array.isArray(h.ten) || !Array.isArray(h.so) || h.so.length !== h.ten.length || (h.so2 && h.so2.length !== h.ten.length)) return sai('biểu đồ phải có mỗi tên một số');
    if (h.loai === 'quat') { const t = h.so.reduce((x, y) => x + so(y), 0); if (!h.trong && t !== 100) sai(`các phần trăm cộng lại được ${t}, không phải 100`); if (h.so.some((x) => so(x) / t < 0.095)) sai('có hình quạt nhỏ quá, không ghi được số'); return; }
    if (h.loai === 'tranh') { if (!['sach', 'cay', 'bong'].includes(h.hinh) || !h.moi) sai('biểu đồ tranh phải có "hinh" (sach, cay, bong) và "moi"'); if (h.so.some((x) => so(x) > 9 || so(x) * 2 % 1)) sai('biểu đồ tranh chỉ vẽ được tới 9 hình, lẻ nửa hình'); return; }
    const [tu, den, buoc] = [Number(h.tu || 0), Number(h.den), Number(h.buoc)], day = [h.so, h.so2].filter(Boolean).flat().map(so);
    if (!(den > tu) || !(buoc > 0) || Math.abs((den - tu) / buoc % 1) > 1e-9 || (den - tu) / buoc > 8) return sai('biểu đồ phải có den, buoc, chia trục chẵn vạch và không quá 8 vạch');
    if (h.so2 && !(h.chu || []).length) sai('biểu đồ hai dãy số phải có "chu"');
    day.forEach((v) => { if (v < tu || v > den) sai(`số ${v} nằm ngoài trục từ ${tu} tới ${den}`); if (!h.ghi && Math.abs((v - tu) / buoc * 2 % 1) > 1e-9) sai(`số ${v} không nằm trên vạch hay giữa hai vạch, em không đọc được; thêm "ghi": true`); });
  }
  const hinh = (h, noi) => {
    if (!h) return;
    if (!HINH.includes(h.loai)) return loi.add(`${noi}: không có loại hình "${h.loai}"`);
    if (h.loai === 'thanh' && !(h.ds && h.ds.length)) loi.add(`${noi}: hình thanh thiếu "ds"`);
    if (h.loai === 'bang') {
      if (!Array.isArray(h.hang) || h.hang.length < 2 || h.hang.some((g) => g.length !== h.hang[0].length || g.length < 3)) return loi.add(`${noi}: bảng phải có từ 2 hàng, các hàng dài bằng nhau`);
      h.hang.flat().forEach((o) => chuoi(/[$\p{L}✓✗]/u.test(o) ? o : `$${o}$`, noi + ' bảng'));
      if (h.luat) h.hang[0].slice(1).forEach((x, i) => h.hang.slice(1).forEach((g) => { const y = g[i + 1]; if (x !== '?' && y !== '?' && !bang(tai(h.luat, x), tinh(y))) loi.add(`${noi}: bảng ghi x = ${x}, y = ${y}, không đúng với ${h.luat}`); }));
    }
    if (h.loai === 'toado') {
      const doan = (k) => Array.isArray(k) && k.length === 2 && k[0] <= 0 && k[1] >= 0 && k[1] > k[0];
      if (!doan(h.x) || !doan(h.y)) return loi.add(`${noi}: hình toạ độ phải có x, y dạng [từ, đến] chứa số 0`);
      const trong = (v, k) => { const g = tinh(String(v)), z = Number(g.t) / Number(g.m); return z >= k[0] && z <= k[1]; };
      (h.diem || []).forEach((p) => { if (!trong(p.x, h.x) || !trong(p.y, h.y)) loi.add(`${noi}: điểm (${p.x}; ${p.y}) nằm ngoài khung hình`); if (p.nhan) { chuoi(p.nhan, noi + ' hình'); const m = DIEM.exec(p.nhan); if (m && !/[?a-z]/i.test(m[1] + m[2]) && !(bang(tinh(m[1]), tinh(String(p.x))) && bang(tinh(m[2]), tinh(String(p.y))))) loi.add(`${noi}: nhãn ${p.nhan} khác toạ độ (${p.x}; ${p.y})`); } });
      (h.dung || []).forEach((k) => { if (!trong(k.x, h.x)) loi.add(`${noi}: đường dựng đứng x = ${k.x} nằm ngoài khung hình`); if (k.nhan) chuoi(k.nhan, noi + ' hình'); });
      (h.duong || []).forEach((k) => { tai(k.ham, '1'); if (k.nhan) { chuoi(k.nhan, noi + ' hình'); const m = [...k.nhan.matchAll(DINH_NGHIA)][0]; if (m && !luonBang(m[1], k.ham)) loi.add(`${noi}: nhãn ${k.nhan} khác đường vẽ ${k.ham}`); } });
    }
    if (h.loai === 'cho') { if (!(h.ds || []).length || h.ds.some((t) => !CHO_MEO.includes(t))) loi.add(`${noi}: hình con mèo, "ds" chỉ gồm ${CHO_MEO.join(', ')}`); return; }
    if (BIEU_DO[h.loai]) bieuDo(h, noi);
    soatHinhTS(h, (t) => loi.add(`${noi}: ${t}`), (t) => xem.push([noi.split('/')[0], `${noi}: ${t}`]));
    if (h.loai === 'phang') phang(h, noi);
    soatHinhKhoi(h, (t) => loi.add(`${noi}: ${t}`));
    if (h.loai === 'truc' && !(Number.isFinite(h.tu) && h.den > h.tu && h.chia >= 1 && Array.isArray(h.diem))) loi.add(`${noi}: trục số phải có đủ tu, den, chia, diem`);
    if (h.loai === 'cau' && !((h.manh || []).length > 1 && h.manh.every((m) => m[0]) && h.manh.some((m) => m[1]))) loi.add(`${noi}: hình câu phải có "manh" là các cặp [chữ, tên phần]`);
    if (h.loai === 'vo' && (!(h.dong || []).length || (h.nhan && h.nhan.length !== h.dong.length) || (h.sang || []).some((i) => !h.dong[i]))) loi.add(`${noi}: trang vở phải có "dong", mỗi dòng một "nhan", "sang" là số thứ tự dòng`);
    if (h.loai === 'truc' && h.mien) { try { const m = bienMien(h.mien); [m.lo, m.hi].forEach((x) => { if (x !== null && !(x >= h.tu && x <= h.den)) loi.add(`${noi}: mốc ${x} nằm ngoài trục số`); }); } catch (e) { loi.add(`${noi}: ${e.message}`); } }
    if (h.loai === 'truc') (h.diem || []).forEach((p) => p.nhan || loi.add(`${noi}: điểm ${p.x} trên trục số thiếu nhan`));
  };

  // "Cho $~x = 0$ thì $~y = 4$" không phải phương trình: thử hai số ấy vào hàm số đang nói tới
  const CHO = /[Cc]ho \$~([xy]) = ([^$=]+)\$(?: thì \$~([xy]) = ([^$=]+)\$)?/g;
  const ptTrong = (s, noi) => phuongTrinh(ham ? ('' + s).replace(CHO, (_, u, a, v, b) => { if (v && !/ dòng$/.test(noi) && !bang(tai(ham, u === 'x' ? a : b), tinh(u === 'x' ? b : a))) loi.add(`${noi}: ${u} = ${a}, ${v} = ${b} không hợp với hàm số ${ham}`); return ''; }) : s, (t) => loi.add(`${noi}: ${t}`));
  // Soát nghiệm. Trả về true nếu máy đã soát được đáp án của câu.
  function soatNghiem(c, noi) {
    const trongDe = ptTrong(c.de, noi + ' đề').filter((x) => !/^~?\s*[a-z]\s*=\s*\S+$/.test(x.p) || (TIM_X.test(c.de) && !(ham && /y\s*=/.test(x.p)))), hoi = TIM_X.test(c.de);
    (c.goi_y || []).forEach((s) => ptTrong(s, noi));
    // Hai phương trình trong cùng một dòng lời giải ("$~2x = 8$ thì $~x = 4$") phải cùng nghiệm
    (c.giai || []).forEach((s) => ptTrong(s, noi).forEach((x, i, ds) => { if (i && x.an === ds[0].an && x.ng !== ds[0].ng) loi.add(`${noi} lời giải: "${ds[0].p}" có nghiệm ${ds[0].ng} mà "${x.p}" có nghiệm ${x.ng}`); }));
    let goc = c.pt ? ptTrong('$~' + c.pt + '$', noi + ' pt')[0] : trongDe.length === 1 ? trongDe[0] : null, xong = false;
    if (c.pt && !goc) { loi.add(`${noi}: "pt" không phải phương trình bậc nhất một ẩn: ${c.pt}`); return false; }
    if (goc && !c.pt && !hoi && c.dang !== 'chon') goc = null;
    // Lời giải của câu tìm nghiệm: dòng nào cũng phải cùng nghiệm
    const cungNghiem = (ds, ng, an, ten) => ds.forEach((s) => ptTrong(s, noi).forEach((x) => { if (x.an === an && x.ng !== ng) loi.add(`${noi} ${ten}: nghiệm là ${x.ng}, đáng lẽ ${ng}: ${x.p}`); }));
    if (c.dang === 'dien' && goc) {
      let dung = goc.ng;
      if (c.hoi) dung = /\d/.test(goc.ng) ? raChuoi(tinh(c.hoi, { [goc.an]: tinh(goc.ng) })) : null;
      if (raChuoi(tinh(c.dap)) !== dung) loi.add(`${noi}: đáp số ${c.dap} khác nghiệm ${dung} của ${goc.p}`);
      cungNghiem(c.goi_y || [], goc.ng, goc.an, 'gợi ý'); cungNghiem(c.giai, goc.ng, goc.an, 'lời giải'); xong = true;
    } else if (c.dang === 'chon') {
      const ds = [c.dung, ...c.nhieu.map(noiDung)], can = c.nghiem ? raChuoi(tinh(c.nghiem)) : goc && goc.ng;
      const g = ds.map((s) => { const q = ptTrong(s, noi + ' lựa chọn'); return q.length === 1 ? q[0].ng : hoi || c.pt ? giaTri(s) : null; });
      if (can !== null && can !== undefined && can !== false && g[0] !== null) {
        g.forEach((v, i) => { if (v === null) { if (i) xem.push([noi.split('/')[0], `${noi}: lựa chọn "${ds[i]}" máy không thử vào phương trình được`]); } else if ((v === can) !== (i === 0)) loi.add(`${noi}: lựa chọn "${ds[i]}" ${i ? 'cũng đúng nghiệm ' + can : `có nghiệm ${v}, đáng lẽ ${can}`}`); });
        cungNghiem(c.giai, can, goc ? goc.an : 'x', 'lời giải'); xong = true;
      }
    } else if (c.dang === 'sap-xep') {
      const ds = c.buoc.flatMap((s) => ptTrong(s, noi + ' bước'));
      ds.forEach((x) => { if (x.an === ds[0].an && x.ng !== ds[0].ng) loi.add(`${noi}: các bước không cùng nghiệm: ${ds[0].p} (${ds[0].ng}) và ${x.p} (${x.ng})`); });
    } else if (c.dang === 'ghep') {
      const g = c.cap.map(([a, b]) => [ptTrong(a, noi)[0], ptTrong(b, noi)[0]]);
      if (g.every((x) => x[0] && x[1] && x[0].an === x[1].an)) { g.forEach((x, i) => g.forEach((z, j) => { if ((x[0].ng === z[1].ng) !== (i === j)) loi.add(`${noi}: ${c.cap[i][0]} và ${c.cap[j][1]} ${i === j ? 'KHÔNG cùng nghiệm' : 'cũng ghép được'}`); })); xong = true; }
    } else if (c.dang === 'tim-loi' && c.dong) {
      const ds = c.dong.map((s) => ptTrong(s, noi + ' dòng')[0]);
      if (ds.every(Boolean)) {
        const sua = ptTrong(c.sua, noi + ' sửa');
        ds.forEach((x, i) => { if (i && (x.ng === ds[i - 1].ng) === (i === c.sai)) loi.add(`${noi}: dòng ${i + 1} ${i === c.sai ? 'ghi là sai nhưng vẫn đúng nghiệm' : 'cũng sai nghiệm'}: ${c.dong[i]}`); });
        if (!sua.length) loi.add(`${noi}: câu sửa chưa có phương trình nào`);
        sua.forEach((x) => { if (x.ng !== ds[0].ng) loi.add(`${noi}: câu sửa có nghiệm ${x.ng}, đáng lẽ ${ds[0].ng}`); });
        cungNghiem(c.giai, ds[0].ng, ds[0].an, 'lời giải'); xong = true;
      }
    }
    return xong;
  }

  // Câu về hàm số. Trả về true nếu máy đã soát được đáp án.
  //   "ham": hàm số của câu, không ghi thì lấy hàm số viết trong đề.  "qua": các điểm mà đồ thị cần tìm phải đi qua
  function soatHam(c, noi) {
    ham = null; nhoHam(c.de); if (c.ham) ham = c.ham;
    const trongHinh = (c.hinh && c.hinh.duong) || [], bangSo = c.hinh && c.hinh.loai === 'bang' && c.hinh;
    if (ham && trongHinh.length === 1 && !luonBang(ham, trongHinh[0].ham)) loi.add(`${noi}: hàm số ${ham} khác đường vẽ ${trongHinh[0].ham}`);
    const tren = (h, x, y) => bang(tai(h, x), tinh(y));
    if (c.dang === 'chon') {
      const ds = [c.dung, ...c.nhieu.map(noiDung)], nguoc = /\*\*không\*\*/.test(c.de);
      const diem = ds.map((s) => DIEM.exec(s)), cong = ds.map((s) => [...s.matchAll(DINH_NGHIA)][0]);
      if (ham && diem.every((m) => m && !/[a-z?]/i.test(m[1] + m[2]))) { diem.forEach((m, i) => { if (tren(ham, m[1], m[2]) === (i === 0) === nguoc) loi.add(`${noi}: điểm ${ds[i]} ${i ? 'cũng hợp với đề' : 'KHÔNG hợp với đề'}, hàm số ${ham}`); }); return true; }
      if (cong.every(Boolean) && (c.qua || c.ham)) {
        cong.forEach((m, i) => { const ok = c.qua ? c.qua.every((q) => { const d = DIEM.exec(q); return tren(m[1], d[1], d[2]); }) : luonBang(m[1], c.ham); if (ok !== (i === 0)) loi.add(`${noi}: ${ds[i]} ${i ? 'cũng đúng' : 'KHÔNG đúng'}`); });
        return true;
      }
    }
    if (c.dang === 'dien') {
      const so = (d, x, y) => { if (!tren(d, x, y)) loi.add(`${noi}: x = ${x}, y = ${y} không hợp với hàm số ${d}`); return true; };
      if (bangSo && bangSo.luat) { const [a, b] = bangSo.hang, i = a.findIndex((x, k) => x === '?' || b[k] === '?'); if (i > 0) return so(bangSo.luat, a[i] === '?' ? c.dap : a[i], b[i] === '?' ? c.dap : b[i]); }
      if (!ham) return false;
      const f = /Tính \$f\(([^$]+)\)\$/.exec(c.de), x = /khi \$~x = ([^$=]+)\$/.exec(c.de), y = /khi \$~(?:y|f\(x\)) = ([^$=]+)\$/.exec(c.de), d = DIEM.exec(c.de);
      if (f || x) return so(ham, (f || x)[1], c.dap);
      if (y) return so(ham, c.dap, y[1]);
      if (d && /[a-z]/.test(d[1]) !== /[a-z]/.test(d[2])) return so(ham, ...[d[1], d[2]].map((t) => (/[a-z]/.test(t) ? t.replace(/[a-z]/, `(${c.dap})`) : t)));
    }
    return false;
  }

  // "so_hinh": cách tính đáp số từ các số trên hình (a, b, c... là dãy đầu, A, B, C... là dãy hai)
  function soatSoHinh(c, noi) {
    if (!c.so_hinh) return false;
    if (!c.hinh) { loi.add(`${noi}: có "so_hinh" mà không có hình`); return false; }
    const g = tinh(c.so_hinh, soTrenHinh(c.hinh)), dung = (s) => { const t = congThucTrong(s) || (/^-?[\d,]+$/.test(s) ? s : null); return t && !cacBien(doc(t)).size ? bang(tinh(t), g) : null; };
    if (c.dang === 'dien') { if (!bang(tinh(c.dap), g)) loi.add(`${noi}: đáp số ${c.dap} khác ${raChuoi(g)} tính từ hình`); return true; }
    if (c.dang !== 'chon' || dung(c.dung) === null) { loi.add(`${noi}: "so_hinh" chỉ dùng cho câu điền số, hoặc câu chọn có đáp án là số`); return false; }
    [c.dung, ...c.nhieu.map(noiDung)].forEach((s, i) => { if (dung(s) === (i > 0)) loi.add(`${noi}: lựa chọn "${s}" ${i ? 'cũng đúng' : 'KHÔNG đúng'} với hình`); });
    return true;
  }

  // Ghép mảnh thành câu: mỗi cách ghép phải dùng đủ mọi mảnh, mảnh thừa phải khác các mảnh dùng tới và có lời giải thích
  function ghepCau(c, noi) {
    if (!Array.isArray(c.manh) || c.manh.length < 2) return loi.add(`${noi}: câu ghép phải có "manh"`);
    const thua = c.thua || [], tat = [...c.manh, ...thua.map((t) => t.c)].map((s) => ('' + s).toLowerCase());
    if (new Set(tat).size < tat.length) loi.add(`${noi}: có hai mảnh giống nhau`);
    thua.forEach((t) => { if (!t.c || !t.vi) loi.add(`${noi}: mảnh thừa phải có "c" và "vi"`); });
    cachGhep(c).forEach((ds, k) => { if ([...ds].sort((a, b) => a - b).join() !== c.manh.map((_, i) => i).join()) loi.add(`${noi}: cách ghép "${(c.cach || [])[k - 1]}" không dùng đúng các mảnh`); });
    if (new Set(cachGhep(c).map(String)).size < cachGhep(c).length) loi.add(`${noi}: có hai cách ghép giống nhau`);
    cachGhep(c).forEach((_, k) => { const s = cauGhep(c, k); if (/ [,.]|,,|, ?\.$/.test(s)) loi.add(`${noi}: câu ghép xong sai dấu câu: ${s}`); });
    // Câu thay mượn "cuoi" của câu gốc, nên câu kể đi sau câu hỏi hay bị dính dấu hỏi
    const hoi = /^(who|whose|what|when|where|which|why|how|is|are|am|do|does|did|can|could|will|would|shall|should|may|must|has|have|was|were)\b/i.test(cauGhep(c));
    if (c.cuoi === '?' && !hoi) loi.add(`${noi}: câu kể mà kết thúc bằng dấu hỏi: ${cauGhep(c)}`);
  }
  // Phần viết vào vở: đủ khung, mục chấm có đủ lời cho bố mẹ, mỗi phe có đáp án mẫu đúng số câu của khung
  function phanViet(v, noi, lop9) {
    const co = (o, ten, cho) => { truong(o, TRUONG[ten], cho); TRUONG[ten].filter((k) => !['dau', 'cach', 'goi_y', 'hai_bai', 'uu_tien', 'doc', 'cau', 'cham', 'yeu', 'nua', 'theo', 'diem', 'phan', 'y', 'nhap', 'pt', 'dk', 'ks', 'tg', 'bh'].concat(ten === 'viet' ? 'hoi' : ten === 'phe' ? ['thua', 'dich'] : []).includes(k)).forEach((k) => { if (!o[k] || !o[k].length) loi.add(`${cho}: thiếu "${k}"`); }); };
    if (v.phan || v.de.some((d) => d.phan)) return baiDai(v, noi, co, lop9);
    co(v, 'viet', noi); if (v.hoi && v.hoi.length !== 3) loi.add(`${noi}: "hoi" phải có đủ ba câu`); if (v.hai_bai) co(v.hai_bai, 'hai_bai', noi + ' hai bài');
    (v.khung || []).forEach((k, i) => co(k, 'khung', `${noi} khung ${i + 1}`)); (v.muc || []).forEach((k, i) => co(k, 'muc', `${noi} mục chấm ${i + 1}`));
    if (v.uu_tien && [...v.uu_tien].sort().join() !== (v.muc || []).map((_, i) => i).join()) loi.add(`${noi}: "uu_tien" phải kể đủ các mục chấm`);
    (v.de || []).forEach((d, i) => { const o = `${noi} đề ${i + 1}`; co(d, 'de', o); if ((d.phe || []).length < 2) loi.add(`${o}: phải có từ hai phe để em chọn`);
      (d.phe || []).forEach((p) => { const q = `${o} "${p.ten}"`; co(p, 'phe', q); if ((p.mau || []).length !== (v.khung || []).length) loi.add(`${q}: đáp án mẫu phải có ${v.khung.length} câu như khung`); (p.li || []).forEach((l) => { co(l, 'li', `${q}, lí do "${l.c}"`); ghepCau(l, `${q}, lí do "${l.c}"`); }); }); });
  }

  // Bài viết nhiều đoạn: mỗi "phan" là một đoạn có khung riêng, bài mẫu xếp theo từng đoạn. Cách viết ở SOAN-BAI.md mục 11
  // Bài giải mẫu của một đề viết vở môn Toán
  function mauVo(d, mau, id, o) {
    dk = [...dieuKien(d.doc), ...(d.dk || '').split(';').map((x) => x.trim()).filter(Boolean)]; day(mau.flatMap((s) => s.split('\n')), o + ' bài giải mẫu'); dk = []; const keu = (t) => loi.add(`${o}: ${t}`); if (d.ks) soatMauKS(d.ks, mau, keu); else if (d.tg) soatDong(mau, d.tg, keu, (t) => xem.push([id, `${o}: ${t}`])); else if (soatMauBacHai(d, mau, keu)) { /* đã soát */ } else if (soatHe({ dang: '', de: '', pt: d.pt, giai: mau }, keu) === null && soatBpt({ dang: '', de: '', pt: d.pt, dk: d.dk, giai: mau }, keu) === null && soatRutGon(d.doc, mau, keu) === null && !d.nt) xem.push([id, `${o}: máy không soát được bài giải mẫu, tự làm lại bằng tay`]);
    const nhac = (t) => xem.push([id, `${o}: ${t}`]); if (d.nt) nhac('máy đã thử các khẳng định trên hình, còn lí do trong ngoặc và đủ bước chưa thì đọc bằng tay'); if (/để \$~?A\b/.test(d.doc)) nhac('máy chưa soát câu tìm x, tự làm lại bằng tay'); if (d.pt && !d.doc.includes(d.pt)) nhac('máy đã giải "pt", còn đề bằng lời có đúng "pt" không, điều kiện và câu trả lời thì đọc bằng tay'); if (Array.isArray(d.bh) && !d.bh.every(Boolean)) nhac('có mục chấm chưa ghi "bh", tự làm lại bằng tay mục ấy');
  }
  // Riêng Văn 9 (SOAN-BAI.md mục 14): lúc nào thì một nửa, dòng "Riêng đề này", bài mẫu chưa đủ điểm, bài mẫu đúng độ dài đã dặn
  function vietVan9(v, noi) {
    const dem = (ds) => ds.join(' ').split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length, tong = cong(v.muc.map((m) => m.diem || 0));
    v.muc.forEach((m, i) => { if (m.diem && !m.nua !== (m.diem === 0.25)) loi.add(`${noi} mục chấm ${i + 1}: mục 0,25 điểm không có "nua", mục khác thì phải có`); });
    if (v.dem && (v.dem.length !== 3 || v.dem[0] >= v.dem[1])) loi.add(`${noi}: "dem" là [ít nhất, nhiều nhất, số chữ đề cần]`);
    v.de.forEach((d, i) => {
      const o = `${noi} đề ${i + 1}`, phan = d.phan || v.phan;
      if (d.cau && (d.cau.length !== phan.length || phan.some((p) => p.y))) loi.add(`${o}: "cau" phải có đúng mỗi phần một câu hỏi`);
      day([...(d.cau || []), ...(d.cham || [])], o); if (!d.cham || d.cham.length !== v.muc.length) loi.add(`${o}: "cham" phải có mỗi mục chấm một dòng, bỏ trống được`);
      if (!d.yeu) return loi.add(`${o}: thiếu "yeu", bài mẫu chưa đủ điểm`);
      truong(d.yeu, TRUONG.yeu, `${o} bài chưa đủ điểm`); day([...(d.yeu.bai || []), ...(d.yeu.vi || [])], `${o} bài chưa đủ điểm`);
      if (!(d.yeu.diem < tong) || d.yeu.diem * 4 % 1 || !(d.yeu.bai || []).length || !(d.yeu.vi || []).length) loi.add(`${o}: "yeu" phải có "bai", "vi" và "diem" thấp hơn ${tong}`);
      if (v.dem) d.phe.forEach((p) => { const n = dem(d.cau ? p.mau[p.mau.length - 1] : p.mau.flat()); if (n < v.dem[0] || n > v.dem[1]) loi.add(`${o} "${p.ten}": bài mẫu có ${n} chữ, ngoài khoảng ${v.dem[0]} đến ${v.dem[1]}`); });
    });
  }
  // Bài thơ em tự làm, bố mẹ xem mà không chấm: có câu khen, câu hỏi soạn sẵn; bài mẫu đúng số tiếng, số dòng đã dặn. Vần thì đọc bằng tai
  function baiThoTuLam(v, noi) {
    const k = v.khong_cham, lien = [...(k.khen || []), ...(k.hoi || [])];
    truong(k, ['khen', 'hoi', 'tieng', 'dong'], noi + ' "khong_cham"'); day(lien, noi + ' câu soạn sẵn');
    if ((k.khen || []).length < 2 || (k.hoi || []).length < 2 || !k.tieng || (k.dong || []).length !== 2) loi.add(`${noi}: "khong_cham" phải có "khen", "hoi" từ hai câu, "tieng" là số tiếng một dòng, "dong" là [ít nhất, nhiều nhất]`);
    if (lien.some((s) => /[$*…]/.test(s)) || lien.some((s, i) => lien.some((x, j) => i !== j && x.includes(s)))) loi.add(`${noi}: câu soạn sẵn đi thẳng vào lời nhắn: viết trọn câu, không ký hiệu, không câu nào nằm trong câu khác`);
    if (lien.some((s) => s !== s.trim() || / {2}|\n/.test(s))) loi.add(`${noi}: câu soạn sẵn thừa dấu cách hoặc xuống dòng, app sẽ không bỏ ra được`);
    const dau = lien.map((s) => s.split(' ')).flatMap((t) => [t.slice(0, 4).join(' '), t.slice(-4).join(' ')]);
    if (lien.some((s, i) => s.split(' ').length < 5 || dau.some((x, j) => j >> 1 !== i && s.includes(x)))) loi.add(`${noi}: câu soạn sẵn phải từ năm tiếng, bốn tiếng đầu và bốn tiếng cuối không trùng với câu nào khác, vì app nhận ra câu bố mẹ đã sửa nhờ mấy tiếng ấy`);
    if (v.mau_doc || v.chon || v.de.length < 2) loi.add(`${noi}: bài thơ phải có từ hai đề (bài mẫu em đọc là của đề khác), không có "mau_doc", "chon"`);
    if (!Array.isArray(v.muc) || v.muc.length || v.dem || v.toan || v.uu_tien) loi.add(`${noi}: bài thơ không chấm thì "muc" để trống [], không có "uu_tien", "dem", "toan"`);
    v.de.forEach((d, i) => { const phan = d.phan || v.phan || []; if (/\*\*/.test(d.hoi)) loi.add(`${noi} đề ${i + 1}: tên đề hiện nguyên chữ, đừng in đậm`);
      if (phan.length !== 1 || phan.some((p) => p.y || p.nhap) || (d.phe || []).length !== 1 || d.phe.some((p) => p.li || p.thua) || d.cau || d.cham || d.yeu || d.doc) loi.add(`${noi} đề ${i + 1}: bài thơ chỉ có một "phan" (không "y", không "nhap"), một "phe", không có "li", "thua", "cau", "cham", "yeu", "doc"`);
      d.phe.forEach((p) => p.mau.forEach((m) => { const co = m.filter(Boolean); if (k.dong && (co.length < k.dong[0] || co.length > k.dong[1])) loi.add(`${noi} đề ${i + 1}: bài thơ mẫu có ${co.length} dòng, ngoài khoảng ${k.dong.join(' đến ')}`); co.forEach((s) => { const n = s.split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length; if (n !== k.tieng) loi.add(`${noi} đề ${i + 1}: dòng thơ "${s}" có ${n} tiếng, phải là ${k.tieng}`); }); })); });
  }
  function baiDai(v, noi, co, lop9) {
    if (v.khong_cham && (!Array.isArray(v.muc) || v.de.some((d) => !(d.phe || []).length || d.phe.some((p) => !Array.isArray(p.mau) || !p.mau.every(Array.isArray))))) return loi.add(`${noi}: bài thơ phải có "muc": [], và mỗi "phe" có "mau": [["dòng một", "dòng hai", …]]`);
    if (v.toan) v.de.forEach((d, i) => soatVoKhoi(d, (t) => loi.add(`${noi} đề ${i + 1}: ${t}`)));
    truong(v, TRUONG.bai_dai, noi); (v.khong_cham ? ['soat', 'de'] : ['soat', 'muc', 'de']).forEach((k) => { if (!v[k] || !v[k].length) loi.add(`${noi}: thiếu "${k}"`); });
    const bo = (ds, o) => ds.forEach((p, i) => { const q = `${o} đoạn ${i + 1}`; truong(p, TRUONG.phan, q); if (!p.ten || !(p.khung || []).length) loi.add(`${q}: thiếu "ten" hoặc "khung"`); (p.khung || []).forEach((k, j) => co(k, 'khung', `${q} khung ${j + 1}`)); day(p.goi_y || [], q + ' gợi ý'); });
    if (v.phan) bo(v.phan, noi);
    if (v.mau_doc) { truong(v.mau_doc, ['ten', 'doan'], noi + ' bài mẫu cho em đọc'); (v.mau_doc.doan || []).forEach((x) => { if (Array.isArray(x) ? x.length !== 2 || !['giua', 'phai'].includes(x[0]) : typeof x !== 'string') loi.add(`${noi}: "mau_doc" mỗi đoạn là một chuỗi, hoặc ["giua" | "phai", chuỗi]`); }); }
    day(v.hoi || [], noi + ' câu hỏi'); day(v.soat || [], noi + ' tự soát'); v.muc.forEach((k, i) => { co(k, 'muc', `${noi} mục chấm ${i + 1}`); if (/[$*]/.test(k.khen + k.sua + k.sua_ngan)) loi.add(`${noi} mục chấm ${i + 1}: "khen", "sua", "sua_ngan" đi thẳng vào lời nhận xét, viết bằng lời, không dùng ký hiệu`); });
    if (v.uu_tien && [...v.uu_tien].sort().join() !== v.muc.map((_, i) => i).join()) loi.add(`${noi}: "uu_tien" phải kể đủ các mục chấm`);
    if (v.khong_cham) baiThoTuLam(v, noi);
    const diem = v.muc.filter((m) => m.diem); if (diem.length && (diem.length < v.muc.length || (v.toan ? diem.some((m) => m.diem * 4 % 2) : !(lop9 ? [1, 2, 3, 4] : [4]).includes(diem.reduce((x, m) => x + m.diem, 0))))) loi.add(`${noi}: mục chấm phải cùng có "diem", ${v.toan ? 'mỗi mục 0,5 điểm hoặc hơn, để còn chấm được một nửa' : `cộng lại đúng ${lop9 ? '1, 2, 3 hay 4' : 4}`}`);
    if (lop9 && !v.toan && !v.khong_cham) vietVan9(v, noi);
    if (v.toan && (!diem.length || (v.phan || []).length !== 1 || v.de.length < 2 || v.de.some((d) => !d.doc || d.phe.length !== 1))) loi.add(`${noi}: bài Toán phải có điểm, một "phan", từ hai đề, đề nào cũng có "doc" và một "phe"`);
    v.de.forEach((d, i) => {
      const o = `${noi} đề ${i + 1}`, phan = d.phan || v.phan; co(d, 'de', o); if (d.phan) bo(d.phan, o); if (typeof d.doc === 'string') chuoi(d.doc, o + ' bài đọc');
      if (!phan) return loi.add(`${o}: thiếu "phan"`);
      if (/\*\*|~~/.test(d.hoi)) loi.add(`${o}: lời đề "hoi" hiện chữ trơn, đừng đánh dấu đậm hay gạch`);
      if (v.toan) mauVo(d, d.phe[0].mau[0], noi.split('/')[0], o);
      if (d.phe.length > 1 && !(v.hoi || [])[0]) loi.add(`${o}: có nhiều phe mà thiếu câu hỏi chọn phe`);
      if (phan.length === 1 && phan[0].nhap && phan[0].nhap.split('\n').length !== (phan[0].khung || []).length) loi.add(`${o}: bài một đoạn thì "nhap" phải có đúng một dòng cho mỗi ô của khung`);
      const nhap = phan.filter((p) => !p.y && p.nhap).length; if (nhap && nhap < phan.filter((p) => !p.y).length) loi.add(`${o}: đoạn thì có câu gợi dàn ý "nhap", đoạn thì không`);
      d.phe.forEach((p) => {
        const q = `${o} "${p.ten}"`; truong(p, TRUONG.phe, q);
        if ((p.mau || []).length !== phan.length || (!v.khong_cham && p.mau.some((m, k) => m.length !== phan[k].khung.length))) loi.add(`${q}: bài mẫu phải đủ từng đoạn, mỗi đoạn đúng số câu của khung`);
        const li = p.li || [], y = phan.filter((x) => x.y).length; [...li, ...(p.thua || [])].forEach((l) => truong(l, ['c', 'vi'], q + ' ý'));
        if ((p.thua || []).some((l) => !l.vi)) loi.add(`${q}: ý thừa phải có "vi"`);
        if (li.length ? !v.chon || li.length <= v.chon || !(v.hoi || [])[1] : v.chon) loi.add(`${q}: "li", "chon" và câu hỏi chọn ý phải đi cùng nhau, "li" nhiều hơn "chon"`);
        if (phan.length > 1 && y !== (li.length ? v.chon : 0)) loi.add(`${q}: số đoạn có "y" phải bằng "chon"`);
      });
    });
  }

  function motCau(c, noi) {
    if (c.kh) c = doiKhoi(c, (t) => loi.add(`${noi}: ${t}`), (t) => loi.add(`${noi}: ${t}`));      // hình trụ, nón, cầu: đổi ra "dt" rồi soát như thường
    if (['go-chu', 'dien-khung'].includes(c.dang) || c.trong_cau) {      // dạng riêng của môn Tiếng Anh, không dính tới công thức
      [['đề', c.de], ['câu gốc', c.cau_goc], ['câu', c.cau_go], ['đoạn', c.doan], ['chỗ sửa', c.sua]].forEach(([t, s]) => s && chuoi(s, `${noi} ${t}`)); day(c.goi_y, noi + ' gợi ý'); day(c.giai, noi + ' lời giải');
      if (!c.giai || !c.giai.length) loi.add(`${noi}: thiếu lời giải`);
      Object.values(c.vi || {}).forEach((s) => s && chuoi(s, noi + ' vì sao sai')); dangAnh(c, (t) => loi.add(`${noi}: ${t}`));
      return false;
    }
    dk = [...dieuKien(c.de), ...(c.dk || '').split(';').map((x) => x.trim()).filter(Boolean)];
    const tren = c.hinh && c.hinh.loai === 'phang' && c.dang === 'dien' ? phang(c.hinh, noi) : {}, doDuoc = tren.g ?? tren.d, dap = c.dang === 'dien' && c.kieu !== 'cap' && Number(raThapPhan(tinh(c.dap)).replace(',', '.'));
    if (doDuoc !== undefined && Math.abs(doDuoc - dap) > (tren.g ? 0.6 : Math.max(0.012 * dap, c.tg ? (/,/.test(c.dap) ? 0.06 : 0.51) : 0))) loi.add(`${noi}: đáp số ${c.dap} mà đo trên hình được ${doDuoc.toFixed(2)}`);
    const lg = soatLuongGiac(c, (t) => loi.add(`${noi}: ${t}`), (t) => { if (!xem.some((x) => x[1] === `${noi}: ${t}`)) xem.push([noi.split('/')[0], `${noi}: ${t}`]); }); if (lg === false && ['chon', 'tim-loi', 'ghep', 'dung-sai'].includes(c.dang)) motPhan.add(noi);      // tỉ số lượng giác: kiem-tra-luong-giac.mjs dựng hình rồi soát
    const dt = lg !== null ? null : soatDuongTron(c, (t) => loi.add(`${noi}: ${t}`)), bh = lg !== null || dt !== null ? null : soatBacHai(c, (t) => loi.add(`${noi}: ${t}`)), hep = lg ?? dt ?? bh;      // phần hẹp hỏi trước: tỉ số lượng giác, đường tròn, phương trình bậc hai
    const he = hep !== null ? null : soatHe(c, (t) => loi.add(`${noi}: ${t}`)), dem = soatKS(c, (t) => loi.add(`${noi}: ${t}`)), coRt = c.tap || /rt\(/.test(JSON.stringify(c));
    // Câu có dấu căn thì kiem-tra-can.mjs lo; câu không có thì kiem-tra-bpt.mjs nhận trước, nó không nhận mới tới bên kia
    const bpt = hep === null && he === null && dem === null && !coRt ? soatBpt(c, (t) => loi.add(`${noi}: ${t}`)) : null, can = hep === null && bpt === null && dem === null ? soatCan(c, dk, (t) => loi.add(`${noi}: ${t}`), (t) => xem.push([noi.split('/')[0], `${noi}: ${t}`])) : null;
    if ([dt, bh, bpt, can].includes(false) && ['chon', 'tim-loi', 'ghep'].includes(c.dang)) motPhan.add(noi);
    const daSoat = !!hep || !!can || soatHam(c, noi) || doDuoc !== undefined || soatSoHinh(c, noi) || !!he || !!bpt, laPT = dt !== null ? !!dt : hep !== null ? true : can !== null ? !!can : he !== null && (c.pt || /he\(/.test(c.de)) ? he : bpt !== null ? true : soatNghiem(c, noi) || !!he, oTai = TAI.exec(c.de), taiSo = oTai && { [oTai[1]]: tinh(oTai[2]) };
    chuoi(c.de, noi + ' đề'); hinh(c.hinh, noi);
    day(c.goi_y, noi + ' gợi ý'); day(c.giai, noi + ' lời giải');
    if (!c.giai || !c.giai.length) loi.add(`${noi}: thiếu lời giải`);
    if (c.dang === 'chon') {
      const ds = [c.dung, ...c.nhieu.map(noiDung)];
      ds.forEach((x) => chuoi('' + x, noi + ' lựa chọn'));
      c.nhieu.forEach((x) => x.vi && chuoi(x.vi, noi + ' vì sao sai'));
      if (new Set(ds).size < ds.length) loi.add(`${noi}: hai lựa chọn giống nhau`);
      if (c.bang) ds.forEach((x, i) => { const ct = congThucTrong(x) || (/^-?\d+$/.test(x) ? x : null); if (ct && luonBang(ct, c.bang, dk) !== (i === 0)) loi.add(`${noi}: lựa chọn "${x}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}`); });
    } else if (c.dang === 'dung-sai') {
      if ((c.cac_y || []).length !== 4 || c.cac_y.some((y) => !y.c || !y.vi || typeof y.dung !== 'boolean')) loi.add(`${noi}: "cac_y" phải có bốn ý, ý nào cũng đủ "c", "dung" (true hoặc false) và "vi"`);
      if (new Set(c.cac_y.map((y) => y.dung)).size < 2) loi.add(`${noi}: bốn ý không được cùng đúng hay cùng sai`);
      c.cac_y.forEach((y, i) => { truong(y, ['c', 'dung', 'vi', 'kt', 'ks', 'dt'], `${noi} ý ${'abcd'[i]}`); chuoi(y.c, `${noi} ý ${'abcd'[i]}`); chuoi(y.vi, `${noi} ý ${'abcd'[i]} vì sao`); });
      ham = null;
      if (hep !== null) return hep;
      if (dem !== null) return dem;
      if (bpt !== null) return bpt;
      if (coCan(c)) return soatYCan(c, dk, (t) => loi.add(`${noi}: ${t}`));
      return he === null ? soatY(c, null, (t) => loi.add(`${noi}: ${t}`)) : he;
    } else if (c.dang === 'dien' && c.kieu === 'cap') {
      const g = c.dap.split(';'); if (g.length !== 2 || g.some((x) => !/^-?(?=(?:,?\d){1,6}$)\d+(,\d+)?$/.test(raThapPhan(tinh(x))))) loi.add(`${noi}: đáp số "${c.dap}" phải là hai số gõ được, cách nhau dấu ;`);
      if (c.nhan) c.nhan.forEach((x) => chuoi(x, noi + ' tên ô'));
    } else if (c.dang === 'dien') {
      const g = tinh(c.dap);
      if (c.kieu !== 'phan-so' && !/^-?(?=(?:,?\d){1,6}$)\d+(,\d+)?$/.test(raThapPhan(g))) loi.add(`${noi}: đáp số ${raThapPhan(g)} không gõ được bằng ô số`);
      const m = /\$~([^$]*\?[^$]*)\$/.exec(c.de);
      if (m) { const thu = m[1].replace('?', `(${c.dap})`); const n = doc(thu); if (n.k === 'qh' && n.dau[0] === '=' && !luonBang(n.ve[0], n.ve[1], dk)) loi.add(`${noi}: điền ${c.dap} vào thì sai: ${m[1]}`); }
      const t = DE_TINH.exec(c.de);
      if (t && !luonBang(t[1], c.dap, dk)) loi.add(`${noi}: đáp số ${c.dap} khác kết quả của ${t[1]}`);
      const gt = GIA_TRI.exec(c.de);
      if (gt && !bang(tinh(gt[1], taiSo), g)) loi.add(`${noi}: đáp số ${c.dap} khác giá trị của ${gt[1]}`);
    } else if (c.dang === 'sap-xep') {
      day(c.buoc, noi + ' bước');
      if (new Set(c.buoc).size < c.buoc.length) loi.add(`${noi}: có hai bước giống nhau`);
    } else if (c.dang === 'ghep') {
      if (soatGhep(c.cap, (t) => loi.add(`${noi}: ${t}`))) { ham = null; return true; }
      if (!laPT) c.cap.forEach(([a, b], i) => c.cap.forEach(([, b2], j) => {
        const x = thayHam(congThucTrong(a) || ''), y = thayHam(congThucTrong(b2) || ''), d = DIEM.exec(b2), h = [...a.matchAll(DINH_NGHIA)][0];
        if (h && d) { if (bang(tai(h[1], d[1]), tinh(d[2])) !== (i === j)) loi.add(`${noi}: ${a} và ${b2} ${i === j ? 'KHÔNG hợp nhau' : 'cũng ghép được'}`); return; }
        if (/[;=]/.test('' + x + y)) return;
        if (x && y && (taiSo ? bang(tinh(x, taiSo), tinh(y, taiSo)) : luonBang(x, y, dk)) !== (i === j)) loi.add(`${noi}: ${a} và ${b2} ${i === j ? 'KHÔNG bằng nhau' : 'cũng ghép được'}`);
      }));
    } else if (c.dang === 'tim-loi') {
      c.dong.forEach((d) => { const m = congThucTrong(d); if (m) doc(m); });
      chuoi(c.sua, noi + ' sửa', congThucTrong(c.dong[c.sai - 1]) && ((n) => (n.k === 'qh' ? n.ve[n.ve.length - 1] : n))(doc(congThucTrong(c.dong[c.sai - 1]).replace(/^=\s*/, ''))));
      if (!c.khong_kiem && !laPT) for (let i = 1; i < c.dong.length; i++) {
        const [a, b] = [c.dong[i - 1], c.dong[i]].map((d) => congThucTrong(d).replace(/^\s*=\s*/, ''));
        if (luonBang(a, b, dk) === (i === c.sai)) loi.add(`${noi}: dòng ${i + 1} ${i === c.sai ? 'ghi là sai nhưng lại đúng' : 'cũng sai'}: ${c.dong[i]}`);
      }
      if (c.vi && (c.vi.length !== c.dong.length || c.vi.some((v, i) => !v !== (i === c.sai)))) loi.add(`${noi}: "vi" phải có một lời cho mỗi dòng, riêng dòng sai để null`);
    } else if (c.dang === 'ghep-cau') ghepCau(c, noi);
    else loi.add(`${noi}: không có dạng câu "${c.dang}"`);
    ham = null;
    return daSoat || !!dem;
  }

  const trangDung = new Set();       // các trang sách mà chặng đang soát dùng tới, phải đúng như "sach" trong muc-luc.json
  // Bài đọc của một ý: đủ tên, đủ đoạn. Câu có "doc" thì đoạn ghi trong ấy phải có thật, chữ trích trong ngoặc kép phải có trong bài
  const gon = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
  // Bài dài chia nhiều phần: hai tới tám phần, nối nhau từ đoạn 1, phần nào cũng vừa một lượt đọc. Văn xuôi dài quá mà chưa chia thì nhắc
  const demChu = (ds) => ds.join(' ').split(/\s+/).filter((x) => /[\p{L}\d]/u.test(x)).length;
  function chiaPhan(b, noi) {
    const so = b.doan.filter((d) => d && !d.chu).length, anh = b.doan.some((d) => d.anh);
    if (!b.phan) { if (!anh && (b.tho ? so > 40 : demChu(b.doan) > 450)) nhac.push([[noi.split('/')[0]], `${noi}: bài đọc dài ${b.tho ? so + ' dòng' : demChu(b.doan) + ' chữ'}, nên chia phần`]); return; }
    if (!Array.isArray(b.phan) || b.phan.length < 2 || b.phan.length > 8) return loi.add(`${noi}: "phan" của bài đọc phải có từ 2 đến 8 phần`);
    if (b.phan.some((p) => !p || typeof p !== 'object')) return loi.add(`${noi}: phần nào của bài đọc cũng phải có "ten" và "tu"`);
    b.phan.forEach((p, i) => { const q = `${noi} bài đọc phần ${i + 1}`; truong(p, ['ten', 'tu'], q); if (typeof p.ten !== 'string' || !p.ten || p.ten.length > 40 || /[$*~]/.test(p.ten)) loi.add(`${q}: phải có tên bằng chữ thường, không quá 40 ký tự`); });
    const tu = b.phan.map((p) => p.tu); if (tu[0] !== 1 || tu.some((t, i) => !Number.isInteger(t) || t > so || (i && t <= tu[i - 1]))) return loi.add(`${noi}: "tu" của các phần phải bắt đầu từ 1, tăng dần, không quá ${so}`);
    if (!anh) cacPhan(b).forEach((p, i) => { const d = p.muc.map((k) => b.doan[k]).filter(Boolean), n = b.tho ? d.length : demChu(d), [it, nhieu] = b.tho ? [6, 28] : [90, 380]; if (n < it || n > nhieu) loi.add(`${noi} bài đọc phần ${i + 1}: có ${n} ${b.tho ? 'dòng' : 'chữ'}, nên từ ${it} đến ${nhieu}`); });
  }
  function baiDoc(b, noi) {
    truong(b, TRUONG.bai, noi + ' bài đọc');
    if (!b.ten || !Array.isArray(b.doan) || !b.doan.filter(Boolean).length) return loi.add(`${noi}: bài đọc phải có "ten" và "doan"`);
    b.doan.forEach((d, i) => { if (!d.anh) return chuoi(d, `${noi} bài đọc đoạn ${i + 1}`); truong(d, ['anh', 'chu'], `${noi} bài đọc đoạn ${i + 1}`); d.anh.forEach(([t, x, y, x2, y2]) => { trangDung.add(t); if (!/^v[6-9]t[12]-\d{3}$/.test(t) || !(x >= 0 && x < x2 && x2 <= 100 && y >= 0 && y < y2 && y2 <= 100)) loi.add(`${noi} bài đọc đoạn ${i + 1}: mảnh trang sách ghi sai`); }); }); if (!b.tho && b.doan.includes('')) loi.add(`${noi}: chỉ thơ mới có dòng trống trong "doan"`);
    chiaPhan(b, noi);
    if (b.phan) (b.chu || []).forEach(([c]) => { if (!b.doan.some((d) => d && d.anh) && !coChu([b.ten, ...b.doan], c)) loi.add(`${noi}: chữ khó "${c}" không đứng trọn trong một đoạn, một dòng nào của bài đọc`); });
    (b.chu || []).forEach(([c]) => { if (!gon([b.ten, ...b.doan].join(' ')).includes(gon(c))) loi.add(`${noi}: chữ khó "${c}" không có trong bài đọc`); });
  }
  function soatDoc(c, bai, nq, tay) {
    if (!c.doc) return;
    if (!bai) return loi.add(`${nq}: có "doc" mà ý này không có bài đọc`);
    const so = bai.doan.filter((d) => d && !d.chu).length, ca = gon(bai.doan.join(' '));
    if (!Array.isArray(c.doc) || c.doc.some((k) => !(k >= 1 && k <= so))) loi.add(`${nq}: "doc" chỉ đoạn không có trong bài (bài có ${so})`);
    if (bai.doan[0].anh) return tay('bài đọc là ảnh trang sách, phải tự mở sách đối chiếu');
    for (const [, t] of JSON.stringify([c.de, c.dung, c.dong, c.cap, c.giai, c.goi_y]).matchAll(/“([^”]+)”/g)) if (!t.split(/…|\.\.\./).every((k) => ca.includes(gon(k)))) tay(`chữ trích không có trong bài đọc: “${t}”`);
  }

  // Mọi câu hỏi của một ý. ma: các mã câu đã có trong file
  function cacCau(ds, noi, id, ma, bai) {
    if (bai) baiDoc(bai, noi);
    const daSoat = new Set();      // câu mà máy đã soát được nhờ hàm số
    for (const q of ds) {
      soCau++;
      const mq = `${noi}/${q.id}`;
      if (ma.has(q.id)) loi.add(`${noi}: mã câu ${q.id} bị trùng`);
      ma.add(q.id);
      if (![1, 2, 3].includes(q.muc)) loi.add(`${mq}: "muc" phải là 1 (dễ), 2 (vừa) hoặc 3 (nâng cao)`);
      if (!q.tham && !(q.khac || []).length) loi.add(`${mq}: chưa có "khac" (câu thay cùng độ khó) mà cũng không đổi số được`);
      const phay = /\{tron\([^{}]*;\s*[1-9]\d*\)\}/.exec(JSON.stringify([q, ...(q.khac || [])].map((k) => [k.de, k.goi_y, k.giai])));
      if (phay) loi.add(`${mq}: ${phay[0]} hiện ra dạng phân số, muốn ra số thập phân thì viết {,${phay[0].slice(1)}`);
      (q.khac || []).forEach((k, i) => truong(k, TRUONG.cau.filter((t) => !['id', 'dang', 'muc', 'khac', 'nhom'].includes(t)).concat(TRUONG[q.dang] || []), `${mq} bản ${i + 2}`));
      truong(q, TRUONG.cau.concat(TRUONG[q.dang] || []), mq);
      const ban = cacBan(q), giong = ban.map((b) => JSON.stringify(NOI_DUNG_CAU.map((t) => b[t])));
      if (new Set(giong).size < ban.length) loi.add(`${mq}: câu thay giống hệt câu gốc`);
      if (q.dang === 'chon' && new Set(ban.map((b) => (b.nhieu || []).length)).size > 1) loi.add(`${mq}: câu thay phải có cùng số đáp án với câu gốc`);
      if (new Set(ban.map((b) => !b.doc)).size > 1) loi.add(`${mq}: câu gốc và câu thay phải cùng có hoặc cùng không có "doc"`);
      if (q.dang === 'tim-loi' && !q.trong_cau && ban.length > 1 && new Set(ban.map((b) => b.sai)).size === 1) xem.push([id, `${mq} (tim-loi): mọi bản đều sai ở dòng ${q.sai + 1}, nên đổi chỗ cho em khỏi nhớ vị trí`]);
      for (const [soBan, c] of ban.entries()) {
        const nq = mq + (soBan ? ` bản ${soBan + 1}` : ''), o = `${nq} (${c.dang})`, tay = (t) => xem.push([id, `${o}: ${t}`]);
        if (!c.goi_y || !c.goi_y.length) tay('chưa có gợi ý');
        soatDoc(c, bai, nq, tay);
        if (c.dang === 'chon') { if (!c.bang && !c.nghiem && !c.pt && !(TIM_X.test(c.de) && /\$~/.test(c.de))) tay('không có "bang", máy không biết đáp án nào đúng'); if (c.nhieu.some((x) => !x.vi)) tay('có đáp án nhiễu chưa ghi "vi"'); }
        if (c.dang === 'dien' && c.pt) tay(`máy đã giải "pt", còn đề bằng lời có đúng với ${c.pt} không thì phải tự đọc`);
        else if (c.dang === 'dien' && !TINH_DUOC.test(c.de) && !GIA_TRI.test(c.de) && !(TIM_X.test(c.de) && /\$~/.test(c.de))) tay('đề bằng lời, máy không tính được đáp số');
        if (c.dang === 'dung-sai') tay('có ý máy không xét được, tự làm lại từng ý');
        if (c.cau_goc) { const cac = moiDap(c); tay(`máy nhận ${cac.length} cách viết, còn cách đúng nào khác không: ${cac.map((x) => c.cau_go.replace('___', x)).join(' / ')}`); }
        if (c.dang === 'sap-xep' && !/từ bé đến lớn/.test(c.de)) tay('máy không biết thứ tự các bước có hợp lý không');
        if (c.dang === 'tim-loi' && c.khong_kiem) tay('đã tắt soát dòng sai');
        if (c.dang === 'ghep-cau') tay(`có mảnh thừa hay cách xếp nào khác cũng ra câu đúng không: ${[...c.manh, ...(c.thua || []).map((t) => `(${t.c})`)].join(' / ')}`);
        if (c.dang === 'ghep' && c.cap.some((x) => !x.every((s) => congThucTrong(s) && !/[;=]/.test(s)))) tay('ghép bằng lời, máy không soát được cặp');
        if (!DANG.includes(c.dang)) { loi.add(`${nq}: không có dạng "${c.dang}"`); continue; }
        const de = new Set(), hamSo = (t) => /^đề bằng lời|^không có "bang"|^ghép bằng lời|^có ý máy/.test(t) && daSoat.has(nq);
        for (let k = 0; k < (!c.tham ? 1 : chi.length && !chi.includes(id) ? 5 : 150); k++) {
          try { const x = taoCau(c); if (motCau(x, nq)) daSoat.add(nq); de.add(JSON.stringify(NOI_DUNG_CAU.map((t) => x[t]))); } catch (e) { loi.add(`${nq}: ${e.message}`); break; }
        }
        for (let k = xem.length - 1; k >= 0 && xem[k][1].startsWith(nq); k--) if (xem[k][1].startsWith(o + ': ') && hamSo(xem[k][1].slice(o.length + 2))) xem.splice(k, 1);
        if (motPhan.has(nq) && !xem.some(([, t]) => t.startsWith(o + ': '))) tay('máy mới soát được một phần, tự làm lại bằng tay');
        if (c.tham && de.size < 8 && (!chi.length || chi.includes(id))) nhac.push([[id], `${o}: đổi số chỉ ra ${de.size} đề khác nhau, nên nới "tham" hoặc "voi"`]);
      }
    }
  }

  // Bài thi cuối mạch. "de" là khung đề: mỗi hàng lấy mấy câu dễ, vừa, nâng cao từ những chặng nào. "y" là các câu tổng hợp chỉ có trong bài thi
  function baiThi(m, mon, bai) {
    const f = doc1(`${mon.thu_muc}/${m.thi.file}`);
    if (!f) return;
    soThi++;
    truong(m.thi, ['id', 'file'], `bài thi của mạch ${m.id}`); truong(f, ['id', 'ten', 'de', 'y'], f.id);
    if (f.id !== m.thi.id) loi.add(`${m.thi.id}: mã trong file khác với muc-luc.json`);
    if (maChang.has(f.id)) loi.add(`${f.id}: mã bài thi trùng với mã khác`);
    maChang.add(f.id);
    const ma = new Set(), tong = [0, 0, 0], co = new Set(), daLay = new Set();
    for (const y of f.y) {
      const noi = `${f.id}/${y.id}`;
      truong(y, ['id', 'ten', 'ghi_nho', 'cau', 'bai', 'nhom'], noi); day(y.ghi_nho, noi + ' ghi nhớ');
      if (!y.ghi_nho || !y.ghi_nho.length) loi.add(`${noi}: thiếu ghi_nho`);
      cacCau(y.cau, noi, f.id, ma, y.bai);
    }
    f.de.forEach((r, i) => {
      const o = `${f.id} khung đề hàng ${i + 1}`;
      const ds = r.tu.flatMap((t) => { const [id, idY] = t.split('/'), d = id === f.id ? f : bai[id], ys = d ? d.y.filter((y) => !idY || y.id === idY) : []; if (!ys.length) loi.add(`${o}: trong mạch không có "${t}"`); co.add(id); return ys.map((y) => [`${id}/${y.id}`, y]); });
      if (r.nghe && (r.nghe !== 1 || ds.reduce((x, [, y]) => x + Object.keys(y.nhom || {}).length, 0) < 2)) loi.add(`${o}: hàng nghe ghi "nghe": 1, và phải có ít nhất hai bài nghe để thi lại gặp bài khác`);
      r.cau.forEach((n, k) => {
        tong[k] += n;
        if (!n) return;
        ds.forEach(([t]) => { if (daLay.has(t + k)) loi.add(`${o}: câu mức ${k + 1} của ${t} đã lấy ở hàng khác`); daLay.add(t + k); });
        // Hàng "nghe" lấy trọn một bài nghe nhiều câu, bài nào cũng phải đúng bấy nhiêu câu mỗi mức
        if (r.nghe) { ds.forEach(([t, y]) => Object.keys(y.nhom || {}).forEach((g) => { const so = y.cau.filter((q) => q.nhom === g && q.muc === k + 1).length; if (so !== n) loi.add(`${o}: bài nghe ${t} ${g} có ${so} câu mức ${k + 1}, khung ghi ${n}`); })); return; }
        // Hàng "mot" lấy mọi câu từ một bài đọc nên bài nào cũng phải đủ câu; hàng khác không lấy câu phải nhìn vào bài đọc
        const co = ([, y]) => y.cau.filter((q) => q.muc === k + 1 && (r.mot || !q.doc) && !q.nhom).length + tuCuaY(y).length, kho = ds.reduce((x, d) => x + co(d), 0);
        if (r.mot) ds.forEach((d) => { if (co(d) < n) loi.add(`${o}: bài ${d[0]} mới có ${co(d)} câu mức ${k + 1}, cần ${n}`); });
        if (kho < n * 2) loi.add(`${o}: lấy ${n} câu mức ${k + 1} mà chỉ có ${kho} câu, cần ít nhất ${n * 2} để thi lại có câu khác`);
      });
    });
    if (tong.join() !== THI.join()) loi.add(`${f.id}: khung đề có ${tong.join(', ')} câu dễ, vừa, nâng cao, phải là ${THI.join(', ')}`);
    m.chang.forEach((c) => { if (!co.has(c.id)) loi.add(`${f.id}: khung đề chưa có câu nào của chặng ${c.id}`); });
  }

  // Bài đọc và câu hỏi mà các chặng, bài thi của môn đã dùng; ba bài kiểm tra ghi tiếp vào cùng sổ này nên cũng không trùng nhau
  function daDung(mon, ml) {
    if (!soDaDung.has(mon.id)) {
      const daDoc = new Map(), daHoi = new Map(), daNghe = new Map(), khoa = (b) => khoaCau(b, mon.giong_mau), gon = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
      ml.mach.flatMap((m) => [...m.chang, ...(m.thi ? [m.thi] : [])]).map((c) => doc1(`${mon.thu_muc}/${c.file}`)).filter(Boolean).forEach((c) => c.y.forEach((y) => { const o = `${c.id}/${y.id}`; if (y.bai) daDoc.set(gon(y.bai.ten), o); y.cau.forEach((q) => cacBan(q).forEach((b) => { daHoi.set(khoa(b), `${o}/${q.id}`); if (b.nghe) daNghe.set(gon(b.nghe), `${o}/${q.id}`); })); }));
      soDaDung.set(mon.id, { daDoc, daHoi, daNghe, khoa });
    }
    return soDaDung.get(mon.id);
  }
  const soDaDung = new Map();
  // Chữ để nhận ra hai câu hỏi giống hệt nhau. Lời đề Tiếng Anh hay dùng chung cho nhiều câu nên phải kể cả câu cần điền, các đáp án nhiễu
  const khoaCau = (b, anh) => `${b.de} ${b.dung || JSON.stringify(b.cap || b.buoc || b.dong || '')} ${anh ? [b.nghe, b.cau_goc, b.cau_go, b.goc, b.trong_cau, b.doan, ...(b.manh || []), ...(b.nhieu || []).map(noiDung).sort()].filter(Boolean).join(' ') : ''}`.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();

  // Bài kiểm tra học kì: đề lấy từ nhiều mạch, chia phần, có phần tự luận viết vở. Cách khai ở đầu app/de-kiem-tra.js
  function baiKiemTra(k, mon, ml) {
    const f = doc1(`${mon.thu_muc}/${k.file}`);
    if (!f) return;
    soThi++;
    // Bài máy chấm hết (cuối năm môn Tiếng Anh) không có phần viết vở nên không có giờ viết, giờ chụp, thang điểm
    const coVo = !!phanVo(f); truong(k, ['id', 'ten', 'file', 'ki', 'phut', 'nui', 'may_cham_het'], `kiem_tra ${k.id}`); truong(f, ['id', 'ten', 'phut', 'phan', 'y', ...(coVo ? ['buoi', 'chup'] : []), ...(f.bo_de ? ['bo_de', ...(coVo ? ['trang', 'thang'] : [])] : ['bo'])], f.id);
    if (coVo !== !k.may_cham_het) loi.add(`${f.id}: bài không có phần viết vở, và chỉ bài ấy, phải ghi "may_cham_het": true trong muc-luc.json`);
    if (f.id !== k.id || f.ten !== k.ten || f.phut !== k.phut) loi.add(`${k.id}: mã, tên hoặc số phút trong file khác với muc-luc.json`);
    if (maChang.has(f.id)) loi.add(`${f.id}: mã bài kiểm tra trùng với mã khác`);
    maChang.add(f.id);
    if (coVo && ((f.buoi || []).length !== 2 || f.buoi[0] + f.buoi[1] !== f.phut)) loi.add(`${f.id}: "buoi" phải là hai số phút cộng lại đúng ${f.phut}`);
    if (coVo && !(f.chup > 0)) loi.add(`${f.id}: thiếu "chup", số phút để chụp trang vở`);
    const ma = new Set(), nui = k.nui.map((id) => ml.mach.find((m) => m.id === id));
    if (nui.some((m) => !m)) return loi.add(`${f.id}: "nui" có mã mạch không có trong muc-luc.json`);
    if (!k.ki) loi.add(`${f.id}: thiếu "ki" trong muc-luc.json`);
    if (new Set(k.nui).size !== k.nui.length) loi.add(`${f.id}: "nui" ghi trùng một núi`);
    if (f.bo_de) return (mon.giong_mau ? soatBoDeAnh : soatBoDe)(f, { nui: [k, ml], gon, tay: (o, t) => xem.push([f.id, `${o}: ${t}`]), loi, nhac, truong, chuoi, day, cacCau, demChu, MUC: TRUONG.muc, YEU: TRUONG.yeu, khac: ml.kiem_tra.filter((x) => x !== k).map((x) => doc1(`${mon.thu_muc}/${x.file}`)).filter(Boolean), ...daDung(mon, ml) });
    for (const y of f.y) {
      const noi = `${f.id}/${y.id}`;
      truong(y, ['id', 'ten', 'ghi_nho', 'cau'], noi); day(y.ghi_nho, noi + ' ghi nhớ');
      if (!y.ghi_nho || !y.ghi_nho.length) loi.add(`${noi}: thiếu ghi_nho`);
      cacCau(y.cau, noi, f.id, ma);
    }
    const nguon = [...nui.flatMap((m) => [...m.chang, ...(m.thi ? [m.thi] : [])]).map((c) => doc1(`${mon.thu_muc}/${c.file}`)), f].filter(Boolean).flatMap((c) => c.y.flatMap((y) => y.cau.map((cau) => ({ ma: `${c.id}/${cau.id}`, cau, y, chang: c }))));
    (f.bo || []).forEach((t) => { if (!nguon.some((x) => x.ma === t)) loi.add(`${f.id}: "bo" có câu không tồn tại: ${t}`); });
    const co = new Set(), nuiCo = new Set(); let du = true;
    if (new Set(k.nui).size < k.nui.length) loi.add(`${f.id}: "nui" có mã mạch ghi hai lần`);
    f.phan.forEach((p, i) => { if (!p.dang === !p.bai || !!p.bai !== (i === f.phan.length - 1)) loi.add(`${f.id} phần "${p.ten}": các phần đầu có "dang", phần cuối cùng và chỉ phần ấy có "bai"`); });
    phanMay(f).forEach((p) => {
      const o = `${f.id} phần "${p.ten}"`; truong(p, ['ten', 'dang', 'diem', 'bac', 'lay'], o);
      if (p.bac ? p.dang !== 'dung-sai' || p.bac.join() !== '0,0.1,0.25,0.5,1' : p.dang === 'dung-sai' || !(p.diem > 0)) loi.add(`${o}: câu đúng sai bốn ý thì có "bac" là 0; 0,1; 0,25; 0,5; 1, dạng khác thì có "diem"`);
      p.lay.forEach((r, i) => {
        truong(r, ['tu', 'cau'], `${o} hàng ${i + 1}`);
        const lay = [].concat(r.cau), ra = nguonHang(f, p, r, nguon).filter((x) => (Array.isArray(r.cau) ? lay[x.cau.muc - 1] : r.cau) > 0);
        ra.forEach((x) => co.add(x.chang.id));
        nui.filter((m) => lay.some((n) => n > 0) && ra.every((x) => m.chang.some((c) => c.id === x.chang.id) || (m.thi && x.chang.id === m.thi.id))).forEach((m) => nuiCo.add(m));
        r.tu.forEach((t) => { if (!nguonHang({}, p, { tu: [t] }, nguon).length) loi.add(`${o} hàng ${i + 1}: "${t}" không có câu dạng ${p.dang} nào`); });
        if (p.dang === 'chon') nguonHang(f, p, r, nguon).forEach((x) => { if (x.cau.nhieu.length !== 3) loi.add(`${o} hàng ${i + 1}: ${x.ma} không đủ bốn đáp án như đề thi, cho vào "bo"`); });
        [].concat(r.cau).forEach((n, m) => { const kho = nguonHang(f, p, r, nguon).filter((x) => !Array.isArray(r.cau) || x.cau.muc === m + 1).length; if (kho < n * 2) { du = false; loi.add(`${o} hàng ${i + 1}: lấy ${n} câu${Array.isArray(r.cau) ? ` mức ${m + 1}` : ''} mà chỉ có ${kho} câu, cần ít nhất ${n * 2} để thi lại có câu khác`); } });
      });
    });
    nui.forEach((m) => m.chang.forEach((c) => { if (!co.has(c.id)) loi.add(`${f.id}: khung đề không bao giờ ra câu nào của chặng ${c.id}`); }));
    nui.forEach((m) => { if (!nuiCo.has(m)) loi.add(`${f.id}: núi ${m.id} chưa có hàng nào của riêng nó, có đề sẽ vắng hẳn núi ấy`); });
    // Bốc thử nhiều đề: đủ câu, không trùng, đề sau không gặp lại câu của đề trước, làm đúng hết thì đủ điểm
    let truoc = [];
    for (let k2 = 0; du && k2 < 60; k2++) try {
      const de = raDe(f, nguon, () => k2, truoc), cac = de.map((x) => x.ma);
      if (new Set(cac).size < cac.length || de.length !== phanMay(f).reduce((t, p) => t + soCauPhan(p), 0)) loi.add(`${f.id}: bốc đề ra câu trùng nhau hoặc thiếu câu`);
      if (cac.some((x) => truoc.includes(x))) loi.add(`${f.id}: hai lần thi liền nhau gặp lại câu ${cac.find((x) => truoc.includes(x))}`);
      truoc = cac;
    } catch (e) { loi.add(`${f.id}: ${e.message}`); break; }
    const vo = phanVo(f);
    if (!vo) return loi.add(`${f.id}: thiếu phần tự luận`);
    truong(vo, ['ten', 'bai'], `${f.id} phần tự luận`);
    vo.bai.forEach((b, i) => {
      const o = `${f.id} ${b.ten}`; truong(b, ['ten', 'diem', 'muc', 'de'], o);
      if (b.ten !== `Bài ${i + 1}`) loi.add(`${o}: tên bài phải là "Bài ${i + 1}"`);
      b.muc.forEach((m, j) => { const q = `${o} mục chấm ${j + 1}`; truong(m, TRUONG.muc, q); TRUONG.muc.forEach((t) => { if (t !== 'nua' && !m[t]) loi.add(`${q}: thiếu "${t}"`); }); if (!m.nua !== !!((m.diem * 2) % 1)) loi.add(`${q}: mục 0,5 điểm hay bội của 0,5 thì phải có "nua", mục 0,25 thì không chấm nửa được nên bỏ "nua"`); ['dat', 'nua', 'chua'].forEach((t) => chuoi(m[t] || '', q)); if (/[$*]/.test(m.khen + m.sua + m.sua_ngan)) loi.add(`${q}: "khen", "sua", "sua_ngan" đi thẳng vào lời nhận xét, viết bằng lời, không dùng ký hiệu`); if ((m.diem * 4) % 1) loi.add(`${q}: điểm phải là 0,25 hoặc bội của nó`); });
      if (cong(b.muc.map((m) => m.diem)) !== b.diem) loi.add(`${o}: các mục chấm cộng lại không bằng ${b.diem} điểm`);
      if (b.de.length < 3) loi.add(`${o}: cần ít nhất ba đề tương đương`);
      b.de.forEach((d, j) => { const q = `${o} đề ${j + 1}`; truong(d, ['hoi', 'doc', 'hinh', 'mau', 'cham', 'pt', 'dk', 'ks', 'tg', 'bh', 'nt', 'kh'], q); const vo = { ...d, phe: [{ mau: d.mau || [] }] }; soatVoNT({ de: [vo] }, (t) => loi.add(`${q}: ${t.replace(/^đề 1:? /, '')}`)); soatVoKhoi(vo, (t) => loi.add(`${q}: ${t}`)); if (d.cham && d.cham.length !== b.muc.length) loi.add(`${q}: "cham" phải có ${b.muc.length} dòng, mỗi mục chấm một dòng, không dặn gì thì để trống`); (d.cham || []).forEach((x) => chuoi(x, q)); if (!d.hoi || !d.doc) loi.add(`${q}: thiếu "hoi" hoặc "doc"`); chuoi(d.doc, q); if (d.hinh) hinh(d.hinh, q); if (d.mau.length !== b.muc.length) loi.add(`${q}: bài giải mẫu phải có ${b.muc.length} bước, mỗi mục chấm một bước`); mauVo(d, d.mau, f.id, q); });
    });
    const gop = gopTuLuan(f, chonTuLuan(f)), het = diemMay(f, raDeDung());
    function raDeDung() { return !du ? [] : raDe(f, nguon).map((x) => ({ phan: x.phan, dung: true, diem: f.phan[x.phan].bac ? f.phan[x.phan].bac[4] : f.phan[x.phan].diem })); }
    if (du && cong([het.diem, ...diemVo(gop, gop.muc.map(() => true))]) !== 10) loi.add(`${f.id}: làm đúng hết mà không được 10 điểm`);
  }

  doc1('moc-nui.json');
  const maChang = new Set(), loiChao = new Map();
  const tieng = { co: 0, thieu: {} };
  for (const mon of doc1('mon.json') || []) {
    const am = mon.giong && existsSync(nd(`am-thanh/${mon.id}.json`)) ? doc1(`am-thanh/${mon.id}.json`).loi : {};
    const mauDoc = (mon.giong_mau && existsSync(nd(`am-thanh/${mon.id}.json`)) && doc1(`am-thanh/${mon.id}.json`).mau) || {};
    Object.entries(mauDoc).forEach(([s, f]) => { if (!existsSync(nd('am-thanh/' + f))) loi.add(`thiếu file tiếng ${f} của câu mẫu: ${s.slice(0, 60)}`); });
    Object.entries(am).forEach(([s, v]) => { if (!existsSync(nd('am-thanh/' + v.f))) loi.add(`thiếu file tiếng ${v.f} của câu: ${s.slice(0, 60)}`); });
    const ml = doc1(`${mon.thu_muc}/muc-luc.json`);
    // Từ lạ, cách đọc, tiếng của môn Tiếng Anh. Núi ôn cả năm ("ki": 3): các chặng trước "ki2_tu" học được từ học kì 1, nên chữ ngữ pháp của núi học kì 2 chưa được dùng. Bài kiểm tra (có "nui") thì em đã học hết các núi trước nó
    const soatChu = (ds, m, truoc) => {
      const onNam = m.ki === 3 && !m.nui, sau = onNam ? truoc.filter((x) => x.ki === 2) : [], id = (cac) => cac.flatMap((x) => x.chang.map((c) => c.id)), the = truoc.filter((x) => m.nui || (m.ki === 3 && x.ki)).flatMap((x) => x.chang.map((c) => [x.ki === 2 && onNam ? 2 : 1, doc1(`${mon.thu_muc}/${c.file}`)])).filter(([, f]) => f);
      if (onNam && !m.chang.some((c) => c.id === m.ki2_tu)) loi.add(`mạch ${m.id}: "ki": 3 thì phải ghi "ki2_tu", mã chặng đầu tiên cần kiến thức học kì 2`);
      Object.entries(soatAnh(ds.filter(Boolean), mauDoc, { loi, xem, nhac }, id(truoc.filter((x) => !sau.includes(x))), { the: the.filter(([k]) => k === 1).map(([, f]) => f), tu: m.ki2_tu, themBai: id(sau), themThe: the.filter(([k]) => k === 2).map(([, f]) => f) })).forEach(([k, v]) => { tieng.thieu[k] = (tieng.thieu[k] || 0) + v; });
    };
    for (const m of (ml && ml.mach) || []) { const oDung = [0, 0, 0], khen = {}; if (!m.id || !m.ten || !m.dich) loi.add(`muc-luc.json: mạch "${m.id || m.ten}" phải có đủ id, ten, dich`); const bai = {}; for (const c of m.chang) {
      if (maChang.has(c.id)) loi.add(`${c.id}: mã chặng bị trùng`);
      maChang.add(c.id);
      const f = doc1(`${mon.thu_muc}/${c.file}`);
      if (!f) continue;
      soChang++; bai[c.id] = f;
      truong(f, TRUONG.chang, f.id);
      if (!Array.isArray(f.y) || !f.y.length) { loi.add(`${f.id}: chưa có ý nào`); continue; }
      if (f.id !== c.id || f.ten !== c.ten || f.lop !== c.lop) loi.add(`${c.id}: mã, tên hoặc lớp trong file khác với muc-luc.json`);
      const ma = new Set(), maY = new Set(); trangDung.clear();
      for (const y of f.y) {
        const noi = `${f.id}/${y.id}`;
        if (maY.has(y.id)) loi.add(`${noi}: mã ý bị trùng`);
        maY.add(y.id); truong(y, TRUONG.y, noi);
        const thieu = ['giang', 'ghi_nho', 'cau'].filter((k) => !Array.isArray(y[k]) || !y[k].length);
        if (thieu.length) { loi.add(`${noi}: thiếu ${thieu.join(', ')}`); continue; }
        // Nhịp đầu là lời chào nói tên bài; số phần nói ra phải đúng thứ tự ý, câu nào cũng chỉ dùng một lần, bài sau đó không chào lại
        const chao = y.giang[0], soPhan = /phần (một|hai|ba|bốn|năm)(?!\p{L}| mấy)/iu.exec(chao.noi || '');
        if (!chao.mo || Object.keys(chao).some((k) => !['mo', 'noi', 'dang', 'tieng'].includes(k)) || y.giang.slice(1).some((n) => n.mo || /^Chào em/.test(n.noi))) loi.add(`${noi}: nhịp đầu, và chỉ nhịp đầu, là lời chào {"mo": true, "noi": "..."}`);
        if (soPhan && soPhan[1].toLowerCase() !== ['một', 'hai', 'ba', 'bốn', 'năm'][f.y.indexOf(y)]) loi.add(`${noi}: lời chào nói "${soPhan[0]}" mà đây là phần thứ ${f.y.indexOf(y) + 1}`);
        if (loiChao.has(chao.noi)) loi.add(`${noi}: lời chào trùng với ${loiChao.get(chao.noi)}`); loiChao.set(chao.noi, noi);
        const daBang = soatBang(y.giang.map((n, i) => ({ n, o: `${noi} giảng nhịp ${i + 1}` })), (t) => xem.push([f.id, t]), (t) => loi.add(t));
        const bangBpt = soatBangBpt(y.giang.map((n, i) => ({ n, o: `${noi} giảng nhịp ${i + 1}` })), (t) => xem.push([f.id, t]), (t) => loi.add(t)); bangBpt.xong.forEach((n) => daBang.add(n));
        soatBangLG(y.giang.map((n, i) => ({ n, o: `${noi} giảng nhịp ${i + 1}` })), (t) => xem.push([f.id, t]), (t) => loi.add(t)).forEach((n) => daBang.add(n));
        soatBangBacHai(y.giang.map((n, i) => ({ n, o: `${noi} giảng nhịp ${i + 1}` })), (t) => loi.add(t)).forEach((n) => daBang.add(n));
        soatBangNT(y.giang.map((n, i) => ({ n, o: `${noi} giảng nhịp ${i + 1}` })), (t) => loi.add(t)).forEach((n) => daBang.add(n));
        soatGiangKhoi(y.giang, (i, t) => loi.add(`${noi} giảng nhịp ${i + 1}: ${t}`));
        const dkO = new Map(); { let d = []; y.giang.forEach((n) => { if (n.xoa) d = []; d = d.concat([n.bang, ...(n.cot || [])].filter(Boolean).flatMap((x) => x.split('\n').length > 1 ? [] : dieuKien(x)), (n.dk || '').split(';').map((x) => x.trim()).filter(Boolean)); dkO.set(n, d); }); }
        const dkNhip = (n) => dkO.get(n) || []; nhoBang();
        y.giang.forEach((n, i) => {
          nhoBang(n);
          soNhip++;
          if (mon.giong) loiCua(n).forEach((s) => { if (am[s] || n.tieng) tieng.co++; else tieng.thieu[f.id] = (tieng.thieu[f.id] || 0) + 1; });
          const o = `${noi} giảng nhịp ${i + 1}`;
          truong(n, TRUONG.nhip, o);
          if (n.noi && n.noi.length > 180) nhac.push([[f.id], `${o}: lời nói dài ${n.noi.length} ký tự, nên tách làm hai nhịp`]);
          if (n.chon && !n.doan) { oDung[n.dung] = (oDung[n.dung] || 0) + 1; [n.khen, n.khen_lai].forEach((t) => { const k = ('' + t).split(/[.!?,]/)[0]; khen[k] = (khen[k] || 0) + 1; }); }
          loiCua(n).forEach((s) => { const le = (mon.giong_mau ? s.replace(/\[[^\]]*\]/g, ' ') : s).match(/(?<![\p{L}])[jklp-tvwz](?![\p{L}])/iu); if (le) xem.push([f.id, `${o}: chữ cái "${le[0]}" đứng một mình, giọng có thể đọc sai: ${s.slice(0, 60)}`]); });
          const loiNoi = (goc, ten) => { const s = goc && mon.giong_mau ? boAnh(goc, (t) => loi.add(`${o}: ${t}`)) : goc; if (!s) loi.add(`${o}: thiếu ${ten}`); else if (/[$*=<>^/{}\d]/.test(s)) loi.add(`${o}: lời nói phải viết bằng chữ để máy đọc đúng: ${s}`); };
          loiNoi(n.noi, 'lời nói');
          if (n.cho !== undefined && !(n.cho > 0 && n.cho <= 10)) loi.add(`${o}: thời gian chờ em nghĩ phải từ 1 đến 10 giây`);
          if (n.dang && !THAY.includes(n.dang)) loi.add(`${o}: không có dáng "${n.dang}"`);
          hinh(n.hinh, o);
          if (n.chon) {
            n.chon.forEach((x) => chuoi(x, o));
            if (n.doan) n.chon.forEach((x, k) => loiNoi((n.dap || [])[k], `câu đáp cho lựa chọn "${x}"`));
            else {
              if (!n.chon[n.dung]) loi.add(`${o}: câu hỏi giữa giờ thiếu đáp án đúng`);
              loiNoi(n.khen, 'câu khen'); if (n.khen_lai) loiNoi(n.khen_lai, 'câu khen lại');
              if (Array.isArray(n.sua)) n.chon.forEach((x, k) => k !== n.dung && loiNoi(n.sua[k], `gợi ý cho lựa chọn "${x}"`)); else loiNoi(n.sua, 'câu sửa');
              // Câu hỏi dạng "... = ?" thì thử luôn đáp án
              const de = /^\$~(.+?)\s*=\s*(\?|\?\/\d+)\$$/.exec(n.bang || '');
              // "toi_gian": chỉ nhận phân số đã gọn hết cỡ, nên lựa chọn bằng giá trị mà còn rút gọn được thì vẫn tính là chưa đúng
              const ucln = (a, b) => (b ? ucln(b, a % b) : Math.abs(a)), gon = (x) => { const m = /(-?\d+)\/(\d+)/.exec(x); return !m || ucln(+m[1], +m[2]) === 1; };
              // Lựa chọn là phương trình (kể cả "x = 5"): chỉ lựa chọn đúng cùng nghiệm với phương trình trên bảng, hoặc với "nghiem"
              nhoHam(n.bang || '');
              const tren = ptTrong(n.bang || '', o), lc = n.chon.map((x) => ptTrong(x, o)[0]), can = n.nghiem || (tren.length === 1 ? tren[0].ng : null);
              if (can && lc.every(Boolean)) lc.forEach((x, k) => { if ((x.ng === can) !== (k === n.dung)) loi.add(`${o}: lựa chọn "${n.chon[k]}" có nghiệm ${x.ng}, nghiệm cần có là ${can}`); });
              else if (daBang.has(n)) { /* đã soát cùng hệ trên bảng */ }
              else if (n.dt) { if (!soatNhipTron(n, (t) => loi.add(`${o}: ${t}`))) xem.push([f.id, `${o}: câu hỏi giữa giờ, máy chưa xét được hết các lựa chọn`]); }
              else if (n.ks) { if (!soatNhipKS(n, (t) => loi.add(`${o}: ${t}`))) xem.push([f.id, `${o}: câu hỏi giữa giờ, máy chưa đếm được hết các lựa chọn`]); }
              else if (lc.some(Boolean)) xem.push([f.id, `${o}: lựa chọn là phương trình nhưng máy không biết nghiệm nào đúng`]);
              else if (!de) xem.push([f.id, `${o}: câu hỏi giữa giờ, máy không biết lựa chọn nào đúng`]);
              if (de) n.chon.forEach((x, k) => { const g = de[2].replace('?', `(${congThucTrong(x) || x})`); if ((luonBang(de[1], g, dkNhip(n)) && !(n.toi_gian && !gon(x))) !== (k === n.dung)) loi.add(`${o}: lựa chọn "${x}" ${k === n.dung ? 'KHÔNG đúng' : 'cũng đúng'}`); });
            }
          }
          if (n.tieng && !existsSync(nd(n.tieng))) loi.add(`${o}: không có file tiếng ${n.tieng}`);
        });
        const coTu = tuCuaY(y).length > 0, chuan = (k, t) => k || nhac.push([[f.id], `${noi}: ${t}`]), soDang = new Set(y.cau.map((q) => q.dang)).size;
        chuan(y.giang.length >= 11 && y.giang.length <= 15, `${y.giang.length - 1} nhịp giảng, nên từ 10 đến 14`);
        chuan(y.giang.some((n) => n.cho), 'chưa có chỗ nào dừng cho em nghĩ ("cho")');
        chuan(y.giang.some((n) => n.chon && !n.doan), 'chưa có câu hỏi giữa giờ để em tự làm');
        chuan(y.nhom ? y.cau.length >= 8 && y.cau.length <= 14 : coTu ? y.cau.length >= 4 && y.cau.length <= 6 : y.cau.length >= 7 && y.cau.length <= 9, `${y.cau.length} câu, nên từ ${y.nhom ? '8 đến 14' : coTu ? '4 đến 6' : '7 đến 9'}`);
        chuan(soDang >= 3 || y.nhom, `mới có ${soDang} dạng câu, nên trộn ba, bốn dạng`);
        let t = null;
        y.giang.forEach((n, i) => { if (n.xoa) t = null; dk = dkNhip(n); if (n.bang) nhoHam(n.bang); if (n.bang) t = chuoi(n.bang, `${noi} giảng nhịp ${i + 1}`, t) || t; });
        for (const cot of [0, 1]) { t = null; y.giang.forEach((n, i) => { if (n.xoa) t = null; dk = dkNhip(n); if (n.cot) t = chuoi(n.cot[cot], `${noi} giảng nhịp ${i + 1} cột ${cot + 1}`, t) || t; }); }
        dk = [];
        // Các phương trình trên cùng một bảng thường là một bài giải: khác nghiệm thì nhắc xem lại
        let truoc = null;
        y.giang.forEach((n, i) => {
          if (n.xoa) truoc = null;
          nhoHam(n.bang || '');
          ptTrong(n.bang || '', `${noi} giảng nhịp ${i + 1}`).forEach((x) => { if (truoc && !bangBpt.quen.has(n) && truoc.an === x.an && truoc.ng !== x.ng) xem.push([f.id, `${noi} giảng nhịp ${i + 1}: trên cùng bảng, "${truoc.p}" có nghiệm ${truoc.ng} mà "${x.p}" có nghiệm ${x.ng}`]); truoc = x; });
          (n.cot || []).forEach((s) => ptTrong(s, `${noi} giảng nhịp ${i + 1}`));
        });
        ham = null;
        day(y.ghi_nho, noi + ' ghi nhớ');
        (coTu ? IT_NHAT_TU : IT_NHAT).forEach((it, i) => { const co = y.cau.filter((c) => c.muc === i + 1).length; if (co < it) loi.add(`${noi}: mới có ${co} câu mức ${i + 1}, cần ít nhất ${it}`); });
        cacCau(y.cau, noi, f.id, ma, y.bai);
        if (y.viet) soatVoNT(y.viet, (t) => loi.add(`${noi} viết vở ${t}`));
        if (y.viet) { phanViet(y.viet, noi + ' viết vở', f.lop === 9); if (!y.bai && y.viet.de.some((d) => d.doc === true)) loi.add(`${noi} viết vở: đề ghi "doc": true mà ý này không có bài đọc`);
          y.viet.de.forEach((d, i) => { if ((d.doc === true || typeof d.doc === 'number') && y.bai && (y.bai.doan || []).some((x) => x && x.anh)) loi.add(`${noi} viết vở đề ${i + 1}: bài đọc là ảnh trang sách thì "doc" phải tự ghi chữ`); if (typeof d.doc === 'number' && !(y.bai && y.bai.phan && y.bai.phan[d.doc - 1])) loi.add(`${noi} viết vở đề ${i + 1}: "doc": ${d.doc} phải là số thứ tự một phần của bài đọc`); });
          (y.viet.theo || []).forEach((t) => { const [id, k] = t.split('/'), truoc = (id === f.id ? f : bai[id] || { y: [] }).y.find((x) => x.id === k); if (!truoc || !truoc.viet || truoc.viet.de.length !== y.viet.de.length || truoc.viet.de.some((d, i) => d.phe.length !== y.viet.de[i].phe.length)) loi.add(`${noi} viết vở: "theo" phải trỏ tới ý viết vở có cùng số đề, số phe: ${t}`); }); }
      }
      const khai = Object.entries(c.sach || {}).flatMap(([q, ds]) => ds.map((t) => `${q}-${String(t).padStart(3, '0')}`)).sort().join(), dung = [...trangDung].sort().join();
      if (khai !== dung) loi.add(`${f.id}: "sach" trong muc-luc.json phải đúng bằng các trang bài đọc dùng tới: ${dung}`);
    }
    const ca = m.chang.map((c) => c.id);
    m.chang.forEach((c) => { if (c.sau && (!c.moi || !ml.mach.some((x) => x.chang.some((k) => k.id === c.sau)))) loi.add(`${c.id}: có "sau" thì phải là mã một chặng cùng môn, kèm lời mời "moi"`); });
    if (mon.giong_mau) soatChu([...m.chang.map((c) => bai[c.id]), m.thi && doc1(`${mon.thu_muc}/${m.thi.file}`)], m, ml.mach.slice(0, ml.mach.indexOf(m)));
    if (m.thi) baiThi(m, mon, bai); else nhac.push([ca, `mạch ${m.id}: chưa có bài thi cuối mạch`]);
    if (Math.max(...oDung) - Math.min(...oDung) > 3) nhac.push([ca, `mạch ${m.id}: đáp án đúng của câu hỏi giữa giờ nằm ở ô 1, 2, 3: ${oDung.join(', ')} lần, nên rải đều`]);
    Object.entries(khen).forEach(([k, n]) => { if (n > 4) nhac.push([ca, `mạch ${m.id}: ${n} câu khen cùng mở đầu "${k}", nên đổi bớt`]); });
    }
    ((ml && ml.kiem_tra) || []).forEach((k) => { baiKiemTra(k, mon, ml); if (mon.giong_mau) soatChu([doc1(`${mon.thu_muc}/${k.file}`)], k, ml.mach.slice(0, ml.mach.findIndex((m) => m.id === k.nui[k.nui.length - 1]) + 1)); });
  }
  return { loi: [...loi], nhac, xem: [...new Map(xem.map((x) => [x.join(), x])).values()], thieuTieng: Object.keys(tieng.thieu), tom: `${soChang} chặng, ${soThi} bài thi, ${soNhip} nhịp giảng, ${soCau} câu, đã soát ${soCT} công thức` + (tieng.co ? `\nTiếng giảng bài: đã có ${tieng.co} câu${Object.keys(tieng.thieu).length ? `, còn thiếu ở ${Object.entries(tieng.thieu).map(([k, v]) => `${k} (${v})`).join(', ')}` : ', đủ cả'}` : '') };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const chi = process.argv.slice(2), { loi, tom, xem, nhac } = soat(chi);
  console.log(tom);
  const ds = xem.filter(([c]) => chi.includes(c));
  if (ds.length) { console.log(`\n${ds.length} CHỖ MÁY KHÔNG SOÁT ĐƯỢC, phải tự làm lại bằng tay:`); ds.forEach(([, t]) => console.log(' . ' + t)); console.log(''); }
  const cn = nhac.filter(([c]) => c.some((x) => chi.includes(x)));
  if (cn.length) { console.log(`\n${cn.length} CHỖ CHƯA THEO CHUẨN SOẠN BÀI (không chặn đóng gói):`); cn.forEach(([, t]) => console.log(' . ' + t)); console.log(''); }
  if (loi.length) { console.log(`\nCÓ ${loi.length} CHỖ CẦN SỬA:`); loi.slice(0, 60).forEach((l) => console.log(' - ' + l)); process.exitCode = 1; } else console.log('Không có lỗi.');
}
