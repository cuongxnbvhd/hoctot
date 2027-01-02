# TẠO TIẾNG CHO BÀI GIẢNG: đọc mọi lời giảng trong noi-dung/, câu nào chưa có tiếng hoặc vừa sửa lời thì đọc câu đó.
#   Tao-giong.cmd            đọc mọi câu còn thiếu
#   Tao-giong.cmd ps1 ps2    chỉ làm các chặng này
#   Tao-giong.cmd --lai "Bằng nhau chằn chặn"    đọc lại các câu có đoạn chữ đó (khi nghe chưa ưng)
# Giọng của từng môn ghi ở "giong" trong noi-dung/mon.json. Bộ giọng: VieNeu-TTS v3 Turbo (Apache-2.0).
# Môn Tiếng Anh có thêm câu mẫu, từ mới do người Anh đọc ("giong_mau": vai A, vai B), bộ giọng Kokoro-82M (Apache-2.0). Cách đọc từng chữ lấy ở cong-cu/tu-anh.json.
import hashlib, json, os, re, subprocess, sys, tempfile, time, wave
from pathlib import Path
import lameenc, numpy as np, soxr

GOC = Path(__file__).resolve().parent.parent / 'noi-dung'
CACH_DOC = {'x': 'ích', 'y': 'y', 'b': 'bê', 'c': 'xê', 'd': 'đê', 'f': 'ép', 'g': 'giê', 'h': 'hát', 'm': 'mờ', 'n': 'nờ', 'o': 'ô', 'p': 'pê', 's': 'ét'}            # chữ cái đứng một mình thì đọc thế nào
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

def mp3(a, hz=HZ):
    """Nén co giãn theo lời (khoảng 34 kbps, nhẹ hơn nén đều 56 kbps chừng 40%, chủ dự án chốt ngày 26/12/2026)"""
    a = soxr.resample(a, hz, RA) if hz != RA else a; e = lameenc.Encoder(); e.set_in_sample_rate(RA); e.set_out_sample_rate(RA); e.set_channels(1); e.set_quality(2); e.silence(); e.set_vbr(4); e.set_vbr_quality(7)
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

# ---------- Câu mẫu tiếng Anh ----------
MAU = Path(os.environ.get('GIONG_DOC', 'D:/Hoc-Tot-giong-doc')) / 'mo-hinh' / 'kokoro'; CC = Path(__file__).resolve().parent; HM = 24000
# Đọc trơ một chữ thì giọng hay nuốt mất âm đầu (picnic, uniform), nên cho đọc nối sau một câu mồi rồi cắt câu mồi đi
MOI = ['ənd ðə nˈɛkst wˈʌn. ', 'lˈɪsᵊn. ', 'nˈʌmbə wˈʌn. ']
KIEU = [(0, '.', 0.9), (0, '.', 1.0), (1, '.', 0.9), (1, '.', 0.8), (2, '.', 0.9), (2, '!', 1.0), (0, '!', 0.9)]      # từ lẻ đọc bảy kiểu rồi chọn bản máy nghe rõ nhất
THANG = (None, '', 0.92)                                                                                             # đọc thẳng, không mồi
KIEU_CAU = [(0, '', 0.92), (1, '', 0.92), (2, '', 0.88), THANG]                                                      # câu thì đọc một kiểu, máy nghe không ra mới đọc kiểu sau

# Bài nghe nhiều câu (từ 80 chữ trở lên, trong bài kiểm tra chỉ được nghe hai lần): đọc chậm hơn và nghỉ dài hơn giữa các câu, còn chừng 150 chữ một phút thay vì 185
DAI, KIEU_DAI, NGHI = 80, [(0, '', 0.8), (1, '', 0.8), (2, '', 0.8), (None, '', 0.8)], 0.3
def them_nghi(a):
    """Chỗ nào giọng đã lặng từ 0,18 giây trở lên (hết câu, dấu phẩy rõ) thì lặng thêm NGHI giây"""
    K = HM // 100; n = len(a) // K; im = np.sqrt((a[:n * K].reshape(n, K) ** 2).mean(1)) <= 0.004; ra, i, cat = [], 0, 0
    while i < n:
        j = i
        while j < n and im[j]: j += 1
        if j - i >= 18 and i > 0 and j < n: giua = (i + j) // 2 * K; ra += [a[cat:giua], np.zeros(int(HM * NGHI), np.float32)]; cat = giua
        i = max(j, i + 1)
    return np.concatenate([*ra, a[cat:]])

def bo_doc():
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 4; may = ort.InferenceSession(str(MAU / 'model.onnx'), o, providers=['CPUExecutionProvider'])
    so = doc(MAU / 'tokenizer.json')['model']['vocab']; giong = {}; moi = {}; K = HM // 100
    def tho(am, ten, toc):
        la = [c for c in am if c not in so]
        if la: raise ValueError(f'ký hiệu lạ {la} trong {am}')
        if ten not in giong: giong[ten] = np.fromfile(MAU / 'voices' / f'{ten}.bin', np.float32).reshape(-1, 1, 256)
        return may.run(None, {'input_ids': np.array([[0, *(so[c] for c in am), 0]], np.int64), 'style': giong[ten][len(am)], 'speed': np.array([toc], np.float32)})[0].reshape(-1)
    def to(a): n = len(a) // K; return np.sqrt((a[:n * K].reshape(n, K) ** 2).mean(1)) > 0.004      # từng khúc 10 mili giây có tiếng hay không
    def noi(am, ten, kieu):
        m, dau, toc = kieu; k = (m, ten, toc)
        if m is None: a = tho(am + dau, ten, toc); r = to(a); i = j = int(np.nonzero(r)[0][0]); return xong(a, r, i - 9, j)
        if k not in moi: moi[k] = int(np.nonzero(to(tho(MOI[m].strip(), ten, toc)))[0][-1])             # câu mồi đọc xong lúc nào
        a = tho(MOI[m] + am + dau, ten, toc); r = to(a); lang = []; i = 0
        while i < len(r):                                                                              # quãng lặng dài nhất quanh chỗ hết câu mồi
            j = i
            while j < len(r) and not r[j]: j += 1
            if j > i and j < len(r) and abs(i - moi[k]) < 45: lang.append((j - i, i, j))
            i = max(j, i + 1)
        if not lang or max(lang)[0] < 6: return None
        return xong(a, r, *max(lang)[1:])
    def xong(a, r, i, j):                                                                              # bỏ phần trước tiếng đầu, phần sau tiếng cuối
        cuoi = int(np.nonzero(r)[0][-1]); a = a[max(0, i + 1, j - 12) * K:(cuoi + 10) * K]
        a = a * min(4, 0.11 / max(1e-4, np.sqrt((a[np.abs(a) > 0.01] ** 2).mean())))                   # độ to đều nhau
        return np.concatenate([np.zeros(2400, np.float32), a * min(1, 0.95 / np.abs(a).max()), np.zeros(1200, np.float32)])
    return noi

def nghe(cac, ngu):
    """cac: danh sách tiếng. ngu: mọi câu máy được phép đoán, mỗi câu là [[chữ, cách đọc], ...]. Trả về [(chữ nghe ra, điểm), ...]"""
    chu = lambda ds: ' '.join(t for t, _ in ds if t != '-')
    the = {json.dumps([u for _, u in x]): x for x in reversed(ngu)}.values()                           # hai chữ đọc y như nhau thì giữ một
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); ten = []
        for i, a in enumerate(cac):
            b = soxr.resample(np.concatenate([np.zeros(7200, np.float32), a, np.zeros(7200, np.float32)]), HM, 16000); ten.append(f'{i}.wav')
            with wave.open(str(t / ten[-1]), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
        muc = '\n'.join('<item>' + ''.join(f'<token sapi:pron="{u}">{chu([[c, u]]) or "x"}</token>' for c, u in x) + '</item>' for x in the)
        (t / 'nguphap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<grammar version="1.0" xml:lang="en-US" root="goc" xmlns="http://www.w3.org/2001/06/grammar" xmlns:sapi="http://schemas.microsoft.com/Speech/2002/06/SRGSExtensions" sapi:alphabet="x-microsoft-ups" tag-format="semantics/1.0">\n<rule id="goc" scope="public"><one-of>' + muc + '</one-of></rule></grammar>', encoding='utf8')
        (t / 'ds.txt').write_text('\n'.join(ten), encoding='utf8')
        subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(CC / 'nghe-tu.ps1'), str(t)], check=True, capture_output=True)
        return [(x['c'], x['d']) for x in doc(t / 'ket-qua.json')]

def cau_mau(mon, chi, lai):
    """Đọc mọi câu mẫu, từ mới còn thiếu. Trả về {chữ: file}; tên file gắn với cả chữ lẫn phiên âm, nên sửa phiên âm là đọc lại"""
    kho = GOC / 'am-thanh'; vao = json.loads(subprocess.run(['node', str(CC / 'cau-mau.mjs')], check=True, stdout=subprocess.PIPE).stdout.decode('utf8')); ds = vao['ds']
    vai = dict(zip('AB', mon['giong_mau'])); dai_loi = lambda x: sum(len([1 for t, _ in v['ngu'] if t != '-']) for v in x['doan']) >= DAI; ten = lambda x: f"{mon['id']}/m{hashlib.sha256(json.dumps([x['c'], [[v['vai'], v['am']] for v in x['doan']], vai, MOI[0], *([KIEU_DAI, NGHI] if dai_loi(x) else [])], ensure_ascii=False).encode()).hexdigest()[:10]}.mp3"
    moi = {x['c']: ten(x) for x in ds if (kho / ten(x)).exists()}
    can = [x for x in ds if (lai and lai in x['c']) or (not lai and x['c'] not in moi and (not chi or not x['chang'] or x['chang'] in chi))]
    print(f"{mon['ten']}, câu mẫu giọng {', '.join(mon['giong_mau'])}: cần đọc {len(can)}, đã có {len(moi)}", flush=True)
    if not can: return moi, 0
    noi = bo_doc(); luu = lambda x, a: ((kho / ten(x)).write_bytes(mp3(a, HM)), moi.__setitem__(x['c'], ten(x))); chu = lambda ds: ' '.join(t for t, _ in ds if t != '-').lower(); la = []
    def chon(viec, ngu, kieu, het):      # viec: [(khoá, phiên âm, giọng, câu)]; đọc các kiểu, trả về {khoá: (điểm, tiếng, máy nghe ra gì)}. het: đọc hết các kiểu, không thì nghe ra rồi là thôi
        # Cắt câu mồi có lúc cắt lẹm cả chữ đầu ("Look! The parade..."), nên bản nào ngắn hơn hẳn bản đọc thẳng thì bỏ
        ra = {}; thang = {k: noi(am, g, THANG) for k, am, g, _ in viec}; dai = lambda a: len(a) - 0.35 * HM
        for lan in ([kieu] if het else [[k] for k in kieu]):
            con = [(k, noi(am, g, q), c, q) for k, am, g, c in viec if ra.get(k, (0,))[0] < 0.5 for q in lan]; con = [x[:3] for x in con if x[1] is not None and dai(x[1]) * x[3][2] > 0.8 * THANG[2] * dai(thang[x[0]])]
            for (k, a, c), (n, d) in zip(con, nghe([a for _, a, _ in con], ngu) if con else []):
                d = d if n.lower() == chu(c) else -d
                if k not in ra or d > ra[k][0]: ra[k] = (d, a, n)
        return {**{k: (-1, a, '') for k, a in thang.items()}, **ra}
    tu = [x for x in can if x['tu']]; ra = chon([(x['c'], x['doan'][0]['am'], vai['A'], x['doan'][0]['ngu']) for x in tu], [x['doan'][0]['ngu'] for x in tu] + vao['sotu'], KIEU, True)
    for x in tu:
        d, a, n = ra[x['c']]; luu(x, a); print(f"  từ {x['c']}: rõ {d:.2f}" if d > 0 else f"  CẦN NGHE LẠI từ: {x['c']} (máy nghe ra {n})", flush=True)
    cau = [x for x in can if not x['tu']]; ngu = [v['ngu'] for x in ds if not x['tu'] for v in x['doan']]
    for i in range(0, len(cau), 40):                                                                   # đọc tới đâu lưu tới đó, lỡ dừng giữa chừng thì lần sau đọc tiếp
        lo = cau[i:i + 40]; r = {}
        for nhom, kieu in (([x for x in lo if not dai_loi(x)], KIEU_CAU), ([x for x in lo if dai_loi(x)], KIEU_DAI)):
            if nhom: r.update(chon([((x['c'], j), v['am'], vai[v['vai']], v['ngu']) for x in nhom for j, v in enumerate(x['doan'])], ngu, kieu, False))
        la += [(*k, v[2]) for k, v in r.items() if v[0] < 0]
        for x in lo: luu(x, np.concatenate([a for j in range(len(x['doan'])) for a in (them_nghi(r[(x['c'], j)][1]) if dai_loi(x) else r[(x['c'], j)][1], np.zeros(int(HM * (0.6 if dai_loi(x) else 0.3)), np.float32))][:-1]))
        print(f'  đã đọc {i + len(lo)}/{len(cau)} câu', flush=True)
    for c, j, n in la: print(f'  câu máy nghe nhầm: {c!r} thành {n!r}, lượt lời thứ {j + 1}', flush=True)
    return moi, len(can)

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
        # Chữ tiếng Anh trong lời cô kẹp ngoặc vuông: "Đi với [he] thì..."
        def noi(s): return np.asarray(tts.infer(s.replace('[', '<en>').replace(']', '</en>'), voice=mon['giong'], text_overrides=CACH_DOC), dtype=np.float32)
        ti = lambda s, a: len(a) / HZ * 1000 / sum(map(nang, s.split()))
        nhip = ds.get('nhip', 0.62); mau = ds.get('mau', {})
        ghi = lambda: ds_file.write_text(json.dumps({'giong': mon['giong'], 'nhip': nhip, 'loi': moi, **({'mau': mau} if mau else {})}, ensure_ascii=False, indent=0) + '\n', encoding='utf8', newline='\n')
        for dau in range(0, len(can), 40):                                                             # xong bốn mươi câu lại ghi sổ một lần, lỡ dừng giữa chừng thì lần sau đọc tiếp
            lo = can[dau:dau + 40]; ban = {}
            for i, s in enumerate(lo): t = time.time(); ban[s] = noi(s); print(f'  {dau + i + 1}/{len(can)}  {len(ban[s]) / HZ:.1f}s tiếng, mất {time.time() - t:.0f}s  {s[:60]}', flush=True)
            # Câu dài ngắn bất thường so với nhịp chung thường là đọc sót hoặc đọc thừa: đọc lại, lấy bản gần nhịp chung nhất
            if len(ban) >= 8: nhip = round(float(np.median([ti(s, a) for s, a in ban.items()])), 3)
            for s in lo:
                for lan in range(4):
                    r = ti(s, ban[s]) / nhip
                    if 0.78 <= r <= 1.28: break
                    a = noi(s); print(f'  đọc lại (nhịp lệch {r:.2f}, bản mới {ti(s, a) / nhip:.2f})  {s[:60]}', flush=True)
                    if abs(ti(s, a) / nhip - 1) < abs(r - 1): ban[s] = a
                else: print('  CẦN NGHE LẠI:', s, flush=True)
                a = gon(ban[s]); b = mp3(a); f = f"{mon['id']}/{hashlib.sha256(s.encode()).hexdigest()[:10]}.mp3"
                (kho / f).write_bytes(b); moi[s] = {'f': f, 'd': round(len(a) / HZ, 2), 'm': moc(s, a)}; so += 1
            ghi()
        ghi()
        if mon.get('giong_mau'): mau, them = cau_mau(mon, chi, lai); so += them; ghi()
        giu = {v['f'].split('/')[1] for v in moi.values()} | {f.split('/')[1] for f in mau.values()}
        for f in (kho / mon['id']).glob('*.mp3'):
            if re.fullmatch(r'm?[0-9a-f]{10}\.mp3', f.name) and f.name not in giu: f.unlink()      # tiếng của câu đã sửa hoặc đã bỏ
        print(f"Xong {mon['ten']}: {len(moi)} câu có tiếng, {sum(v['d'] for v in moi.values()) / 60:.1f} phút, {sum((kho / v['f']).stat().st_size for v in moi.values()) / 1e6:.1f} MB", flush=True)
    print(f'Đã đọc {so} câu.')

main()
