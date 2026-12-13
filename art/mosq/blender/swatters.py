# 야근 모기 — 파리채 5종 × 동작 6칸(기본·왼쪽 기울기·오른쪽 기울기·들어올림·내려침 눌림·반동)
# 8배 크기로 벡터 그림 → 축소·팔레트 제한·외곽선(소품과 같은 공정). 망 중심 좌표를 칸마다 기록.
import os, json, math
import numpy as np
from PIL import Image, ImageDraw
from pixelize_mosq import outline, quant
HERE = os.path.dirname(os.path.abspath(__file__)); DST = os.path.join(HERE, 'pixel')
S = 8; CW, CH = 80, 80          # 한 칸(도트). 망 중심 기준점 = (26, 26)
SW = [
    ('SW01', '녹색 플라스틱 사각 파리채', 'sq', '#2f9a4a', '#1e6a32', '#7fd08a'),
    ('SW02', '빨간색 플라스틱 사각 파리채', 'sq', '#d03a32', '#8e1e1a', '#ff8a7a'),
    ('SW03', '파란색 원형 파리채', 'round', '#2f6fd0', '#1c4690', '#8ab8ff'),
    ('SW04', '검은색 사각 메시 파리채', 'sq', '#2c2f36', '#14161a', '#6a707c'),
    ('SW05', '노란색 타원형 파리채', 'oval', '#f2c230', '#b88a12', '#fff08a'),
]
POSES = [('idle', 0, 1., 1.), ('tiltL', -12, 1., 1.), ('tiltR', 12, 1., 1.), ('lift', -8, 1.16, 1.16), ('impact', 0, 1.02, .86), ('recoil', 4, 1.05, 1.0)]

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def draw(spec, ang, sx, sy):
    _, _, shape, c, dk, lt = spec
    W, H = CW * S, CH * S; im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
    ox, oy = 26 * S, 26 * S; a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    def T(x, y):  # 망 중심 기준 좌표(도트) → 회전·비율 → 화면
        x, y = x * sx, y * sy; return (ox + (x * ca - y * sa) * S, oy + (x * sa + y * ca) * S)
    def poly(pts, fill): d.polygon([T(*p) for p in pts], fill=fill)
    def outline_shape(r, n=48, kx=1., ky=1.):
        if shape == 'sq':
            pts = []
            for cx, cy, a0 in [(r - 3, r - 3, 0), (-r + 3, r - 3, 90), (-r + 3, -r + 3, 180), (r - 3, -r + 3, 270)]:
                for i in range(7): t = math.radians(a0 + 90 * i / 6); pts.append((cx + 3 * math.cos(t), cy + 3 * math.sin(t)))
            return pts
        return [(r * kx * math.cos(2 * math.pi * i / n), r * ky * math.sin(2 * math.pi * i / n)) for i in range(n)]
    kx, ky = (1., 1.) if shape != 'oval' else (.86, 1.12)
    # 손잡이(망 아래 오른쪽으로 길게) — 망보다 먼저(망 테두리가 위)
    hx0, hy0, hx1, hy1 = 10, 11, 31, 40
    nx, ny = (hy1 - hy0), -(hx1 - hx0); L = math.hypot(nx, ny); nx, ny = nx / L, ny / L
    for w_, col in ((2.4, dk), (1.6, c), (.6, lt)):
        poly([(hx0 + nx * w_, hy0 + ny * w_), (hx1 + nx * w_, hy1 + ny * w_), (hx1 - nx * w_, hy1 - ny * w_), (hx0 - nx * w_, hy0 - ny * w_)], col)
    # 손잡이 끝 고리
    gx, gy = hx1 + 2, hy1 + 3
    poly([(gx + 3.4 * math.cos(t / 10 * 6.283), gy + 3.4 * math.sin(t / 10 * 6.283)) for t in range(10)], dk)
    poly([(gx + 1.5 * math.cos(t / 10 * 6.283), gy + 1.5 * math.sin(t / 10 * 6.283)) for t in range(10)], (0, 0, 0, 0))
    # 망: 바깥 테 → 안쪽 망(어두운 구멍 + 밝은 격자)
    poly(outline_shape(13.5, kx=kx, ky=ky), dk); poly(outline_shape(12.3, kx=kx, ky=ky), c); poly(outline_shape(10.6, kx=kx, ky=ky), lt if spec[0] == 'SW04' else c)
    inner = Image.new('L', (W, H)); di = ImageDraw.Draw(inner); di.polygon([T(*p) for p in outline_shape(10.4, kx=kx, ky=ky)], fill=255)
    holes = Image.new('RGBA', (W, H)); dh = ImageDraw.Draw(holes)
    for gx in range(-12, 13, 2):
        for gy in range(-12, 13, 2):
            dh.polygon([T(gx, gy), T(gx + 1, gy), T(gx + 1, gy + 1), T(gx, gy + 1)], fill=dk)
    im.paste(holes, (0, 0), Image.composite(holes, Image.new('RGBA', (W, H)), inner).split()[3])
    # 테두리 하이라이트(왼쪽 위)
    hl = outline_shape(12.9, kx=kx, ky=ky); q = len(hl)
    for i in range(q):
        x, y = hl[i]
        if x + y < -6: dd = T(x, y); d.ellipse([dd[0] - S * .45, dd[1] - S * .45, dd[0] + S * .45, dd[1] + S * .45], fill=lt)
    # 손잡이 목(망과 연결)
    poly([(8, 8), (12, 10), (11, 13), (7.5, 11)], dk)
    return im

def pixel(im):
    a = np.asarray(im, float) / 255; h, w = CH, CW
    a = a.reshape(h, S, w, S, 4); al = a[..., 3].mean(axis=(1, 3))
    rgb = (a[..., :3] * a[..., 3:4]).sum(axis=(1, 3)) / np.maximum(a[..., 3:4].sum(axis=(1, 3)), 1e-6) * 255
    on = al >= .5; out = np.zeros(al.shape + (4,), float); out[on, :3] = quant(rgb, on, 8, (1.05, 1.08, 1.0)); out[on, 3] = 255; outline(out, on, .3)
    return Image.fromarray(out.astype('uint8'), 'RGBA')

if __name__ == '__main__':
    sheet = Image.new('RGBA', (CW * len(POSES), CH * len(SW)))
    for r, sp in enumerate(SW):
        for k, (nm, ang, sx, sy) in enumerate(POSES): sheet.alpha_composite(pixel(draw(sp, ang, sx, sy)), (k * CW, r * CH))
    sheet.save(os.path.join(DST, 'swatter_sheet.png'))
    json.dump({'cell': [CW, CH], 'pivot': [26, 26], 'poses': [p[0] for p in POSES], 'items': [[s[0], s[1]] for s in SW]}, open(os.path.join(DST, 'swatters.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    pv = Image.new('RGBA', sheet.size, (196, 140, 86, 255)); pv.alpha_composite(sheet); pv.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST).save(os.path.join(HERE, 'prev_sw.png')); print('ok', sheet.size)
