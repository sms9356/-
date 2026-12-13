# 야근 모기 — 창밖 하늘(도트): 낮·노을·밤 + 도시 스카이라인 + 구름 스프라이트
# 배경 그림의 창 유리는 투명이라, 게임이 이 하늘을 먼저 깔고 구름을 천천히 움직인 뒤 배경을 덮는다.
import os, random
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); DST = os.path.join(HERE, 'pixel'); os.makedirs(DST, exist_ok=True)
W, H = 426, 84

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def bands(d, cols, y0=0, y1=H):
    n = len(cols); hh = (y1 - y0) / n
    for i, c in enumerate(cols):
        a, b = int(y0 + i * hh), int(y0 + (i + 1) * hh); d.rectangle([0, a, W, b], fill=c)
        if i:  # 경계 한 줄은 체크 무늬로 섞음
            for x in range(0, W, 2): d.point((x + (a % 2), a), fill=cols[i - 1])

def skyline(d, R, base, cols, win=None, wp=.0, trees=None):
    for layer, (col, hmin, hmax, wmin, wmax) in enumerate(cols):
        x = R.randint(-10, 0)
        while x < W:
            w = R.randint(wmin, wmax); h = R.randint(hmin, hmax); d.rectangle([x, base - h, x + w, base + 10], fill=col)
            if R.random() < .3: d.rectangle([x + w // 3, base - h - R.randint(3, 6), x + w // 3 + 1, base - h], fill=col)
            if win and layer == len(cols) - 1:
                for yy in range(base - h + 3, base, 4):
                    for xx in range(x + 2, x + w - 1, 3):
                        if R.random() < wp: d.point((xx, yy), fill=win); d.point((xx, yy + 1), fill=win)
            x += w + R.randint(0, 3)
    if trees:
        for x in range(-4, W, 5):
            r = R.randint(3, 6); d.ellipse([x, base - r - 2, x + r * 2, base + 4], fill=trees[0]); d.point((x + r // 2, base - r), fill=trees[1])

def sky(name, seed, grad, city, win=None, wp=0., trees=None, sun=None, stars=False, moon=False):
    R = random.Random(seed); im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    bands(d, [hexc(c) for c in grad])
    if stars:
        for _ in range(70): x, y = R.randint(0, W - 1), R.randint(0, 44); d.point((x, y), fill=(255, 255, 230) if R.random() < .6 else (190, 200, 255))
    if moon: d.ellipse([330, 10, 346, 26], fill=hexc('#fff3c4')); d.ellipse([336, 8, 352, 24], fill=hexc(grad[0]))
    if sun: cx, cy, r, c1, c2 = sun; d.ellipse([cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3], fill=hexc(c2)); d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=hexc(c1))
    skyline(d, R, 70, [(hexc(c), a, b, e, f) for c, a, b, e, f in city], hexc(win) if win else None, wp, [hexc(t) for t in trees] if trees else None)
    im.save(os.path.join(DST, 'sky_' + name + '.png'))

sky('day', 1, ['#4f9fe2', '#61aceb', '#78bbf0', '#90c9f3', '#a9d6f6', '#c4e4f9'], [('#a9c6dd', 18, 40, 10, 22), ('#7f9fbe', 10, 30, 8, 18)], '#d9ecf8', .35, ['#4f9a44', '#7cc062'])
sky('day2', 5, ['#5aa6e6', '#6db3ec', '#86c3f1', '#a2d1f5', '#bfe0f8', '#d6ebfa'], [('#b4cbe0', 22, 46, 12, 26), ('#8aa6c2', 12, 34, 9, 20)], '#e2f0fa', .3, None)
sky('sunset', 2, ['#5a3f8e', '#8a4f9a', '#c8638e', '#f2867a', '#ffa86a', '#ffc978'], [('#9a5a86', 16, 38, 10, 22), ('#5a3456', 10, 30, 8, 18)], '#ffd27a', .3, None, sun=(120, 56, 12, '#fff0b0', '#ffd27a'))
sky('night', 3, ['#0b1028', '#101838', '#152046', '#1b2a56', '#233466', '#2c3f74'], [('#1e2846', 18, 42, 10, 22), ('#141a30', 10, 32, 8, 18)], '#ffd86a', .45, None, stars=True, moon=True)
sky('pantry', 4, ['#62b0ea', '#7cbdee', '#97cbf2', '#b2d9f6', '#cbe6f9', '#e0f0fb'], [('#b9cfe2', 14, 34, 12, 24), ('#93afca', 8, 24, 10, 20)], '#e6f2fb', .3, ['#5aa04a', '#86c46a'])

# 구름 3종 × (낮·노을) — 투명 바탕
def cloud(seed, w, h, c1, c2, c3):
    R = random.Random(seed); im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    for i in range(5):
        r = R.randint(h // 3, h // 2); x = R.randint(r, w - r); y = h - r - R.randint(0, h // 5)
        d.ellipse([x - r, y - r, x + r, y + r], fill=c1)
    d.rectangle([4, h - 5, w - 5, h - 1], fill=c2)
    px = im.load()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and y > h * .62: px[x, y] = c2
            if px[x, y][3] and y > h * .85: px[x, y] = c3
    return im
for k, (w, h) in enumerate([(46, 16), (32, 12), (60, 18)]):
    cloud(k, w, h, (255, 255, 255, 255), (226, 238, 249, 255), (198, 218, 238, 255)).save(os.path.join(DST, f'cloud_day{k}.png'))
    cloud(k, w, h, (255, 214, 190, 255), (240, 168, 160, 255), (196, 120, 150, 255)).save(os.path.join(DST, f'cloud_sunset{k}.png'))
    cloud(k, w, h, (58, 70, 110, 255), (44, 54, 92, 255), (36, 44, 78, 255)).save(os.path.join(DST, f'cloud_night{k}.png'))
print('sky ok')
