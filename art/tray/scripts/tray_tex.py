# 커피 나르기(tray) v5.3 — 텍스처(PIL): 컵 무늬 · 홀더 · 벽 표지판 · 회의실 문패
#   원통 컵은 CYLIMG(u = atan2/2π + .5)로 감기므로 정면은 u = .25
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
F = 'C:/Windows/Fonts/malgunbd.ttf'
def font(sz): return ImageFont.truetype(F, sz)
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def wrap(name, base, band=None, text=None, tcol=(255, 255, 255), mark=None, stripes=None, W=1024, H=256):
    im = Image.new('RGB', (W, H), hx(base)); d = ImageDraw.Draw(im); cx = int(W * .25)
    if stripes:
        for k in range(0, W, 64): d.rectangle([k, 0, k + 24, H], fill=hx(stripes))
    if band: d.rectangle([0, int(H * .38), W, int(H * .66)], fill=hx(band))
    if mark == 'logo':
        d.ellipse([cx - 120, int(H * .52) - 26, cx - 68, int(H * .52) + 26], outline=tcol, width=6); d.text((cx - 94, int(H * .52)), '지', font=font(30), fill=tcol, anchor='mm')
    if text: d.text((cx + (20 if mark == 'logo' else 0), int(H * .52)), text, font=font(54), fill=tcol, anchor='mm')
    if mark == 'bean':
        for k in (-1, 1): d.ellipse([cx + k * 60 - 22, int(H * .5) - 30, cx + k * 60 + 22, int(H * .5) + 30], fill=hx('#6a4024'))
    im.save(os.path.join(OUT, name + '.png'))
def sleeve():
    im = Image.new('RGB', (1024, 128), hx('#b98a5a')); d = ImageDraw.Draw(im)
    for k in range(0, 1024, 6): d.line([k, 0, k, 128], fill=hx('#a9784a'), width=2)
    d.rectangle([256 - 110, 30, 256 + 110, 98], fill=hx('#f4efe4')); d.text((256, 64), '지력 카페', font=font(40), fill=hx('#5a3a22'), anchor='mm'); im.save(os.path.join(OUT, 'sleeve.png'))
def plate(name, text, bg, fg, w=512, h=128, size=60, border=None):
    im = Image.new('RGB', (w, h), hx(bg)); d = ImageDraw.Draw(im)
    if border: d.rectangle([5, 5, w - 6, h - 6], outline=hx(border), width=6)
    d.text((w / 2, h / 2), text, font=font(size), fill=hx(fg), anchor='mm'); im.save(os.path.join(OUT, name + '.png'))
def poster(name, title, col):
    im = Image.new('RGB', (300, 420), hx('#fbfaf6')); d = ImageDraw.Draw(im); d.rectangle([0, 0, 300, 90], fill=hx(col)); d.text((150, 46), title, font=font(34), fill=(255, 255, 255), anchor='mm')
    rnd = random.Random(len(title))
    for r in range(7): d.rectangle([28, 120 + r * 36, 28 + rnd.randint(140, 240), 134 + r * 36], fill=hx('#c9c4ba'))
    im.save(os.path.join(OUT, name + '.png'))
def room_in():
    """열린 문 너머 회의실(따뜻한 조명 · 창 · 긴 탁자 · 의자 · 화이트보드)"""
    W, H = 512, 1024; im = Image.new('RGB', (W, H), hx('#f3e2c0')); d = ImageDraw.Draw(im)
    for y in range(H): c = 1 - y / H * .25; d.line([0, y, W, y], fill=tuple(int(v * c) for v in hx('#f6e6c6')))
    d.rectangle([0, 700, W, H], fill=hx('#9a6a42')); d.rectangle([40, 150, 300, 420], fill=hx('#f8f8f4'), outline=hx('#b9bcc4'), width=8)
    for k, t in enumerate(['회의 안건', '1. 커피', '2. 실적']): d.text((60, 190 + k * 70), t, font=font(40), fill=hx('#2f4a8a'), anchor='lm')
    d.rectangle([330, 120, 500, 470], fill=hx('#bfe2f5'), outline=hx('#f4efe4'), width=10); d.line([415, 120, 415, 470], fill=hx('#f4efe4'), width=8)
    for x in (60, 230, 400): d.rounded_rectangle([x - 50, 560, x + 50, 690], 18, fill=hx('#2b2e35'))
    d.rectangle([-10, 650, W + 10, 720], fill=hx('#7a4a2a')); d.rectangle([-10, 640, W + 10, 660], fill=hx('#a8683a'))
    for x in (60, 230, 400): d.rectangle([x - 6, 720, x + 6, 860], fill=hx('#2b2e35'))
    im.save(os.path.join(OUT, 'room_in.png'))
if __name__ == '__main__':
    room_in()
    wrap('cup_white', '#fbfaf6'); wrap('cup_mix', '#f2c84a', band='#e0a92a', text='믹스', tcol=hx('#6a3a14')); wrap('cup_kraft', '#b8875a', mark='bean')
    wrap('cup_logo', '#fbfaf6', band='#2f4a8a', text='지력상사', mark='logo'); wrap('cup_cream', '#f1e6cf', stripes='#e8d8b8')
    wrap('take_white', '#fbfaf6'); wrap('take_cream', '#efe3c8'); wrap('take_kraft', '#a8784a'); wrap('take_blue', '#2f6ab8', band='#fbfaf6', text='COFFEE', tcol=hx('#2f6ab8')); wrap('take_red', '#c8302a', band='#fbfaf6', text='COFFEE', tcol=hx('#c8302a'))
    wrap('mug_boss', '#1d1f24', band='#d8b25a', text='지부장', tcol=hx('#1d1f24')); wrap('cup_special', '#1f3a7a', band='#d8b25a', text='지력상사', tcol=hx('#1f3a7a'), mark='logo')
    sleeve()
    plate('sign_meeting', '회의실', '#2f4a8a', '#ffffff', 512, 160, 84); plate('plate_brand', '지력상사', '#1d1f24', '#e8c878', 640, 128, 64, '#d8b25a')
    plate('sign_arrow', '회의실 →', '#fbfaf6', '#2f4a8a', 512, 160, 70, '#2f4a8a'); plate('plate_room', '대회의실 A', '#e9e4d8', '#3a3d44', 384, 96, 46)
    poster('poster_safe', '안전 제일', '#2f7a4a'); poster('poster_notice', '공지사항', '#2f4a8a'); poster('poster_event', '사내 행사', '#c46a1e')
    print('tex ok')
