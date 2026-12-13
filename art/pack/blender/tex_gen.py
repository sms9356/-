# 퇴근 준비(pack) 소품용 인쇄 텍스처 — 카드 앞면·서류·화면·라벨. 실제 글꼴(맑은 고딕)로 그려 한글이 깨지지 않게 한다.
# 실제 개인정보·카드번호·실존 브랜드는 쓰지 않는다. 회사는 가상의 지력상사.
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
os.makedirs(OUT, exist_ok=True)
FB, FR = 'C:/Windows/Fonts/malgunbd.ttf', 'C:/Windows/Fonts/malgun.ttf'
NAVY, GOLD, INK = (31, 45, 82), (214, 168, 74), (40, 36, 34)
f = lambda s, b=True: ImageFont.truetype(FB if b else FR, s)
R = random.Random(7)

def save(im, n): im.save(os.path.join(OUT, n + '.png'))

def grad(w, h, c0, c1, diag=False):
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    for i in range(h if not diag else w + h):
        t = i / ((h if not diag else w + h) - 1); c = tuple(int(c0[k] + (c1[k] - c0[k]) * t) for k in range(3))
        if diag: d.line([(i, 0), (i - h, h)], fill=c, width=2)
        else: d.line([(0, i), (w, i)], fill=c)
    return im

def logo(d, x, y, s, base=GOLD, bld=NAVY):
    """지력상사 로고: 금색 받침 위 남색 건물 세 채"""
    for i, (bx, bh) in enumerate([(0, .62), (.36, 1.0), (.72, .78)]):
        d.rectangle([x + bx * s, y + (1 - bh) * s * .82, x + bx * s + s * .26, y + s * .82], fill=bld)
        for wy in range(3):
            if (1 - bh) * .82 + .1 + wy * .2 < .78:
                d.rectangle([x + bx * s + s * .07, y + ((1 - bh) * .82 + .08 + wy * .2) * s, x + bx * s + s * .19, y + ((1 - bh) * .82 + .14 + wy * .2) * s], fill=base)
    d.rectangle([x - s * .04, y + s * .86, x + s * 1.02, y + s], fill=base)

def chip(d, x, y, s, col=(222, 186, 98)):
    d.rounded_rectangle([x, y, x + s * 1.3, y + s], radius=s * .16, fill=col, outline=tuple(int(v * .7) for v in col), width=2)
    for k in (.33, .66): d.line([(x, y + s * k), (x + s * 1.3, y + s * k)], fill=tuple(int(v * .72) for v in col), width=2)
    d.line([(x + s * .65, y), (x + s * .65, y + s)], fill=tuple(int(v * .72) for v in col), width=2)

def waves(d, w, h, col, n=5, amp=18, y0=.5):
    for k in range(n):
        pts = [(x, h * y0 + k * 16 + math.sin(x / 60 + k) * amp) for x in range(0, w + 8, 8)]
        d.line(pts, fill=col, width=3)

def contactless(d, x, y, s, col):
    for k in range(3): d.arc([x - s * (k + 1) * .3, y - s * (k + 1) * .3, x + s * (k + 1) * .3, y + s * (k + 1) * .3], -50, 50, fill=col, width=3)

# ---------------- 카드 (512×323, 신용카드 비율) ----------------
CW, CH = 512, 323
def card_base(c0, c1, diag=True):
    im = grad(CW, CH, c0, c1, diag); return im, ImageDraw.Draw(im)

im, d = card_base((24, 36, 74), (44, 64, 120))  # 법인카드: 네이비 + 로고 + CORPORATE CARD
for k in range(6): d.ellipse([300 + k * 22, -120 + k * 10, 640 + k * 22, 240 + k * 10], outline=(60, 82, 140), width=2)
logo(d, 30, 26, 46, bld=(245, 245, 250)); d.text((88, 30), '지력상사', font=f(34), fill=(240, 232, 210)); d.text((90, 70), 'JIRYEOK CORPORATION', font=f(15), fill=(190, 200, 225))
chip(d, 38, 128, 56); contactless(d, 140, 156, 60, (210, 220, 240))
d.text((36, 232), 'CORPORATE CARD', font=f(30), fill=(244, 210, 120)); d.text((36, 274), '법인 결제 전용', font=f(20, False), fill=(200, 210, 235))
d.rectangle([400, 250, 480, 296], fill=(244, 210, 120)); d.text((410, 256), 'BIZ', font=f(26), fill=(24, 36, 74))
save(im, 'card_corp')

im, d = card_base((20, 120, 140), (40, 70, 160))  # 개인 신용카드
waves(d, CW, CH, (90, 190, 210), 6, 22, .35); chip(d, 40, 110, 54, (196, 200, 206))
d.text((36, 30), 'PERSONAL CARD', font=f(32), fill=(250, 250, 250)); d.text((38, 72), 'CREDIT', font=f(18), fill=(200, 240, 245))
d.text((36, 262), 'MY CARD', font=f(24), fill=(235, 245, 250)); d.ellipse([400, 240, 450, 290], fill=(235, 120, 70)); d.ellipse([430, 240, 480, 290], fill=(250, 190, 70))
save(im, 'card_personal')

im, d = card_base((110, 60, 170), (160, 90, 200))  # 개인 체크카드
for k in range(9): d.line([(k * 70 - 100, CH), (k * 70 + 120, 0)], fill=(150, 100, 210), width=10)
chip(d, 40, 112, 54, (222, 186, 98)); d.text((36, 30), 'CHECK CARD', font=f(34), fill=(255, 255, 255)); d.text((38, 74), 'PERSONAL', font=f(18), fill=(230, 210, 250))
d.text((36, 262), '내 체크카드', font=f(24), fill=(250, 240, 255)); contactless(d, 450, 70, 60, (240, 230, 255))
save(im, 'card_check')

im, d = card_base((40, 140, 220), (90, 190, 240))  # 교통카드
d.rounded_rectangle([300, 70, 470, 230], radius=26, fill=(255, 255, 255))
d.rounded_rectangle([322, 92, 448, 186], radius=12, fill=(40, 140, 220)); d.rectangle([330, 104, 440, 140], fill=(200, 235, 255))
d.ellipse([330, 186, 362, 218], fill=(40, 60, 90)); d.ellipse([408, 186, 440, 218], fill=(40, 60, 90))
d.text((34, 34), '교통카드', font=f(42), fill=(255, 255, 255)); d.text((38, 98), 'TRANSIT', font=f(24), fill=(220, 240, 255))
d.text((36, 262), '버스 · 지하철', font=f(22, False), fill=(240, 250, 255))
save(im, 'card_transit')

im = Image.new('RGB', (CW, CH), (236, 240, 246)); d = ImageDraw.Draw(im)  # 운전면허증(정보 없음)
for k in range(40): d.arc([-200 + k * 18, 60, 300 + k * 18, 560], 200, 340, fill=(214, 224, 238), width=2)
d.rectangle([0, 0, CW, 52], fill=(70, 110, 170)); d.text((22, 8), '운전면허증', font=f(30), fill=(255, 255, 255)); d.text((260, 16), "DRIVER'S LICENSE", font=f(18), fill=(225, 235, 250))
d.rounded_rectangle([28, 74, 168, 250], radius=6, fill=(205, 214, 228)); d.ellipse([68, 100, 128, 160], fill=(150, 162, 182)); d.pieslice([46, 160, 150, 280], 180, 360, fill=(150, 162, 182))
for k in range(5): d.rounded_rectangle([196, 86 + k * 34, 196 + (260 if k % 2 == 0 else 190), 100 + k * 34], radius=6, fill=(170, 180, 198))
d.ellipse([420, 236, 484, 300], outline=(190, 90, 90), width=4)
save(im, 'card_license')

im = Image.new('RGB', (CW, CH), (248, 248, 246)); d = ImageDraw.Draw(im)  # 회사 출입카드
d.rectangle([0, 0, CW, 92], fill=NAVY); logo(d, 24, 18, 54, bld=(245, 245, 250)); d.text((94, 18), '지력상사', font=f(36), fill=(255, 255, 255)); d.text((96, 60), 'JIRYEOK CORPORATION', font=f(14), fill=(190, 200, 225))
d.text((30, 120), 'ACCESS CARD', font=f(40), fill=NAVY); d.text((32, 174), '출입 전용 · 사무동', font=f(22, False), fill=(90, 100, 120))
contactless(d, 440, 230, 80, NAVY); d.rectangle([0, CH - 26, CW, CH], fill=GOLD)
save(im, 'card_access')

im = Image.new('RGB', (323, 470), (250, 250, 248)); d = ImageDraw.Draw(im)  # 공용 사원증(세로)
d.rectangle([0, 0, 323, 120], fill=(48, 92, 170)); d.rounded_rectangle([126, 16, 196, 34], radius=8, fill=(250, 250, 248))
logo(d, 22, 50, 50, bld=(245, 245, 250)); d.text((84, 54), '지력상사', font=f(32), fill=(255, 255, 255))
d.rounded_rectangle([96, 140, 226, 296], radius=8, fill=(214, 222, 236)); d.ellipse([131, 160, 191, 220], fill=(150, 165, 190)); d.pieslice([110, 220, 212, 340], 180, 360, fill=(150, 165, 190))
d.text((161, 330), 'STAFF', font=f(40), fill=(48, 92, 170), anchor='mm'); d.text((161, 380), '공용 사원증', font=f(26), fill=INK, anchor='mm')
d.rectangle([0, 440, 323, 470], fill=GOLD)
save(im, 'badge_staff')

# ---------------- 서류 (A4 비율 362×512) ----------------
DW, DH = 362, 512
def paper(title, kind, tint=(252, 251, 247)):
    im = Image.new('RGB', (DW, DH), tint); d = ImageDraw.Draw(im)
    logo(d, 24, 22, 22); d.text((52, 22), '지력상사', font=f(14), fill=NAVY)
    d.text((DW // 2, 74), title, font=f(30), fill=INK, anchor='mm'); d.line([(40, 98), (DW - 40, 98)], fill=INK, width=2)
    line = lambda y, w=1., c=(150, 150, 150): d.line([(36, y), (36 + (DW - 72) * w, y)], fill=c, width=3)
    if kind == 'approval':
        for i, t in enumerate(['담당', '팀장', '지부장']):
            x = 188 + i * 52; d.rectangle([x, 112, x + 50, 168], outline=INK, width=2); d.text((x + 25, 124), t, font=f(12), fill=INK, anchor='mm'); d.line([(x, 136), (x + 50, 136)], fill=INK, width=1)
        d.ellipse([196, 140, 222, 166], outline=(200, 50, 40), width=3)
        for k in range(9): line(196 + k * 30, .55 + (k * 37 % 45) / 100)
    elif kind == 'report':
        for k in range(4): line(120 + k * 24, .8 - k * .1)
        d.rectangle([40, 230, DW - 40, 420], outline=(170, 170, 170), width=2)
        for i, hgt in enumerate([60, 95, 80, 130, 150]): d.rectangle([70 + i * 52, 410 - hgt, 104 + i * 52, 410], fill=(70, 120, 200) if i < 4 else (230, 140, 60))
        line(450, .7); line(474, .5)
    elif kind == 'contract':
        for k in range(10): line(124 + k * 26, .92 if k % 4 else .6)
        d.text((60, 404), '갑', font=f(18), fill=INK); d.text((220, 404), '을', font=f(18), fill=INK)
        d.ellipse([86, 390, 136, 440], outline=(205, 45, 35), width=4); d.text((111, 415), '인', font=f(20), fill=(205, 45, 35), anchor='mm')
        d.ellipse([246, 392, 294, 440], outline=(205, 45, 35), width=4); d.text((270, 416), '인', font=f(20), fill=(205, 45, 35), anchor='mm')
    elif kind in ('table', 'tax', 'po'):
        col = (205, 60, 60) if kind == 'tax' else (70, 70, 70)
        d.rectangle([34, 116, DW - 34, 460], outline=col, width=3)
        for k in range(1, 12): d.line([(34, 116 + k * 29), (DW - 34, 116 + k * 29)], fill=col, width=1)
        for x in (120, 210, 280): d.line([(x, 145), (x, 460)], fill=col, width=1)
        d.rectangle([34, 116, DW - 34, 145], fill=tuple(min(255, v + 150) for v in col))
        for k in range(2, 9): d.rectangle([46, 125 + k * 29, 46 + (k * 23 % 50) + 30, 133 + k * 29], fill=(120, 120, 130))
    elif kind == 'minutes':
        for k in range(11):
            d.ellipse([40, 120 + k * 30, 48, 128 + k * 30], fill=NAVY); line(124 + k * 30, .45 + (k * 29 % 50) / 100)
    elif kind == 'plan':
        d.ellipse([140, 140, 222, 222], fill=(255, 214, 90), outline=(200, 150, 30), width=3); d.rectangle([166, 220, 196, 246], fill=(150, 150, 160))
        for k in range(7): line(276 + k * 28, .85 - (k % 3) * .15)
    return im

for n, t, k in [('doc_approval', '결재 서류', 'approval'), ('doc_report', '업무보고서', 'report'), ('doc_contract', '계 약 서', 'contract'), ('doc_expense', '지출결의서', 'table'),
                ('doc_minutes', '회 의 록', 'minutes'), ('doc_plan', '기 획 서', 'plan'), ('doc_statement', '거래명세서', 'table'), ('doc_po', '발 주 서', 'po'), ('doc_tax', '세금계산서', 'tax')]:
    save(paper(t, k), n)

im = Image.new('RGB', (180, 512), (250, 249, 244)); d = ImageDraw.Draw(im)  # 회사 영수증
logo(d, 70, 14, 34); d.text((90, 66), '영 수 증', font=f(24), fill=INK, anchor='mm'); d.text((90, 92), '법인 · 지력상사', font=f(13, False), fill=(90, 90, 90), anchor='mm')
for k in range(10): d.line([(16, 120 + k * 26), (16 + 90 + (k * 31) % 50, 120 + k * 26)], fill=(130, 130, 130), width=3); d.line([(130, 120 + k * 26), (164, 120 + k * 26)], fill=(130, 130, 130), width=3)
d.line([(14, 392), (166, 392)], fill=INK, width=2); d.text((16, 404), '합계', font=f(18), fill=INK); d.text((164, 404), '48,000', font=f(18), fill=INK, anchor='ra')
for x in range(16, 166, 4): d.line([(x, 450), (x, 450 + (20 if (x * 7) % 3 else 30))], fill=INK, width=2)
save(im, 'receipt')

im = Image.new('RGB', (300, 172), (252, 252, 250)); d = ImageDraw.Draw(im)  # 회사 명함
logo(d, 20, 18, 36); d.text((66, 20), '지력상사', font=f(24), fill=NAVY); d.text((68, 50), 'JIRYEOK CORPORATION', font=f(10), fill=(110, 120, 140))
d.text((20, 92), '영업팀', font=f(16, False), fill=(90, 90, 90)); d.rectangle([20, 120, 160, 126], fill=(160, 165, 175)); d.rectangle([20, 136, 130, 142], fill=(160, 165, 175))
d.rectangle([0, 162, 300, 172], fill=GOLD)
save(im, 'bizcard')

im = Image.new('RGB', (420, 300), (196, 160, 112)); d = ImageDraw.Draw(im)  # 기밀문서 봉투 앞면
for k in range(1600): x, y = R.randrange(420), R.randrange(300); d.point((x, y), fill=(178, 142, 96))
d.rectangle([24, 22, 168, 76], outline=(190, 30, 30), width=5); d.text((96, 49), '대외비', font=f(30), fill=(190, 30, 30), anchor='mm')
d.text((30, 96), 'CONFIDENTIAL', font=f(24), fill=(190, 30, 30)); logo(d, 330, 220, 54, base=(130, 96, 52), bld=(80, 56, 30)); d.text((314, 280), '지력상사', font=f(14), fill=(90, 62, 30), anchor='mm')
for k in range(3): d.line([(200, 150 + k * 28), (380, 150 + k * 28)], fill=(150, 116, 74), width=3)
save(im, 'envelope')

# ---------------- 화면 ----------------
im = grad(640, 400, (70, 40, 140), (230, 110, 160), True); d = ImageDraw.Draw(im)  # 개인 노트북 바탕화면
for k in range(7): d.ellipse([-200 + k * 90, 180 - k * 20, 300 + k * 90, 680 - k * 20], outline=(255, 190, 220), width=3)
for k in range(6): d.rounded_rectangle([20, 20 + k * 54, 62, 62 + k * 54], radius=8, fill=(255, 255, 255, 120) if False else (240, 220, 245))
d.rectangle([0, 380, 640, 400], fill=(40, 30, 60))
save(im, 'scr_laptop_personal')

im = grad(400, 640, (255, 170, 110), (90, 70, 160)); d = ImageDraw.Draw(im)  # 개인 태블릿(노을 산)
d.polygon([(0, 470), (120, 330), (210, 420), (310, 300), (400, 400), (400, 640), (0, 640)], fill=(50, 40, 90)); d.ellipse([240, 200, 320, 280], fill=(255, 220, 150))
save(im, 'scr_tablet_personal')

im = grad(640, 420, (18, 30, 64), (36, 58, 110)); d = ImageDraw.Draw(im)  # 업무용 태블릿(회사 화면)
logo(d, 252, 110, 130, bld=(245, 245, 250)); d.text((320, 290), '지력상사', font=f(44), fill=(240, 236, 220), anchor='mm'); d.text((320, 340), '업무용 · 사내 전용', font=f(22, False), fill=(180, 195, 225), anchor='mm')
d.rectangle([0, 0, 640, 26], fill=(12, 20, 44)); d.text((14, 2), '자산번호 JR-T-0418', font=f(14, False), fill=(170, 180, 210))
save(im, 'scr_tablet_company')

im = grad(300, 620, (250, 200, 120), (230, 100, 120)); d = ImageDraw.Draw(im)  # 개인 스마트폰 잠금화면
d.text((150, 120), '18:00', font=f(64), fill=(255, 255, 255), anchor='mm'); d.text((150, 176), '금요일 · 퇴근!', font=f(22), fill=(255, 245, 240), anchor='mm')
for k in range(3): d.ellipse([60 + k * 70, 470, 100 + k * 70, 510], fill=(255, 235, 230))
save(im, 'scr_phone')

# ---------------- 표지·라벨 ----------------
im = grad(360, 512, (110, 160, 200), (230, 210, 170)); d = ImageDraw.Draw(im)  # 읽던 책(가상의 책)
d.polygon([(0, 330), (90, 220), (170, 300), (260, 180), (360, 290), (360, 512), (0, 512)], fill=(70, 100, 120)); d.polygon([(0, 400), (360, 380), (360, 512), (0, 512)], fill=(90, 140, 170))
d.text((180, 70), '어느 퇴근길', font=f(46), fill=(255, 255, 250), anchor='mm'); d.text((180, 124), '장편소설', font=f(20, False), fill=(250, 250, 240), anchor='mm')
save(im, 'book')

im = Image.new('RGB', (360, 512), (246, 196, 204)); d = ImageDraw.Draw(im)  # 개인 수첩(꽃무늬)
for k in range(28):
    x, y = R.randrange(360), R.randrange(512); col = R.choice([(255, 255, 255), (250, 230, 150), (230, 150, 170)])
    for a in range(5): d.ellipse([x + 9 * math.cos(a * 1.256) - 7, y + 9 * math.sin(a * 1.256) - 7, x + 9 * math.cos(a * 1.256) + 7, y + 9 * math.sin(a * 1.256) + 7], fill=col)
    d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(240, 180, 60))
d.rounded_rectangle([90, 200, 270, 290], radius=10, fill=(255, 250, 245)); d.text((180, 245), 'my note', font=f(32), fill=(190, 90, 110), anchor='mm')
save(im, 'note_personal')

im = Image.new('RGB', (360, 512), NAVY); d = ImageDraw.Draw(im)  # 회사 업무 수첩
logo(d, 140, 150, 80, bld=(245, 245, 250)); d.text((180, 280), '지력상사', font=f(36), fill=GOLD, anchor='mm'); d.text((180, 326), '업 무 수 첩', font=f(24), fill=(220, 210, 180), anchor='mm')
d.rectangle([0, 470, 360, 480], fill=GOLD)
save(im, 'note_company')

im = Image.new('RGB', (420, 300), (252, 250, 246)); d = ImageDraw.Draw(im)  # 탁상 달력
d.rectangle([0, 0, 420, 70], fill=(200, 60, 50)); d.text((24, 35), '12', font=f(44), fill=(255, 255, 255), anchor='lm'); d.text((96, 35), 'DECEMBER', font=f(24), fill=(255, 235, 230), anchor='lm')
logo(d, 350, 12, 40, base=(255, 220, 200), bld=(255, 255, 255))
for r in range(5):
    for cc in range(7):
        x, y = 20 + cc * 56, 84 + r * 42; d.rectangle([x, y, x + 50, y + 36], outline=(220, 214, 206))
        d.text((x + 6, y + 4), str(r * 7 + cc + 1) if r * 7 + cc < 31 else '', font=f(14, False), fill=(200, 60, 50) if cc == 0 else (80, 80, 80))
d.ellipse([20 + 4 * 56 + 6, 84 + 2 * 42 + 2, 20 + 4 * 56 + 46, 84 + 2 * 42 + 34], outline=(200, 60, 50), width=3)
save(im, 'calendar')

im = Image.new('RGB', (300, 300), (252, 226, 92)); d = ImageDraw.Draw(im)  # 회사 포스트잇
logo(d, 236, 228, 44, base=(214, 170, 40), bld=(150, 120, 30)); [d.line([(30, 60 + k * 40), (260, 60 + k * 40)], fill=(232, 200, 70), width=2) for k in range(4)]
save(im, 'postit_corp')

im = Image.new('RGB', (360, 200), (230, 236, 246)); d = ImageDraw.Draw(im)  # 스테이플러 심 상자
d.rectangle([0, 0, 360, 56], fill=(40, 70, 140)); d.text((180, 28), '스테이플러 심', font=f(28), fill=(255, 255, 255), anchor='mm')
d.text((180, 100), 'No. 33', font=f(44), fill=(40, 70, 140), anchor='mm'); d.text((180, 160), '1,000개입 · 지력상사 비품', font=f(18, False), fill=(80, 90, 110), anchor='mm')
save(im, 'staples_box')

im = Image.new('RGB', (300, 420), (252, 238, 232)); d = ImageDraw.Draw(im)  # 핸드크림 튜브 라벨
d.text((150, 150), 'Hand', font=f(56), fill=(210, 120, 120), anchor='mm'); d.text((150, 220), 'Cream', font=f(56), fill=(210, 120, 120), anchor='mm')
for k in range(3): d.ellipse([110 + k * 30, 290, 130 + k * 30, 310], fill=(240, 180, 170))
save(im, 'handcream')

im = Image.new('RGB', (420, 220), (120, 70, 40)); d = ImageDraw.Draw(im)  # 개인 간식 포장
d.rectangle([0, 0, 420, 220], fill=(110, 60, 34)); d.rectangle([0, 0, 120, 220], fill=(230, 150, 50))
d.text((270, 80), 'SNACK BAR', font=f(40), fill=(255, 240, 210), anchor='mm'); d.text((270, 140), '견과 · 초코', font=f(24), fill=(250, 210, 140), anchor='mm')
for k in range(7): d.ellipse([20 + (k % 3) * 30, 40 + k * 22, 50 + (k % 3) * 30, 62 + k * 22], fill=(170, 110, 60))
save(im, 'snack')

im = Image.new('RGB', (400, 400), (234, 222, 196)); d = ImageDraw.Draw(im)  # 에코백 프린트
d.ellipse([140, 110, 260, 290], fill=(110, 160, 90)); d.line([(200, 120), (200, 300)], fill=(70, 110, 60), width=6)
for k in range(4): d.line([(200, 160 + k * 30), (240 - k * 4, 140 + k * 30)], fill=(70, 110, 60), width=4); d.line([(200, 160 + k * 30), (160 + k * 4, 140 + k * 30)], fill=(70, 110, 60), width=4)
save(im, 'ecobag')

im = Image.new('RGB', (256, 256), (70, 110, 170)); d = ImageDraw.Draw(im)  # 손수건 타탄
for k in range(0, 256, 32):
    d.rectangle([k, 0, k + 10, 256], fill=(40, 70, 130)); d.rectangle([0, k, 256, k + 10], fill=(40, 70, 130)); d.rectangle([k + 20, 0, k + 22, 256], fill=(230, 230, 240)); d.rectangle([0, k + 20, 256, k + 22], fill=(230, 230, 240))
save(im, 'plaid')

im = Image.new('RGB', (240, 120), (250, 250, 250)); d = ImageDraw.Draw(im)  # 회사 자산 스티커
d.rectangle([0, 0, 240, 120], outline=(150, 150, 150), width=4); logo(d, 12, 14, 30); d.text((52, 14), '지력상사 자산', font=f(20), fill=NAVY)
d.text((14, 56), 'JR-0231', font=f(18, False), fill=(60, 60, 60))
for x in range(120, 226, 4): d.line([(x, 56), (x, 104)], fill=INK, width=2 if (x * 13) % 5 else 1)
save(im, 'asset_tag')

for n, t, col in [('tag_office', '사무실', NAVY), ('tag_cabinet', '캐비닛', (60, 60, 64)), ('tag_safe', '금고', (150, 40, 40))]:  # 열쇠 꼬리표
    im = Image.new('RGB', (200, 260), col); d = ImageDraw.Draw(im); logo(d, 66, 30, 66, base=GOLD, bld=(250, 250, 250))
    d.text((100, 160), t, font=f(44 if len(t) < 3 else 38), fill=(255, 255, 255), anchor='mm'); d.text((100, 220), '회사 자산', font=f(20), fill=(230, 220, 200), anchor='mm')
    save(im, n)

im = Image.new('RGB', (512, 256), (250, 250, 248)); d = ImageDraw.Draw(im)  # 탕비실 머그 프린트
logo(d, 206, 46, 100); d.text((256, 190), '지력상사', font=f(40), fill=NAVY, anchor='mm')
save(im, 'mug_decal')

im = Image.new('RGB', (300, 90), (170, 186, 160)); d = ImageDraw.Draw(im)  # 계산기 액정
d.text((288, 45), '1,280,000', font=f(52, False), fill=(40, 50, 40), anchor='rm')
save(im, 'calc_lcd')

im = Image.new('RGB', (360, 120), NAVY); d = ImageDraw.Draw(im)  # 파일철 등 라벨
d.rectangle([20, 14, 340, 106], fill=(250, 250, 246)); logo(d, 32, 30, 50); d.text((210, 60), '업무 파일', font=f(36), fill=NAVY, anchor='mm')
save(im, 'binder_label')

im = Image.new('RGB', (256, 64), NAVY); d = ImageDraw.Draw(im); logo(d, 14, 8, 44, base=GOLD, bld=(255, 255, 255)); d.text((160, 32), '지력상사', font=f(30), fill=(255, 255, 255), anchor='mm')
save(im, 'logo_strip')
im = Image.new('RGB', (256, 64), (250, 250, 248)); d = ImageDraw.Draw(im); logo(d, 14, 8, 44); d.text((160, 32), '지력상사', font=f(30), fill=NAVY, anchor='mm')
save(im, 'logo_strip_w')
print('textures', len(os.listdir(OUT)))

im = Image.new('RGB', (1024, 160), (236, 242, 246)); d = ImageDraw.Draw(im)  # 사무용 자 눈금
for k in range(0, 200):
    x = 24 + k * 4.85
    if x > 1000: break
    L = 54 if k % 10 == 0 else 34 if k % 5 == 0 else 20
    d.line([(x, 0), (x, L)], fill=(40, 40, 50), width=2)
    if k % 10 == 0: d.text((x, 64), str(k // 10), font=f(26, False), fill=(40, 40, 50), anchor='mt')
logo(d, 900, 104, 40); d.text((880, 124), '지력상사', font=f(18), fill=NAVY, anchor='rm')
save(im, 'ruler')

im = Image.new('RGB', (600, 260), (52, 54, 60)); d = ImageDraw.Draw(im)  # 노트북 키보드
for r, n in enumerate([13, 13, 12, 11]):
    for k in range(n):
        x = 16 + k * 44 + r * 10; d.rounded_rectangle([x, 14 + r * 52, x + 38, 58 + r * 52], radius=6, fill=(26, 27, 31))
d.rounded_rectangle([170, 222, 430, 252], radius=6, fill=(26, 27, 31))
save(im, 'keyboard')
