// FILE NÀY DO cong-cu/dong-goi.js TỰ TẠO RA. Muốn sửa thì sửa cong-cu/sw-mau.js.
// Lưu toàn bộ app vào máy để lần sau mở không cần mạng.
const BAN = '__BAN__';
const FILE = ['__FILE__'];      // [đường dẫn, dấu vân tay]
const KHO = 'hoc-tot-' + BAN;
const bam = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 16);

// Mỗi lúc tải 6 file, để máy cũ không bị nghẽn khi có nhiều file tiếng
const tungNhom = (ds, viec) => { let i = 0; const lam = async () => { while (i < ds.length) await viec(ds[i++]); }; return Promise.all(Array.from({ length: 6 }, lam)); };

// Tải bản mới: file nào không đổi thì lấy lại từ bản cũ. File tải về sai dấu vân tay thì bỏ cả lượt,
// app vẫn chạy bản cũ và lần sau tải lại, không bao giờ lẫn nửa cũ nửa mới.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(KHO).then((k) => tungNhom(FILE, async ([f, dau]) => {
    if (await k.match(f)) return;              // lần tải trước bị ngắt giữa chừng thì tải tiếp, không tải lại từ đầu
    const cu = await caches.match(f);
    if (cu && (await bam(await cu.clone().arrayBuffer())) === dau) { await k.put(f, cu); return; }
    const r = await fetch(f, { cache: 'reload' });
    if (!r.ok) throw new Error('Không tải được ' + f);
    const b = await r.arrayBuffer();
    if ((await bam(b)) !== dau) throw new Error('File chưa đồng bộ: ' + f);
    await k.put(f, new Response(b, { status: 200, headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/html' } }));
  })));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ds) => Promise.all(ds.filter((d) => d.startsWith('hoc-tot-') && d !== KHO).map((d) => caches.delete(d)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'dung-ban-moi') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(KHO).then(async (k) => (await k.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
