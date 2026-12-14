# 퇴근길 전화(ring) v5.7 — 책상 소품 텍스처(PIL): 지력상사 머그 무늬 · 노란 · 분홍 메모지 · 서류 · 사원 수첩 표지
import os, math, random
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
FB = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
def font(sz, b=True): return ImageFont.truetype(FB if b else FR, sz)
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def save(im, n): im.save(os.path.join(OUT, n + '.png'))
def ctext(d, cx, cy, s, f, fill): b = d.textbbox((0, 0), s, font=f); d.text((cx - (b[2] + b[0]) / 2, cy - (b[3] + b[1]) / 2), s, font=f, fill=fill)
def logo(d, cx, cy, s, gold='#f2bb66', navy='#1f2a40'):
    d.rectangle([cx - 1.1 * s, cy + .55 * s, cx + 1.1 * s, cy + .75 * s], fill=gold)
    for dx, h in ((-.7, .9), (0, 1.3), (.7, .7)):
        d.rectangle([cx + (dx - .3) * s, cy + (.5 - h) * s, cx + (dx + .3) * s, cy + .5 * s], fill=navy, outline=gold, width=max(1, int(s * .06)))
        for wy in range(2):
            for wx in (-1, 1): d.rectangle([cx + (dx + wx * .12 - .05) * s, cy + (.5 - h + .2 + wy * .3) * s, cx + (dx + wx * .12 + .05) * s, cy + (.5 - h + .32 + wy * .3) * s], fill=gold)
def mug():
    # 원통 둘레 전체(가로 = 둘레). 로고는 앞쪽(가운데)에
    W, H = 1024, 360; im = Image.new('RGB', (W, H), hx('#f6f2ea')); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 26], fill=hx('#1f2a40')); d.rectangle([0, H - 20, W, H], fill=hx('#1f2a40'))
    logo(d, W / 2, 150, 62); ctext(d, W / 2, 262, '지력상사', font(64), hx('#1f2a40')); save(im, 'rg_mug')
def note(name, bg, lines, ink='#3a2a22', seed=1):
    W = 512; im = Image.new('RGB', (W, W), hx(bg)); d = ImageDraw.Draw(im); r = random.Random(seed)
    d.rectangle([0, 0, W, 60], fill=tuple(max(0, v - 18) for v in hx(bg)))
    for i, (s, sz) in enumerate(lines):
        y = 110 + i * 110; f = font(sz, False)
        img = Image.new('RGBA', (W, 140), (0, 0, 0, 0)); dd = ImageDraw.Draw(img); dd.text((40, 20), s, font=f, fill=hx(ink) + (235,))
        im.paste(img.rotate(r.uniform(-4, 3), resample=Image.BICUBIC), (0, y - 40), img.rotate(r.uniform(-4, 3), resample=Image.BICUBIC))
    save(im, name)
def doc():
    W, H = 760, 1000; im = Image.new('RGB', (W, H), hx('#fbfaf6')); d = ImageDraw.Draw(im)
    logo(d, 90, 92, 30); d.text((150, 62), '업무 보고서', font=font(52), fill=hx('#1f2a40'))
    d.line([60, 150, W - 60, 150], fill=hx('#1f2a40'), width=5)
    for i in range(14):
        y = 200 + i * 52; d.rectangle([60, y, 60 + (W - 160) * (0.55 + .4 * ((i * 37) % 11) / 11), y + 14], fill=hx('#b9bec8'))
    d.rectangle([W - 260, H - 190, W - 60, H - 70], outline=hx('#b8402f'), width=6); ctext(d, W - 160, H - 130, '결재', font(48), hx('#b8402f'))
    save(im, 'rg_doc')
def folder():
    W, H = 600, 800; im = Image.new('RGB', (W, H), hx('#3d6b9a')); d = ImageDraw.Draw(im)
    d.rectangle([40, 60, W - 40, 200], fill=hx('#fbfaf6')); ctext(d, W / 2, 130, '3분기 실적', font(60), hx('#1f2a40')); save(im, 'rg_folder')
if __name__ == '__main__':
    mug(); note('rg_note_y', '#ffe27a', [('6시 칼퇴!', 76), ('보고서 제출 ✓', 52), ('치킨 반반', 52)], seed=3)
    note('rg_note_p', '#ffb3c8', [('세탁소', 70), ('정장 찾기', 56), ('엄마 전화', 56)], seed=5)
    doc(); folder(); print('ok', len(os.listdir(OUT)))
