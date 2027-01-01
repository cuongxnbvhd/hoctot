// GÕ CHỮ tiếng Anh bằng bàn phím riêng của app, nên máy không tự sửa chính tả hộ.
//   cau_go: "My brother ___ TV.", goc: "watch", dap: ["watches"]      điền vào chỗ trống, chữ trong ngoặc là goc
//   nghe: "ruler", dap: ["ruler"], không có cau_go                    nghe rồi viết lại từ
//   cau_goc: "I can't swim.", cau_go: "I wish ___.", dap: ["I could swim"]      viết lại cả câu: câu gốc nằm trên, chữ đầu cho sẵn, em gõ phần còn lại
//   so: true   cần gõ số nên thêm hàng phím số (gõ cả câu thì luôn có)
//   vi: { "watchs": "..." }   lời nhắc riêng cho lỗi hay gặp
// dap ghi gọn được nhiều cách viết: [that] có cũng được, {could/was able to} chọn một, xem moRa trong cau-chu.js
// chung: bàn phím dùng chung của bài nghe nhiều câu (man-hinh/bai-nghe.js), em chạm vào ô nào thì gõ vào ô ấy
import { h, chu } from '../dom.js';
import { banPhim } from '../ban-phim.js';
import { hoa, lechMot, moiDap, soCau, trungChu } from '../cau-chu.js';

export default {
  ve(khung, cau, doi, nho = '', chung = null) {
    const ca = !!cau.cau_goc, dap = moiDap(cau), tren = ca ? 120 : 26;
    let s = nho || '', khoa = false, vt = s.length;      // vt: con trỏ đứng sau chữ thứ mấy
    const [truoc, sau] = (cau.cau_go || '___').split('___'), dauCau = !!cau.cau_go && /(^|[.?!:\n]\s*)$/.test(truoc);
    // Tên riêng trong đáp án thì tự viết hoa, vì bàn phím không có phím hoa
    const ten = ca ? new Map(dap.flatMap((d) => d.split(' ').slice(dauCau ? 1 : 0)).filter((t) => /^[A-Z]/.test(t)).map((t) => [t.toLowerCase().replace(/[,.?!]$/, ''), t])) : null;
    const hienChu = (t) => { let x = (dauCau ? hoa(t) : t).replace(/\bi\b/g, 'I'); if (ten) x = x.replace(/[a-z']+/g, (w) => (ten.has(w) ? hoa(w) : w)); return x; };
    const o = h('span.o-chu'), con = h('i'), cum = dap.some((d) => d.includes(' ')), soChu = dap[0].split(' ').map((t) => t.length).join(' và ');
    // Gõ cả câu thì chạm vào chữ nào, con trỏ về cuối chữ ấy để sửa, khỏi phải xoá từ cuối lên
    const veCau = () => {
      let k = 0, dat = khoa;
      const moc = () => { if (dat || k !== vt) return ''; dat = true; return con; };
      return [moc(), ...hienChu(s).split(/( )/).filter(Boolean).flatMap((x) => {
        const a = k, b = k + x.length; k = b;
        if (x === ' ') return [' ', moc()];
        const giua = !dat && vt > a && vt <= b; if (giua) dat = true;
        return [h('span', { onclick: () => { if (khoa) return; vt = b; ve(); } }, giua ? [x.slice(0, vt - a), con, x.slice(vt - a)] : x)];
      })];
    };
    const ve = () => o.replaceChildren(...(ca ? veCau() : [hienChu(s), khoa ? '' : con]));
    const go = (p) => {
      if (khoa) return;
      if (!ca) vt = s.length;
      const dau = s.slice(0, vt), cuoi = s.slice(vt);
      if (p === 'xoa') { s = dau.slice(0, -1) + cuoi; vt = Math.max(0, vt - 1); }
      else if (s.length < tren && !(p === ' ' && (!dau || dau.endsWith(' ') || cuoi.startsWith(' ')))) { s = dau + p + cuoi; vt++; }
      ve(); doi();
    };
    const phim = chung || banPhim({ so: ca || !!cau.so, cach: !!cau.cau_go || cum, phay: ca });
    if (!chung) phim.noi(go);
    const dong = h('p.cau-go' + (ca ? '.ca-cau' : ''), {}, chu('span', truoc), o, sau ? chu('span', sau) : null, cau.goc ? h('span.phu', {}, ` (${cau.goc})`) : null, cau.cau_go ? null : h('span.phu', {}, ` ${soChu} chữ cái`));
    if (ca) khung.append(chu('div.cau-goc', cau.cau_goc));
    khung.append(dong, ...(chung ? [] : [phim.khung]));
    ve();
    const boPhay = (t) => t.replace(/'/g, '');
    return {
      san: () => !!s.trim(),
      lay: () => s,
      go, o,
      cham() {
        const tho = s.trim().toLowerCase();
        if (dap.some((d) => trungChu(d, s))) return { dung: true };
        if (dap.some((d) => d.includes("'") && !tho.includes("'") && trungChu(boPhay(d), tho))) return { nhac: 'Chữ viết tắt phải có dấu phẩy ở trên. Em thêm vào nhé.' };
        const rieng = Object.entries(cau.vi || {}).find(([k]) => moiDap({ dap: [k] }).some((x) => trungChu(x, s)));
        if (rieng) return { dung: false, vi: rieng[1] };
        if (!ca) return { dung: false, vi: !cau.goc && dap.some((d) => d.length > 3 && lechMot(tho, d.toLowerCase())) ? 'Sát lắm rồi, chỉ lệch đúng một chữ cái. Em soát từng chữ xem.' : '' };
        const r = soCau(s, dap);
        if (r.thieu) return { dung: false, nhac: 'Câu chưa trọn, em viết nốt phần còn lại nhé.' };
        if (r.sai) return { dung: false, vi: `Sát lắm rồi, chỉ có chữ “${r.sai}” viết lệch một chữ cái.` };
        return { dung: false, vi: r.dung.length ? `Em viết đúng tới “${hienChu(r.dung.slice(-3).join(' '))}” rồi. Xem lại từ chữ sau đó.` : '' };
      },
      // Gõ cả câu mà sai thì giữ nguyên chữ em đã viết để sửa, đừng bắt gõ lại từ đầu
      thuLai() { if (!ca) { s = ''; vt = 0; } ve(); },
      hien(dung) { khoa = true; if (!chung) phim.khung.remove(); o.classList.add(dung ? 'dung' : 'sai'); dong.classList.add('xong'); if (!s.trim()) s = '…'; ve(); if (!dung) dong.after(h('p.dap-chu', {}, 'Đáp án: ', h('b', {}, ca ? `${truoc}${dap[0]}${sau}`.trim() : hienChu(dap[0])))); },
    };
  },
};
