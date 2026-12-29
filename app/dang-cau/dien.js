// ĐIỀN SỐ bằng bàn phím riêng trên màn hình.  dap: "12", "0,5" hoặc "3/4"
// kieu: "so" (mặc định) hoặc "phan-so";  toi_gian: true nếu bắt buộc rút gọn
// kieu: "cap", dap: "3; -2": hai số, hiện thành (x; y) = (□; □).  nhan: ["Giá quyển vở", "Giá cây bút"] thì mỗi số một dòng có tên, kèm don_vi
import { h, hinh, chu } from '../dom.js';
import { ps, tinh, bang, raChuoi, raThapPhan } from '../cong-thuc.js';

const docSo = (s) => { const [a, b = ''] = s.replace('−', '-').split(','); return ps(BigInt(a + b), 10n ** BigInt(b.length)); };
const hopLe = (s) => /^−?\d+(,\d+)?$/.test(s);

export default {
  ve(khung, cau, doi, nho) {
    const laPS = cau.kieu === 'phan-so', laCap = cau.kieu === 'cap';
    const dap = laCap ? cau.dap.split(';').map((s) => tinh(s)) : tinh(cau.dap);
    const o = nho ? nho.slice() : laPS || laCap ? ['', ''] : [''];
    let dang = 0, khoa = false;
    const hop = o.map((_, i) => h('button.o-so', { type: 'button', 'aria-label': laPS ? (i ? 'Mẫu số' : 'Tử số') : laCap ? (cau.nhan || ['Số thứ nhất', 'Số thứ hai'])[i] : 'Đáp số', onclick: () => { dang = i; ve(); } }));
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
      laCap ? h('button.phim.chuyen.sang-o', { type: 'button', onclick: () => { dang = 1 - dang; ve(); } }, 'sang ô kia') : null,
      h('button.phim' + (laCap ? '' : '.rong'), { type: 'button', 'aria-label': 'Xoá', onclick: () => go('xoa') }, hinh('xoa')));
    const tren = h('div.dap-so', {}, cau.truoc ? chu('span', cau.truoc) : null,
      laPS ? h('span.o-ps', {}, hop[0], h('span.gach'), hop[1]) : !laCap ? hop[0]
        : cau.nhan ? h('div.o-cap', {}, cau.nhan.map((t, i) => h('div.hang-so', {}, chu('span', t), h('span.o-va-don-vi', {}, hop[i], cau.don_vi ? h('span', {}, cau.don_vi) : null))))
        : h('div.o-cap.ngang', {}, chu('span', '$(x; y)$'), h('span', {}, '= ('), hop[0], h('span', {}, ';'), hop[1], h('span', {}, ')')), cau.don_vi && !cau.nhan ? h('span', {}, cau.don_vi) : null);
    khung.append(h('div.dien', {}, tren, banPhim));
    const nghe = (e) => {
      if (!khung.isConnected) { removeEventListener('keydown', nghe); return; }
      if (e.target.closest && e.target.closest('input')) return;
      if (/^\d$/.test(e.key)) go(e.key);
      else if (e.key === '-') go('−');
      else if (e.key === ',' || e.key === '.') { if (!laPS) go(','); }
      else if (e.key === 'Backspace') go('xoa');
      else if (laCap && (e.key === ';' || e.key === 'Tab')) { e.preventDefault(); dang = 1 - dang; ve(); }
      else if (laPS && (e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) { dang = e.key === 'ArrowUp' ? 0 : 1; ve(); }
    };
    addEventListener('keydown', nghe);
    ve();
    return {
      san: () => o.every(hopLe),
      lay: () => o.slice(),
      cham() {
        const g = o.map(docSo);
        if (laCap) {
          const d = g.map((x, i) => bang(x, dap[i])), nguoc = bang(g[0], dap[1]) && bang(g[1], dap[0]);
          return d.every(Boolean) ? { dung: true } : { dung: false, vi: nguoc ? 'Hai số thì đúng, nhưng em để nhầm chỗ cho nhau rồi.' : d.some(Boolean) ? 'Mới đúng một số thôi. Em thử lại cả hai số vào đề xem số nào chưa khớp.' : undefined };
        }
        if (laPS && g[1].t === 0n) return { dung: false, nhac: 'Mẫu số phải khác 0. Em sửa lại nhé.' };
        const kq = laPS ? ps(g[0].t * g[1].m, g[0].m * g[1].t) : g[0];
        if (!bang(kq, dap)) return { dung: false };
        if (laPS && cau.toi_gian && !(g[0].t === dap.t && g[1].t === dap.m) && !(g[0].t === -dap.t && g[1].t === -dap.m)) return { dung: false, nhac: 'Giá trị đúng rồi, nhưng phân số chưa tối giản. Em rút gọn tiếp nhé.' };
        return { dung: true };
      },
      thuLai() { if (laCap) o.forEach((x, i) => { if (!bang(docSo(x), dap[i])) o[i] = ''; }); else o.fill(''); dang = laCap && o[0] ? 1 : 0; ve(); },
      hien(dung) {
        khoa = true; ve(); hop.forEach((e, i) => { e.disabled = true; e.classList.add(dung || (laCap && hopLe(o[i]) && bang(docSo(o[i]), dap[i])) ? 'dung' : 'sai'); });
        banPhim.remove();
        if (!dung) tren.append(chu('span.dap-dung', laCap ? `Đáp số: ${cau.nhan ? dap.map((x) => `$${raThapPhan(x)}$`).join(' và ') : `$(${dap.map(raThapPhan).join('; ')})$`}` : `Đáp số: $${(laPS ? raChuoi : raThapPhan)(dap)}$`));
      },
    };
  },
};
