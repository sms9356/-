# 캐릭터 기준 시트(김사원 · 지부장) — 게임 안 8×12 도트(WK_A, BOSS_S)와 같은 색·특징을 16×24로 키운 기준.
# 실행: python make_sheets.py  → kim_sawon_sheet.png, kim_sawon_sprites.png (1배 원본). 지부장은 make_boss_sheet.py
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
PAL = {'K': '#241C1A', 'D': '#3a2c28', 'h': '#5a4438', 'S': '#F1C9A5', 's': '#D9A882', 'G': '#FFF6E6', 'W': '#ffffff', 'Y': '#F2BB66', 'y': '#c98a1e',
       'R': '#B8402F', 'P': '#2B3A55', 'p': '#1f2a40', 'N': '#2B3A55', 'n': '#1f2a40', 'g': '#4a4a50', 'B': '#9fc4e8', 'w': '#dfe5ee'}

def body(top, legs=None, tie='R', shirt='Y', shade='y'):
    rows = top + [r.replace('Y', shirt).replace('y', shade).replace('R', tie) for r in [
        '...KKWWSSWWKK...', '..KYYYWRRWYYYK..', '.KYYYYYRRYYYYyK.', '.KYYYYYRRYYYYyK.', '.KSKYYYRRYYYKSK.', '.KSKYYYYYYYYKSK.', '..KKYYYYYYYYKK..']]
    return rows + (legs or ['...KPPPPPPPPK...', '...KPPPKKPPPK...', '...KPPK..KPPK...', '...KPPK..KPPK...', '..KKKK....KKKK..'])

KIM_HEAD = ['....KKKKKKKK....', '...KDDDhhDDDK...', '..KDDDDhDDDDDK..', '..KDDSSSSSSDDK..', '..KDSSSSSSSSDK..']
KIM_FACE = {  # rows 5..10 of the head
    '기본': ['..KSSSSSSSSSSK..', '..KSKKSSSSKKSK..', '..KSSSSSSSSSSK..', '.KsSSSSSSSSSSsK.', '..KSSSSKKSSSSK..', '...KSSSSSSSSK...'],
    '웃음': ['..KSSSSSSSSSSK..', '..KSKKSSSSKKSK..', '..KSSSSSSSSSSK..', '.KsSSSSSSSSSSsK.', '..KSSKSSSSKSSK..', '...KSSKKKKSSK...'],
    '화남': ['..KSKSSSSSSKSK..', '..KSSKKSSKKSSK..', '..KSSSSSSSSSSK..', '.KsSSSSSSSSSSsK.', '..KSSSKKKKSSSK..', '...KSSSSSSSSK...'],
    '놀람': ['..KSKKSSSSKKSK..', '..KSKKSSSSKKSK..', '..KSSSSSSSSSSK..', '.KsSSSSKKSSSSsK.', '..KSSSKSSKSSSK..', '...KSSSKKSSSK...'],
    '피곤': ['..KSSSSSSSSSSK..', '..KSSSSSSSSSSK..', '..KSKKSSSSKKSK..', '.KssSSSSSSSSssK.', '..KSSSKKKKSSSK..', '...KSSSSSSSSK...'],
    '의심': ['..KSSSSSSSKKSK..', '..KSKKSSSSKKSK..', '..KSSSSSSSSSSK..', '.KsSSSSSSSSSSsK.', '..KSSSSSKKKSSK..', '...KSSSSSSSSK...'],
    '당황': ['..KSSSSSSSSSSKB.', '..KSKKSSSSKKSKB.', '..KSSSSSSSSSSK..', '.KsSSSSSSSSSSsK.', '..KSSKSKSKSSSK..', '...KSSSSSSSSK...'],
}
NECK = ['....KKSSSSKK....']
KIM = {
    '정면': body(KIM_HEAD + KIM_FACE['기본'] + NECK),
    '측면': ['.....KKKKKK.....', '....KDDDDDhK....', '...KDDDDDDDhK...', '...KDDDDSSSSK...', '...KDDDSSSSSSK..', '...KDDSSSSSSSK..', '...KDKSSSSKSSK..', '...KDSSSSSSSSSK.',
            '....KSSSSSSSSK..', '....KSSSSSSKKK..', '.....KSSSSSSK...', '......KSSSK.....', '.....KWWWWRK....', '....KYYYYYRYK...', '....KYYYYYYRK...', '....KYYyYYYYK...',
            '....KYYSYYYYK...', '....KYYSYYYYK...', '....KKYYYYYKK...', '.....KPPPPPK....', '.....KPPPPPK....', '.....KPPKPPK....', '.....KPPKPPK....', '.....KKKKKKKK...'],
    '후면': ['....KKKKKKKK....', '...KDDDhhDDDK...', '..KDDDDhDDDDDK..', '..KDDDDDDDDDDK..', '..KDDDDDDDDDDK..', '..KDDDDDDDDDDK..', '.KsDDDDDDDDDDsK.', '..KDDDDDDDDDDK..',
            '..KDDDDDDDDDDK..', '...KDDDDDDDDK...', '....KSSSSSSK....', '....KKSSSSKK....', '...KKWWWWWWKK...', '..KYYYYYYYYYYK..', '.KYYYYYYYYYYYyK.', '.KYYYYYYYYYYYyK.',
            '.KSKYYYYYYYYKSK.', '.KSKYYYYYYYYKSK.', '..KKYYYYYYYYKK..', '...KPPPPPPPPK...', '...KPPPKKPPPK...', '...KPPK..KPPK...', '...KPPK..KPPK...', '..KKKK....KKKK..'],
    '걷기1': body(KIM_HEAD + KIM_FACE['기본'] + NECK, ['...KPPPPPPPPK...', '...KPPPKKPPPK...', '...KPPK..KPPK...', '...KPPK..KKKK...', '..KKKK..........']),
    '걷기2': body(KIM_HEAD + KIM_FACE['기본'] + NECK, ['...KPPPPPPPPK...', '...KPPPKKPPPK...', '...KPPK..KPPK...', '...KKKK..KPPK...', '..........KKKK..']),
}
BOSS_HEAD = ['....KKKKKKKK....', '...KSSSGGSSSK...', '..KSSSSGSSSSSK..', '..KSSSSSSSSSSK..']
BOSS_FACE = {  # rows 4..10: brows, glasses (3 rows), cheeks, mouth, jaw
    '기본': ['..KSSSSSSSSSSK..', '..KSKKKSSKKKSK..', '.KKKWwKKKKWwKKK.', '..KSKKKSSKKKSK..', '.KsSSSSSSSSSSsK.', '..KSSSKKKKSSSK..', '...KSSSSSSSSK...'],
    '웃음': ['..KSSSSSSSSSSK..', '..KSKKKSSKKKSK..', '.KKKWwKKKKWwKKK.', '..KSKKKSSKKKSK..', '.KsSSSSSSSSSSsK.', '..KSSKSSSSKSSK..', '...KSSKKKKSSK...'],
    '화남': ['..KSKKSSSSKKSK..', '..KSSKKSSKKSSK..', '.KKKWwKKKKWwKKK.', '..KSKKKSSKKKSK..', '.KsSSSSSSSSSSsK.', '..KSSKKKKKKSSK..', '...KSSKSSKSSK...'],
    '놀람': ['..KSKKSSSSKKSK..', '..KSKKKSSKKKSK..', '.KKKWKKKKKWKKKK.', '..KSKKKSSKKKSK..', '.KsSSSSKKSSSSsK.', '..KSSSKSSKSSSK..', '...KSSSKKSSSK...'],
    '의심': ['..KSSSSSSSKKSK..', '..KSKKKSSKKKSK..', '.KKKKKKKKKWwKKK.', '..KSKKKSSKKKSK..', '.KsSSSSSSSSSSsK.', '..KSSSSSKKKSSK..', '...KSSSSSSSSK...'],
    '만족': ['..KSSSSSSSSSSK..', '..KSKKKSSKKKSK..', '.KKKKKKKKKKKKKK.', '..KSKKKSSKKKSK..', '.KsRSSSSSSSSRsK.', '..KSSKSSSSKSSK..', '...KSSKKKKSSK...'],
    '피곤': ['..KSSSSSSSSSSK..', '..KSKKKSSKKKSK..', '.KKKwwKKKKwwKKK.', '..KSKKKSSKKKSK..', '.KssSSSSSSSSssK.', '..KSSSKKKKSSSK..', '...KSSSSSSSSK...'],
}
SUIT = dict(tie='R', shirt='N', shade='n')
def boss_body(top, legs=None):
    rows = body(top, legs, **SUIT); rows[12] = '...KKNWWWWNKK...'
    legs = legs or ['...KggggggggK...', '...KgggKKgggK...', '...KggK..KggK...', '...KggK..KggK...', '..KKKK....KKKK..']
    return rows[:19] + legs
BOSS = {
    '정면': boss_body(BOSS_HEAD + BOSS_FACE['기본'] + NECK),
    '측면': ['.....KKKKKK.....', '....KSSSGGSK....', '...KSSSSSGSSK...', '...KSSSSSSSSK...', '...KSSSSSSSSSK..', '...KSSSSKKKKSK..', '...KsKKKKWwKKK..', '...KSSSSKKKKSSK.',
            '....KSSSSSSSSK..', '....KSSSSSSKKK..', '.....KSSSSSSK...', '......KSSSK.....', '.....KWWWWRK....', '....KNNNNNRNK...', '....KNNNNNNRK...', '....KNNnNNNNK...',
            '....KNNSNNNNK...', '....KNNSNNNNK...', '....KKNNNNNKK...', '.....KgggggK....', '.....KgggggK....', '.....KggKggK....', '.....KggKggK....', '.....KKKKKKKK...'],
    '후면': ['....KKKKKKKK....', '...KSSSGGSSSK...', '..KSSSSGSSSSSK..', '..KSSSSSSSSSSK..', '..KSSSSSSSSSSK..', '..KSSSSSSSSSSK..', '.KKSSSSSSSSSSKK.', '..KSSSSSSSSSSK..',
            '..KsSSSSSSSSsK..', '...KsSSSSSSsK...', '....KSSSSSSK....', '....KKSSSSKK....', '...KKNNNNNNKK...', '..KNNNNNNNNNNK..', '.KNNNNNNNNNNNnK.', '.KNNNNNNNNNNNnK.',
            '.KSKNNNNNNNNKSK.', '.KSKNNNNNNNNKSK.', '..KKNNNNNNNNKK..', '...KggggggggK...', '...KgggKKgggK...', '...KggK..KggK...', '...KggK..KggK...', '..KKKK....KKKK..'],
}

def img(rows):
    assert len(rows) == 24 and all(len(r) == 16 for r in rows), [(i, len(r)) for i, r in enumerate(rows) if len(r) != 16]
    im = Image.new('RGBA', (16, 24))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in PAL: im.putpixel((x, y), Image.new('RGB', (1, 1), PAL[ch]).getpixel((0, 0)) + (255,))
    return im

def sheet(name, title, poses, faces, head, neck, maker, fname):
    font = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 16); small = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 13)
    S = 6; cw, ch = 16 * S + 24, 24 * S + 34
    items = list(poses.items()) + [(k, maker(head + v + neck)) for k, v in faces.items()]
    cols = 6; rows = (len(items) + cols - 1) // cols
    sh = Image.new('RGBA', (cols * cw + 20, rows * ch + 60), '#2a2230'); d = ImageDraw.Draw(sh)
    d.text((12, 10), title, fill='#F2BB66', font=font); d.text((12, 32), '16×24 도트 · 6배 확대 · 빛은 왼쪽 위 · 게임 안 8×12 도트와 같은 색', fill='#c9c0b0', font=small)
    sprites = Image.new('RGBA', (16 * len(items), 24))
    for i, (k, rws) in enumerate(items):
        im = img(rws); sprites.paste(im, (16 * i, 0))
        x, y = 10 + (i % cols) * cw, 56 + (i // cols) * ch
        d.rectangle([x, y, x + cw - 8, y + ch - 8], fill='#3a3040'); sh.alpha_composite(im.resize((16 * S, 24 * S), Image.NEAREST), (x + 8, y + 6))
        d.text((x + 8, y + 24 * S + 8), k, fill='#FFFDF8', font=small)
    sh.save(os.path.join(HERE, fname + '_sheet.png')); sprites.save(os.path.join(HERE, fname + '_sprites.png'))
    print(fname, len(items))

sheet('kim', '김사원 — 기준 시트 (주인공)', KIM, KIM_FACE, KIM_HEAD, NECK, lambda t: body(t), 'kim_sawon')
# 지부장 시트는 게임 속 초상(BOSS_FACE) 원본을 쓰는 make_boss_sheet.py 가 만든다 — 여기서 새로 그린 16×24 도트는 쓰지 않는다
# sheet('boss', '지부장 — 기준 시트 (보스)', BOSS, BOSS_FACE, BOSS_HEAD, NECK, lambda t: boss_body(t), 'jibujang')
