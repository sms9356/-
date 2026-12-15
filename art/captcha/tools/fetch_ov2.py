# Openverse에서 CC0 / 퍼블릭 도메인(PDM) 사진 후보를 모아 정사각형으로 자르고, 번호 붙은 접촉 시트를 만든다.
# 사용: python fetch_ov.py <카테고리 키...>   (없으면 전부)
import json, os, sys, time, io, urllib.request, urllib.parse, hashlib
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
CAND = os.path.join(HERE, 'cand2')
UA = {'User-Agent': 'image-fetch/1.0'}

CATS = {
  # 유형 A: 사진 속 물체
  'bus': ['city bus', 'bus street'], 'motorcycle': ['motorcycle'], 'bicycle': ['bicycle parked', 'bicycle'],
  'taxi': ['taxi cab', 'taxi'], 'truck': ['truck', 'lorry'], 'airplane': ['airplane', 'airliner'],
  'boat': ['boat harbor', 'ship'], 'traffic_light': ['traffic light', 'traffic signal'],
  'hydrant': ['fire hydrant'], 'crosswalk': ['crosswalk', 'zebra crossing'], 'streetlamp': ['street lamp', 'lamppost'],
  'bench': ['park bench', 'bench'], 'stairs': ['stairs', 'staircase'], 'bridge': ['bridge river', 'bridge'],
  'umbrella': ['umbrella'], 'keyboard': ['computer keyboard', 'keyboard'], 'coffee': ['coffee cup', 'coffee mug'],
  'scooter': ['scooter'], 'mailbox': ['mailbox', 'post box'], 'busstop': ['bus stop'],
  # 유형 C: 동물
  'cat': ['cat', 'kitten'], 'dog': ['dog', 'puppy'], 'rabbit': ['rabbit', 'bunny'], 'squirrel': ['squirrel'],
  'bird': ['sparrow', 'small bird'], 'duck': ['duck', 'mallard'], 'horse': ['horse'], 'cow': ['cow', 'cattle'],
  'sheep': ['sheep', 'lamb'], 'deer': ['deer'],
}

def api(q, page):
  u = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'license': 'cc0,pdm', 'source': 'rawpixel,stocksnap,wordpress', 'page_size': 20, 'page': page, 'mature': 'false'})
  for k in range(3):
    try:
      with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r: return json.load(r)
    except Exception as e:
      time.sleep(3 + k * 5)
  return {'results': []}

def get(u):
  with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r: return r.read()

def big_url(it):
  u = it['url']
  # flickr: 기본(500px) 주소면 1024px(_b) 판을 먼저 시도
  if 'staticflickr.com' in u:
    base, ext = os.path.splitext(u)
    b = base.rsplit('_', 1)
    if len(b[-1]) == 1 and len(b) == 2: base = b[0]   # 이미 _z 등 접미사
    return [base + '_b' + ext, u]
  return [u]

def square(img, size=512):
  img = ImageOps.exif_transpose(img).convert('RGB')
  w, h = img.size; s = min(w, h)
  if s < 480: return None
  img = img.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
  return img.resize((size, size), Image.LANCZOS)

def sheet(cat, items):
  n = len(items); cols = 8; rows = (n + cols - 1) // cols; T = 150
  sh = Image.new('RGB', (cols * T, rows * (T + 16)), (30, 30, 30)); d = ImageDraw.Draw(sh)
  try: f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 13)
  except Exception: f = None
  for i, it in enumerate(items):
    im = Image.open(os.path.join(CAND, cat, it['file'])).resize((T - 4, T - 4))
    x, y = (i % cols) * T, (i // cols) * (T + 16)
    sh.paste(im, (x + 2, y + 2)); d.text((x + 4, y + T - 1), f"{i:02d}", fill=(255, 230, 80), font=f)
  sh.save(os.path.join(CAND, f'sheet_{cat}.jpg'), quality=85)

def run(cat):
  os.makedirs(os.path.join(CAND, cat), exist_ok=True)
  metaf = os.path.join(CAND, cat, 'meta.json')
  if os.path.exists(metaf): items = json.load(open(metaf, encoding='utf-8'))
  else: items = []
  seen = {it['id'] for it in items}
  for q in CATS[cat]:
    for page in (1, 2, 3, 4):
      if len(items) >= 64: break
      res = api(q, page).get('results', []); time.sleep(1.2)
      for it in res:
        if len(items) >= 64: break
        if it['id'] in seen: continue
        seen.add(it['id'])
        if it.get('license') not in ('cc0', 'pdm'): continue
        if it.get('width') and it.get('height') and min(it['width'], it['height']) < 380: continue
        img = None
        for u in big_url(it):
          try: img = square(Image.open(io.BytesIO(get(u)))); break
          except Exception: img = None
        if img is None: continue
        fn = f"{len(items):02d}_{hashlib.md5(it['id'].encode()).hexdigest()[:8]}.jpg"
        img.save(os.path.join(CAND, cat, fn), quality=90)
        items.append({'file': fn, 'id': it['id'], 'title': it.get('title'), 'creator': it.get('creator'), 'license': it['license'],
                      'license_version': it.get('license_version'), 'license_url': it.get('license_url'),
                      'landing': it.get('foreign_landing_url'), 'source': it.get('source'), 'q': q})
  json.dump(items, open(metaf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
  if items: sheet(cat, items)
  print(cat, len(items), flush=True)

if __name__ == '__main__':
  for c in (sys.argv[1:] or list(CATS)): run(c)
