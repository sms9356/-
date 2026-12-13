# 구내식당 배식 렌더 → 게임용 WebP(data URL) + cafe_assets.js, 그리고 art/cafe/web 복사본
import os, io, json, base64, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, 'render'); S = os.path.join(D, 'scene')
WEB = os.path.join(D, 'web'); os.makedirs(WEB, exist_ok=True)
fm = json.load(open(os.path.join(R, 'meta.json'))); sm = json.load(open(os.path.join(S, 'meta.json')))
K, TS = sm['K'], sm['traySc']; total = 0

def webp(im, q=82, name=None):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=88, exact=True); raw = b.getvalue()
    if name: open(os.path.join(WEB, name), 'wb').write(raw)
    return 'data:image/webp;base64,' + base64.b64encode(raw).decode(), len(raw)

def clean(im, ramp=14, floor=6):
    """그림자 받이의 검은 반투명 음영: 약한 바닥값 제거 + 테두리 쪽으로 0 (잘린 사각형 경계 방지)"""
    a = np.asarray(im).astype(np.float32); rgb, al = a[..., :3], a[..., 3]
    sh = (al < 250) & (rgb.max(-1) < 14)
    H, W = al.shape; yy, xx = np.mgrid[0:H, 0:W]
    f = np.minimum.reduce([xx / ramp, (W - 1 - xx) / ramp, yy / ramp, (H - 1 - yy) / ramp]).clip(0, 1)
    al2 = np.where(sh, np.maximum(0, al - floor) * f, al)
    a[..., 3] = al2; return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')

def crop(im, anchor, pad=3):
    """투명 여백 잘라내기 — 기준점(월드 원점) 좌표를 잘린 그림 기준으로 다시 계산"""
    al = np.asarray(im)[..., 3]; ys, xs = np.where(al > 3)
    x0, x1, y0, y1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad + 1), max(0, ys.min() - pad), min(im.height, ys.max() + pad + 1)
    ax, ay = anchor[0] * im.width - x0, anchor[1] * im.height - y0
    return im.crop((x0, y0, x1, y1)), (ax, ay)

IMG = {}
ALL = [p + '%03d' % i for p, n in [('R', 10), ('S', 15), ('M', 15), ('V', 10), ('B', 10), ('F', 10), ('E', 10)] for i in range(1, n + 1)]
FALLBACK = os.environ.get('CAFE_FALLBACK')   # 테스트 전용: 아직 렌더 안 된 음식은 다른 그림으로 대신(배포 금지)
for fid in ALL:
    src = fid if all(os.path.exists(os.path.join(R, m, fid + '.png')) for m in ('pan', 'icon', 'tray')) and fid in fm and len(fm[fid]) == 3 else None
    if not src:
        if not FALLBACK: raise SystemExit('missing render ' + fid)
        src = {'R': 'R001', 'S': 'S001'}.get(fid[0], 'M001')
    e = {}
    for mode in ('pan', 'icon', 'tray'):
        m = fm[src][mode]; im = Image.open(os.path.join(R, mode, src + '.png')).convert('RGBA')
        if mode != 'icon': im = clean(im)
        im, (ax, ay) = crop(im, m['anchor'])
        s = (K if mode == 'pan' else TS * K if mode == 'tray' else 0) / m['ppu'] if mode != 'icon' else 62 / 144 * 1.0
        dw, dh = im.width * s, im.height * s
        st = 2.0 if mode != 'tray' else 1.7                       # 저장 해상도: 화면 크기의 약 2배
        sw = min(im.width, round(dw * st)); k = sw / im.width
        if k < 1: im = im.resize((sw, max(1, round(im.height * k))), Image.LANCZOS)
        u, n = webp(im, 82 if mode != 'icon' else 86, f'{mode}_{fid}.webp'); total += n
        e[mode] = {'u': u, 'w': round(dw, 1), 'h': round(dh, 1), 'ax': round(ax * s, 1), 'ay': round(ay * s, 1)}
    IMG[fid] = e

SC = {}
bg = Image.open(os.path.join(S, 'bg.png')).convert('RGB'); SC['bg'], n = webp(bg, 80, 'bg.webp'); total += n
fr = Image.open(os.path.join(S, 'front.png')).convert('RGBA')
SC['front'], n = webp(fr, 84, 'front.webp'); total += n
SC['ut'] = {}
for k in ('paddle', 'ladle', 'tongs', 'spoon'):
    im = clean(Image.open(os.path.join(S, f'ut_{k}.png')).convert('RGBA')); SC['ut'][k], n = webp(im, 86, f'ut_{k}.webp'); total += n
SC['belt'] = sm['belt']; SC['labelY'] = sm['label_y']; SC['slots'] = sm['slots']; SC['trayC'] = sm['trayC']
SC['soupLift'] = round(.1 * TS * .643 * K, 2)

js = '/* 구내식당 배식(cafe) v4.4 그래픽: Blender 렌더(반찬 통 · 식권 그림 · 식판 1인분 · 배경 · 앞 난간 · 배식 도구) */\n'
js += 'const CAFE_IMG = ' + json.dumps(IMG, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += 'const CAFE_SCENE = ' + json.dumps(SC, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(D, 'cafe_assets.js'), 'w', encoding='utf-8').write(js)
print('ASSETS', len(IMG), 'foods', round(total / 1024), 'KB raw', round(len(js) / 1024), 'KB js')
