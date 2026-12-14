# 커피 나르기(tray) v5.3 — 렌더 → 게임용 WebP(데이터 URI) → tray_assets.js
#   복도 타일: 오른쪽으로 더 그린 64 px(1배 기준)를 왼쪽 끝과 섞어 이음매 없는 852 px 주기 타일로 만듦
import os, io, json, base64
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, 'render'); T = os.path.join(H, 'tex'); W = os.path.join(H, 'web'); os.makedirs(W, exist_ok=True)
FAKE = os.environ.get('TRAY_FAKE')
def RP(name):
    p = os.path.join(R, name)
    if FAKE and not os.path.exists(p):
        for alt in (os.path.join(H, 'pv', name), os.path.join(R, 'hall_dusk.png') if name.startswith('hall_') else os.path.join(H, 'pv', 'door_dusk_' + name.split('_')[-1])):
            if os.path.exists(alt): return alt
    return p
def uri(im, name, q=82, lossless=False):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, lossless=lossless); open(os.path.join(W, name + '.webp'), 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
IMG = {'cup': {}, 'tray': {}, 'hall': {}, 'door': {}, 'city': {}}; META = {}
CS = .7    # 컵·쟁반 그림 축소 배율(렌더 1 cm = 10 px → 7 px)
cm = json.load(open(os.path.join(R, 'cup_meta.json'), encoding='utf-8'))
for k, v in cm.items():
    im = Image.open(os.path.join(R, 'cup_%s.png' % k)).convert('RGBA'); IMG['cup'][k] = uri(im.resize((round(im.width * CS), round(im.height * CS)), Image.LANCZOS), 'cup_' + k.lower(), 86)
META['cup'] = cm
tm = json.load(open(os.path.join(R, 'tray_meta.json'), encoding='utf-8'))
for k in tm:
    f = 'tray_%s.png' % k if k != 'coaster' else 'coaster.png'; im = Image.open(os.path.join(R, f)).convert('RGBA')
    IMG['tray'][k] = uri(im.resize((round(im.width * CS), round(im.height * CS)), Image.LANCZOS), 'tray_' + k.lower(), 86)
META['tray'] = tm; META['art_scale'] = CS
# 복도 타일 5종(2배 렌더 1832×1096 → 이음매 섞기 → 1704×1096 → 1.5배 1278×822)
OV2, TW2 = 128, 1704; HS = 1.5 / 2
for n in ('dusk', 'modern', 'retro', 'night', 'winter'):
    s = np.asarray(Image.open(RP('hall_%s.png' % n)).convert('RGBA')).astype(np.float32)
    assert s.shape[1] == TW2 + OV2, s.shape
    t = s[:, :TW2].copy(); wgt = (np.arange(OV2, dtype=np.float32) / OV2)[None, :, None]
    t[:, :OV2] = s[:, :OV2] * wgt + s[:, TW2:TW2 + OV2] * (1 - wgt)
    im = Image.fromarray(np.clip(t + .5, 0, 255).astype(np.uint8), 'RGBA')
    IMG['hall'][n] = uri(im.resize((round(TW2 * HS), round(1096 * HS)), Image.LANCZOS), 'hall_' + n, 80)
    for st in ('closed', 'open'):
        d = Image.open(RP('door_%s_%s.png' % (n, st))).convert('RGBA')
        IMG['door'][n + '_' + st] = uri(d.resize((round(d.width * HS), round(d.height * HS)), Image.LANCZOS), 'door_%s_%s' % (n, st), 82)
META['door'] = json.load(open(RP('doortile_meta.json'))) if not FAKE else {n + '_' + st: {'x0px': 306.0, 'x1px': 546.0} for n in ('dusk', 'modern', 'retro', 'night', 'winter') for st in ('closed', 'open')}
ss = Image.open(os.path.join(R, 'stand_sign.png')).convert('RGBA'); IMG['sign'] = uri(ss.resize((round(ss.width * HS), round(ss.height * HS)), Image.LANCZOS), 'stand_sign', 86)
META['sign'] = json.load(open(os.path.join(R, 'door_meta.json')))['stand_sign']
for n in ('day', 'dusk', 'night', 'winter'):
    IMG['city'][n] = uri(Image.open(os.path.join(T, 'city_%s.png' % n)).convert('RGB'), 'city_' + n, 74)
# 김사원 도트(기존 공식 시트 art/characters/make_sheets.py의 측면·정면 얼굴 그대로 — 새로 그리지 않음)
src = open('C:/Users/sms93/bujang-toegun/art/characters/make_sheets.py', encoding='utf-8').read()
ns = {'__file__': 'C:/Users/sms93/bujang-toegun/art/characters/make_sheets.py', '__name__': 'sheet'}; exec(src[:src.index('BOSS_HEAD')], ns)
PIX = {'pal': ns['PAL'], 'side': ns['KIM']['측면'], 'head': ns['KIM_HEAD'], 'faces': ns['KIM_FACE'], 'neck': ns['NECK']}
js = 'const TRAY_IMG = ' + json.dumps(IMG, ensure_ascii=False) + ';\nconst TRAY_META = ' + json.dumps(META, ensure_ascii=False) + ';\nconst TRAY_PIX = ' + json.dumps(PIX, ensure_ascii=False) + ';\n'
open(os.path.join(H, 'tray_assets.js'), 'w', encoding='utf-8').write(js); print('tray_assets.js', len(js) // 1024, 'KB')
