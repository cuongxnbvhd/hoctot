// ĐIỀN SỐ bằng bàn phím riêng trên màn hình.  dap: "12", "0,5" hoặc "3/4"
// kieu: "so" (mặc định) hoặc "phan-so";  toi_gian: true nếu bắt buộc rút gọn
import { h, hinh, chu } from '../dom.js';
import { ps, tinh, bang, raChuoi, raThapPhan } from '../cong-thuc.js';

const docSo = (s) => { const [a, b = ''] = s.replace('−', '-').split(','); return ps(BigInt(a + b), 10n ** BigInt(b.length)); };
const hopLe = (s) => /^−?\d+(,\d+)?$/.test(s);

export default {
  ve(khung, cau, doi, nho) {
    const laPS = cau.kieu === 'phan-so';
    const dap = tinh(cau.dap);
    const o = nho ? nho.slice() : laPS ? ['', ''] : [''];
    let dang = 0, khoa = false;
    const hop = o.map((_, i) => h('button.o-so', { type: 'button', 'aria-label': laPS ? (i ? 'Mẫu số' : 'Tử số') : 'Đáp số', onclick: () => { dang = i; ve(); } }));
    const ve = () => { hop.forEach((e, i) => { e.textContent = o[i]; e.classList.toggle('dang', i === dang && !khoa); }); };
    function go(p) {
      if (khoa) return;
      const s = o[dang];
      if (p === 'xoa') o[dang] = s.slice(0, -1);
      else if (p === '−') o[dang] = s.startsWith('−') ? s.slice(1) : '−' + s;
      else if (p === ',') { if (/\d$/.test(s) && !s.includes(',')) o[dang] = s + ','; }
      else if (s.replace(/\D/g, '').length < 6) o[dang] = s + p;
      ve(); doi();
    }
    const phim = (p, nhan) => h('button.phim', { type: 'button', 'aria-label': nhan, onclick: () => go(p) }, p === 'xoa' ? hinh('xoa') : p);
    const banPhim = h('div.ban-phim', {}, ['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((p) => phim(p)),
      phim('−', 'dấu âm'), phim('0'), laPS
        ? h('button.phim.chuyen', { type: 'button', onclick: () => { dang = 1 - dang; ve(); } }, 'tử / mẫu') : phim(',', 'dấu phẩy'),
      h('button.phim.rong', { type: 'button', 'aria-label': 'Xoá', onclick: () => go('xoa') }, hinh('xoa')));
    const tren = h('div.dap-so', {}, cau.truoc ? chu('span', cau.truoc) : null,
      laPS ? h('span.o-ps', {}, hop[0], h('span.gach'), hop[1]) : hop[0], cau.don_vi ? h('span', {}, cau.don_vi) : null);
    khung.append(h('div.dien', {}, tren, banPhim));
    const nghe = (e) => {
      if (!khung.isConnected) { removeEventListener('keydown', nghe); return; }
      if (e.target.closest && e.target.closest('input')) return;
      if (/^\d$/.test(e.key)) go(e.key);
      else if (e.key === '-') go('−');
      else if (e.key === ',' || e.key === '.') { if (!laPS) go(','); }
      else if (e.key === 'Backspace') go('xoa');
      else if (laPS && (e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) { dang = e.key === 'ArrowUp' ? 0 : 1; ve(); }
    };
    addEventListener('keydown', nghe);
    ve();
    return {
      san: () => o.every(hopLe),
      lay: () => o.slice(),
      cham() {
        const g = o.map(docSo);
        if (laPS && g[1].t === 0n) return { dung: false, nhac: 'Mẫu số phải khác 0. Em sửa lại nhé.' };
        const kq = laPS ? ps(g[0].t * g[1].m, g[0].m * g[1].t) : g[0];
        if (!bang(kq, dap)) return { dung: false };
        if (laPS && cau.toi_gian && !(g[0].t === dap.t && g[1].t === dap.m) && !(g[0].t === -dap.t && g[1].t === -dap.m)) return { dung: false, nhac: 'Giá trị đúng rồi, nhưng phân số chưa tối giản. Em rút gọn tiếp nhé.' };
        return { dung: true };
      },
      thuLai() { o.fill(''); dang = 0; ve(); },
      hien(dung) {
        khoa = true; ve(); hop.forEach((e) => { e.disabled = true; e.classList.add(dung ? 'dung' : 'sai'); });
        banPhim.remove();
        if (!dung) tren.append(chu('span.dap-dung', `Đáp số: $${(laPS ? raChuoi : raThapPhan)(dap)}$`));
      },
    };
  },
};
