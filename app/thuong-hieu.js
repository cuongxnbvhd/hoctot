// THƯƠNG HIỆU: logo "Học Tốt" và tên người làm app, hiện ở chân cột phải màn chính, màn chào và mục Cài đặt.
// Kho và trang web là công khai nên chỉ ghi tên, số điện thoại mà chủ dự án đã bảo ghi. Để trống tên thì chỉ hiện logo.
import { h } from './dom.js';

export const AI = { ten: 'Đức Cường', dt: '0983 875 577' };

// Chữ H là hai chiếc sừng của chú sao la, nét ngang là chiếc khăn cam. Chữ còn lại dùng phông của app; x là chỗ đặt đo sẵn theo phông ấy
const V = '#1A2150';
const sung = (lat) => `<g${lat ? ' transform="translate(82 0) scale(-1 1)"' : ''}><path d="M6 129H26C30 96 24 58 3 27C-5 60 -3 98 6 129Z" fill="#33294A"/><path d="M-1 58l13-5M-2 73l20-7M-1 88l23-7" stroke="#A495CF"/></g>`;
const LOGO = `<svg viewBox="-8 16 440 140"><g fill="none" stroke="${V}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M20 81C34 87 48 87 62 81V104C48 110 34 110 20 104Z" fill="#FF6A1A"/>${sung()}${sung(true)}</g><g fill="${V}"><text x="90" y="130">ọc</text><text x="245.5" y="130">Tốt</text></g></svg>`;
export const logo = () => h('span.logo', { role: 'img', 'aria-label': 'Học Tốt', html: LOGO });

// Chân cột phải màn chính. gon: hôm có câu cần ôn, cột đã đầy nên thu lại một dòng
export const chanHieu = (gon) => h('div.hieu' + (gon ? '.gon' : ''), {}, logo(), !AI.ten ? null : gon ? h('p', {}, 'Người dẫn đường: ', h('b', {}, AI.ten)) : h('p', {}, 'Người dẫn đường', h('b', {}, AI.ten), AI.dt));
export const dongAi = () => (AI.ten ? h('p.ai-lam', {}, h('span', {}, `Người dẫn đường: ${AI.ten}${AI.dt ? `, ${AI.dt}` : ''}`)) : null);
export const theVeApp = () => h('section.ve-app', {}, logo(), h('p', {}, 'App ôn Toán, Văn, Tiếng Anh cho học sinh cấp 2. Mỗi ngày leo một chặng, không cần mạng.'),
  AI.ten ? h('p', {}, 'Người dẫn đường: ', h('b', {}, AI.ten), AI.dt ? [h('br'), 'Điện thoại, Zalo: ', h('b', {}, AI.dt)] : null) : null);
