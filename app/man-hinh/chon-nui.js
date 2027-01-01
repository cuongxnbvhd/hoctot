// CHỌN NÚI: mỗi mạch là một ngọn núi. Tấm này mở ra khi chạm tên mạch ở bảng bên; thêm bao nhiêu mạch thì bảng bên vẫn thế.
import { h, hinh, hinhMau } from '../dom.js';
import { nuiNho } from '../canh-nui.js';
import { baiDoi, kiemTra, mach, tinhTrang } from '../hoc-lieu.js';
import { moTamKt, theKt } from './tam-kt.js';

export const cacMon = () => [...new Set(mach.map((m) => m.mon))];
export const mauMon = (mon) => mon.mau || '#1B6BE8';
export const demSao = (m) => m.chang.reduce((a, c) => a + tinhTrang(c.id).sao, 0);
export const demChang = (m) => m.chang.filter((c) => tinhTrang(c.id).sao > 0).length;

export const tranhNui = (m, dang = false) => h('span.tranh-nui', { html: nuiNho({ lop: m.chang.map((c) => c.lop), xong: demChang(m), i: mach.filter((x) => x.mon === m.mon).indexOf(m), dang }) });

// Hàng thẻ môn. Mới có một môn thì vẫn hiện một thẻ, thêm môn thì thêm thẻ
export const theMon = (dang, chon) => h('div.the-mon', {}, cacMon().map((x) => h('button', { type: 'button', 'aria-pressed': String(x === dang), onclick: () => chon(x) }, x.ten)));

// Môn nào có cả núi lớp 9 thì chia hai nhóm, mỗi nhóm một nút. Mở tấm ra là đúng nhóm của núi đang leo
const laLop9 = (x) => x.chang[0].lop > 8;
const NHOM = [['Lớp 6 đến 8', false], ['Lớp 9', true]];

export function moChonNui(m, chon) {
  let mon = m.mon, lop9 = laLop9(m);
  const dong = () => nen.remove();
  const than = h('div.day-nui', {});
  const tam = h('section.tam.tam-nui', { role: 'dialog', 'aria-label': 'Chọn núi để leo' });
  const nen = h('div.nen-mo', { onclick: (e) => { if (e.target === nen) dong(); } }, tam);
  const the = (x) => {
    const xong = demChang(x), n = x.chang.length, lop = x.chang.map((c) => c.lop), dau = Math.min(...lop), cuoi = Math.max(...lop);
    const nhan = x === m ? ['dang', 'Đang leo'] : xong === n ? ['xong', 'Đã xong'] : baiDoi(x).length ? ['doi', `${baiDoi(x).length} bài đợi em`] : null;
    return h('button.the-nui' + (x === m ? '.dang' : ''), { type: 'button', onclick: () => { dong(); chon(x); } },
      tranhNui(x, x === m),
      h('b', {}, x.ten), h('span.lop-nui', {}, h('span.phu', {}, x.chuong || (dau === cuoi ? `Lớp ${dau}` : `Lớp ${dau} đến ${cuoi}`)), nhan ? h('span.nhan-nui.' + nhan[0], {}, nhan[1]) : null),
      h('span.so-nui', {}, h('span', {}, `${xong}/${n} chặng`), h('span', {}, hinhMau('sao'), `${demSao(x)}/${n * 3}`)));
  };
  const ve = () => {
    const cua = mach.filter((x) => x.mon === mon), hai = cua.some(laLop9) && !cua.every(laLop9), ds = hai ? cua.filter((x) => laLop9(x) === lop9) : cua;
    let ki = 0;
    tam.replaceChildren(h('header', {}, h('h2', {}, 'Chọn núi để leo'), h('button.nut-tron', { type: 'button', 'aria-label': 'Đóng', onclick: dong }, hinh('dong'))),
      ...(cacMon().length > 1 ? [theMon(mon, (x) => { mon = x; lop9 = x === m.mon && laLop9(m); ve(); })] : []),
      ...(hai ? [h('div.nhom-lop', { role: 'group', 'aria-label': 'Chọn lớp' }, NHOM.map(([ten, k]) => h('button', { type: 'button', 'aria-pressed': String(k === lop9), onclick: () => { lop9 = k; ve(); } }, ten)))] : []), than);
    // Bài kiểm tra đứng ngay sau ngọn núi cuối cùng của nó
    const sau = (x) => kiemTra.filter((k) => k.mon === mon && ds.filter((m1) => k.nui.includes(m1.id)).pop() === x).map((k) => theKt(k, () => { dong(); moTamKt(k); }));
    than.replaceChildren(...ds.flatMap((x) => [...(x.ki && x.ki !== ki ? [h('h3.hoc-ki', {}, (ki = x.ki) > 2 ? 'Cả năm' : `Học kì ${ki}`)] : []), the(x), ...sau(x)])); than.scrollTop = 0;
    tam.classList.toggle('it', cacMon().length < 2 && mach.length < 3);
  };
  ve();
  document.body.append(nen);
}
