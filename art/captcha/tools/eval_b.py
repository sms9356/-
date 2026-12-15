# 유형 B 마스크로 16칸 정답 계산: 1 정답(물체가 칸의 6% 이상 또는 물체의 15% 이상), 2 자유(조금 걸침), 0 오답
import json, sys, os
from PIL import Image
import numpy as np
SC = json.load(open(sys.argv[1], encoding='utf-8')); MD = sys.argv[2]
res = []
for s in SC:
  m = np.asarray(Image.open(os.path.join(MD, s['id'] + '_mask.png')).convert('RGBA')).astype(int)
  red = (m[..., 0] > 128) & (m[..., 1] < 100) & (m[..., 3] > 128); grn = (m[..., 1] > 128) & (m[..., 0] < 100) & (m[..., 3] > 128)
  H = m.shape[0]; c = H // 4; tot = red.sum()
  cells, fr = [], []
  for k in range(16):
    r, q = divmod(k, 4); n = red[r * c:(r + 1) * c, q * c:(q + 1) * c].sum(); f = n / (c * c); sh = n / max(tot, 1)
    cells.append(1 if (f >= .06 or sh >= .15) else 2 if n > 0 else 0); fr.append(round(f, 3))
  s2 = dict(s); s2.update(cells=cells, tot=int(tot), grn=int(grn.sum()), na=cells.count(1), nn=cells.count(2), fr=fr); res.append(s2)
json.dump(res, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False)
for s in res: print(s['id'], s['hdri'][:10], s['yaw'], s['tn'], 'tot', s['tot'], 'ans', s['na'], 'free', s['nn'], 'grn', s['grn'], ''.join(map(str, s['cells'])))
