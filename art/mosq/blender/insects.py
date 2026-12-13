# 야근 모기 — 모기 10종 · 방해 곤충 5종 도트 스프라이트(한 칸 32×28, 몸통 중심 = (16,14))
# 모기 프레임: FLY 4 · FAST 2 · TURN 2 · LAND 4 · REST 2 · TAKEOFF 4 · HIT 2 · FALL 4 · DEFEATED 1 = 25칸
import os, json, math
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); DST = os.path.join(HERE, 'pixel'); os.makedirs(DST, exist_ok=True)
CW, CH, PX, PY = 32, 28, 16, 14
INK = np.array([30, 22, 20], float)

def hexc(h, a=255): h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)] + [a]

class Cv:
    def __init__(s): s.a = np.zeros((CH, CW, 4), float)
    def px(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < CW and 0 <= y < CH:
            if c[3] >= 255: s.a[y, x] = c
            else:
                al = c[3] / 255; ba = s.a[y, x, 3] / 255; oa = al + ba * (1 - al)
                if oa > 0: s.a[y, x, :3] = (np.array(c[:3]) * al + s.a[y, x, :3] * ba * (1 - al)) / oa
                s.a[y, x, 3] = oa * 255
    def line(s, x0, y0, x1, y1, c):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1)); dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1); e = dx + dy
        while True:
            s.px(x0, y0, c)
            if x0 == x1 and y0 == y1: break
            e2 = 2 * e
            if e2 >= dy: e += dy; x0 += sx
            if e2 <= dx: e += dx; y0 += sy
    def ell(s, cx, cy, rx, ry, shade, ang=0., spec=True):
        """shade = (어두움, 중간, 밝음) — 왼쪽 위 빛"""
        ca, sa = math.cos(ang), math.sin(ang); R = int(max(rx, ry)) + 2
        for y in range(int(cy) - R, int(cy) + R + 1):
            for x in range(int(cx) - R, int(cx) + R + 1):
                dx, dy = x + .5 - cx - .5, y + .5 - cy - .5; u = dx * ca + dy * sa; v = -dx * sa + dy * ca
                q = (u / rx) ** 2 + (v / ry) ** 2
                if q <= 1.0:
                    l = -(u / rx) * .45 - (v / ry) * .9
                    c = shade[2] if l > .45 else shade[1] if l > -.35 else shade[0]
                    s.px(x, y, c)
        if spec: s.px(cx - rx * .35 * ca + ry * .45 * sa, cy - ry * .5 - rx * .1 * sa, hexc('#ffffff', 200))
    def outline(s, k=.35):
        on = s.a[..., 3] > 0; out = s.a; H, W = on.shape; edge = np.zeros_like(on); col = np.zeros(on.shape + (3,))
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            sh = np.zeros_like(on); scl = np.zeros(on.shape + (3,))
            ys, yd = (slice(max(0, -dy), H - max(0, dy)), slice(max(0, dy), H - max(0, -dy)))
            xs, xd = (slice(max(0, -dx), W - max(0, dx)), slice(max(0, dx), W - max(0, -dx)))
            sh[yd, xd] = on[ys, xs]; scl[yd, xd] = out[ys, xs, :3]
            new = sh & ~on & ~edge; col[new] = scl[new]; edge |= new
        out[edge, :3] = col[edge] * k + INK * (1 - k); out[edge, 3] = 255
    def over(s, o):
        for y in range(CH):
            for x in range(CW):
                if o.a[y, x, 3] > 0: s.px(x, y, list(o.a[y, x]))
    def img(s): return Image.fromarray(s.a.clip(0, 255).astype('uint8'), 'RGBA')

WING = hexc('#e6f2ff', 150); WINGL = hexc('#9fb6d6', 230); WINGF = hexc('#e6f2ff', 70)
def wing(cv, x, y, L, ang, w=2.2, fill=WING, line=WINGL, vein=True):
    """뿌리 (x,y)에서 ang(도, 0 = 뒤쪽(왼쪽) 수평, 음수 = 위로) 방향으로 길이 L의 길쭉한 날개"""
    a = math.radians(180 - ang); ca, sa = math.cos(a), math.sin(a)
    cx, cy = x + ca * L / 2, y + sa * L / 2
    for yy in range(int(cy - L), int(cy + L) + 1):
        for xx in range(int(cx - L), int(cx + L) + 1):
            dx, dy = xx - cx, yy - cy; u = dx * ca + dy * sa; v = -dx * sa + dy * ca
            q = (u / (L / 2)) ** 2 + (v / w) ** 2
            if q <= 1: cv.px(xx, yy, line if q > .55 else fill)
    if vein: cv.line(x, y, x + ca * L * .8, y + sa * L * .8, line)

def legs(cv, pose, col, far=False, band=None):
    """pose: fly(길게 늘어뜨림) · land(펼침) · stand(디딤) · up(뒤집힘)"""
    o = 1 if far else 0; c = col if not far else [min(255, v + 46) for v in col[:3]] + [255]
    roots = [(17.5, 14.5), (16.5, 15), (15.5, 14.8)]
    if pose == 'fly': segs = [[(21, 18), (25, 25)], [(16, 20), (14, 27)], [(11, 18), (4, 24)]]
    elif pose == 'land': segs = [[(21, 17), (25, 22)], [(16, 19), (15, 23)], [(11, 17), (5, 22)]]
    elif pose == 'stand': segs = [[(21, 16), (26, 21)], [(16.5, 18), (16, 21)], [(11, 16), (5, 21)]]
    else: segs = [[(21, 11), (24, 6)], [(16.5, 10), (17, 5)], [(12, 11), (8, 6)]]
    for (rx, ry), sg in zip(roots, segs):
        p = (rx + o * .5, ry)
        for k, q in enumerate(sg):
            q = (q[0] + o * (1 if k else .5), q[1] - (o if pose != 'up' else -o) * (1 if k else 0))
            cv.line(p[0], p[1], q[0], q[1], c)
            if band and k == 1: cv.px((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, band)
            p = q

# 모기 10종: (이름, 몸 색 3단계, 배 색 3단계, 줄무늬 색, 배 길이 배율, 배 굵기 배율, 크기 축소)
MOSQ = [
    ('M01', '일반 갈색 모기', ('#3a2416', '#6b4630', '#9c6c48'), None, None, 1., 1., 0),
    ('M02', '검은색 모기', ('#121216', '#2a2a32', '#4a4a56'), None, None, 1., 1., 0),
    ('M03', '회색 모기', ('#3a3e46', '#6a707c', '#9aa0ac'), None, None, 1., 1., 0),
    ('M04', '줄무늬 모기', ('#141418', '#2a2a32', '#4a4a56'), None, '#eef0f4', 1., 1., 0),
    ('M05', '붉은 복부 모기', ('#2e2a2c', '#55505a', '#7a7682'), ('#8a1610', '#c42a1e', '#f05a44'), None, 1.05, 1.25, 0),
    ('M06', '작은 갈색 모기', ('#4a2e1a', '#7a5434', '#a8784c'), None, None, .8, .9, 1),
    ('M07', '짙은 회색 모기', ('#22252b', '#3e434c', '#5f6570'), None, None, 1., 1., 0),
    ('M08', '어두운 줄무늬 모기', ('#1e1610', '#3a2a1e', '#5a4430'), None, '#d6b48a', 1., 1., 0),
    ('M09', '연한 갈색 모기', ('#6a4a2c', '#a07a52', '#cfa878'), None, None, 1., 1., 0),
    ('M10', '큰 복부 모기', ('#3a2a20', '#5e4636', '#86664e'), ('#5a2016', '#8a3626', '#b85a40'), None, 1.15, 1.55, 0),
]

def body(spec, squash=1., xeyes=False, wings_folded=False, lower=0):
    _, _, bc, ac, stripe, al, aw, small = spec
    B = [hexc(c) for c in bc]; A = [hexc(c) for c in ac] if ac else B
    cv = Cv(); sh = small * .8
    rx, ry = 6.2 * al - sh, 1.55 * aw * squash
    cx, cy = 9.8 + sh * .7 - (al - 1) * 3, 15.3 + lower
    cv.ell(cx, cy, rx, ry, A, ang=math.radians(14), spec=False)
    if stripe:
        sc = hexc(stripe)
        for k in range(4):
            x = cx - rx * .72 + k * rx * .46; y = cy + (x - cx) * math.tan(math.radians(14))
            for dy in range(-int(round(ry)), int(round(ry)) + 1): cv.px(x, y + dy, sc)
    cv.ell(16.5 - sh * .3, 12.8 + lower, 3.0 - sh * .3, 2.5 * squash, B, ang=-.2)
    cv.ell(20.3 - sh * .4, 12.2 + lower, 1.7, 1.7 * squash, B, spec=False)
    if stripe: cv.px(16, 11 + lower, hexc(stripe)); cv.px(17, 10.5 + lower, hexc(stripe))
    cv.outline(.3)
    return cv

def head_bits(cv, spec, xeyes=False, lower=0, prob=True):
    sh = spec[7] * .8; hx = 20.3 - sh * .4; hy = 12.2 + lower
    if xeyes:
        for d in (-1, 1): cv.px(hx + .5 + d * .5, hy - .5 + d * .5, hexc('#ffffff')); cv.px(hx + .5 - d * .5, hy - .5 + d * .5, hexc('#ffffff'))
    else:
        cv.px(hx + 1, hy, hexc('#2a0a08')); cv.px(hx, hy, hexc('#2a0a08')); cv.px(hx + 1, hy - 1, hexc('#2a0a08')); cv.px(hx, hy - 1, hexc('#ffffff'))
    k = hexc(spec[2][0]); k2 = hexc('#1a1210')
    if prob: cv.line(hx + 2, hy + 1, hx + 8.5, hy + 5, k2)
    cv.line(hx, hy - 2, hx + 3, hy - 6, k); cv.line(hx - 1, hy - 2, hx, hy - 6, k)
    cv.px(hx + 2.5, hy - 4, k); cv.px(hx + 1, hy - 5, k); cv.px(hx - 1, hy - 4, k)

def mframe(spec, kind, i):
    lk = hexc(spec[2][0]); band = hexc('#eef0f4') if spec[4] == '#eef0f4' else None
    root = (16, 10.5)
    cv = Cv()
    if kind in ('fly', 'fast', 'land', 'takeoff'):
        if kind == 'fly': angs = [[-78], [-42], [-6], [-42]][i]; pose = 'fly'
        elif kind == 'fast': angs = [[-80, -55, -30], [-40, -15, 5]][i]; pose = 'fly'
        elif kind == 'land': angs = [[-40], [-12], [4], [6]][i]; pose = ['fly', 'land', 'land', 'stand'][i]
        else: angs = [[-20], [-60], [-80, -50, -20], [-78]][i]; pose = ['stand', 'land', 'fly', 'fly'][i]
        lower = 1 if (kind == 'land' and i == 3) or (kind == 'takeoff' and i == 0) else 0
        folded = kind == 'land' and i >= 2 or kind == 'takeoff' and i == 0
        far = Cv()
        for a in angs: wing(far, root[0] + 1, root[1] + lower, 12, a - 10, w=1.9, fill=WINGF if len(angs) > 1 else WING)
        cv.over(far); legs(cv, pose, lk, far=True, band=band)
        cv.over(body(spec, lower=lower)); legs(cv, pose, lk, band=band); head_bits(cv, spec, lower=lower)
        nw = Cv()
        for a in angs: wing(nw, root[0], root[1] + lower, 13 if not folded else 13, a if not folded else 10, w=2.0 if not folded else 1.7, fill=WINGF if len(angs) > 1 else WING)
        cv.over(nw)
    elif kind == 'rest':
        legs(cv, 'stand', lk, far=True, band=band); cv.over(body(spec, lower=1 - i)); legs(cv, 'stand', lk, band=band); head_bits(cv, spec, lower=1 - i)
        nw = Cv(); wing(nw, 16, 11 + 1 - i, 13, 10, w=1.7); wing(nw, 17, 11 + 1 - i, 12, 6, w=1.6); cv.over(nw)
    elif kind == 'turn':
        # 3/4 앞모습: 배가 짧아 보이고 두 날개가 V자로 벌어짐
        far = Cv(); wing(far, 15, 11, 11, [-70, -30][i] + 180 - 360, w=2.4); cv.over(far)
        sp = list(spec); sp[5] = spec[5] * .6; legs(cv, 'fly', lk, band=band); cv.over(body(tuple(sp))); head_bits(cv, spec)
        nw = Cv(); wing(nw, 16, 11, 12, [-70, -30][i]); cv.over(nw)
    elif kind == 'hit':
        cv.over(body(spec, squash=.6 if i == 0 else .8, lower=2)); legs(cv, 'land', lk); head_bits(cv, spec, xeyes=True, lower=2, prob=i == 1)
        nw = Cv(); wing(nw, 16, 12, 9, [-30, 20][i], w=1.6); cv.over(nw)
    elif kind == 'dead':
        legs(cv, 'stand', lk, far=True); cv.over(body(spec, lower=0)); legs(cv, 'stand', lk); head_bits(cv, spec, xeyes=True, prob=False)
        nw = Cv(); wing(nw, 16, 15, 10, -6, w=1.8); cv.over(nw)
        im = cv.img().transpose(Image.FLIP_TOP_BOTTOM); out = Cv(); out.a = np.asarray(im, float).copy(); return out
    return cv

FRAMES = [('fly', 4), ('fast', 2), ('turn', 2), ('land', 4), ('rest', 2), ('takeoff', 4), ('hit', 2), ('fall', 4), ('dead', 1)]
def msheet(spec):
    cells = []
    for kind, n in FRAMES:
        for i in range(n):
            if kind == 'fall':
                base = mframe(spec, 'hit', 1).img()
                im = base.rotate(-90 * (i + 1), resample=Image.NEAREST) if i < 3 else mframe(spec, 'dead', 0).img()
                cells.append(im)
            else: cells.append(mframe(spec, kind, i).img())
    sheet = Image.new('RGBA', (CW * len(cells), CH))
    for k, c in enumerate(cells): sheet.alpha_composite(c, (k * CW, 0))
    return sheet

# ---------------- 방해 곤충 5종 (FLY 4칸) ----------------
def fly_frames(kind):
    out = []
    for i in range(4):
        cv = Cv()
        if kind == 'D01':  # 집파리: 통통한 회색 몸 + 큰 붉은 눈 + 넓은 날개
            a = [-60, -25, 5, -25][i]; far = Cv(); wing(far, 15, 11, 9, a - 10, w=3.2, fill=hexc('#dfe9f5', 120)); cv.over(far)
            b = Cv(); b.ell(12, 15, 5, 3.6, [hexc('#2a2c30'), hexc('#4a4e56'), hexc('#7a808a')]); b.ell(17.5, 13, 3.6, 3.2, [hexc('#2a2c30'), hexc('#555a63'), hexc('#868c96')]); b.ell(21.5, 13, 2.6, 2.6, [hexc('#7a1a10'), hexc('#b8301e'), hexc('#e85a3c')]); b.outline(.3); cv.over(b)
            for x0 in (14, 17, 20): cv.line(x0, 16, x0 - 1, 20, hexc('#1e1e22')); cv.line(x0 - 1, 20, x0 - 2, 22, hexc('#1e1e22'))
            nw = Cv(); wing(nw, 15, 11, 10, a, w=3.4, fill=hexc('#e6f0fb', 140)); cv.over(nw)
        elif kind == 'D02':  # 날파리: 아주 작은 검은 점 + 빠른 날개
            a = [-60, -10][i % 2]; nw = Cv(); wing(nw, 16, 12.5, 6, a, w=1.6, vein=False); cv.over(nw)
            b = Cv(); b.ell(14.5, 14, 3.2, 1.9, [hexc('#151515'), hexc('#2c2c2c'), hexc('#4a4a4a')], spec=False); b.ell(18, 13.3, 1.8, 1.8, [hexc('#151515'), hexc('#2c2c2c'), hexc('#4a4a4a')], spec=False); cv.over(b)
            cv.line(15, 15, 14, 17, hexc('#151515')); cv.line(17, 15, 17, 17, hexc('#151515'))
            nw = Cv(); wing(nw, 15, 12.5, 6, a - 15, w=1.6, vein=False); cv.over(nw)
        elif kind == 'D03':  # 초파리: 황갈색 작은 몸 + 빨간 눈
            a = [-55, -20, 5, -20][i]
            b = Cv(); b.ell(13.5, 14.5, 3.2, 2.2, [hexc('#6a4a20'), hexc('#a8783a'), hexc('#d6a860')]); b.ell(17, 13.5, 2.2, 2, [hexc('#7a5426'), hexc('#b0803e'), hexc('#dcae66')]); b.ell(19.5, 13.2, 1.6, 1.6, [hexc('#8a1a10'), hexc('#d0301e'), hexc('#ff6a50')], spec=False); b.outline(.3); cv.over(b)
            cv.line(15, 16, 14, 19, hexc('#4a3010')); cv.line(17, 16, 17, 19, hexc('#4a3010')); cv.line(19, 15, 20, 18, hexc('#4a3010'))
            nw = Cv(); wing(nw, 15, 12, 7, a, w=2.0, fill=hexc('#eef4fa', 130)); cv.over(nw)
        elif kind == 'D04':  # 나방: 갈색 삼각 날개, 느린 날갯짓
            spread = [10, 6, 2, 6][i]
            b = Cv(); b.ell(16, 15, 4.4, 2.0, [hexc('#4a3626'), hexc('#7a5e44'), hexc('#a8886a')], ang=0)
            for s_ in (-1, 1):
                for yy in range(0, spread + 1):
                    for xx in range(-7 + yy // 2, 8 - yy // 2):
                        b.px(16 + xx * .9 - 2, 15 + s_ * (2 + yy), hexc('#8a6a4c') if (xx + yy) % 5 else hexc('#5a4430'))
            b.outline(.35); cv.over(b)
            cv.line(20, 13, 23, 9, hexc('#3a2a1c')); cv.line(20, 13, 24, 11, hexc('#3a2a1c'))
        else:  # D05 깔따구: 가늘고 연두빛, 깃털 더듬이
            a = [-70, -35, -5, -35][i]; far = Cv(); wing(far, 16, 12, 8, a - 8, w=1.6, fill=WINGF); cv.over(far)
            b = Cv(); b.ell(11, 15.5, 6, 1.4, [hexc('#3a5a2a'), hexc('#6a9a4a'), hexc('#9cc878')], ang=math.radians(10), spec=False); b.ell(17, 13, 2.6, 2.2, [hexc('#3a5a2a'), hexc('#5e8a40'), hexc('#8ab868')]); b.ell(20.2, 12.6, 1.4, 1.4, [hexc('#2a3a1e'), hexc('#4a6a30'), hexc('#7a9a58')], spec=False); b.outline(.3); cv.over(b)
            for x0 in (15, 17, 19): cv.line(x0, 15, x0 - 2, 22, hexc('#2a3a1e'))
            for k in range(4): cv.px(21 + k * .7, 11 - k, hexc('#2a3a1e')); cv.px(21.5 + k * .7, 12 - k, hexc('#4a6a30'))
            nw = Cv(); wing(nw, 16, 12, 9, a, w=1.6); cv.over(nw)
        out.append(cv.img())
    return out
DIST = [('D01', '일반 집파리'), ('D02', '작은 날파리'), ('D03', '초파리'), ('D04', '나방'), ('D05', '깔따구')]

if __name__ == '__main__':
    rows = [msheet(s) for s in MOSQ]
    sheet = Image.new('RGBA', (rows[0].width, CH * len(rows)))
    for k, r in enumerate(rows): sheet.alpha_composite(r, (0, k * CH)); r.save(os.path.join(DST, f'mosq_{MOSQ[k][0]}.png'))
    sheet.save(os.path.join(DST, 'mosquito_sheet.png'))
    ds = Image.new('RGBA', (CW * 4, CH * len(DIST)))
    for k, (d, _) in enumerate(DIST):
        for i, f in enumerate(fly_frames(d)): ds.alpha_composite(f, (i * CW, k * CH))
    ds.save(os.path.join(DST, 'distractor_sheet.png'))
    json.dump({'cell': [CW, CH], 'pivot': [PX, PY], 'frames': FRAMES, 'mosq': [[s[0], s[1]] for s in MOSQ], 'dist': DIST}, open(os.path.join(DST, 'insects.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    pv = Image.new('RGBA', (sheet.width, sheet.height + ds.height + 8), (196, 140, 86, 255)); pv.alpha_composite(sheet, (0, 0)); pv.alpha_composite(ds, (0, sheet.height + 8))
    pv.resize((pv.width * 3, pv.height * 3), Image.NEAREST).save(os.path.join(HERE, 'prev_insects.png')); print('ok', sheet.size, ds.size)
