// BIỂU ĐỒ (cột, đoạn thẳng, quạt tròn, tranh) và ĐỒ VẬT để bốc thăm, gieo thử (bi, thẻ, xúc xắc). Cách viết: SOAN-BAI.md mục 6.
import { tinh } from './cong-thuc.js';

const so = (s) => { const g = tinh(String(s)); return Number(g.t) / Number(g.m); };
const viet = (x) => String(+x.toFixed(4)).replace('-', '−').replace('.', ',');
const an = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const r1 = (x) => +x.toFixed(1);
const MAU = ['#FF9A3D', '#4AA3FF', '#FFD23F', '#4FC97F', '#F58CB4', '#B79BFF'];
const MAU_BI = { 'đỏ': '#FF5A5A', 'xanh': '#4AA3FF', 'vàng': '#FFD23F', 'trắng': '#FFFFFF', 'tím': '#B79BFF' };
const chu = (x, y, t, lop = '') => String(t).split('\n').map((d, i) => `<text class="${lop}" x="${r1(x)}" y="${r1(y + i * 20)}">${an(d)}</text>`).join('');
const dai = (t) => Math.max(...String(t).split('\n').map((x) => x.length)) * 10.6;      // bề ngang gần đúng của một dòng chữ
// "to": cho hình hiện cao chừng ấy, không ghi thì theo cỡ vẽ
const khung = (rong, cao, ve, to = cao) => ({ rong: Math.ceil(rong * to / cao), cao: Math.ceil(to), svg: `<svg viewBox="0 0 ${Math.ceil(rong)} ${Math.ceil(cao)}">${ve}</svg>` });
const o = (x, y, i) => `<rect class="vien" x="${r1(x)}" y="${r1(y)}" width="17" height="17" rx="4" fill="${MAU[i % 6]}"/>`;

// Trục và ô kẻ chung của biểu đồ cột, biểu đồ đoạn thẳng
function truc(d) {
  const [tu, den, buoc] = [Number(d.tu || 0), Number(d.den), Number(d.buoc)], H = Number(d.cao || 190), day = [d.so, d.so2].filter(Boolean).map((a) => a.map(so)), n = d.ten.length;
  const moc = Array.from({ length: Math.round((den - tu) / buoc) + 1 }, (_, i) => tu + i * buoc);
  const trai = Math.max(...moc.map((x) => dai(viet(x)))) + 14, tren = 12 + (d.chu || d.don_vi ? 22 : 0) + (d.ghi || d.hoi !== undefined || d.hoi2 !== undefined ? 18 : 0);
  const O = Math.max(day.length > 1 && d.loai === 'cot' ? 96 : 76, ...d.ten.map((t) => dai(t) + 12)), rong = trai + n * O + 14;
  const X = (i) => trai + (i + 0.5) * O, Y = (v) => tren + H - (v - tu) / (den - tu) * H;
  let ve = moc.map((x) => `<path class="o" d="M${trai} ${r1(Y(x))}H${rong - 4}"/>` + chu(trai - 7, Y(x) + 6, viet(x), 'doc')).join('');
  if (d.don_vi) ve += chu(2, 17, d.don_vi, 'dau');
  if (d.chu) { let x = rong - 6; [...d.chu].reverse().forEach((t, i) => { x -= dai(t); ve += chu(x, 17, t, 'dau') + o(x - 23, 3, d.chu.length - 1 - i); x -= 42; }); }
  (d.giong || []).forEach((i) => { ve += `<path class="giong" d="M${trai} ${r1(Y(day[0][i]))}H${r1(X(i))}"/>`; });
  const cuoi = () => `<path class="truc" d="M${trai} ${tren - 8}V${tren + H}H${rong - 4}"/>` + d.ten.map((t, i) => chu(X(i), tren + H + 23, t)).join('');
  const mo = (i) => (d.sang && !d.sang.includes(i) ? ' mo' : ''), ghi = (k, i) => ((k ? d.hoi2 : d.hoi) === i ? '?' : d.ghi ? viet(day[k][i]) : '');
  return { day, O, X, Y, H, tren, mo, ghi, cuoi, them: (s) => { ve += s; }, xong: () => khung(rong, tren + H + (d.ten.some((t) => t.includes('\n')) ? 50 : 32), ve + cuoi()) };
}
// Nửa cuốn sách, nửa cái cây: cắt bằng khung nhỏ hơn
const HINH = {
  sach: '<path class="vien" d="M4 4h17q4 0 4 4v18H8q-4 0-4-4z" fill="#4AA3FF"/><path class="vien" d="M4 22q0-4 4-4h17"/>',
  cay: '<path class="vien" d="M12 18h5v9h-5z" fill="#C07A3C"/><circle class="vien" cx="14.500" cy="11.500" r="9" fill="#4FC97F"/>',
  bong: '<circle class="vien" cx="14.500" cy="14.500" r="11.500" fill="#FF9A3D"/><path class="vien" d="M3 14.500h23M14.500 3v23"/>',
};
const cham = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

export const BIEU_DO = {
  cot(d) {
    const t = truc(d), w = Math.min(t.day.length > 1 ? 36 : 46, t.O * 0.6);
    t.day.forEach((a, k) => a.forEach((v, i) => {
      const x = t.X(i) + (t.day.length > 1 ? (k ? 2 : -w - 2) : -w / 2), y = t.Y(v), day = t.tren + t.H;
      t.them(`<rect class="vien${t.mo(i)}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(Math.max(0, day - y))}" fill="${MAU[k]}"/>` + chu(x + w / 2, y - 7, t.ghi(k, i), 'so' + t.mo(i)));
    }));
    return t.xong();
  },
  doan(d) {
    const t = truc(d);
    t.day.forEach((a, k) => {
      for (let i = 1; i < a.length; i++) t.them(`<path class="gap${d.sang && !(d.sang.includes(i) && d.sang.includes(i - 1)) ? ' mo' : ''}" stroke="${MAU[k]}" d="M${r1(t.X(i - 1))} ${r1(t.Y(a[i - 1]))}L${r1(t.X(i))} ${r1(t.Y(a[i]))}"/>`);
      a.forEach((v, i) => {
        const hom = (a[i - 1] ?? v + 1) > v && (a[i + 1] ?? v + 1) > v && t.Y(v) + 30 < t.tren + t.H;      // điểm trũng thì ghi số ở dưới
        t.them(`<circle class="vien" cx="${r1(t.X(i))}" cy="${r1(t.Y(v))}" r="6" fill="${MAU[k]}"/>` + chu(t.X(i), t.Y(v) + (hom ? 25 : -12), t.ghi(k, i), 'so'));
      });
    });
    return t.xong();
  },
  quat(d) {
    const muon = Number(d.cao || 200), R = Math.max(muon, 140) / 2, thu = muon / (2 * R), a = d.so.map(so), tong = a.reduce((x, y) => x + y, 0), c = R + 4, tren = d.kim ? 18 : 0, di = (r, g) => [r1(c + r * Math.sin(g)), r1(c + tren - r * Math.cos(g))];
    let ve = '', g = 0;
    a.forEach((v, i) => {
      const q = v / tong * 2 * Math.PI, [p1, p2] = [di(R, g), di(R, g + q)], mo = d.sang && !d.sang.includes(i) ? ' mo' : '';
      ve += `<path class="vien${mo}" fill="${d.mau ? MAU_BI[d.mau[i]] : MAU[i % 6]}" d="M${c} ${c + tren}L${p1.join(' ')}A${R} ${R} 0 ${q > Math.PI ? 1 : 0} 1 ${p2.join(' ')}z"/>`;
      const [x, y] = di(R * (q < 0.8 ? 0.77 : 0.62), g + q / 2);
      ve += chu(x, y + 7, d.trong ? d.ten[i] : d.hoi === i ? '?' : d.goc ? viet(v * 3.6) + '°' : viet(v) + '%', 'trong');
      g += q;
    });
    if (d.kim) ve += `<path class="vien" fill="#FF5A5A" d="M${c - 11} 2h22L${c} 26z"/><circle class="vien" cx="${c}" cy="${c + tren}" r="7" fill="#fff"/>`;
    const cao = 2 * c + tren; if (d.trong) return khung(2 * c, cao, ve, cao * thu);
    const dong = Math.min(38, (cao - 6) / a.length), y0 = cao / 2 - dong * a.length / 2 + dong / 2;
    d.ten.forEach((t, i) => { ve += o(2 * c + 22, y0 + i * dong - 9, i) + chu(2 * c + 47, y0 + i * dong + 6, t, 'dau'); });
    return khung(2 * c + 54 + Math.max(...d.ten.map(dai)), cao, ve, cao * thu);
  },
  tranh(d) {
    const trai = Math.max(...d.ten.map(dai)) + 16, a = d.so.map(so), nhieu = Math.max(...a.map(Math.ceil)), rong = Math.max(trai + nhieu * 36 + 8, trai + 60 + dai(d.moi)), cao = d.ten.length * 38 + 46;
    const ve1 = (x, y, phan = 1) => `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(29 * phan)}" height="29" viewBox="0 0 ${r1(29 * phan)} 29">${HINH[d.hinh]}</svg>`;
    let ve = d.ten.map((t, i) => `<path class="o" d="M4 ${i * 38 + 40}H${r1(rong - 4)}"/>` + chu(4, i * 38 + 27, t, 'dau') + (d.hoi === i ? chu(trai + 14, i * 38 + 28, '?', 'so') : Array.from({ length: Math.ceil(a[i]) }, (_, k) => ve1(trai + k * 36, i * 38 + 5, Math.min(1, a[i] - k))).join(''))).join('');
    return khung(rong, cao, ve + ve1(trai, cao - 33) + chu(trai + 38, cao - 12, '= ' + d.moi, 'dau'), d.cao);
  },
  vat(d) {
    const ds = d.kieu === 'bi' ? d.ds.flatMap(([n, mau]) => Array(+n).fill(mau)) : d.ds, hang = d.hang || (ds.length > 12 ? Math.ceil(ds.length / 2) : ds.length), S = 50, le = d.kieu === 'bi' ? 12 : 4;
    const mot = (t, i) => {
      const x = le + (i % hang) * (S + 8), y = le + Math.floor(i / hang) * (S + 8), mo = d.to && !d.to.includes(t) ? ' class="mo"' : '';
      if (d.kieu === 'bi') return `<g${mo}><circle class="vien" cx="${x + 25}" cy="${y + 25}" r="22" fill="${MAU_BI[t]}"/>${chu(x + 25, y + 32, t[0].toUpperCase(), 'trong')}</g>`;
      const nen = `<rect class="vien" x="${x + 2}" y="${y + 2}" width="46" height="46" rx="${d.kieu === 'xucxac' ? 11 : 6}" fill="${d.to && !mo ? '#FFD23F' : '#fff'}"/>`;
      return `<g${mo}>${nen}${d.kieu === 'xucxac' ? cham[t].map((k) => `<circle cx="${x + 13 + (k % 3) * 12}" cy="${y + 13 + Math.floor(k / 3) * 12}" r="4.600" fill="#1A2150"/>`).join('') : chu(x + 25, y + 33, t, 'trong')}</g>`;
    };
    const rong = Math.min(ds.length, hang) * (S + 8) - 8 + 2 * le, cao = Math.ceil(ds.length / hang) * (S + 8) - 8 + 2 * le;
    return khung(rong, cao, (d.kieu === 'bi' ? `<rect class="hop" x="2" y="2" width="${rong - 4}" height="${cao - 4}" rx="18"/>` : '') + ds.map(mot).join(''));
  },
  // Con mèo ở đâu (môn Tiếng Anh): ds là các chỗ in, on, under, behind, next to, between; an: true thì giấu tên chỗ
  cho(d) {
    const R = 178, cao = d.an ? 128 : 156, thung = (x, mo) => `<path class="vien" d="M${x} 70h62v50h-62z" fill="#E0A45C"/>` + (mo ? `<path class="vien" d="M${x} 70l-15 13M${x + 62} 70l15 13"/>` : `<path class="vien" d="M${x + 25} 70v15h12v-15" fill="#F6D9A8"/>`);
    const meo = (x, y) => `<text class="meo" x="${x}" y="${y}">🐱</text>`;
    const VE = { in: meo(89, 80) + thung(58, true), on: thung(58) + meo(89, 66), behind: meo(114, 72) + thung(50), 'next to': thung(34) + meo(126, 117), between: thung(6) + meo(89, 117) + thung(110),
      under: '<path class="vien" d="M34 50h110v13h-110zM44 63v57M134 63v57" fill="#E0A45C"/>' + meo(89, 117) };
    return khung(R * d.ds.length, cao, d.ds.map((t, i) => `<g transform="translate(${i * R} 0)">${VE[t]}${d.an ? '' : chu(R / 2, 148, t, 'so')}</g>`).join(''), d.cao || (d.an ? 128 : 170));
  },
};
export { chu, dai, khung, r1, so, viet };      // hinh-tan-so.js dùng chung
export const CHO_MEO = ['in', 'on', 'under', 'behind', 'next to', 'between'];

// Các con số ghi trong hình, để công cụ soát tính lại đáp số ("so_hinh"): dãy đầu là a, b, c..., dãy hai là A, B, C...
export function soTrenHinh(d) {
  const hang = d.loai === 'bang' ? d.hang.slice(1, 3).map((g) => g.slice(1)) : d.loai === 'vat' ? [d.ds.map((x) => (Array.isArray(x) ? x[0] : x))] : [d.so, d.so2].filter(Boolean), bien = {};
  hang.forEach((g, k) => g.forEach((v, i) => { if (/^[\d,\-/]+$/.test(v)) bien[String.fromCharCode((k ? 65 : 97) + i)] = tinh(String(v)); }));
  return bien;
}
