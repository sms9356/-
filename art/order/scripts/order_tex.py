# 결재 순서(order) v5.2 — 텍스처(PIL): 서류 앞면 50종 · 인영(도장 자국) 10종 · 서류함 이름판 · 소품 그림
#   서류 번호는 그림에 넣지 않음(게임 코드가 '결재 번호' 칸에 글자로 그림)
import os, re, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
F = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
src = open(os.path.join(HERE, 'order_data.js'), encoding='utf-8').read()
ROWS = re.findall(r"\['(D\d{3})', '([^']+)', '(\w+)'\]", src); assert len(ROWS) == 50, len(ROWS)
CATS = {m[0]: (m[1], m[2], m[3]) for m in re.findall(r"(\w+): \{ name: '[^']+', color: '(#[0-9a-f]{6})', light: '(#[0-9a-f]{6})', icon: '(\w+)'", src)}
SR = re.findall(r"\['([^']+)', '(round|square|ring)', '([^']+)', '(\w+)'\]", src); assert len(SR) == 10, len(SR)
PW, PH = 512, 640
NUMBOX = (56, 100, 456, 262)          # 결재 번호 칸(게임에서 숫자를 그리는 곳) — 50종 모두 같은 자리
STAMP = (int(.78 * PW), int(.80 * PH))  # 빈 결재란 가운데
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def font(sz, bold=True): return ImageFont.truetype(F if bold else FR, sz)
def fit(d, s, mw, sz, bold=True):
    while sz > 10 and d.textlength(s, font=font(sz, bold)) > mw: sz -= 1
    return font(sz, bold)

def icon(d, kind, cx, cy, s, col):
    w = max(3, int(s * .1))
    if kind == 'cal':
        d.rounded_rectangle([cx - s, cy - s * .8, cx + s, cy + s * .9], int(s * .15), outline=col, width=w); d.rectangle([cx - s, cy - s * .8, cx + s, cy - s * .35], fill=col)
        for i in (-1, 1): d.line([cx + i * s * .5, cy - s * 1.05, cx + i * s * .5, cy - s * .6], fill=col, width=w)
        for r in range(2):
            for k in range(3): d.rectangle([cx - s * .7 + k * s * .55, cy - s * .15 + r * s * .45, cx - s * .45 + k * s * .55, cy + s * .1 + r * s * .45], fill=col)
    elif kind == 'calc':
        d.rounded_rectangle([cx - s * .75, cy - s, cx + s * .75, cy + s], int(s * .15), outline=col, width=w); d.rectangle([cx - s * .5, cy - s * .75, cx + s * .5, cy - s * .35], fill=col)
        for r in range(3):
            for k in range(3): d.ellipse([cx - s * .55 + k * s * .4, cy - s * .15 + r * s * .38, cx - s * .3 + k * s * .4, cy + s * .1 + r * s * .38], fill=col)
    elif kind == 'sheet':
        d.rounded_rectangle([cx - s * .75, cy - s * .85, cx + s * .75, cy + s], int(s * .1), outline=col, width=w); d.rectangle([cx - s * .3, cy - s * 1.05, cx + s * .3, cy - s * .7], fill=col)
        for r in range(4): d.line([cx - s * .45, cy - s * .35 + r * s * .35, cx + s * (.45 if r % 2 else .2), cy - s * .35 + r * s * .35], fill=col, width=w)
    elif kind == 'graph':
        d.line([cx - s, cy - s, cx - s, cy + s, cx + s, cy + s], fill=col, width=w)
        for k, hh in enumerate((.6, 1.1, .85, 1.5)): d.rectangle([cx - s * .75 + k * s * .45, cy + s - hh * s, cx - s * .45 + k * s * .45, cy + s - w], fill=col)
    else:   # box: 연필 + 클립
        d.polygon([(cx - s * .9, cy + s * .6), (cx + s * .5, cy - s * .8), (cx + s * .85, cy - s * .45), (cx - s * .55, cy + s * .95)], outline=col, width=w)
        d.polygon([(cx - s * .9, cy + s * .6), (cx - s * 1.05, cy + s * 1.1), (cx - s * .55, cy + s * .95)], fill=col)
        d.arc([cx + s * .05, cy - s * .2, cx + s * .75, cy + s * 1.05], 0, 360, fill=col, width=w)

def grain(im, amt=7, seed=0):
    rnd = random.Random(seed); n = Image.effect_noise(im.size, 30).point(lambda v: 128 + (v - 128) * amt // 30)
    return ImageChops.add(ImageChops.subtract(im, Image.merge('RGB', [n] * 3), 1, 128), Image.new('RGB', im.size, (0, 0, 0)))

def paper(i, did, name, cat):
    col, light, ik = CATS[cat]; C, L = hx(col), hx(light); rnd = random.Random(i * 31 + 7)
    im = Image.new('RGB', (PW, PH), (251, 250, 246)); d = ImageDraw.Draw(im); ink = (54, 50, 48); gray = (150, 146, 140)
    # 머리띠(분류 색) · 로고 칸 · 서류 이름
    d.rectangle([0, 0, PW, 70], fill=C); d.rectangle([0, 70, PW, 76], fill=tuple(max(0, v - 40) for v in C))
    d.ellipse([22, 16, 60, 54], outline=(255, 255, 255), width=4); d.text((41, 35), '지', font=font(20), fill=(255, 255, 255), anchor='mm')
    d.text((70, 35), '지력상사', font=font(17), fill=(255, 255, 255), anchor='lm')
    icon(d, ik, PW - 52, 36, 22, (255, 255, 255))
    f = fit(d, name, PW - 250, 30); d.text((PW / 2 + 22, 36), name, font=f, fill=(255, 255, 255), anchor='mm')
    # 결재 번호 칸(비워 둠)
    x0, y0, x1, y1 = NUMBOX; d.rounded_rectangle([x0, y0, x1, y1], 14, fill=(255, 255, 255), outline=C, width=4)
    d.rectangle([x0 + 2, y0 + 2, x0 + 120, y0 + 34], fill=L); d.text((x0 + 61, y0 + 18), '결재 번호', font=font(19), fill=C, anchor='mm')
    d.text((x1 - 12, y1 - 18), f'{did}-2026', font=font(15, False), fill=(150, 146, 140), anchor='rm')
    # 본문(양식 4가지)
    lay = (i * 7) % 4; top = 284
    if lay == 0:      # 표
        for r in range(5):
            yy = top + r * 30; d.rectangle([40, yy, 150, yy + 30], fill=L); d.rectangle([40, yy, 472, yy + 30], outline=gray, width=2)
            d.rectangle([56, yy + 12, 56 + rnd.randint(40, 80), yy + 18], fill=tuple(max(0, v - 30) for v in L)); d.rectangle([166, yy + 12, 166 + rnd.randint(120, 260), yy + 18], fill=gray)
    elif lay == 1:    # 글줄 + 체크
        for r in range(6):
            yy = top + 8 + r * 25; d.rectangle([44, yy, 44 + rnd.randint(300, 420), yy + 8], fill=gray)
        for k in range(2):
            xx = 50 + k * 140; d.rectangle([xx, top + 166, xx + 18, top + 184], outline=ink, width=2); d.rectangle([xx + 28, top + 171, xx + 100, top + 179], fill=gray)
        d.line([54, top + 175, 60, top + 181, 70, top + 168], fill=C, width=4)
    elif lay == 2:    # 그래프 + 줄
        d.rectangle([40, top, 250, top + 150], outline=gray, width=2)
        for k in range(5): hh = rnd.randint(30, 120); d.rectangle([58 + k * 38, top + 140 - hh, 82 + k * 38, top + 140], fill=C if k == 3 else tuple((C[j] + L[j]) // 2 for j in range(3)))
        for r in range(6): yy = top + 10 + r * 24; d.rectangle([270, yy, 270 + rnd.randint(110, 200), yy + 8], fill=gray)
        for r in range(2): yy = top + 166 + r * 22; d.rectangle([44, yy, 44 + rnd.randint(150, 260), yy + 8], fill=gray)
    else:             # 두 칸 입력란 + 서명줄
        for r in range(4):
            for k in range(2):
                xx = 40 + k * 222; yy = top + r * 44; d.rectangle([xx, yy, xx + 64, yy + 8], fill=tuple(max(0, v - 30) for v in L)); d.line([xx, yy + 32, xx + 200, yy + 32], fill=gray, width=2)
        d.rectangle([44, top + 176, 290, top + 184], fill=gray)
    # 가상 바코드
    bx = 40
    while bx < 230:
        w = rnd.choice((2, 2, 3, 5)); d.rectangle([bx, 556, bx + w - 1, 606], fill=ink); bx += w + rnd.choice((2, 3, 4))
    d.text((40, 616), f'JR{2026}{i + 1:03d}{rnd.randint(1000, 9999)}', font=font(13, False), fill=(120, 116, 110), anchor='lm')
    # 빈 결재란(stampPosition ≈ x .78 y .80)
    cx, cy = STAMP; d.rectangle([cx - 68, cy - 66, cx + 68, cy + 70], outline=ink, width=3); d.rectangle([cx - 68, cy - 66, cx + 68, cy - 36], fill=L)
    d.line([cx - 68, cy - 36, cx + 68, cy - 36], fill=ink, width=2); d.text((cx, cy - 51), '결 재', font=font(19), fill=ink, anchor='mm')
    d.line([20, 270, PW - 20, 270], fill=gray, width=2)
    im = grain(im, 6, i)
    im.save(os.path.join(OUT, f'paper_{did}.png'))
    return im

def seal(k, name, shape, text, hit):
    S = 256; rnd = random.Random(100 + k); red = (198, 32, 40) if k % 3 else (178, 22, 34)
    m = Image.new('L', (S * 2, S * 2), 0); d = ImageDraw.Draw(m); Z = S * 2
    if shape == 'round':
        d.ellipse([20, 20, Z - 20, Z - 20], outline=255, width=26)
        if ' ' in text: a, b = text.split(' '); d.text((Z / 2, Z / 2 - 62), a, font=font(150), fill=255, anchor='mm'); d.text((Z / 2, Z / 2 + 92), b, font=font(118), fill=255, anchor='mm')
        else: d.text((Z / 2, Z / 2 + 6), text, font=fit(d, text, Z - 150, 210), fill=255, anchor='mm')
    elif shape == 'square':
        d.rounded_rectangle([30, 30, Z - 30, Z - 30], 26, outline=255, width=28)
        if ' ' in text: a, b = text.split(' '); d.text((Z / 2, Z / 2 - 70), a, font=font(160), fill=255, anchor='mm'); d.text((Z / 2, Z / 2 + 92), b, font=font(126), fill=255, anchor='mm')
        else: d.text((Z / 2, Z / 2 + 6), text, font=fit(d, text, Z - 150, 210), fill=255, anchor='mm')
    else:   # ring: 바깥 두 줄 원 + 둘레 글자(지력상사) + 가운데 문구
        d.ellipse([16, 16, Z - 16, Z - 16], outline=255, width=16); d.ellipse([110, 110, Z - 110, Z - 110], outline=255, width=12)
        lab = '지력상사 · 결재 · 지력상사 · 승인 ·'; fnt = font(44)
        for j, ch in enumerate(lab):
            a = -math.pi / 2 + j / len(lab) * 2 * math.pi; r = Z / 2 - 62
            g = Image.new('L', (70, 70), 0); ImageDraw.Draw(g).text((35, 35), ch, font=fnt, fill=255, anchor='mm'); g = g.rotate(-math.degrees(a) - 90, resample=Image.BICUBIC)
            m.paste(255, (int(Z / 2 + math.cos(a) * r - 35), int(Z / 2 + math.sin(a) * r - 35)), g)
        d.text((Z / 2, Z / 2 + 4), text.split(' ')[0], font=fit(d, text.split(' ')[0], Z - 260, 140), fill=255, anchor='mm')
    m = m.resize((S, S), Image.LANCZOS)
    # 인주 질감: 군데군데 덜 묻음 + 가장자리 번짐
    n = Image.effect_noise((S, S), 60).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 92 else int(v * 2.4))
    blot = Image.effect_noise((S // 8, S // 8), 80).resize((S, S), Image.BICUBIC).point(lambda v: min(255, 150 + v))
    a = ImageChops.multiply(ImageChops.multiply(m, n), blot); a = Image.blend(a, a.filter(ImageFilter.GaussianBlur(1.6)), .35)
    im = Image.new('RGBA', (S, S), (*red, 0)); im.putalpha(a.point(lambda v: int(v * .92)))
    im.save(os.path.join(OUT, f'seal_S{k + 1:02d}.png'))

def labels():
    im = Image.new('RGB', (512, 128), (236, 226, 200)); d = ImageDraw.Draw(im)
    d.rectangle([6, 6, 505, 121], outline=(120, 90, 50), width=6); d.text((256, 66), '결재 완료', font=font(66), fill=(70, 46, 26), anchor='mm'); grain(im, 5, 3).save(os.path.join(OUT, 'tray_label.png'))
    im = Image.new('RGB', (512, 128), (30, 30, 34)); d = ImageDraw.Draw(im); d.rectangle([8, 8, 503, 119], outline=(214, 178, 90), width=5)
    d.text((256, 64), '지부장 지피티', font=font(56), fill=(232, 200, 120), anchor='mm'); im.save(os.path.join(OUT, 'nameplate.png'))
    im = Image.new('RGB', (256, 256), (250, 248, 242)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 256, 70], fill=(200, 50, 50)); d.text((128, 36), '12월', font=font(40), fill=(255, 255, 255), anchor='mm')
    d.text((128, 160), '13', font=font(120), fill=(40, 40, 44), anchor='mm'); im.save(os.path.join(OUT, 'calendar.png'))
    im = Image.new('RGB', (512, 160), (245, 243, 238)); d = ImageDraw.Draw(im); d.ellipse([40, 40, 120, 120], outline=(40, 70, 140), width=8); d.text((80, 80), '지', font=font(40), fill=(40, 70, 140), anchor='mm')
    d.text((140, 80), '지력상사', font=font(64), fill=(40, 70, 140), anchor='lm'); im.save(os.path.join(OUT, 'mug_logo.png'))
    im = Image.new('RGB', (256, 256), (248, 246, 240)); d = ImageDraw.Draw(im); d.ellipse([8, 8, 248, 248], outline=(40, 40, 44), width=10)
    for k in range(12): a = k / 12 * 2 * math.pi; d.line([128 + math.sin(a) * 100, 128 - math.cos(a) * 100, 128 + math.sin(a) * 112, 128 - math.cos(a) * 112], fill=(40, 40, 44), width=6)
    d.line([128, 128, 128 + 60, 128 - 20], fill=(40, 40, 44), width=9); d.line([128, 128, 128 - 20, 128 - 82], fill=(40, 40, 44), width=6); im.save(os.path.join(OUT, 'clock.png'))
    # 게시판 공지 · 사원증 · 노트북 화면
    im = Image.new('RGB', (384, 256), (250, 248, 240)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 384, 56], fill=(40, 70, 140)); d.text((192, 28), '결재 마감 18:00', font=font(32), fill=(255, 255, 255), anchor='mm')
    for r in range(5): d.rectangle([24, 80 + r * 32, 24 + 200 + (r * 37) % 120, 92 + r * 32], fill=(190, 186, 180))
    im.save(os.path.join(OUT, 'notice.png'))
    im = Image.new('RGB', (200, 300), (255, 255, 255)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 200, 70], fill=(40, 70, 140)); d.text((100, 36), '지력상사', font=font(30), fill=(255, 255, 255), anchor='mm')
    d.rectangle([50, 90, 150, 200], fill=(210, 214, 222)); d.rectangle([30, 220, 170, 236], fill=(80, 80, 90)); d.rectangle([50, 250, 150, 262], fill=(170, 170, 176)); im.save(os.path.join(OUT, 'idcard.png'))
    im = Image.new('RGB', (480, 300), (30, 52, 96)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 480, 40], fill=(20, 34, 64)); d.text((20, 20), '전자결재', font=font(24), fill=(255, 255, 255), anchor='lm')
    for r in range(3):
        for k in range(5): d.rectangle([20 + k * 92, 60 + r * 78, 90 + k * 92, 126 + r * 78], fill=(240, 238, 230))
    im.save(os.path.join(OUT, 'laptop.png'))

if __name__ == '__main__':
    for i, (did, name, cat) in enumerate(ROWS): paper(i, did, name, cat)
    for k, (name, shape, text, hit) in enumerate(SR): seal(k, name, shape, text, hit)
    labels(); print('ok', len(ROWS), 'papers', len(SR), 'seals')
