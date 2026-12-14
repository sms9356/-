# 결재 순서(order) v5.2 — 렌더 → 게임용 WebP(데이터 URI) → order_assets.js
import os, io, json, base64, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'render'); T = os.path.join(H, 'tex'); W = os.path.join(H, 'web'); os.makedirs(W, exist_ok=True)
ODD = 'C:/Users/sms93/bujang-toegun/art/odd/out'
def uri(im, name, q=82, lossless=False):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, lossless=lossless); open(os.path.join(W, name + '.webp'), 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
src = open(os.path.join(H, 'order_data.js'), encoding='utf-8').read()
ROWS = re.findall(r"\['(D\d{3})', '([^']+)', '(\w+)'\]", src)
IMG = {'doc': {}, 'stamp': {}, 'seal': {}, 'tray': {}, 'bg': {}}; META = {}
DW, DH = 192, 240          # 서류(원본 512×640 틀 그대로 축소 — 게임은 512×640 기준 좌표로 그림)
for did, name, cat in ROWS:
    IMG['doc'][did] = uri(Image.open(os.path.join(R, did + '.png')).convert('RGBA').resize((DW, DH), Image.LANCZOS), did.lower(), 80)
META['doc'] = json.load(open(os.path.join(R, 'doc_meta.json')))
sm = json.load(open(os.path.join(R, 'stamp_meta.json'))); META['stamp'] = sm
for k in range(1, 11):
    nm = 'S%02d' % k
    IMG['stamp'][nm] = uri(Image.open(os.path.join(R, 'stamp_' + nm + '.png')).convert('RGBA').resize((168, 224), Image.LANCZOS), 'stamp_' + nm.lower(), 84)
    IMG['seal'][nm] = uri(Image.open(os.path.join(T, 'seal_' + nm + '.png')).convert('RGBA').resize((112, 112), Image.LANCZOS), 'seal_' + nm.lower(), 86)
tm = json.load(open(os.path.join(R, 'tray_meta.json'))); META['tray'] = tm
full = Image.open(os.path.join(R, 'tray_full.png')).convert('RGBA'); body = Image.open(os.path.join(R, 'tray_body.png')).convert('RGBA')
cut = int(tm['lipTop'][1]) - 2   # 앞턱(front) = 전체 그림에서 앞턱 윗줄 아래만
front = Image.new('RGBA', full.size, (0, 0, 0, 0)); front.paste(full.crop((0, cut, full.width, full.height)), (0, cut))
IMG['tray']['body'] = uri(body.resize((256, 192), Image.LANCZOS), 'tray_body', 84); IMG['tray']['front'] = uri(front.resize((256, 192), Image.LANCZOS), 'tray_front', 86)
for n in ('dusk', 'boss', 'staff', 'night', 'winter'):
    IMG['bg'][n] = uri(Image.open(os.path.join(R, 'bg_%s.png' % n)).convert('RGB'), 'bg_' + n, 80)
# 직원 9명(02~10) 도트 시트 · 지부장(BOSS_FACE 원형 축소본) 얼굴 시트 — v4.9 odd에서 그대로 가져옴(새로 그리지 않음)
sj = json.load(open(os.path.join(ODD, 'odd_staff.json'), encoding='utf-8')); bj = json.load(open(os.path.join(ODD, 'odd_boss.json'), encoding='utf-8'))
IMG['staff'] = uri(Image.open(os.path.join(ODD, 'odd_staff.png')).convert('RGBA'), 'staff_sheet', lossless=True)
IMG['boss'] = uri(Image.open(os.path.join(ODD, 'odd_boss.png')).convert('RGBA'), 'boss_sheet', lossless=True)
META['staff'] = {'cw': sj['cw'], 'ch': sj['ch'], 'order': sj['order'], 'body': sj['body'], 'staff': {k: {kk: v[kk] for kk in ('name', 'cx', 'yc', 'bw', 'bh', 'row')} for k, v in sj['staff'].items()}}
META['boss'] = bj
js = 'const ORDER_IMG = ' + json.dumps(IMG, ensure_ascii=False) + ';\nconst ORDER_META = ' + json.dumps(META, ensure_ascii=False) + ';\n'
open(os.path.join(H, 'order_assets.js'), 'w', encoding='utf-8').write(js); print('order_assets.js', len(js) // 1024, 'KB')
