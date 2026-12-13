# 블렌더 렌더 결과 → 게임용 WebP(base64) 묶음 pack_assets.js
import os, io, json, base64, sys
from PIL import Image, ImageFilter, ImageChops
D = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(D, 'render'); S = os.path.join(D, 'scene'); OUTD = os.path.join(D, 'web'); os.makedirs(OUTD, exist_ok=True)
IDS = [f'P{i:03d}' for i in range(1, 51)] + [f'C{i:03d}' for i in range(1, 51)]
ITEM_MAX = 144          # 게임 안 최대 표시 약 104px → 1.4배 여유(고해상도 화면)

def webp(im, q=84, name=None):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90, exact=True)
    if name: open(os.path.join(OUTD, name), 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), len(b.getvalue())

def shadow_alpha(sh, size):
    a = sh.convert('RGBA').getchannel('A').resize(size, Image.BILINEAR)
    # 바닥 전체에 깔린 옅은 음영(2~30) 제거 → 실제 접촉 그림자만, 최대 농도 제한
    a = a.point(lambda v: 0 if v < 34 else min(165, int((v - 34) * 165 / 200)))
    return a.filter(ImageFilter.GaussianBlur(2))

PACK_IMG = {}; total = 0
for iid in IDS:
    it = Image.open(os.path.join(R, 'item', iid + '.png')).convert('RGBA')
    sa = shadow_alpha(Image.open(os.path.join(R, 'shadow', iid + '.png')), it.size)
    ib = it.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); sb = sa.point(lambda v: 255 if v > 10 else 0).getbbox() or ib
    x0, y0, x1, y1 = min(ib[0], sb[0]) - 3, min(ib[1], sb[1]) - 3, max(ib[2], sb[2]) + 3, max(ib[3], sb[3]) + 3
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(it.width, x1), min(it.height, y1)
    ic = it.crop((x0, y0, x1, y1)); sc = sa.crop((x0, y0, x1, y1))
    em = Image.new('L', sc.size, 0); ep = em.load(); RMP = 10
    for yy in range(sc.height):
        for xx in range(sc.width):
            ep[xx, yy] = int(255 * min(1, xx / RMP, yy / RMP, (sc.width - 1 - xx) / RMP, (sc.height - 1 - yy) / RMP))
    sc = ImageChops.multiply(sc, em)
    k = min(1, ITEM_MAX / max(ic.size)); W, H = max(1, round(ic.width * k)), max(1, round(ic.height * k))
    ic = ic.resize((W, H), Image.LANCZOS)
    shimg = Image.new('RGBA', sc.size, (22, 14, 8, 0)); shimg.putalpha(sc)
    shimg = shimg.resize((max(1, W // 2), max(1, H // 2)), Image.LANCZOS)
    u1, n1 = webp(ic, 86, f'item_{iid}.webp'); u2, n2 = webp(shimg, 70, f'shadow_{iid}.webp'); total += n1 + n2
    # 물체 본체 영역(그림자 제외)의 비율: 잡기 범위·이름표 위치에 사용
    PACK_IMG[iid] = {'i': u1, 's': u2, 'w': W, 'h': H,
                     'b': [round((ib[0] - x0) / (x1 - x0), 3), round((ib[1] - y0) / (y1 - y0), 3), round((ib[2] - x0) / (x1 - x0), 3), round((ib[3] - y0) / (y1 - y0), 3)]}

meta = json.load(open(os.path.join(S, 'scene_meta.json')))
def clean_frame(im, ramp=48):
    # 그림자 받이의 검은 반투명 음영: 프레임 가장자리(아래 제외)로 갈수록 0 → 사각형 경계 제거
    px = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a < 250 and max(r, g, b) < 12:
                f = min(1, x / ramp, (W - 1 - x) / ramp, y / ramp)
                px[x, y] = (r, g, b, int(max(0, a - 6) * f))
    return im
SC = {}
d = Image.open(os.path.join(S, 'desk.png')).convert('RGB')
SC['desk'], n = webp(d, 80, 'desk.webp'); total += n
for key in ('bag', 'drawer'):
    m = meta[key]; bx = m['box']; fr = []; fronts = []
    lip_px = (m['lip'] - bx[1]) * 1.5
    for i in range(5):
        im = clean_frame(Image.open(os.path.join(S, f'{key}_{i}.png')).convert('RGBA'))
        u, n = webp(im, 84, f'{key}_{i}.webp'); fr.append(u); total += n
        # 앞면 레이어: 입구선(lip) 위쪽은 투명, 아래쪽만 남김(2px 부드러운 경계)
        mask = Image.new('L', im.size, 0); px = mask.load(); L = int(lip_px)
        for y in range(im.height):
            v = 0 if y < L - 1 else 255 if y > L + 1 else int(255 * (y - L + 1) / 3)
            if v:
                for x in range(im.width): px[x, y] = v
        f = im.copy(); f.putalpha(ImageChops.multiply(im.getchannel('A'), mask))
        f = f.crop((0, max(0, L - 2), im.width, im.height))
        u, n = webp(f, 84, f'{key}_front_{i}.webp'); fronts.append(u); total += n
    SC[key] = {'box': bx, 'lip': m['lip'], 'open': m['open'], 'frames': fr, 'fronts': fronts, 'frontTop': round(bx[1] + max(0, int(lip_px) - 2) / 1.5, 2)}

js = '/* 퇴근 준비(pack) v4.3: 블렌더 사전 렌더 에셋(WebP). 원본: art/pack/ */\nconst PACK_IMG = ' + json.dumps(PACK_IMG, separators=(',', ':')) + ';\nconst PACK_SCENE = ' + json.dumps(SC, separators=(',', ':')) + ';\n'
open(os.path.join(D, 'pack_assets.js'), 'w', encoding='utf-8').write(js)
print('bytes', total, 'js', len(js))
