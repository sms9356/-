# 1차 배치 렌더 → 게임 도트 에셋 (art/seal/pixelize.py와 같은 공정)
# 실행: python pixelize.py   (art/batch1 폴더에서)
# 1) 알파 가중 평균 축소  2) 알파 이진화  3) 제한 팔레트(애니메이션 프레임은 한 장으로 이어 붙여 같은 팔레트)  4) 이웃 색을 어둡게 한 1px 외곽선
# 5) 그림자는 2단계 농도의 따뜻한 어둠  → pixel/b1_<n>.png, pixel/b1_<n>_shadow.png, pixel/b1_art.json (data URI)
import base64, json, os
import numpy as np
from PIL import Image, ImageEnhance

S = 8
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, DST = os.path.join(HERE, 'render'), os.path.join(HERE, 'pixel')
os.makedirs(DST, exist_ok=True)
INK = np.array([36, 28, 26], float)
# name: (render files, colours, outline, (colour, contrast, brightness))
ASSETS = {
    'mug': (['mug'], 10, True, (1.1, 1.25, 1.06)),
    'vac': ([f'vac{k:02d}' for k in range(16)], 10, True, (1.0, 1.3, 1.12)),
}

SHADE = {'mug': (4, 25)}
RED = lambda c: (c[..., 0] - c[..., 1]) > 45
RAMP = {
    'mug': [(RED, ['#7a2118', '#9c2f22', '#b8402f', '#cf5a43']), (lambda c: ~RED(c), ['#a8957a', '#c9b79a', '#e2d6bf', '#f3ead8', '#fffaf0'])],
    'vac': [(lambda c: c[..., 0] >= 0, ['#2a2d33', '#4a4e57', '#8f95a1', '#bcc1ca', '#dfe2e7', '#f6f7f9'])],
}

def shrink(path):
    a = np.asarray(Image.open(path).convert('RGBA'), float) / 255
    h, w = a.shape[0] // S, a.shape[1] // S
    a = a[:h * S, :w * S].reshape(h, S, w, S, 4)
    al = a[..., 3].mean(axis=(1, 3))
    rgb = (a[..., :3] * a[..., 3:4]).sum(axis=(1, 3)) / np.maximum((a[..., 3:4]).sum(axis=(1, 3)), 1e-6)
    return rgb * 255, al

def outline(out, on):
    H, W = on.shape; edge = np.zeros_like(on); col = np.zeros(on.shape + (3,))
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        sh = np.zeros_like(on); scl = np.zeros(on.shape + (3,))
        ys, yd = (slice(max(0, -dy), H - max(0, dy)), slice(max(0, dy), H - max(0, -dy)))
        xs, xd = (slice(max(0, -dx), W - max(0, dx)), slice(max(0, dx), W - max(0, -dx)))
        sh[yd, xd] = on[ys, xs]; scl[yd, xd] = out[ys, xs, :3]
        new = sh & ~on & ~edge; col[new] = scl[new]; edge |= new
    out[edge, :3] = col[edge] * .35 + INK * .65; out[edge, 3] = 255

def build(name, files, ncol, ol, boost):
    parts = [shrink(os.path.join(SRC, f'b1_{f}_obj.png')) for f in files]
    w = parts[0][1].shape[1]
    rgb = np.concatenate([p[0] for p in parts], axis=1); al = np.concatenate([p[1] for p in parts], axis=1)
    on = al >= .5
    flat = rgb[on].clip(0, 255).astype('uint8')
    fi = Image.fromarray(flat.reshape(1, -1, 3), 'RGB')
    for E, v in zip((ImageEnhance.Color, ImageEnhance.Contrast, ImageEnhance.Brightness), boost): fi = E(fi).enhance(v)
    q = fi.quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = np.zeros(al.shape + (4,), float); out[on, :3] = np.asarray(q, float).reshape(-1, 3); out[on, 3] = 255
    if name in RAMP:  # gradient map per material band: (mask test on rgb, colour ramp dark → light)
        L = out[..., :3] @ np.array([.299, .587, .114]) / 255
        if name in SHADE:  # round body: light peaks 30% in from the left edge, falls off toward the right
            x0, x1 = SHADE[name]; u = np.clip((np.arange(L.shape[1]) - x0) / (x1 - x0), 0, 1)
            L = L * .5 + .5 * np.clip(1 - np.abs(u - .3) * 1.25, 0, 1)[None, :]
        for test, ramp in RAMP[name]:
            m = on & test(out[..., :3])
            if not m.any(): continue
            t = (L[m] - L[m].min()) / max(1e-6, L[m].max() - L[m].min())
            idx = np.minimum((t * len(ramp)).astype(int), len(ramp) - 1)
            out[m, :3] = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramp], float)[idx]
    if ol:  # outline each frame on its own so neighbours never bleed
        for i in range(len(files)):
            sl = (slice(None), slice(i * w, (i + 1) * w)); o = out[sl].copy(); outline(o, on[sl]); out[sl] = o
    Image.fromarray(out.astype('uint8'), 'RGBA').save(os.path.join(DST, f'b1_{name}.png'))
    sal = np.concatenate([shrink(os.path.join(SRC, f'b1_{f}_shadow.png'))[1] for f in files], axis=1)
    lvl = np.where(sal > .45, 120, np.where(sal > .15, 64, 0)).astype(float); lvl[out[..., 3] > 0] = 0
    sh = np.zeros(al.shape + (4,), float); sh[..., 0], sh[..., 1], sh[..., 2] = 30, 18, 10; sh[..., 3] = lvl
    Image.fromarray(sh.astype('uint8'), 'RGBA').save(os.path.join(DST, f'b1_{name}_shadow.png'))
    return out.shape[1], out.shape[0]

art = {}
for n, (files, k, ol, boost) in ASSETS.items():
    w, h = build(n, files, k, ol, boost)
    for suf in ('', '_shadow'):
        art[n + suf] = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(DST, f'b1_{n}{suf}.png'), 'rb').read()).decode()
    print(n, w, h)
json.dump(art, open(os.path.join(DST, 'b1_art.json'), 'w'), separators=(',', ':'))
print('bytes', sum(len(v) for v in art.values()))
pv = Image.new('RGBA', (1, 1))
ims = [(Image.open(os.path.join(DST, f'b1_{n}_shadow.png')), Image.open(os.path.join(DST, f'b1_{n}.png'))) for n in ASSETS]
W = max(i.width for _, i in ims) * 6; H = sum(i.height for _, i in ims) * 6 + 12
pv = Image.new('RGBA', (W, H), (176, 128, 86, 255)); y = 0
for shd, im in ims:
    for layer in (shd, im): pv.alpha_composite(layer.resize((im.width * 6, im.height * 6), Image.NEAREST), (0, y))
    y += im.height * 6 + 12
pv.save(os.path.join(DST, 'preview_x6.png'))
