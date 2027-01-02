// SOÁT RIÊNG MÔN TIẾNG ANH, kiem-tra.js gọi: thẻ từ, từ lạ, cách đọc của câu mẫu, tiếng đã tạo đủ chưa, và các dạng bài chỉ môn này có.
import { LA_HINH, cauSua, haiNghia, moRa, moiDap, tachKhuc, trungChu } from '../app/cau-chu.js';
import { cauTu, tuCuaY } from '../app/luyen-tu.js';
import { THU_LOA, cacBan, loiMau, mauCua, noiDung, taoCau } from '../app/tao-cau.js';
import { SO, cacVai, phienAm, tachTu, traTu } from './phien-am.mjs';

const CO_DAU = /[À-ỹ]/, AM = /^\/[ˈˌa-zɡæɑɒɔəɜɪʊʌθðʃʒŋː ]+\/$/;
// Chữ viết không theo vần tiếng Việt mà cũng không kẹp ngoặc vuông thì cô sẽ đọc sai
const VAN_VIET = /^(ch|gh|gi|kh|ng|ngh|nh|ph|qu|th|tr|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(ch|ng|nh|[cmnpt])?$/i;

// Các dạng bài chỉ môn Tiếng Anh có. sai(t): báo lỗi
export function dangAnh(c, sai) {
  if (c.dang === 'go-chu') {
    if (c.cau_go !== undefined && c.cau_go.split('___').length !== 2) sai('"cau_go" phải có đúng một chỗ trống ___');
    if (!c.cau_go && !c.nghe && !/nghĩa là/.test(c.de)) sai('không có "cau_go" thì phải có "nghe"');
    if (!Array.isArray(c.dap) || !c.dap.length) return sai('thiếu "dap", viết thành danh sách');
    // dap ghi gọn được nhiều cách viết, xem moRa trong app/cau-chu.js: mở ra hết rồi mới soát từng cách
    if (c.dap.some((d) => /[[\]{}]/.test(moRa(d).join('')) || /\{[^{}/]*\}/.test(d) || /[{/]\s*[/}]/.test(d))) return sai('ngoặc [có cũng được], {chọn/một} mở đóng không khớp, hoặc {} chỉ có một cách, có cách để trống');
    const cac = moiDap(c); cac.filter(haiNghia).forEach((d) => sai(`đáp án "${d}" viết tắt mà hiểu được hai kiểu, ghi đủ is hay has, would hay had`));
    if (cac.some((d) => /\d\.\d(?!\d)/.test(d))) sai('bàn phím của app không có dấu chấm, đổi sang số không có phần thập phân');
    if (c.cau_goc) {
      if (!c.cau_go || !/[.?!]$/.test(c.cau_go) || !/^[A-Z]/.test(c.cau_go)) sai('viết lại câu thì "cau_go" phải có chữ đầu cho sẵn, viết hoa, và dấu cuối câu: "I wish ___."');
      cac.forEach((d) => { if (!/^[A-Za-z0-9' ,.:-]{1,120}$/.test(d) || d.split(' ').length < 2) sai(`đáp án "${d}" không gõ được, hoặc mới có một từ`); else if (c.cau_go && trungChu(c.cau_go.replace('___', d), c.cau_goc)) sai(`đáp án "${d}" chép y câu gốc`); });
      if (cac.length > 60) sai(`mở ra tới ${cac.length} cách viết, chắc có chỗ ghi lỏng quá`);
    } else {
      cac.forEach((d) => { if (!(c.so ? /^[A-Za-z0-9': -]{1,26}$/ : /^[A-Za-z' -]{1,26}$/).test(d) || d.split(' ').length > 3) sai(`đáp án "${d}" không gõ được bằng bàn phím của app, nhiều nhất ba từ, có số thì phải ghi "so": true`); });
      if (c.dap.some((d, i) => c.dap.slice(0, i).some((e) => moRa(d).some((x) => moRa(e).some((z) => trungChu(x, z)))))) sai('có hai đáp án máy coi là một (viết tắt và viết đủ thì chỉ ghi một)');
    }
    Object.keys(c.vi || {}).forEach((k) => { if (moRa(k).some((x) => cac.some((d) => trungChu(d, x)))) sai(`"vi" nhắc lỗi "${k}" mà chữ ấy lại đúng`); });
  } else if (c.dang === 'dien-khung') {
    const o = (c.doan || '').split('___').length - 1, k = c.khung || [], d = c.dap || [];
    if (k.length !== 5 || new Set(k).size < 5) sai('"khung" phải có 5 từ khác nhau');
    if (o !== 3 || d.length !== 3 || new Set(d).size < 3) sai('đoạn văn phải có 3 chỗ trống ___ và 3 "dap" khác nhau');
    d.forEach((x) => { if (!k.includes(x)) sai(`"${x}" không có trong khung`); });
  } else {
    const k = tachKhuc(c.trong_cau).filter((x) => x.bam);
    if (k.length < 3 || k.length > 5) sai('"trong_cau" phải có 3 đến 5 chỗ trong ngoặc vuông');
    if (!k[c.sai] || c.sua === undefined || k[c.sai].c === c.sua) sai('"sai" là số thứ tự chỗ sai đếm từ 0, "sua" là chữ đúng, khác chữ đang có');
    if (c.vi && (c.vi.length !== k.length || c.vi.some((v, i) => !v !== (i === c.sai)))) sai('"vi" phải có một lời cho mỗi chỗ, riêng chỗ sai để null');
  }
}

const chuTron = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9']+/g, ' ')} `, coTrong = (d, loi) => chuTron(loi).includes(chuTron(d));
// Bài nghe nhiều câu cùng màn (app/man-hinh/bai-nghe.js): mấy câu cùng "nhom" đứng liền nhau, bản thứ mấy cũng chung một lời nghe
export function soatNhom(y, o, { loi, nhac }, id) {
  const bao = (t) => loi.add(`${o}: ${t}`), cac = Object.keys(y.nhom || {}); let truoc = -1;
  y.cau.forEach((q) => { if (q.nhom && !cac.includes(q.nhom)) bao(`câu ${q.id} thuộc nhóm "${q.nhom}" mà "nhom" của ý không khai`); });
  if (y.bai_nghe !== undefined && !(Number.isInteger(y.bai_nghe) && y.bai_nghe > 0 && y.bai_nghe <= cac.length)) bao('"bai_nghe" là mỗi lượt nghe mấy bài, không quá số bài có trong ý');
  for (const g of cac) {
    const t = y.nhom[g], ds = y.cau.filter((q) => q.nhom === g), vt = y.cau.findIndex((q) => q.nhom === g), ban = ds.map(cacBan), p = `bài nghe ${g}`;
    if (!t || !t.de || Object.keys(t).some((k) => !['de', 'viec'].includes(k))) bao(`${p}: "nhom" ghi {"de": "Listen and...", "viec": "lời dặn, bỏ được"}`);
    if (ds.length < 3 || ds.length > 5) { bao(`${p}: có ${ds.length} câu, phải từ 3 đến 5`); continue; }
    if (y.cau.slice(vt, vt + ds.length).some((q) => q.nhom !== g)) bao(`${p}: các câu phải đứng liền nhau`);
    if (vt < truoc) bao(`${p}: thứ tự trong "nhom" phải như thứ tự câu`); truoc = vt;
    if (new Set(ban.map((b) => b.length)).size > 1) { bao(`${p}: câu nào cũng phải cùng số câu thay`); continue; }
    if (new Set(ds.map((q) => (q.dang === 'chon' ? q.nhieu.length : q.dang))).size > 1 || ds.some((q) => q.dang !== 'chon' && q.dang !== 'go-chu')) { bao(`${p}: cả bài một kiểu câu, chọn đáp án hoặc gõ chữ`); continue; }
    if (ds[0].dang === 'chon' && ds[0].nhieu.length > 1 && new Set(ds.map((q) => taoCau(q, 0, `${id}/${q.id}`).cho % (q.nhieu.length + 1))).size < 2) bao(`${p}: đáp án đúng của cả bài rơi vào cùng một ô, đặt lại mã câu`);
    ban[0].forEach((_, v) => {
      const cau = ban.map((b) => b[v]), loiNghe = cau[0].nghe || '', so = (loiNghe.replace(/^[AB]: /gm, '').match(/[A-Za-z']+/g) || []).length, q = `${p}${v ? ` bản ${v + 1}` : ''}`;
      if (!loiNghe || cau.some((c) => c.nghe !== loiNghe)) return bao(`${q}: bốn câu phải cùng một "nghe"`);
      if (so < 45 || so > 170) nhac.push([[id], `${o} ${q}: lời nghe ${so} từ, nên từ 45 đến 170`]);
      if (new Set(cau.map((c) => `${c.de} ${c.cau_go || ''}`)).size < cau.length) bao(`${q}: có hai câu hỏi giống nhau`);
      if (cau[0].dang === 'chon' && cau[0].nhieu.length === 1) { if (cau.some((c) => [c.dung, ...c.nhieu.map(noiDung)].sort().join() !== 'False,True')) bao(`${q}: câu đúng sai thì hai đáp án là True và False`); else if (new Set(cau.map((c) => c.dung)).size < 2) bao(`${q}: bốn câu không được cùng đúng hay cùng sai`); }
      cau.forEach((c) => { if (c.dang === 'go-chu' && !c.cau_go) bao(`${q}: câu điền phải có "cau_go"`); if (c.doc) bao(`${q}: câu của bài nghe không có "doc"`); if (c.dang === 'go-chu' && !moiDap(c).some((d) => coTrong(d, loiNghe))) nhac.push([[id], `${o} ${q}: đáp án "${c.dap[0]}" không có trong lời nghe`]); });
    });
  }
}

// Lời cô: chữ tiếng Anh phải nằm trong ngoặc vuông, ngoặc mở đóng đủ. Trả về lời đã bỏ phần tiếng Anh
export function boAnh(s, sai) {
  if (!/^[^[\]]*(\[[^[\]]+\][^[\]]*)*$/.test(s)) sai(`ngoặc vuông mở đóng không khớp: ${s}`);
  const con = s.replace(/\[[^\]]*\]/g, ' ');
  const la = (con.match(/[A-Za-zÀ-ỹĐđ]+/g) || []).filter((t) => !CO_DAU.test(t) && !/[đĐ]/.test(t) && !VAN_VIET.test(t) && !SO.ten[t]);
  if (la.length) sai(`chữ tiếng Anh trong lời cô phải kẹp ngoặc vuông: ${la.join(', ')}`);
  return con;
}

// Những từ đã có nghĩa ngay cạnh: "sand (cát)", "**drop** (vứt)", "(market: chợ)"; trong lời cô thì "vứt rác là [drop litter]", "[drop] là vứt xuống"
const coNghia = (x) => { const s = typeof x === 'string' ? x : JSON.stringify(x); return [...s.matchAll(/((?:[A-Za-z']+ ){0,2}[A-Za-z']+)\**\]? \(/g), ...s.matchAll(/\(([A-Za-z' ]+): /g), ...s.matchAll(/là \[([^\]]+)\]/g), ...s.matchAll(/\[([^\]]+)\],? (?:\S+ )?là /g)].flatMap((m) => tachTu(m[1])).map((t) => (traTu(t) || { goc: t.toLowerCase() }).goc); };

// cacBai: các chặng của một mạch theo đúng thứ tự, rồi tới bài thi. mau: sổ tiếng của câu mẫu. truoc: mã chặng của các mạch trước, chữ ngữ pháp dạy ở đó thì dùng được
// them: { the: các chặng cũ mà từ trên thẻ khỏi ghi nghĩa, tu: từ chặng này trở đi được dùng thêm chữ của themBai, thẻ của themThe }
export function soatAnh(cacBai, mau, { loi, xem, nhac }, truoc = [], { the: theCu = [], tu: moTu, themBai = [], themThe = [] } = {}) {
  const duoc = new Set([...Object.keys(SO.nen), ...Object.keys(SO.ten), ...truoc.flatMap((id) => Object.keys(SO.bai[id] || {}))]), daCo = new Map(), thieu = {};
  const gopThe = (ds) => ds.forEach((c) => c.y.flatMap(tuCuaY).forEach((t) => { duoc.add(t.c); tachTu(t.c).forEach((x) => duoc.add((traTu(x) || { goc: x }).goc)); }));
  gopThe(theCu);
  for (const f of cacBai) {
    if (f.id === moTu) { themBai.forEach((id) => Object.keys(SO.bai[id] || {}).forEach((t) => duoc.add(t))); gopThe(themThe); }
    const the = f.y.flatMap(tuCuaY);
    Object.keys(SO.bai[f.id] || {}).forEach((t) => duoc.add(t));
    if (f.de === undefined && (the.length || /^Từ và âm/.test(f.y[0].ten))) {      // núi Đọc, nghe, viết không có từ mới
      if (the.length !== 10) loi.add(`${f.id}: có ${the.length} thẻ từ, phải đúng 10`);
      if (tuCuaY(f.y[0]).length !== the.length) loi.add(`${f.id}: thẻ từ phải nằm hết ở ý đầu tiên`);
      if (the.filter((t) => t.tranh).length < 4) loi.add(`${f.id}: phải có ít nhất 4 từ có "tranh" để ra câu nghe chọn hình`);
    }
    the.forEach((t) => {
      const o = `${f.id} thẻ từ "${t.c}"`;
      Object.keys(t).forEach((k) => { if (!['c', 'am', 'n', 'tranh', 'vd'].includes(k)) loi.add(`${o}: không có trường "${k}"`); });
      if (!/^[a-z]+([ -][a-z]+){0,2}$/.test(t.c || '')) loi.add(`${o}: từ phải viết thường, không có chữ số, nhiều nhất ba tiếng`);
      if (!AM.test(t.am || '')) loi.add(`${o}: phiên âm "${t.am}" viết sai, mẫu /ˈruːlə/`);
      if (!t.n) loi.add(`${o}: thiếu nghĩa "n"`);
      if (t.tranh && !LA_HINH.test(t.tranh)) loi.add(`${o}: "tranh" phải là một hình`);
      const m = (t.vd || '').match(/\*\*(.+?)\*\*/g) || [], dang = m[0] && m[0].slice(2, -2).toLowerCase();
      if (m.length !== 1) loi.add(`${o}: "vd" phải có đúng một chỗ in đậm là từ ấy`); else if (dang !== t.c.toLowerCase()) loi.add(`${o}: chỗ in đậm "${dang}" phải viết y như trên thẻ, vì máy lấy nó làm đáp án cho em gõ`);
      if (daCo.has(t.c)) loi.add(`${o}: đã dạy ở ${daCo.get(t.c)}`); daCo.set(t.c, f.id); duoc.add(t.c); tachTu(t.c).forEach((x) => duoc.add(x));
    });
    ['n', 'tranh'].forEach((k) => { const g = the.map((t) => t[k]).filter(Boolean); if (new Set(g).size < g.length) loi.add(`${f.id}: hai thẻ từ trùng ${k === 'n' ? 'nghĩa' : 'hình'}`); });
    if (the.length === 10) for (const t of the) for (const nac of [1, 2, 3, 4, 5]) { const c = cauTu(t, the, nac, nac % 2); if (c.dang === 'chon' && new Set([c.dung, ...c.nhieu.map(noiDung)]).size < 4) loi.add(`${f.id}: máy không ra đủ bốn đáp án cho từ "${t.c}"`); }

    // Từ lạ. chac: chữ chắc chắn đúng tiếng Anh, nên không có trong sổ là lỗi; còn đáp án nhiễu thì có thể cố tình viết sai
    let daGiai = new Set();      // từ đã có nghĩa: ở phần giảng thì tính cả ý, ở câu hỏi thì tính riêng từng bản
    const tuLa = (s, o, chac = true, canNghia = true) => {
      if (typeof s === 'string') s = s.replace(/ \([^)]*\)/g, '');      // nghĩa ghi trong ngoặc
      if (typeof s !== 'string' || s === 'Ai' || CO_DAU.test(s.replace(/\bHà\b/g, ''))) return;
      tachTu(loiMau(s).replace(/^([AB]): /gm, '').replace(/~~.+?~~/g, '')).forEach((t) => {
        const k = traTu(t), g = k && k.goc;
        if (!k && daGiai.has(t.toLowerCase())) return;      // chữ khó đã giải nghĩa dưới bài đọc, không cần biết cách đọc
        if (!k) { if (chac) loi.add(`${o}: "${t}" chưa có trong cong-cu/tu-anh.json`); return; }
        if (canNghia && !duoc.has(g) && !daGiai.has(g)) nhac.push([[f.id], `${o}: từ lạ "${t}" chưa có nghĩa ngay cạnh: ${s.slice(0, 60)}`]);
      });
    };
    const soatMau = (x, o) => {
      if ([].concat(x.nghe || []).some((s) => /~~|\[/.test(s))) loi.add(`${o}: câu "nghe" không được có chữ gạch bỏ hay ngoặc vuông`);
      mauCua(x).forEach((s) => { if (LA_HINH.test(s)) return loi.add(`${o}: đáp án là hình thì không có loa`); try { cacVai(s).forEach(({ c }) => phienAm(c)); } catch (e) { loi.add(`${o}: ${e.message}${/số phải/.test(e.message) ? '' : ', thêm vào cong-cu/tu-anh.json'}`); } if (!mau[s]) thieu[f.id] = (thieu[f.id] || 0) + 1; });
    };
    if (!mau[THU_LOA] && f.y.some((y) => y.nhom)) thieu[f.id] = (thieu[f.id] || 0) + 1;      // câu thử loa trước bài nghe
    for (const y of f.y) {
      if (y.nhom || y.cau.some((q) => q.nhom)) soatNhom(y, `${f.id}/${y.id}`, { loi, nhac }, f.id);
      // Bài đọc, bài mẫu viết: chỉ để nhìn nên không cần phiên âm, nhưng từ lạ phải có nghĩa ở "chu", trừ từ mà câu hỏi bắt đoán nghĩa
      const goc = (t) => (traTu(t) || { goc: t.toLowerCase() }).goc, khoDuoiBai = new Set(((y.bai || {}).chu || []).flatMap(([c]) => tachTu(c)).flatMap((t) => [goc(t), t.toLowerCase()]));
      const doan = new Set((y.bai ? y.cau.flatMap(cacBan) : []).flatMap((c) => [...c.de.matchAll(/\*\*(.+?)\*\*/g)].flatMap((m) => tachTu(m[1]).map(goc))));
      const laTrong = (s, o, da) => { const la = [...new Set(tachTu(s.replace(/ \([^)]*\)/g, '')).filter((t) => !CO_DAU.test(t) || t === 'Hà'))].filter((t) => ![goc(t), t.toLowerCase()].some((g) => duoc.has(g) || da.has(g))); if (la.length) nhac.push([[f.id], `${o}: từ lạ chưa có nghĩa: ${la.join(', ')}`]); };
      if (y.bai) laTrong([y.bai.ten, ...y.bai.doan].join(' '), `${f.id}/${y.id} bài đọc`, new Set([...khoDuoiBai, ...doan]));
      if (y.viet) [((y.viet.mau_doc || {}).doan || []).map((x) => [].concat(x).pop()), ...y.viet.de.flatMap((d) => d.phe.map((p) => p.mau.flat()))].forEach((m, i) => laTrong(m.join(' '), `${f.id}/${y.id} bài mẫu ${i || 'cho em đọc'}`, new Set(coNghia(m.join(' ')))));
      daGiai = new Set();
      (y.giang || []).forEach((n, i) => {
        const o = `${f.id}/${y.id} giảng nhịp ${i + 1}`; coNghia(n).concat(n.nghe && n.cot ? n.nghe.flatMap((s) => tachTu(loiMau(s))) : []).forEach((t) => daGiai.add(t));      // nhịp thử tai: nghĩa nằm ở hai cột
        if (n.tu && n.nghe) loi.add(`${o}: "tu" và "nghe" không đi chung một nhịp`);
        if (n.tu && (n.tu.length < 2 || n.tu.length > 3)) loi.add(`${o}: mỗi nhịp 2 hoặc 3 thẻ từ`);
        if (n.nghe && (!Array.isArray(n.nghe) || n.nghe.length > 4)) loi.add(`${o}: "nghe" là danh sách, nhiều nhất 4 câu`);
        if (n.giau && !n.nghe) loi.add(`${o}: có "giau" mà không có "nghe"`);
        if (n.noi_theo && (n.cho || n.chon || !(n.tu || n.nghe))) loi.add(`${o}: "noi_theo" chỉ đi với thẻ từ hoặc câu nghe, không đi cùng "cho", "chon"`);
        soatMau(n, o); (n.tu || []).forEach((t) => tuLa(t.vd, o)); (n.nghe || []).forEach((s) => tuLa(s, o)); (n.chon || []).forEach((s) => { tuLa(s, o, false); if (/[[\]]/.test(s)) loi.add(`${o}: nút "${s}" có ngoặc vuông, app hiện nguyên cả ngoặc; bỏ ngoặc đi`); });
        for (const s of [n.noi, n.khen, n.khen_lai].concat(n.sua || [], n.dap || [])) for (const [, t] of ('' + (s || '')).matchAll(/\[([^\]]+)\]/g)) tuLa(t, o + ' lời cô', false);
      });
      const trongY = daGiai;
      for (const q of y.cau) cacBan(q).forEach((c, i) => {
        const o = `${f.id}/${y.id}/${q.id}${i ? ` bản ${i + 1}` : ''}`;
        daGiai = new Set([...coNghia({ ...c, goi_y: 0, giai: 0 }), ...(c.loa ? trongY : []), ...(c.doc ? khoDuoiBai : [])]); soatMau(c, o); c.de.split('\n').forEach((s) => tuLa(s, o, false)); (Array.isArray(c.dap) ? c.dap.slice(1) : []).forEach((s) => tuLa(s, o, true, false));      // cách viết được nhận thêm: em không nhìn thấy nên không cần nghĩa
        (Array.isArray(c.dap) ? c.dap.slice(0, 1) : []).concat(c.nghe || [], c.goc && c.dang === 'ghep-cau' ? c.goc : [], c.manh || [], c.san || [], c.khung || [], (c.doan || '').replace(/_+/g, ' '), (c.cau_go || '').replace(/_+/g, ' '), c.cau_goc || '', c.trong_cau ? cauSua(c) : [], (c.cap || []).flat(), c.dung || []).forEach((s) => tuLa(s, o));
        (c.nhieu || []).map(noiDung).concat((c.thua || []).map((t) => t.c)).forEach((s) => tuLa(s, o, false));
      });
      if (y.giang && !y.giang.some((n) => n.noi_theo)) nhac.push([[f.id], `${f.id}/${y.id}: chưa có chỗ nào cho em nói theo ("noi_theo")`]);
    }
  }
  return thieu;
}
