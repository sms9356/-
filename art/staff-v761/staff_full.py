# 모든 직원 캐릭터 공통 그림(사용자 지시: "모든캐릭터는 이대로이용할거야")
# 사용자 제공 직원 전신 그림(art/characters/staff/02~10_*.png)을 원본 해상도 그대로 무손실 WebP로 → staff_full.js (STAFF_FULL)
# 01 지피티는 게임 속 지부장(BOSS_FACE)이라 넣지 않음
import base64, glob, io, json, os
META = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'staff_art_meta.json')))
from PIL import Image
import numpy as np

SRC = 'C:/Users/sms93/bujang-toegun/art/characters/staff/'
OUT = os.path.dirname(os.path.abspath(__file__))
res = {}
for f in sorted(glob.glob(SRC + '[0-1][0-9]_*.png')):
    k = os.path.basename(f)[:2]
    if k == '01': continue
    im = Image.open(f).convert('RGBA'); bb = im.getbbox(); im = im.crop(bb); W, H = im.size
    mt = META[k]; ox, oy = bb[0], bb[1]
    A = np.asarray(im)[..., 3] > 40
    foot = A[H - 40:]; fc = np.where(foot.any(0))[0]; cx = int((fc[0] + fc[-1]) / 2)
    head = A[:int(H * .36)]; hc = np.where(head.any(0))[0]; hx = int((hc[0] + hc[-1]) / 2)
    side = int(round(H * .56)); bx = max(0, min(W - side, hx - side // 2)) if side <= W else hx - side // 2
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=4)
    res[k] = {'w': W, 'h': H, 'cx': cx, 'bust': [bx, -int(H * .02), side], 'split': [mt['ys'] - oy, mt['gx'] - ox, mt['L'][0] - ox, mt['L'][1] - ox], 'src': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()}
    print(k, W, H, cx, res[k]['bust'], len(b.getvalue()))
js = ('/* 직원 공통 그림(사용자 제공 전신 그림 그대로, 원본 해상도 · 무손실). cx = 발 가운데, bust = 얼굴 · 가슴 정사각 자르기 [x, y, 한 변] */\n'
      'const STAFF_FULL = ' + json.dumps(res, separators=(',', ':')) + ';\n'
      'const STAFF_IMG = {}; const staffImg = k => STAFF_IMG[k] || (STAFF_IMG[k] = Object.assign(new Image(), { src: STAFF_FULL[k].src }));\n'
      '/* 달리기용 조각: 윗몸 · 왼다리 · 오른다리를 원하는 키(px)로 고품질 축소해 만듦(늘이기 없음). 발 가운데 · 발바닥 = (0,0) 기준 위치 */\n'
      'const staffParts = (k, hp, cb) => { const F = STAFF_FULL[k], im = staffImg(k), go = () => { const s = hp / F.h, [ys, gx, L0, L1] = F.split, mk = (sx, sy, sw, sh, clear) => { const c = document.createElement(\'canvas\'); c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s)); const q = c.getContext(\'2d\'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = \'high\'; q.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height); if (clear) q.clearRect(Math.round((L0 - sx) * s), Math.round((ys - sy) * s), Math.round((L1 - L0 + 1) * s), c.height); return { c, x: Math.round((sx - F.cx) * s), y: Math.round((sy - F.h) * s) }; };\n'
      '  cb({ u: mk(0, 0, F.w, F.h, 1), l: mk(L0, ys - 8, gx - L0, F.h - ys + 8), r: mk(gx, ys - 8, L1 + 1 - gx, F.h - ys + 8), h: hp }); }; if (im.complete && im.naturalWidth) go(); else im.addEventListener(\'load\', go, { once: true }); };\n')
open(os.path.join(OUT, 'staff_full.js'), 'w', encoding='utf-8').write(js); print('bytes', len(js))
