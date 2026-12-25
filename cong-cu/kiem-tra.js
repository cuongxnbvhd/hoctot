// SOÁT LỖI NỘI DUNG: chạy "node cong-cu/kiem-tra.js". Đọc mọi file trong noi-dung/ và báo chỗ sai.
// - Mọi đẳng thức $A = B$ được thử với nhiều số ngẫu nhiên (trừ công thức có dấu ~ ở đầu).
// - Câu chọn có "bang": đáp án đúng phải bằng biểu thức đó, các đáp án nhiễu phải khác.
// - Câu có "tham" được tạo thử 150 lần.
// Ghi thêm mã chặng ("node cong-cu/kiem-tra.js pt1") thì in cả danh sách những chỗ máy KHÔNG soát được, phải tự làm lại bằng tay.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { doc, luonBang, tinh, veCongThuc } from '../app/cong-thuc.js';
import { taoCau, noiDung, congThucTrong, loiCua } from '../app/tao-cau.js';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const nd = (f) => join(goc, 'noi-dung', f);
const DANG = ['chon', 'dien', 'sap-xep', 'ghep', 'tim-loi'];
const DE_TINH = /^(?:Tính|Rút gọn về tối giản|Tính rồi rút gọn|Rút gọn rồi tính): \$([^$~]+)\$$/;
const TINH_DUOC = new RegExp(DE_TINH.source + '|\\$~[^$]*\\?[^$]*\\$');      // đề viết kiểu này thì máy tự tính được đáp số
const HINH = ['thanh', 'truc'];
// Các trường được dùng ở mỗi chỗ; gõ sai tên trường thì app lặng lẽ bỏ qua, nên phải bắt ở đây
const TRUONG = {
  chang: ['id', 'ten', 'lop', 'sgk', 'mo_ta', 'y'], y: ['id', 'ten', 'giang', 'ghi_nho', 'cau'],
  nhip: ['noi', 'bang', 'cot', 'hinh', 'xoa', 'dang', 'cho', 'chon', 'doan', 'dap', 'dung', 'khen', 'khen_lai', 'sua', 'toi_gian', 'tieng', 'tieng_dap', 'tieng_khen', 'tieng_khen_lai', 'tieng_sua'],
  cau: ['id', 'dang', 'de', 'hinh', 'goi_y', 'giai', 'tham', 'voi'],
  chon: ['dung', 'nhieu', 'bang'], dien: ['dap', 'kieu', 'toi_gian', 'truoc', 'don_vi'], 'sap-xep': ['buoc'], ghep: ['cap'], 'tim-loi': ['dong', 'sai', 'sua', 'khong_kiem'],
};
const THAY = ['chao', 'noi', 'nghi', 'mung', 'dong-vien', 'leo'];

export function soat() {
  const loi = new Set(), xem = [];      // xem: chỗ máy không soát được
  const truong = (o, duoc, noi) => Object.keys(o).forEach((k) => { if (!duoc.includes(k)) loi.add(`${noi}: không có trường "${k}"`); });
  let soCau = 0, soCT = 0, soChang = 0, soNhip = 0;
  const doc1 = (f) => { try { return JSON.parse(readFileSync(nd(f), 'utf8')); } catch (e) { loi.add(`${f}: ${existsSync(nd(f)) ? 'viết sai định dạng, ' + e.message : 'không có file này'}`); return null; } };

  // Soát các công thức trong một chuỗi; trả về vế cuối để dòng sau "= ..." nối tiếp
  function chuoi(s, noi, truoc) {
    if (typeof s !== 'string') { loi.add(`${noi}: thiếu chữ`); return null; }
    if (/[{}]/.test(s)) loi.add(`${noi}: còn dấu { } chưa thay: ${s}`);
    const manh = s.split('$');
    if (manh.length % 2 === 0) loi.add(`${noi}: lẻ dấu $: ${s}`);
    let cuoi = null;
    manh.forEach((p, i) => {
      if (!(i % 2)) return;
      soCT++;
      if (/[-+*:]\s*-/.test(p)) loi.add(`${noi}: số âm đứng sau dấu phép tính phải có ngoặc, ví dụ 5 - (-3): ${p}`);
      let n;
      try { n = doc(p); } catch (e) { loi.add(`${noi}: công thức "${p}": ${e.message}`); return; }
      if (veCongThuc(p).includes('ct-loi')) loi.add(`${noi}: không vẽ được "${p}"`);
      if (/^\s*~/.test(p) || p.includes('?') || p.includes("'")) return;
      if (n.k !== 'qh') { cuoi = n; return; }
      const ve = n.ve[0] === null ? [truoc, ...n.ve.slice(1)] : n.ve;
      n.dau.forEach((d, k) => {
        if (!ve[k] || !ve[k + 1]) return;
        try {
          if (d === '=' && !luonBang(ve[k], ve[k + 1])) loi.add(`${noi}: hai vế KHÔNG bằng nhau: ${p}`);
          if (d === '!=' && luonBang(ve[k], ve[k + 1])) loi.add(`${noi}: hai vế lại bằng nhau: ${p}`);
          if ('<=>='.includes(d) && d !== '=' ) {
            const a = tinh(ve[k]), b = tinh(ve[k + 1]), h = a.t * b.m - b.t * a.m;
            if (!{ '<': h < 0n, '>': h > 0n, '<=': h <= 0n, '>=': h >= 0n }[d]) loi.add(`${noi}: so sánh sai: ${p}`);
          }
        } catch (e) { if (!/chưa có giá trị/.test(e.message)) loi.add(`${noi}: "${p}": ${e.message}`); }
      });
      cuoi = ve[ve.length - 1];
    });
    return cuoi;
  }
  const day = (ds, noi) => { let t = null; (ds || []).forEach((s, i) => { t = chuoi(s, `${noi} dòng ${i + 1}`, t) || t; }); };
  const hinh = (h, noi) => {
    if (!h) return;
    if (!HINH.includes(h.loai)) return loi.add(`${noi}: không có loại hình "${h.loai}"`);
    if (h.loai === 'thanh' && !(h.ds && h.ds.length)) loi.add(`${noi}: hình thanh thiếu "ds"`);
    if (h.loai === 'truc' && !(Number.isFinite(h.tu) && h.den > h.tu && h.chia >= 1 && Array.isArray(h.diem))) loi.add(`${noi}: trục số phải có đủ tu, den, chia, diem`);
  };

  function motCau(c, noi) {
    chuoi(c.de, noi + ' đề'); hinh(c.hinh, noi);
    day(c.goi_y, noi + ' gợi ý'); day(c.giai, noi + ' lời giải');
    if (!c.giai || !c.giai.length) loi.add(`${noi}: thiếu lời giải`);
    if (c.dang === 'chon') {
      const ds = [c.dung, ...c.nhieu.map(noiDung)];
      ds.forEach((x) => chuoi('' + x, noi + ' lựa chọn'));
      c.nhieu.forEach((x) => x.vi && chuoi(x.vi, noi + ' vì sao sai'));
      if (new Set(ds).size < ds.length) loi.add(`${noi}: hai lựa chọn giống nhau`);
      if (c.bang) ds.forEach((x, i) => { const ct = congThucTrong(x) || (/^-?\d+$/.test(x) ? x : null); if (ct && luonBang(ct, c.bang) !== (i === 0)) loi.add(`${noi}: lựa chọn "${x}" ${i ? 'cũng đúng' : 'KHÔNG đúng'}`); });
    } else if (c.dang === 'dien') {
      const g = tinh(c.dap);
      if (c.kieu !== 'phan-so' && !/^(1|10|100)$/.test(String(g.m))) loi.add(`${noi}: đáp số ${g.t}/${g.m} không gõ được bằng ô số`);
      const m = /\$~([^$]*\?[^$]*)\$/.exec(c.de);
      if (m) { const thu = m[1].replace('?', `(${c.dap})`); const n = doc(thu); if (n.k === 'qh' && n.dau[0] === '=' && !luonBang(n.ve[0], n.ve[1])) loi.add(`${noi}: điền ${c.dap} vào thì sai: ${m[1]}`); }
      const t = DE_TINH.exec(c.de);
      if (t && !luonBang(t[1], c.dap)) loi.add(`${noi}: đáp số ${c.dap} khác kết quả của ${t[1]}`);
    } else if (c.dang === 'sap-xep') {
      day(c.buoc, noi + ' bước');
      if (new Set(c.buoc).size < c.buoc.length) loi.add(`${noi}: có hai bước giống nhau`);
    } else if (c.dang === 'ghep') {
      c.cap.forEach(([a, b], i) => c.cap.forEach(([, b2], j) => {
        const x = congThucTrong(a), y = congThucTrong(b2);
        if (x && y && luonBang(x, y) !== (i === j)) loi.add(`${noi}: ${a} và ${b2} ${i === j ? 'KHÔNG bằng nhau' : 'cũng ghép được'}`);
      }));
    } else if (c.dang === 'tim-loi') {
      c.dong.forEach((d) => { const m = congThucTrong(d); if (m) doc(m); });
      chuoi(c.sua, noi + ' sửa', congThucTrong(c.dong[c.sai - 1]) && doc(congThucTrong(c.dong[c.sai - 1]).replace(/^=\s*/, '')));
      if (!c.khong_kiem) for (let i = 1; i < c.dong.length; i++) {
        const [a, b] = [c.dong[i - 1], c.dong[i]].map((d) => congThucTrong(d).replace(/^\s*=\s*/, ''));
        if (luonBang(a, b) === (i === c.sai)) loi.add(`${noi}: dòng ${i + 1} ${i === c.sai ? 'ghi là sai nhưng lại đúng' : 'cũng sai'}: ${c.dong[i]}`);
      }
    } else loi.add(`${noi}: không có dạng câu "${c.dang}"`);
  }

  doc1('moc-nui.json');
  const maChang = new Set();
  const tieng = { co: 0, thieu: {} };
  for (const mon of doc1('mon.json') || []) {
    const am = mon.giong && existsSync(nd(`am-thanh/${mon.id}.json`)) ? doc1(`am-thanh/${mon.id}.json`).loi : {};
    Object.entries(am).forEach(([s, v]) => { if (!existsSync(nd('am-thanh/' + v.f))) loi.add(`thiếu file tiếng ${v.f} của câu: ${s.slice(0, 60)}`); });
    const ml = doc1(`${mon.thu_muc}/muc-luc.json`);
    for (const m of (ml && ml.mach) || []) for (const c of m.chang) {
      if (maChang.has(c.id)) loi.add(`${c.id}: mã chặng bị trùng`);
      maChang.add(c.id);
      const f = doc1(`${mon.thu_muc}/${c.file}`);
      if (!f) continue;
      soChang++;
      truong(f, TRUONG.chang, f.id);
      if (!Array.isArray(f.y) || !f.y.length) { loi.add(`${f.id}: chưa có ý nào`); continue; }
      if (f.id !== c.id || f.ten !== c.ten || f.lop !== c.lop) loi.add(`${c.id}: mã, tên hoặc lớp trong file khác với muc-luc.json`);
      const ma = new Set(), maY = new Set();
      for (const y of f.y) {
        const noi = `${f.id}/${y.id}`;
        if (maY.has(y.id)) loi.add(`${noi}: mã ý bị trùng`);
        maY.add(y.id); truong(y, TRUONG.y, noi);
        const thieu = ['giang', 'ghi_nho', 'cau'].filter((k) => !Array.isArray(y[k]) || !y[k].length);
        if (thieu.length) { loi.add(`${noi}: thiếu ${thieu.join(', ')}`); continue; }
        y.giang.forEach((n, i) => {
          soNhip++;
          if (mon.giong) loiCua(n).forEach((s) => { if (am[s] || n.tieng) tieng.co++; else tieng.thieu[f.id] = (tieng.thieu[f.id] || 0) + 1; });
          const o = `${noi} giảng nhịp ${i + 1}`;
          truong(n, TRUONG.nhip, o);
          if (n.noi && n.noi.length > 200) xem.push([f.id, `${o}: lời nói dài ${n.noi.length} ký tự, nên tách làm hai nhịp`]);
          loiCua(n).forEach((s) => { const le = s.match(/(?<![\p{L}])[b-df-hj-np-tv-wz](?![\p{L}])/iu); if (le) xem.push([f.id, `${o}: chữ cái "${le[0]}" đứng một mình, giọng có thể đọc sai: ${s.slice(0, 60)}`]); });
          const loiNoi = (s, ten) => { if (!s) loi.add(`${o}: thiếu ${ten}`); else if (/[$*=<>^/{}\d]/.test(s)) loi.add(`${o}: lời nói phải viết bằng chữ để máy đọc đúng: ${s}`); };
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
              if (de) n.chon.forEach((x, k) => { const g = de[2].replace('?', `(${congThucTrong(x) || x})`); if ((luonBang(de[1], g) && !(n.toi_gian && !gon(x))) !== (k === n.dung)) loi.add(`${o}: lựa chọn "${x}" ${k === n.dung ? 'KHÔNG đúng' : 'cũng đúng'}`); });
            }
          }
          if (n.tieng && !existsSync(nd(n.tieng))) loi.add(`${o}: không có file tiếng ${n.tieng}`);
        });
        let t = null;
        y.giang.forEach((n, i) => { if (n.xoa) t = null; if (n.bang) t = chuoi(n.bang, `${noi} giảng nhịp ${i + 1}`, t) || t; });
        for (const cot of [0, 1]) { t = null; y.giang.forEach((n, i) => { if (n.xoa) t = null; if (n.cot) t = chuoi(n.cot[cot], `${noi} giảng nhịp ${i + 1} cột ${cot + 1}`, t) || t; }); }
        day(y.ghi_nho.map((g) => g), noi + ' ghi nhớ');
        for (const c of y.cau) {
          soCau++;
          if (ma.has(c.id)) loi.add(`${noi}: mã câu ${c.id} bị trùng`);
          ma.add(c.id);
          truong(c, TRUONG.cau.concat(TRUONG[c.dang] || []), `${noi}/${c.id}`);
          const o = `${noi}/${c.id} (${c.dang})`, tay = (t) => xem.push([f.id, `${o}: ${t}`]);
          if (!c.goi_y || !c.goi_y.length) tay('chưa có gợi ý');
          if (c.dang === 'chon') { if (!c.bang) tay('không có "bang", máy không biết đáp án nào đúng'); if (c.nhieu.some((x) => !x.vi)) tay('có đáp án nhiễu chưa ghi "vi"'); }
          if (c.dang === 'dien' && !TINH_DUOC.test(c.de)) tay('đề bằng lời hoặc là phương trình, máy không tính được đáp số');
          if (c.dang === 'sap-xep') tay('máy không biết thứ tự các bước có hợp lý không');
          if (c.dang === 'tim-loi' && c.khong_kiem) tay('đã tắt soát dòng sai');
          if (c.dang === 'ghep' && c.cap.some((x) => !x.every(congThucTrong))) tay('ghép bằng lời, máy không soát được cặp');
          if (!DANG.includes(c.dang)) { loi.add(`${noi}/${c.id}: không có dạng "${c.dang}"`); continue; }
          for (let k = 0; k < (c.tham ? 150 : 1); k++) {
            try { motCau(taoCau(c), `${noi}/${c.id}`); } catch (e) { loi.add(`${noi}/${c.id}: ${e.message}`); break; }
          }
        }
      }
    }
  }
  return { loi: [...loi], xem, thieuTieng: Object.keys(tieng.thieu), tom: `${soChang} chặng, ${soNhip} nhịp giảng, ${soCau} câu, đã soát ${soCT} công thức` + (tieng.co ? `\nTiếng giảng bài: đã có ${tieng.co} câu${Object.keys(tieng.thieu).length ? `, còn thiếu ở ${Object.entries(tieng.thieu).map(([k, v]) => `${k} (${v})`).join(', ')}` : ', đủ cả'}` : '') };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { loi, tom, xem } = soat(), chi = process.argv.slice(2);
  console.log(tom);
  const ds = xem.filter(([c]) => chi.includes(c));
  if (ds.length) { console.log(`\n${ds.length} CHỖ MÁY KHÔNG SOÁT ĐƯỢC, phải tự làm lại bằng tay:`); ds.forEach(([, t]) => console.log(' . ' + t)); console.log(''); }
  if (loi.length) { console.log(`\nCÓ ${loi.length} CHỖ CẦN SỬA:`); loi.slice(0, 60).forEach((l) => console.log(' - ' + l)); process.exitCode = 1; } else console.log('Không có lỗi.');
}
