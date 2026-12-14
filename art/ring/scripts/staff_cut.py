# 사용자 제공 직원 시트(10명)에서 인물만 오려 투명 PNG로 — 검은 외곽선으로 막고 바깥 배경을 채우기로 지움
import numpy as np, os, sys
from PIL import Image
from collections import deque
def dil(m, it=1):
    for _ in range(it):
        o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; m = o
    return m
def border_fill(free):
    """free 안에서 가장자리와 이어진 칸"""
    H, W = free.shape; out = np.zeros_like(free); q = deque()
    for y in range(H):
        for x in (0, W - 1):
            if free[y, x] and not out[y, x]: out[y, x] = 1; q.append((y, x))
    for x in range(W):
        for y in (0, H - 1):
            if free[y, x] and not out[y, x]: out[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= yy < H and 0 <= xx < W and free[yy, xx] and not out[yy, xx]: out[yy, xx] = 1; q.append((yy, xx))
    return out
def largest(m):
    H, W = m.shape; seen = np.zeros_like(m); best = None; bn = 0
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]: continue
        comp = [(y0, x0)]; seen[y0, x0] = 1; i = 0
        while i < len(comp):
            y, x = comp[i]; i += 1
            for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]: seen[yy, xx] = 1; comp.append((yy, xx))
        if len(comp) > bn: bn = len(comp); best = comp
    o = np.zeros_like(m); ys, xs = zip(*best); o[list(ys), list(xs)] = 1; return o
def gdil(a, bg):
    v = np.where(bg[..., None], a, -999); o = v.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            o = np.maximum(o, np.roll(np.roll(v, dy, 0), dx, 1))
    return o
SRC = sys.argv[1] if len(sys.argv) > 1 else '../specs/q17_staff_sheet.jpg'
OUT = 'staff'; os.makedirs(OUT, exist_ok=True)
im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.int16)
XS = [0, 340, 625, 910, 1198, 1536]; ROWS = [(20, 497), (535, 962)]
res = {}
TH = {4: (34, 230)}; OPEN = {}   # 04 머리 둘레는 주황 빛번짐이 밝아 위쪽만 외곽선 문턱을 올림   # 04 주변은 주황 빛번짐이 밝아 외곽선 판정 문턱을 올림
for r, (y0, y1) in enumerate(ROWS):
    for k in range(5):
        no = r * 5 + k + 1
        if no == 1: continue   # 01 = 지부장: 이 게임에서는 전화를 거는 쪽(얼굴은 BOSS_FACE만 씀)이라 오리지 않음
        x0, x1 = XS[k], XS[k + 1]
        if no == 1: x0 = 70
        a = im[y0:y1, x0:x1]
        black = a.max(axis=2) < 24
        if no in TH: lim, rows = TH[no]; black[:rows] = a[:rows].max(axis=2) < lim
        barrier = dil(black, 1)
        bg = border_fill(~barrier).astype(bool); ch = ~bg
        # 외곽선 바깥 1px(막으려고 넓힌 띠) 되돌리기: 검지 않고 옆 배경과 색이 비슷하면 배경
        for _ in range(2):
            nb = dil(bg) & ch & ~black
            bgc = gdil(a, bg)
            close = np.abs(a - bgc).max(axis=2) < 18
            bg = bg | (nb & close); ch = ~bg
        keep = largest(ch).astype(bool)
        keep = ~border_fill(~keep).astype(bool)
        if no in OPEN:   # 가장자리 어두운 비네트가 외곽선에 붙은 칸: 가는 연결을 끊고 몸통 쪽만 남김
            k = OPEN[no]; er = ~dil(~keep, k); body = largest(er).astype(bool); keep = keep & dil(body, k + 1)
        ys, xs = np.where(keep); bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        rgba = np.dstack([a, keep * 255]).astype(np.uint8)[bb[1]:bb[3], bb[0]:bb[2]]
        Image.fromarray(rgba, 'RGBA').save(f'{OUT}/staff_{no:02d}.png'); res[no] = (bb[2] - bb[0], bb[3] - bb[1], int(keep.sum()))
print(res)
