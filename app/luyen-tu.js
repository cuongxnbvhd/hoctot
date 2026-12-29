// LUYỆN TỪ MỚI môn Tiếng Anh. Máy tự ra câu từ các thẻ từ ("tu") trong bài giảng của ý "Từ và âm".
// Một từ leo năm nấc: 1 nghe ra, 2 nhận mặt, 3 xếp chữ cái, 4 tự viết, 5 dùng trong câu. Trong lịch ôn mỗi từ là một mục, mã "tu:<chặng>/<từ>".
import { cacBan, loiMau, tron } from './tao-cau.js';
import { lanGap } from './lich-on.js';

const MUC = [1, 1, 2, 2, 3];      // nấc nào thì dễ, vừa, nâng cao
export const tuCuaY = (y) => (y.giang || []).flatMap((n) => n.tu || []);
const cacTu = (nd) => nd.y.flatMap(tuCuaY), xepDuoc = (w) => /^[a-z]{3,9}$/.test(w.c), ma = (nd, w) => `tu:${nd.id}/${w.c}`;
const timTu = (nd, c) => { const y = nd.y.find((k) => tuCuaY(k).some((w) => w.c === c)); return y && { y, w: tuCuaY(y).find((w) => w.c === c) }; };

// Một câu luyện từ w ở nấc cho trước; lan: đã gặp mấy lần, để lần sau đổi kiểu hỏi. ds: các từ cùng chặng, lấy làm đáp án nhiễu
export function cauTu(w, ds, nac, lan = 0) {
  const khac = tron(ds.filter((x) => x.c !== w.c && x.n !== w.n)), soChu = w.c.split(' ').map((t) => t.length).join(' và ');
  const chung = { id: w.c, muc: MUC[nac - 1], giai: [`**${w.c}** ${w.am} là **${w.n}**.`, w.vd] }, mo = `Từ này bắt đầu bằng chữ “${w.c[0]}”, có ${soChu} chữ cái.`;
  if (nac === 1) {
    const hinh = khac.filter((x, i) => x.tranh && x.tranh !== w.tranh && khac.findIndex((z) => z.tranh === x.tranh) === i), co = w.tranh && hinh.length >= 3;
    return { ...chung, dang: 'chon', nghe: w.c, de: co ? 'Nghe rồi chạm vào đúng hình' : 'Nghe rồi chọn nghĩa đúng', dung: co ? w.tranh : w.n,
      nhieu: (co ? hinh : khac).slice(0, 3).map((x) => ({ c: co ? x.tranh : x.n, vi: `Cái này là **${x.c}**, ${x.n}. Em nghe lại xem.` })), goi_y: [`Từ em vừa nghe viết là **${w.c}**.`] };
  }
  if (nac === 2) return { ...chung, dang: 'chon', de: `Từ nào nghĩa là **${w.n}**? ${w.tranh || ''}`.trim(), dung: w.c, nhieu: khac.slice(0, 3).map((x) => ({ c: x.c, vi: `**${x.c}** là ${x.n}.` })), goi_y: [mo] };
  if (nac === 3 && xepDuoc(w)) return { ...chung, dang: 'xep-chu', de: 'Xếp các chữ cái thành từ', tu: w.c, tranh: w.tranh, nghia: w.n, goi_y: [`Hai chữ đầu là “${w.c.slice(0, 2)}”.`] };
  if (nac === 5) {
    const dap = /\*\*(.+?)\*\*/.exec(w.vd)[1], cau = w.vd.replace(/\*\*.+?\*\*/, '___');
    return { ...chung, dang: 'go-chu', cau_go: cau, dap: [dap], goi_y: [mo], ...(lan % 2 ? { nghe: loiMau(w.vd), de: 'Nghe cả câu rồi điền từ còn thiếu' } : { goc: w.n, de: 'Điền từ còn thiếu vào câu' }) };
  }
  return (xepDuoc(w) ? lan % 4 < 2 : lan % 2 === 0) ? { ...chung, dang: 'go-chu', de: 'Nghe rồi viết lại từ em nghe được', nghe: w.c, dap: [w.c], goi_y: [`Nghĩa của từ ấy là **${w.n}**.`, mo] }
    : { ...chung, dang: 'go-chu', de: `Viết từ tiếng Anh nghĩa là **${w.n}** ${w.tranh || ''}`.trim(), tranh: w.tranh, dap: [w.c], goi_y: [mo] };
}

// Nấc hợp với từng độ khó; gặp lại thì luân phiên hai nấc
const nacCua = (w, muc, lan) => (muc === 1 ? 1 + lan % 2 : muc === 2 ? (xepDuoc(w) && lan % 2 === 0 ? 3 : 4) : 5);
const muc1 = (nd, y, w, muc) => { const m = ma(nd, w), lan = lanGap(m); return { ma: m, cau: cauTu(w, cacTu(nd), nacCua(w, muc, lan), lan), y, chang: nd }; };
// Mọi câu máy ra được cho một ý: từ nào cũng có một câu dễ, một câu vừa, một câu nâng cao
export const cauLuyen = (nd, y) => tuCuaY(y).flatMap((w) => [1, 2, 3].map((muc) => muc1(nd, y, w, muc)));

// Một lượt của ý "Từ và âm": sáu câu máy ra cùng bốn câu soạn tay. Từ nào cũng gặp một lần, lượt sau đổi sang nấc khác
export function luotTu(nd, y, tay, lan) {
  const ds = tuCuaY(y), con = ds.map((_, i) => ds[(i + lan * 3) % ds.length]), lay = () => con.shift();
  // Kiểu chạm hình và kiểu xếp chữ chỉ hợp với ít từ, nên đi vòng riêng: lượt sau không trúng lại từ lượt trước. Hai kiểu trùng nhau thì lấy hình của hai lượt trước
  const vong = (dk, l) => { const e = ds.filter(dk); return e[(l + 2 * e.length) % e.length]; }, bo = (w = con[0]) => con.splice(con.indexOf(w), 1)[0];
  const xep = bo(vong(xepDuoc, lan)), hinh = bo([lan, lan - 2, lan - 3].map((l) => vong((w) => w.tranh, l)).find((w) => w && w !== xep));
  // Từ đã có mặt trong câu soạn tay của lượt này thì khỏi ra thêm câu, chỉ ghi kèm vào lịch ôn
  const trong = (m) => { const b = cacBan(m.cau); return JSON.stringify({ ...b[lanGap(m.ma) % b.length], giai: 0, goi_y: 0 }).toLowerCase(); };
  const san = [...con].reverse().find((w) => tay.some((m) => trong(m).includes(w.c))), cho = san && tay.find((m) => trong(m).includes(san.c));
  if (san) con.splice(con.indexOf(san), 1);
  const viet = lay(), cau = lay(), mat = lay(), bon = con.slice(0, 4), luyen = (w, nac) => ({ ma: ma(nd, w), cau: cauTu(w, ds, nac, lan), y, chang: nd });
  return [luyen(hinh, 1), luyen(mat, 2),
    { ma: `tu:${nd.id}/ghép`, y, chang: nd, tu: bon.map((w) => ma(nd, w)), cau: { id: 'ghép', dang: 'ghep', muc: 1, de: 'Ghép từ với nghĩa', cap: bon.map((w) => [w.c, w.n]), goi_y: ['Từ nào em chắc nhất thì ghép trước.'], giai: bon.map((w) => `**${w.c}** ${w.am}: ${w.n}`) } },
    luyen(xep, 3), luyen(viet, 4), luyen(cau, 5), ...tay.map((m) => (m === cho ? { ...m, kem: [ma(nd, san)] } : m))];
}
// Làm sai thì cuối lượt gặp lại đúng từ ấy, đáp án nhiễu đổi khác
export const hoiLai = (m) => (m.ma.startsWith('tu:') && !m.tu ? { ...m, cau: cauTu(timTu(m.chang, m.cau.id).w, cacTu(m.chang), m.cau.muc === 3 ? 5 : m.cau.dang === 'xep-chu' ? 3 : m.cau.muc === 2 ? 4 : m.cau.nghe ? 1 : 2, lanGap(m.ma)) } : m);
// Câu ôn: từ càng thuộc thì hỏi nấc càng cao
export const cauOn = (nd, c, bac) => { const t = timTu(nd, c); return t && { ma: `tu:${nd.id}/${c}`, cau: cauTu(t.w, cacTu(nd), bac + 1, lanGap(`tu:${nd.id}/${c}`)), y: t.y, chang: nd }; };
