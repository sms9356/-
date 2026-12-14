# 자판기 심부름(vend) v5.1 — 렌더 → 게임용 WebP(데이터 URI) → vend_assets.js
import os, io, json, base64, re
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'render'); W = os.path.join(H, 'web'); os.makedirs(W, exist_ok=True)
ODD = 'C:/Users/sms93/bujang-toegun/art/odd/out'
def uri(im, name, q=86, lossless=False):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, lossless=lossless); open(os.path.join(W, name + '.webp'), 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def bbox(im, t=6):
    a = im.split()[3].point(lambda v: 255 if v > t else 0); return a.getbbox()
src = open(os.path.join(H, 'vend_data.js'), encoding='utf-8').read()
ROWS = re.findall(r"\['(D\d{3})', '([^']+)', '(\w+)', (\d+), '(\w+)'", src)
CT = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r"(\w+): \{ label: '[^']+', w: (\d+), h: (\d+)", src)}
IMG = {'drink': {}, 'coin': {}, 'vm': {}, 'bg': {}}; META = {'drink': {}, 'vm': {}}
for did, name, cat, price, ct in ROWS:
    im = Image.open(os.path.join(R, did + '.png')).convert('RGBA'); im = im.crop(bbox(im))
    th = CT[ct][1] * 2; tw = round(im.width * th / im.height)
    IMG['drink'][did] = uri(im.resize((tw, th), Image.LANCZOS), did.lower(), 88); META['drink'][did] = [round(tw / 2, 1), CT[ct][1]]
for v in (100, 500):
    im = Image.open(os.path.join(R, 'coin_%d.png' % v)).convert('RGBA'); S = im.width
    mk = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(mk).ellipse([6, 6, S * 4 - 6, S * 4 - 6], fill=255); mk = mk.resize((S, S), Image.LANCZOS)
    im.putalpha(mk); IMG['coin'][v] = uri(im.resize((56, 56), Image.LANCZOS), 'coin_%d' % v, 90)
for m in ('red', 'blue', 'ivory', 'steel', 'jr'):
    META['vm'][m] = {}; IMG['vm'][m] = {}
    for layer, q in (('body', 72), ('front', 76)):
        im = Image.open(os.path.join(R, 'vm_%s_%s.png' % (m, layer))).convert('RGBA'); b = bbox(im, 3)
        b = (b[0] & ~1, b[1] & ~1, (b[2] + 1) & ~1, (b[3] + 1) & ~1); IMG['vm'][m][layer] = uri(im.crop(b), 'vm_%s_%s' % (m, layer), q)
        META['vm'][m][layer] = [b[0] / 2, b[1] / 2, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2]
for n in ('pantry', 'lounge', 'corridor', 'cafeteria', 'winter'):
    IMG['bg'][n] = uri(Image.open(os.path.join(R, 'bg_%s.png' % n)).convert('RGB'), 'bg_' + n, 82)
# 직원 9명(02~10) 도트 시트 · 지부장(BOSS_FACE 원형 축소본) 얼굴 시트 — v4.9 odd에서 그대로 가져옴(새로 그리지 않음)
sj = json.load(open(os.path.join(ODD, 'odd_staff.json'), encoding='utf-8')); bj = json.load(open(os.path.join(ODD, 'odd_boss.json'), encoding='utf-8'))
IMG['staff'] = uri(Image.open(os.path.join(ODD, 'odd_staff.png')).convert('RGBA'), 'staff_sheet', lossless=True)
IMG['boss'] = uri(Image.open(os.path.join(ODD, 'odd_boss.png')).convert('RGBA'), 'boss_sheet', lossless=True)
META['staff'] = {'cw': sj['cw'], 'ch': sj['ch'], 'order': sj['order'], 'body': sj['body'], 'staff': {k: {kk: v[kk] for kk in ('name', 'cx', 'yc', 'bw', 'bh', 'row')} for k, v in sj['staff'].items()}}
META['boss'] = bj
META['layout'] = json.load(open(os.path.join(R, 'vm_meta.json')))['layout']
js = 'const VEND_IMG = ' + json.dumps(IMG, ensure_ascii=False) + ';\nconst VEND_META = ' + json.dumps(META, ensure_ascii=False) + ';\n'
open(os.path.join(H, 'vend_assets.js'), 'w', encoding='utf-8').write(js); print('vend_assets.js', len(js) // 1024, 'KB')
