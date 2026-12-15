# 보안 인증(captcha) 자료 만들기: 고른 사진 · 렌더 → captcha/ WebP + 문제 세트 + 출처
# python cap_build.py [A C D B E ...]  (생략하면 전부)
# 결과: <repo>/captcha/{a,b,c,d,e}/*.webp · captcha/CREDITS.md · v49/cap_data.json · v49/captcha_data.js
import os, sys, json, random, math, re
from PIL import Image, ImageFilter, ImageStat, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = r'C:\Users\sms93\bujang-toegun'
OUT = os.path.join(REPO, 'captcha')
DATAF = os.path.join(HERE, 'cap_data.json')
DATA = json.load(open(DATAF, encoding='utf-8')) if os.path.exists(DATAF) else {'base': 'captcha/'}
CRED = DATA.setdefault('_credits', {})
want = set(sys.argv[1:]) or {'A', 'C', 'D', 'B', 'E'}
exec(open(os.path.join(HERE, 'picks.py'), encoding='utf-8').read())

def meta_of(folder, cat):
  return json.load(open(os.path.join(HERE, folder, cat, 'meta.json'), encoding='utf-8'))

def save_webp(im, path, size, q):
  os.makedirs(os.path.dirname(path), exist_ok=True)
  im = im.convert('RGB')
  if im.size != (size, size):
    w, h = im.size; s = min(w, h); im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((size, size), Image.LANCZOS)
  im.save(path, 'WEBP', quality=q, method=6)

# ---------------- A · C: 사진 9장 고르기 ----------------
CATS_A = {  # 이름, 묶음
 'bus': ('버스', 'veh'), 'taxi': ('택시', 'veh'), 'truck': ('트럭', 'veh'), 'motorcycle': ('오토바이', 'veh'), 'scooter': ('스쿠터', 'veh'), 'bicycle': ('자전거', 'veh'),
 'airplane': ('비행기', 'skysea'), 'boat': ('배', 'skysea'),
 'traffic_light': ('신호등', 'street'), 'crosswalk': ('횡단보도', 'street'), 'streetlamp': ('가로등', 'street'), 'hydrant': ('소화전', 'street'), 'mailbox': ('우체통', 'street'), 'bench': ('벤치', 'street'),
 'stairs': ('계단', 'struct'), 'bridge': ('다리', 'struct'),
 'umbrella': ('우산', 'obj'), 'keyboard': ('키보드', 'obj'), 'coffee': ('커피잔', 'obj'),
}
# 이 정답의 사진에 함께 찍혀 있을 수 있는 것(서로 섞지 않음 · 양쪽 방향으로 적용)
MAY_A = {
 'bus': ['crosswalk', 'traffic_light', 'streetlamp', 'taxi', 'truck'], 'taxi': ['crosswalk', 'traffic_light', 'bus', 'truck', 'streetlamp'],
 'truck': ['crosswalk', 'traffic_light', 'bus', 'taxi'], 'motorcycle': ['scooter', 'crosswalk', 'traffic_light', 'taxi', 'bus', 'bicycle'],
 'scooter': ['motorcycle', 'bicycle', 'crosswalk'], 'bicycle': ['motorcycle', 'scooter', 'crosswalk', 'bench', 'streetlamp', 'bridge'],
 'boat': ['bridge'], 'bridge': ['boat', 'streetlamp', 'stairs'],
 'traffic_light': ['crosswalk', 'bus', 'taxi', 'truck', 'streetlamp', 'motorcycle', 'bicycle'],
 'crosswalk': ['traffic_light', 'bus', 'taxi', 'truck', 'motorcycle', 'bicycle', 'streetlamp', 'scooter'],
 'streetlamp': ['bench', 'bridge', 'crosswalk', 'traffic_light', 'bicycle', 'stairs', 'bus', 'taxi', 'umbrella'],
 'hydrant': ['crosswalk', 'bus', 'taxi', 'truck', 'streetlamp', 'traffic_light', 'bench', 'mailbox', 'bicycle'],
 'bench': ['streetlamp', 'bicycle', 'stairs', 'bridge', 'umbrella', 'mailbox', 'coffee'], 'stairs': ['bench', 'streetlamp', 'bridge', 'bicycle'],
 'umbrella': ['bench', 'streetlamp', 'crosswalk', 'bicycle', 'coffee'], 'keyboard': ['coffee'], 'coffee': ['keyboard', 'umbrella', 'bench'],
 'mailbox': ['streetlamp', 'bench', 'hydrant', 'crosswalk', 'bicycle'], 'airplane': [],
}
CATS_C = {
 'cat': ('고양이', 'small'), 'dog': ('강아지', 'small'), 'rabbit': ('토끼', 'small'), 'squirrel': ('다람쥐', 'small'),
 'bird': ('새', 'bird'), 'duck': ('오리', 'bird'),
 'horse': ('말', 'farm'), 'cow': ('소', 'farm'), 'sheep': ('양', 'farm'), 'deer': ('사슴', 'farm'),
}
MAY_C = {'bird': ['duck'], 'duck': ['bird'], 'cat': ['dog'], 'dog': ['cat'], 'horse': ['cow'], 'cow': ['horse', 'sheep'], 'sheep': ['cow']}

def forbid(MAY, t):
  return set(MAY.get(t, [])) | {k for k, v in MAY.items() if t in v}

def build_pick(TYPE, CATS, MAY, sub, nsets, rng):
  img, credits = {}, []
  for cat in CATS:
    lst = []
    for folder, nums in PICKS[cat]:
      meta = meta_of(folder, cat)
      for n in nums:
        m = meta[n]; src = os.path.join(HERE, folder, cat, m['file'])
        rel = f'{sub}/{cat}_{len(lst) + 1:02d}.webp'; save_webp(Image.open(src), os.path.join(OUT, rel), 320, 74); lst.append(rel)
        CRED[rel] = {k: m.get(k) for k in ('title', 'creator', 'license', 'license_version', 'license_url', 'landing', 'source')}
    img[cat] = lst
  use = {(c, k): 0 for c in img for k in range(len(img[c]))}
  def take(cat, n, used):
    ks = [k for k in range(len(img[cat])) if (cat, k) not in used]; rng.shuffle(ks); ks.sort(key=lambda k: use[(cat, k)])
    return [(cat, k) for k in ks[:n]]
  sets = []; tcount = {c: 0 for c in CATS}
  for i in range(nsets):
    d = i % 3
    t = min(CATS, key=lambda c: (tcount[c], rng.random())); tcount[t] += 1
    nt = rng.choice([[2, 3], [3, 4], [3, 4, 5]][d])
    bad = forbid(MAY, t) | {t}
    same = [c for c in CATS if c not in bad and CATS[c][1] == CATS[t][1]]
    other = [c for c in CATS if c not in bad and CATS[c][1] != CATS[t][1]]
    allc = same + other
    used = set(); pics = take(t, nt, used); used |= set(pics)
    nd = 9 - nt
    if d == 0: pool = other or allc
    elif d == 1: pool = allc
    else: pool = None
    dist = []
    for j in range(nd):
      if d == 2: p = same if (same and j < max(2, nd // 2 + 1)) else allc
      else: p = pool
      # 같은 분류를 너무 많이 쓰지 않게(최대 2장)
      cands = [c for c in p if sum(1 for x in dist if x[0] == c) < 2] or p
      c = rng.choice(cands); x = take(c, 1, used)
      if not x: continue
      dist += x; used |= set(x)
    pics += dist
    for p in pics: use[p] += 1
    assert len(pics) == 9 and len(set(pics)) == 9, (t, pics)
    assert all(p[0] == t or p[0] not in bad for p in pics)
    sets.append({'d': d, 't': t, 'imgs': [[c, k] for c, k in pics]})
  DATA[TYPE] = {'cats': {c: {'n': v[0], 'g': v[1]} for c, v in CATS.items()}, 'img': img, 'sets': sets}
  print(TYPE, 'images', sum(len(v) for v in img.values()), 'sets', len(sets), 'max reuse', max(use.values()), 'unused', sum(1 for v in use.values() if not v))

rng = random.Random(20261215)
if 'A' in want: build_pick('A', CATS_A, MAY_A, 'a', 66, rng)
if 'C' in want: build_pick('C', CATS_C, MAY_C, 'c', 60, rng)

# ---------------- D: 퍼즐(빠진 조각) ----------------
def patch(im, fx, fy, s):
  W = im.size[0]; x, y, w = int(fx * W), int(fy * W), int(s * W)
  return im.crop((x, y, x + w, y + w))

if 'D' in want:
  exec(open(os.path.join(HERE, 'dpicks.py'), encoding='utf-8').read())
  sets = []; S = 0.2
  for vi, (fn, name) in enumerate(DP):
    src = Image.open(os.path.join(HERE, 'views_d', fn + '.png')).convert('RGB')
    rel = f'd/d{vi + 1:02d}.webp'; save_webp(src, os.path.join(OUT, rel), 600, 80)
    CRED[rel] = {'polyhaven': fn.split('__')[0], 'kind': 'hdri'}
    small = src.resize((200, 200), Image.LANCZOS); edges = small.filter(ImageFilter.FIND_EDGES).convert('L')
    def energy(fx, fy):
      return ImageStat.Stat(patch(edges, fx, fy, S)).mean[0]
    def diff(a, b):
      return ImageStat.Stat(ImageChops.difference(patch(small, *a, S), patch(small, *b, S)).convert('L')).mean[0]
    # 조각 자리 후보: 가장자리 여유(볼록 부분 포함) 안쪽 격자
    grid = [(round(.07 + i * .04, 3), round(.08 + j * .04, 3)) for i in range(17) for j in range(17) if .07 + i * .04 <= .73 and .08 + j * .04 <= .72]
    ranked = sorted(grid, key=lambda p: -energy(*p))
    good = ranked[:len(ranked) // 3]
    r2 = random.Random(vi * 7 + 1)
    for d in ([0, 2] if vi % 2 == 0 else [1, 2]) if vi % 3 else [0, 1]:
      for _ in range(200):
        piece = r2.choice(good)
        lo, hi = [(.34, .9), (.22, .5), (.13, .3)][d]
        cand = [p for p in grid if lo <= math.hypot(p[0] - piece[0], p[1] - piece[1]) <= hi and diff(p, piece) > [26, 20, 15][d]]
        r2.shuffle(cand); wrong = []
        for p in cand:
          if all(math.hypot(p[0] - q[0], p[1] - q[1]) >= .14 and diff(p, q) > 12 for q in wrong): wrong.append(p)
          if len(wrong) == 4: break
        if len(wrong) == 4: break
      else:
        print('D skip', fn, d); continue
      sets.append({'d': d, 'f': rel, 'name': name, 's': S, 'piece': list(piece), 'wrong': [list(p) for p in wrong]})
  DATA['D'] = {'sets': sets}
  print('D images', len(DP), 'sets', len(sets), 'by d', [sum(1 for s in sets if s['d'] == d) for d in range(3)])

# ---------------- B: 한 장 4×4 (b_pick.json: 렌더 · 검증 끝난 장면) ----------------
if 'B' in want and os.path.exists(os.path.join(HERE, 'b_pick.json')):
  BP = json.load(open(os.path.join(HERE, 'b_pick.json'), encoding='utf-8')); sets = []
  for i, s in enumerate(BP):
    rel = f'b/b{i + 1:02d}.webp'; save_webp(Image.open(os.path.join(HERE, 'b_final', s['id'] + '.jpg')), os.path.join(OUT, rel), 640, 80)
    CRED[rel] = {'polyhaven': s['hdri'], 'kind': 'hdri', 'models': sorted({o['model'].split('/')[0] for o in s['objects']})}
    sets.append({'d': s['d'], 'f': rel, 't': s['tk'], 'tn': s['tn'], 'cells': s['cells']})
  DATA['B'] = {'sets': sets}
  print('B sets', len(sets), 'by d', [sum(1 for s in sets if s['d'] == d) for d in range(3)])

# ---------------- E: 회전(e_pick.json: [파일, 이름, 난이도, 출처]) ----------------
if 'E' in want and os.path.exists(os.path.join(HERE, 'e_pick.json')):
  EP = json.load(open(os.path.join(HERE, 'e_pick.json'), encoding='utf-8')); sets = []
  for i, (fn, name, d, src) in enumerate(EP):
    rel = f'e/e{i + 1:02d}.webp'; save_webp(Image.open(os.path.join(HERE, fn)), os.path.join(OUT, rel), 400, 80)
    CRED[rel] = src
    sets.append({'d': d, 'f': rel, 'n': name})
  # 사진 회전: 이미 A · C에 있는 사진을 그대로 씀(파일 추가 없음)
  for rel, name, d in json.load(open(os.path.join(HERE, 'e_photo.json'), encoding='utf-8')):
    assert os.path.exists(os.path.join(OUT, rel)), rel
    sets.append({'d': d, 'f': rel, 'n': name + ' 사진'})
  DATA['E'] = {'sets': sets}
  print('E sets', len(sets), 'by d', [sum(1 for s in sets if s['d'] == d) for d in range(3)])

json.dump(DATA, open(DATAF, 'w', encoding='utf-8'), ensure_ascii=False)
pub = {k: v for k, v in DATA.items() if not k.startswith('_')}
open(os.path.join(HERE, 'captcha_data.js'), 'w', encoding='utf-8').write('/* 보안 인증 문제 자료(cap_build.py가 만듦) */\nconst CAP_DATA = ' + json.dumps(pub, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('data js', os.path.getsize(os.path.join(HERE, 'captcha_data.js')))
