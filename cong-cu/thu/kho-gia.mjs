// KHO GIẢ giống Firebase, chỉ chạy trong máy: kiểm chặt đường dẫn, thẻ đăng nhập, kiểu dữ liệu và luật "chỉ xem được của nhà mình".
// Chỉnh K.hong = true (mất mạng), K.chuaLuat = true (quên dán luật); K.docs là dữ liệu đã nhận.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { join } from 'node:path';
import { TAM } from './dk.mjs';

export const DU_AN = 'du-an-thu', KHOA = 'khoa-thu';
export const TK = { 'giadinh@vidu.test': { mk: 'thu-matkhau-1', uid: 'uidA' }, 'nhakhac@vidu.test': { mk: 'thu-matkhau-2', uid: 'uidB' } };

// Chứng chỉ tự ký cho máy chủ giả: tạo một lần trong thư mục tạm, không cất vào dự án
function chungChi() {
  const k = join(TAM, 'gia.key'), c = join(TAM, 'gia.crt');
  if (!existsSync(c)) {
    const o = ['C:/Program Files/Git/usr/bin/openssl.exe', 'C:/Program Files/Git/mingw64/bin/openssl.exe'].find(existsSync) || 'openssl';
    execFileSync(o, ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '3650', '-subj', '/CN=gia', '-keyout', k, '-out', c], { stdio: 'ignore' });
  }
  return { key: readFileSync(k), cert: readFileSync(c) };
}

export async function moKhoGia() {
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
        const m = new RegExp(`^/v1/projects/${DU_AN}/databases/\\(default\\)/documents/giaDinh/([^/]+)/may(?:/([^/]+))?$`).exec(decodeURIComponent(u.pathname)); if (!m) return loi(404, 'x', 'NOT_FOUND');
        const uid = K.the.get((q.headers.authorization || '').replace('Bearer ', '')); if (!uid || uid !== m[1] || K.chuaLuat) return loi(403, 'Missing or insufficient permissions.', 'PERMISSION_DENIED');
        if (q.method === 'PATCH' && m[2]) { const j = JSON.parse(b); for (const v of Object.values(j.fields)) if (typeof v.stringValue !== 'string') return loi(400, 'kiểu dữ liệu sai', 'INVALID_ARGUMENT'); const d = { name: u.pathname.slice(4), fields: j.fields, updateTime: new Date().toISOString() }; K.docs.set(uid + '/' + m[2], d); return tra(200, d); }
        if (q.method === 'GET' && !m[2]) { const ds = [...K.docs].filter(([k]) => k.startsWith(uid + '/')).map(([, d]) => d); return tra(200, ds.length ? { documents: ds } : {}); }
      }
      loi(404, 'KHONG_CO', 'NOT_FOUND');
    });
  });
  await new Promise((r) => sv.listen(0, '127.0.0.1', r));
  return { K, cong: sv.address().port, tat: () => { sv.closeAllConnections(); sv.close(); } };
}
