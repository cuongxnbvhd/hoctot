// THỬ BÀI KIỂM TRA MÔN TIẾNG ANH: đề theo bộ nhiều bài nghe, bài đọc. Bài nghe chỉ nghe hai lần, tắt app mở lại không được thêm lượt, tiếng hỏng thì không mất lượt, nộp rồi mới hiện lời;
// gõ cả câu với bàn phím không che đề; buổi sau viết đoạn văn; bố mẹ chấm thang 1 điểm có bản dịch; thi lại gặp bộ khác; đo tràn ba cỡ màn.
//   node cong-cu/thu/kiem-tra-anh.mjs [tinh | lam | nha | tran] [kt-anh-hk1]      không ghi phần nào thì chạy hết, các phần chạy cùng lúc
// Đồng hồ, tự nộp, máy hết chỗ, ảnh đang xử lý dùng chung mã với Toán, thử ở kiem-tra-hk.mjs
import { CHON, docJSON, mayTinh, moApp, phieu, W } from './dk.mjs';
import { moNhaGia } from './kho-gia.mjs';
import { TRA_LOI } from './tra-loi.mjs';
import { chonTuLuan, cong, diemToiDa, diemVo, gopTuLuan, phanMay, phanVo, raDe, soCau } from '../../app/de-kiem-tra.js';

const PHAN = ['tinh', 'lam', 'nha', 'tran'], chi = CHON.filter((x) => PHAN.includes(x)), ma0 = CHON.filter((x) => !PHAN.includes(x)), co = (x) => !chi.length || chi.includes(x);
const p = phieu(), ml = docJSON('anh/muc-luc.json'), so = docJSON('am-thanh/anh.json'), cacBai = (ml.kiem_tra || []).map((k) => ({ ...k, f: docJSON(`anh/${k.file}`) })).filter((k) => !ma0.length || ma0.includes(k.id));
if (!cacBai.length) { console.log('Không có bài kiểm tra Tiếng Anh nào như thế.'); process.exit(ma0.length ? 1 : 0); }
const MA = '2580', khongDau = (s) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(), chuSo = (x) => x.toLocaleString('vi-VN');
const soMay = (k) => phanMay(k.f).reduce((t, x) => t + soCau(x), 0), trenMay = (k) => cong(phanMay(k.f).map(diemToiDa));

/* Hàm tính, không cần màn hình */
if (co('tinh')) for (const k of cacBai) {
  const f = k.f, dung = (t, x, them) => p.dung(`${k.id}: ${t}`, x, them), so = soMay(k); let lech = 0, trung = 0;
  for (const bo of f.bo_de.keys()) {
    const cu = {};
    for (let l = 0; l < 2; l++) {
      const de = raDe(f, [], () => l, [], bo), tung = phanMay(f).map((x) => de.filter((c) => f.phan[c.phan] === x).length);
      if (de.length !== so || new Set(de.map((x) => x.ma)).size !== so || tung.some((n, i) => n !== soCau(phanMay(f)[i]))) lech++;
      if (de.some((x, i) => x.cau.nhom && i && de[i - 1].cau.nhom === x.cau.nhom && de[i - 1].y === x.y && de[i - 1].cau.nghe !== x.cau.nghe)) lech++;      // các câu cùng bài nghe phải cùng một lời
      de.forEach((x) => { const t = JSON.stringify({ ...x.cau, cho: 0 }); if (cu[x.ma] === t) trung++; cu[x.ma] = t; });
    }
    if (!phanVo(f)) { dung(`bộ ${bo + 1}: làm đúng hết được 10 điểm`, trenMay(k) === 10); continue; }
    const vo = gopTuLuan(f, [bo]); dung(`bộ ${bo + 1}: làm đúng hết được 10 điểm, bỏ trống 0 điểm`, cong([trenMay(k), ...diemVo(vo, vo.muc.map(() => true))]) === 10 && cong(diemVo(vo, [])) === 0);
    dung(`bộ ${bo + 1}: lời khen, lời dặn trọn câu, đủ thứ tự ưu tiên`, vo.muc.every((m) => /^Con /.test(m.khen) && /^Con /.test(m.sua)) && [...vo.uu_tien].sort((a, b) => a - b).join() === vo.muc.map((_, i) => i).join());
  }
  dung('mỗi đề đủ câu từng phần, không trùng, câu cùng bài nghe cùng một lời', !lech, lech); dung('gặp lại bộ cũ thì câu nào cũng ra câu thay', !trung, trung);
  const lan = []; while (lan.length < 40) lan.push(chonTuLuan(f, lan)); const n = f.bo_de.length; dung('làm hết các bộ rồi mới gặp lại', new Set(lan.slice(0, n).map(String)).size === n && lan.every((x, i) => !i || n < 2 || x[0] !== lan[i - 1][0]));
}

/* Trên màn hình */
const duSao = (k, tru = 0) => Object.fromEntries(ml.mach.filter((m) => k.nui.includes(m.id)).flatMap((m) => m.chang).slice(tru).map((c) => [c.id, { sao: 1 }]));
const the = (k) => `[...document.querySelectorAll('.the-nui.kiem-tra')].find(e=>e.textContent.includes('${k.ten}'))`;
const luuMay = (m) => m.js(`return JSON.parse(localStorage.getItem('hoctot.v1'))`), dangDo = (m, k) => m.js(`return (JSON.parse(localStorage.getItem('hoctot.kt')||'{}'))['${k.id}']||null`);
const vao = async (m, k, cach) => { await m.js(TRA_LOI); await m.js(`location.hash='#/hoc/kt/${k.id}${cach ? '/' + cach : ''}'`); return m.doi(`!!document.querySelector('.dau-kt')`, 15000); };
const veNha = async (m) => { await m.js(`location.hash='#/'`); return m.doi(`!!document.querySelector('.ban-do')`); };
const tiep = (m) => m.js(`document.querySelector('.chan-bai .hang-chan .nut.lon').click()`), chan = (m) => m.js(`return document.querySelector('.chan-bai').innerText`);
// Đi hết các màn của phần máy chấm. Một bài nghe là một màn nhiều câu. viec(số màn) làm gì ở mỗi màn
const diHet = async (m, viec) => { for (let i = 0; i < 60; i++) { await viec(i); if (/^(Nộp bài|Sang đoạn văn|Về bản đồ)$/.test(await m.js(`return document.querySelector('.chan-bai .hang-chan .nut.lon').textContent`))) return i + 1; await tiep(m); } return 99; };
const chupGia = (m, n) => m.js(`const t=new DataTransfer();for(let i=0;i<${n};i++){const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');g.fillStyle='#f3efe4';g.fillRect(0,0,900,1200);g.fillStyle='#223';g.font='46px sans-serif';for(let j=0;j<14;j++)g.fillText('Trang '+(i+1)+' dòng '+(j+1),60,110+j*72);t.items.add(new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'vo.jpg',{type:'image/jpeg'}))}const o=document.querySelectorAll('.chup-vo input')[1];o.files=t.files;o.dispatchEvent(new Event('change',{bubbles:true}));`);
const tran = async (m, ten) => { const x = await m.tran(); if (x) p.hong(`${m.ten} ${ten} tràn: ${x}`); };
const nopHet = async (m) => { await m.nut('Nộp bài'); await W(200); await m.js(`const b=[...document.querySelectorAll('.nen-mo button')].find(x=>/^(Vẫn nộp|Nộp bài)$/.test(x.textContent));if(b)b.click()`); return m.doi(`!!document.querySelector('.diem-kt')`); };
const nutNghe = (m) => m.js(`return document.querySelector('.the-nghe .nut-nghe').textContent+'|'+document.querySelector('.the-nghe .nut-nghe').disabled+'|'+document.querySelectorAll('.cham-luot .roi').length`);
const baiCua = (k, ma) => k.f.y.find((y) => y.cau.some((c) => `${k.id}/${c.id}` === ma));

// iPad một mình: phần nghe, gõ cả câu, một mạch, tắt app, thi lại
async function lam(k) {
  const app = await moApp(), c = await mayTinh(), m = await c.may('iPad', 1024, 748, app.url), n = soMay(k), f = k.f, dung = (t, x, them) => p.dung(`${k.id}: ${t}`, x, them), coVo = !!phanVo(f);
  const moi = async (dl) => { await m.js(`localStorage.removeItem('hoctot.kt')`); await m.kho({ tieng: true, ma: MA, met: 40, mach: k.nui[0], chang: duSao(k), ...dl }); await m.mo(); };
  await m.mo(); await moi({ chang: duSao(k, 2) }); await m.cham(); await m.js(`document.querySelector('.nui-dang').click()`); dung('thiếu hai chặng thì chưa mở', /Chưa mở/.test(await m.js(`return ${the(k)}.innerText`)));
  dung('bài kiểm tra đứng ngay sau núi cuối của nó', await m.js(`const t=${the(k)}.previousElementSibling;return !!t&&t.textContent.includes('${ml.mach.find((x) => x.id === k.nui.at(-1)).ten}')`));
  await moi(); await m.cham(); await m.js(`document.querySelector('.nui-dang').click()`); await m.js(`${the(k)}.click()`); await m.doi(`!!document.querySelector('.cach-lam')`); let t = await m.js(`return document.querySelector('.nen-mo').innerText`); dung('tấm chọn cách nói đúng môn Tiếng Anh, có nút thử loa', /đoạn văn/i.test(t) && /Thử loa/.test(t) && !/tự luận|compa|máy tính cầm tay|bốn phần|bài đã đọc/i.test(t), t); await m.chup(`${k.id}-1-cach.png`); await tran(m, 'chọn cách');
  await m.js(TRA_LOI); await m.nut('Một mạch như thi thật'); await m.doi(`!!document.querySelector('.dau-kt')`, 15000); let d = await dangDo(m, k); const bo = d.bo, nhom = d.hang.filter((x) => x.cau.nhom && x.phan === d.hang[0].phan && baiCua(k, x.ma) === baiCua(k, d.hang[0].ma)).length;
  // Bài nghe thứ nhất
  dung('bài nghe một: đủ số câu cùng màn, số câu trên dải đều viền vàng, có nút thử loa', await m.js(`return document.querySelectorAll('.the-cau').length===${nhom}&&document.querySelectorAll('.dai-cau [aria-current]').length===${nhom}&&!!document.querySelector('.the-nghe .thu-loa')`)); await m.chup(`${k.id}-2-nghe.png`); await tran(m, 'nghe');
  dung('đang thi thì không hiện lời bài nghe, không có nghe chậm', await m.js(`return !document.querySelector('.loi-nghe')&&!/Nghe chậm/.test(document.querySelector('.the-nghe').innerText)`));
  await m.js(`window.phatThat=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('thử hỏng'));document.querySelector('.the-nghe .nut-nghe').click()`); await W(300); d = await dangDo(m, k); dung('máy không phát được tiếng thì báo, không mất lượt', /Chưa ra tiếng/.test(await m.js(`return document.querySelector('.luot-nghe').innerText`)) && !Object.values(d.nghe).some(Boolean) && /^Nghe lần 1\|false/.test(await nutNghe(m)), await nutNghe(m));
  await m.js(`HTMLMediaElement.prototype.play=function(){window.loaDang=this;return window.phatThat.call(this)};const b=document.querySelector('.the-nghe .nut-nghe');b.click();b.click()`); dung('bấm đúp chỉ tính một lượt, tính ngay lúc tiếng bắt đầu', await m.doi(`document.querySelectorAll('.cham-luot .roi').length===1`, 5000) && Object.values((await dangDo(m, k)).nghe).join() === '1', await nutNghe(m)); dung('đang đọc thì nút khoá, hết nút thử loa', /^Đang đọc\|true/.test(await nutNghe(m)) && await m.js(`return !document.querySelector('.the-nghe .thu-loa').getBoundingClientRect().width`)); await m.chup(`${k.id}-3-dang-nghe.png`);
  await m.js(`document.querySelectorAll('.dai-cau button')[${nhom - 1}].click()`); dung('chạm câu khác của cùng bài nghe thì tiếng không ngắt', /^Đang đọc/.test(await nutNghe(m)));
  // Máy tự ngừng tiếng (rút tai nghe, có cuộc gọi): app không tự dừng thì phải cho em nghe tiếp, không tính thêm lượt
  await m.js(`window.loaDang.pause()`); await W(200); dung('tiếng bị ngừng giữa chừng thì có nút Nghe tiếp', /^Nghe tiếp\|false\|1$/.test(await nutNghe(m)), await nutNghe(m)); await m.js(`document.querySelector('.the-nghe .nut-nghe').click()`); await W(200); dung('bấm Nghe tiếp thì đọc tiếp, vẫn là lượt ấy', /^Đang đọc\|true\|1$/.test(await nutNghe(m)), await nutNghe(m));
  await tiep(m); dung('đang đọc dở mà sang bài khác thì hỏi lại', await m.js(`return /đọc dở/.test((document.querySelector('.nen-mo')||{innerText:''}).innerText)`)); await m.chup(`${k.id}-4-hoi.png`); await m.nut('Nghe tiếp');
  await m.js(`T.tra(true)`); const nho1 = JSON.stringify((await dangDo(m, k)).hang.slice(0, nhom).map((x) => x.nho));
  // Tắt app giữa chừng
  await m.mo(); t = await m.js(`return document.querySelector('.viec-tiep').innerText`); dung('bản đồ mời làm tiếp', /Làm tiếp/.test(t), t); await vao(m, k); await m.cham(); dung('tắt app mở lại: còn đúng một lượt, còn nguyên câu trả lời', /^Nghe lần 2\|false\|1$/.test(await nutNghe(m)) && JSON.stringify((await dangDo(m, k)).hang.slice(0, nhom).map((x) => x.nho)) === nho1, await nutNghe(m));
  await m.js(`document.querySelector('.the-nghe .nut-nghe').click()`); await m.doi(`document.querySelectorAll('.cham-luot .roi').length===2`, 5000); await tiep(m); await m.nut('Sang câu khác'); await W(200); dung('sang bài nghe hai: còn đủ hai lượt của bài ấy', /^Nghe lần 1\|false\|0$/.test(await nutNghe(m)), await nutNghe(m)); await m.chup(`${k.id}-5-nghe2.png`); await tran(m, 'nghe hai');
  await m.mo(); await vao(m, k); await m.js(`document.querySelectorAll('.dai-cau button')[0].click()`); dung('hết hai lượt thì khoá, tải lại trang cũng không được thêm', /^Hết lượt nghe\|true\|2$/.test(await nutNghe(m)), await nutNghe(m)); await m.chup(`${k.id}-6-het-luot.png`);
  // Làm hết phần máy chấm
  let saiBai = 0, go = 0, deCu = ''; const manHinh = await diHet(m, async () => {
    const d1 = await dangDo(m, k), x = d1.hang[d1.vt], y = baiCua(k, x.ma), b = await m.js(`const b=document.querySelector('.to-bai'),g=document.querySelector('.giua');if(!b)return null;return {ten:b.innerText,trai:b.getBoundingClientRect().right<=g.getBoundingClientRect().left+2,sang:b.querySelectorAll('.sang').length}`);
    if (!!x.cau.doc !== !!b || (b && (!khongDau(b.ten).includes(y.bai.ten) || !b.trai || b.sang))) saiBai++;
    if (x.cau.cau_goc) go++; await m.js(`T.tra(true)`); if (x.cau.cau_goc && !deCu) { deCu = x.ma; await m.chup(`${k.id}-7-go-cau.png`); }
  });
  dung('câu có bài đọc thì đúng bài ấy nằm bên trái, câu khác thì không, không mách đáp án', !saiBai, saiBai); d = await dangDo(m, k); dung('qua hết các màn là đủ câu', d.hang.every((x) => x.du) && manHinh < n, `${manHinh} màn`); dung('có câu gõ cả câu', go > 0);
  // Gõ cả câu: viết hoa, thừa dấu cách, thiếu dấu chấm vẫn đúng; sửa giữa câu
  if (deCu) { const i = d.hang.findIndex((x) => x.ma === deCu), phan = d.hang[i].phan; await m.js(`document.querySelectorAll('.phan-kt button')[${[...new Set(d.hang.map((x) => x.phan))].indexOf(phan)}].click();document.querySelectorAll('.dai-cau button')[${d.hang.filter((x) => x.phan === phan).findIndex((x) => x.ma === deCu)}].click()`); await W(150);
    const cu = await m.js(`return document.querySelector('.ca-cau .o-chu').textContent`); await m.js(`document.querySelectorAll('.ca-cau .o-chu span')[0].click();const q=[...document.querySelectorAll('.phim-chu .phim')],b=(t)=>q.find(x=>x.textContent===t||x.getAttribute('aria-label')===t).click();b('q');b('Xoá')`); dung('chạm vào chữ đầu thì con trỏ về đó, gõ rồi xoá thì câu như cũ', (await m.js(`return document.querySelector('.ca-cau .o-chu').textContent`)) === cu, cu);
    const chen = await m.js(`const o=()=>document.querySelector('.ca-cau .o-chu'),q=[...document.querySelectorAll('.phim-chu .phim')],b=(t)=>q.find(x=>x.textContent===t||x.getAttribute('aria-label')===t).click();o().querySelectorAll('span')[0].click();b('Dấu cách');b('q');const t=o().textContent;b('Xoá');b('Xoá');return t+'|'+o().textContent`), chu1 = cu.split(' ');
    dung('chèn được một chữ bị sót vào giữa câu', chen.replace(/ +/g, ' ') === `${[chu1[0], 'q', ...chu1.slice(1)].join(' ')}|${cu}`, chen); }
  if (coVo) {
    for (let i = 0; i < 60 && !/Sang đoạn văn/.test(await chan(m)); i++) await tiep(m); await tiep(m); await m.doi(`!!document.querySelector('.to-de')`); const de = f.bo_de[bo].bai[0]; t = khongDau(await m.js(`return document.querySelector('.giua').innerText`)); dung('đoạn văn: đủ lời đề, không hiện bản dịch, không nói bài nào trước', t.includes(khongDau(de.doc)) && de.dan.every((s) => t.includes(s)) && !t.includes(khongDau(de.nghia).slice(0, 30)) && !/trước cũng được/.test(t), t); await m.chup(`${k.id}-8-viet.png`); await tran(m, 'viết');
    await m.nut('Làm xong'); await m.doi(`!!document.querySelector('.chup-vo')`); await chupGia(m, f.trang + 1); dung(`chụp được đủ ${f.trang} trang, trang thừa thì báo`, await m.doi(`document.querySelectorAll('.cac-trang img').length===${f.trang}&&/còn 1 trang chưa lấy/.test(document.body.innerText)`, 20000)); await tran(m, 'chụp');
    await tiep(m); await W(300); await m.js(`const b=[...document.querySelectorAll('.nen-mo button')].find(x=>/^(Vẫn nộp|Nộp bài)$/.test(x.textContent));if(b)b.click()`); await m.doi(`!!document.querySelector('.diem-kt')`);
  } else await nopHet(m);
  let s = await luuMay(m); dung('nộp xong: đủ điểm phần máy chấm, nhớ bộ đã làm', s.kt[k.id].may.diem === trenMay(k) && JSON.stringify(s.kt[k.id].bo) === `[${bo}]` && (!coVo || JSON.stringify(s.viet.bai[0].de) === `[${bo}]`), JSON.stringify(s.kt)); t = await m.chu(); dung('màn điểm nói đoạn văn, không nói tự luận', !/tự luận/i.test(t) && (!coVo || /đoạn văn/i.test(t)), t); await m.chup(`${k.id}-9-diem.png`); await tran(m, 'điểm');
  await m.nut('Xem lại bài'); await W(300); await m.js(`document.querySelectorAll('.dai-cau button')[0].click()`); dung('xem lại: hiện lời bài nghe, nghe lại thoải mái, có nghe chậm', await m.js(`const t=document.querySelector('.the-nghe');return !!t.querySelector('.loi-nghe')&&/Nghe lại/.test(t.innerText)&&/Nghe chậm/.test(t.innerText)&&!t.querySelector('.nut-nghe').disabled`)); dung('xem lại: thẻ câu đúng màu xanh', await m.js(`return document.querySelectorAll('.the-cau.dung').length===${nhom}`)); await m.chup(`${k.id}-10-xem-lai.png`); await tran(m, 'xem lại');
  // Bộ tiếp theo
  const gap = [bo]; for (let i = 1; i < f.bo_de.length; i++) { await veNha(m); await vao(m, k, 'lai'); const x = await dangDo(m, k); gap.push(x.bo); if (i === 1) { dung('thi lại chỉ có phần máy chấm, lượt nghe tính lại từ đầu', x.hang.length === n && !x.vo && /^Nghe lần 1\|false\|0$/.test(await nutNghe(m))); await diHet(m, () => m.js(`T.tra(false)`)); } await nopHet(m);
    if (i === 1) { s = await luuMay(m); dung('làm sai hết thì 0 điểm, điểm cao nhất vẫn giữ', s.kt[k.id].vua.diem === 0 && s.kt[k.id].may.diem === trenMay(k), JSON.stringify(s.kt[k.id])); await m.nut('Xem lại bài'); await W(200); await m.chup(`${k.id}-11-sai.png`); let loi = ''; await diHet(m, async (q) => { const a = await m.tran(); if (a) loi += `màn ${q + 1} ${a}; `; if (!(await m.js(`return !!document.querySelector('.the-cau.sai')||!!document.querySelector('.chan-bai.chua')`))) loi += `màn ${q + 1} không báo sai; `; }); dung('xem lại mọi câu sai: có báo sai, không tràn', !loi, loi); } }
  dung('thi lại gặp bộ khác, đủ bộ rồi mới quay lại', new Set(gap).size === f.bo_de.length, gap.join()); dung('không lỗi JS', !m.loi.length, m.loi[0]); await c.dong(); await app.tat();
}

// Chia hai buổi, bố mẹ chấm đoạn văn trên điện thoại
async function nha(k) {
  if (!phanVo(k.f)) return;
  const { K, c, url, dong } = await moNhaGia(k.f.y.flatMap((y) => y.cau).filter((c) => c.nhom).flatMap((c) => [c, ...(c.khac || [])]).map((c) => c.nghe && so.mau[c.nghe]).filter(Boolean)), f = k.f, dung = (t, x, them) => p.dung(`${k.id}: ${t}`, x, them), ip = await c.may('iPad', 1024, 748, url), dt = await c.may('điện thoại', 390, 844, url);
  const dn = async (m, nut) => { await m.dien('#dn-email', 'giadinh@vidu.test'); await m.dien('#dn-mk', 'thu-matkhau-1'); await m.nut(nut); };
  await ip.mo(); await ip.kho({ tieng: false, ma: MA, met: 40, mach: k.nui[0], chang: duSao(k) }); await ip.mo('#/phu-huynh/cai-dat'); await ip.doi(`!!document.querySelector('.ban-phim')`); await ip.ma(MA); await ip.doi(`!!document.querySelector('#dn-email')`); await dn(ip, 'Bật xem từ xa'); await ip.doi(`document.body.innerText.includes('vừa xong')`);
  await vao(ip, k, 'hai'); const bo = (await dangDo(ip, k)).bo; await diHet(ip, () => ip.js(`T.tra(true)`)); dung('buổi đầu không có nút sang đoạn văn', !/Sang đoạn văn/.test(await chan(ip))); await nopHet(ip); let s = await luuMay(ip); dung('buổi đầu xong: đủ điểm máy, còn đợi buổi viết', s.kt[k.id].may.diem === trenMay(k) && !!s.kt[k.id].buoi && !s.viet?.bai?.length, JSON.stringify(s.kt)); await ip.chup(`${k.id}-20-buoi1.png`);
  await veNha(ip); let t = await ip.js(`return document.querySelector('.viec-tiep').innerText`); dung('bản đồ mời viết đoạn văn', /đoạn văn/i.test(t), t); await ip.chup(`${k.id}-21-moi.png`); await ip.js(`document.querySelector('.viec-tiep .nut').click()`); await ip.doi(`!!document.querySelector('.hai-buoi')`); t = await ip.js(`return document.querySelector('.nen-mo').innerText`); dung('tấm buổi sau không nhắc bài đọc', /đoạn văn/i.test(t) && !/bài đã đọc|tự luận/.test(t), t); await ip.chup(`${k.id}-22-tam.png`); await tran(ip, 'tấm buổi sau'); await ip.nut('Vào làm, tính giờ'); await ip.doi(`!!document.querySelector('.bai-tl')`);
  const d = await dangDo(ip, k); dung('buổi viết đúng bộ của buổi đầu', d.bo === bo && d.tl[0] === bo); t = await ip.js(`return document.querySelector('.dong-ho').innerText`); dung('đồng hồ đúng số phút buổi viết', t.trim() === `${f.buoi[1]} phút`, t); await ip.chup(`${k.id}-23-viet.png`);
  await ip.nut('Làm xong'); await ip.doi(`!!document.querySelector('.chup-vo')`); await chupGia(ip, 1); await ip.doi(`document.querySelectorAll('.cac-trang img').length===1`); await tiep(ip); await ip.doi(`!!document.querySelector('.diem-kt')`); s = await luuMay(ip); dung('nộp đoạn văn: hết buổi chờ, không tính là thi thêm lần nữa', !s.kt[k.id].buoi && s.kt[k.id].ds.length === 1, JSON.stringify(s.kt)); await W(1200); await veNha(ip); await W(1500);
  await dt.mo('#/dang-nhap'); await dn(dt, 'Đăng nhập'); await dt.doi(`(document.querySelector('.thanh-xem')||{innerText:''}).innerText.includes('1 bài')`, 12000); await dt.js(`location.hash='#/phu-huynh/bai-viet'`); dung('bài nằm trong mục chờ chấm', await dt.doi(`/Đoạn văn, /.test((document.querySelector('.bai-cho')||{innerText:''}).innerText)`)); await dt.js(`document.querySelector('.bai-cho .nut').click()`); dung('mở được trang vở', await dt.doi(`document.querySelectorAll('.khung-anh img').length===1`, 15000));
  const vo = gopTuLuan(f, [bo]), b = vo.bai[0], x = await dt.js(`const g=document.querySelector('.mot-bai'),o=g.textContent;return {o,tat:document.body.innerText,kin:[...g.querySelectorAll('details')].every(e=>!e.open),ten:[...g.querySelectorAll('summary')].map(e=>e.textContent),nut:[...g.querySelectorAll('.chon-mot')].map(e=>e.children.length)}`), o = khongDau(x.o);
  dung('màn chấm: đề có bản dịch, bài mẫu có bản dịch, bài một nửa và vì sao, đều gập sẵn', [b.de.doc.split('\n')[0], b.de.nghia, b.de.mau[0], b.de.dich[0], b.de.yeu.bai[0], b.de.yeu.vi[0]].every((v) => o.includes(khongDau(v).slice(0, 50))) && x.kin && x.ten.length === 2, JSON.stringify(x.ten)); dung('màn chấm: mỗi ô ghi rõ thế nào là đạt, chưa, riêng đề này; chỉ có Đạt và Chưa', b.muc.every((v, j) => [v.dat, v.chua, (b.de.cham || [])[j]].every((z) => !z || o.includes(khongDau(z))) && x.nut[j] === 2), JSON.stringify(x.nut)); dung('một đoạn văn thì không có hàng chọn bài, không nói tự luận', !/tự luận|bài con đã đọc/i.test(x.tat) && await dt.js(`return !document.querySelector('.chon-bai')`));
  await dt.chup(`${k.id}-24-cham.png`); await dt.js(`document.querySelectorAll('.mot-bai details').forEach(e=>e.open=true)`); await tran(dt, 'chấm');
  const cho = vo.muc.map((_, i) => (i % 2 ? 1 : 0)), diemCho = cong(vo.muc.map((m, i) => (cho[i] ? 0 : m.diem))); for (const [i, v] of cho.entries()) await dt.js(`document.querySelectorAll('.mot-bai .chon-mot')[${i}].children[${v}].click()`); t = await dt.js(`return document.querySelector('.tong-diem').innerText+'|'+document.querySelector('#loi-nx').value`); dung('cộng đúng điểm, lời soạn sẵn đọc trọn câu', t.includes(`${chuSo(diemCho)} / ${chuSo(diemToiDa(phanVo(f)))}`) && /\|Con /.test(t) && !/Đoạn văn:/.test(t), t);
  await dt.js(`document.querySelector('.tong-diem').scrollIntoView()`); await dt.chup(`${k.id}-25-tong.png`); await dt.js(`const o=document.querySelectorAll('.cac-chu input');o[0].value='becaus';o[1].value='because';o[1].dispatchEvent(new Event('input',{bubbles:true}))`);
  await dt.nut('Gửi cho con'); await dt.doi(`!document.querySelector('.cham-bai')`, 12000); await W(700); await ip.js(`dispatchEvent(new Event('online'))`); dung('con thấy điểm cả bài', await ip.doi(`/Đã đủ điểm cả bài/.test(document.body.innerText)`, 12000)); t = await ip.chu(); dung('điểm cả bài là điểm máy cộng điểm đoạn văn', t.includes(chuSo(cong([trenMay(k), diemCho]))), t); await ip.chup(`${k.id}-26-du.png`); await tran(ip, 'đủ điểm');
  await ip.nut('Xem lại bài'); dung('con xem được lời chấm, bài mẫu, chữ sai; bản dịch thì chỉ bố mẹ thấy', await ip.doi(`document.querySelectorAll('.nen-mo .mot-bai').length===1&&/Bài mẫu/.test(document.querySelector('.nen-mo').innerText)&&!/bản dịch/i.test(document.querySelector('.nen-mo').innerText)&&/becaus/.test(document.querySelector('.nen-mo').innerText)`)); await ip.chup(`${k.id}-27-nx.png`); await tran(ip, 'xem nhận xét');
  dung('hai máy không lỗi JS', !ip.loi.length && !dt.loi.length, ip.loi[0] || dt.loi[0]); await dong();
}

// Mỗi cỡ màn: bộ nào cũng mở, mọi màn câu hỏi, đoạn văn, màn chấm; không tràn; bàn phím không che đề
async function tranMan([rong, cao], app, c) {
  const m = await c.may(`${rong}x${cao}`, rong, cao, app.url); await m.mo();
  for (const k of cacBai) for (const bo of k.f.bo_de.keys()) for (const lan of [0, 1]) {
    await m.js(`localStorage.removeItem('hoctot.kt')`); const khac = k.f.bo_de.map((_, i) => i).filter((i) => i !== bo), da = [...khac, ...(lan ? [bo, ...khac] : [])], xau = [];
    await m.kho({ tieng: false, chang: duSao(k), mach: k.nui[0], kt: { [k.id]: { som: true, lan: da.length, ds: [{ ngay: '2026-12-01', diem: 0 }], may: { diem: 0, ct: [] }, vua: { diem: 0, ct: [] }, bo: da } } }); await m.mo(); await vao(m, k, phanVo(k.f) ? 'mach' : 'lai'); const x = await dangDo(m, k);
    if (x.bo !== bo) { p.hong(`${m.ten} ${k.id}: định mở bộ ${bo + 1} mà ra bộ ${x.bo + 1}`); continue; }
    await diHet(m, async (i) => {
      await m.js(`T.tra(true)`); const t = await m.tran(), g = await m.js(`const g=document.querySelector('.giua'),r=g.getBoundingClientRect(),c=window.cauNay,ph=document.querySelector('.phim-chu'),loi=[];if(g.scrollWidth>g.clientWidth+1)loi.push('câu tràn ngang');if(r.height<${rong < 700 ? 130 : 200})loi.push('chỗ làm bài thấp '+Math.round(r.height));if(ph&&!document.querySelector('.the-cau')){const d=document.querySelector('.de').getBoundingClientRect(),q=ph.getBoundingClientRect();if(d.top<r.top-1||q.bottom>r.bottom+1)loi.push('bàn phím hay đề bị khuất '+Math.round(q.bottom-r.bottom))}return loi.join()`);
      if (t || g) xau.push(`màn ${i + 1} ${t} ${g}`); if (!lan) await m.chup(`${k.id}-${rong}-bo${bo + 1}-${String(i + 1).padStart(2, '0')}.png`);
    });
    p.dung(`${m.ten} ${k.id} bộ ${bo + 1}${lan ? ', câu thay' : ''}: không tràn, bàn phím không che đề`, !xau.length, xau.slice(0, 4).join('; ')); if (lan || !phanVo(k.f)) continue;
    await m.nut('Sang đoạn văn'); await W(200); await tran(m, 'viết'); await m.chup(`${k.id}-${rong}-bo${bo + 1}-viet.png`);
    await m.js(`const {chamTiep}=await import('/app/man-hinh/cham-bai.js');T.K.kho().viet.bai=[{id:'t${bo}',y:'${k.id}/tl',de:[${bo}],anh:0,luc:new Date().toISOString()}];localStorage.removeItem('hoctot.cham-do');await chamTiep(document.getElementById('man'),()=>{})`); if (!(await m.doi(`!!document.querySelector('.mot-bai')`))) { p.hong(`${m.ten}: bộ ${bo + 1} không mở được màn chấm`); continue; }
    await m.chup(`${k.id}-${rong}-bo${bo + 1}-cham.png`); await m.js(`document.querySelectorAll('.mot-bai details').forEach(e=>e.open=true)`); await tran(m, `chấm bộ ${bo + 1}`);
  }
  p.dung(`${m.ten}: không lỗi JS`, !m.loi.length, m.loi[0]); await m.dong();
}

const chay = (v) => v().catch((e) => p.hong('dừng giữa chừng: ' + e.message));
const viec = []; if (co('lam')) viec.push(...cacBai.map((k) => () => lam(k))); if (co('nha')) viec.push(...cacBai.map((k) => () => nha(k)));
if (co('tran')) viec.push(async () => { const app = await moApp(), c = await mayTinh(); await Promise.all([[1024, 748], [768, 1024], [390, 844]].map((x) => chay(() => tranMan(x, app, c)))); await c.dong(); await app.tat(); });
await Promise.all([0, 1, 2].map(async () => { while (viec.length) await chay(viec.shift()); }));
p.xong('Bài kiểm tra môn Tiếng Anh'); process.exit();
