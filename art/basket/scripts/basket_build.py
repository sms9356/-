# 종이공 골인(basket) v5.5 — 렌더 → 게임 에셋(basket_assets.js)
#   배경 5종: Blender 렌더(1704×1096) → WebP(q82) base64
#   김사원 도트(초상화 얼굴 7종): 공식 시트 데이터(climb_assets.js의 CLIMB_PIX와 같은 값)를 그대로 복사
import os, io, re, json, base64, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); REN = os.path.join(HERE, 'render'); WEB = os.path.join(HERE, 'web'); os.makedirs(WEB, exist_ok=True)
ROOMS = ['dusk', 'open', 'night', 'meeting', 'winter']
img = {}
for r in ROOMS:
    src = os.path.join(REN, 'bk_bg_%s.png' % r)
    if not os.path.exists(src):
        if '--allow-missing' in sys.argv: src = os.path.join(REN, 'bk_bg_dusk.png'); print('missing', r, '-> dusk')
        else: raise SystemExit('missing render ' + r)
    im = Image.open(src).convert('RGB')
    if im.size != (1704, 1096): im = im.resize((1704, 1096), Image.LANCZOS)
    out = os.path.join(WEB, 'bk_bg_%s.webp' % r); im.save(out, 'WEBP', quality=82, method=6)
    img[r] = 'data:image/webp;base64,' + base64.b64encode(open(out, 'rb').read()).decode()
    print(r, os.path.getsize(out) // 1024, 'KB')
s = io.open(os.path.join(HERE, '..', 'v37', 'climb_assets.js'), encoding='utf-8').read(); i = s.index('CLIMB_PIX'); j = s.index('=', i); t = s[j + 1:].lstrip(); d = 0
for k, ch in enumerate(t):
    if ch == '{': d += 1
    elif ch == '}':
        d -= 1
        if d == 0: break
pix = json.loads(t[:k + 1])
pix = {'pal': pix['pal'], 'head': pix['head'], 'faces': pix['faces'], 'neck': pix['neck']}
js = '/* 종이공 골인(basket) v5.5 에셋 — Blender 사무실 배경 5종(WebP) · 김사원 초상화 도트(공식 시트) */\n'
js += 'const BASKET_IMG = ' + json.dumps(img) + ';\n'
js += 'const BASKET_PIX = ' + json.dumps(pix, ensure_ascii=False) + ';\n'
io.open(os.path.join(HERE, 'basket_assets.js'), 'w', encoding='utf-8').write(js)
print('basket_assets.js', len(js) // 1024, 'KB')
