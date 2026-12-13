# 퇴근 버스 — 야간 도시 배경 5종(도트, 426×274). 하늘은 비워 둠(게임이 날씨별로 그림)
#   scene_<id>.png : 먼 건물 · 가까운 건물 · 가로수 · 난간 · 가로등 · 인도 · 연석 · 도로(한 장)
#   bg_meta.json   : 깜빡일 창문 불빛 · 가로등 머리 위치 · 간판 글자 칸
#   논리 기준(모든 배경 공통): 인도 윗면 y 192 · 캐릭터 발 y 203 · 연석 y 207~211 · 버스 바퀴 접지 y 226
import os, sys, json, random
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'bgs'); os.makedirs(OUT, exist_ok=True)
AW, AH = 426, 274
SIDE, CURB, ROAD = 192, 207, 211

def hx(c):
    if isinstance(c, tuple): return c
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): a, b = hx(a), hx(b); return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

class Pic:
    def __init__(s, rr): s.im = Image.new('RGBA', (AW, AH), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.rr = rr; s.lights = []; s.lamps = []; s.signs = []
    def r(s, x0, y0, x1, y1, c, a=255):
        if x1 < x0 or y1 < y0: return
        s.d.rectangle([x0, y0, x1, y1], fill=hx(c) + (a,))
    def p(s, x, y, c, a=255):
        if 0 <= x < AW and 0 <= y < AH: s.im.putpixel((int(x), int(y)), hx(c) + (a,))

def windows(P, x0, y0, x1, y1, cols, on=.5, ww=2, wh=3, gx=5, gy=6, off='#0f0c22', twinkle=.15, floors=False):
    rr = P.rr
    for y in range(y0, y1 - wh + 1, gy):
        lit_floor = rr.random() < on
        for x in range(x0, x1 - ww + 1, gx):
            lit = (lit_floor and rr.random() < .8) if floors else rr.random() < on
            if lit:
                c = rr.choice(cols); P.r(x, y, x + ww - 1, y + wh - 1, c); P.r(x, y, x + ww - 1, y, mix(c, '#ffffff', .35))
                if rr.random() < twinkle: P.lights.append([x, y, ww, wh, '#%02x%02x%02x' % hx(c)])
            else: P.r(x, y, x + ww - 1, y + wh - 1, off)

def building(P, x, w, top, base, col, edge, cols, on=.5, roof=True, kind='office'):
    rr = P.rr; P.r(x, top, x + w - 1, base, col); P.r(x, top, x, base, edge); P.r(x + w - 1, top, x + w - 1, base, mix(col, '#000000', .3))
    if roof:
        P.r(x - 1, top - 1, x + w, top, edge)
        if rr.random() < .5: ax = x + rr.randint(2, max(2, w - 4)); P.r(ax, top - rr.randint(4, 9), ax, top - 2, edge); P.p(ax, top - 10, '#ff5a5a')
        if rr.random() < .4: P.r(x + 2, top - 3, x + min(w - 3, 7), top - 2, mix(col, '#000000', .2))
    if kind == 'office': windows(P, x + 2, top + 3, x + w - 2, base - 3, cols, on, 2, 3, 4, 5, floors=rr.random() < .5)
    elif kind == 'glass':
        for y in range(top + 2, base - 2, 4):
            lit = rr.random() < on; c = rr.choice(cols) if lit else mix(col, '#7090c0', .18)
            P.r(x + 2, y, x + w - 3, y + 2, c)
            for xx in range(x + 2, x + w - 2, 6): P.r(xx, y, xx, y + 2, mix(col, '#000000', .2))
            if lit and rr.random() < .2: P.lights.append([x + 2, y, w - 4, 3, '#%02x%02x%02x' % hx(c)])
    elif kind == 'apt':
        for y in range(top + 3, base - 3, 7):
            P.r(x + 1, y + 4, x + w - 2, y + 4, mix(col, '#ffffff', .12))
            for xx in range(x + 3, x + w - 4, 7):
                if rr.random() < on:
                    c = rr.choice(cols); P.r(xx, y, xx + 3, y + 3, c); P.r(xx, y, xx + 3, y, mix(c, '#ffffff', .3))
                    if rr.random() < .12: P.lights.append([xx, y, 4, 4, '#%02x%02x%02x' % hx(c)])
                else: P.r(xx, y, xx + 3, y + 3, '#120e26')
    elif kind == 'shop':
        windows(P, x + 2, top + 3, x + w - 2, base - 16, cols, on, 3, 3, 5, 6)

def far_city(P, base, cols, col='#2b2556', col2='#342c63', hmin=40, hmax=95, on=.18):
    rr = P.rr; x = -rr.randint(0, 8)
    while x < AW:
        w = rr.randint(12, 26); top = base - rr.randint(hmin, hmax); c = rr.choice([col, col2])
        P.r(x, top, x + w, base, c)
        for y in range(top + 3, base - 2, 5):
            for xx in range(x + 2, x + w - 1, 4):
                if rr.random() < on: P.r(xx, y, xx, y + 1, mix(rr.choice(cols), c, .45))
        if rr.random() < .3: ax = x + w // 2; P.r(ax, top - 6, ax, top - 1, c); P.p(ax, top - 7, '#ff6b6b')
        x += w + rr.randint(0, 3)

def tree(P, x, base, h=26, col='#1f4a33', col2='#2c6343', bare=False, snow=False):
    rr = P.rr; P.r(x, base - h // 2, x + 1, base, '#3a2a22')
    if bare:
        for k in range(16):
            yy = base - h // 2 - rr.randint(2, h // 2 + 6); d = rr.choice([-1, 1]); L = rr.randint(4, 11)
            for t in range(L): P.p(x + d * t, yy - t // 2, '#4a3a32')
            if snow: P.p(x + d * (L - 1), yy - (L - 1) // 2 - 1, '#eef4ff')
        P.r(x, base - h, x + 1, base - h // 2, '#4a3a32')
        return
    cy = base - h // 2 - 6; R = h // 2
    for yy in range(-R, R + 1):
        for xx in range(-R, R + 1):
            if xx * xx + yy * yy * 1.5 <= R * R + rr.randint(-4, 4):
                c = col2 if (xx + yy * 1.3) < -R * .2 else col
                if rr.random() < .08: c = mix(c, '#000000', .3)
                P.p(x + xx, cy + yy, c)
    if snow:
        for xx in range(-R + 2, R - 1):
            if rr.random() < .7: P.p(x + xx, cy - int((R * R - xx * xx) ** .5 / 1.25), '#e9f1ff')

def hedge(P, x0, x1, y, col='#24503a', col2='#336b4a'):
    rr = P.rr
    for x in range(x0, x1):
        h = 6 + int(2 * (1 + ((x * 7) % 5) / 5)); P.r(x, y - h, x, y, col)
        if rr.random() < .5: P.p(x, y - h, col2); P.p(x, y - h + 1, col2)
        if rr.random() < .15: P.p(x, y - h + 3, '#173826')

def rail(P, x0, x1, y, col='#8b8aa0', dark='#4b4a60'):
    P.r(x0, y - 9, x1, y - 8, col); P.r(x0, y - 4, x1, y - 4, dark)
    for x in range(x0, x1, 22): P.r(x, y - 10, x + 1, y, col); P.r(x + 1, y - 10, x + 1, y, dark)

def lamp(P, x, base, h=58, col='#5a5870', head='#2c2a3a', style=0):
    P.r(x, base - h, x + 1, base, col); P.r(x + 2, base - h, x + 2, base, mix(col, '#000000', .3)); P.r(x - 1, base - 3, x + 3, base, col)
    if style == 0:
        P.r(x, base - h - 1, x + 9, base - h, col); P.r(x + 6, base - h + 1, x + 11, base - h + 2, head); P.r(x + 7, base - h + 3, x + 10, base - h + 3, '#fff0b8')
        P.lamps.append([x + 8.5, base - h + 3])
    else:
        P.r(x - 2, base - h - 4, x + 3, base - h, head); P.r(x - 1, base - h - 3, x + 2, base - h - 1, '#fff0b8'); P.lamps.append([x + .5, base - h - 2])

def bollard_light(P, x, base):
    P.r(x, base - 8, x + 3, base, '#2a2834'); P.r(x, base - 8, x + 3, base - 8, '#4a4858'); P.r(x + 1, base - 7, x + 2, base - 5, '#ffe08a'); P.lamps.append([x + 1.5, base - 6, 'small'])

def ground(P, side='#6c6580', side2='#5d5670', curb='#a9a3b8', road='#262434', road2='#2c2a3c', lane='#c9c6d6', tiles=12, brick=False, snow=False, buslane=False):
    rr = P.rr
    P.r(0, SIDE, AW, CURB - 1, side)
    for y in range(SIDE + 3, CURB, 5): P.r(0, y, AW, y, side2)
    for i, y in enumerate(range(SIDE, CURB, 5)):
        for x in range(-((i * 7) % tiles), AW, tiles if not brick else 8): P.r(x, y, x, min(CURB - 1, y + 4), side2)
    if brick:
        for k in range(160): x, y = rr.randrange(AW), rr.randrange(SIDE, CURB); P.p(x, y, mix(side, '#a05040', .25))
    P.r(0, SIDE, AW, SIDE, mix(side, '#ffffff', .2))
    P.r(0, CURB, AW, CURB + 1, curb); P.r(0, CURB + 2, AW, ROAD - 1, mix(curb, '#000000', .35))
    for x in range(0, AW, 16): P.r(x, CURB, x, CURB + 1, mix(curb, '#000000', .2))
    P.r(0, ROAD, AW, AH, road)
    for k in range(700): x, y = rr.randrange(AW), rr.randrange(ROAD, AH); P.p(x, y, road2)
    P.r(0, ROAD, AW, ROAD + 1, mix(road, '#000000', .3))
    if buslane:
        P.r(0, 238, AW, 239, '#3d6fd6')
        for x in range(4, AW, 34): P.r(x, 255, x + 17, 256, '#3d6fd6')
    else:
        for x in range(10, AW, 40): P.r(x, 252, x + 19, 253, lane)
    if snow:
        for x in range(AW):
            hh = 2 + (x * 13 % 7 > 4) + (x * 5 % 11 > 8); P.r(x, CURB - hh, x, CURB - 1, '#e6eefc'); P.p(x, CURB - hh, '#ffffff')
            if x % 3: P.p(x, ROAD + (x * 7) % 3, '#cdd8ec')
        for k in range(140): x, y = rr.randrange(AW), rr.randrange(SIDE, CURB - 3); P.p(x, y, '#dfe8f8')

def store(P, x, w, base, sign, glow='#eaf6ff', h=26, stripe=None):
    P.r(x, base - h, x + w, base, '#3a3550'); P.r(x + 1, base - h + 9, x + w - 1, base - 1, glow)
    for xx in range(x + 1, x + w, 9): P.r(xx, base - h + 9, xx, base - 1, '#8a96a8')
    P.r(x - 1, base - h, x + w + 1, base - h + 7, sign); P.r(x, base - h + 7, x + w, base - h + 7, mix(sign, '#000000', .35))
    if stripe: P.r(x - 1, base - h + 5, x + w + 1, base - h + 6, stripe)
    P.signs.append([x, base - h, w, 7])
    for k in range(3): P.r(x + 4 + k * 7, base - 10, x + 7 + k * 7, base - 2, '#c9a77a')

def neon(P, x, y, w, h, c):
    P.r(x - 1, y - 1, x + w, y + h, '#14101f'); P.r(x, y, x + w - 1, y, c); P.r(x, y + h - 1, x + w - 1, y + h - 1, c); P.r(x, y, x, y + h - 1, c); P.r(x + w - 1, y, x + w - 1, y + h - 1, c)
    for k in range(2, w - 2, 3): P.r(x + k, y + 2, x + k + 1, y + h - 3, mix(c, '#ffffff', .25))
    P.lights.append([x, y, w, h, '#%02x%02x%02x' % hx(c)])

WARM = ['#ffd27a', '#ffc35e', '#ffe3a0', '#ffb04e']; COOL = ['#9fd0ff', '#bfe0ff']
def scene(bid, seed):
    rr = random.Random(seed); P = Pic(rr)
    if bid == 'downtown':
        far_city(P, 190, WARM + COOL, '#2d2658', '#372d66', 50, 110)
        x = -4
        while x < AW:
            w = rr.randint(22, 40); top = rr.randint(70, 130); k = rr.choice(['office', 'office', 'apt', 'glass'])
            building(P, x, w, top, 190, rr.choice(['#1d1838', '#221c42', '#1a1734']), '#3b3366', WARM + WARM + COOL, .36, kind=k); x += w + rr.randint(1, 5)
        hedge(P, 0, AW, 191); rail(P, 0, AW, 192); [lamp(P, x, 196) for x in (150, 330)]; [bollard_light(P, x, 194) for x in (35, 245, 400)]
        ground(P)
    elif bid == 'office':
        far_city(P, 190, COOL + WARM, '#272554', '#2f2c60', 60, 120, .25)
        building(P, 150, 120, 20, 190, '#1a2244', '#3a4a80', ['#a7d3ff', '#cfe6ff', '#ffe3a0'], .55, kind='glass')
        P.r(176, 28, 243, 38, '#0e1428'); P.r(177, 29, 242, 37, '#1b2a55'); P.signs.append([177, 29, 66, 9, 'brand'])
        for x, w in ((-2, 38), (40, 46), (290, 44), (338, 36), (378, 50)):
            building(P, x, w, rr.randint(60, 110), 190, rr.choice(['#1d1838', '#211b40']), '#3b3366', WARM + COOL, .5, kind=rr.choice(['office', 'glass']))
        store(P, 92, 52, 190, '#2f9a58', stripe='#f2c33a'); store(P, 290, 40, 190, '#3a6fd6', '#fff6e0')
        [tree(P, x, 190, 30) for x in (20, 275, 410)]
        [lamp(P, x, 196, 60, style=1) for x in (155, 360)]
        ground(P, '#77708a', '#676079', buslane=True)
    elif bid == 'residential':
        far_city(P, 186, WARM, '#2a2552', '#30295a', 25, 70, .12)
        x = -3
        while x < AW:
            w = rr.randint(28, 44); top = rr.randint(120, 150); k = rr.choice(['apt', 'shop'])
            building(P, x, w, top, 190, rr.choice(['#2a2240', '#30263f', '#2b2838']), '#4a3e5e', WARM, .55, roof=False, kind=k)
            P.r(x - 1, top - 3, x + w, top - 1, '#3a2e46'); P.r(x - 2, top - 4, x + w + 1, top - 4, '#57475f')
            x += w + rr.randint(2, 8)
        store(P, 170, 44, 190, '#e06a3a', '#fff3d8', stripe='#f7d060')
        for x in (12, 110, 250, 300, 395): tree(P, x, 190, rr.randint(26, 34), '#1d4630', '#2a6040')
        lamp(P, 222, 196, 52); [bollard_light(P, x, 194) for x in (60, 350)]
        ground(P, '#7a6a72', '#6a5a62', brick=True)
    elif bid == 'nightlife':
        far_city(P, 186, WARM + COOL, '#2c2152', '#36285e', 50, 100, .22)
        x = -2; NE = ['#ff5fa8', '#5ff0ff', '#ffe25f', '#a07bff', '#ff8a4a', '#6bff9a']
        while x < AW:
            w = rr.randint(26, 40); top = rr.randint(70, 120)
            building(P, x, w, top, 190, rr.choice(['#1b1530', '#21183a']), '#3d2f5e', WARM, .42, kind='shop')
            for k in range(rr.randint(1, 3)):
                ww = rr.randint(8, w - 6); hh = rr.choice([5, 7, 9]); neon(P, x + rr.randint(2, w - ww - 2), rr.randint(top + 6, 160), ww, hh, rr.choice(NE))
            vy = rr.randint(top + 10, 150); nc = rr.choice(NE); P.r(x + w - 4, vy, x + w - 1, vy + 22, '#14101f'); P.r(x + w - 3, vy + 1, x + w - 2, vy + 21, nc); P.lights.append([x + w - 3, vy + 1, 2, 21, nc])
            P.r(x + 2, 176, x + w - 3, 179, rr.choice(['#b8402f', '#2f6db8', '#3b8f5a'])); P.r(x + 3, 180, x + w - 4, 189, '#ffd9a0')
            for lx in range(x + 4, x + w - 4, 7): P.r(lx, 170, lx + 1, 172, '#ff7a5a'); P.lights.append([lx, 170, 2, 3, '#ff7a5a'])
            x += w + rr.randint(0, 3)
        lamp(P, 200, 196, 56, style=1); [bollard_light(P, x, 194) for x in (40, 330)]
        ground(P, '#6a5f78', '#5b5168')
    elif bid == 'winter':
        far_city(P, 190, WARM, '#2a3060', '#323a6c', 40, 100, .2)
        x = -3
        while x < AW:
            w = rr.randint(24, 40); top = rr.randint(80, 135)
            building(P, x, w, top, 190, rr.choice(['#1c2242', '#20284a']), '#41508a', WARM, .38, kind=rr.choice(['office', 'apt']))
            P.r(x - 1, top - 2, x + w, top - 1, '#e6eefc'); P.r(x, top - 3, x + w - 1, top - 3, '#ffffff')
            for y in range(top + 8, 186, 12):
                if rr.random() < .5: P.r(x + 1, y, x + w - 2, y, '#c9d6f0')
            x += w + rr.randint(1, 5)
        for x in (25, 120, 290, 405): tree(P, x, 190, 48, bare=True, snow=True)
        hedge(P, 0, AW, 191, '#2a4a46', '#e6eefc'); rail(P, 0, AW, 192, '#9aa6c8', '#56608a'); lamp(P, 205, 196, 58)
        ground(P, '#7c8098', '#6c7088', '#c3cbe0', '#262a3c', '#2e3346', snow=True)
    return P

BGS = ['downtown', 'office', 'residential', 'nightlife', 'winter']
if __name__ == '__main__':
    meta = {}
    for k, b in enumerate(BGS):
        P = scene(b, 101 + k * 17); P.im.save(os.path.join(OUT, 'scene_%s.png' % b))
        meta[b] = dict(lights=P.lights[:60], lamps=P.lamps, signs=P.signs)
    json.dump(meta, open(os.path.join(OUT, 'bg_meta.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    sh = Image.new('RGBA', (AW * 2 + 6, AH * 3 + 12), (0, 0, 0, 255))
    for k, b in enumerate(BGS):
        bg = Image.new('RGBA', (AW, AH), (52, 38, 96, 255)); bg.alpha_composite(Image.open(os.path.join(OUT, 'scene_%s.png' % b))); sh.paste(bg, ((k % 2) * (AW + 6), (k // 2) * (AH + 6)))
    sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).save(os.path.join(HERE, 'chk_bgs.png')); print('ok')
