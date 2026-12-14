# 직장인 필수템(merge) v5.0 — Blender용 텍스처(시스템 파이썬 + PIL). 글씨는 회사 이름 '지력상사'만, 의약품 브랜드·효능 표시 없음
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, math, os
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); os.makedirs(T, exist_ok=True)
FB = 'C:/Windows/Fonts/malgunbd.ttf'
def F(s): return ImageFont.truetype(FB, s)
def noise(im, amt, seed=1):
    r = random.Random(seed); px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            p = px[x, y]; d = r.randint(-amt, amt); px[x, y] = tuple(max(0, min(255, c + d)) for c in p[:3]) + tuple(p[3:])
    return im
def emblem(d, cx, cy, r, col, bg):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col); d.ellipse((cx - r * .5, cy - r * .5, cx + r * .5, cy + r * .5), fill=bg)
    d.rectangle((cx - r * .12, cy - r, cx + r * .12, cy - r * .5), fill=bg)

# 종이컵 옆면(가로 = 둘레). 원통에 감싸서 씀
def cup(name, base, band, band2=None, logo=False, kraft=False):
    W, H = 512, 256; im = Image.new('RGB', (W, H), base); d = ImageDraw.Draw(im)
    if kraft: noise(im, 10, 3)
    d.rectangle((0, 70, W, 150), fill=band)
    if band2: d.rectangle((0, 150, W, 162), fill=band2); d.rectangle((0, 58, W, 70), fill=band2)
    if logo:
        for cx in (128, 384):
            emblem(d, cx - 70, 110, 26, '#f2bb66', band); d.text((cx - 36, 110), '지력상사', font=F(34), fill='#fffdf8', anchor='lm')
    else:
        for cx in (128, 384):
            for k in range(3): d.ellipse((cx - 50 + k * 34, 98, cx - 26 + k * 34, 122), fill='#fffdf8' if not kraft else '#f6ead6')
    im.save(os.path.join(T, name))
cup('cup_white.png', '#fbfaf6', '#b9763c', '#7a4a2a')
cup('cup_kraft.png', '#c79a68', '#8a5a34', kraft=True)
cup('cup_cream.png', '#f4e6c8', '#d98a4a', '#fbfaf6')
cup('cup_jr.png', '#fbfaf6', '#22355f', '#c9a24a', logo=True)
cup('cup_take.png', '#fbfaf6', '#3d755d')

# 파스 포장(앞면) — 녹색 띠 + 십자 무늬(브랜드 없음)
def pack(name, base, band, mark):
    W, H = 512, 384; im = Image.new('RGB', (W, H), base); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 150, H), fill=band)
    d.rectangle((60, 150, 90, 234), fill=mark); d.rectangle((33, 177, 117, 207), fill=mark)
    for i in range(5): d.rounded_rectangle((200, 90 + i * 44, 460 - i * 30, 108 + i * 44), 8, fill=band if i == 0 else '#d6dccf')
    for x in range(0, W, 16): d.line((x, 0, x + 8, 0), fill='#bfc5b8', width=10); d.line((x, H, x + 8, H), fill='#bfc5b8', width=10)
    im.save(os.path.join(T, name))
pack('patch_white.png', '#f6f7f2', '#3d9a5d', '#fbfaf6')
pack('patch_green.png', '#3d9a5d', '#24704a', '#f6f7f2')
pack('patch_beige.png', '#efe1c6', '#b98a5e', '#fbfaf6')
# 파스 천(구멍 송송)
im = Image.new('RGB', (512, 512), '#ead7b5'); noise(im, 8, 5); d = ImageDraw.Draw(im)
for y in range(24, 512, 48):
    for x in range(24 + (y // 48 % 2) * 24, 512, 48): d.ellipse((x - 6, y - 6, x + 6, y + 6), fill='#c9b18a')
im.save(os.path.join(T, 'patch_cloth.png'))

# 연차 서류들(글씨 대신 줄·칸·붉은 도장)
def doc(name, kind):
    W, H = 384, 512; im = Image.new('RGB', (W, H), '#fbf8f0'); d = ImageDraw.Draw(im)
    if kind == 'form':
        d.rectangle((40, 40, 344, 92), fill='#2f4a7a'); d.rectangle((40, 110, 344, 112), fill='#9aa3b4')
        for i in range(8): d.rectangle((40, 140 + i * 34, 340 - (i % 3) * 50, 150 + i * 34), fill='#c3c9d4')
        d.rectangle((40, 420, 150, 470), outline='#9aa3b4', width=4); d.rectangle((170, 420, 280, 470), outline='#9aa3b4', width=4)
    elif kind == 'cal':
        d.rectangle((0, 0, W, 120), fill='#c0392b')
        for r in range(5):
            for c in range(7):
                x, y = 20 + c * 50, 150 + r * 66; d.rectangle((x, y, x + 40, y + 50), fill='#cfc2a6')
        for c in (4, 5, 6): x, y = 20 + c * 50, 150 + 2 * 66; d.rectangle((x, y, x + 40, y + 50), fill='#f6c35a')
        d.ellipse((20 + 4 * 50 - 14, 150 + 2 * 66 - 12, 20 + 6 * 50 + 54, 150 + 2 * 66 + 62), outline='#c0392b', width=8)
    else:  # approved
        d.rectangle((40, 40, 344, 80), fill='#3d755d')
        for i in range(9): d.rectangle((40, 110 + i * 30, 340 - (i % 4) * 40, 120 + i * 30), fill='#c3c9d4')
    if kind in ('form', 'approved'):
        st = Image.new('RGBA', (180, 180), (0, 0, 0, 0)); s = ImageDraw.Draw(st)
        s.ellipse((10, 10, 170, 170), outline=(200, 40, 40, 230), width=14); s.ellipse((50, 50, 130, 130), fill=(200, 40, 40, 200))
        st = st.rotate(-14); im.paste(st, (190, 300) if kind == 'approved' else (230, 360), st)
    im.save(os.path.join(T, 'vac_%s.png' % kind))
for k in ('form', 'cal', 'approved'): doc(None, k)
# 휴가권(티켓)
im = Image.new('RGB', (512, 256), '#f6c35a'); d = ImageDraw.Draw(im)
d.rectangle((0, 0, 140, 256), fill='#e0607a'); [d.ellipse((130, y, 150, y + 20), fill='#f6c35a') for y in range(10, 256, 36)]
d.ellipse((30, 80, 110, 160), fill='#fbfaf6'); d.rectangle((180, 60, 460, 80), fill='#fbfaf6'); d.rectangle((180, 110, 400, 124), fill='#fff1c9'); d.rectangle((180, 150, 430, 164), fill='#fff1c9')
im.save(os.path.join(T, 'ticket.png'))
# 지력상사 텀블러 띠
im = Image.new('RGB', (512, 128), '#1d2c4f'); d = ImageDraw.Draw(im)
for cx in (128, 384): emblem(d, cx - 70, 64, 24, '#c9a24a', '#1d2c4f'); d.text((cx - 38, 64), '지력상사', font=F(32), fill='#c9a24a', anchor='lm')
im.save(os.path.join(T, 'tumbler_jr.png'))

# 창밖 도시(배경용) — 밤(보라)·낮·겨울·노을. 2:1
def city(name, top, bot, bld, win, n_win=.35, snow=False, stars=False, seed=4):
    W, H = 1024, 512; r = random.Random(seed); im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H; d.line((0, y, W, y), fill=tuple(int(a + (b - a) * t) for a, b in zip(top, bot)))
    if stars:
        for i in range(80): x, y = r.randrange(W), r.randrange(H // 2); d.point((x, y), fill=(255, 255, 255)); d.point((x + 1, y), fill=(200, 200, 255))
    for layer, (k, dark) in enumerate([(.55, 1.15), (.8, 1.0)]):
        x = -20
        while x < W:
            bw = r.randint(50, 120); bh = int(r.randint(140, 380) * k)
            col = tuple(int(c * dark) for c in bld) if layer == 0 else bld
            col = tuple(min(255, int(c * (1.25 if layer == 0 else 1))) for c in bld)
            d.rectangle((x, H - bh, x + bw, H), fill=col)
            for wy in range(H - bh + 14, H - 10, 22):
                for wx in range(x + 8, x + bw - 10, 16):
                    if r.random() < n_win: d.rectangle((wx, wy, wx + 8, wy + 11), fill=win)
            if snow: d.rectangle((x, H - bh - 5, x + bw, H - bh + 3), fill=(240, 244, 250))
            x += bw + r.randint(2, 14)
    if snow:
        for i in range(400): x, y = r.randrange(W), r.randrange(H); d.ellipse((x, y, x + 3, y + 3), fill=(245, 248, 255))
    im.save(os.path.join(T, name))
city('city_night.png', (40, 30, 90), (120, 70, 140), (50, 42, 84), (255, 214, 120), .4, stars=True)
city('city_boss.png', (24, 30, 60), (70, 60, 110), (36, 36, 60), (255, 220, 150), .3, stars=True, seed=7)
city('city_day.png', (120, 180, 235), (205, 228, 245), (150, 165, 190), (220, 235, 250), .25, seed=9)
city('city_winter.png', (70, 90, 130), (170, 180, 205), (80, 90, 120), (255, 220, 150), .35, snow=True, seed=11)
city('city_dusk.png', (240, 150, 90), (250, 205, 150), (120, 90, 110), (255, 230, 170), .2, seed=13)
# 액자·포스터 그림(탕비실): 커피콩 일러스트
im = Image.new('RGB', (256, 320), '#f3e7d3'); d = ImageDraw.Draw(im)
for i in range(6):
    x, y = 50 + (i % 3) * 70, 90 + (i // 3) * 110; d.ellipse((x - 26, y - 36, x + 26, y + 36), fill='#6b4a3a'); d.arc((x - 10, y - 34, x + 10, y + 34), 260, 100, fill='#3e2a20', width=6)
im.save(os.path.join(T, 'poster_bean.png'))
print('tex ok')
