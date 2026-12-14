# 초고속 승진(climb) v5.4 — 텍스처(PIL): 벽지 · 액자(실적 그래프 · 상장 · 추상화) · 명패 · 상자 라벨 · 봉투 · 사원증 · 회의자료 표지
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True)
FB = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
def font(sz, b=True): return ImageFont.truetype(FB if b else FR, sz)
def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def save(im, n): im.save(os.path.join(OUT, n + '.png'))
def stripes(n, a, b, w=48, gap=96, W=512, H=512):
    im = Image.new('RGB', (W, H), hx(a)); d = ImageDraw.Draw(im)
    for x in range(0, W, gap): d.rectangle([x, 0, x + w, H], fill=hx(b))
    save(im, n)
def damask(n, a, b, W=512, H=512):
    im = Image.new('RGB', (W, H), hx(a)); d = ImageDraw.Draw(im)
    for y in range(0, H, 128):
        for x in range(0, W, 128):
            ox = 64 if (y // 128) % 2 else 0
            cx, cy = x + ox, y + 64
            d.ellipse([cx - 18, cy - 30, cx + 18, cy + 30], outline=hx(b), width=5); d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=hx(b))
    save(im, n)
def graph():
    im = Image.new('RGB', (512, 384), hx('#fbfaf6')); d = ImageDraw.Draw(im); d.text((256, 40), '분기 실적', font=font(40), fill=hx('#2f4a8a'), anchor='mm')
    vals = [90, 140, 120, 200, 260]; cols = ['#3d755d', '#2f6ab8', '#c46a1e', '#2f6ab8', '#b8402f']
    for i, v in enumerate(vals): x = 70 + i * 82; d.rectangle([x, 340 - v, x + 50, 340], fill=hx(cols[i]))
    d.line([60, 340, 470, 340], fill=hx('#3a3d44'), width=4); d.line([95, 250, 177, 200, 259, 220, 341, 140, 423, 80], fill=hx('#f2bb66'), width=8)
    save(im, 'graph')
def cert(n, title, col):
    im = Image.new('RGB', (384, 512), hx('#fbf6e6')); d = ImageDraw.Draw(im); d.rectangle([14, 14, 370, 498], outline=hx(col), width=10); d.rectangle([30, 30, 354, 482], outline=hx('#d8b25a'), width=3)
    d.text((192, 110), title, font=font(52), fill=hx(col), anchor='mm'); rnd = random.Random(n)
    for r in range(6): d.rectangle([70, 190 + r * 40, 70 + rnd.randint(160, 240), 204 + r * 40], fill=hx('#c9c0a8'))
    d.ellipse([240, 380, 330, 470], fill=hx('#c8302a')); d.text((285, 425), '지력', font=font(28), fill=(255, 240, 230), anchor='mm'); save(im, n)
def abstract():
    im = Image.new('RGB', (512, 384), hx('#efeae2')); d = ImageDraw.Draw(im)
    d.ellipse([60, 60, 260, 260], fill=hx('#2f4a8a')); d.rectangle([220, 120, 460, 330], fill=hx('#d8b25a')); d.polygon([(80, 330), (200, 160), (320, 330)], fill=hx('#b8402f')); d.line([40, 300, 480, 80], fill=hx('#1d1f24'), width=10)
    save(im, 'abstract')
def plaque(n, text, bg, fg, w=512, h=128, size=64, border=None):
    im = Image.new('RGB', (w, h), hx(bg)); d = ImageDraw.Draw(im)
    if border: d.rectangle([6, 6, w - 7, h - 7], outline=hx(border), width=6)
    d.text((w / 2, h / 2), text, font=font(size), fill=hx(fg), anchor='mm'); save(im, n)
def box_label():
    im = Image.new('RGB', (512, 384), hx('#f4f1ea')); d = ImageDraw.Draw(im); d.rectangle([0, 0, 512, 90], fill=hx('#2f6ab8')); d.text((256, 46), 'A4 복사용지', font=font(52), fill=(255, 255, 255), anchor='mm')
    d.text((256, 200), '500매 × 5', font=font(60), fill=hx('#2f6ab8'), anchor='mm'); d.text((256, 300), '지력상사 총무팀', font=font(36, False), fill=hx('#3a3d44'), anchor='mm'); save(im, 'box_label')
def envelope():
    im = Image.new('RGB', (512, 320), hx('#c99a5e')); d = ImageDraw.Draw(im); d.rectangle([30, 30, 260, 110], fill=hx('#f4efe4')); d.text((145, 70), '결재 서류', font=font(40), fill=hx('#5a3418'), anchor='mm')
    d.ellipse([380, 130, 440, 190], outline=hx('#b8402f'), width=8); d.line([410, 160, 330, 280], fill=hx('#b8402f'), width=6); d.rectangle([300, 230, 480, 290], outline=hx('#8a6a3a'), width=4); d.text((390, 260), '지력상사', font=font(30), fill=hx('#5a3418'), anchor='mm'); save(im, 'envelope')
def badge():
    im = Image.new('RGB', (256, 384), hx('#fbfaf6')); d = ImageDraw.Draw(im); d.rectangle([0, 0, 256, 80], fill=hx('#2f4a8a')); d.text((128, 42), '지력상사', font=font(38), fill=(255, 255, 255), anchor='mm')
    d.rounded_rectangle([68, 104, 188, 234], 14, fill=hx('#d9e2ee')); d.ellipse([104, 120, 152, 168], fill=hx('#8a94a6')); d.rounded_rectangle([88, 170, 168, 234], 20, fill=hx('#8a94a6'))
    d.text((128, 272), '사원증', font=font(40), fill=hx('#2f4a8a'), anchor='mm'); d.rectangle([40, 316, 216, 336], fill=hx('#1d1f24')); save(im, 'badge')
def pile_label():
    im = Image.new('RGB', (384, 256), hx('#fbfaf6')); d = ImageDraw.Draw(im); d.rectangle([0, 0, 384, 70], fill=hx('#c46a1e')); d.text((192, 36), '회의자료', font=font(44), fill=(255, 255, 255), anchor='mm')
    for r in range(4): d.rectangle([40, 100 + r * 34, 40 + 60 * (r + 2), 112 + r * 34], fill=hx('#c9c4ba'))
    save(im, 'pile_label')
def binder():
    im = Image.new('RGB', (256, 512), hx('#2f7a4a')); d = ImageDraw.Draw(im); d.rectangle([60, 90, 196, 220], fill=hx('#fbfaf6')); d.text((128, 130), '파일', font=font(44), fill=hx('#2f7a4a'), anchor='mm'); d.text((128, 185), '2026', font=font(36), fill=hx('#3a3d44'), anchor='mm')
    d.ellipse([108, 400, 148, 440], outline=hx('#1d1f24'), width=8); save(im, 'binder')
def drawer_label():
    im = Image.new('RGB', (384, 128), hx('#f4f1ea')); d = ImageDraw.Draw(im); d.rectangle([4, 4, 379, 123], outline=hx('#8a94a6'), width=6); d.text((192, 64), '인사 서류 2팀', font=font(46), fill=hx('#3a3d44'), anchor='mm'); save(im, 'drawer_label')
if __name__ == '__main__':
    stripes('wall_office', '#efe3c8', '#e6d6b4'); stripes('wall_manager', '#2b3a5c', '#314266', 32, 64); damask('wall_head', '#24463a', '#2d5446'); damask('wall_ceo', '#1d1a1a', '#3a2f1a')
    graph(); cert('cert_a', '우수 사원', '#2f4a8a'); cert('cert_b', '공로상', '#b8402f'); cert('cert_c', '최우수 부서', '#2f7a4a'); abstract()
    plaque('plaque_ceo', '사장실', '#1d1a1a', '#e8c878', 512, 160, 84, '#d8b25a'); plaque('plaque_exec', '임원실', '#c9ccd2', '#1d1f24', 512, 128, 64); plaque('plaque_head', '부서장실', '#5a3a22', '#f2d9a0', 512, 128, 60)
    plaque('plaque_mgr', '관리지원팀', '#d8b25a', '#1d1f24', 512, 128, 56); plaque('plaque_brand', '지력상사', '#1d1f24', '#e8c878', 640, 128, 64, '#d8b25a'); plaque('plaque_cp', '체크포인트', '#1f8a8a', '#ffffff', 512, 128, 60)
    box_label(); envelope(); badge(); pile_label(); binder(); drawer_label()
    print('tex ok')
