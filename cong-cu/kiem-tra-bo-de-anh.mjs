// SOÁT BÀI KIỂM TRA MÔN TIẾNG ANH. Học kì: mỗi bộ đề hai bài nghe, mười câu ngôn ngữ, hai bài đọc và một biển báo, tám câu viết, một đoạn văn.
// Cuối năm: 40 câu chọn đáp án, máy chấm hết, có thêm tờ thông báo, xếp đoạn, câu kết, câu gần nghĩa. Cách khai ở đầu app/de-kiem-tra.js.
// Máy giữ khung đề, thang điểm, độ dài; câu có đoán được đáp án không, câu dịch có sát không thì người rà phải tự đọc.
import { chonTuLuan, cong, diemMay, diemVo, gopTuLuan, phanMay, phanVo, raDe, soCau } from '../app/de-kiem-tra.js';
import { cacBan } from '../app/tao-cau.js';
import { soatThang } from './kiem-tra-bo-de.mjs';

const HOC_KI = { Nghe: 8, 'Ngôn ngữ': 10, Đọc: 10, Viết: 8 }, CUOI_NAM = { Nghe: 8, 'Ngôn ngữ': 10, Đọc: 15, Viết: 7 };
const TRUONG_BAI = ['thang', 'doc', 'nghia', 'dan', 'dem', 'mau', 'dich', 'cham', 'yeu'], chuTrong = (s) => (s.match(/[A-Za-z0-9']+/g) || []).length;

// Phần Viết của đề cuối năm, toàn câu chọn: xếp đoạn, câu kết, ba câu gần nghĩa, hai câu dựng từ gợi ý. Câu dựng thì gợi ý nằm trong đề, ngăn bằng dấu gạch chéo
function soatVietNam(v, o, bao, bon) {
  const thuTu = (s) => /^[a-e]( – [a-e]){2,}$/.test(s), goiY = (s) => / \/ .* \/ /.test(s), cauTrongDe = (c) => (c.de.match(/^[a-e](?=\. )/gm) || []).join();
  const la = [(c) => [c.dung, ...c.nhieu.map((x) => x.c ?? x)].every((s) => thuTu(s) && s.split(' – ').sort().join() === cauTrongDe(c)), (c) => /___$/m.test(c.de) && !goiY(c.de), (c) => !goiY(c.de) && !/___/.test(c.de), (c) => goiY(c.de)];
  const ten = ['xếp đoạn: các câu ghi a. b. c. mỗi câu một dòng, đáp án kiểu "b – a – c" đủ các câu ấy', 'câu kết: đoạn văn có ___ ở cuối', 'câu gần nghĩa', 'dựng câu: gợi ý ngăn bằng " / "'];
  if (v.length === 7) v.forEach((q, j) => { const t = j < 2 ? j : j < 5 ? 2 : 3; if (cacBan(q).some((c) => !bon(c) || c.doc || !la[t](c))) bao(`${o} câu viết ${j + 1}`, `phải là câu bốn đáp án, ${ten[t]}`); });
}

// d: như soatBoDe ở kiem-tra-bo-de.mjs; khoa(câu): chữ để nhận ra hai câu hỏi giống hệt nhau
export function soatBoDeAnh(f, d) {
  const { loi, nhac, truong, chuoi, day } = d, bao = (o, t) => loi.add(`${o}: ${t}`), may = phanMay(f), vo = phanVo(f), ma = new Set(), [k, ml] = d.nui, KHUON = vo ? HOC_KI : CUOI_NAM;
  if (k.nui.join() !== ml.mach.filter((m) => (k.ki > 2 ? m.ki : m.ki === k.ki)).map((m) => m.id).join()) bao(f.id, '"nui" phải là mọi núi của học kì ấy (cuối năm: cả hai học kì), đúng thứ tự trong muc-luc.json');
  if (!vo !== k.ki > 2) bao(f.id, 'bài học kì thì có Đoạn văn, bài cuối năm ("ki": 3) thì máy chấm hết');
  if (f.phut !== 60) bao(f.id, '"phut" phải là 60');
  if (vo && f.trang !== 2) bao(f.id, '"trang" phải là 2: đoạn văn nhiều nhất hai trang vở');
  if (may.map((p) => p.ten).join() !== Object.keys(KHUON).join() || f.phan.length !== (vo ? 5 : 4)) return bao(f.id, `các phần phải là ${Object.keys(KHUON).join(', ')}${vo ? ' rồi tới Đoạn văn' : ''}`);
  may.forEach((p) => { const o = `${f.id} phần ${p.ten}`; truong(p, ['ten', 'dang', 'diem', 'lay'], o); if (p.dang !== 'bo' || p.diem !== 0.25 || soCau(p) !== KHUON[p.ten] || p.lay.length !== 1) bao(o, `phải là {"dang": "bo", "diem": 0.25, "lay": [{"cau": ${KHUON[p.ten]}}]}`); });
  if (vo) truong(vo, ['ten', 'bai'], `${f.id} phần viết`); if (vo && (vo.ten !== 'Đoạn văn' || vo.bai.length !== 1 || vo.bai[0].diem !== 1)) return bao(f.id, 'phần cuối là {"ten": "Đoạn văn", "bai": [{"ten": "Đoạn văn", "diem": 1}]}');
  if (vo && soatThang(f, d)) return;

  const daDung = new Map(), cacCau = (y) => y.cau.flatMap((q) => cacBan(q).map((c, i) => [c, `${f.id}/${y.id}/${q.id}${i ? ` bản ${i + 1}` : ''}`]));
  for (const y of f.y) {
    const o = `${f.id}/${y.id}`; truong(y, ['id', 'ten', 'ghi_nho', 'bai', 'nhom', 'cau'], o); day(y.ghi_nho, o + ' ghi nhớ');
    if (!String(y.ten || '').trim() || !(y.ghi_nho || []).length) bao(o, 'phải có "ten" và "ghi_nho": lúc ôn lại câu sai app hiện hai mục này');
    if (y.bai) { const t = d.gon(y.bai.ten); if (d.daDoc.has(t)) bao(o, `bài đọc "${y.bai.ten}" đã dùng ở ${d.daDoc.get(t)}`); d.daDoc.set(t, o); }
    d.cacCau(y.cau, o, f.id, ma, y.bai);
    y.cau.forEach((q) => { if (!(q.khac || []).length) bao(`${o}/${q.id}`, 'phải có câu thay, để thi lại gặp câu khác'); });
    const ngheRieng = new Set(); cacCau(y).forEach(([c, noi]) => {
      if (c.loa) bao(noi, 'đề thi không có loa ở từng đáp án, nghe là biết ngay');
      const t = d.khoa(c); if (d.daHoi.has(t)) bao(noi, `câu hỏi giống hệt ${d.daHoi.get(t)}`); d.daHoi.set(t, noi);
      if (c.nghe && !ngheRieng.has(c.nghe)) { ngheRieng.add(c.nghe); const n = d.gon(c.nghe); if (d.daNghe.has(n)) bao(noi, `bài nghe đã dùng ở ${d.daNghe.get(n)}`); d.daNghe.set(n, noi); }
    });
  }

  if (f.bo_de.length < 3) bao(f.id, 'cần ít nhất ba bộ đề');
  f.bo_de.forEach((b, i) => {
    const o = `${f.id} bộ ${i + 1}`; truong(b, vo ? ['phan', 'bai'] : ['phan'], o);
    if (!Array.isArray(b.phan) || b.phan.length !== 4 || (vo && (!Array.isArray(b.bai) || b.bai.length !== 1))) return bao(o, '"phan" phải có bốn danh sách mã ý, "bai" có một đề đoạn văn');
    const cacY = b.phan.map((ds) => ds.map((id) => { const y = f.y.find((z) => z.id === id); if (!y) bao(o, `không có ý "${id}"`); if (daDung.has(id)) bao(o, `ý "${id}" đã dùng ở bộ ${daDung.get(id)}`); daDung.set(id, i + 1); return y; }));
    if (cacY.flat().some((y) => !y)) return;
    may.forEach((p, j) => { const n = cacY[j].reduce((t, y) => t + y.cau.length, 0); if (n !== KHUON[p.ten]) bao(o, `phần ${p.ten} có ${n} câu, phải đủ ${KHUON[p.ten]}`); });
    const [nghe, nn, doc, viet] = cacY, bon = (c) => c.dang === 'chon' && c.nhieu.length === 3;
    if (!vo) cacY.flat().forEach((y) => cacCau(y).forEach(([c, noi]) => { if (c.dang !== 'chon') bao(noi, 'đề cuối năm chỉ có câu chọn đáp án'); }));
    // Nghe: bài đầu hai người nói, chọn A B C; bài sau một người nói, đúng sai, hoặc điền chữ, điền số, cuối năm thì đúng sai hoặc chọn A B C
    const nhom = nghe.flatMap((y) => Object.keys(y.nhom || {}).map((ten) => y.cau.filter((q) => q.nhom === ten)));
    if (nhom.length !== 2 || nhom.some((ds) => ds.length !== 4)) bao(o, 'phần Nghe phải có hai bài, mỗi bài bốn câu');
    else {
      const haiVai = (s) => /^A: /m.test(s) && /^B: /m.test(s);
      if (cacBan(nhom[0][0]).some((c) => !haiVai(c.nghe)) || nhom[0].some((q) => cacBan(q).some((c) => c.dang !== 'chon' || c.nhieu.length !== 2))) bao(o, 'bài nghe một phải là hai người nói chuyện, bốn câu chọn A, B, C');
      if (cacBan(nhom[1][0]).some((c) => haiVai(c.nghe)) || nhom[1].some((q) => cacBan(q).some((c) => (vo ? c.dang !== 'go-chu' : (c.nhieu || []).length !== 2) && !(c.dang === 'chon' && c.nhieu.length === 1)))) bao(o, `bài nghe hai phải là một người nói, bốn câu đúng sai hoặc bốn câu ${vo ? 'điền' : 'chọn A, B, C'}`);
    }
    // Ngôn ngữ: câu đầu hỏi âm, câu sau trọng âm (cuối năm mỗi loại hai câu), mọi câu bốn đáp án
    nn.forEach((y) => cacCau(y).forEach(([c, noi]) => { if (!bon(c)) bao(noi, 'phần Ngôn ngữ câu nào cũng bốn đáp án'); if (c.doc || c.nghe) bao(noi, 'phần Ngôn ngữ không có bài đọc, bài nghe'); }));
    const ca = nn.flatMap((y) => y.cau), laAm = (s) => /âm|pronounc|sound/i.test(s.replace(/trọng âm/gi, '')), laNhan = (s) => /nhấn|trọng âm|stress/i.test(s);
    (vo ? [[0, laAm, 'phát âm'], [1, laNhan, 'trọng âm']] : [[0, laAm, 'phát âm'], [1, laAm, 'phát âm'], [2, laNhan, 'trọng âm'], [3, laNhan, 'trọng âm']]).forEach(([j, hop, ten]) => { if (ca[j] && cacBan(ca[j]).some((c) => !hop(c.de))) bao(o, `câu ${j + 1} phần Ngôn ngữ phải hỏi về ${ten}`); });
    // Đọc: biển báo, (cuối năm: một tờ thông báo điền bốn chỗ,) một bài điền bốn chỗ, một bài hiểu năm câu
    const [bien, ...coBai] = doc, hieu = coBai[coBai.length - 1], dien = coBai.slice(0, -1), chuBai = (y) => chuTrong(y.bai.doan.join(' '));
    if (doc.length !== (vo ? 3 : 4) || bien.bai || bien.cau.length !== (vo ? 1 : 2) || coBai.some((y) => !y.bai) || dien.some((y) => y.cau.length !== 4) || hieu.cau.length !== 5) bao(o, `phần Đọc gồm ${vo ? 'một câu biển báo' : 'hai câu biển báo, một tờ thông báo điền bốn câu'}, một bài điền bốn câu, một bài hiểu năm câu, đúng thứ tự ấy`);
    else {
      [...(vo ? [] : [[dien[0], 40, 110]]), [dien[dien.length - 1], 80, 160], [hieu, 140, 260]].forEach(([y, it, nhieu]) => { const n = chuBai(y); if (n < it || n > nhieu) bao(`${f.id}/${y.id}`, `bài đọc có ${n} từ, phải từ ${it} đến ${nhieu}`); });
      dien.forEach((y) => { const ca1 = y.bai.doan.join(' '); if ((ca1.match(/\(\d\) ___|___/g) || []).join() !== '(1) ___,(2) ___,(3) ___,(4) ___') bao(`${f.id}/${y.id}`, 'bài điền phải có đúng bốn chỗ trống "(1) ___" tới "(4) ___", lần lượt từ trên xuống'); });
      dien.forEach((y) => y.cau.forEach((q, j) => cacBan(q).forEach((c) => { const so = /\((\d)\)/.exec(c.de); if (!so || +so[1] !== j + 1) bao(`${f.id}/${y.id}/${q.id}`, `đề phải nói rõ chỗ trống (${j + 1})`); })));
      doc.forEach((y) => cacCau(y).forEach(([c, noi]) => { if (!bon(c)) bao(noi, 'phần Đọc câu nào cũng bốn đáp án'); if (y.bai && !c.doc) bao(noi, 'thiếu "doc": đoạn có câu trả lời, hỏi về cả bài thì ghi []'); }));
    }
    const v = viet.flatMap((y) => y.cau);
    if (!vo) return soatVietNam(v, o, bao, bon);
    // Viết: hai câu đổi dạng chữ, bốn câu viết lại, hai câu dựng câu
    const la = [(c) => c.dang === 'go-chu' && c.goc, (c) => c.cau_goc || bon(c), (c) => c.dang === 'ghep-cau'], ten = ['đổi dạng chữ (go-chu có "goc")', 'viết lại câu (có "cau_goc", hoặc chọn một trong bốn)', 'dựng câu (ghep-cau)'];
    if (v.length === 8) v.forEach((q, j) => { const t = j < 2 ? 0 : j < 6 ? 1 : 2; if (cacBan(q).some((c) => !la[t](c))) bao(`${o} câu viết ${j + 1}`, `phải là ${ten[t]}`); });
    if (v.slice(2, 6).filter((q) => q.cau_goc).length < 2) bao(o, 'bốn câu viết lại thì ít nhất hai câu em phải gõ cả câu');

    const x = b.bai[0], q = `${o} đoạn văn`, t = f.thang[x.thang]; truong(x, TRUONG_BAI, q);
    if (!t || ['mau', 'dich', 'dan', 'cham', 'dem'].some((c) => !Array.isArray(x[c])) || !x.yeu) return bao(q, 'phải đủ "thang", "doc", "nghia", "dan", "dem", "mau", "dich", "cham", "yeu"');
    if (t.muc.length !== 4 || t.muc.some((m) => m.diem !== 0.25)) bao(q, 'thang phải có bốn ô, mỗi ô 0,25');
    if (!x.doc || !x.nghia) bao(q, 'thiếu "doc" hoặc "nghia", lời dịch đề cho bố mẹ'); chuoi(x.doc, q); chuoi(x.nghia || '', q); x.dan.forEach((s) => { chuoi(s, q); if (s.length > 40) bao(q, `nhãn dặn "${s}" dài quá 40 ký tự`); }); day([...x.mau, ...x.dich, ...x.cham, ...x.yeu.bai, ...x.yeu.vi], q);
    if (x.dich.length !== x.mau.length) bao(q, '"dich" phải có số đoạn bằng "mau"');
    if (x.cham.length !== 4) bao(q, '"cham" phải có bốn dòng, mỗi ô một dòng, không dặn gì thì để trống');
    const [it, nhieu, can] = x.dem, so = chuTrong(x.mau.join(' ')); if (it !== 80 || nhieu !== 125 || can !== 100 || !/about 100 words/.test(x.doc) || !x.dan.some((s) => /100/.test(s))) bao(q, '"dem" là [80, 125, 100], đề ghi "about 100 words", nhãn "dan" nhắc 100'); if (so < it || so > nhieu) bao(q, `bài mẫu có ${so} từ, ngoài khoảng ${it} đến ${nhieu}`);
    truong(x.yeu, d.YEU, `${q} bài chưa đủ điểm`); if (![0.25, 0.5, 0.75].includes(x.yeu.diem) || !x.yeu.bai.length || !x.yeu.vi.length) bao(q, '"yeu" phải có "bai", "vi" và "diem" là 0,25; 0,5 hoặc 0,75');
    const gop = gopTuLuan(f, [i]), de = raDe(f, [], () => 0, [], i), het = diemMay(f, de.map((c) => ({ phan: c.phan, dung: true, diem: 0.25 })));
    if (de.length !== 36 || cong([het.diem, ...diemVo(gop, gop.muc.map(() => true))]) !== 10) bao(o, 'làm đúng hết mà không được 10 điểm');
  });
  f.y.forEach((y) => { if (!daDung.has(y.id)) bao(`${f.id}/${y.id}`, 'không bộ đề nào dùng ý này'); });

  const o = [0, 0]; f.y.forEach((y) => cacCau(y).forEach(([c]) => { if (c.dang !== 'chon' || c.nhieu.length < 2) return; const dai = (s) => String(s.c ?? s).length; o[dai(c.dung) > Math.max(...c.nhieu.map(dai)) ? 0 : 1]++; }));
  if (o[0] > (o[0] + o[1]) * 0.4) nhac.push([[f.id], `${f.id}: ${o[0]} trên ${o[0] + o[1]} câu có đáp án đúng dài nhất, em nhìn độ dài là đoán được`]);
  const lan = []; for (let i = 0; i < 12; i++) lan.push(chonTuLuan(f, lan));
  if (new Set(lan.slice(0, f.bo_de.length).flat()).size !== f.bo_de.length || lan.some((x, i) => i && x[0] === lan[i - 1][0])) bao(f.id, 'làm lại cả bài phải gặp bộ đề khác');
}
