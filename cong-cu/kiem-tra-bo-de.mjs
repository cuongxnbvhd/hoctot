// SOÁT BÀI KIỂM TRA MÔN VĂN: đề ra theo bộ, mỗi bộ một bài đọc kèm câu máy chấm và câu viết vở. Cách khai ở đầu app/de-kiem-tra.js.
// Máy giữ khung đề, thang điểm, độ dài bài mẫu; lời hỏi hay dở, câu máy chấm có làm lộ phần viết không thì người rà phải tự đọc.
import { chonTuLuan, cong, diemMay, diemVo, gopTuLuan, phanMay, phanVo, raDe, soCau, yCuaBo } from '../app/de-kiem-tra.js';

const TRUONG_BAI = ['thang', 'doc', 'dan', 'dem', 'mau', 'cham', 'yeu'], gon = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
const chieu = (loi) => (/bài văn/i.test(loi) ? 'bài' : /đoạn văn/i.test(loi) ? 'đoạn' : 'ngắn');

// Thang điểm dùng chung trong file; thang cùng tên ở bài kiểm tra khác phải giống hệt, để bố mẹ chấm bài nào cũng một cách. Hỏng tới mức không chấm thử được thì trả về true
export function soatThang(f, d) {
  const { loi, truong, chuoi } = d, bao = (o, t) => loi.add(`${o}: ${t}`);
  let hong = !f.thang; if (hong) bao(f.id, 'thiếu "thang"');
  for (const [ten, t] of Object.entries(f.thang || {})) {
    const o = `${f.id} thang "${ten}"`; truong(t, ['uu_tien', 'muc'], o); if (!Array.isArray(t.muc)) { bao(o, 'thiếu "muc"'); hong = true; continue; }
    t.muc.forEach((m, j) => {
      const q = `${o} mục ${j + 1}`; truong(m, d.MUC, q); d.MUC.forEach((k) => { if (k !== 'nua' && !m[k]) bao(q, `thiếu "${k}"`); });
      if (!m.nua !== !!((m.diem * 2) % 1)) bao(q, 'mục 0,5 điểm hay bội của 0,5 thì phải có "nua", mục 0,25 thì bỏ "nua"');
      if (!(m.diem > 0) || (m.diem * 4) % 1) bao(q, 'điểm phải là 0,25 hoặc bội của nó');
      ['dat', 'nua', 'chua'].forEach((k) => chuoi(m[k] || '', q));
      if (/[$*]/.test(m.khen + m.sua + m.sua_ngan)) bao(q, '"khen", "sua", "sua_ngan" đi thẳng vào lời nhận xét, không dùng ký hiệu');
      if (!/^Con /.test(m.khen) || !/^Con /.test(m.sua)) bao(q, '"khen" và "sua" phải bắt đầu bằng "Con " vì app thêm "Câu 8:" ở trước');
    });
    if (t.uu_tien && [...t.uu_tien].sort((a, b) => a - b).join() !== [...t.muc.keys()].join()) bao(o, '"uu_tien" phải kể đủ mọi mục, mỗi mục một lần');
    d.khac.forEach((g) => { if (g.thang && g.thang[ten] && JSON.stringify(g.thang[ten]) !== JSON.stringify(t)) bao(o, `khác với thang cùng tên ở ${g.id}`); });
    if (!f.bo_de.some((b) => b.bai.some((x) => x.thang === ten))) bao(o, 'không câu viết nào dùng');
  }
  return hong;
}

// d: { loi, nhac, truong, chuoi, day, cacCau, demChu, MUC, YEU, khac: các file kiểm tra khác cùng môn, daDoc: Map tên bài đọc → nơi đã dùng, daHoi: Map câu hỏi → nơi đã dùng }
export function soatBoDe(f, d) {
  const { loi, nhac, truong, chuoi, day } = d, bao = (o, t) => loi.add(`${o}: ${t}`), may = phanMay(f), vo = phanVo(f), ma = new Set();
  if (f.trang !== undefined && ![6, 8].includes(f.trang)) bao(f.id, '"trang" chỉ là 6 hoặc 8');
  if (f.phan.length !== 2 || may.length !== 1 || !vo) return bao(f.id, 'đề Văn có đúng hai phần: câu máy chấm rồi câu viết vào vở');
  truong(may[0], ['ten', 'dang', 'diem', 'lay'], `${f.id} phần máy chấm`); truong(vo, ['ten', 'bai'], `${f.id} phần viết`);
  if (!f.phan[1].bai) return bao(f.id, 'phần máy chấm đứng trước, phần viết đứng sau');
  const [k, ml] = d.nui, theoKi = (ki) => ml.mach.filter((m) => m.ki && ki.includes(m.ki)).map((m) => m.id).join(), caNam = f.id.endsWith('-nam');
  if (k.nui.join() !== theoKi(caNam ? [1, 2] : [k.ki])) bao(f.id, `"nui" phải là ${theoKi(caNam ? [1, 2] : [k.ki])}, đúng thứ tự trong muc-luc.json`);
  if (may[0].dang !== 'doc' || !(may[0].diem > 0) || may[0].lay.length !== 1 || !Array.isArray(may[0].lay[0].cau) || may[0].lay[0].cau.length !== 3) return bao(f.id, 'phần máy chấm phải là {"dang": "doc", "diem": ..., "lay": [{"cau": [dễ, vừa, khó]}]}');
  const can = may[0].lay[0].cau, n = soCau(may[0]);
  vo.bai.forEach((b, i) => { truong(b, ['ten', 'diem'], `${f.id} câu viết ${i + 1}`); if (b.ten !== `Câu ${n + i + 1}`) bao(f.id, `câu viết thứ ${i + 1} phải tên là "Câu ${n + i + 1}"`); });


  let hong = soatThang(f, d); if (hong) return;
  for (const y of f.y) {
    const o = `${f.id}/${y.id}`; truong(y, ['id', 'ten', 'ghi_nho', 'bai', 'cau'], o); day(y.ghi_nho, o + ' ghi nhớ');
    if (!String(y.ten || '').trim()) bao(o, 'thiếu "ten": lúc ôn lại câu sai và ở danh sách câu chưa vững app hiện tên này');
    if (!(y.ghi_nho || []).length) bao(o, 'thiếu ghi_nho');
    if (!y.bai) { bao(o, 'thiếu bài đọc'); continue; }
    if (y.bai.phan) bao(o, 'bài đọc của đề thi không chia phần, chọn đoạn trích ngắn hơn');
    if (!y.bai.tg || !y.bai.nguon) bao(o, 'bài đọc phải ghi tác giả và nguồn');
    if (d.daDoc.has(gon(y.bai.ten))) bao(o, `bài đọc "${y.bai.ten}" đã dùng ở ${d.daDoc.get(gon(y.bai.ten))}`);
    d.daDoc.set(gon(y.bai.ten), o);
    d.cacCau(y.cau, o, f.id, ma, y.bai);
    can.forEach((c, i) => { const co = y.cau.filter((q) => q.muc === i + 1).length; if (co < c) bao(o, `cần ${c} câu mức ${i + 1} mà mới có ${co}`); });
    y.cau.forEach((q) => {
      if (!(q.khac || []).length) bao(`${o}/${q.id}`, 'phải có câu thay, để thi lại gặp câu khác');
      [q, ...(q.khac || [])].forEach((b, i) => {
        const c = { ...q, ...b }, k = gon(`${c.de} ${c.dung || JSON.stringify(c.cap || c.buoc || c.dong || '')}`), noi = `${o}/${q.id}${i ? ` bản ${i + 1}` : ''}`;
        if (!c.doc) bao(noi, 'thiếu "doc", chấm xong thì đoạn có câu trả lời phải sáng lên');
        if (c.dang === 'chon' && c.nhieu.length !== 3) bao(noi, 'phải có đúng bốn đáp án như đề thi');
        if (d.daHoi.has(k)) bao(noi, `câu hỏi giống hệt ${d.daHoi.get(k)}`); d.daHoi.set(k, noi);
      });
    });
  }

  if (f.bo_de.length < 3) bao(f.id, 'cần ít nhất ba bộ đề');
  if (new Set(f.bo_de.map((b) => b.y)).size !== f.bo_de.length || f.bo_de.length !== f.y.length) bao(f.id, 'mỗi bộ đề phải có một bài đọc của riêng nó');
  const cacChieu = new Set();
  f.bo_de.forEach((b, i) => {
    const o = `${f.id} bộ ${b.y}`; truong(b, ['y', 'bai'], o);
    if (!f.y.some((y) => y.id === b.y)) return bao(o, 'không có bài đọc này');
    if (b.bai.length !== vo.bai.length) return bao(o, `phải có ${vo.bai.length} câu viết`);
    b.bai.forEach((x, j) => {
      const q = `${o} ${vo.bai[j].ten}`, t = (f.thang || {})[x.thang]; truong(x, TRUONG_BAI, q);
      hong = hong || !t || ['mau', 'dan', 'cham'].some((c) => !Array.isArray(x[c])); if (hong) return bao(q, 'thang phải có trong "thang" của file; "mau", "dan", "cham" phải là danh sách');
      if (cong(t.muc.map((m) => m.diem)) !== vo.bai[j].diem) bao(q, `thang "${x.thang}" cộng lại không bằng ${vo.bai[j].diem} điểm`);
      ['doc', 'mau', 'dan'].forEach((k) => { if (!(x[k] || []).length) bao(q, `thiếu "${k}"`); });
      chuoi(x.doc, q); (x.dan || []).forEach((s) => { chuoi(s, q); if (s.length > 40) bao(q, `nhãn dặn "${s}" dài quá 40 ký tự`); }); day(x.mau, `${q} bài mẫu`);
      if (!x.cham || x.cham.length !== t.muc.length) bao(q, `"cham" phải có ${t.muc.length} dòng, mỗi mục chấm một dòng, không dặn gì thì để trống`);
      (x.cham || []).forEach((s) => chuoi(s, q));
      if (!x.dem || x.dem.length !== 3 || x.dem[0] >= x.dem[1]) bao(q, '"dem" là [ít nhất, nhiều nhất, số chữ đề cần]');
      else { const so = d.demChu(x.mau), de = x.doc.match(/(\d+) chữ/); if (de && +de[1] !== x.dem[2]) bao(q, `đề ghi ${de[1]} chữ mà "dem" ghi ${x.dem[2]}`); if (de && !x.dan.some((s) => s.includes(`${de[1]} chữ`))) bao(q, `nhãn "dan" phải nhắc đúng ${de[1]} chữ`); if (so < x.dem[0] || so > x.dem[1]) bao(q, `bài mẫu có ${so} chữ, ngoài khoảng ${x.dem[0]} đến ${x.dem[1]}`); }
      if (!x.yeu) { if (vo.bai[j].diem >= 2) bao(q, 'thiếu "yeu", bài mẫu chưa đủ điểm'); } else {
        truong(x.yeu, d.YEU, `${q} bài chưa đủ điểm`); day([...(x.yeu.bai || []), ...(x.yeu.vi || [])], `${q} bài chưa đủ điểm`);
        if (!(x.yeu.diem < vo.bai[j].diem) || (x.yeu.diem * 4) % 1 || x.yeu.diem < 0 || !(x.yeu.bai || []).length || !(x.yeu.vi || []).length) bao(q, `"yeu" phải có "bai", "vi" và "diem" thấp hơn ${vo.bai[j].diem}`);
      }
      // Chữ trong ngoặc kép mà bài đọc không có: lời nói trong bài viết thì được, trích sai hay ghép nhầm bài đọc thì không
      const y = f.y.find((z) => z.id === b.y), ca = d.gon([...(y.bai.dan || []), ...y.bai.doan].flat().join(' ')); [x.doc, ...x.mau, ...((x.yeu || {}).bai || []), ...(x.cham || [])].forEach((s) => { for (const [, t2] of String(s).matchAll(/“([^”]+)”/g)) if (!t2.split(/…|\.\.\.|\//).every((g) => ca.includes(d.gon(g)))) d.tay(q, `chữ trong ngoặc kép không có trong bài đọc: “${t2}”`); });
    });
    if (hong) return;
    // Chiều của đề: đoạn văn về bài đọc thì bài văn về đời sống, và ngược lại
    const doan = b.bai.find((x) => chieu(x.doc) === 'đoạn'), bai = b.bai.find((x) => chieu(x.doc) === 'bài');
    if (!doan || !bai) bao(o, 'phải có một câu viết đoạn văn và một câu viết bài văn');
    else { const xh = (x) => /-xh$/.test(x.thang); if (xh(doan) === xh(bai)) bao(o, 'đoạn văn và bài văn phải một về văn học, một về đời sống (thang về đời sống có tên kết bằng "-xh")'); cacChieu.add(xh(doan)); }
    const gop = gopTuLuan(f, [i]), de = raDe(f, [], () => 0, [], i), het = diemMay(f, de.map((x) => ({ phan: x.phan, dung: true, diem: may[0].diem })));
    if (de.length !== n || de.some((x) => x.y !== yCuaBo(f, i))) bao(o, `ra đề phải đủ ${n} câu về đúng bài đọc`);
    if (cong([het.diem, ...diemVo(gop, gop.muc.map(() => true))]) !== 10) bao(o, 'làm đúng hết mà không được 10 điểm');
  });
  if (cacChieu.size < 2) bao(f.id, 'phải có cả hai chiều: bộ thì đoạn văn về đời sống, bộ thì bài văn về đời sống');
  const o = [0, 0, 0]; f.y.forEach((y) => y.cau.forEach((q) => [q, ...(q.khac || [])].forEach((b) => { const c = { ...q, ...b }; if (c.dang !== 'chon') return; const dai = (s) => String(s.c ?? s).length, cac = c.nhieu.map(dai), dung = dai(c.dung); o[dung > Math.max(...cac) ? 0 : dung < Math.min(...cac) ? 1 : 2]++; })));
  if (o[0] > (o[0] + o[1] + o[2]) * 0.4) nhac.push([[f.id], `${f.id}: ${o[0]} trên ${o[0] + o[1] + o[2]} câu có đáp án đúng dài nhất, em nhìn độ dài là đoán được`]);
  const lan = []; for (let i = 0; i < 12; i++) lan.push(chonTuLuan(f, lan));
  if (new Set(lan.slice(0, f.bo_de.length).flat()).size !== f.bo_de.length || lan.some((x, i) => i && x[0] === lan[i - 1][0])) bao(f.id, 'làm lại cả bài phải gặp bộ đề khác');
}
