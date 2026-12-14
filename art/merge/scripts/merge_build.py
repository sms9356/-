# 직장인 필수템(merge) v5.0 — Blender 렌더 → 게임용 WebP(데이터 URI) · merge_assets.js
#  캡슐: 바깥 원 = 물리 반경(게임에서 2r 크기로 그림), 2배 화질
#  속 소품: 투명 여백 잘라 정사각에 맞춤(게임에서 캡슐 안쪽 원으로 잘라 그림)
import os, io, json, base64
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'render'); W = os.path.join(H, 'web'); os.makedirs(W, exist_ok=True)
RADII = [17, 23, 30, 38, 48, 62]; KIND = ['candy', 'coffee', 'patch', 'vitamin', 'tumbler', 'vacation']
TAG = ['CANDY', 'COFFEE', 'PATCH', 'VITAMIN', 'TUMBLER', 'VACATION']
def uri(im, name, q=86, lossless=False):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, lossless=lossless); open(os.path.join(W, name + '.webp'), 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def crop(im): return im.crop(im.getbbox())
IMG = {'shell': [], 'item': [], 'board': {}, 'bg': {}, 'ui': {}}
for k, r in enumerate(RADII):
    s = crop(Image.open(os.path.join(R, 'shell_%s.png' % KIND[k])).convert('RGBA'))
    IMG['shell'].append(uri(s.resize((r * 4, r * 4), Image.LANCZOS), 'shell_' + KIND[k], 90))
    row = []
    for v in range(5):
        im = crop(Image.open(os.path.join(R, '%s_%02d.png' % (TAG[k], v + 1))).convert('RGBA'))
        S = max(im.size); sq = Image.new('RGBA', (S, S)); sq.paste(im, ((S - im.width) // 2, (S - im.height) // 2))
        side = max(48, int(r * 2.9)); row.append(uri(sq.resize((side, side), Image.LANCZOS), '%s_%02d' % (TAG[k].lower(), v + 1), 88))
    IMG['item'].append(row)
for b in ('graphite', 'steel', 'brass'):
    p = Image.open(os.path.join(R, 'board_%s_panel.png' % b)).convert('RGB').crop((40, 84, 760, 940))
    f = Image.open(os.path.join(R, 'board_%s_frame.png' % b)).convert('RGBA')
    IMG['board'][b] = {'panel': uri(p, 'board_%s_panel' % b, 80), 'frame': uri(f, 'board_%s_frame' % b, 88)}
for n in ('night', 'boss', 'staff', 'winter', 'pantry'):
    IMG['bg'][n] = uri(Image.open(os.path.join(R, 'bg_%s.png' % n)).convert('RGB'), 'bg_' + n, 82)
for n, w in (('pushpin', 40), ('figure_base', 120)):
    im = crop(Image.open(os.path.join(R, n + '.png')).convert('RGBA')); IMG['ui'][n] = uri(im.resize((w, int(im.height * w / im.width)), Image.LANCZOS), n, 90)
# 김쿼카(07) 도트 피규어: 기존 odd 직원 시트에서 표정 몇 장 + 몸통(새로 그리지 않음)
st = Image.open(os.path.join(H, '..', 'v32', 'out', 'odd_staff.png')).convert('RGBA'); sj = json.load(open(os.path.join(H, '..', 'v32', 'out', 'odd_staff.json'), encoding='utf-8'))
row = sj['staff']['07']['row']; FACES = ['neutral', 'blink', 'smile', 'startled', 'relief', 'focus', 'talk']
cols = [sj['order'].index(f) for f in FACES] + [sj['body']]
strip = Image.new('RGBA', (46 * len(cols), 36))
for i, cidx in enumerate(cols): strip.paste(st.crop((cidx * 46, row * 36, cidx * 46 + 46, row * 36 + 36)), (i * 46, 0))
strip.save(os.path.join(W, 'figure_07.png')); IMG['ui']['figure'] = uri(strip, 'figure_07', lossless=True)
bm = json.load(open(os.path.join(R, 'bg_meta.json')))
META = {'radii': RADII, 'kinds': KIND, 'figure': {'faces': FACES, 'cw': 46, 'ch': 36, 'cx': sj['staff']['07']['cx'], 'yc': sj['staff']['07']['yc'], 'bw': sj['staff']['07']['bw'], 'bh': sj['staff']['07']['bh']},
        'bg': bm, 'board': {'x': 226, 'y': 54, 'w': 400, 'h': 492}}
js = 'const MERGE_IMG = ' + json.dumps(IMG, separators=(',', ':')) + ';\nconst MERGE_META = ' + json.dumps(META, separators=(',', ':'), ensure_ascii=False) + ';\n'
open(os.path.join(H, 'merge_assets.js'), 'w', encoding='utf-8').write(js)
print('merge_assets.js', len(js) // 1024, 'KB')
