// CẢNH NÚI vẽ bằng SVG: rừng (lớp 6), ruộng bậc thang (lớp 7), núi tuyết (lớp 8). Không dùng file ảnh nên nhẹ và luôn nét.
import { saoLaSVG } from './nhan-vat.js';
const V = '#1A2150';
export const TONG_LOP = {
  6: { doi: ['#35A84A', '#4DBB4B', '#6CCB4E', '#93DB5B'], sang: '#C5F07F' },
  7: { doi: ['#E9B52B', '#F6CC45'], sang: '#FFEB94' },
  8: { doi: ['#6E8FE6', '#8BA9F1', '#AFC9FA', '#D9E9FF'], sang: '#FFFFFF' },
  9: { doi: ['#E8743F', '#F48E55', '#FBAE77', '#FFD0A3'], sang: '#FFE6C9' },
};
const nhom = (x, y, k, trong) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})" stroke="${V}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${trong}</g>`;

export const thong = (x, y, k = 1, mau = '#1F8F4A') => nhom(x, y, k, `<path d="M-5 0v-14H5V0z" fill="#9A6236"/><path d="M0-80L-17-52h8L-23-32h9L-28-11H28L14-32h9L9-52h8z" fill="${mau}"/><path d="M0-76L14-54H7L20-34H11L24-13H8C12-36 7-58 0-76z" fill="#0B3B3A" opacity=".18" stroke="none"/>`);
export const bui = (x, y, k = 1) => nhom(x, y, k, '<path d="M-26 0c-10 0-10-15 0-16 0-13 18-17 23-7 8-9 25-3 23 8 11 0 11 15 1 15z" fill="#2FA34C"/><circle cx="-10" cy="-9" r="2.500" fill="#FF5A6E" stroke="none"/><circle cx="6" cy="-13" r="2.500" fill="#FFD23F" stroke="none"/><circle cx="12" cy="-5" r="2.500" fill="#FF5A6E" stroke="none"/>');
export const da = (x, y, k = 1, tuyet = true) => nhom(x, y, k, `<path d="M-30 0l7-22 15-15 17 6 9 15 12 16z" fill="#7F93CC"/>${tuyet ? '<path d="M-23-22l15-15 17 6 5 8-9-3-7 6-9-5z" fill="#fff"/>' : ''}`);
export const may = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-52 16c-20 0-22-26-2-28 1-22 32-28 42-9 14-13 38-3 35 14 21-1 24 23 4 23z" fill="#fff"/>`;
export const nhaSan = (x, y, k = 1) => nhom(x, y, k, '<path d="M-24-2v-20M24-2v-20M-8-2v-20M8-2v-20" stroke-width="5"/><path d="M-30-22h60v-22h-60z" fill="#E9A25B"/><path d="M-6-22v-15H6v15z" fill="#7A4524"/><path d="M12-38h10v8H12z" fill="#FFE27A"/><path d="M-44-42L-22-72h44L44-42z" fill="#B5562B"/><path d="M-34-50h68M-28-60h56" stroke-width="2" opacity=".45"/>');
export const co = (x, y, k = 1) => nhom(x, y, k, '<path d="M0 0v-62" stroke-width="5"/><path class="la-co" d="M1-61C14-69 26-53 46-61v29C26-24 14-40 1-32z" fill="#FF3B4E"/>');
export const matTroi = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="52" fill="#fff" opacity=".32"/><circle r="36" fill="#FFD23F"/></g>`;

// Một lớp đồi: mép trên lượn sóng, có viền sáng dọc mép
function doi(W, H, y, a, lech, mau, sang) {
  const b = W * 0.52, x0 = -b * lech;
  let d = `M${x0} ${y}q${b / 2} ${-a} ${b} 0`;
  for (let x = x0 + b; x < W + b; x += b) d += `t${b} 0`;
  return `<path d="${d}V${H + 20}H${x0}Z" fill="${mau}" stroke="${sang}" stroke-width="7"/>`;
}

// Toàn cảnh bản đồ. chang: [{lop}], X/Y: vị trí từng chặng
export function canhBanDo({ W, H, B, chang, X, Y, vt = -1 }) {
  const n = chang.length, k = Math.min(1, W / 560), r = [];
  const xd = X(n - 1), yd = 104;
  r.push('<defs><linearGradient id="troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E8BFF"/><stop offset="1" stop-color="#A6E0FF"/></linearGradient></defs>');
  r.push(`<rect width="${W}" height="${Y(n - 1) + B}" fill="url(#troi)"/>`, matTroi(xd > W / 2 ? W * 0.16 : W * 0.86, 78, k));
  r.push(may(W * 0.2, 170, 0.9 * k), may(W * 0.86, 210, 0.75 * k));
  // Dãy núi xa và đỉnh tuyết
  r.push(`<path d="M-20 ${yd + 320}L${W * 0.1} ${yd + 130}L${W * 0.24} ${yd + 220}L${W * 0.42} ${yd + 90}L${W * 0.74} ${yd + 240}L${W * 0.92} ${yd + 120}L${W + 20} ${yd + 200}V${yd + 420}H-20Z" fill="#7FB4F7"/>`);
  r.push(`<g stroke="${V}" stroke-width="4" stroke-linejoin="round"><path d="M${xd - 250 * k} ${yd + 330}L${xd - 78 * k} ${yd + 96}L${xd} ${yd}L${xd + 66 * k} ${yd + 78}L${xd + 250 * k} ${yd + 330}Z" fill="#5E7FD9"/><path d="M${xd - 98 * k} ${yd + 124}L${xd - 78 * k} ${yd + 96}L${xd} ${yd}L${xd + 66 * k} ${yd + 78}L${xd + 104 * k} ${yd + 130}L${xd + 58 * k} ${yd + 118}L${xd + 26 * k} ${yd + 150}L${xd - 10 * k} ${yd + 112}L${xd - 52 * k} ${yd + 148}Z" fill="#fff"/></g>`);
  // Từng lớp đồi, từ xa đến gần
  for (let i = n - 1; i >= 0; i--) {
    const t = TONG_LOP[chang[i].lop] || TONG_LOP[8];
    const cung = chang.map((c, j) => (c.lop === chang[i].lop ? j : -1)).filter((j) => j >= 0);
    const bac = cung.length > 1 ? (i - cung[0]) / (cung.length - 1) : 1;
    const mau = t.doi[Math.round(bac * (t.doi.length - 1))];
    const y = Y(i) - B * 0.42;
    r.push(doi(W, H, y, 46 * k + 10, (i * 0.37) % 1, mau, t.sang));
    if (chang[i].lop === 7) for (let q = 1; q < 5; q++) r.push(doi(W, H, y + q * B * 0.17, 40 * k + 8 - q * 3, ((i * 0.37) % 1) + q * 0.05, q % 2 ? '#F0BF35' : '#F9D65A', q % 2 ? '#FFF0A8' : '#C98F16').replace('stroke-width="7"', 'stroke-width="4"'));
    // Cảnh vật đặt phía không có tên chặng
    const trai = X(i) < W / 2, m = trai ? X(i) - 58 : W - X(i) - 58, ve = (d, y2) => [trai ? m * d : W - m * d, Y(i) + y2];
    if (m > 34) {
      if (chang[i].lop === 6) { const [a, b] = ve(0.18, 46), [c, d] = ve(0.62, 62); r.push(i % 3 === 1 ? nhaSan(...ve(0.4, 58), 0.95 * k) : thong(a, b - 12, 0.95 * k) + (i === vt ? '' : thong(c, d, 0.72 * k, '#2BA653'))); r.push(bui(trai ? W * 0.9 : W * 0.1, Y(i) + 66, 0.85 * k)); }
      else if (chang[i].lop === 7) r.push(nhaSan(...ve(0.34, 38), 0.85 * k));
      else { r.push(da(...ve(0.32, 44), 0.95 * k)); if (i % 2) r.push(thong(...ve(0.8, 60), 0.6 * k, '#3F7FC4')); }
    }
  }
  // Đường đi
  const doan = (a, b) => { let d = `M${X(a)} ${Y(a)}`; for (let i = a; i < b; i++) d += `C${X(i)} ${Y(i) - B * 0.55} ${X(i + 1)} ${Y(i + 1) + B * 0.55} ${X(i + 1)} ${Y(i + 1)}`; return d; };
  const duong = (d, nen, vach) => `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${V}" stroke-width="${30 * k + 5}"/><path d="${d}" stroke="${nen}" stroke-width="${30 * k - 3}"/><path d="${d}" stroke="${vach}" stroke-width="4" stroke-dasharray="1 15"/></g>`;
  return {
    truoc: r.join(''), dinh: [xd, yd],
    duong: (vt) => duong(`${doan(0, n - 1)}L${xd} ${yd + 100}`, '#FFE6AE', '#C98F3C') + (vt > 0 ? duong(doan(0, vt), '#FF7A2B', '#FFFFFF') : '') + co(xd, yd + 4, 1.05 * k),
  };
}

// Cảnh nền cho màn chào
export const canhNen = () => `<svg viewBox="0 0 1024 768" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="troi-chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E8BFF"/><stop offset="1" stop-color="#BFE9FF"/></linearGradient></defs><rect width="1024" height="768" fill="url(#troi-chao)"/>${matTroi(886, 78, 1.05)}${may(96, 118, 1.1)}${may(560, 92, 0.95)}<path d="M380 640L560 330l110 130 130-190 130 170 70-60 80 260z" fill="#7FB4F7"/><g stroke="${V}" stroke-width="4" stroke-linejoin="round"><path d="M-60 640L108 372l40 26L268 206l112 146 46-30 230 318z" fill="#5E7FD9"/><path d="M196 321L268 206l80 104.500-26-8-30 32-28-34-34 30z" fill="#fff"/></g>${co(268, 210, 1.15)}${doi(1024, 768, 560, 60, 0.3, '#8FDB5C', '#CDF38A')}${thong(90, 600, 1.3)}${thong(160, 622, 0.95, '#2BA653')}${nhaSan(900, 610, 1.25)}${doi(1024, 768, 650, 56, 0.8, '#4DBB4B', '#A5E66C')}${bui(70, 742, 1.4)}${thong(960, 735, 1.5)}${bui(820, 750, 1.2)}</svg>`;

// Cảnh màn kết quả: một ngọn núi, đường lên đỉnh có id "duong-len"
export const canhKetQua = () => `<svg viewBox="0 0 440 768" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="troi-kq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E8BFF"/><stop offset="1" stop-color="#BFE9FF"/></linearGradient></defs><rect width="440" height="768" fill="url(#troi-kq)"/>${matTroi(66, 92, 0.95)}${may(352, 150, 0.85)}${may(70, 260, 0.7)}<path d="M-20 640L70 380l60 90 90-150 130 170 60-60 60 210z" fill="#7FB4F7"/><g stroke="${V}" stroke-width="4" stroke-linejoin="round"><path d="M-30 700L118 372l34 18L230 196l70 130 34-16L480 700z" fill="#5E7FD9"/><path d="M188 300L230 196l70 130-26-6-26 32-28-36-24 28-26 1z" fill="#fff"/></g>${co(230, 200, 1.15)}${doi(440, 768, 610, 44, 0.4, '#6CCB4E', '#C5F07F')}${thong(38, 640, 1)}${thong(404, 634, 1.15)}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M96 720C190 690 330 690 326 628S130 590 134 530S300 500 294 440S186 408 194 366S232 330 230 292" stroke="${V}" stroke-width="27"/><path d="M96 720C190 690 330 690 326 628S130 590 134 530S300 500 294 440S186 408 194 366S232 330 230 292" stroke="#FFE6AE" stroke-width="19"/><path class="duong-len" d="M96 720C190 690 330 690 326 628S130 590 134 530S300 500 294 440S186 408 194 366S232 330 230 292" stroke="#FF7A2B" stroke-width="19"/></g>${bui(40, 752, 1.2)}${bui(392, 748, 1.1)}</svg>`;

// Tranh nhỏ của một mạch trên tấm chọn núi: các vành màu theo lớp, đường cam là phần đã leo, lên tới đỉnh thì có cờ
export function nuiNho({ lop, xong, i = 0, dang = false }) {
  const n = lop.length, ma = 'nn' + (++soTranh), px = [150, 126, 164, 138, 156, 120][i % 6], y0 = 140, y1 = 34, Yt = (t) => y0 - 8 - t * (y0 - 8 - y1);
  const nui = `M-4 150L${px - 84} 92L${px - 68} 96L${px - 30} 50L${px - 20} 52L${px} 26L${px + 18} 48L${px + 27} 46L${px + 66} 90L${px + 80} 84L304 150Z`;
  const vanh = [...new Set(lop)].map((l) => {
    const t = lop.indexOf(l) / n, y = t ? Yt(t) : 160, mau = (TONG_LOP[l] || TONG_LOP[8]);
    return `<path d="M-10 ${y}q40 -13 80 0t80 0t80 0t80 0V-10H-10Z" fill="${mau.doi[l === 8 ? 0 : 1]}"${t ? ` stroke="${mau.sang}" stroke-width="4"` : ''}/>`;
  }).join('');
  const diem = (t) => [px + Math.sin(t * 9.5 + i) * 62 * (1 - t) ** 0.8, Yt(t)];
  const duong = (a) => Array.from({ length: 41 }, (_, k) => diem((k / 40) * a)).map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const phan = xong / n, [mx, my] = diem(phan), dinh = phan === 1;
  return `<svg viewBox="0 0 300 146" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><clipPath id="${ma}"><path d="${nui}"/></clipPath></defs><rect width="300" height="146" fill="#A6E0FF"/>${matTroi(i % 2 ? 40 : 262, 34, 0.42)}${may(i % 2 ? 246 : 52, 44, 0.42)}
<g clip-path="url(#${ma})">${vanh}<path d="M${px - 40} 62L${px - 20} 58L${px - 8} 66L${px + 6} 56L${px + 18} 64L${px + 40} 56V10H${px - 40}Z" fill="#fff"/></g><path d="${nui}" fill="none" stroke="${V}" stroke-width="3.5" stroke-linejoin="round"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${duong(1)}" stroke="${V}" stroke-width="10"/><path d="${duong(1)}" stroke="#FFE6AE" stroke-width="5.5"/>${xong ? `<path d="${duong(phan)}" stroke="#FF7A2B" stroke-width="5.5"/>` : ''}</g>
${thong(22, 146, 0.5)}${thong(280, 144, 0.42, '#2BA653')}${dinh ? co(px, 34, 0.52) : ''}${dang && !dinh ? `<circle cx="${mx}" cy="${my}" r="9" fill="#FFC72E" stroke="${V}" stroke-width="3"/>${saoLaSVG('leo').replace('<svg ', `<svg x="${mx + (mx > 150 ? 4 : -43)}" y="${my - 58}" width="42" height="67" `)}` : xong && !dinh ? `<circle cx="${mx}" cy="${my}" r="7" fill="#FFC72E" stroke="${V}" stroke-width="3"/>` : ''}</svg>`;
}
let soTranh = 0;
