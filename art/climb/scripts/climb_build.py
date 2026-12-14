# 초고속 승진(climb) v5.4 — 렌더 → 게임용 WebP(데이터 URI) → climb_assets.js
import os, io, json, base64
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'render'); W = os.path.join(H, 'web'); os.makedirs(W, exist_ok=True)
def uri(im, name, q=82):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); open(os.path.join(W, name + '.webp'), 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
IMG = {'plat': {}, 'obs': {}}; META = {}
BGP = os.path.join(R, 'bg_tower.png')
bg = Image.open(BGP).convert('RGBA') if os.path.exists(BGP) else Image.open(os.path.join(H, 'pv', 'pv_bg.png')).convert('RGBA').resize((1278, 3150), Image.LANCZOS)   # 미리보기(임시, 최종 빌드는 본 렌더)
if not os.path.exists(BGP): print('WARNING: no bg_tower.png - preview bg used')
# 임원 층(대리석) 띠만 렌더가 밝게 떠서 톤 보정(×0.84, 살짝 차갑게) — 위아래 경계는 24 px 부드럽게
import numpy as np
A = np.asarray(bg).astype(np.float32); sk = bg.height / 2100; y0, y1 = (2100 - 1500) * sk, (2100 - 1200) * sk; ys = np.arange(bg.height, dtype=np.float32)
m = np.clip(np.minimum(ys - y0, y1 - ys) / (24 * sk), 0, 1)[:, None]
for ch, f in ((0, .82), (1, .84), (2, .88)): A[:, :, ch] = A[:, :, ch] * (1 - m * (1 - f))
bg = Image.fromarray(np.clip(A + .5, 0, 255).astype(np.uint8), 'RGBA')
IMG['bg'] = uri(bg, 'bg_tower', 76)
META['bg'] = {'w': 852, 'h': 2100, 'bands': [0, 600, 900, 1200, 1500, 2100], 'res': list(bg.size)}
pm = json.load(open(os.path.join(R, 'plat_meta.json')))
for k in pm: IMG['plat'][k] = uri(Image.open(os.path.join(R, 'plat_%s.png' % k)).convert('RGBA'), 'plat_' + k.lower(), 84)
META['plat'] = pm
om = json.load(open(os.path.join(R, 'obs_meta.json')))
for k in om: IMG['obs'][k] = uri(Image.open(os.path.join(R, ('obs_%s.png' % k) if k.startswith('O') else k + '.png')).convert('RGBA'), k.lower(), 84)
META['obs'] = om; META['spx'] = 6
# 김사원 도트(기존 공식 시트 art/characters/make_sheets.py 그대로 — 새로 그리지 않음)
src = open('C:/Users/sms93/bujang-toegun/art/characters/make_sheets.py', encoding='utf-8').read()
ns = {'__file__': 'C:/Users/sms93/bujang-toegun/art/characters/make_sheets.py', '__name__': 'sheet'}; exec(src[:src.index('BOSS_HEAD')], ns)
K = ns['KIM']; PIX = {'pal': ns['PAL'], 'front': K['정면'], 'side': K['측면'], 'walk1': K['걷기1'], 'walk2': K['걷기2'], 'head': ns['KIM_HEAD'], 'faces': ns['KIM_FACE'], 'neck': ns['NECK']}
js = 'const CLIMB_IMG = ' + json.dumps(IMG, ensure_ascii=False) + ';\nconst CLIMB_META = ' + json.dumps(META, ensure_ascii=False) + ';\nconst CLIMB_PIX = ' + json.dumps(PIX, ensure_ascii=False) + ';\n'
open(os.path.join(H, 'climb_assets.js'), 'w', encoding='utf-8').write(js); print('climb_assets.js', len(js) // 1024, 'KB')
