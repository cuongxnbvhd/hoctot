# SOÁT PHIÊN ÂM tiếng Anh: so phiên âm mình ghi (thẻ từ và cong-cu/tu-anh.json) với một bộ đổi chữ có sẵn trên máy.
# Bộ ấy đọc kiểu Mỹ, nên chỗ Anh, Mỹ khác nhau đã bỏ qua: r cuối, o trong hot, a trong class, t trong water. Còn khác phụ âm, khác chỗ nhấn, khác hẳn nguyên âm thì in ra để tra lại từ điển Anh.
# Soát cả các từ chờ soạn ở cong-cu/tu-nui-anh.txt. Từ nào đã tra mà đúng thì thêm vào DA_TRA để lần sau khỏi in lại.
#   PYTHONUTF8=1 D:/Hoc-Tot-giong-doc/moi-truong/Scripts/python.exe cong-cu/thu/soat-phien-am.py [nv1 nv2]      không ghi chặng thì soát hết
import json, re, sys
from pathlib import Path
from sea_g2p import G2P

goc = Path(__file__).resolve().parents[2]; doc = lambda f: json.loads((goc/f).read_text(encoding='utf8')); chi = sys.argv[1:]
so = doc('cong-cu/tu-anh.json'); tu = {}
for m in doc('noi-dung/anh/muc-luc.json')['mach']:
    for c in m['chang']:
        if (goc/'noi-dung/anh'/c['file']).exists() and (not chi or c['id'] in chi):
            for y in doc('noi-dung/anh/' + c['file'])['y']:
                for n in y.get('giang', []): tu.update({t['c']: (t['am'].strip('/'), c['id']) for t in n.get('tu', [])})
for k, ds in so['bai'].items():
    if not chi or k in chi: tu.update({t: (a, 'bai ' + k) for t, a in ds.items()})
if not chi:
    for k in ('nen', 'khac'): tu.update({t: (a, k) for t, a in so[k].items()})
for d in (goc/'cong-cu/tu-nui-anh.txt').read_text(encoding='utf8').split('\n'):
    k, _, ds = d.partition(': ')
    if re.fullmatch(r'[a-z]+\d', k) and (not chi or k in chi): tu.update({m[1]: (m[2], k) for m in re.finditer(r'(?:^|; )([a-z ]+) /([^/]+)/', ds)})

NGUYEN = 'aeiouæɑɒɔəɜɪʊʌ'
def gon(s):
    s = s.replace(' ', '').replace('ˌ', '').replace('ɡ', 'g').replace('ɾ', 't').replace('ɝ', 'ɜːr').replace('ɚ', 'ər').replace('ɹ', 'r').replace('ᵻ', 'ɪ').replace('ɐ', 'ə').replace('oʊ', 'əʊ').replace('ɛ', 'e').replace('n̩', 'ən').replace('l̩', 'əl').replace('ʔ', 't')
    s = re.sub(r'əl(?=$|[^%sːˈ])' % NGUYEN, 'l', s); s = re.sub(r'ən(?=$|[tdsz])', 'n', s)              # table, important: có người ghi ə, có người bỏ
    s = re.sub(r'(ɪ|e|ʊ)ə(?=r?$|r?[^%s])' % NGUYEN, r'\1', s); s = re.sub(r'r(?=$|[^%sˈ])' % NGUYEN, '', s)      # r cuối không đọc; near, hair
    s = s.replace('ː', '').replace('nj', 'n').replace('tj', 't').replace('dj', 'd').replace('sj', 's')
    s = re.sub('[ɒɔɑ]', 'A', s); s = re.sub('[ɪi]', 'I', s); s = re.sub('[ʊu]', 'U', s); s = re.sub('[ɜə]', 'ə', s)
    k = s.find('ˈ'); nhan = len(re.findall('[%sAIU]+' % NGUYEN, s[:k])) if k >= 0 else 0                # dấu nhấn ở âm tiết thứ mấy
    return s.replace('ˈ', ''), nhan

DA_TRA = set('''subject, mooncake, expensive, online, free time, hang out, you're, because, enjoy, interested, than, interesting, january, february, your, a, an, what, run, live, close, grandmother, grandfather, hang, grandparent, vietnam, use, thirteen, weekend, from, of, what's, laboratory, library, midterm, portrait, musical instrument, marathon, welcome, container, environment, pick up, volunteer, experience, hurry, vitamin, ancient, kangaroo, carbon footprint, endangered species, social network, translate, experiment, z, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, thirteenth, fourteenth, fifteenth, sixteenth, congratulations, except, example'''.split(', '))      # khác kiểu Anh với kiểu Mỹ, hay chữ có hai cách đọc
g = G2P(); la = 0
for t, (a, o) in tu.items():
    b = g.convert(f'<en>{t}</en>').strip(); (x, n), (y, m) = gon(a), gon(b)
    yeu = str.maketrans({'ə': '', 'I': '', 'æ': 'A', 'e': 'E'})                                          # nguyên âm lướt hai bên hay ghi khác nhau
    if x == y and n == m: continue
    khac = [] if x.translate(yeu) == y.translate(yeu) else ['âm']
    if n != m: khac.append('chỗ nhấn')
    if khac and t not in DA_TRA: la += 1; print(f" - {o}: {t}  mình ghi /{a}/  máy đọc /{b}/  khác {', '.join(khac)}")
print(f'{len(tu)} từ, {la} từ cần tra lại')
