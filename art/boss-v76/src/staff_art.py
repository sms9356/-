# 보스전 주인공: 사용자 제공 직원 전신 그림(art/characters/staff/NN_*.png)을
# 윗몸 · 왼다리 · 오른다리 3조각으로 나눠 게임 내부 해상도(2배)에 맞게 고품질 축소 → staff_art.js
import base64, glob, io, json, os
from PIL import Image
import numpy as np

SRC = 'C:/Users/sms93/bujang-toegun/art/characters/staff/'
OUT = os.path.dirname(os.path.abspath(__file__))
S = 164 / 440          # 원본 1px → 내부 캔버스(2배) px. 원본 440px 키 = 82 게임 단위
SS = 4                 # 축소 전 확대 배율(겹치는 조각 경계가 어긋나지 않게)

def uri(im):
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def down(im, w, h):
    # 알파 가중 축소(투명 가장자리 검게 번지지 않게)
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
    pm = a.copy(); pm[..., :3] *= pm[..., 3:4]
    r = Image.fromarray((pm * 255).round().astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
    o = np.asarray(r).astype(np.float32) / 255
    al = np.clip(o[..., 3:4], 1e-6, 1); o[..., :3] = np.clip(o[..., :3] / al, 0, 1)
    o[..., 3] = np.where(o[..., 3] < 0.03, 0, o[..., 3])
    return Image.fromarray((o * 255).round().astype(np.uint8), 'RGBA')

YS = {'02': 326, '03': 336, '04': 304, '05': 331, '06': 336, '07': 331, '08': 322, '09': 331, '10': 331}
res, meta = {}, {}
for f in sorted(glob.glob(SRC + '[0-1][0-9]_*.png')):
    k = os.path.basename(f)[:2]
    if k == '01': continue          # 지피티 = 지부장
    im = Image.open(f).convert('RGBA'); A = np.asarray(im)[..., 3] > 40
    H, W = A.shape; ys_all = np.where(A.any(1))[0]; top, bot = ys_all[0], ys_all[-1]
    # 발 영역(아래 50px)의 가로 범위와 두 다리 사이 틈
    foot = A[bot - 50:bot + 1]; cols = np.where(foot.any(0))[0]; L0, L1 = cols[0], cols[-1]
    mid = (L0 + L1) // 2; zone = slice(bot - 90, bot - 14); RGB = np.asarray(im)[..., :3].astype(float); lum = RGB.mean(2) * A
    gx = min(range(mid - 16, mid + 17), key=lambda x: lum[zone, x - 1:x + 2].mean())
    # 투명 틈이 이어지는 꼭대기(바지)
    y = bot - 14; run = 0
    while y > top and not A[y, gx - 1:gx + 2].all(): y -= 1; run += 1
    ys_gap = y + 1 if run > 24 else None
    # 폭이 갑자기 넓어지는 줄(치마 밑단 · 재킷 밑단)
    wid = lambda yy: A[yy, max(0, L0 - 14):L1 + 15].sum()
    base = np.median([wid(yy) for yy in range(bot - 80, bot - 20)]); y = bot - 20
    while y > top + 200 and wid(y) <= base + 12: y -= 1
    ys_w = y + 1
    y = max(ys_gap, ys_w) if ys_gap else ys_w
    y -= 1
    ys = y + 1 + 4
    if k in YS: ys = YS[k]  # 눈으로 확인한 치마 밑단 · 가랑이 줄(자동 검출이 손 · 머리에 흔들림)     # 4px 겹침(윗몸이 다리 윗단을 덮음)
    m = 6; L0 = max(0, L0 - m); L1 = min(W - 1, L1 + m)
    arr = np.asarray(im).copy()
    up = arr.copy(); up[ys:, L0:L1 + 1, 3] = 0
    lg = np.zeros_like(arr); lg[ys - 8:, L0:gx] = arr[ys - 8:, L0:gx]
    rg = np.zeros_like(arr); rg[ys - 8:, gx:L1 + 1] = arr[ys - 8:, gx:L1 + 1]
    cx = (L0 + L1) / 2      # 발 가운데 = 기준점
    # 전체를 같은 배율로 줄이고, 기준점(발 가운데 · 발바닥)에서의 위치를 정수 px로
    def piece(a, name):
        Im = Image.fromarray(a, 'RGBA'); bb = Im.getbbox(); x0, y0, x1, y1 = bb
        x0 -= 2; y0 -= 2; x1 += 2; y1 += 2
        ox = round((x0 - cx) * S); oy = round((y0 - (bot + 1)) * S)
        w = round((x1 - x0) * S); h = round((y1 - y0) * S)
        # 반올림 위치에 맞춰 원본에서 잘라 다시 줄임
        sx0 = cx + ox / S; sy0 = bot + 1 + oy / S
        c = Im.crop((int(round(sx0)), int(round(sy0)), int(round(sx0 + w / S)), int(round(sy0 + h / S))))
        return {'x': ox, 'y': oy, 'w': w, 'h': h, 'src': uri(down(c, w, h))}
    pu, pl, pr = piece(up, 'u'), piece(lg, 'l'), piece(rg, 'r')
    # 재킷 색(가슴 높이 중앙 양옆), 바지 색
    def col(yf, xf):
        yy = int(top + (bot - top) * yf); xx = int(xf); p = arr[yy, xx]; return '#%02x%02x%02x' % tuple(p[:3])
    res[k] = {'u': pu, 'l': pl, 'r': pr, 'top': round((top - (bot + 1)) * S), 'hip': round((ys - (bot + 1)) * S)}
    meta[k] = dict(W=W, H=H, top=int(top), bot=int(bot), gx=int(gx), ys=int(ys), L=[int(L0), int(L1)])
    for nm, p in (('u', pu), ('l', pl), ('r', pr)): print(k, nm, p['x'], p['y'], p['w'], p['h'], len(p['src']))

js = '/* 보스전 주인공 직원 그림: 사용자 제공 전신 그림을 윗몸 · 두 다리로 나눠 내부 해상도(2배)로 축소. 좌표는 발 가운데 · 발바닥 기준 2배 px */\nconst BS_STAFF_ART = ' + json.dumps(res, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(OUT, 'staff_art.js'), 'w', encoding='utf-8').write(js)
json.dump(meta, open(os.path.join(OUT, 'staff_art_meta.json'), 'w'), indent=1)
print('bytes', len(js))
