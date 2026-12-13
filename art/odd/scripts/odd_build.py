# odd v4.9 — Blender 렌더 → 도트(목표 폭으로 줄임 · 제한 팔레트 · 바깥 외곽선) + 배경 5종에 가구 합성 → odd_assets.js
import os, sys, json, base64
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
R = 'render'; OUT = 'out'; PIX = 'pixel'; WEB = 'web'
for d in (PIX, WEB): os.makedirs(d, exist_ok=True)
INK = np.array([36, 28, 26.])
RM = json.load(open(os.path.join(R, 'meta.json')))

def quant(rgb, on, ncol, boost=(1.1, 1.08, 1.03)):
    flat = rgb[on].clip(0, 255).astype('uint8'); fi = Image.fromarray(flat.reshape(1, -1, 3), 'RGB')
    for E, v in zip((ImageEnhance.Color, ImageEnhance.Contrast, ImageEnhance.Brightness), boost): fi = E(fi).enhance(v)
    q = fi.quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    return np.asarray(q, float).reshape(-1, 3)

def shrink_to(path, W):
    im = Image.open(path).convert('RGBA'); w, h = im.size; H = max(1, round(h * W / w))
    a = np.asarray(im, float); pm = a.copy(); pm[..., :3] *= a[..., 3:4] / 255
    s = np.asarray(Image.fromarray(pm.clip(0, 255).astype('uint8'), 'RGBA').resize((W, H), Image.BOX), float)
    al = s[..., 3] / 255; rgb = np.where(al[..., None] > 0, s[..., :3] / np.maximum(al[..., None], 1e-6), 0)
    return rgb, al, W / w

def outline(o, k=.35):
    on = o[..., 3] >= 128; H, W = on.shape
    m = Image.fromarray(np.where(on, 255, 0).astype(np.uint8)).convert('L'); ImageDraw.floodfill(m, (0, 0), 128); outside = np.asarray(m) == 128
    edge = np.zeros_like(on); col = np.zeros((H, W, 3))
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        sh = np.zeros_like(on); sc = np.zeros((H, W, 3))
        ys = slice(max(0, -dy), H - max(0, dy)); yd = slice(max(0, dy), H - max(0, -dy)); xs = slice(max(0, -dx), W - max(0, dx)); xd = slice(max(0, dx), W - max(0, -dx))
        sh[yd, xd] = on[ys, xs]; sc[yd, xd] = o[ys, xs, :3]; new = sh & outside & ~edge; col[new] = sc[new]; edge |= new
    o[edge, :3] = col[edge] * k + INK * (1 - k); o[edge, 3] = 255

def sprite(name, W, ncol=16, line=True, thr=.5):
    rgb, al, sc = shrink_to(os.path.join(R, name + '.png'), W)
    rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0))); al = np.pad(al, 1)
    on = al >= thr; o = np.zeros(al.shape + (4,)); o[on, :3] = quant(rgb, on, ncol); o[on, 3] = 255
    if line: outline(o)
    pts = {k: [[round(x * sc + 1, 1), round(y * sc + 1, 1)] for x, y in v] for k, v in RM[name].items() if k not in ('w', 'h')}
    return o, pts

def img(o): return Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA')
def b64(im, tag):
    p = os.path.join(WEB, tag + '.webp'); im.save(p, 'WEBP', lossless=True, quality=100, method=6); im.save(os.path.join(PIX, tag + '.png'))
    return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

# 목표 폭(게임 도트 칸)
SIZES = {'desk_oak': 104, 'desk_walnut': 104, 'desk_ash': 104, 'chair_black': 34, 'chair_navy': 34, 'chair_gray': 34,
         'laptop_silver': 17, 'laptop_dark': 17, 'mug_white': 8, 'mug_red': 8, 'tumbler': 5, 'phone': 14, 'calculator': 8, 'tablet': 14,
         'pen_cup': 5, 'calendar': 9, 'files': 15, 'doc_tray': 15, 'postit': 6, 'succulent': 7, 'ballpen': 8}
FURN = {'cabinet': 26, 'plant_floor': 24, 'printer': 26}
IMG = {'prop': {}, 'bg': {}}; META = {'prop': {}}
for n, w in SIZES.items():
    o, pts = sprite(n, w, 20 if n.startswith(('desk', 'chair')) else 12)
    IMG['prop'][n] = b64(img(o), n); META['prop'][n] = {'w': o.shape[1], 'h': o.shape[0], **pts}

# 배경 + 가구
bm = json.load(open(os.path.join(OUT, 'bg_meta.json'), encoding='utf-8'))
furn = {n: sprite(n, w, 16) for n, w in FURN.items()}
def put(bg, n, x, base_y):
    o, pts = furn[n]; bx, by = pts['base'][0]
    im = img(o); bg.alpha_composite(im, (int(round(x - bx)), int(round(base_y - by))))
for vid in bm['names']:
    bg = Image.open(os.path.join(OUT, 'bg_%s.png' % vid)).convert('RGBA')
    put(bg, 'cabinet', 14, bm['floor'] + 1)
    put(bg, 'plant_floor', 142, bm['floor'] + 1)
    put(bg, 'plant_floor', 284, bm['floor'] + 1)
    put(bg, 'printer', 412, bm['floor'] + 1)
    IMG['bg'][vid] = b64(bg, 'bg_' + vid)
META['bg'] = bm

# 직원 아틀라스(chars.py)
IMG['staff'] = b64(Image.open(os.path.join(OUT, 'odd_staff.png')), 'odd_staff')
META['staff'] = json.load(open(os.path.join(OUT, 'odd_staff.json'), encoding='utf-8'))

# 지부장(boss.py)
if os.path.exists(os.path.join(OUT, 'odd_boss.png')):
    IMG['boss'] = b64(Image.open(os.path.join(OUT, 'odd_boss.png')), 'odd_boss')
    META['boss'] = json.load(open(os.path.join(OUT, 'odd_boss.json'), encoding='utf-8'))

js = 'const ODD_IMG = ' + json.dumps(IMG, separators=(',', ':')) + ';\nconst ODD_META = ' + json.dumps(META, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('odd_assets.js', 'w', encoding='utf-8').write(js)
print('assets', len(js) // 1024, 'KB')
# 접촉 시트
sheet = Image.new('RGBA', (420, 120), (70, 66, 78, 255)); x = 2; y = 2
for n in SIZES:
    im = Image.open(os.path.join(PIX, n + '.png'))
    if x + im.width > 418: x = 2; y += 36
    sheet.alpha_composite(im, (x, y)); x += im.width + 3
sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST).save('pv_pix.png')
