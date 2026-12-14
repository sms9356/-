# 지력상사 인물 찾기(spot) v5.6 — 배경용 텍스처(PIL): 간판 · 메뉴판 · 현수막 · 자판기 앞면 · 주차장 바닥 · 보도블록 · 행사 카펫 · 화이트보드 · 안내판
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
FB = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
def font(sz, b=True): return ImageFont.truetype(FB if b else FR, sz)
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def save(im, n): im.save(os.path.join(OUT, n + '.png'))
def ctext(d, cx, cy, s, f, fill): b = d.textbbox((0, 0), s, font=f); d.text((cx - (b[2] + b[0]) / 2, cy - (b[3] + b[1]) / 2), s, font=f, fill=fill)
def logo(d, cx, cy, s, gold='#f2bb66', navy='#1f2a40'):
    """지력상사 로고: 금색 받침 위 남색 건물 세 채"""
    d.rectangle([cx - 1.1 * s, cy + .55 * s, cx + 1.1 * s, cy + .75 * s], fill=gold)
    for i, (dx, h) in enumerate(((-.7, .9), (0, 1.3), (.7, .7))):
        d.rectangle([cx + (dx - .3) * s, cy + (.5 - h) * s, cx + (dx + .3) * s, cy + .5 * s], fill=navy, outline=gold, width=max(1, int(s * .06)))
        for wy in range(2):
            for wx in (-1, 1): d.rectangle([cx + (dx + wx * .12 - .05) * s, cy + (.5 - h + .2 + wy * .3) * s, cx + (dx + wx * .12 + .05) * s, cy + (.5 - h + .32 + wy * .3) * s], fill=gold)

def sign(name, w, h, bg, fg, lines, gold=None, logo_on=False):
    im = Image.new('RGB', (w, h), hx(bg)); d = ImageDraw.Draw(im)
    if gold: d.rectangle([6, 6, w - 7, h - 7], outline=hx(gold), width=8)
    x0 = w / 2
    if logo_on: logo(d, h * .62, h / 2, h * .3, gold or '#f2bb66', bg); x0 = w / 2 + h * .35
    n = len(lines)
    for i, (s, sz) in enumerate(lines): ctext(d, x0, h * (i + 1) / (n + 1), s, font(sz), hx(fg))
    save(im, name)

def menu():
    im = Image.new('RGB', (900, 600), hx('#2c3a33')); d = ImageDraw.Draw(im); r = random.Random(3)
    for _ in range(900): x, y = r.randint(0, 899), r.randint(0, 599); d.point((x, y), fill=mix(hx('#2c3a33'), (255, 255, 255), r.uniform(.03, .1)))
    d.rectangle([0, 0, 899, 599], outline=hx('#8a5634'), width=26)
    ctext(d, 450, 85, '오늘의 메뉴', font(64), hx('#f2bb66'))
    for i, s in enumerate(['제육볶음', '된장찌개', '계란말이', '배추김치 · 쌀밥']): ctext(d, 450, 190 + i * 88, s, font(52, False), hx('#f4efe4'))
    d.text((70, 520), '★ 금요일은 짜장면', font=font(34), fill=hx('#ffb3a7')); save(im, 'sp_menu')

def vending(name, body, seed):
    im = Image.new('RGB', (520, 1000), hx(body)); d = ImageDraw.Draw(im); r = random.Random(seed)
    d.rectangle([30, 40, 490, 640], fill=hx('#1d2430')); d.rectangle([40, 50, 480, 630], fill=hx('#dfe8ef'))
    cols = ['#d33c3c', '#2f7ad3', '#f2bb66', '#3d9a5a', '#f4efe4', '#8a4fc4', '#ff8a3d', '#1f2a40']
    for row in range(5):
        y = 70 + row * 112; d.rectangle([48, y + 88, 472, y + 96], fill=hx('#9aa6b2'))
        for k in range(6):
            x = 60 + k * 70; c = hx(r.choice(cols)); d.rounded_rectangle([x, y + 20, x + 46, y + 88], 8, fill=c); d.rectangle([x + 6, y + 40, x + 40, y + 60], fill=mix(c, (255, 255, 255), .55))
            d.rectangle([x + 6, y + 100, x + 40, y + 108], fill=hx('#2b2e35'))
    d.rectangle([60, 700, 460, 790], fill=hx('#1d2430')); ctext(d, 260, 745, '시원한 음료', font(46), hx('#f2bb66'))
    d.rectangle([140, 850, 380, 960], fill=hx('#0f1218')); d.rectangle([400, 700, 470, 800], fill=hx('#c3c8cf'))
    save(im, name)

def parking_floor():
    W = 2048; im = Image.new('RGB', (W, W), hx('#7d8187')); d = ImageDraw.Draw(im); r = random.Random(5)
    for _ in range(26000): x, y = r.randint(0, W - 1), r.randint(0, W - 1); d.point((x, y), fill=mix(hx('#7d8187'), (r.choice((0, 255)),) * 3, r.uniform(.04, .12)))
    for _ in range(18): x, y = r.randint(0, W), r.randint(0, W); d.ellipse([x, y, x + r.randint(60, 220), y + r.randint(30, 120)], fill=mix(hx('#7d8187'), (40, 40, 44), .18))
    im = im.filter(ImageFilter.GaussianBlur(1.2)); d = ImageDraw.Draw(im)
    for k in range(0, W, 512): d.line([0, k, W, k], fill=hx('#6c7076'), width=4)      # 바닥 줄눈(4 m)
    save(im, 'sp_parking_floor')

def paving():
    W = 1024; im = Image.new('RGB', (W, W), hx('#b8b0a2')); d = ImageDraw.Draw(im); r = random.Random(9)
    cols = ['#c9c0b1', '#b8ae9e', '#a89e8f', '#d6cdbd', '#9c9284']
    for y in range(0, W, 128):
        off = 64 if (y // 128) % 2 else 0
        for x in range(-128, W, 256):
            c = hx(r.choice(cols)); d.rectangle([x + off + 4, y + 4, x + off + 252, y + 124], fill=c)
    for _ in range(9000): x, y = r.randint(0, W - 1), r.randint(0, W - 1); d.point((x, y), fill=mix(im.getpixel((x, y)), (60, 50, 40), r.uniform(.05, .18)))
    save(im, 'sp_paving')

def carpet_event():
    W = 1024; im = Image.new('RGB', (W, W), hx('#34405f')); d = ImageDraw.Draw(im)
    for y in range(0, W, 256):
        for x in range(0, W, 256):
            cx, cy = x + 128, y + 128; d.polygon([(cx, cy - 70), (cx + 70, cy), (cx, cy + 70), (cx - 70, cy)], outline=hx('#46527a'), width=4)
            d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=hx('#4e4a6a'))
    save(im, 'sp_carpet')

def whiteboard():
    im = Image.new('RGB', (1000, 600), hx('#f7f8f6')); d = ImageDraw.Draw(im)
    d.text((50, 40), '주간 업무', font=font(60), fill=hx('#2f4a8a')); d.line([50, 120, 420, 120], fill=hx('#2f4a8a'), width=6)
    for i, s in enumerate(['1. 3분기 실적 정리', '2. 거래처 미팅 (목)', '3. 워크숍 준비']): d.text((60, 160 + i * 80), s, font=font(44, False), fill=hx('#241c1a'))
    pts = [(620, 470), (690, 400), (760, 430), (830, 300), (900, 260)]; d.line(pts, fill=hx('#b8402f'), width=8)
    for p in pts: d.ellipse([p[0] - 10, p[1] - 10, p[0] + 10, p[1] + 10], fill=hx('#b8402f'))
    d.text((640, 120), '목표 ↑', font=font(50), fill=hx('#2f7a4a')); save(im, 'sp_whiteboard')

def banner(name, bg, fg, gold, l1, l2, w=1800, h=360):
    im = Image.new('RGB', (w, h), hx(bg)); d = ImageDraw.Draw(im)
    d.rectangle([14, 14, w - 15, h - 15], outline=hx(gold), width=10)
    for k in range(0, w, 60): d.polygon([(k, h - 15), (k + 30, h - 50), (k + 60, h - 15)], fill=mix(hx(bg), hx(gold), .25))
    logo(d, 170, h / 2 - 10, 80, gold, bg)
    ctext(d, w / 2 + 90, h * .36, l1, font(110), hx(fg)); ctext(d, w / 2 + 90, h * .7, l2, font(64), hx(gold)); save(im, name)

def stand(name, l1, l2, bg='#fbf6ea'):
    im = Image.new('RGB', (500, 700), hx(bg)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 489, 689], outline=hx('#1f2a40'), width=14); d.rectangle([10, 10, 489, 150], fill=hx('#1f2a40'))
    ctext(d, 250, 80, l1, font(66), hx('#f2bb66'))
    for i, s in enumerate(l2): ctext(d, 250, 260 + i * 110, s, font(60), hx('#241c1a'))
    d.polygon([(170, 600), (330, 600), (330, 570), (400, 630), (330, 690), (330, 660), (170, 660)], fill=hx('#b8402f')); save(im, name)

def facade_sign():
    im = Image.new('RGBA', (1600, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    logo(d, 160, 150, 90, '#f2bb66', '#1f2a40'); d.text((300, 40), '지력상사', font=font(190), fill=hx('#f2bb66')); save(im, 'sp_facade_sign')

def led_panel():
    im = Image.new('RGB', (400, 160), hx('#16181d')); d = ImageDraw.Draw(im); d.rectangle([8, 8, 391, 151], outline=hx('#3a3d44'), width=8)
    save(im, 'sp_led')

def gift_paper(name, c1, c2):
    im = Image.new('RGB', (256, 256), hx(c1)); d = ImageDraw.Draw(im)
    for k in range(-256, 256, 48): d.line([k, 0, k + 256, 256], fill=hx(c2), width=12)
    save(im, name)

if __name__ == '__main__':
    sign('sp_sign_lobby', 1400, 300, '#1f2a40', '#f2bb66', [('지력상사', 150)], '#c9a24a', True)
    sign('sp_sign_office', 1200, 260, '#f4efe4', '#1f2a40', [('지력상사 영업 · 개발팀', 84)], '#1f2a40')
    sign('sp_sign_cafe', 1200, 260, '#3d6b4a', '#fbf6ea', [('지력상사 구내식당', 100)], '#f2bb66')
    sign('sp_sign_break', 1000, 240, '#8a5634', '#fbf6ea', [('탕비실', 110)], '#f2bb66')
    sign('sp_sign_parking', 1400, 300, '#f2c230', '#1d1f24', [('B1  지력상사 주차장 · A구역', 96)], '#1d1f24')
    sign('sp_exit', 600, 240, '#2f9a5a', '#ffffff', [('비상구', 120)])
    sign('sp_door_b1', 1000, 220, '#1f2a40', '#f2bb66', [('지력상사 B1 출입구', 90)], '#c9a24a')
    sign('sp_pillar_a', 400, 400, '#f4efe4', '#1d1f24', [('A', 260)])
    sign('sp_pillar_b', 400, 400, '#f4efe4', '#1d1f24', [('B', 260)])
    menu(); vending('sp_vend_red', '#c8352e', 11); vending('sp_vend_blue', '#2f5fb0', 12)
    parking_floor(); paving(); carpet_event(); whiteboard(); facade_sign(); led_panel()
    banner('sp_banner_ws', '#1f2a40', '#fbf6ea', '#f2bb66', '2026 지력상사 하반기 워크숍', '함께 달려온 우리, 오늘은 쉬어 갑니다')
    banner('sp_banner_xmas', '#8a1f22', '#fbf6ea', '#f2d27a', 'Merry Christmas', '지력상사 송년 행사')
    stand('sp_stand_ws', '행사 안내', ['워크숍', '2층 대강당'])
    stand('sp_stand_xmas', '송년 행사', ['선물 교환', '오후 6시'], '#fbf3ea')
    gift_paper('sp_gift_r', '#c8352e', '#f2d27a'); gift_paper('sp_gift_g', '#2f7a4a', '#fbf6ea'); gift_paper('sp_gift_b', '#2f5fb0', '#f2bb66')
    print('ok', len(os.listdir(OUT)))
