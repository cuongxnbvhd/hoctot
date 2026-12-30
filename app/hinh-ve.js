// HÌNH MINH HOẠ vẽ từ dữ liệu, không cần file ảnh.
//   {loai:"thanh", ds:[{tu:3, mau:4, nhan:"$3/4$"}]}
//   {loai:"truc", tu:-2, den:2, chia:4, diem:[{x:"-3/4", nhan:"$-3/4$"}]}
//       mien:"x > -2" tô miền nghiệm, buoc:10 mỗi vạch số cách nhau 10, xem truc-so.js
//   {loai:"bang", hang:[["$x$","1","2"],["$y$","3","?"]]}
//   {loai:"toado", x:[-3,3], y:[-2,4], diem:[{x:"1", y:"2", nhan:"$A$", giong:true}], duong:[{ham:"2x - 1", nhan:"$y = 2x - 1$", tai:2}]}
//   {loai:"phang", diem:{...}, doan:"ABCA"}    hình phẳng: điểm, đoạn, góc, xem hinh-phang.js
//   {loai:"cot", ten:["Tổ 1","Tổ 2"], so:["12","9"], den:15, buoc:3}    biểu đồ cột; còn doan, quat, tranh, vat, xem bieu-do.js
//   {loai:"vo", dong:["Em nghĩ...","Lí do là..."], nhan:["Ý","Lí"], sang:[1]}    trang vở;  {loai:"cau", manh:[["Em ở nhà","ý kiến"],["vì"]]}    câu tách phần
//       dung:[{x:"2", nhan:"$~x = 2$"}]: đường thẳng dựng đứng
//       buoc:[1,10]: mỗi ô là mấy đơn vị trên hai trục; ben: nhãn nằm phía nào (tren, duoi, trai, phai)
import { h, chu } from './dom.js';
import { tinh } from './cong-thuc.js';
import { vePhang } from './hinh-phang.js';
import { BIEU_DO } from './bieu-do.js';
import { mienTruc } from './truc-so.js';
import { HINH_TAN_SO } from './hinh-tan-so.js';
import { laParabol, netParabol } from './hinh-parabol.js';
import { veKhoi } from './hinh-khoi-tron.js';

const so = (s, bien) => { const g = tinh(String(s), bien); return Number(g.t) / Number(g.m); };
const am = (x) => String(x).replace('-', '−').replace('.', ',');

const LOAI = {
  thanh: (d) => h('div.hv-thanh', {}, d.ds.map((b) => h('div.hv-dong', {},
    h('div.hv-o', {}, Array.from({ length: +b.mau }, (_, i) => h('span' + (i < +b.tu ? '.to' : '')))),
    b.nhan ? chu('div.hv-nhan', b.nhan) : null))),
  truc(d) {
    const vt = (x) => ((x - d.tu) / (d.den - d.tu)) * 100;
    const vach = Array.from({ length: Math.round((d.den - d.tu) * d.chia / (d.buoc || 1)) + 1 }, (_, i) => d.tu + i * (d.buoc || 1) / d.chia);
    return h('div.hv-truc', {}, h('div.hv-ke'), vach.map((x) => {
      const nguyen = Math.abs(x - Math.round(x)) < 1e-9;
      return h('span.hv-vach' + (nguyen ? '.nguyen' : ''), { style: `left:${vt(x)}%` }, nguyen ? h('b', {}, am(Math.round(x))) : null);
    }), d.diem.map((p) => h('span.hv-diem', { style: `left:${vt(so(p.x))}%` }, chu('span', p.nhan))), d.mien ? mienTruc(d) : null);
  },
  bang: (d) => h('table.hv-bang' + (/\[-?\d/.test(d.hang[0].join()) ? '.co-nhom' : ''), {}, d.hang.map((g) => h('tr', {}, g.map((o, i) => chu(i ? 'td' : 'th', /[$\p{L}✓✗]/u.test(o) ? o : `$${o}$`))))),
  phang(d) { const { rong, cao, svg } = vePhang(d); return h('div.hv-phang', { style: `--rong:${rong};--cao:${cao}`, html: svg }); },
  toado(d) {
    const [[x0, x1], [y0, y1]] = [d.x, d.y], [bx, by] = d.buoc || [1, 1], le = 28;      // mỗi ô 40 đơn vị vẽ
    const trai = Math.max(le, 14 + 10 * am(y1).length + x0 / bx * 40);         // đủ chỗ cho số dài trên trục đứng
    const X = (x) => (x - x0) / bx * 40 + trai, Y = (y) => (y1 - y) / by * 40 + le, rong = X(x1) + le, cao = Y(y0) + le;
    const tri = (k, x) => so(k.ham, { x: tinh(String(x).replace('.', ',')) });      // tung độ của đường k tại x
    const net = (lop, a, b, c, e) => `<path class="${lop}" d="M${a} ${b}L${c} ${e}"/>`, chuSo = (x, y, t, lop = '') => `<text class="${lop}" x="${x}" y="${y}">${t}</text>`;
    const vach = (a, b, buoc) => Array.from({ length: Math.round((b - a) / buoc) + 1 }, (_, i) => +(a + i * buoc).toFixed(6));
    let ve = vach(x0, x1, bx).map((x) => net('o', X(x), Y(y1), X(x), Y(y0)) + (x ? chuSo(X(x), Y(0) + 23, am(x)) : '')).join('')
      + vach(y0, y1, by).map((y) => net('o', X(x0), Y(y), X(x1), Y(y)) + (y ? chuSo(X(0) - 7, Y(y) + 6, am(y), 'doc') : '')).join('')
      + net('truc', 4, Y(0), rong - 4, Y(0)) + net('truc', X(0), cao - 4, X(0), 4)
      + `<path class="mui" d="M${rong} ${Y(0)}l-14 -7v14zM${X(0)} 0l-7 14h14z"/>` + chuSo(rong - 8, Y(0) - 11, 'x', 'ten') + chuSo(X(0) + 14, 15, 'y', 'ten') + chuSo(X(0) - 11, Y(0) + 21, 'O', 'ten');
    // Đường thẳng: tính ở hai đầu rồi cắt cho vừa khung
    (d.duong || []).forEach((k, i) => {
      if (laParabol(k.ham)) { ve += `<path class="duong d${i}" d="${netParabol((x) => tri(k, x), X, Y, [x0 - bx / 2, x1 + bx / 2], [y0 - by / 2, y1 + by / 2])}"/>`; return; }
      const b = tri(k, 0), a = tri(k, 1) - b;
      let [t, s] = [k.tu ?? x0 - bx / 2, x1 + bx / 2];
      if (a) { const [u, v] = [(y0 - by / 2 - b) / a, (y1 + by / 2 - b) / a].sort((p, q) => p - q); t = Math.max(t, u); s = Math.min(s, v); }
      ve += net('duong d' + i + (k.dut ? ' dut' : ''), X(t), Y(a * t + b), X(s), Y(a * s + b));
    });
    const dung = (d.dung || []).map((k) => ({ ...k, x: so(k.x) }));
    dung.forEach((k, i) => { ve += net('duong d' + ((d.duong || []).length + i), X(k.x), Y(y0) + 14, X(k.x), Y(y1) - 14); });
    const diem = (d.diem || []).map((p) => ({ ...p, x: so(p.x), y: so(p.y) }));
    diem.forEach((p) => { if (p.giong) ve += net('giong', X(p.x), Y(0), X(p.x), Y(p.y)) + net('giong', X(0), Y(p.y), X(p.x), Y(p.y)); });
    diem.forEach((p) => { ve += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="7"/>`; });
    const nhan = (x, y, t, ben, lop = '') => t && chu(`span.hv-ten.${ben}${lop}`, t, { style: `left:${X(x) / rong * 100}%;top:${Y(y) / cao * 100}%` });
    return h('div.hv-toado', { style: `--rong:${rong / 40};--cao:${cao / 40};${d.cao ? `--cao-nhat:${d.cao}px;` : ''}aspect-ratio:${rong}/${cao}` }, h('div', { html: `<svg viewBox="0 0 ${rong} ${cao}">${ve}</svg>` }),
      diem.map((p) => nhan(p.x, p.y, p.nhan, p.ben || 'phai')), (d.duong || []).map((k, i) => nhan(k.tai ?? x1, tri(k, k.tai ?? x1), k.nhan, k.ben || (tri(k, 1) > tri(k, 0) ? 'duoi' : 'phai'), '.d' + i)      /* đường đi lên thì nhãn nằm dưới, khỏi đè lên đường */),
      dung.map((k, i) => nhan(k.x, k.tai ?? y1, k.nhan, k.ben || 'phai', '.d' + ((d.duong || []).length + i))));
  },
};
// Môn Văn. cau: một câu tách ra từng phần, phần nào có tên thì ghi tên ở dưới, phần không tên là chữ nối
LOAI.cau = (d) => h('div.hv-cau', {}, d.manh.map(([c, ten]) => h('span' + (ten ? '' : '.noi'), {}, chu('b', c), ten ? h('i', {}, ten) : null)));
// vo: một trang vở, mỗi câu một dòng; nhan: tên câu ghi ở lề; sang: số thứ tự các câu được tô bút màu
LOAI.vo = (d) => h('div.hv-vo' + (d.nhan ? '.co-nhan' : '') + ((d.nhan || []).some((n) => n.length > 5) ? '.nhan-dai' : ''), {}, d.ten ? h('p.ten-vo', {}, d.ten) : null, d.dong.map((c, i) => h('p' + ((d.sang || []).includes(i) ? '.sang' : ''), {}, d.nhan ? h('b', {}, d.nhan[i]) : null, chu('span', c))));
// Biểu đồ và đồ vật
for (const [ten, ve] of Object.entries(BIEU_DO)) LOAI[ten] = (d) => { const { rong, cao, svg } = ve(d); return h('div.hv-bd', { style: `--rong:${rong};--cao:${cao}`, html: svg }); };
// Thống kê, xác suất lớp 9
for (const [ten, ve] of Object.entries(HINH_TAN_SO)) LOAI[ten] = (d) => { const { rong, cao, svg } = ve(d); return h('div.hv-bd.hv-' + ten, { style: `--rong:${rong};--cao:${cao}`, html: svg }); };
LOAI.solieu = (d) => h('table.hv-bang.hv-solieu', {}, Array.from({ length: Math.ceil(d.so.length / (d.hang || 10)) }, (_, i) => h('tr', {}, d.so.slice(i * (d.hang || 10), (i + 1) * (d.hang || 10)).map((t) => h('td', {}, t)))));
LOAI.khoi = (d) => { const { rong, cao, svg } = veKhoi(d); return h('div.hv-phang.hv-khoi', { style: `--rong:${rong};--cao:${cao}`, html: svg }); };      // hình trụ, hình nón, hình cầu
export const veHinh = (d) => LOAI[d.loai](d);
