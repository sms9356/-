# 종이공 골인(basket) v5.5 — 텍스처(PIL): 창밖 도시 4종(석양·낮·야경·눈) · 모니터 화면 · 회의 발표 화면 · 달력 · 실적 그래프 · 명패
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
FB = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
def font(sz, b=True): return ImageFont.truetype(FB if b else FR, sz)
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def save(im, n): im.save(os.path.join(OUT, n + '.png'))

def city(name, sky, layers, win_col, win_p, sun=None, snow=False, seed=7, W=2048, H=768):
    """하늘 그라데이션 + 먼 곳부터 건물 3겹(안개로 흐려짐) + 불 켜진 창"""
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    stops = [(p, hx(c)) for p, c in sky]
    for y in range(H):
        t = y / (H - 1)
        for i in range(len(stops) - 1):
            if stops[i][0] <= t <= stops[i + 1][0]:
                u = (t - stops[i][0]) / (stops[i + 1][0] - stops[i][0]); d.line([0, y, W, y], fill=mix(stops[i][1], stops[i + 1][1], u)); break
    if sun:
        cx, cy, r, col = sun; g = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(g)
        for k in range(40, 0, -1): gd.ellipse([cx - r * k / 8, cy - r * k / 8, cx + r * k / 8, cy + r * k / 8], fill=int(255 * (1 - k / 40) ** 2.2))
        im = Image.composite(Image.new('RGB', (W, H), hx(col)), im, g.filter(ImageFilter.GaussianBlur(12))); d = ImageDraw.Draw(im)
    rnd = random.Random(seed)
    for li, (col, hmin, hmax, wmin, wmax, haze) in enumerate(layers):
        x = -rnd.randint(0, 80)
        while x < W:
            bw = rnd.randint(wmin, wmax); bh = rnd.randint(hmin, hmax); top = H - bh; c = hx(col)
            d.rectangle([x, top, x + bw, H], fill=c)
            if rnd.random() < .3: d.rectangle([x + bw * .3, top - rnd.randint(14, 40), x + bw * .42, top], fill=c)   # 옥상 설비
            if rnd.random() < .25: d.rectangle([x + bw * .15, top - 10, x + bw * .85, top], fill=mix(c, (0, 0, 0), .15))
            if snow: d.rectangle([x, top - 5, x + bw, top + 2], fill=(236, 240, 246))
            if li == len(layers) - 1 or li == len(layers) - 2:
                cw, ch = (9, 13) if li == len(layers) - 1 else (6, 9)
                for wy in range(top + 14, H - 6, ch + 9):
                    for wx in range(x + 8, x + bw - cw - 4, cw + 8):
                        if rnd.random() < win_p: d.rectangle([wx, wy, wx + cw, wy + ch], fill=mix(hx(win_col), c, rnd.uniform(0, .45)))
            x += bw + rnd.randint(2, 18)
        if haze: im = Image.blend(im, im.filter(ImageFilter.GaussianBlur(1.2)), .6); d = ImageDraw.Draw(im)
    if snow:
        for _ in range(1400):
            x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.choice([1, 1, 1.5, 2, 2.5])
            d.ellipse([x - r, y - r, x + r, y + r], fill=(250, 252, 255))
    save(im, name)

def screen(name, kind, W=512, H=320):
    im = Image.new('RGB', (W, H), hx('#f4f6fa')); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 26], fill=hx('#2b3a55')); d.text((12, 13), {'sheet': '지력상사 · 매출현황.xlsx', 'mail': '사내 메일', 'chart': '분기 보고서'}[kind], font=font(15), fill=(240, 244, 250), anchor='lm')
    rnd = random.Random(name)
    if kind == 'sheet':
        for r in range(12):
            y = 34 + r * 23; d.line([0, y, W, y], fill=hx('#cdd3dc'))
            for cix, cx in enumerate(range(0, W, 86)):
                d.line([cx, 26, cx, H], fill=hx('#cdd3dc'))
                if r and rnd.random() < .8: d.rectangle([cx + 8, y + 7, cx + 8 + rnd.randint(24, 64), y + 15], fill=hx('#5a6478' if cix else '#2b3a55'))
        d.rectangle([86, 34 + 23 * 4, 172, 34 + 23 * 5], outline=hx('#3d9a6a'), width=3)
    elif kind == 'mail':
        d.rectangle([0, 26, 150, H], fill=hx('#e3e8f0'))
        for r in range(9): y = 40 + r * 30; d.rectangle([12, y, 12 + rnd.randint(60, 120), y + 10], fill=hx('#8a94a6'))
        for r in range(7): y = 44 + r * 38; d.rectangle([164, y, 164 + rnd.randint(150, 320), y + 12], fill=hx('#2b3a55')); d.rectangle([164, y + 18, 164 + rnd.randint(200, 330), y + 26], fill=hx('#aab2c0'))
    else:
        vals = [rnd.randint(40, 200) for _ in range(7)]
        for i, v in enumerate(vals): x = 40 + i * 64; d.rectangle([x, 290 - v, x + 40, 290], fill=hx(['#2f6ab8', '#3d9a6a', '#f2bb66'][i % 3]))
        d.line([30, 290, 490, 290], fill=hx('#3a3d44'), width=3)
    save(im, 'scr_' + name)

def slide():
    im = Image.new('RGB', (1024, 576), hx('#fbfaf6')); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1024, 96], fill=hx('#2b3a55')); d.text((48, 48), '하반기 전략 회의', font=font(46), fill=(250, 246, 236), anchor='lm')
    d.text((976, 48), '지력상사', font=font(30), fill=hx('#f2bb66'), anchor='rm')
    vals = [120, 170, 150, 230, 300, 340]; labels = ['1월', '3월', '5월', '7월', '9월', '11월']
    for i, v in enumerate(vals):
        x = 90 + i * 92; d.rectangle([x, 500 - v, x + 58, 500], fill=hx('#2f6ab8' if i < 5 else '#b8402f')); d.text((x + 29, 524), labels[i], font=font(22, False), fill=hx('#3a3d44'), anchor='mm')
    d.line([70, 500, 650, 500], fill=hx('#3a3d44'), width=4)
    for i, t in enumerate(['매출 목표 120% 달성', '신규 거래처 18곳', '야근 줄이기(?)']):
        y = 190 + i * 90; d.ellipse([700, y - 10, 720, y + 10], fill=hx('#f2bb66')); d.text((738, y), t, font=font(30), fill=hx('#241c1a'), anchor='lm')
    save(im, 'slide')

def calendar():
    im = Image.new('RGB', (384, 448), hx('#fbfaf6')); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 384, 110], fill=hx('#b8402f')); d.text((192, 56), '12월', font=font(60), fill=(255, 250, 240), anchor='mm')
    for r in range(5):
        for c in range(7):
            n = r * 7 + c - 1
            if 1 <= n <= 31: d.text((32 + c * 53, 150 + r * 60), str(n), font=font(26, n % 7 == 0), fill=hx('#b8402f' if c == 0 else '#241c1a'), anchor='mm')
    d.ellipse([32 + 3 * 53 - 26, 150 + 3 * 60 - 26, 32 + 3 * 53 + 26, 150 + 3 * 60 + 26], outline=hx('#2f6ab8'), width=4)
    save(im, 'calendar')

def chart():
    im = Image.new('RGB', (640, 420), hx('#fbfaf6')); d = ImageDraw.Draw(im)
    d.text((320, 40), '지력상사 월별 실적', font=font(38), fill=hx('#2b3a55'), anchor='mm')
    pts = [(70, 330), (150, 300), (230, 312), (310, 250), (390, 220), (470, 160), (560, 110)]
    for x in range(70, 600, 80): d.line([x, 90, x, 360], fill=hx('#e3ddd0'))
    for y in range(110, 370, 50): d.line([50, y, 600, y], fill=hx('#e3ddd0'))
    d.line(pts, fill=hx('#3d9a6a'), width=9)
    for p in pts: d.ellipse([p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9], fill=hx('#2f6ab8'))
    d.polygon([(560, 70), (600, 110), (520, 110)], fill=hx('#b8402f'))
    save(im, 'chart')

def plaque(n, text, bg, fg, w=640, h=128, size=60, border=None):
    im = Image.new('RGB', (w, h), hx(bg)); d = ImageDraw.Draw(im)
    if border: d.rectangle([6, 6, w - 7, h - 7], outline=hx(border), width=5)
    d.text((w / 2, h / 2), text, font=font(size), fill=hx(fg), anchor='mm'); save(im, n)

def poster(n, title, sub, bg, fg):
    im = Image.new('RGB', (384, 512), hx(bg)); d = ImageDraw.Draw(im)
    d.text((192, 150), title, font=font(64), fill=hx(fg), anchor='mm'); d.text((192, 240), sub, font=font(30, False), fill=hx(fg), anchor='mm')
    d.rectangle([60, 330, 324, 338], fill=hx(fg)); d.text((192, 420), '지력상사', font=font(34), fill=hx(fg), anchor='mm'); save(im, n)

if __name__ == '__main__':
    city('bk_city_dusk', [(0, '#3b2d5c'), (.35, '#7a4a78'), (.62, '#d9785a'), (.85, '#f3a35c'), (1, '#f8c27a')],
         [('#8a5a7a', 260, 470, 60, 160, True), ('#6a4566', 200, 400, 80, 190, True), ('#3f2a44', 120, 300, 90, 220, False)], '#ffd98a', .35, sun=(1240, 560, 160, '#ffd08a'), seed=3)
    city('bk_city_day', [(0, '#6fa3d8'), (.6, '#a9cbe8'), (1, '#dfeaf2')],
         [('#a9b8c8', 260, 480, 60, 160, True), ('#8496aa', 200, 400, 80, 190, True), ('#5d6e82', 120, 300, 90, 220, False)], '#e8f2fa', .18, seed=11)
    city('bk_city_night', [(0, '#070b1c'), (.55, '#141c3a'), (1, '#2a2f55')],
         [('#1b2244', 260, 480, 60, 160, True), ('#141a36', 200, 400, 80, 190, True), ('#0c1026', 120, 300, 90, 220, False)], '#ffd27a', .42, seed=5)
    city('bk_city_snow', [(0, '#7d8aa6'), (.6, '#aab4c8'), (1, '#d5dbe6')],
         [('#9aa5b8', 260, 480, 60, 160, True), ('#7a869c', 200, 400, 80, 190, True), ('#566176', 120, 300, 90, 220, False)], '#ffe2a8', .3, snow=True, seed=9)
    for n, k in [('sheet', 'sheet'), ('mail', 'mail'), ('chart', 'chart'), ('sheet2', 'sheet')]: screen(n, k)
    slide(); calendar(); chart()
    plaque('bk_plaque', '지력상사', '#2b2e35', '#f2bb66', border='#c9a24a')
    plaque('bk_plaque_light', '지력상사  JIRYEOK', '#f4f3ef', '#2b3a55', border='#2b3a55', size=52)
    poster('bk_poster_safe', '정시 퇴근', '오늘 일은 오늘까지', '#3d755d', '#fbf6e6')
    poster('bk_poster_win', '따뜻한 겨울', '난방은 20℃', '#2f4a8a', '#fbf6e6')
    print('ok')

def planks(name, base, dark, light, seam, W=1024, n=7, seed=1):
    """마루 1장 = 1.05 m × 1.05 m, 널 n줄(세로로 길게) · 엇갈린 이음매 · 결 · 옹이"""
    rnd = random.Random(seed); im = Image.new('RGB', (W, W), hx(base)); d = ImageDraw.Draw(im); pw = W / n
    for i in range(n):
        x0 = round(i * pw); x1 = round((i + 1) * pw); y = -rnd.randint(0, W)
        while y < W:
            L = rnd.randint(int(W * .45), int(W * .9)); tone = rnd.uniform(-.12, .12)
            c = mix(hx(base), hx(light) if tone > 0 else hx(dark), abs(tone) * 3)
            d.rectangle([x0, y, x1, y + L], fill=c)
            for k in range(26):   # 결
                gx = x0 + rnd.uniform(2, pw - 2); amp = rnd.uniform(1, 5); col = mix(c, hx(dark) if rnd.random() < .7 else hx(light), rnd.uniform(.15, .45))
                pts = [(gx + math.sin(t / 40 + k) * amp, y + t) for t in range(0, L, 8)]
                if len(pts) > 1: d.line(pts, fill=col, width=rnd.choice([1, 1, 2]))
            if rnd.random() < .25:
                kx, ky = x0 + rnd.uniform(10, pw - 10), y + rnd.uniform(20, L - 20)
                for r in range(9, 0, -2): d.ellipse([kx - r * 1.6, ky - r, kx + r * 1.6, ky + r], outline=mix(c, hx(dark), .5))
            d.line([x0, y, x1, y], fill=hx(seam), width=3); y += L
        d.line([x0, 0, x0, W], fill=hx(seam), width=3)
    im = im.filter(ImageFilter.GaussianBlur(.6)); save(im, name)

if __name__ == '__main__':
    planks('floor_walnut', '#7a4a2a', '#4a2a14', '#9a6a40', '#24140a', seed=3)
    planks('floor_dark', '#5a3a24', '#2e1a0e', '#7a5434', '#140a04', seed=5)
    planks('floor_oak', '#b0804e', '#86582e', '#cfa06a', '#4a2e18', seed=8)
    print('planks ok')
