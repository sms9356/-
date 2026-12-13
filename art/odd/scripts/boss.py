# odd v4.9 — 순찰하는 지부장: 머리 = 기존 BOSS_FACE 6표정을 그대로 줄인 것(boss_head.py), 몸 = 같은 파란 니트에 이어 그린 몸통 · 팔 · 다리(걷기 4장)
import json
import numpy as np
from PIL import Image
H6 = np.load('boss_heads.npy')   # idle smug shock sus angry down
KEYS = ['idle', 'smug', 'shock', 'sus', 'angry', 'down']
def hx(c): c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)
INK = hx('#241c1a'); KN, KN2, KN3 = hx('#3c5aa6'), hx('#2c447e'), hx('#5878c4')
PA, PA2 = hx('#3a3e52'), hx('#2a2d3c'); SH = hx('#3a2418'); SK = hx('#f0b894')

# 초상 맨 아래 줄의 니트 폭
idle = H6[0]; bot = idle[-1]; xs = [x for x in range(36) if bot[x][3]]
X0, X1 = min(xs), max(xs)
BW, BH = 36, 24
def frame(kind, ph=0):
    b = np.zeros((BH, BW, 4), np.uint8)
    def R(x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                if 0 <= xx < BW and 0 <= yy < BH: b[yy, xx] = c
    cx = (X0 + X1) // 2 + 1
    lean = 1 if kind == 'inspect' else 0
    # 몸통(니트) — 초상 어깨 폭에서 허리까지 살짝 좁아짐
    tw = min(X1 - X0 + 1, 24)
    for y in range(0, 9):
        w = tw - (y // 3)
        x0 = cx - w // 2 + (lean if y < 4 else 0)
        R(x0 - 1, y, w + 2, 1, INK); R(x0, y, w, 1, KN)
        R(x0, y, 2, 1, KN2); R(x0 + w - 3, y, 2, 1, KN3 if y < 3 else KN)
    R(cx - 9, 8, 19, 2, INK); R(cx - 8, 8, 17, 1, KN2)   # 니트 밑단
    # 다리 · 신발 (걷기 4장: 0 모음 · 1 왼발 앞 · 2 모음 · 3 오른발 앞)
    st = {'stand': (0, 0), 'inspect': (0, 0), 'w0': (0, 0), 'w1': (-2, 2), 'w2': (0, 0), 'w3': (2, -2)}[kind if kind in ('stand', 'inspect') else 'w%d' % ph]
    for i, (lx, dx) in enumerate(((cx - 6, st[0]), (cx + 1, st[1]))):
        R(lx + dx // 2 - 1, 10, 7, 11, INK); R(lx + dx // 2, 10, 5, 10, PA); R(lx + dx // 2 + 3, 10, 2, 10, PA2)
        R(lx + dx - 1, 20, 7, 3, INK); R(lx + dx, 20, 6, 2, SH)
    R(cx - 7, 10, 15, 1, INK)
    # 팔: 서 있기 · 걷기 = 옆으로 늘어뜨림(걸을 때 앞뒤로 흔듦), 살피기 = 뒷짐(팔이 안 보이고 어깨만)
    if kind != 'inspect':
        sw = {'stand': (0, 0), 'w0': (0, 0), 'w1': (1, -1), 'w2': (0, 0), 'w3': (-1, 1)}[kind if kind == 'stand' else 'w%d' % ph]
        for side, s in ((-1, sw[0]), (1, sw[1])):
            ax = cx + side * (tw // 2 + 1) - (1 if side > 0 else 2)
            R(ax - 1, 0, 5, 10 + s, INK); R(ax, 0, 3, 9 + s, KN if side < 0 else KN2); R(ax, 9 + s, 3, 2, SK); R(ax - 1, 11 + s, 5, 1, INK)
    else:
        R(cx - tw // 2 - 1, 1, 3, 6, INK); R(cx + tw // 2 - 1, 1, 3, 6, INK)
    return b

BODY = ['stand', ('walk', 0), ('walk', 1), ('walk', 2), ('walk', 3), 'inspect']
bodies = [frame('w', k[1]) if isinstance(k, tuple) else frame(k) for k in BODY]
atlas = Image.new('RGBA', (36 * 6, 36 + BH), (0, 0, 0, 0))
for i in range(6):
    atlas.paste(Image.fromarray(H6[i], 'RGBA'), (i * 36, 0)); atlas.paste(Image.fromarray(bodies[i], 'RGBA'), (i * 36, 36))
atlas.save('out/odd_boss.png')
json.dump(dict(head=36, faces=KEYS, body=['stand', 'walk0', 'walk1', 'walk2', 'walk3', 'inspect'], bw=BW, bh=BH, neck=33), open('out/odd_boss.json', 'w', encoding='utf-8'))
# 미리보기: 머리 + 몸 조합
pv = Image.new('RGBA', (6 * 40, 64), (70, 66, 78, 255))
for i in range(6):
    pv.alpha_composite(Image.fromarray(bodies[i], 'RGBA'), (i * 40, 33)); pv.alpha_composite(Image.fromarray(H6[[0, 0, 0, 0, 0, 3][i]], 'RGBA'), (i * 40, 0 - (1 if i in (2, 4) else 0)))
pv.resize((pv.width * 5, pv.height * 5), Image.NEAREST).save('pv_boss.png'); print('boss ok', X0, X1)
