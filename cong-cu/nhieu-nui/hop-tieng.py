# HỢP SỔ TIẾNG khi gộp một núi làm ở nhánh riêng. Giữ mọi câu của cả hai bên; câu có ở gốc mà một bên đã bỏ thì bỏ.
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
    if k not in ('loi', 'nhip') and t[k] != h.get(k): sys.exit(f'khác nhau ở {k}: {t[k]} / {h.get(k)}')
loi, khac = {}, 0
for k, v in list(t['loi'].items()) + [(k, v) for k, v in h['loi'].items() if k not in t['loi']]:
    if k in g['loi'] and (k not in t['loi'] or k not in h['loi']): continue
    khac += k in t['loi'] and k in h['loi'] and t['loi'][k] != h['loi'][k]
    loi[k] = v
ts = tep(ta) | tep(ho); thieu = [v['f'] for v in loi.values() if 'noi-dung/am-thanh/' + v['f'] not in ts]
print(f"{P}: gốc {len(g['loi'])}, ta {len(t['loi'])}, họ {len(h['loi'])}, hợp {len(loi)}; cùng câu khác số đo {khac} (lấy của ta); thiếu file {len(thieu)}")
if '--thu' not in sys.argv:
    open(P, 'w', encoding='utf-8', newline='\n').write(json.dumps({**t, 'loi': loi}, ensure_ascii=False, indent=0) + '\n')
