import { chuHtml } from './cong-thuc.js';

// h('div.lop1.lop2', {thuộc tính}, con...) tạo một thẻ
export function h(the, tt, ...con) {
  const [ten, ...lop] = the.split('.');
  const e = document.createElement(ten || 'div');
  if (lop.length) e.className = lop.join(' ');
  for (const [k, v] of Object.entries(tt || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  con.flat(9).forEach((c) => { if (c != null && c !== false) e.append(c.nodeType ? c : String(c)); });
  return e;
}
// Hộp hỏi nhỏ giữa màn. nut: [chữ, việc làm, nút phụ hay không]; chạm ra ngoài thì đóng lại
export function hopHoi(ten, loi, nut) {
  const dong = () => nen.remove();
  const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, h('section.tam.nho', { role: 'dialog', 'aria-label': ten }, h('h2', {}, ten), h('p', {}, loi),
    h('footer', {}, nut.map(([chuNut, lam, phu]) => h('button.nut' + (phu ? '.vien' : ''), { type: 'button', onclick: () => { dong(); if (lam) lam(); } }, chuNut)))));
  document.body.append(nen);
}
// Thẻ có chữ xen công thức
export const chu = (the, s, tt) => h(the, { ...tt, html: chuHtml(s) });

const HINH = {
  dong: '<path d="M6 6l12 12M18 6L6 18"/>',
  xuong: '<path d="M5 9l7 7 7-7"/>',
  lui: '<path d="M15 5l-7 7 7 7"/>',
  phat: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  dung: '<path d="M8 5.5v13M16 5.5v13" stroke-width="4"/>',
  lai: '<path d="M5 12a7 7 0 1 0 2.4-5.3M5 4.5V8.500h4"/>',
  truoc: '<path d="M18 6l-8 6 8 6zM6.500 6v12"/>',
  tich: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  den: '<path d="M9 18h6M10 21h4M8.500 14.500a5.500 5.500 0 1 1 7 0c-.7.600-1 1.200-1 2h-5c0-.8-.3-1.400-1-2z"/>',
  sach: '<path d="M12 6.500C10 5 7 4.700 4 5v13c3-.3 6 0 8 1.500 2-1.500 5-1.800 8-1.500V5c-3-.3-6 0-8 1.500zm0 0v13"/>',
  loa: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
  cam: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  nguoi: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.6-4 3.300-6 7-6s6.400 2 7 6"/>',
  khoa: '<path d="M6 11h12v9H6z" fill="currentColor"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
  anh: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  but: '<path d="M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3"/>',
  xoa: '<path d="M9 6h11v12H9l-5-6zM12.500 9.500l4 5M16.500 9.500l-4 5"/>',
};
export const hinh = (ten) => h('span.hinh', {
  'aria-hidden': 'true',
  html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round">${HINH[ten]}</svg>`,
});
const NET = 'stroke="#1A2150" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"';
const SAO = 'M12 2.200l3 6.200 6.800.9-5 4.700 1.300 6.800L12 17.500l-6.100 3.300 1.300-6.800-5-4.700 6.800-.9z';
// Biểu tượng nhiều màu, viền đậm
const MAU = {
  lua: '<path d="M12.300 1.800c.5 4 6.200 6.300 6.200 12.200a6.500 6.500 0 0 1-13 0c0-3.200 2-4.300 2.500-7.200 1.500.8 2.200 1.900 2.400 3.100 1.600-1.800 2.300-4.600 1.900-8.100z" fill="#FF6A1A"/><path d="M12 19.800a3 3 0 0 1-3-3c0-2 1.900-2.800 2.900-4.800 1.200 1.900 3.100 2.800 3.100 4.800a3 3 0 0 1-3 3z" fill="#FFD23F" stroke="none"/>',
  nui: '<path d="M1.500 20.500L9 6l4.200 6.600L16 9l6.500 11.500z" fill="#3D86FF"/><path d="M9 6l-3 5.800 2.800-1.200 2.200 1.700 1.300-1.200z" fill="#fff"/>',
  dinh: '<path d="M1.500 21.500L10 9l3.800 5 2.200-2.500 6.500 10z" fill="#2DB24A"/><path d="M10 9l-3 4.500 2.600-.9 1.900 1.500 1.300-1.300z" fill="#fff"/><path d="M10 9V1.500"/><path d="M10 1.700l6.500 2.300L10 6.300z" fill="#FF3B4E"/>',
  sao: `<path d="${SAO}" fill="#FFC72E"/>`,
  qua: '<path d="M4 11h16v10H4z" fill="#FF5A6E"/><path d="M2.500 7h19v4.500h-19z" fill="#FF7C8C"/><path d="M10 7h4v14h-4z" fill="#FFD23F"/><path d="M12 7C8 7 6.500 5.500 7 4s3.500-1.500 5 3c1.500-4.500 4.500-4.500 5-3s-1 3-5 3z" fill="#FFD23F"/>',
  on: '<path d="M4 12a8 8 0 0 1 13.700-5.600L20 4v6.500h-6.500l2.200-2.200A5 5 0 0 0 7 12z" fill="#FFC72E"/><path d="M20 12a8 8 0 0 1-13.700 5.600L4 20v-6.500h6.500l-2.200 2.200A5 5 0 0 0 17 12z" fill="#fff"/>',
  cot: '<path d="M3 21.500h18"/><path d="M4.500 12.500h4v9h-4z" fill="#8CC8F5"/><path d="M10 4h4v17.500h-4z" fill="#3D86FF"/><path d="M15.500 9h4v12.500h-4z" fill="#8FD9A0"/>',
  vo: '<path d="M4 3h13v18.500H4z" fill="#fff"/><path d="M4 3h3v18.500H4z" fill="#8CC8F5"/><path d="M9.500 8h5M9.500 12h3"/><path d="M11.500 18l.8-3.300 7-7 2.500 2.500-7 7z" fill="#FFC72E"/>',
  cai: '<path d="M10.300 2h3.400l.6 2.700 2 .9 2.400-1.500 2.400 2.400-1.500 2.400.9 2 2.700.6v3.400l-2.700.6-.9 2 1.500 2.400-2.400 2.400-2.400-1.500-2 .9-.6 2.700h-3.400l-.6-2.700-2-.9-2.400 1.500-2.400-2.400 1.500-2.400-.9-2L.8 14.900v-3.400l2.700-.6.9-2-1.500-2.400 2.400-2.400 2.400 1.500 2-.9z" transform="translate(1.200 -.6) scale(.9)" fill="#C3CEE8"/><circle cx="12" cy="11.300" r="3.200" fill="#fff"/>',
  len: '<path d="M12 2l8.500 9H16v10H8V11H3.500z" fill="#2DB24A"/>',
  dich: '<circle cx="12" cy="12" r="10" fill="#FF5A6E"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.300" fill="#FF5A6E"/>',
};
export const hinhMau = (ten) => h('span.hinh-mau', { 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" fill="none" ${NET}>${MAU[ten]}</svg>` });
export const sao = (n, tong = 3) => h('span.sao', { role: 'img', 'aria-label': `${n} trên ${tong} sao`,
  html: Array.from({ length: tong }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'co' : ''}" ${NET}><path d="${SAO}"/></svg>`).join('') });
