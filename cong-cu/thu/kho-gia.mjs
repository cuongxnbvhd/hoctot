// KHO GIẢ giống Firebase, chỉ chạy trong máy: kiểm chặt đường dẫn, thẻ đăng nhập, kiểu dữ liệu và luật "chỉ xem được của nhà mình".
// Chỉnh K.hong = true (mất mạng), K.chuaLuat = true (quên dán luật); K.docs là dữ liệu đã nhận: tiến độ ở "uid/máy", ảnh và nhận xét bài viết ở "bai:uid/mã", "cham:uid/mã".
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { join } from 'node:path';
import { GOC, TAM, mayTinh, moApp } from './dk.mjs';

const DU_AN = 'du-an-thu', KHOA = 'khoa-thu';
const TK = { 'giadinh@vidu.test': { mk: 'thu-matkhau-1', uid: 'uidA' }, 'nhakhac@vidu.test': { mk: 'thu-matkhau-2', uid: 'uidB' } };

// Chứng chỉ tự ký cho máy chủ giả: tạo một lần trong thư mục tạm, không cất vào dự án
function chungChi() {
  const k = join(TAM, 'gia.key'), c = join(TAM, 'gia.crt');
  if (!existsSync(c)) {
    const o = ['C:/Program Files/Git/usr/bin/openssl.exe', 'C:/Program Files/Git/mingw64/bin/openssl.exe'].find(existsSync) || 'openssl';
    execFileSync(o, ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '3650', '-subj', '/CN=gia', '-keyout', k, '-out', c], { stdio: 'ignore' });
  }
  return { key: readFileSync(k), cert: readFileSync(c) };
}

async function moKhoGia() {
  const K = { nk: [], hong: false, chuaLuat: false, docs: new Map(), the: new Map(), lamMoi: new Map(), dem: 0 };
  const sv = createServer(chungChi(), (q, r) => {
    let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => {
      const u = new URL(q.url, 'https://' + q.headers.host), cors = { 'Access-Control-Allow-Origin': q.headers.origin || '*', 'Access-Control-Allow-Methods': 'DELETE,GET,HEAD,OPTIONS,PATCH,POST,PUT', 'Access-Control-Allow-Headers': q.headers['access-control-request-headers'] || '' };
      const tra = (m, o) => { r.writeHead(m, { ...cors, 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); }, loi = (m, message, status) => tra(m, { error: { code: m, message, status } });
      if (K.hong) return q.socket.destroy();
      if (q.method === 'OPTIONS') return tra(200, {});
      K.nk.push(`${q.method} ${u.host}${u.pathname}`);
      const cap = (uid) => { const i = 'the' + (++K.dem), l = 'lm' + K.dem; K.the.set(i, uid); K.lamMoi.set(l, uid); return [i, l]; };
      if (u.host === 'identitytoolkit.googleapis.com' && u.searchParams.get('key') === KHOA) {
        const j = JSON.parse(b);
        if (u.pathname === '/v1/accounts:signInWithPassword') { const t = TK[j.email]; if (!t || t.mk !== j.password || !j.returnSecureToken) return loi(400, 'INVALID_LOGIN_CREDENTIALS'); const [i, l] = cap(t.uid); return tra(200, { localId: t.uid, email: j.email, idToken: i, refreshToken: l, expiresIn: '3600' }); }
        if (u.pathname === '/v1/accounts:sendOobCode') return tra(200, { email: j.email });
      }
      if (u.host === 'securetoken.googleapis.com' && u.pathname === '/v1/token') { const f = new URLSearchParams(b), uid = K.lamMoi.get(f.get('refresh_token')); if (!uid || f.get('grant_type') !== 'refresh_token') return loi(400, 'INVALID_REFRESH_TOKEN'); const [i, l] = cap(uid); return tra(200, { id_token: i, refresh_token: l, expires_in: '3600' }); }
      if (u.host === 'firestore.googleapis.com') {
        const duong = decodeURIComponent(u.pathname), uid = K.the.get((q.headers.authorization || '').replace('Bearer ', '')), tep = (s) => new RegExp(`^projects/${DU_AN}/databases/\\(default\\)/documents/giaDinh/([^/]+)/(may|bai|cham|sach)(?:/([^/]+))?$`).exec(s), khoa = (t) => (t[2] === 'may' ? '' : t[2] + ':') + t[1] + '/' + t[3];
        if (q.method === 'POST' && duong === `/v1/projects/${DU_AN}/databases/(default)/documents:batchGet`) {
          const ds = JSON.parse(b).documents.map((n) => [n, tep(n)]); if (ds.some(([, t]) => !t || !t[3])) return loi(400, 'đường dẫn sai', 'INVALID_ARGUMENT'); if (!uid || K.chuaLuat || ds.some(([, t]) => t[1] !== uid)) return loi(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
          return tra(200, ds.map(([n, t]) => (K.docs.has(khoa(t)) ? { found: K.docs.get(khoa(t)) } : { missing: n })));
        }
        const m = tep(duong.slice(4)); if (!m) return loi(404, 'x', 'NOT_FOUND'); if (!uid || uid !== m[1] || K.chuaLuat) return loi(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
        if (q.method === 'PATCH' && m[3]) { if (b.length > 1048576) return loi(400, 'tệp quá 1 MB', 'INVALID_ARGUMENT'); const j = JSON.parse(b); for (const v of Object.values(j.fields)) if (typeof v.stringValue !== 'string') return loi(400, 'kiểu dữ liệu sai', 'INVALID_ARGUMENT'); const d = { name: u.pathname.slice(4), fields: j.fields, updateTime: new Date().toISOString() }; K.docs.set(khoa(m), d); return tra(200, d); }
        if (q.method === 'GET' && m[3]) return K.docs.has(khoa(m)) ? tra(200, K.docs.get(khoa(m))) : loi(404, 'chưa có', 'NOT_FOUND');
        if (q.method === 'GET' && m[2] === 'may') { const ds = [...K.docs].filter(([k]) => k.startsWith(uid + '/')).map(([, d]) => d); return tra(200, ds.length ? { documents: ds } : {}); }
      }
      loi(404, 'KHONG_CO', 'NOT_FOUND');
    });
  });
  await new Promise((r) => sv.listen(0, '127.0.0.1', r));
  return { K, cong: sv.address().port, tat: () => { sv.closeAllConnections(); sv.close(); } };
}

// Bản sao của app đã trỏ sang kho giả, kèm Chrome nối vào kho ấy. Dùng xong gọi dong(). Tiếng nặng nên không chép, trừ các file ghi trong tep
export async function moNhaGia(tep = []) {
  const sao = mkdtempSync(join(TAM, 'xa-')), ch = join(sao, 'app', 'cau-hinh.js');
  for (const f of ['app', 'noi-dung', 'hinh', 'cong-cu', 'index.html', 'manifest.webmanifest', 'package.json']) cpSync(join(GOC, f), join(sao, f), { recursive: true, filter: (x) => !x.endsWith('.mp3') || tep.some((t) => x.replace(/\\/g, '/').endsWith(t)) });
  const moi = readFileSync(ch, 'utf8').replace(/(duAn:\s*)'[^']*'/, `$1'${DU_AN}'`).replace(/(khoa:\s*)'[^']*'/, `$1'${KHOA}'`);
  if (!moi.includes(DU_AN) || !moi.includes(KHOA)) throw new Error('không đổi được cau-hinh.js sang kho giả');
  writeFileSync(ch, moi);
  const { K, cong, tat } = await moKhoGia(), app = await moApp(sao), c = await mayTinh({ kho: cong });
  return { K, c, url: app.url, dong: async () => { await c.dong(); await app.tat(); tat(); rmSync(sao, { recursive: true, force: true }); } };
}
