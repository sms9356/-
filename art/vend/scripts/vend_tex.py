# 자판기 심부름(vend) v5.1 — 음료 라벨 텍스처(가상 상품, 실제 상표 없음)
#   원통 용기는 CYLIMG(u = atan2/2π + .5)로 감기므로 정면은 u = .25 — 이름·그림은 가로 1/4 지점에 둠
import os, re, json, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
F = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
src = open(os.path.join(HERE, 'vend_data.js'), encoding='utf-8').read()
ROWS = re.findall(r"\['(D\d{3})', '([^']+)', '(\w+)', (\d+), '(\w+)', '(\w+)', '(#[0-9a-f]{6})', '(#[0-9a-f]{6})'\]", src)
assert len(ROWS) == 50, len(ROWS)
BRAND = {'coffee': '하루커피', 'tea': '다온', 'milk': '푸른목장', 'soda': '톡톡', 'juice': '과일마루'}
# 용기별 라벨 크기(px, 4 px = 1 mm): 둘레 × 높이
SIZE = {'can': (828, 488), 'slim': (728, 600), 'pet': (828, 300), 'glass': (754, 260), 'small': (552, 190), 'cup': (904, 360), 'carton': (300, 400)}

def hx(c):
    if isinstance(c, tuple): return c
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def lum(c): r, g, b = hx(c); return .299 * r + .587 * g + .114 * b
def ink(bg): return (36, 28, 26) if lum(bg) > 150 else (255, 253, 248)
def mix(a, b, t): a, b = hx(a), hx(b); return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def fit(d, text, font, maxw, size):
    while size > 10:
        f = ImageFont.truetype(font, size)
        if d.textlength(text, font=f) <= maxw: return f
        size -= 2
    return ImageFont.truetype(font, size)

def icon(d, cat, cx, cy, s, col, col2):
    if cat == 'coffee':      # 원두
        d.ellipse([cx - s * .6, cy - s * .85, cx + s * .6, cy + s * .85], fill=col)
        d.arc([cx - s * .25, cy - s * .85, cx + s * .45, cy + s * .85], 100, 260, fill=col2, width=max(2, int(s * .12)))
    elif cat == 'tea':       # 잎
        d.ellipse([cx - s * .5, cy - s * .9, cx + s * .5, cy + s * .9], fill=col)
        d.line([cx, cy - s * .8, cx, cy + s * .8], fill=col2, width=max(2, int(s * .1)))
        for k in (-.4, 0, .4): d.line([cx, cy + s * k, cx + s * .35, cy + s * (k - .3)], fill=col2, width=max(2, int(s * .07)))
    elif cat == 'milk':      # 우유 방울
        d.ellipse([cx - s * .6, cy - s * .2, cx + s * .6, cy + s * 1.0], fill=col)
        d.polygon([(cx, cy - s * .95), (cx - s * .52, cy + s * .2), (cx + s * .52, cy + s * .2)], fill=col)
        d.ellipse([cx - s * .3, cy + s * .2, cx - s * .05, cy + s * .5], fill=col2)
    elif cat == 'soda':      # 거품
        for dx, dy, r in ((-.3, .3, .42), (.35, -.1, .3), (-.05, -.6, .22), (.3, .6, .18)):
            d.ellipse([cx + s * dx - s * r, cy + s * dy - s * r, cx + s * dx + s * r, cy + s * dy + s * r], outline=col, width=max(2, int(s * .1)))
    else:                    # 과일 + 잎
        d.ellipse([cx - s * .75, cy - s * .6, cx + s * .75, cy + s * .9], fill=col)
        d.ellipse([cx + s * .05, cy - s * 1.0, cx + s * .65, cy - s * .55], fill=col2)

def cyl_label(did, name, cat, prim, sec, kind):
    W, H = SIZE[kind]; im = Image.new('RGB', (W, H), hx(prim)); d = ImageDraw.Draw(im)
    fx = W * .25                                     # 정면
    tcol = ink(prim)
    # 아래·위 띠
    d.rectangle([0, int(H * .78), W, H], fill=hx(sec)); d.rectangle([0, 0, W, int(H * .07)], fill=mix(prim, '#000000', .25))
    d.rectangle([0, int(H * .76), W, int(H * .78)], fill=mix(sec, '#ffffff', .4))
    # 뒤쪽(보이지 않는 면)에는 성분표 느낌의 줄
    for k in range(6): d.rectangle([int(W * .62), int(H * (.2 + k * .08)), int(W * .9), int(H * (.2 + k * .08) + 6)], fill=mix(prim, '#ffffff' if lum(prim) < 150 else '#000000', .25))
    # 브랜드
    fb = fit(d, BRAND[cat], F, W * .3, int(H * .1)); d.text((fx, H * .14), BRAND[cat], font=fb, fill=mix(tcol, prim, .25), anchor='mm')
    # 그림 + 이름
    s = H * .14; icon(d, cat, fx, H * .37, s, hx(sec) if lum(sec) != lum(prim) else tcol, hx(prim))
    fn = fit(d, name, F, W * .3, int(H * .17)); d.text((fx, H * .63), name, font=fn, fill=tcol, anchor='mm', stroke_width=max(1, int(H * .008)), stroke_fill=mix(prim, '#000000', .35))
    fp = ImageFont.truetype(FR, max(10, int(H * .07))); d.text((fx, H * .88), {'can': '250ml', 'slim': '240ml', 'pet': '500ml', 'glass': '330ml', 'small': '100ml', 'cup': '190ml'}[kind], font=fp, fill=ink(sec), anchor='mm')
    if name.startswith('제로'): d.text((fx, H * .5), 'ZERO', font=ImageFont.truetype(F, int(H * .08)), fill=hx(sec), anchor='mm')
    im.save(os.path.join(OUT, 'lbl_%s.png' % did))

def carton_label(did, name, cat, prim, sec):
    W, H = SIZE['carton']; im = Image.new('RGB', (W, H), hx(prim)); d = ImageDraw.Draw(im); tcol = ink(prim)
    d.rectangle([0, int(H * .7), W, H], fill=hx(sec))
    d.pieslice([-W * .2, H * .55, W * 1.2, H * .9], 180, 360, fill=hx(sec))
    fb = fit(d, BRAND[cat], F, W * .8, int(H * .08)); d.text((W / 2, H * .1), BRAND[cat], font=fb, fill=mix(tcol, prim, .2), anchor='mm')
    icon(d, cat, W / 2, H * .3, H * .1, hx(sec), hx(prim))
    fn = fit(d, name, F, W * .88, int(H * .14)); d.text((W / 2, H * .5), name, font=fn, fill=tcol, anchor='mm', stroke_width=2, stroke_fill=mix(prim, '#000000', .3))
    d.text((W / 2, H * .85), '200ml', font=ImageFont.truetype(FR, int(H * .06)), fill=ink(sec), anchor='mm')
    im.save(os.path.join(OUT, 'lbl_%s.png' % did))
    side = Image.new('RGB', (W, H), hx(prim)); sd = ImageDraw.Draw(side); sd.rectangle([0, int(H * .7), W, H], fill=hx(sec))
    for k in range(7): sd.rectangle([int(W * .15), int(H * (.15 + k * .07)), int(W * .85), int(H * (.15 + k * .07) + 5)], fill=mix(prim, '#000000' if lum(prim) > 150 else '#ffffff', .25))
    side.save(os.path.join(OUT, 'lbls_%s.png' % did))

for did, name, cat, price, kind, mat, prim, sec in ROWS:
    if kind == 'carton': carton_label(did, name, cat, prim, sec)
    else: cyl_label(did, name, cat, prim, sec, kind)

# 동전(가상 도안 — 실제 화폐 도안을 따르지 않음): 앞면 숫자 + 무늬
for v, base, edge in ((100, '#c9ccd2', '#8f949c'), (500, '#d8dade', '#9aa0a8')):
    S = 512; im = Image.new('RGB', (S, S), hx(base)); d = ImageDraw.Draw(im)
    d.ellipse([20, 20, S - 20, S - 20], outline=hx(edge), width=14)
    for k in range(36):
        a = k / 36 * 2 * math.pi; r1, r2 = S * .36, S * .4; d.line([S / 2 + r1 * math.cos(a), S / 2 + r1 * math.sin(a), S / 2 + r2 * math.cos(a), S / 2 + r2 * math.sin(a)], fill=hx(edge), width=4)
    f = ImageFont.truetype(F, 150 if v == 500 else 170); d.text((S / 2, S / 2 - 16), str(v), font=f, fill=hx(edge), anchor='mm')
    d.text((S / 2, S * .72), '지력', font=ImageFont.truetype(F, 54), fill=hx(edge), anchor='mm')
    im.save(os.path.join(OUT, 'coin_%d.png' % v))
print('labels', len(ROWS))
