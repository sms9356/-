# spot 배경: Blender 렌더(1704×1096) → 4배 축소 도트(426×274, 96색) → 무손실 WebP → spot_assets.js
import os, sys, json, base64
import numpy as np
from PIL import Image, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'render'); DST = os.path.join(HERE, 'pixel'); WEB = os.path.join(HERE, 'web')
for d in (DST, WEB): os.makedirs(d, exist_ok=True)
ROOMS = ['lobby', 'office', 'cafeteria', 'breakroom', 'parking', 'plaza', 'workshop', 'christmas']
# 방마다 색 보정(채도, 대비, 밝기): 구내식당은 바닥이 하얗게 날아가 밝기를 낮춤
BOOST = {'cafeteria': (1.1, 1.08, .97), 'plaza': (1.08, 1.04, .95), 'workshop': (1.12, 1.1, 1.08), 'christmas': (1.1, 1.06, 1.04)}
def shrink(path, S):
    a = np.asarray(Image.open(path).convert('RGB'), float)
    h, w = a.shape[0] // S, a.shape[1] // S
    return a[:h * S, :w * S].reshape(h, S, w, S, 3).mean(axis=(1, 3))
def bg(name, ncol=96):
    rgb = shrink(os.path.join(SRC, 'sp_bg_%s.png' % name), 4).clip(0, 255).astype('uint8'); im = Image.fromarray(rgb, 'RGB')
    for E, v in zip((ImageEnhance.Color, ImageEnhance.Contrast, ImageEnhance.Brightness), BOOST.get(name, (1.08, 1.06, 1.0))): im = E(im).enhance(v)
    im = im.quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGB')
    im.save(os.path.join(DST, 'sp_bg_%s.png' % name)); out = os.path.join(WEB, 'sp_bg_%s.webp' % name); im.save(out, 'WEBP', lossless=True, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(open(out, 'rb').read()).decode()
if __name__ == '__main__':
    BG = {}; tot = 0
    for n in ROOMS:
        meta = json.load(open(os.path.join(SRC, 'sp_bg_%s.json' % n), encoding='utf-8'))
        src = bg(n); tot += len(src); meta['src'] = src; BG[n] = meta
    js = '/* 인물 찾기 배경 8종: Blender 렌더 → 도트(426×274, 96색), 2배 확대해 852×548로 그림. walk = 걷는 영역(852 좌표) */\nconst SPOT_BG = ' + json.dumps(BG, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(HERE, 'spot_assets.js'), 'w', encoding='utf-8').write(js)
    print('bgs', len(BG), 'chars', tot, 'js', len(js))
