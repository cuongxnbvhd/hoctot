# SOÁT TỪNG FILE TIẾNG: mở được không, dài đúng không, vỡ tiếng, lặng giữa câu, độ to, nhịp đọc, mốc câu.
# Chạy bằng python của bộ giọng đọc (chay.mjs tự gọi). Dòng nào in ra thì nghe lại câu đó, chưa ưng thì Tao-giong.cmd --lai "đoạn chữ"
import json, numpy as np, soundfile as sf
from pathlib import Path
kho = Path(__file__).resolve().parents[2]/'noi-dung'/'am-thanh'; loi = {}; mau = {}; xau = 0; nh = []; to = []
for f in kho.glob('*.json'): s = json.loads(f.read_text(encoding='utf8')); loi.update(s['loi']); mau.update(s.get('mau', {}))
nang = lambda t: 300 + (480 if t[-1] in '.?!…' else 230 if t[-1] in ',;:' else 0)
for s, v in loi.items():
    a, hz = sf.read(kho/v['f'], dtype='float32'); k = hz//100; n = len(a)//k; r = np.sqrt((a[:n*k].reshape(n, k)**2).mean(1)); im = r < 0.006
    best = c = 0
    for x in im: c = c+1 if x else 0; best = max(best, c)
    db = 20*np.log10(np.sqrt((a[abs(a) > .01]**2).mean())); dai = len(a)/hz; tl = dai*1000/sum(map(nang, s.split())); cau = sum(t[-1] in '.?!…' for t in s.split()[:-1])
    e = []
    if abs(dai-v['d']) > .15: e.append(f'dài {dai:.2f} khác sổ {v["d"]}')
    if abs(a).max() >= .999: e.append('vỡ tiếng')
    if best > 130: e.append(f'lặng {best/100:.2f}s')
    if any(y[1] <= x[1] or y[0] <= x[0] for x, y in zip(v['m'], v['m'][1:])) or any(m[1] >= dai for m in v['m']): e.append('mốc sai thứ tự')
    if len(v['m']) < cau: e.append(f'mốc {len(v["m"])}/{cau} câu')
    nh.append(tl); to.append(db); v['_'] = (e, tl, s)
g = np.median(nh)
for v in loi.values():
    e, tl, s = v['_']
    if not .78 <= tl/g <= 1.28: e.append(f'nhịp {tl/g:.2f}')
    if e: xau += 1; print(' -', '; '.join(e), '|', s[:70])
# Câu mẫu, từ mới tiếng Anh: sổ không ghi độ dài, nên so độ dài với số chữ cái
for s, f in mau.items():
    a, hz = sf.read(kho/f, dtype='float32'); k = hz//100; n = len(a)//k; co = np.nonzero(np.sqrt((a[:n*k].reshape(n, k)**2).mean(1)) > 0.006)[0]; dai = (co[-1]-co[0]+1)/100 if len(co) else 0; e = []
    if not .16+.03*len(s) <= dai <= .9+.13*len(s): e.append(f'dài {dai:.2f}s')
    if abs(a).max() >= .999: e.append('vỡ tiếng')
    if len(co) and max(np.diff(co), default=0) > 110: e.append(f'lặng {max(np.diff(co))/100:.2f}s')
    if e: xau += 1; print(' -', '; '.join(e), '| câu mẫu:', s[:70])
print(f"{len(nh)} lời giảng, {len(mau)} câu mẫu, có điều cần xem: {xau}; nhịp giữa {g:.2f}, độ to {min(to):.1f} đến {max(to):.1f} dB")
