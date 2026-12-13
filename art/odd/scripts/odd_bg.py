# odd v4.9 — 사무실 배경 5종(426×274 도트). 직원 · 책상 · 의자 · 게이지 · 타이머는 넣지 않음(게임이 위에 그림)
# 벽 · 창(밖 도시) · 블라인드 · 벽시계 판 · 천장 조명 · 나무 벽 마감 · 원목 바닥 · 게시판 · 회사 명패 자리 + Blender 가구(보관함 · 화분 · 정수기)
import json, random, math, os
import numpy as np
from PIL import Image, ImageDraw

AW, AH = 426, 274
WALL_TOP, WAIN, BASE, FLOOR = 6, 47, 70, 73
WINS = [(36, 9, 70, 31), (178, 9, 70, 31), (320, 9, 70, 31)]   # x, y, w, h
CLOCK = (142, 18)     # 가운데
BOARD = (262, 12, 44, 26)
PLAQUE = (192, 50, 42, 10)
OUT = 'out'; os.makedirs(OUT, exist_ok=True)

def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))
INK = hx('#241c1a')

V = {
 'day':    dict(sky=['#6fb3ea', '#8ec6f0', '#b4dbf6', '#d6ecfa'], city='#7f97b4', city2='#97adc7', lit=.04, litc='#fff2c0', sun=('#fff8d8', 60, 16), cloud='#ffffff',
               wall='#efe4cf', wall2='#e3d5bb', wain='#b07a4a', wain2='#93613a', floor='#8a5a3a', floor2='#6e452c', light=.55, name='일반 업무 시간'),
 'sunset': dict(sky=['#4b3a78', '#8a4f86', '#d77a6c', '#f5ae5e'], city='#3b2f52', city2='#4d3c63', lit=.3, litc='#ffd27a', sun=('#ffe08a', 52, 26), cloud='#f7b98a',
               wall='#ecdcc2', wall2='#dcc8a8', wain='#a86f43', wain2='#8a5634', floor='#7e5034', floor2='#5f3a25', light=.75, name='해 질 무렵'),
 'night':  dict(sky=['#0e1230', '#16193e', '#1f2150', '#2a2a5e'], city='#151a33', city2='#1e2442', lit=.55, litc='#ffd77a', sun=('#f4f2d8', 300, 14), cloud=None,
               wall='#d9cdb8', wall2='#c8b99f', wain='#94603a', wain2='#774a2c', floor='#6e4630', floor2='#4f3020', light=1.0, name='야근 중'),
 'rain':   dict(sky=['#3c4658', '#4a5568', '#5a6578', '#6b7688'], city='#2e3644', city2='#3b4453', lit=.35, litc='#ffe0a0', sun=None, cloud='#8a94a4',
               wall='#e2d8c6', wall2='#d2c6b0', wain='#9a6840', wain2='#7c5030', floor='#73503a', floor2='#553826', light=.85, name='비 오는 저녁'),
 'winter': dict(sky=['#53628e', '#7a86ac', '#a9b2cc', '#d2d8e6'], city='#5a6584', city2='#6f7a98', lit=.4, litc='#ffe6a8', sun=None, cloud='#e8ecf4',
               wall='#eee4d2', wall2='#e0d3bc', wain='#ac7748', wain2='#8d5d38', floor='#83563a', floor2='#64402a', light=.8, name='겨울 저녁'),
}

def window_view(v, w, h, seed):
    """창 밖 풍경 w×h (유리 안쪽)"""
    rr = random.Random(seed); im = Image.new('RGB', (w, h)); px = im.load()
    sky = [hx(c) for c in v['sky']]
    for y in range(h):
        t = y / (h - 1) * (len(sky) - 1); i = min(int(t), len(sky) - 2)
        c = mix(sky[i], sky[i + 1], t - i)
        for x in range(w): px[x, y] = c
    d = ImageDraw.Draw(im)
    if v['sun']:
        sc, sx, sr = v['sun']; sx = (sx - seed * 37) % (w + 40) - 20
        if seed == 1 or v is V['night']:
            d.ellipse((sx - sr // 2, h * .55 - sr // 2, sx + sr // 2, h * .55 + sr // 2) if v is not V['night'] else (w * .7, 3, w * .7 + 7, 10), fill=hx(sc))
    if v['cloud']:
        for k in range(3):
            cx, cy = rr.randint(0, w), rr.randint(2, h // 3)
            for j in range(4): d.ellipse((cx + j * 5 - 6, cy - 2 - (j % 2), cx + j * 5 + 4, cy + 3), fill=mix(hx(v['cloud']), sky[0], .25))
    # 먼 빌딩 + 가까운 빌딩(창 불빛)
    for layer, col, hmin, hmax in ((0, hx(v['city2']), .25, .55), (1, hx(v['city']), .35, .8)):
        x = -rr.randint(0, 6)
        while x < w:
            bw = rr.randint(7, 15); bh = int(h * rr.uniform(hmin, hmax)); top = h - bh
            d.rectangle((x, top, x + bw - 1, h), fill=col)
            if rr.random() < .3: d.rectangle((x + bw // 2, top - 3, x + bw // 2, top), fill=col)
            if layer == 1:
                for yy in range(top + 2, h - 1, 3):
                    for xx in range(max(0, x + 1), min(w, x + bw - 1), 2):
                        if rr.random() < v['lit']: px[xx, yy] = hx(v['litc'])
                        elif rr.random() < .12: px[xx, yy] = mix(col, (255, 255, 255), .12)
            x += bw + rr.randint(0, 2)
    if v is V['winter']:
        for k in range(40): px[rr.randrange(w), rr.randrange(h)] = (240, 244, 250)
        d.rectangle((0, h - 2, w, h), fill=(236, 240, 246))
    if v is V['rain']:
        for k in range(26):
            x0, y0 = rr.randrange(w), rr.randrange(h)
            for j in range(4):
                if 0 <= y0 + j < h and 0 <= x0 - j // 2 < w: px[x0 - j // 2, y0 + j] = mix(px[x0 - j // 2, y0 + j], (200, 215, 235), .5)
    return im

def draw():
    for vid, v in V.items():
        rr = random.Random(11)
        im = Image.new('RGBA', (AW, AH), (0, 0, 0, 255)); d = ImageDraw.Draw(im); px = im.load()
        wall, wall2 = hx(v['wall']), hx(v['wall2'])
        # 벽: 은은한 마름모 무늬 벽지
        for y in range(WALL_TOP, WAIN):
            for x in range(AW):
                c = wall
                if ((x + y * 2) % 12 == 0 and (y % 6) < 3) or ((x - y * 2) % 12 == 0 and (y % 6) >= 3): c = wall2
                px[x, y] = c + (255,)
        # 천장 띠 + 조명 기구
        d.rectangle((0, 0, AW, WALL_TOP - 1), fill=mix(wall2, INK, .25))
        d.line((0, WALL_TOP - 1, AW, WALL_TOP - 1), fill=mix(wall2, INK, .45))
        for lx in (71, 213, 355):
            d.rectangle((lx - 22, 0, lx + 22, 2), fill=mix((255, 248, 220), wall2, .1)); d.line((lx - 23, 3, lx + 23, 3), fill=mix(wall2, INK, .5))
        # 걸레받이 · 나무 벽 마감(패널)
        wa, wa2 = hx(v['wain']), hx(v['wain2'])
        d.rectangle((0, WAIN, AW, BASE), fill=wa)
        d.line((0, WAIN, AW, WAIN), fill=mix(wa, (255, 255, 255), .35)); d.line((0, WAIN + 1, AW, WAIN + 1), fill=wa2)
        for x in range(4, AW, 40):
            d.rectangle((x, WAIN + 5, x + 33, BASE - 4), outline=wa2); d.line((x + 1, WAIN + 6, x + 32, WAIN + 6), fill=mix(wa, (255, 255, 255), .18))
            for k in range(3): d.line((x + 6 + k * 9, WAIN + 8, x + 6 + k * 9, BASE - 6), fill=mix(wa, wa2, .35))
        d.rectangle((0, BASE, AW, FLOOR - 1), fill=mix(wa2, INK, .3))
        # 바닥: 원목 마루 — 판자 줄 + 이음매 + 아래로 갈수록 어둡게 + 창빛 반사
        fl, fl2 = hx(v['floor']), hx(v['floor2'])
        y = FLOOR; row = 0
        while y < AH:
            bh = 5 + row // 3; t = (y - FLOOR) / (AH - FLOOR)
            base = mix(fl, fl2, t * .7)
            for yy in range(y, min(AH, y + bh)):
                for x in range(AW):
                    n = ((x * 7 + row * 13) % 23) / 23.0
                    c = mix(base, fl2 if (x // 3 + yy) % 7 == 0 else base, .25)
                    if n < .08: c = mix(c, fl2, .2)
                    px[x, yy] = c + (255,)
            d.line((0, y, AW, y), fill=mix(base, INK, .35))
            off = (row * 37) % 60
            for x in range(off, AW, 60): d.line((x, y, x, y + bh - 1), fill=mix(base, INK, .3))
            y += bh; row += 1
        # 창빛 바닥 반사(세로로 번지는 밝은 띠)
        for (wx, wy, ww, wh) in WINS:
            for yy in range(FLOOR, AH):
                a0 = .07 * (1 - (yy - FLOOR) / (AH - FLOOR)) * (.6 if vid == 'night' else 1)
                for x in range(wx + 2, wx + ww - 2):
                    a = a0 * min(1, (x - wx - 1) / 10, (wx + ww - 1 - x) / 10)
                    r, g, b, _ = px[x, yy]; sky = hx(v['sky'][-1])
                    px[x, yy] = mix((r, g, b), sky, a) + (255,)
        # 창문
        for k, (wx, wy, ww, wh) in enumerate(WINS):
            view = window_view(v, ww - 4, wh - 4, k + 1); im.paste(view, (wx + 2, wy + 2))
            fr, fr2 = hx('#f4f1ea'), hx('#c9c2b4')
            d.rectangle((wx, wy, wx + ww, wy + wh), outline=INK); d.rectangle((wx + 1, wy + 1, wx + ww - 1, wy + wh - 1), outline=fr)
            d.line((wx + ww // 2, wy + 1, wx + ww // 2, wy + wh - 1), fill=fr); d.line((wx + ww // 2 + 1, wy + 2, wx + ww // 2 + 1, wy + wh - 1), fill=fr2)
            d.line((wx + 1, wy + wh * 0.55, wx + ww - 1, wy + wh * 0.55), fill=fr)
            # 블라인드(위쪽 1/4 내려옴)
            for j in range(4):
                yy = wy + 2 + j * 2; d.line((wx + 2, yy, wx + ww - 2, yy), fill=hx('#f6f4ee')); d.line((wx + 2, yy + 1, wx + ww - 2, yy + 1), fill=hx('#d8d3c8'))
            d.rectangle((wx - 2, wy + wh + 1, wx + ww + 2, wy + wh + 3), fill=hx('#f4f1ea')); d.line((wx - 2, wy + wh + 4, wx + ww + 2, wy + wh + 4), fill=mix(wall2, INK, .4))
            if vid == 'winter':
                d.line((wx + 2, wy + wh - 2, wx + ww - 2, wy + wh - 2), fill=(240, 244, 250))
                for c in ((wx + 2, wy + wh - 3), (wx + ww - 3, wy + wh - 3), (wx + 3, wy + wh - 3)): px[c] = (230, 238, 248, 255)
            # 유리 반사 사선
            for j in range(6): px[wx + 8 + j, wy + 16 - j] = mix(px[wx + 8 + j, wy + 16 - j][:3], (255, 255, 255), .35) + (255,)
        # 벽시계 판(바늘은 게임이 그림)
        cx, cy = CLOCK
        d.ellipse((cx - 9, cy - 9, cx + 9, cy + 9), fill=INK); d.ellipse((cx - 8, cy - 8, cx + 8, cy + 8), fill=hx('#7a5a44'))
        d.ellipse((cx - 7, cy - 7, cx + 7, cy + 7), fill=hx('#fffdf6'))
        for k in range(12):
            a = k * math.pi / 6; r = 5.6 if k % 3 else 5.0
            px[int(round(cx + math.sin(a) * 6)), int(round(cy - math.cos(a) * 6))] = INK + (255,)
        # 게시판
        bx, by, bw, bh = BOARD
        d.rectangle((bx, by, bx + bw, by + bh), fill=INK); d.rectangle((bx + 1, by + 1, bx + bw - 1, by + bh - 1), fill=hx('#9a6a40'))
        d.rectangle((bx + 2, by + 2, bx + bw - 2, by + bh - 2), fill=hx('#c99a62'))
        for (px0, py0, pw, ph, col, pin) in [(5, 4, 11, 13, '#fffdf6', '#d23a2a'), (18, 3, 10, 8, '#ffe27a', '#2a63c9'), (30, 5, 10, 12, '#fffdf6', '#3d9a4a'), (18, 13, 11, 9, '#cfe6ff', '#d23a2a')]:
            d.rectangle((bx + px0, by + py0, bx + px0 + pw, by + py0 + ph), fill=hx(col), outline=mix(hx(col), INK, .3))
            for j in range(2, ph - 1, 2): d.line((bx + px0 + 2, by + py0 + j, bx + px0 + pw - 2 - (j % 3), by + py0 + j), fill=hx('#9aa1ab'))
            px[bx + px0 + pw // 2, by + py0] = hx(pin) + (255,)
        # 회사 명패 자리(글씨는 게임이 Galmuri로 씀)
        qx, qy, qw, qh = PLAQUE
        d.rectangle((qx, qy, qx + qw, qy + qh), fill=INK); d.rectangle((qx + 1, qy + 1, qx + qw - 1, qy + qh - 1), fill=hx('#2b3a55'))
        d.line((qx + 1, qy + 1, qx + qw - 1, qy + 1), fill=hx('#3e5276'))
        # 조명 빛(천장에서 아래로 은은하게)
        L = v['light']
        if L:
            ov = np.array(im).astype(float)
            yy, xx = np.mgrid[0:AH, 0:AW]
            glow = np.zeros((AH, AW))
            for lx in (71, 213, 355):
                glow += np.exp(-((xx - lx) / 70.0) ** 2 - ((yy - 4) / 90.0) ** 2)
            glow = np.clip(glow, 0, 1)[..., None] * .16 * L
            ov[..., :3] = ov[..., :3] * (1 - glow) + np.array([255, 236, 196]) * glow
            im = Image.fromarray(ov.astype(np.uint8), 'RGBA')
        im.save(OUT + '/bg_%s.png' % vid)
    json.dump(dict(wins=WINS, clock=CLOCK, plaque=PLAQUE, board=BOARD, floor=FLOOR, wain=WAIN, names={k: v['name'] for k, v in V.items()},
                   tint={'day': None, 'sunset': [255, 170, 110, .07], 'night': [40, 50, 110, .16], 'rain': [90, 110, 140, .1], 'winter': [150, 170, 220, .07]}),
              open(OUT + '/bg_meta.json', 'w', encoding='utf-8'), ensure_ascii=False)

if __name__ == '__main__':
    draw(); print('bg ok')
