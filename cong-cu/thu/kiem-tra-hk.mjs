// THỬ BÀI KIỂM TRA HỌC KÌ: ra đề từ nhiều núi, cộng điểm, đồng hồ.
//   node cong-cu/thu/kiem-tra-hk.mjs [kt-hk1]
import { CHON, docJSON, phieu } from './dk.mjs';
import { chonTuLuan, chuGio, cong, conLai, diemCau, diemMay, diemToiDa, diemVo, gopTuLuan, hetLuc, phanMay, raDe, soCau, soYDung, trangThai } from '../../app/de-kiem-tra.js';

const p = phieu(), cacBai = docJSON('mon.json').flatMap((mon) => { const ml = docJSON(`${mon.thu_muc}/muc-luc.json`); return (ml.kiem_tra || []).map((k) => ({ ...k, f: docJSON(`${mon.thu_muc}/${k.file}`), file: [...ml.mach.filter((m) => k.nui.includes(m.id)).flatMap((m) => [...m.chang, ...(m.thi ? [m.thi] : [])]), k].map((c) => docJSON(`${mon.thu_muc}/${c.file}`)) })); }).filter((k) => !CHON.length || CHON.includes(k.id));
const nguonCua = (k) => k.file.flatMap((c) => c.y.flatMap((y) => y.cau.map((cau) => ({ ma: `${c.id}/${cau.id}`, cau, y, chang: c }))));

/* Hàm tính, không cần màn hình */
for (const k of cacBai) {
  const f = k.f, nguon = nguonCua(k), may = phanMay(f), so = may.reduce((t, x) => t + soCau(x), 0), noi = (t) => `${k.id}: ${t}`, gap = new Map(); let truoc = [], trung = 0, lech = 0, thuTu = 0, o = new Set();
  for (let i = 0; i < 40; i++) {
    const de = raDe(f, nguon, (ma) => gap.get(ma) || 0, truoc), ma = de.map((x) => x.ma);
    if (de.length !== so || new Set(ma).size !== so) lech++;
    trung += ma.filter((x) => truoc.includes(x)).length;
    may.forEach((ph) => { const m = de.filter((x) => f.phan[x.phan] === ph).map((x) => x.cau.muc); if (m.some((x, j) => j && x < m[j - 1])) thuTu++; });
    de.filter((x) => x.cau.dang === 'chon').forEach((x) => o.add(x.cau.cho % 4)); ma.forEach((x) => gap.set(x, (gap.get(x) || 0) + 1)); truoc = ma;
  }
  p.dung(noi('bốn mươi đề liền nhau đều đủ câu, không câu nào trùng trong một đề'), !lech); p.dung(noi('đề sau không gặp lại câu của đề trước'), !trung, trung); p.dung(noi('từng phần đi từ dễ đến khó'), !thuTu); p.dung(noi('đáp án đúng nằm rải đủ bốn ô'), o.size === 4);
  const vo = gopTuLuan(f, chonTuLuan(f)), toiDa = cong([...may.map(diemToiDa), ...diemVo(vo, vo.muc.map(() => true))]);
  p.dung(noi('làm đúng hết thì được 10 điểm'), toiDa === 10, toiDa); p.dung(noi('chấm một nửa mọi mục thì được nửa số điểm tự luận'), cong(diemVo(vo, vo.muc.map(() => 0.5))) === cong(f.phan.at(-1).bai.map((b) => b.diem)) / 2); p.dung(noi('bỏ trống hết thì 0 điểm'), diemMay(f, []).diem === 0 && cong(diemVo(vo, [])) === 0);
  const lan = [], bo = new Set(); for (let i = 0; i < Math.min(...f.phan.at(-1).bai.map((b) => b.de.length)); i++) { const c = chonTuLuan(f, lan); lan.push(c); c.forEach((x, j) => bo.add(j + ':' + x)); }
  p.dung(noi('làm lại tự luận thì gặp đề khác'), bo.size === lan.length * f.phan.at(-1).bai.length);
}
{
  const ph = { bac: [0, 0.1, 0.25, 0.5, 1] }, cau = { cac_y: [true, true, false, false].map((dung) => ({ dung })) }; let sai = 0, n = 0;
  const tra = [true, false, null]; for (const a of tra) for (const b of tra) for (const c of tra) for (const d of tra) { const nho = [a, b, c, d], y = nho.filter((x, i) => x === cau.cac_y[i].dung).length; n++; if (soYDung(cau, nho) !== y || diemCau(ph, cau, nho) !== [0, 0.1, 0.25, 0.5, 1][y]) sai++; }
  p.dung(`${n} cách trả lời một câu bốn ý đều ra đúng điểm`, n === 81 && !sai); p.dung('chưa động vào câu bốn ý thì 0 điểm', diemCau(ph, cau, undefined) === 0);
  p.dung('cộng điểm không lệch số lẻ', cong([0.1, 0.25, 0.1]) === 0.45 && cong(Array(10).fill(0.1)) === 1 && cong([5.1, 0.25]).toLocaleString('vi-VN') === '5,35');
}
{
  const t0 = 1e12, P = 60000, b = { het: hetLuc(90, t0), phut: 90, tuNop: true }, nhac = { ...b, tuNop: false }, luc = (phut) => t0 + phut * P;
  p.dung('còn giờ, hết giờ thì chụp vở năm phút, rồi phải nộp', ['lam', 'lam', 'chup', 'chup', 'het', 'het'].join() === [0, 89.9, 90, 94.9, 95, 2000].map((x) => trangThai(b, 5, luc(x))).join());
  p.dung('chia hai buổi thì quá giờ chỉ nhắc', trangThai(nhac, 5, luc(89)) === 'lam' && trangThai(nhac, 5, luc(500)) === 'qua'); p.dung('đồng hồ máy vặn lùi cũng không được thêm giờ', conLai(b, luc(-600)) === 90 * P);
  p.dung('chữ trên đồng hồ', [90 * P, 44.2 * P, 5 * P + 1, 5 * P, 61000, 900, 0, -5].map(chuGio).join('|') === '90 phút|45 phút|6 phút|5:00|1:01|0:01|Hết giờ|Hết giờ');
}
p.xong('Bài kiểm tra học kì');
