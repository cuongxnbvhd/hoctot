// NHÂN VẬT ĐỒNG HÀNH: chú sao la leo núi, vẽ bằng SVG nên phóng to vẫn nét.
// saoLa('chao' | 'noi' | 'nghi' | 'mung' | 'dong-vien' | 'leo', { nua: true }) - nua: chỉ vẽ từ ngực trở lên
import { h } from './dom.js';

const V = '#1A2150', NAU = '#A85F32', NAU_DAM = '#7E4322', KEM = '#FFE9CF', AO = '#1F74F2', AO_DAM = '#1553BC', KHAN = '#FF6A1A', MONG = '#33294A';

// Tay, chân: một nét đậm làm viền, một nét màu đè lên
const chi = (d, mau) => `<path d="${d}" fill="none" stroke="${V}" stroke-width="29"/><path d="${d}" fill="none" stroke="${mau}" stroke-width="19"/>`;
const ban = (x, y) => `<circle cx="${x}" cy="${y}" r="11.500" fill="${MONG}"/>`;
const TAY = {
  chao: [['M64 208C44 214 36 230 40 248', 40, 252], ['M136 208C158 202 168 186 170 166', 171, 160]],
  noi: [['M64 208C44 214 36 230 40 248', 40, 252], ['M136 210C156 214 172 206 184 192', 188, 187]],
  nghi: [['M64 208C44 214 36 230 40 248', 40, 252], ['M136 210C156 218 150 200 128 184', 124, 181]],
  mung: [['M64 208C40 202 30 184 28 164', 27, 158], ['M136 208C160 202 170 184 172 164', 173, 158]],
  'dong-vien': [['M64 208C46 216 44 232 58 240', 63, 242], ['M136 208C154 216 156 232 142 240', 137, 242]],
  leo: [['M64 208C44 214 36 230 40 248', 40, 252], ['M136 210C152 214 162 214 170 210', 174, 208]],
};
const MAT = (nhin) => `<ellipse cx="79" cy="117" rx="9.500" ry="12" fill="${V}" stroke="none"/><ellipse cx="121" cy="117" rx="9.500" ry="12" fill="${V}" stroke="none"/><g fill="#fff" stroke="none"><circle cx="${82 + nhin[0]}" cy="${112 + nhin[1]}" r="4"/><circle cx="${124 + nhin[0]}" cy="${112 + nhin[1]}" r="4"/><circle cx="76" cy="122" r="1.800"/><circle cx="118" cy="122" r="1.800"/></g>`;
const MAT_CUOI = '<path d="M69 121q10-14 20 0M111 121q10-14 20 0" fill="none" stroke-width="6"/>';
const MIENG = {
  chao: '<path d="M88 159q12 12 24 0" fill="none"/>',
  noi: `<path class="mieng" d="M89 157q11 4 22 0q-2 15-11 15t-11-15z" fill="#D8344F"/>`,
  nghi: '<path d="M92 160q9 4 16-3" fill="none"/>',
  mung: '<path d="M86 155q14 5 28 0q-2 19-14 19t-14-19z" fill="#D8344F"/>',
  'dong-vien': '<path d="M90 160q10 8 20 0" fill="none"/>',
  leo: '<path d="M88 159q12 12 24 0" fill="none"/>',
};

export function saoLaSVG(kieu = 'chao', { nua = false } = {}) {
  const tay = TAY[kieu] || TAY.chao;
  const cuoi = kieu === 'mung';
  const ve = (t) => chi(t[0], AO) + ban(t[1], t[2]);
  return `<svg viewBox="${nua ? '0 0 200 214' : '0 0 200 320'}" class="sao-la kieu-${kieu}" aria-hidden="true"><g stroke="${V}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
${kieu === 'leo' ? `<path d="M176 168L182 308" stroke-width="10"/><path d="M176 168L182 308" stroke="#FFC933" stroke-width="4"/>` : ''}
<path d="M52 200c-10 4-14 18-13 34s6 22 16 22h90c10 0 15-6 16-22s-3-30-13-34z" fill="#E23B4E"/>
${nua ? '' : `${chi('M82 262L80 288', '#34406F')}${chi('M118 262L120 288', '#34406F')}<path d="M58 310c0-14 8-20 20-20h14v20z" fill="${KHAN}"/><path d="M142 310c0-14-8-20-20-20h-14v20z" fill="${KHAN}"/>`}
<path d="M66 190C58 212 56 236 58 262q42 14 84 0C144 236 142 212 134 190z" fill="${AO}"/><path d="M100 200V266" stroke-width="4"/><path d="M76 196L72 250M124 196L128 250" stroke="#E23B4E" stroke-width="11"/><path d="M76 238h-8M132 238h-8" stroke="#FFC933" stroke-width="5"/>
${ve(tay[0])}${ve(tay[1])}
<path d="M78 160h44v34h-44z" fill="${NAU_DAM}"/>
<g class="dau"><path d="M75 82C64 56 60 28 66 5C80 26 90 52 94 78z" fill="${MONG}"/><path d="M125 82C136 56 140 28 134 5C120 26 110 52 106 78z" fill="${MONG}"/><path d="M71 40l12-5M74 56l14-6M129 40l-12-5M126 56l-14-6" stroke="#6A5C8C" stroke-width="4"/>
<path d="M58 96C38 78 18 78 7 90C18 110 40 116 58 111z" fill="${NAU}"/><path d="M142 96C162 78 182 78 193 90C182 110 160 116 142 111z" fill="${NAU}"/><path d="M50 98C38 90 28 88 19 91C28 102 40 106 50 105zM150 98C162 90 172 88 181 91C172 102 160 106 150 105z" fill="#F3A98B" stroke="none"/>
<path d="M100 70C134 70 150 90 148 117C147 146 132 178 100 179C68 178 53 146 52 117C50 90 66 70 100 70z" fill="${NAU}"/>
<path d="M88 74C94 88 96 104 95 126h10C104 104 106 88 112 74C104 71 96 71 88 74z" fill="${NAU_DAM}" stroke="none"/>
<path d="M65 101q9-11 23-6M135 101q-9-11-23-6" stroke="#fff" stroke-width="7" fill="none"/>
<path d="M100 130C120 130 128 142 127 154C126 168 114 176.500 100 176.500S74 168 73 154C72 142 80 130 100 130z" fill="${KEM}" stroke="none"/><circle cx="64" cy="140" r="5.500" fill="#fff" stroke="none"/><circle cx="136" cy="140" r="5.500" fill="#fff" stroke="none"/>
<path d="M87 137q13-7 26 0q-2 12-13 12t-13-12z" fill="${MONG}" stroke="none"/><path d="M92 138q5-2 9-1" stroke="#8E80B5" stroke-width="3" fill="none"/>
${cuoi ? MAT_CUOI : MAT(kieu === 'nghi' ? [0, -3] : [0, 0])}${MIENG[kieu] || MIENG.chao}</g>
<path d="M64 178C84 192 116 192 136 178L141 194C118 209 82 209 59 194z" fill="${KHAN}"/><path d="M120 200l16 26 13-8-12-24z" fill="${KHAN}"/>
${kieu === 'nghi' ? ve(tay[1]) : ''}</g></svg>`;
}
export const saoLa = (kieu, o) => h('span.nhan-vat', { 'aria-hidden': 'true', html: saoLaSVG(kieu, o) });
