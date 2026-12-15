# 렌더 끝난 B 장면 → 합성 JPG(b_final) + 칸 정답 재계산 + 난이도 → b_pick.json
import json, os, sys
import numpy as np
from PIL import Image
from comp import comp
SEL = json.load(open('b_sel.json', encoding='utf-8')); EX = set(sys.argv[1:])
TK = {'소화전': 'hydrant', '가로등': 'lamp', '벤치': 'bench', '쓰레기통': 'trash', '화분': 'plant', '의자': 'chair', '소화기': 'ext', '여행 가방': 'bag', '주의 표지판': 'sign', '야외 테이블': 'table'}
os.makedirs('b_final', exist_ok=True); out = []
for s in SEL:
  sid = s['id']
  if sid in EX or not all(os.path.exists(f'b_full/{sid}_{k}.png') for k in ('bg', 'obj', 'mask')): continue
  m = np.asarray(Image.open(f'b_full/{sid}_mask.png').convert('RGBA')).astype(int)
  red = (m[..., 0] > 128) & (m[..., 1] < 100) & (m[..., 3] > 128); H = m.shape[0]; c = H // 4; tot = red.sum(); cells = []
  for k in range(16):
    r, q = divmod(k, 4); n = red[r * c:(r + 1) * c, q * c:(q + 1) * c].sum()
    cells.append(1 if (n / (c * c) >= .06 or n / max(tot, 1) >= .15) else 2 if n > 0 else 0)
  if not 1 <= cells.count(1) <= 8: print('skip', sid, cells); continue
  comp('b_full', sid).save(f'b_final/{sid}.jpg', quality=93)
  nd = sum(1 for o in s['objects'] if not o.get('target'))
  score = cells.count(1) + cells.count(2) + nd
  out.append(dict(s, cells=cells, tk=TK[s['tn']], score=score))
r = sorted(out, key=lambda x: x['score'])
for i, x in enumerate(r): x['d'] = min(2, i * 3 // max(1, len(r)))
json.dump(out, open('b_pick.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out), 'by d', [sum(1 for x in out if x['d'] == d) for d in range(3)])
