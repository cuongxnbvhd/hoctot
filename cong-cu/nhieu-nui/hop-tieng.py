# HỢP SỔ TIẾNG khi gộp một núi làm ở nhánh riêng. Giữ mọi câu của cả hai bên, kể cả giọng đọc mẫu môn Tiếng Anh (mục "mau"); câu có ở gốc mà một bên đã bỏ thì bỏ.
#   python cong-cu/nhieu-nui/hop-tieng.py <mã commit gốc> HEAD MERGE_HEAD <sổ của môn> [--thu]
#   sổ của môn: noi-dung/am-thanh/toan.json, van.json hay anh.json. Có --thu thì chỉ đếm, không ghi.
# Gọi ở gốc kho, giữa lúc "git merge --no-commit" đang vướng.
import json, os, re, subprocess, sys
if len(sys.argv) < 5: sys.exit('Gọi: hop-tieng.py <mã commit gốc> HEAD MERGE_HEAD noi-dung/am-thanh/<môn>.json [--thu]')
goc, ta, ho, P = sys.argv[1:5]
P = P.replace(os.sep, '/')
if not re.fullmatch(r'noi-dung/am-thanh/[a-z]+\.json', P): sys.exit(f'sổ tiếng phải là noi-dung/am-thanh/<môn>.json, không phải {P}')
git = lambda *a: subprocess.run(['git', *a], capture_output=True, check=True).stdout.decode('utf-8')
doc = lambda r: json.loads(git('show', f'{r}:{P}'))
tep = lambda r: set(git('ls-tree', '-r', '--name-only', r, P[:-5]).split())
g, t, h = doc(goc), doc(ta), doc(ho)
for k in t:
    if k not in ('loi', 'nhip', 'mau') and t[k] != h.get(k): sys.exit(f'khác nhau ở {k}: {t[k]} / {h.get(k)}')
ts = tep(ta) | tep(ho); ra = dict(t)
for muc in ('loi', 'mau'):
    G, T, H = (x.get(muc, {}) for x in (g, t, h)); hop, khac = {}, 0
    if not T and not H: continue
    for k, v in list(T.items()) + [(k, v) for k, v in H.items() if k not in T]:
        if k in G and (k not in T or k not in H): continue
        khac += k in T and k in H and T[k] != H[k]
        hop[k] = v
    thieu = [f for f in (v['f'] if muc == 'loi' else v for v in hop.values()) if 'noi-dung/am-thanh/' + f not in ts]
    print(f"{P}, mục {muc}: gốc {len(G)}, ta {len(T)}, họ {len(H)}, hợp {len(hop)}; cùng câu khác số đo {khac} (lấy của ta); thiếu file {len(thieu)}")
    ra[muc] = hop
if '--thu' not in sys.argv:
    open(P, 'w', encoding='utf-8', newline='\n').write(json.dumps(ra, ensure_ascii=False, indent=0) + '\n')
