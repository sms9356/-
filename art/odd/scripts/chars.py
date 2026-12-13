# odd v4.9 — 직원 9명 머리(표정 18종) · 몸통 도트 생성
# 원본: art/characters/staff/02~10 (기존 공식 캐릭터 시트에서 잘라 둔 그림). 01 지피티는 쓰지 않음.
# 1) 원본을 양자화 → 6.4배 최빈값 축소(머리카락 실루엣 · 색 · 장식 유지)
# 2) 얼굴 안쪽(눈 · 입 자리)만 피부로 다시 칠하고 표정별 눈 · 입을 같은 규칙으로 그림
# 3) 몸통(재킷 · 셔츠 · 목걸이 사원증 · 리본) + 긴 머리 옆머리를 새로 그림. 팔은 게임 코드가 그림
import json, pickle, os
import numpy as np
from PIL import Image
from ds2 import ds, names

OUT = 'out'; os.makedirs(OUT, exist_ok=True)
D = pickle.load(open('ds_cache.pkl', 'rb'))

def hx(c):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)

SKIN, SKIN2, SKIN3, LINE = hx('#fde6d6'), hx('#f4cdb8'), hx('#e2a98f'), hx('#3b2226')
WHITE, MOUTH, TONGUE, BLUSH = hx('#ffffff'), hx('#7a2a2e'), hx('#e0707a'), hx('#f6a8a8')

# 얼굴 기준(축소 그림 좌표): x0..x1 = 얼굴 안쪽, ey = 위 속눈썹 줄, yc = 턱 끝 줄, ex = (왼눈 x, 오른눈 x) 4칸짜리 눈 시작
# eye = (진한 홍채, 밝은 홍채), keep = 얼굴 안쪽이지만 머리카락으로 남길 칸, mirror = 손이 가린 왼쪽을 오른쪽에서 뒤집어 채울 범위
P = {
 '02': dict(name='김병살', x0=9,  x1=23, ey=15, yc=23, ex=(10, 19), eye=('#6a2a8a', '#c47ae0'), jacket='black', lock=0,  extra='choker'),
 '03': dict(name='싱유',   x0=8,  x1=23, ey=16, yc=25, ex=(9, 19),  eye=('#3a2458', '#8a70b8'), jacket='black', lock=14, extra=None),
 '04': dict(name='목츄리', x0=9,  x1=24, ey=15, yc=22, ex=(10, 20), eye=('#8a4010', '#e39a3a'), jacket='black', lock=0,  extra=None, mirror=(0, 8, 18, 30)),
 '05': dict(name='라무',   x0=10, x1=25, ey=15, yc=24, ex=(10, 21), eye=('#8a4a0a', '#eaa63a'), jacket='black', lock=16, extra=None, wavy=True),
 '06': dict(name='메루',   x0=7,  x1=22, ey=16, yc=24, ex=(8, 18),  eye=('#7a1010', '#e0403a'), jacket='beige', lock=13, extra=None),
 '07': dict(name='김쿼카', x0=9,  x1=22, ey=17, yc=25, ex=(9, 19),  eye=('#10408a', '#3aa8f0'), jacket='black', lock=6,  extra='headset'),
 '08': dict(name='한아련', x0=8,  x1=24, ey=17, yc=24, ex=(10, 20), eye=('#8a5a08', '#eab030'), jacket='black', lock=14, extra=None, mirror=(0, 12, 10, 30)),
 '09': dict(name='이투',   x0=8,  x1=23, ey=16, yc=23, ex=(8, 19),  eye=('#7a0a18', '#e0303a'), jacket='black', lock=14, extra='bow'),
 '10': dict(name='모나양', x0=9,  x1=24, ey=15, yc=22, ex=(10, 20), eye=('#8a5010', '#efa83a'), jacket='beige', lock=0,  extra=None, mirror=(0, 8, 20, 30)),
}
FILES = dict(zip(['02', '03', '04', '05', '06', '07', '08', '09', '10'], names))

# ---------------- 눈 · 입 모양 (왼눈 기준, 오른눈은 좌우 반전) ----------------
# K 속눈썹 · D 진한 홍채 · L 밝은 홍채 · W 하이라이트 · S 피부(덮기) · s 그늘 · w 흰자 · . 그대로
EYES = {
 'open':   ['KKKKK', 'KWDDK', '.DDD.', '.LLL.', '.....'],
 'focus':  ['.....', 'KKKKK', 'KWDDK', '.LLL.', '.....'],
 'half':   ['.....', 'sssss', 'KKKKK', '.DLD.', '.....'],
 'drowsy': ['.....', '.....', 'sssss', 'KKKKK', '.....'],
 'closed': ['.....', '.....', '.....', 'K...K', '.KKK.'],
 'blink':  ['.....', '.....', '.....', 'KKKKK', '.....'],
 'happy':  ['.....', '.KKK.', 'K...K', '.....', '.....'],
 'squeeze':['.....', 'KK...', '..KK.', 'KK...', '.....'],
 'wide':   ['KKKKK', 'KwwwK', 'wwDww', 'wwDww', '.KKK.'],
 'shock':  ['KKKKK', 'KwwwK', 'wwKww', 'wwwww', '.KKK.'],
 'look':   ['KKKKK', 'KWDDK', '.DDD.', '.LLL.', '.....'],
}
MOUTHS = {  # (dx 기준 = 얼굴 가운데 왼쪽 칸, 줄 = yc-2)
 'smile':  ['K..K', '.KK.'],
 'flat':   ['.KK.'],
 'small':  ['.KK.', '.KK.'],
 'open':   ['.KK.', 'KMMK', '.KK.'],
 'grin':   ['KKKK', 'KMTK', '.KK.'],
 'yawn':   ['.KK.', 'KMMK', 'KMMK', 'KTTK', '.KK.'],
 'o':      ['.K.', 'K.K', '.K.'],
 'scream': ['KKKK', 'KMMK', 'KTTK', '.KK.'],
 'wavy':   ['K.K.', '.K.K'],
 'slant':  ['..KK', 'KK..'],
 'drool':  ['.KK.', '..B.'],
 'talk':   ['.KK.', 'KMMK'],
}
EXPR = {  # 이름: (왼눈, 오른눈, 입, 볼터치, 땀)
 'neutral':  ('open', 'open', 'smile', 1, 0),
 'focus':    ('focus', 'focus', 'flat', 0, 0),
 'smile':    ('open', 'open', 'grin', 1, 0),
 'blink':    ('blink', 'blink', 'flat', 0, 0),
 'tired':    ('half', 'half', 'flat', 0, 0),
 'yawn':     ('squeeze', 'squeeze', 'yawn', 0, 0),
 'drowsy':   ('drowsy', 'drowsy', 'small', 0, 0),
 'sleep':    ('closed', 'closed', 'small', 1, 0),
 'deep':     ('closed', 'closed', 'drool', 1, 0),
 'startled': ('wide', 'wide', 'o', 0, 0),
 'fluster':  ('wide', 'wide', 'wavy', 2, 1),
 'caught':   ('shock', 'shock', 'scream', 0, 1),
 'puzzled':  ('open', 'focus', 'slant', 0, 0),
 'relief':   ('happy', 'happy', 'grin', 1, 0),
 'resume':   ('focus', 'focus', 'smile', 0, 0),
 'talk':     ('open', 'open', 'talk', 1, 0),
}
ORDER = list(EXPR.keys())

def paint(a, x, y, c):
    if 0 <= y < a.shape[0] and 0 <= x < a.shape[1]: a[y, x] = c

def head_base(key):
    p = P[key]; a = D[FILES[key]].copy()
    H = p['yc'] + 3
    a = a[:H].copy()
    if key == '06': a[19:, :6] = 0
    if key == '10': a[21:, :6] = 0
    if key == '04': a[21:, :6] = 0
    if p.get('mirror'):
        x0, x1, y0, y1 = p['mirror']; W = a.shape[1]; cx2 = p['x0'] + p['x1']  # 거울 축 = 얼굴 가운데
        src = a.copy()
        for y in range(y0, min(y1, H)):
            for x in range(x0, x1 + 1):
                sx = cx2 - x
                if 0 <= sx < W:
                    v = src[y, sx].copy()
                    # 오른쪽에만 있는 장식(노란 브릿지 · 꽃)은 머리색으로
                    if key == '08' and v[3] and v[0] > 180 and v[1] > 130 and v[2] < 120: v = np.array(hx('#2e2a2e'))
                    a[y, x] = v
    return a, p

def draw_face(a, p, expr, key):
    a = a.copy(); x0, x1, ey, yc = p['x0'], p['x1'], p['ey'], p['yc']
    # 얼굴 안쪽을 피부로: 눈 줄(ey..ey+4)은 전체 폭, 아래는 원래 피부가 있던 칸만
    def skinish(v):
        r, g, b, al = [int(t) for t in v]
        return al and r > 200 and g > 150 and b > 120 and r - b < 90
    for y in range(ey, yc + 1):
        row = a[y]
        if y <= ey + 4:
            xs = range(x0, x1 + 1)
        else:
            sk = [x for x in range(x0 - 1, x1 + 2) if skinish(row[x])]
            if not sk: continue
            xs = range(min(sk), max(sk) + 1)
        for x in xs:
            if y >= yc - 0 and (x < x0 + 3 or x > x1 - 3): continue
            a[y, x] = SKIN
    # 턱선
    for x in range(x0 + 3, x1 - 2): paint(a, x, yc + 1, LINE)
    paint(a, x0 + 2, yc, LINE); paint(a, x1 - 2, yc, LINE)
    for x in range(x0 + 3, x1 - 2): paint(a, x, yc, SKIN2 if (x == x0 + 3 or x == x1 - 3) else SKIN)
    # 볼 그늘(아래쪽 양 끝)
    paint(a, x0, ey + 5, SKIN2); paint(a, x1, ey + 5, SKIN2)
    le, re, mo, blush, sweat = EXPR[expr]
    D1, L1 = hx(p['eye'][0]), hx(p['eye'][1])
    cmap = {'K': LINE, 'D': D1, 'L': L1, 'W': WHITE, 'S': SKIN, 's': SKIN2, 'w': WHITE, 'M': MOUTH, 'T': TONGUE, 'B': hx('#bfe6ff')}
    exL, exR = p['ex']
    for side, (style, ex) in enumerate(((le, exL), (re, exR))):
        rows = EYES[style]
        for j, r in enumerate(rows):
            if side == 1: r = r[::-1]
            if side == 1 and style in ('open', 'focus', 'look'):  # 오른눈 하이라이트도 왼쪽 위
                r = r.replace('W', 'D', 1); r = r[:1] + r[1:]
                if 'K' in r and j == 1: r = r[0] + 'W' + r[2:] if r[1] == 'D' else r
            for i, ch in enumerate(r):
                if ch == '.': continue
                paint(a, ex + i, ey + j, cmap[ch])
    # 입
    cx = (x0 + x1) / 2
    rows = MOUTHS[mo]; w = len(rows[0]); mx = int(round(cx - w / 2 + .01)); my = yc - 2 - (len(rows) - 2 if len(rows) > 2 else 0)
    if mo == 'yawn': my = yc - 4
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch != '.': paint(a, mx + i, my + j, cmap[ch])
    if blush:
        for dx in range(2): paint(a, exL + dx, ey + 5, BLUSH); paint(a, exR + 3 + dx, ey + 5, BLUSH)
        if blush == 2:
            paint(a, exL + 2, ey + 5, BLUSH); paint(a, exR + 2, ey + 5, BLUSH)
    if sweat:
        sx = x1 + 1; paint(a, sx, ey - 1, hx('#9fd4ff')); paint(a, sx, ey, hx('#bfe6ff')); paint(a, sx, ey + 1, hx('#6aa8e0'))
    return a

def rot(img, deg):
    """도트를 4배로 키워 돌린 뒤 4×4 칸마다 가장 많은 색으로 되돌림"""
    H, W = img.shape[:2]; pad = 4
    big = Image.fromarray(img, 'RGBA').resize((W * 4, H * 4), Image.NEAREST)
    canvas = Image.new('RGBA', ((W + pad * 2) * 4, (H + pad * 2) * 4), (0, 0, 0, 0)); canvas.paste(big, (pad * 4, pad * 4))
    r = np.array(canvas.rotate(deg, resample=Image.NEAREST, center=((W / 2 + pad) * 4, (H + pad) * 4)))
    out = np.zeros((H + pad * 2, W + pad * 2, 4), np.uint8)
    for y in range(out.shape[0]):
        for x in range(out.shape[1]):
            blk = r[y * 4:y * 4 + 4, x * 4:x * 4 + 4].reshape(-1, 4)
            op = blk[blk[:, 3] > 0]
            if len(op) < 7: continue
            keys = (op[:, 0].astype(int) << 16) | (op[:, 1].astype(int) << 8) | op[:, 2]
            u, c = np.unique(keys, return_counts=True); k = u[c.argmax()]
            out[y, x] = [k >> 16 & 255, k >> 8 & 255, k & 255, 255]
    return out[pad:pad + H, pad:pad + W] if False else out

# ---------------- 몸통 ----------------
JACKET = {'black': ('#2b2a33', '#3d3c49', '#1d1c23'), 'beige': ('#cdb08e', '#ddc4a6', '#a88d6e')}

def hair_cols(a, p):
    """턱 줄에서 얼굴 바깥 양쪽 머리카락 칸과 색"""
    y = p['yc']; row = a[y]; W = a.shape[1]
    L = [x for x in range(0, p['x0']) if row[x][3] and not (row[x][0] < 70 and row[x][1] < 60 and row[x][2] < 70)]
    R = [x for x in range(p['x1'] + 1, W) if row[x][3] and not (row[x][0] < 70 and row[x][1] < 60 and row[x][2] < 70)]
    return L, R

def hair_tone(a):
    blk = a[2:11].reshape(-1, 4); blk = blk[blk[:, 3] > 0]
    blk = blk[(blk[:, :3].astype(int).sum(1) > 90)]
    keys = (blk[:, 0].astype(int) << 16) | (blk[:, 1].astype(int) << 8) | blk[:, 2]
    u, c = np.unique(keys, return_counts=True); k = u[c.argmax()]
    m = np.array([k >> 16 & 255, k >> 8 & 255, k & 255])
    return tuple(int(v) for v in m) + (255,), tuple(int(v * .68) for v in m) + (255,), tuple(int(min(255, v * 1.18 + 12)) for v in m) + (255,)

def body(key, a_head, p):
    W = a_head.shape[1] + 2; H = 20; cx = (p['x0'] + p['x1']) / 2 + 1
    b = np.zeros((H, W, 4), np.uint8)
    j, jl, jd = [hx(c) for c in JACKET[p['jacket']]]
    prof = [5, 8, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]
    c0 = int(cx)
    for y in range(H):
        hw = prof[y]
        for x in range(c0 - hw, c0 + hw + 1):
            if 0 <= x < W: b[y, x] = j
        for x in (c0 - hw - 1, c0 + hw + 1):
            if 0 <= x < W: b[y, x] = LINE
    for y in range(H):
        hw = prof[y]
        for x in range(c0 - hw, c0 + hw + 1):
            if 0 <= x < W and (y == 0 or prof[y - 1] < abs(x - c0)): b[y, x] = LINE
    # 어깨 하이라이트
    for y, xs in ((2, range(c0 - 9, c0 - 5)), (2, range(c0 + 6, c0 + 10)), (3, range(c0 - 10, c0 - 8)), (3, range(c0 + 9, c0 + 11))):
        for x in xs: b[y, x] = jl
    # 목 · 셔츠 V · 깃
    for y in range(0, 2):
        for x in range(c0 - 2, c0 + 3): b[y, x] = SKIN2 if y == 0 else SKIN
    for y in range(1, 10):
        w = max(0, 3 - (y - 1) // 3)
        for x in range(c0 - w, c0 + w + 1): b[y, x] = hx('#f3f1f1') if y > 1 or abs(x - c0) >= 2 else b[y, x]
    for (x, y) in ((c0 - 3, 1), (c0 - 2, 2), (c0 + 3, 1), (c0 + 2, 2)): b[y, x] = hx('#d8d4d6')
    # 라펠
    for y in range(2, 12):
        dx = 4 + (y - 2) // 3
        b[y, c0 - dx] = jd; b[y, c0 + dx] = jd
    # 사원증 목걸이 + 카드
    for y in range(1, 11):
        b[y, c0 - 3 + y // 4] = hx('#2a4a8a'); b[y, c0 + 3 - y // 4] = hx('#2a4a8a')
    for y in range(11, 16):
        for x in range(c0 - 2, c0 + 3): b[y, x] = WHITE if 11 < y < 15 and abs(x - c0) < 2 else hx('#7f8aa0')
    b[13, c0 - 1] = hx('#4a7ad8'); b[13, c0] = hx('#4a7ad8')
    if p['extra'] == 'bow':
        for x, y in [(c0 - 3, 2), (c0 - 2, 2), (c0 - 3, 3), (c0 - 2, 3), (c0 - 1, 3), (c0, 3), (c0 + 1, 3), (c0 + 2, 2), (c0 + 3, 2), (c0 + 2, 3), (c0 + 3, 3), (c0 - 1, 4), (c0 + 1, 4), (c0 - 1, 5), (c0 + 1, 5)]:
            b[y, x] = hx('#b01828')
        b[3, c0] = hx('#e04050')
    if p['extra'] == 'choker':
        for x in range(c0 - 2, c0 + 3): b[0, x] = hx('#2a1830')
    # 긴 머리: 머리 그림 맨 아래 줄의 바깥 머리카락 칸을 이어 어깨 앞으로 늘어뜨림
    if p['lock']:
        mid, dark, light = hair_tone(a_head)
        row = a_head[-1]; Wh = a_head.shape[1]
        opq = [x for x in range(Wh) if row[x][3]]
        L = [x + 1 for x in opq if x < p['x0'] - 0]; R = [x + 1 for x in opq if x > p['x1'] + 0]
        for side in ('L', 'R'):
            cols = L if side == 'L' else R
            if len(cols) < 2: continue
            x_in, x_out = (max(cols), min(cols)) if side == 'L' else (min(cols), max(cols))
            wid = min(6, abs(x_out - x_in) + 1)
            for y in range(0, p['lock']):
                t = y / p['lock']; w = max(2, int(round(wid * (1 - .45 * t))))
                wav = ((y // 3) % 2) if p.get('wavy') else 0
                sgn = -1 if side == 'L' else 1
                xo = x_out + sgn * wav
                xs = [xo - sgn * i for i in range(w)]
                for i, x in enumerate(xs):
                    if not (0 <= x < W): continue
                    col = mid if 0 < i < w - 1 else LINE
                    if i == 1: col = dark
                    if i == w - 2 and w > 3 and (y % 4) < 2: col = light
                    b[y, x] = col
            # 끝 마무리
            yy = p['lock']
            if yy < H:
                for x in xs[1:-1]:
                    if 0 <= x < W: b[yy, x] = LINE
    return b

def to_rgba(a): return Image.fromarray(a.astype(np.uint8), 'RGBA')

meta = {}; atlas_rows = []
for key in P:
    base, p = head_base(key)
    frames = [draw_face(base, p, e, key) for e in ORDER]
    sl = frames[ORDER.index('sleep')]
    tilt = [rot(sl, 9), rot(sl, -9)]
    bd = body(key, base, p)
    Wh, Hh = base.shape[1], base.shape[0]
    TW, TH = Wh + 8, Hh + 8   # 기울인 머리는 칸이 큼
    meta[key] = dict(name=p['name'], w=Wh, h=Hh, cx=(p['x0'] + p['x1']) / 2, ey=p['ey'], yc=p['yc'], ex=p['ex'], tw=TW, th=TH,
                     bw=bd.shape[1], bh=bd.shape[0], jacket=JACKET[p['jacket']], eye=p['eye'], lock=p['lock'], extra=p['extra'])
    atlas_rows.append((key, frames, tilt, bd))

# 아틀라스: 직원마다 한 줄 = 표정 16 + 기울임 2 + 몸통
CW = max(m['tw'] for m in meta.values()); CH = max(m['th'] for m in meta.values()) + 0
cols = len(ORDER) + 3
atlas = Image.new('RGBA', (CW * cols, CH * len(P)), (0, 0, 0, 0))
for r, (key, frames, tilt, bd) in enumerate(atlas_rows):
    for i, f in enumerate(frames): atlas.paste(to_rgba(f), (i * CW, r * CH))
    for i, f in enumerate(tilt): atlas.paste(to_rgba(f), ((len(ORDER) + i) * CW, r * CH))
    atlas.paste(to_rgba(bd), ((len(ORDER) + 2) * CW, r * CH))
    meta[key]['row'] = r
atlas.save(OUT + '/odd_staff.png')
json.dump(dict(cw=CW, ch=CH, order=ORDER, tilt=[len(ORDER), len(ORDER) + 1], body=len(ORDER) + 2, staff=meta), open(OUT + '/odd_staff.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# 미리보기
pv = Image.new('RGBA', atlas.size, (66, 62, 74, 255)); pv.alpha_composite(atlas)
pv.resize((atlas.width * 4, atlas.height * 4), Image.NEAREST).save('pv_staff.png')
print('ok', atlas.size, CW, CH)
