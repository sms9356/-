# 결재냐 반려냐 — 서명 · 기안자 도장 · 결재/반려 도장 (PIL, 실제 도트 격자로 출력)
#   서명: 직원 9명 × 3종(단정 · 빠른 흘림 · 이니셜), 게임용 가상 서명
#   도장: 직원 9명 × 2종(원형 · 타원형 · 사각형 중), 붉은 인주 · 번짐 · 빈틈
#   결재 도장 5종 · 반려 도장 5종 · 감사팀 경고 1종
import os, math, json, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'marks'); os.makedirs(OUT, exist_ok=True)
FD = os.path.join(HERE, 'fonts')
PEN = os.path.join(FD, 'NanumPenScript-Regular.ttf'); BRUSH = os.path.join(FD, 'NanumBrushScript-Regular.ttf'); GAEGU = os.path.join(FD, 'Gaegu-Regular.ttf')
SERIF = 'C:/Windows/Fonts/batang.ttc'; GOTHIC = 'C:/Windows/Fonts/malgunbd.ttf'
# 기안자: 지부장(지피티)을 뺀 직원 9명 — 이름 · 직급 · 팀은 게임의 STAFF 표 그대로(여기서는 서명 · 도장만 만듦)
STAFF = ['한아련', '메루', '모나양', '라무', '목츄리', '이투', '김병살', '싱유', '김쿼카']
ROMA = {'한아련': 'H', '메루': 'M', '모나양': 'M', '라무': 'R', '목츄리': 'M', '이투': 'L', '김병살': 'K', '싱유': 'S', '김쿼카': 'K'}
INKS = {'black': (27, 27, 34), 'navy': (31, 47, 107), 'blue': (28, 63, 158)}
S = 4  # 고해상도로 그린 뒤 1/4로 줄여 이진화

def binarize(L, thr=.42):
    a = np.asarray(L, float) / 255; h, w = a.shape[0] // S, a.shape[1] // S
    a = a[:h * S, :w * S].reshape(h, S, w, S).mean(axis=(1, 3)); return a >= thr

def colorize(on, rgb, alpha=255):
    out = np.zeros(on.shape + (4,), np.uint8); out[on, :3] = rgb; out[on, 3] = alpha; return Image.fromarray(out, 'RGBA')

def bez(d, pts, w, n=60):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = pts; prev = None
    for i in range(n + 1):
        t = i / n; x = (1 - t) ** 3 * x0 + 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3 * x3; y = (1 - t) ** 3 * y0 + 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3 * y3
        ww = w * (.55 + .45 * math.sin(math.pi * t))           # 펜 압력: 가운데가 굵음
        if prev: d.line([prev, (x, y)], fill=255, width=max(1, int(ww)))
        d.ellipse([x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2], fill=255); prev = (x, y)

def text_layer(txt, font, size, W, H, shear=0., rot=0., at=(.5, .55)):
    L = Image.new('L', (W * S, H * S), 0); f = ImageFont.truetype(font, size * S); d = ImageDraw.Draw(L)
    bb = d.textbbox((0, 0), txt, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text((W * S * at[0] - tw / 2 - bb[0], H * S * at[1] - th / 2 - bb[1]), txt, font=f, fill=255)
    if shear: L = L.transform(L.size, Image.AFFINE, (1, shear, -shear * L.size[1] / 2, 0, 1, 0), Image.BICUBIC)
    if rot: L = L.rotate(rot, Image.BICUBIC, center=(L.size[0] / 2, L.size[1] / 2))
    return L

def signature(name, v, rr):
    W, H = 132, 46
    if v == 0:     # 단정한 한글 서명
        L = text_layer(name, PEN, 34, W, H, shear=-.12, rot=3, at=(.46, .5)); d = ImageDraw.Draw(L)
        bez(d, [(20 * S, 37 * S), (55 * S, 41 * S), (90 * S, 36 * S), (118 * S, 33 * S)], 1.6 * S)
    elif v == 1:   # 빠르게 흘려 쓴 서명 + 고리
        L = text_layer(name, BRUSH, 36, W, H, shear=-.38, rot=6, at=(.42, .5)); d = ImageDraw.Draw(L)
        bez(d, [(14 * S, 34 * S), (60 * S, 44 * S), (128 * S, 30 * S), (96 * S, 18 * S)], 1.8 * S)
        bez(d, [(96 * S, 18 * S), (80 * S, 12 * S), (84 * S, 34 * S), (124 * S, 36 * S)], 1.4 * S)
    else:          # 간결한 이니셜 서명
        L = Image.new('L', (W * S, H * S), 0)
        a = text_layer(name[0], GAEGU, 40, W, H, shear=-.25, rot=8, at=(.24, .5)); L.paste(a, (0, 0), a)
        b = text_layer(ROMA[name] + '.', BRUSH, 26, W, H, shear=-.3, rot=4, at=(.5, .55)); L.paste(b, (0, 0), b)
        d = ImageDraw.Draw(L); y = rr.uniform(30, 36)
        bez(d, [(36 * S, y * S), (70 * S, (y - 14) * S), (96 * S, (y + 12) * S), (126 * S, (y - 8) * S)], 1.7 * S)
    on = binarize(L)
    # 끝을 조금 끊어 펜 느낌(빈틈 몇 칸)
    ys, xs = np.nonzero(on)
    for i in rr.sample(range(len(ys)), k=min(len(ys) // 60, 12)): on[ys[i], xs[i]] = False
    return on

def ring(d, cx, cy, rx, ry, w):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=255, width=w)

def ink(L, rr, holes=.07, seed=0):
    """붉은 인주: 이진화 → 빈틈 → 가장자리 번짐 칸 → 농도 2단계"""
    on = binarize(L, .45); rs = np.random.RandomState(seed)
    noise = rs.rand(*on.shape); hole = on & (noise < holes)
    # 큰 덩어리 빈틈(인주가 덜 묻은 자리)
    for _ in range(rr.randint(1, 3)):
        cy, cx, r = rr.uniform(0, on.shape[0]), rr.uniform(0, on.shape[1]), rr.uniform(3, 7)
        yy, xx = np.ogrid[:on.shape[0], :on.shape[1]]; m = (yy - cy) ** 2 + (xx - cx) ** 2 < r * r
        hole |= on & m & (noise < .45)
    on2 = on & ~hole
    out = np.zeros(on.shape + (4,), np.uint8)
    dark = on2 & (rs.rand(*on.shape) < .22)
    out[on2] = (200, 35, 28, 235); out[dark] = (164, 22, 22, 245)
    # 번짐: 바깥 이웃에 옅은 칸 몇 개
    nb = np.zeros_like(on)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): nb |= np.roll(np.roll(on, dy, 0), dx, 1)
    nb[0, :] = nb[-1, :] = False; nb[:, 0] = nb[:, -1] = False
    bleed = nb & ~on & (rs.rand(*on.shape) < .12); out[bleed] = (210, 70, 60, 110)
    return Image.fromarray(out, 'RGBA')

def seal(name, kind, rr, seed):
    n = 60; L = Image.new('L', (n * S, n * S), 0); d = ImageDraw.Draw(L); c = n * S / 2
    if kind == 'circle':
        ring(d, c, c, 27 * S, 27 * S, int(2.6 * S))
        chars = list(name)
        f = ImageFont.truetype(SERIF, (17 if len(chars) == 3 else 21) * S)
        step = (15 if len(chars) == 3 else 19) * S; y0 = c - step * (len(chars) - 1) / 2
        for i, ch in enumerate(chars):
            bb = d.textbbox((0, 0), ch, font=f); d.text((c - (bb[2] + bb[0]) / 2, y0 + i * step - (bb[3] + bb[1]) / 2), ch, font=f, fill=255)
    elif kind == 'oval':
        ring(d, c, c, 20 * S, 28 * S, int(2.4 * S)); ring(d, c, c, 16.5 * S, 24.5 * S, int(1 * S))
        chars = list(name); f = ImageFont.truetype(SERIF, (13 if len(chars) == 3 else 16) * S)
        step = (12 if len(chars) == 3 else 15) * S; y0 = c - step * (len(chars) - 1) / 2
        for i, ch in enumerate(chars):
            bb = d.textbbox((0, 0), ch, font=f); d.text((c - (bb[2] + bb[0]) / 2, y0 + i * step - (bb[3] + bb[1]) / 2), ch, font=f, fill=255)
    else:          # 사각 인장: 오른쪽 세로줄부터 이름, 왼쪽에 '印'
        d.rectangle([5 * S, 5 * S, 55 * S, 55 * S], outline=255, width=int(2.8 * S))
        chars = list(name) + ['印']
        cols = [chars[:2], chars[2:]] if len(chars) == 4 else [chars[:2], chars[2:]]
        f = ImageFont.truetype(SERIF, 19 * S)
        for ci, col in enumerate(cols):
            x = c + (11 if ci == 0 else -11) * S
            for ri, ch in enumerate(col):
                y = c + ((-11 + ri * 22) if len(col) == 2 else 0) * S
                bb = d.textbbox((0, 0), ch, font=f); d.text((x - (bb[2] + bb[0]) / 2, y - (bb[3] + bb[1]) / 2), ch, font=f, fill=255)
    return ink(L, rr, seed=seed)

def stamp(lines, shape, rr, seed, W=92, H=92, sizes=None, extra=None):
    L = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(L); cx, cy = W * S / 2, H * S / 2
    if shape == 'circle2': ring(d, cx, cy, 42 * S, 42 * S, int(3.2 * S)); ring(d, cx, cy, 36 * S, 36 * S, int(1.2 * S))
    elif shape == 'circle': ring(d, cx, cy, 42 * S, 42 * S, int(3.6 * S))
    elif shape == 'rect': d.rectangle([4 * S, 4 * S, W * S - 4 * S, H * S - 4 * S], outline=255, width=int(3.4 * S))
    elif shape == 'rect2':
        d.rectangle([3 * S, 3 * S, W * S - 3 * S, H * S - 3 * S], outline=255, width=int(3 * S)); d.rectangle([8 * S, 8 * S, W * S - 8 * S, H * S - 8 * S], outline=255, width=int(1.2 * S))
    elif shape == 'round': d.rounded_rectangle([4 * S, 4 * S, W * S - 4 * S, H * S - 4 * S], radius=14 * S, outline=255, width=int(3.4 * S))
    elif shape == 'oval': ring(d, cx, cy, W * S / 2 - 4 * S, H * S / 2 - 4 * S, int(3.2 * S)); ring(d, cx, cy, W * S / 2 - 9 * S, H * S / 2 - 9 * S, int(1.1 * S))
    sizes = sizes or [26] * len(lines); tot = sum(s * 1.1 for s in sizes); y = cy - tot * S / 2
    for t, s in zip(lines, sizes):
        f = ImageFont.truetype(GOTHIC, int(s * S)); bb = d.textbbox((0, 0), t, font=f)
        d.text((cx - (bb[2] + bb[0]) / 2, y + s * 1.1 * S / 2 - (bb[3] + bb[1]) / 2), t, font=f, fill=255); y += s * 1.1 * S
    if extra == 'bar':
        d.line([(cx - 28 * S, cy), (cx + 28 * S, cy)], fill=255, width=int(1.6 * S))
    return ink(L, rr, holes=.05, seed=seed)

if __name__ == '__main__':
    rr = random.Random(20261213); meta = {'signatures': {}, 'seals': {}, 'approve': [], 'reject': []}
    KINDS = ['circle', 'oval', 'square']; inkn = list(INKS)
    for i, nm in enumerate(STAFF):
        sigs = []
        for v in range(3):
            on = signature(nm, v, rr); col = inkn[(i + v) % 3]
            im = colorize(on, INKS[col]); bb = im.getbbox(); im = im.crop(bb)
            fn = 'sig_%d_%d.png' % (i, v); im.save(os.path.join(OUT, fn)); sigs.append({'file': fn, 'ink': col, 'w': im.width, 'h': im.height})
        meta['signatures'][nm] = sigs
        ks = [KINDS[i % 3], KINDS[(i + 1) % 3]]; seals = []
        for v, k in enumerate(ks):
            im = seal(nm, k, rr, i * 10 + v); bb = im.getbbox(); im = im.crop(bb)
            fn = 'seal_%d_%d.png' % (i, v); im.save(os.path.join(OUT, fn)); seals.append({'file': fn, 'kind': k, 'w': im.width, 'h': im.height})
        meta['seals'][nm] = seals
    AP = [(['결재'], 'circle2', [30], None, 92, 92), (['승 인'], 'round', [28], None, 104, 64), (['결재 완료'], 'rect2', [21], None, 116, 56),
          (['검토', '완료'], 'circle', [21, 21], None, 92, 92), (['APPROVED', '지력상사'], 'oval', [15, 13], None, 116, 72)]
    RJ = [(['반 려'], 'rect', [30], None, 104, 60), (['재작성 요청'], 'rect2', [19], None, 124, 54), (['반려'], 'circle2', [30], None, 92, 92),
          (['보완 요청'], 'round', [21], None, 112, 58), (['RETURNED', '반 려'], 'oval', [14, 16], None, 116, 72)]
    for key, lst in (('approve', AP), ('reject', RJ)):
        for j, (lines, shape, sizes, extra, W, H) in enumerate(lst):
            im = stamp(lines, shape, rr, 500 + j + (0 if key == 'approve' else 50), W, H, sizes, extra); bb = im.getbbox(); im = im.crop(bb)
            fn = '%s_%d.png' % (key, j); im.save(os.path.join(OUT, fn)); meta[key].append({'file': fn, 'text': ' / '.join(lines), 'w': im.width, 'h': im.height})
    im = stamp(['감사팀', '경 고'], 'rect2', rr, 900, 104, 76, [20, 22]); im = im.crop(im.getbbox()); im.save(os.path.join(OUT, 'audit.png'))
    meta['audit'] = {'file': 'audit.png', 'w': im.width, 'h': im.height}
    json.dump(meta, open(os.path.join(OUT, 'marks.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # 대조표
    sheet = Image.new('RGBA', (3 * 140 + 2 * 70 + 20, len(STAFF) * 70 + 260), (250, 247, 238, 255))
    for i, nm in enumerate(STAFF):
        for v in range(3):
            im = Image.open(os.path.join(OUT, 'sig_%d_%d.png' % (i, v))); sheet.alpha_composite(im, (10 + v * 140, 10 + i * 70))
        for v in range(2):
            im = Image.open(os.path.join(OUT, 'seal_%d_%d.png' % (i, v))); sheet.alpha_composite(im, (10 + 3 * 140 + v * 70, 6 + i * 70))
    x = 10
    for key in ('approve', 'reject'):
        x = 10
        for m in meta[key]:
            im = Image.open(os.path.join(OUT, m['file'])); sheet.alpha_composite(im, (x, len(STAFF) * 70 + (10 if key == 'approve' else 130))); x += im.width + 8
    sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(os.path.join(HERE, 'prev_marks.png'))
    print('marks ok')
