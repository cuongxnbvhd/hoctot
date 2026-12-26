# TẠO TIẾNG CHO BÀI GIẢNG: đọc mọi lời giảng trong noi-dung/, câu nào chưa có tiếng hoặc vừa sửa lời thì đọc câu đó.
#   Tao-giong.cmd            đọc mọi câu còn thiếu
#   Tao-giong.cmd ps1 ps2    chỉ làm các chặng này
#   Tao-giong.cmd --lai "Bằng nhau chằn chặn"    đọc lại các câu có đoạn chữ đó (khi nghe chưa ưng)
# Giọng của từng môn ghi ở "giong" trong noi-dung/mon.json. Bộ giọng: VieNeu-TTS v3 Turbo (Apache-2.0).
import hashlib, json, os, re, sys, time
from pathlib import Path
import lameenc, numpy as np, soxr

GOC = Path(__file__).resolve().parent.parent / 'noi-dung'
CACH_DOC = {'x': 'ích', 'y': 'y', 'b': 'bê', 'c': 'xê', 'd': 'đê', 'f': 'ép', 'g': 'giê', 'h': 'hát', 'm': 'mờ', 'n': 'nờ', 'o': 'ô'}            # chữ cái đứng một mình thì đọc thế nào
HZ, RA = 48000, 24000                        # giọng gốc không có gì trên 12 kHz nên lưu ở 24000 là đủ
doc = lambda p: json.loads(p.read_text(encoding='utf8'))

def cac_loi(bai):
    for y in bai['y']:
        for n in y['giang']:
            for k in ('noi', 'dap', 'khen', 'khen_lai', 'sua'):
                v = n.get(k)
                for s in (v if isinstance(v, list) else [v]):
                    if s: yield s

def lang(a, nguong=0.006):
    """Các quãng lặng (đầu, cuối) tính theo phần trăm giây"""
    k = HZ // 100; n = len(a) // k; im = np.sqrt((a[:n * k].reshape(n, k) ** 2).mean(1)) < nguong; ra, i = [], 0
    while i < n:
        if im[i]:
            j = i
            while j < n and im[j]: j += 1
            ra.append((i, j)); i = j
        else: i += 1
    return ra, n

def gon(a):
    """Cắt lặng hai đầu, nới quãng nghỉ giữa các câu cho giống người đang giảng, chỉnh độ to đều nhau"""
    ds, n = lang(a); k = HZ // 100
    dau = ds[0][1] if ds and ds[0][0] == 0 else 0; cuoi = ds[-1][0] if ds and ds[-1][1] == n else n
    a = a[max(0, dau - 4) * k:min(n, cuoi + 12) * k]
    ds, n = lang(a); ra, tu = [], 0
    for i, j in ds:
        if i > 0 and j < n and 16 <= j - i < 70: g = (i + j) // 2 * k; ra += [a[tu:g], np.zeros(int(HZ * 0.28), np.float32)]; tu = g
    a = np.concatenate(ra + [a[tu:]])
    to = np.abs(a) > 0.01; a = a * (0.11 / max(1e-4, np.sqrt((a[to] ** 2).mean())))
    return a * min(1, 0.95 / np.abs(a).max())

nang = lambda t: 300 + (480 if t[-1] in '.?!…' else 230 if t[-1] in ',;:' else 0)       # giống app/giong-noi.js

def moc(loi, a):
    """Mỗi câu bắt đầu ở giây thứ mấy, để chữ chạy khớp với lời"""
    tu = loi.split(); tong = sum(map(nang, tu)); d = len(a) / HZ; ds = [(i / 100, j / 100) for i, j in lang(a)[0] if j - i >= 25 and i > 0 and j / 100 < d - 0.05]
    cau, c = [], 0
    for k, t in enumerate(tu[:-1]):
        c += nang(t)
        if t[-1] in '.?!…': cau.append((k + 1, c / tong * d))
    # ghép lần lượt câu với quãng lặng gần nhất, được bỏ qua câu nếu không thấy chỗ nghỉ
    A, B = len(cau), len(ds); tot = {(0, 0): (0, [])}
    for x in range(A + 1):
        for z in range(B + 1):
            if (x, z) not in tot: continue
            g, r = tot[x, z]
            moi = [((x, z + 1), g, r)] if z < B else []
            if x < A: moi.append(((x + 1, z), g + 0.9, r))
            if x < A and z < B: moi.append(((x + 1, z + 1), g + abs(ds[z][1] - cau[x][1]) - 0.3 * min(1, ds[z][1] - ds[z][0]), r + [[cau[x][0], round(ds[z][1], 2)]]))
            for kk, gg, rr in moi:
                if kk not in tot or gg < tot[kk][0]: tot[kk] = (gg, rr)
    return tot[A, B][1]

KBPS = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]     # MPEG-2 lớp III

def mp3(a):
    """Nén co giãn theo lời (khoảng 34 kbps, nhẹ hơn nén đều 56 kbps chừng 40%, chủ dự án chốt ngày 26/12/2026)"""
    a = soxr.resample(a, HZ, RA); e = lameenc.Encoder(); e.set_in_sample_rate(RA); e.set_out_sample_rate(RA); e.set_channels(1); e.set_quality(2); e.silence(); e.set_vbr(4); e.set_vbr_quality(7)
    return ghi_dai(bytes(e.encode((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()) + e.flush()))

def ghi_dai(b):
    """Nén co giãn thì trình duyệt không tự tính được độ dài, chữ sẽ chạy lệch lời. Thêm khung Xing ở đầu: số khung, số byte, bảng vị trí"""
    vt, i = [], 0
    while i + 4 <= len(b):
        if b[i] != 0xFF or b[i + 1] & 0xFE != 0xF2 or b[i + 2] >> 2 & 3 != 1: raise ValueError(f'khung mp3 lạ ở byte {i}')
        vt.append(i); i += 3 * KBPS[b[i + 2] >> 4] + (b[i + 2] >> 1 & 1)
    if i != len(b): raise ValueError('mp3 đứt ở cuối')
    dau = bytes([0xFF, 0xF3, 0x84, b[3]]) + bytes(9); tong = len(b) + 192          # khung 64 kbps dài 192 byte
    bang = bytes(min(255, (192 + vt[k * len(vt) // 100]) * 256 // tong) for k in range(100))
    return (dau + b'Xing' + (7).to_bytes(4, 'big') + len(vt).to_bytes(4, 'big') + tong.to_bytes(4, 'big') + bang).ljust(192, b'\0') + b

def main():
    ts = sys.argv[1:]; lai = ts[ts.index('--lai') + 1] if '--lai' in ts else None
    chi = [t for t in ts if t not in ('--lai', lai)]; tts = None; so = 0
    for mon in doc(GOC / 'mon.json'):
        if not mon.get('giong'): continue
        kho = GOC / 'am-thanh'; (kho / mon['id']).mkdir(parents=True, exist_ok=True); ds_file = kho / f"{mon['id']}.json"
        ds = doc(ds_file) if ds_file.exists() else {}; loi_cu = ds.get('loi', {}) if ds.get('giong') == mon['giong'] else {}
        dung, can = set(), []
        for m in doc(GOC / mon['thu_muc'] / 'muc-luc.json')['mach']:
            for c in m['chang']:
                for s in cac_loi(doc(GOC / mon['thu_muc'] / c['file'])):
                    if s in dung: continue
                    dung.add(s); co = s in loi_cu and (kho / loi_cu[s]['f']).exists()
                    if (lai and lai in s) or (not lai and not co and (not chi or c['id'] in chi)): can.append(s)
        moi = {s: v for s, v in loi_cu.items() if s in dung and (kho / v['f']).exists()}
        print(f"{mon['ten']}, giọng {mon['giong']}: cần đọc {len(can)} câu, đã có {len(moi)} câu", flush=True)
        if can and tts is None:
            from vieneu import Vieneu
            tts = Vieneu()
        def noi(s): return np.asarray(tts.infer(s, voice=mon['giong'], text_overrides=CACH_DOC), dtype=np.float32)
        ti = lambda s, a: len(a) / HZ * 1000 / sum(map(nang, s.split()))
        ban = {}
        for i, s in enumerate(can): t = time.time(); ban[s] = noi(s); print(f'  {i + 1}/{len(can)}  {len(ban[s]) / HZ:.1f}s tiếng, mất {time.time() - t:.0f}s  {s[:60]}', flush=True)
        # Câu dài ngắn bất thường so với nhịp chung thường là đọc sót hoặc đọc thừa: đọc lại, lấy bản gần nhịp chung nhất
        chung = float(np.median([ti(s, a) for s, a in ban.items()])) if len(ban) >= 8 else ds.get('nhip', 0.62)
        for s in can:
            for lan in range(4):
                r = ti(s, ban[s]) / chung
                if 0.78 <= r <= 1.28: break
                a = noi(s); print(f'  đọc lại (nhịp lệch {r:.2f}, bản mới {ti(s, a) / chung:.2f})  {s[:60]}', flush=True)
                if abs(ti(s, a) / chung - 1) < abs(r - 1): ban[s] = a
            else: print('  CẦN NGHE LẠI:', s, flush=True)
            a = gon(ban[s]); b = mp3(a); f = f"{mon['id']}/{hashlib.sha256(s.encode()).hexdigest()[:10]}.mp3"
            (kho / f).write_bytes(b); moi[s] = {'f': f, 'd': round(len(a) / HZ, 2), 'm': moc(s, a)}; so += 1
        ds_file.write_text(json.dumps({'giong': mon['giong'], 'nhip': round(chung, 3), 'loi': moi}, ensure_ascii=False, indent=0) + '\n', encoding='utf8')
        giu = {v['f'].split('/')[1] for v in moi.values()}
        for f in (kho / mon['id']).glob('*.mp3'):
            if re.fullmatch(r'[0-9a-f]{10}\.mp3', f.name) and f.name not in giu: f.unlink()      # tiếng của câu đã sửa hoặc đã bỏ
        print(f"Xong {mon['ten']}: {len(moi)} câu có tiếng, {sum(v['d'] for v in moi.values()) / 60:.1f} phút, {sum((kho / v['f']).stat().st_size for v in moi.values()) / 1e6:.1f} MB", flush=True)
    print(f'Đã đọc {so} câu.')

main()
