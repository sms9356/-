# 지부장 기준 시트 — 게임에 이미 들어 있는 지부장 초상(index.html 의 BOSS_FACE, 240×240 도트 6표정)을 원본 그대로 쓰고,
# 얼굴은 다시 그리지 않은 채 변형만 더한다: 좌우 반전, 조명·색 바꾸기, 같은 도트 문법의 효과 겹치기(땀·다크서클·홍조·김·소품), 축소판.
# 실행: python make_boss_sheet.py  → jibujang_sheet.png, jibujang_variants/*.png (240×240 투명 PNG)
import io, os, re, base64
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'index.html')
s = io.open(SRC, encoding='utf-8').read()
a = s.index('const BOSS_FACE = {'); e = s.index('};', a)
F = {k: Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA')
     for k, d in re.findall(r"(\w+)\s*:\s*'data:image/png;base64,([^']+)'", s[a:e])}
assert set(F) == {'idle', 'smug', 'shock', 'sus', 'angry', 'down'}, F.keys()

K = (28, 24, 28, 255)          # 원본 외곽선과 같은 먹색
OUT = os.path.join(HERE, 'jibujang_variants'); os.makedirs(OUT, exist_ok=True)


def lum(p): return .3 * p[0] + .59 * p[1] + .11 * p[2]


def recolor(im, fn):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] and lum(p) > 52:          # 외곽선은 그대로 둔다
                px[x, y] = fn(x, y, p)
    return im


def mix(p, c, t): return tuple(int(p[i] + (c[i] - p[i]) * t) for i in range(3)) + (p[3],)


def shirt(im, dark, light):
    """니트(파란 옷)만 골라 같은 명암으로 다른 색에 옮긴다. 셔츠 깃(밝은 하늘색)·안경 반사는 건드리지 않는다"""
    def fn(x, y, p):
        if y < 196 or not (p[2] > p[0] + 18 and p[2] >= p[1]) or lum(p) > 128: return p
        t = min(1, max(0, (lum(p) - 40) / 85))
        return mix(dark + (255,), light, t)[:3] + (p[3],)
    return recolor(im, fn)


def over(im, draw_fn):
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); draw_fn(ImageDraw.Draw(lay)); out = im.copy(); out.alpha_composite(lay); return out


def sweat(d, x, y, sz=1):
    w, hgt = 5 * sz, 8 * sz
    d.polygon([(x, y), (x + w, y + hgt - w // 2), (x + w // 2 + 1, y + hgt + 1), (x - w // 2, y + hgt + 1), (x - w, y + hgt - w // 2)], fill=(150, 205, 240, 255), outline=K)
    d.rectangle([x - sz, y + hgt // 2, x - sz + sz, y + hgt // 2 + 2 * sz], fill=(255, 255, 255, 255))


def puff(d, x, y, r):
    for dx, dy, rr in ((0, 0, r), (-r, r // 2, r * 3 // 4), (r, r // 2, r * 3 // 4)):
        d.ellipse([x + dx - rr - 1, y + dy - rr - 1, x + dx + rr + 1, y + dy + rr + 1], fill=K)
    for dx, dy, rr in ((0, 0, r), (-r, r // 2, r * 3 // 4), (r, r // 2, r * 3 // 4)):
        d.ellipse([x + dx - rr, y + dy - rr, x + dx + rr, y + dy + rr], fill=(246, 244, 240, 255))
    d.rectangle([x - r // 2, y - r // 2, x - r // 2 + 2, y - r // 2 + 1], fill=(255, 255, 255, 255))


V = {}
# 1) 반대 방향 — 좌우 반전(이어폰·안경테 비대칭까지 같이 뒤집힌다)
V['mirror'] = F['idle'].transpose(Image.FLIP_LEFT_RIGHT)

# 2) 야근 모드 — 밤 사무실 푸른 조명 + 아래쪽 모니터 빛, 다크서클, 식은땀
def night(x, y, p):
    q = mix(p, (58, 70, 120), .3)
    glow = max(0, (y - 110) / 130) * .3
    return mix(q, (150, 200, 255), glow)
im = recolor(F['idle'], night)
def tired(d):
    for bx in ((58, 140, 84, 152), (110, 142, 140, 154)):
        d.arc(bx, 15, 165, fill=(84, 52, 84, 150), width=3)
        d.arc((bx[0] + 2, bx[1] + 3, bx[2] - 2, bx[3] + 3), 25, 155, fill=(84, 52, 84, 70), width=2)
    sweat(d, 178, 84, 2); sweat(d, 46, 98, 2)
V['night'] = over(im, tired)

# 3) 분노 MAX — 정수리부터 붉게 달아오르고 머리 위로 김
def boil(x, y, p):
    t = max(0, (130 - y) / 100) * .55
    return mix(p, (226, 70, 52), t) if not (p[2] > p[0] + 18) else p
im = recolor(F['angry'], boil)
V['rage'] = over(im, lambda d: (puff(d, 56, 34, 11), puff(d, 192, 30, 12), puff(d, 124, 14, 8)))

# 4) 당황 — 놀람 표정 + 이마 그늘 줄 + 땀방울 셋
im = F['shock']
V['panic'] = over(im, lambda d: ([d.line([(x, 44 + (x % 3) * 3), (x, 78 + (x % 4) * 2)], fill=(80, 90, 170, 110), width=1) for x in range(92, 152, 6)],
                                 sweat(d, 186, 62, 2), sweat(d, 204, 96, 2), sweat(d, 196, 128, 2)))

# 5) 퇴근 허락 — 만족 표정 + 볼 홍조(도트 빗금)
def blush(d):
    for cx, cy in ((76, 172), (146, 168)):
        d.ellipse([cx - 13, cy - 6, cx + 13, cy + 6], fill=(240, 120, 120, 80))
        for i in range(-8, 9, 4): d.line([(cx + i - 2, cy + 3), (cx + i + 2, cy - 3)], fill=(214, 84, 84, 170))
V['ok'] = over(F['down'], blush)

# 6) 변장 — 중절모 + 붙인 콧수염(「변장한 지부장」용). 얼굴 도트는 원본 그대로
def disguise(d):
    crown = [(62, 60), (70, 22), (100, 12), (122, 20), (144, 12), (174, 22), (182, 60)]
    d.polygon(crown, fill=K); d.polygon([(65, 58), (72, 24), (100, 15), (122, 23), (144, 15), (172, 24), (179, 58)], fill=(74, 58, 50, 255))
    d.polygon([(74, 26), (100, 17), (114, 22), (100, 22), (78, 30)], fill=(104, 84, 70, 255)); d.line([(122, 24), (122, 40)], fill=(54, 40, 34, 255), width=2)
    d.rectangle([66, 44, 178, 55], fill=(184, 64, 47, 255)); d.rectangle([66, 44, 178, 45], fill=(222, 112, 90, 255)); d.rectangle([66, 54, 178, 55], fill=(130, 42, 32, 255))
    d.polygon([(22, 66), (48, 56), (196, 56), (222, 66), (206, 72), (38, 72)], fill=K)
    d.polygon([(26, 66), (50, 59), (194, 59), (218, 66), (204, 69), (40, 69)], fill=(86, 68, 58, 255)); d.line([(52, 60), (192, 60)], fill=(118, 96, 80, 255))
    d.polygon([(84, 178), (100, 172), (106, 176), (112, 172), (128, 178), (120, 184), (106, 180), (92, 184)], fill=K)
    d.polygon([(87, 178), (100, 174), (106, 178), (112, 174), (125, 178), (119, 182), (106, 179), (93, 182)], fill=(52, 38, 32, 255))
V['disguise'] = over(F['idle'], disguise)

# 7) 의상 — 니트 색만 바꾼다(정장 차콜 + 넥타이 / 주말 초록 / 회식 버건디)
im = shirt(F['idle'], (34, 36, 44), (96, 100, 114))
V['suit'] = over(im, lambda d: (d.polygon([(103, 224), (113, 224), (111, 230), (105, 230)], fill=K), d.polygon([(104, 225), (112, 225), (110, 229), (106, 229)], fill=(184, 64, 47, 255)),
                                d.polygon([(105, 230), (111, 230), (114, 240), (102, 240)], fill=K), d.polygon([(106, 231), (110, 231), (112, 240), (104, 240)], fill=(184, 64, 47, 255))))
V['weekend'] = shirt(F['idle'], (32, 70, 52), (110, 168, 120))
V['party'] = shirt(F['smug'], (70, 24, 34), (176, 70, 84))

for k, im in V.items(): im.save(os.path.join(OUT, f'jibujang_{k}.png'))
for k, im in F.items(): im.save(os.path.join(OUT, f'jibujang_orig_{k}.png'))

# 축소판 — 상자 평균으로 줄이고 알파를 0/255로 끊어 도트 경계를 유지
def small(im, n):
    r = im.resize((n, n), Image.BOX); px = r.load()
    for y in range(n):
        for x in range(n):
            p = px[x, y]; px[x, y] = p[:3] + ((255,) if p[3] >= 128 else (0,))
    return r
for n in (96, 64, 48, 32): small(F['idle'], n).save(os.path.join(OUT, f'jibujang_idle_{n}.png'))

# ---- 시트 조립 ----
FT = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 15); FS = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 12); FH = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 20)
CW, CH, M = 252, 278, 14
rows = [('원본 표정 — BOSS_FACE 그대로(수정 없음)', [(F['idle'], '기본'), (F['smug'], '웃음'), (F['shock'], '놀람'), (F['sus'], '의심'), (F['angry'], '화남'), (F['down'], '만족')]),
        ('변형 — 원형 유지', [(V['mirror'], '반대 방향'), (V['night'], '야근 모드'), (V['rage'], '분노 MAX'), (V['panic'], '당황'), (V['ok'], '퇴근 허락'), (V['disguise'], '변장')]),
        ('의상 변형 · 축소판', [(V['suit'], '회의 정장'), (V['weekend'], '주말 니트'), (V['party'], '회식'), (None, 'sizes')])]
W = M * 2 + CW * 6; H = 60 + len(rows) * (CH + 30) + 30
sh = Image.new('RGBA', (W, H), (240, 236, 228, 255)); d = ImageDraw.Draw(sh)
d.text((M, 16), '지부장 — 기준 시트 (게임 속 초상 원본 + 변형)', font=FH, fill=K)
y = 60
for title, cells in rows:
    d.text((M, y), title, font=FT, fill=(120, 60, 48, 255)); y += 26
    x = M
    for im, lab in cells:
        if im is None:
            w = CW * 3 - 8; d.rectangle([x, y, x + w, y + CH - 8], fill=(250, 247, 240, 255), outline=(200, 190, 175, 255))
            xx = x + 20
            for n in (96, 64, 48, 32):
                sm = small(F['idle'], n); sh.alpha_composite(sm, (xx, y + 16 + 96 - n)); d.text((xx, y + 118), f'{n}px', font=FS, fill=(90, 80, 70, 255)); xx += n + 28
            for n in (48, 32):
                z = small(F['idle'], n).resize((n * 2, n * 2), Image.NEAREST); sh.alpha_composite(z, (xx, y + 16 + 96 - n * 2)); d.text((xx, y + 118), f'{n}px ×2', font=FS, fill=(90, 80, 70, 255)); xx += n * 2 + 28
            for i, k in enumerate(('night', 'rage', 'disguise', 'ok')):
                sm = small(V[k], 64); sh.alpha_composite(sm, (x + 20 + i * 92, y + 150)); d.text((x + 20 + i * 92, y + 218), '변형 64px', font=FS, fill=(90, 80, 70, 255))
            d.text((x + 16, y + CH - 32), '축소해도 민머리·둥근 안경·파란 니트가 읽히는지 확인용', font=FS, fill=(90, 80, 70, 255))
            break
        d.rectangle([x, y, x + CW - 8, y + CH - 8], fill=(250, 247, 240, 255), outline=(200, 190, 175, 255))
        sh.alpha_composite(im, (x + 2, y + 2))
        d.text((x + 8, y + CH - 30), lab, font=FT, fill=K)
        x += CW
    y += CH + 4
sh.save(os.path.join(HERE, 'jibujang_sheet.png'))
print('ok', W, H, sorted(V))
