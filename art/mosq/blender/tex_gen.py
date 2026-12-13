# 야근 모기(mosq) 소품 텍스처 — 화면·서류·달력·시계·사원증 등 (Blender 재질용, 최종은 픽셀화)
import os, random
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); os.makedirs(D, exist_ok=True)
F = 'C:/Windows/Fonts/malgunbd.ttf'; FR = 'C:/Windows/Fonts/malgun.ttf'
R = random.Random(7)
def font(s, b=True): return ImageFont.truetype(F if b else FR, s)

def building(d, cx, cy, s, col):
    """지력상사 건물 아이콘(가운데 높은 동 + 양옆 낮은 동, 창문 격자)"""
    w = s * .34; d.rectangle([cx - w / 2, cy - s / 2, cx + w / 2, cy + s / 2], fill=col)
    d.rectangle([cx - w / 2 - s * .3, cy - s * .12, cx - w / 2, cy + s / 2], fill=col)
    d.rectangle([cx + w / 2, cy - s * .2, cx + w / 2 + s * .3, cy + s / 2], fill=col)
    return w

def save(im, n): im.save(os.path.join(D, n))

# 업무용 노트북 화면: 파란 바탕 + 폴더 + 회사 로고
im = Image.new('RGB', (320, 200), '#2a63c9'); d = ImageDraw.Draw(im)
for y in range(200): d.line([(0, y), (320, y)], fill=(42 - y // 12, 99 + y // 10, 201 + y // 8))
for i in range(3): d.rounded_rectangle([16, 18 + i * 44, 50, 46 + i * 44], 4, fill='#ffd257'); d.rectangle([16, 14 + i * 44, 32, 20 + i * 44], fill='#e8b43a')
building(d, 175, 88, 70, '#ffffff'); d.text((175, 150), '지력상사', font=font(30), fill='#ffffff', anchor='mm')
d.rectangle([0, 186, 320, 200], fill='#1b2f5a'); save(im, 'scr_work.png')

# 개인 노트북: 스프레드시트 + 막대그래프
im = Image.new('RGB', (320, 200), '#ffffff'); d = ImageDraw.Draw(im)
d.rectangle([0, 0, 320, 22], fill='#1f8a4c')
for x in range(0, 320, 40): d.line([(x, 22), (x, 200)], fill='#c9d6cf')
for y in range(22, 200, 16): d.line([(0, y), (320, y)], fill='#c9d6cf')
for i in range(6): d.rectangle([180 + i * 20, 170 - (30 + R.randint(0, 90)), 194 + i * 20, 170], fill=['#3c7be0', '#f2a33a', '#e0533c'][i % 3])
for y in range(30, 160, 16): d.rectangle([6, y, 6 + R.randint(40, 120), y + 6], fill='#8a9a92')
save(im, 'scr_sheet.png')

# 야근 모니터: 어두운 편집기 화면
im = Image.new('RGB', (320, 200), '#1b1f2a'); d = ImageDraw.Draw(im)
for i, y in enumerate(range(12, 190, 12)):
    x = 12 + (i % 4) * 14
    for _ in range(R.randint(1, 3)):
        w = R.randint(20, 80); d.rectangle([x, y, x + w, y + 5], fill=R.choice(['#7fc8ff', '#f2bb66', '#b6e38a', '#e07a9a', '#c9d0dc'])); x += w + 8
save(im, 'scr_night.png')

# 회의실 발표 화면: 막대·선 그래프 슬라이드
im = Image.new('RGB', (320, 200), '#f7f8fb'); d = ImageDraw.Draw(im)
d.rectangle([0, 0, 320, 30], fill='#24406e'); d.text((14, 15), '3분기 실적 보고', font=font(18), fill='#ffffff', anchor='lm')
for i in range(5): h = 40 + i * 22; d.rectangle([30 + i * 40, 180 - h, 56 + i * 40, 180], fill='#3c7be0' if i < 4 else '#e0533c')
d.line([(43, 120), (83, 110), (123, 90), (163, 72), (203, 50)], fill='#f2a33a', width=4); d.rectangle([240, 60, 300, 160], fill='#e3e9f3')
save(im, 'scr_present.png')

# 키보드 자판
im = Image.new('RGB', (360, 120), '#c9ccd2'); d = ImageDraw.Draw(im)
for r in range(5):
    x = 6 + r * 4
    while x < 350:
        w = 20 if not (r == 4 and 110 < x < 230) else 120
        d.rounded_rectangle([x, 6 + r * 22, x + w, 24 + r * 22], 3, fill='#33363d'); x += w + 3
save(im, 'keys.png')
im = Image.new('RGB', (360, 120), '#f1f2f4'); d = ImageDraw.Draw(im)
for r in range(5):
    x = 6 + r * 4
    while x < 350:
        w = 20 if not (r == 4 and 110 < x < 230) else 120
        d.rounded_rectangle([x, 6 + r * 22, x + w, 24 + r * 22], 3, fill='#ffffff', outline='#c6cad2'); x += w + 3
save(im, 'keys_white.png')

# 탁상 달력 한 장
im = Image.new('RGB', (200, 140), '#fbfaf7'); d = ImageDraw.Draw(im)
d.rectangle([0, 0, 200, 30], fill='#d9473b'); d.text((100, 15), '12', font=font(22), fill='#ffffff', anchor='mm')
for r in range(5):
    for c in range(7):
        x, y = 8 + c * 27, 36 + r * 20; d.rectangle([x, y, x + 23, y + 16], fill='#b9b0d6' if c not in (0, 6) else '#efb7b0')
d.ellipse([8 + 4 * 27 - 3, 36 + 2 * 20 - 3, 8 + 4 * 27 + 26, 36 + 2 * 20 + 19], outline='#e0332a', width=4)
save(im, 'cal.png')

# 탁상시계 숫자판(바늘 없음 — 게임에서 그림)
im = Image.new('RGB', (160, 160), '#fbfaf5'); d = ImageDraw.Draw(im)
import math
for i in range(12):
    a = i / 12 * 2 * math.pi; r0, r1 = 62 if i % 3 else 52, 74
    d.line([(80 + r0 * math.sin(a), 80 - r0 * math.cos(a)), (80 + r1 * math.sin(a), 80 - r1 * math.cos(a))], fill='#2a2d33', width=6 if i % 3 == 0 else 3)
save(im, 'clock.png')

def doc(n, title=None, stamp=False, check=False, chart=False, header='#2a3550'):
    im = Image.new('RGB', (210, 297), '#fdfcf8'); d = ImageDraw.Draw(im)
    if title: d.rectangle([14, 14, 196, 40], fill=header)
    y = 56
    if stamp:
        for i in range(3): d.rectangle([110 + i * 30, 14, 136 + i * 30, 50], outline='#2a2d33', width=2)
        d.ellipse([113, 24, 133, 44], outline='#d02a20', width=4); y = 64
    while y < 280:
        if check:
            d.rectangle([16, y - 2, 30, y + 12], outline='#2a2d33', width=2)
            if R.random() < .7: d.line([(18, y + 4), (23, y + 10), (32, y - 4)], fill='#d02a20', width=4)
            d.rectangle([40, y + 2, 40 + R.randint(80, 150), y + 7], fill='#9aa0aa'); y += 26
        else:
            d.rectangle([16, y, 16 + R.randint(110, 178), y + 5], fill='#a9aeb7'); y += 14
            if chart and 120 < y < 140:
                for i in range(6): hh = R.randint(20, 60); d.rectangle([30 + i * 26, 210 - hh, 48 + i * 26, 210], fill=['#3c7be0', '#f2a33a'][i % 2])
                y = 222
    save(im, n)
doc('report.png', True, chart=True); doc('approve.png', True, stamp=True, header='#7a2a22'); doc('check.png', True, check=True, header='#2b6b4a'); doc('memo.png', False)

# 사원증
im = Image.new('RGB', (216, 344), '#ffffff'); d = ImageDraw.Draw(im)
d.rectangle([0, 0, 216, 70], fill='#2a63c9'); building(d, 108, 36, 40, '#ffffff')
d.rectangle([58, 92, 158, 200], fill='#c9d3e0'); d.ellipse([86, 104, 130, 148], fill='#6a7690'); d.ellipse([70, 150, 146, 230], fill='#6a7690'); d.rectangle([58, 200, 158, 230], fill='#ffffff')
d.rectangle([40, 244, 176, 260], fill='#2a2d33'); d.rectangle([60, 272, 156, 282], fill='#9aa0aa')
for x in range(40, 176, 5): d.rectangle([x, 300, x + (2 if R.random() < .5 else 1), 330], fill='#2a2d33')
save(im, 'badge.png')

# 법인카드
im = Image.new('RGB', (344, 216), '#1d2a4a'); d = ImageDraw.Draw(im)
for i in range(0, 344, 4): d.line([(i, 0), (i - 120, 216)], fill='#22325a')
d.rounded_rectangle([34, 74, 86, 114], 6, fill='#d9b45a', outline='#a98636', width=3); building(d, 300, 40, 30, '#d9b45a')
d.rectangle([34, 150, 250, 162], fill='#c9cfdc'); d.rectangle([34, 176, 140, 184], fill='#8e98ad'); save(im, 'card.png')

# 계산기 자판 + 액정
im = Image.new('RGB', (180, 300), '#5d6470'); d = ImageDraw.Draw(im)
d.rectangle([14, 16, 166, 70], fill='#b9c7a3'); d.text((156, 44), '12,450', font=font(26), fill='#2a2f26', anchor='rm')
for r in range(5):
    for c in range(4):
        x, y = 16 + c * 38, 90 + r * 40; col = '#e0533c' if (r, c) == (4, 3) else ('#f2a33a' if c == 3 else '#e9ebee')
        d.rounded_rectangle([x, y, x + 32, y + 32], 6, fill=col)
save(im, 'calc.png')

# 회사 머그 로고(원통에 감는 띠)
im = Image.new('RGB', (512, 160), '#fbfbf8'); d = ImageDraw.Draw(im)
building(d, 256 + 128, 72, 64, '#2a63c9'); d.text((256 + 128, 128), '지력상사', font=font(22), fill='#2a63c9', anchor='mm'); save(im, 'mug_logo.png')
# 생수병 라벨
im = Image.new('RGB', (512, 120), '#ffffff'); d = ImageDraw.Draw(im)
for x in range(0, 512, 2): d.line([(x, 60 + 14 * math.sin(x / 30)), (x, 120)], fill='#3c8be0')
d.text((256 + 128, 34), '지력 생수', font=font(26), fill='#1f5fae', anchor='mm'); save(im, 'label.png')
# 바인더 등 라벨
for n, c in (('binder_b', '#2a5fb8'), ('binder_y', '#e8b52f'), ('binder_g', '#2f8a5c'), ('binder_r', '#c0433a')):
    im = Image.new('RGB', (128, 64), c); d = ImageDraw.Draw(im); d.rectangle([20, 18, 108, 46], fill='#fbfaf3'); d.rectangle([28, 28, 96, 34], fill='#8a8f99'); save(im, n + '.png')
# 지부장 명패(황동 + 검은 판)
im = Image.new('RGB', (360, 90), '#20242c'); d = ImageDraw.Draw(im); d.rectangle([0, 0, 359, 89], outline='#d9b45a', width=8)
d.text((180, 46), '지 부 장', font=font(44), fill='#e9cf86', anchor='mm'); save(im, 'nameplate.png')
# 믹스커피 스틱 / 티백 꼬리표
im = Image.new('RGB', (200, 40), '#e8b52f'); d = ImageDraw.Draw(im); d.rectangle([0, 0, 40, 40], fill='#b52a22'); d.rectangle([60, 14, 180, 26], fill='#6a3b1c'); save(im, 'mix.png')
im = Image.new('RGB', (64, 64), '#3f8a3a'); d = ImageDraw.Draw(im); d.rectangle([8, 18, 56, 46], fill='#f6f2e4'); save(im, 'teatag.png')
# 액자 사진(도시)
im = Image.new('RGB', (120, 150), '#8ec8f0'); d = ImageDraw.Draw(im)
building(d, 60, 96, 90, '#3a5e9a'); d.rectangle([0, 130, 120, 150], fill='#5e9a4a'); save(im, 'photo.png')
# 회의록 노트(스프링 메모장)
im = Image.new('RGB', (200, 260), '#ffffff'); d = ImageDraw.Draw(im)
for y in range(40, 250, 18): d.line([(10, y), (190, y)], fill='#b9cde6', width=2)
for i, y in enumerate(range(44, 140, 30)):
    d.rectangle([16, y, 30, y + 14], outline='#2a2d33', width=2); d.line([(18, y + 6), (23, y + 12), (32, y - 2)], fill='#d02a20', width=4); d.rectangle([40, y + 4, 40 + 90 + i * 20, y + 9], fill='#8a8f99')
save(im, 'notebook.png')
# 데스크 매트 가죽 바늘땀 (녹색)
im = Image.new('RGB', (256, 160), '#2f5a3c'); d = ImageDraw.Draw(im)
for x in range(10, 246, 8): d.line([(x, 8), (x + 4, 8)], fill='#c9b77a', width=2); d.line([(x, 151), (x + 4, 151)], fill='#c9b77a', width=2)
for y in range(10, 150, 8): d.line([(8, y), (8, y + 4)], fill='#c9b77a', width=2); d.line([(247, y), (247, y + 4)], fill='#c9b77a', width=2)
save(im, 'mat.png')
print('tex', len(os.listdir(D)))
