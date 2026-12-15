# 직원 9명(02~10) 얼굴 크롭: art/ring/staff/staff_XX.png(사용자 시트에서 오린 원본, 읽기만) → art/dinner/portraits/
# 256 = 얼굴+어깨, 64 = 얼굴 중심, 32 = 작은 아이콘. 비율 유지(정사각형으로 자르고 줄이기만).
from PIL import Image
import numpy as np, io, base64, json, sys
SRC = 'C:/Users/sms93/bujang-toegun/art/ring/staff/staff_%02d.png'
OUT = 'C:/Users/sms93/bujang-toegun/art/dinner/portraits/'
NAMES = {2: '김병살', 3: '싱유', 4: '목츄리', 5: '라무', 6: '메루', 7: '김쿼카', 8: '한아련', 9: '이투', 10: '모나양'}
js = {}
for n, name in NAMES.items():
    im = Image.open(SRC % n).convert('RGBA'); w, h = im.size; a = np.array(im)[:, :, 3] > 40
    top = int(np.argmax(a.any(1)))                                    # 머리 맨 위
    band = a[top:top + int(h * .28)]                                  # 얼굴 높이 띠 → 머리 가운데 x
    cols = np.where(band.any(0))[0]; cx = (cols.min() + cols.max()) / 2
    def crop(side, y0):
        side = int(side); x0 = int(round(cx - side / 2)); c = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        c.alpha_composite(im.crop((max(0, x0), y0, min(w, x0 + side), y0 + side)), (max(0, -x0), 0)); return c
    big = crop(h * .47, max(0, top - 4)).resize((256, 256), Image.LANCZOS)
    face = crop(h * .37, max(0, top))
    f64 = face.resize((64, 64), Image.LANCZOS); f32 = face.resize((32, 32), Image.LANCZOS)
    for im2, sz in ((big, 256), (f64, 64), (f32, 32)): im2.save(OUT + 'staff_%02d_%d.png' % (n, sz), optimize=True)
    def uri(x, q=90):
        b = io.BytesIO(); x.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    js[n] = {'name': name, 'p256': uri(big.resize((192, 192), Image.LANCZOS), 88), 'p64': uri(f64, 92), 'p32': uri(f32, 95)}
    print(n, name, 'top', top, 'cx', round(cx), 'size', w, h)
# 게임에 넣는 것: 카드용 192(화면 약 84px · 고해상도 화면 2배), 표 64, 아이콘 32 — 크기 줄이려고 256 대신 192
open('dinner_faces.js', 'w', encoding='utf-8').write('/* 회식 일정(dinner) 전용 직원 얼굴: 사용자 시트(01~10) 오린 원본에서 크롭. 01 지피티 = 지부장이라 제외 */\nconst DN_FACES = ' + json.dumps({str(k): v for k, v in js.items()}, ensure_ascii=False) + ';\n')
sheet = Image.new('RGBA', (9 * 266, 266 + 74 + 42), (48, 35, 63, 255))
for i, n in enumerate(NAMES):
    sheet.alpha_composite(Image.open(OUT + 'staff_%02d_256.png' % n), (i * 266 + 5, 5))
    sheet.alpha_composite(Image.open(OUT + 'staff_%02d_64.png' % n), (i * 266 + 5, 271))
    sheet.alpha_composite(Image.open(OUT + 'staff_%02d_32.png' % n), (i * 266 + 80, 271))
sheet.save('faces_sheet.png'); print('js bytes', len(open('dinner_faces.js', encoding='utf-8').read()))
