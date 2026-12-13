# 구내식당 배경용 텍스처(PIL): 사내식당 간판 · 창밖 저녁 풍경 · 벽 메뉴판
import os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); os.makedirs(D, exist_ok=True)
F = lambda s, b=True: ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf' if b else 'C:/Windows/Fonts/malgun.ttf', s)
random.seed(7)

def logo(d, x, y, s, base=(201, 162, 39), bld=(31, 52, 102)):
    d.rectangle([x, y + s * .86, x + s * 1.1, y + s], fill=base)
    for i, (hx, hh) in enumerate([(0, .55), (.38, .85), (.76, .65)]):
        d.rectangle([x + hx * s, y + s * (.86 - hh), x + hx * s + s * .3, y + s * .84], fill=bld)
        for wy in range(int(y + s * (.86 - hh) + s * .07), int(y + s * .8), max(2, int(s * .12))):
            d.rectangle([x + hx * s + s * .07, wy, x + hx * s + s * .23, wy + s * .04], fill=(235, 220, 160))

# 1) 칠판 간판(512×320)
im = Image.new('RGB', (512, 320), (34, 46, 40)); d = ImageDraw.Draw(im)
for i in range(1800):
    x, y = random.randrange(512), random.randrange(320); c = random.randint(38, 52); d.point((x, y), (c, c + 10, c + 4))
logo(d, 206, 34, 96, bld=(236, 236, 228))
d.text((256, 186), '지력상사', font=F(46), fill=(240, 238, 228), anchor='mm')
d.text((256, 254), '사내식당', font=F(60), fill=(250, 226, 140), anchor='mm')
im.filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(D, 'sign.png'))

# 2) 창밖 저녁 도시(768×512)
im = Image.new('RGB', (768, 512)); d = ImageDraw.Draw(im)
for y in range(512):
    t = y / 511; a = (88, 112, 178); b = (246, 176, 120); c = tuple(int(a[i] + (b[i] - a[i]) * min(1, t * 1.25)) for i in range(3)); d.line([(0, y), (768, y)], fill=c)
for i in range(16):
    w = random.randint(50, 110); h = random.randint(120, 330); x = random.randint(-30, 740); col = random.choice([(70, 78, 112), (84, 88, 126), (62, 70, 104), (96, 96, 134)])
    d.rectangle([x, 512 - h, x + w, 512], fill=col)
    for wy in range(512 - h + 12, 500, 18):
        for wx in range(x + 8, x + w - 8, 16):
            if random.random() < .55: d.rectangle([wx, wy, wx + 7, wy + 9], fill=random.choice([(255, 214, 140), (255, 236, 186), (238, 190, 120)]))
for i in range(9):  # 앞쪽 나무
    x = random.randint(0, 768); r = random.randint(46, 80); y = 512 - random.randint(10, 60)
    for k in range(40):
        ox, oy = random.gauss(0, r * .45), random.gauss(0, r * .35); rr = random.randint(10, 24)
        g = random.randint(80, 130); d.ellipse([x + ox - rr, y + oy - rr, x + ox + rr, y + oy + rr], fill=(40, g, 62))
im.filter(ImageFilter.GaussianBlur(1.2)).save(os.path.join(D, 'window.png'))

# 3) 벽 메뉴판(오늘의 식단) — 글씨는 장식, 게임 정답과 무관
im = Image.new('RGB', (384, 512), (250, 246, 236)); d = ImageDraw.Draw(im)
d.rectangle([0, 0, 384, 86], fill=(31, 52, 102)); d.text((192, 44), '주간 식단표', font=F(40), fill=(255, 255, 255), anchor='mm')
for i, dname in enumerate(['월', '화', '수', '목', '금']):
    y = 110 + i * 78; d.rectangle([20, y, 364, y + 62], outline=(200, 190, 170), width=2)
    d.text((48, y + 31), dname, font=F(30), fill=(196, 72, 52), anchor='mm')
    for j in range(3): d.rectangle([84, y + 12 + j * 16, 84 + random.randint(150, 260), y + 20 + j * 16], fill=(190, 180, 160))
im.save(os.path.join(D, 'menu_board.png'))
print('tex ok')
