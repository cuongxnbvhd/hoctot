// GÕ CHỮ tiếng Anh bằng bàn phím riêng của app, nên máy không tự sửa chính tả hộ.
//   cau_go: "My brother ___ TV.", goc: "watch", dap: ["watches"]      điền vào chỗ trống, chữ trong ngoặc là goc
//   nghe: "ruler", dap: ["ruler"], không có cau_go                    nghe rồi viết lại từ
//   vi: { "watchs": "..." }   lời nhắc riêng cho lỗi hay gặp
import { h, hinh, chu } from '../dom.js';
import { chuanHoa, hoa, lechMot } from '../cau-chu.js';

export default {
  ve(khung, cau, doi, nho = '') {
    let s = nho, khoa = false;
    const [truoc, sau] = (cau.cau_go || '___').split('___'), dauCau = !!cau.cau_go && /(^|[.?!:\n]\s*)$/.test(truoc);
    const hienChu = (t) => (dauCau ? hoa(t) : t).replace(/\bi\b/g, 'I');
    const o = h('span.o-chu'), con = h('i'), cum = cau.dap.some((d) => d.includes(' ')), soChu = cau.dap[0].split(' ').map((t) => t.length).join(' và ');
    const ve = () => o.replaceChildren(hienChu(s), khoa ? '' : con);
    const go = (p) => { if (khoa) return; s = p === 'xoa' ? s.slice(0, -1) : s.length < 26 && !(p === ' ' && (!s || s.endsWith(' '))) ? s + p : s; ve(); doi(); };
    const phim = (p, nhan = p, lop = '') => h('button.phim' + lop, { type: 'button', 'aria-label': p === 'xoa' ? 'Xoá' : p === ' ' ? 'Dấu cách' : p, onclick: () => go(p) }, nhan);
    const banPhim = h('div.phim-chu', {}, ['qwertyuiop', 'asdfghjkl', "zxcvbnm'"].map((d, i) => h('div', {}, [...d].map((c) => phim(c)), i === 2 ? phim('xoa', hinh('xoa'), '.r') : null)),
      cau.cau_go || cum ? h('div', {}, phim(' ', 'dấu cách', '.cach')) : null);
    const dong = h('p.cau-go', {}, chu('span', truoc), o, sau ? chu('span', sau) : null, cau.goc ? h('span.phu', {}, ` (${cau.goc})`) : null, cau.cau_go ? null : h('span.phu', {}, ` ${soChu} chữ cái`));
    khung.append(dong, banPhim);
    const nghe = (e) => {
      if (!khung.isConnected) { removeEventListener('keydown', nghe); return; }
      if ((e.target.closest && e.target.closest('input')) || e.ctrlKey || e.metaKey) return;
      if (/^[a-z']$/i.test(e.key)) go(e.key.toLowerCase());
      else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) go(' ');
      else if (e.key === 'Backspace') go('xoa');
    };
    addEventListener('keydown', nghe);
    ve();
    const dap = cau.dap.map(chuanHoa), boPhay = (t) => t.replace(/'/g, '');
    return {
      san: () => !!s.trim(),
      lay: () => s,
      cham() {
        const t = chuanHoa(s), tho = s.trim().toLowerCase();
        if (dap.includes(t)) return { dung: true };
        if (cau.dap.some((d) => d.includes("'") && !tho.includes("'") && boPhay(d.toLowerCase()) === tho)) return { nhac: 'Chữ viết tắt phải có dấu phẩy ở trên. Em thêm vào nhé.' };
        const rieng = Object.entries(cau.vi || {}).find(([k]) => chuanHoa(k) === t);
        return { dung: false, vi: rieng ? rieng[1] : !cau.goc && cau.dap.some((d) => d.length > 3 && lechMot(tho, d.toLowerCase())) ? 'Sát lắm rồi, chỉ lệch đúng một chữ cái. Em soát từng chữ xem.' : '' };
      },
      thuLai() { s = ''; ve(); },
      hien(dung) { khoa = true; banPhim.remove(); o.classList.add(dung ? 'dung' : 'sai'); if (!s.trim()) s = '…'; ve(); if (!dung) dong.after(h('p.dap-chu', {}, 'Đáp án: ', h('b', {}, hienChu(cau.dap[0])))); },
    };
  },
};
