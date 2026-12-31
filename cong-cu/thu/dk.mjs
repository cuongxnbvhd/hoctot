// DỤNG CỤ CHUNG CHO CÁC BỘ THỬ: mở app ở một cổng trống, mở một Chrome ẩn có nhiều "máy" tách biệt
// (mỗi máy một ngăn dữ liệu riêng), bấm nút, gõ chữ, chụp màn hình. Chỉ cần Node và Chrome, không cài thêm gì.
// Ảnh và file tạm nằm ở thư mục tạm của máy (in ra khi chạy), không nằm trong dự án.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cacPhan, soDoan } from '../../app/phan-bai.js';

export const GOC = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TAM = join(tmpdir(), 'hoc-tot-thu');
mkdirSync(TAM, { recursive: true });
// Câu hỏi giữa giờ: chọn sai lần thứ hai, đợi app hiện đáp án rồi bấm dừng ngay kẻo nó giảng tiếp. Bấm NGHE_LAI thì nhịp ấy nói lại từ đầu
export const SAI_HET = (j) => `document.querySelectorAll('.hoi-lop .lua')[${j}].click(); const co=()=>!!document.querySelector('.hoi-lop .dung'); for(let i=0;i<600&&!co();i++) await new Promise(r=>setTimeout(r,25)); document.querySelector('.dieu-khien .nut-tron.chinh').click(); return co();`;
export const NGHE_LAI = `document.querySelector('.dieu-khien .nut-tron.chinh').click();`;
export const W = (ms) => new Promise((r) => setTimeout(r, ms));
export const congTrong = () => new Promise((r) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });

// Lệnh: node cong-cu/thu/x.mjs [--co=1024x768] [mã chặng...]
export const CO = (process.argv.find((a) => a.startsWith('--co=')) || '--co=1024x768').slice(5).split('x').map(Number);
export const CHON = process.argv.slice(2).filter((a) => !a.startsWith('--'));
export const docJSON = (f) => JSON.parse(readFileSync(join(GOC, 'noi-dung', f), 'utf8'));
// Mọi chặng của mọi môn, mọi mạch; có ghi mã chặng thì chỉ lấy các chặng đó. caThi: kể cả bài thi cuối mạch, bài kiểm tra học kì (có câu hỏi, không có phần giảng)
export function cacChang(chi = CHON, caThi = false) {
  const ds = docJSON('mon.json').flatMap((mon) => { const ml = docJSON(`${mon.thu_muc}/muc-luc.json`); return [...ml.mach.flatMap((m) => [...m.chang, ...(caThi && m.thi ? [m.thi] : [])]), ...((caThi && ml.kiem_tra) || [])].map((c) => ({ mon, ...docJSON(`${mon.thu_muc}/${c.file}`) })); });
  const la = chi.filter((x) => !ds.some((c) => c.id === x));
  if (la.length) { console.log('Không có chặng: ' + la.join(', ')); process.exit(1); }
  return chi.length ? ds.filter((c) => chi.includes(c.id)) : ds;
}

// Bài đọc in ra chữ: đánh số đúng như app (cũng là số ghi ở "doc" của câu hỏi), bài chia phần thì có tên từng phần
export function inBai(b) {
  const so = soDoan(b);
  return cacPhan(b).flatMap((p, i) => [...(p.ten ? [`--- Phần ${i + 1}. ${p.ten} ---`] : []), ...p.muc.map((k) => { const d = b.doan[k]; return d && `(${so[k] || 'chú thích'}) ${typeof d === 'string' ? d : JSON.stringify(d)}`; })]);
}

export function phieu() {
  let sai = 0;
  return {
    hong(t) { sai++; console.log('HỎNG ' + t); },
    dung(t, k, them = '') { if (!k) sai++; console.log((k ? 'ĐẠT  ' : 'HỎNG ') + t + (k ? '' : '  ' + them)); },
    xong(tom = '') { console.log(`${tom}${tom ? ': ' : ''}${sai ? sai + ' CHỖ HỎNG' : 'đạt hết'}`); process.exitCode = sai ? 1 : 0; },
  };
}

const con = new Set();
process.on('exit', () => con.forEach((p) => { try { p.kill(); } catch (e) { /* đã tắt */ } }));

export async function moApp(thuMuc = GOC, cong = 0) {
  cong = cong || await congTrong();
  const p = spawn(process.execPath, [join(thuMuc, 'cong-cu', 'may-chu.js')], { env: { ...process.env, PORT: String(cong) }, stdio: ['ignore', 'pipe', 'ignore'] });
  con.add(p);
  await new Promise((r) => p.stdout.once('data', r));
  return { url: `http://127.0.0.1:${cong}/`, cong, tat: () => { p.kill(); con.delete(p); return W(400); } };
}

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => f && existsSync(f));

// kho: cổng của kho giả (kho-gia.mjs). Không ghi thì mọi lời gọi tới Firebase đều bị chặn, bộ thử không bao giờ đụng kho thật của gia đình.
export async function mayTinh({ kho = 9, them = [], hoSo = mkdtempSync(join(TAM, 'chrome-')), giuHoSo = false } = {}) {
  if (!CHROME) throw new Error('Không thấy Chrome. Đặt biến CHROME là đường dẫn tới chrome.exe');
  rmSync(join(hoSo, 'DevToolsActivePort'), { force: true });
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--mute-audio', '--ignore-certificate-errors', `--host-resolver-rules=MAP *.googleapis.com:443 127.0.0.1:${kho}`, '--user-data-dir=' + hoSo, ...them, 'about:blank'], { stdio: 'ignore' });
  con.add(p);
  const tat = new Promise((r) => p.once('exit', r));
  let dia = null;
  // Máy bận thì Chrome mở lâu, có lúc file này mới ghi được nửa chừng: phải đủ cả cổng lẫn đường dẫn
  for (let i = 0; i < 400 && !dia; i++) { await W(150); try { const [c, d] = readFileSync(join(hoSo, 'DevToolsActivePort'), 'utf8').split('\n'); if (c && /^\/devtools\/browser\/[\w-]{36}$/.test((d || '').trim())) dia = `ws://127.0.0.1:${c}${d.trim()}`; } catch (e) { /* chưa mở xong */ } }
  if (!dia) throw new Error('Đợi một phút mà Chrome chưa mở xong');
  const ws = new WebSocket(dia); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const cho = {}, nghe = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (cho[d.id]) { cho[d.id](d); delete cho[d.id]; } else if (nghe[d.sessionId]) nghe[d.sessionId](d); };
  const g = (method, params = {}, sessionId) => new Promise((r) => { cho[++id] = r; ws.send(JSON.stringify({ id, method, params, sessionId })); });

  async function may(ten, rong, cao, url, chung = false) {
    const ngan = chung ? {} : { browserContextId: (await g('Target.createBrowserContext')).result.browserContextId };
    const { targetId } = (await g('Target.createTarget', { url: 'about:blank', ...ngan })).result, { sessionId } = (await g('Target.attachToTarget', { targetId, flatten: true })).result;
    const loi = [], G = (m, q) => g(m, q, sessionId);
    nghe[sessionId] = (d) => {
      if (d.method === 'Runtime.exceptionThrown') loi.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') loi.push(d.params.args.map((a) => a.description || a.value).join(' '));
      else if (d.method === 'Page.javascriptDialogOpening') G('Page.handleJavaScriptDialog', { accept: true });
    };
    await G('Page.enable'); await G('Runtime.enable'); await G('Emulation.setFocusEmulationEnabled', { enabled: true });
    await G('Emulation.setDeviceMetricsOverride', { width: rong, height: cao, deviceScaleFactor: rong < 500 ? 2 : 1.25, mobile: false }); await G('Emulation.setScrollbarsHidden', { hidden: true });
    // js("return ...") chạy trong trang; doi("điều kiện") đợi tới khi đúng
    const js = async (e) => { const r = await G('Runtime.evaluate', { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(`${ten}: ${r.result.exceptionDetails.exception?.description || 'lỗi'} | ${e.slice(0, 100)}`); return r.result?.result?.value; };
    const doi = async (e, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await js('return ' + e)) return true; } catch (x) { /* trang đang đổi */ } await W(120); } return false; };
    const anh = async (f) => { await W(300); const d = (await G('Page.captureScreenshot', { format: 'png' })).result.data; if (f) writeFileSync(join(TAM, f), Buffer.from(d, 'base64')); return d; };
    return {
      ten, loi, js, doi, G, chup: anh,
      // Xong thì đóng, bộ thử mở nhiều màn mà để cả đó là máy hết bộ nhớ
      dong: () => g(chung ? 'Target.closeTarget' : 'Target.disposeBrowserContext', chung ? { targetId } : ngan),
      mo: async (duoi = '') => { await G('Page.navigate', { url: 'about:blank' }); await W(100); await G('Page.navigate', { url: url + duoi }); await doi(`!!document.querySelector('#man > :not(.dang-mo)')`, 15000); await W(350); },
      kho: (dl) => js(`localStorage.setItem('hoctot.v1',${JSON.stringify(JSON.stringify({ phienBan: 1, ten: 'Minh', ...dl }))})`),
      nut: (t) => js(`const e=[...document.querySelectorAll('button,a')].find(b=>b.textContent.trim().includes(${JSON.stringify(t)})&&b.getBoundingClientRect().width);if(!e)throw new Error('không thấy nút '+${JSON.stringify(t)});e.click();`),
      dien: (s, v) => js(`const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}));`),
      cham: async () => { for (const type of ['mousePressed', 'mouseReleased']) await G('Input.dispatchMouseEvent', { type, x: 5, y: 5, button: 'left', clickCount: 1 }); },
      ma: (so) => js(`for(const x of ${JSON.stringify(so)})[...document.querySelectorAll('.phim')].find(b=>b.textContent===x).click()`),
      chu: () => js('return document.body.innerText'),
      // phần tử lòi ra ngoài mép màn hình, hoặc chữ lạ kiểu undefined
      tran: () => js(`const r=[];document.querySelectorAll('body *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.left<-1)&&!e.closest('svg')&&!e.closest('.ban-do')&&!e.closest('.canh')&&!(e.closest('details:not([open])')&&!e.closest('summary')))r.push(e.className||e.tagName)});return r.slice(0,4).join(',')+((document.body.innerText.match(/\\b(null|undefined|NaN)\\b|\\[object/)||[''])[0])`),
    };
  }
  return { may, hoSo, dong: async () => { g('Browser.close'); await Promise.race([tat, W(4000)]); p.kill(); con.delete(p); await W(300); if (!giuHoSo) try { rmSync(hoSo, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { /* thư mục tạm, để máy tự dọn */ } } };
}
