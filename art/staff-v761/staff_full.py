# 모든 직원 캐릭터 공통 그림(사용자 지시: "모든캐릭터는 이대로이용할거야")
# 사용자 제공 직원 전신 그림(art/characters/staff/02~10_*.png)을 원본 해상도 그대로 무손실 WebP로 → staff_full.js (STAFF_FULL)
# 01 지피티는 게임 속 지부장(BOSS_FACE)이라 넣지 않음
import base64, glob, io, json, os
from PIL import Image
import numpy as np

SRC = 'C:/Users/sms93/bujang-toegun/art/characters/staff/'
OUT = os.path.dirname(os.path.abspath(__file__))
res = {}
for f in sorted(glob.glob(SRC + '[0-1][0-9]_*.png')):
    k = os.path.basename(f)[:2]
    if k == '01': continue
    im = Image.open(f).convert('RGBA'); im = im.crop(im.getbbox()); W, H = im.size
    A = np.asarray(im)[..., 3] > 40
    foot = A[H - 40:]; fc = np.where(foot.any(0))[0]; cx = int((fc[0] + fc[-1]) / 2)
    head = A[:int(H * .36)]; hc = np.where(head.any(0))[0]; hx = int((hc[0] + hc[-1]) / 2)
    side = int(round(H * .56)); bx = max(0, min(W - side, hx - side // 2)) if side <= W else hx - side // 2
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=4)
    res[k] = {'w': W, 'h': H, 'cx': cx, 'bust': [bx, -int(H * .02), side], 'src': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()}
    print(k, W, H, cx, res[k]['bust'], len(b.getvalue()))
js = ('/* 직원 공통 그림(사용자 제공 전신 그림 그대로, 원본 해상도 · 무손실). cx = 발 가운데, bust = 얼굴 · 가슴 정사각 자르기 [x, y, 한 변] */\n'
      'const STAFF_FULL = ' + json.dumps(res, separators=(',', ':')) + ';\n'
      'const STAFF_IMG = {}; const staffImg = k => STAFF_IMG[k] || (STAFF_IMG[k] = Object.assign(new Image(), { src: STAFF_FULL[k].src }));\n')
open(os.path.join(OUT, 'staff_full.js'), 'w', encoding='utf-8').write(js); print('bytes', len(js))
