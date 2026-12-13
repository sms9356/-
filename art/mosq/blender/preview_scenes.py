# 배치 미리보기: 배경 + 하늘 + 소품(뒤→앞)을 한 장으로. 소품마다 첫 후보와 무작위 후보 두 가지.
import json, random, sys
from PIL import Image, ImageEnhance
from scenes import SCENES
m = json.load(open('pixel/meta.json'))['props']
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 0; R = random.Random(seed)
for sc in SCENES:
    c = Image.new('RGBA', (426, 274), (0, 0, 0, 255))
    try: c.alpha_composite(Image.open(f"pixel/sky_{sc['sky']}.png").convert('RGBA'))
    except Exception: pass
    try: c.alpha_composite(Image.open(f"pixel/bg_{sc['id']}.png"))
    except Exception: pass
    pl = []
    for s in sc['slots']:
        if R.random() > s.get('p', 1): continue
        pid = s['pool'][0] if seed == 0 else R.choice(s['pool']); pl.append((s['y'], s['x'], pid))
    for y, x, pid in sorted(pl):
        P = m[pid]; im = Image.open(f'pixel/{pid}.png')
        if sc['night']: im = ImageEnhance.Brightness(im).enhance(.62)
        c.alpha_composite(im, (round(x - P['ax']), round(y - P['ay'])))
    c.resize((852, 548), Image.NEAREST).save(f"prev_scene_{sc['id']}_{seed}.png")
print('ok')
