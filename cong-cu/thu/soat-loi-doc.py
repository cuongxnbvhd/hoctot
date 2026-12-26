# SO LỜI VIẾT VỚI LỜI MÁY SẼ ĐỌC: máy tự đổi chữ nào thành chữ khác (viết tắt, chữ cái lẻ...) thì in ra để sửa lời viết.
# Chạy bằng python của bộ giọng đọc (chay.mjs tự gọi).
import re, json
from pathlib import Path
from vieneu_utils.phonemize_text import _get_normalizer
CACH_DOC = {'x': 'ích', 'y': 'y', 'b': 'bê', 'c': 'xê', 'd': 'đê', 'f': 'ép', 'g': 'giê', 'h': 'hát', 'm': 'mờ', 'n': 'nờ', 'o': 'ô'}          # giống tao-giong.py
goc = Path(__file__).resolve().parents[2]/'noi-dung'; n = _get_normalizer(CACH_DOC); dem = khac = 0
tach = lambda s: re.findall(r'[^\W\d_]+|\d+|<[^>]+>', s.lower())
for f in sorted(goc.glob('*/lop-*/*.json')):
    for y in json.loads(f.read_text(encoding='utf8'))['y']:
        for nh in y['giang']:
            for k in ('noi', 'dap', 'khen', 'khen_lai', 'sua'):
                v = nh.get(k)
                for s in (v if isinstance(v, list) else [v]):
                    if not s: continue
                    dem += 1; r = n.normalize(s)
                    if tach(r) != [CACH_DOC.get(t, t) for t in tach(s)]: khac += 1; print(' -', f.stem, '|', s, '->', r)
print(dem, 'câu,', khac, 'câu đọc khác chữ viết')
