# 퇴근길 전화(ring) — Blender 렌더 → 게임용 webp(데이터 URI) + 위치 정보 → ring_assets.js
#   web/ 에 게임에 들어가는 그림 그대로, ring_assets.js 에 RING_ART(그림) · RING_GEO(화면 · 책상 좌표)
import io, os, json, base64
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, 'render'); WEB = os.path.join(HERE, 'web'); os.makedirs(WEB, exist_ok=True)
ICONS = ['mom', 'dad', 'friend', 'box', 'food', 'car', 'washer', 'bag', 'gym', 'company', 'night', 'loan', 'insure', 'megaphone', 'poll']
art = {}; sizes = {}
def put(key, im, q, alpha=True):
    p = os.path.join(WEB, key + '.webp'); im.save(p, 'WEBP', quality=q, method=6, exact=False) if alpha else im.convert('RGB').save(p, 'WEBP', quality=q, method=6)
    b = open(p, 'rb').read(); art[key] = 'data:image/webp;base64,' + base64.b64encode(b).decode(); sizes[key] = len(b)
put('bg', Image.open(os.path.join(R, 'rg_bg.png')), 80, False)
fg = Image.open(os.path.join(R, 'rg_fg.png')).convert('RGBA')
# 앞층은 책상 줄(348px × 2) 위로 소품이 솟은 부분만 쓰이므로 위쪽 빈 줄을 잘라 용량을 줄인다
bb = fg.getbbox(); top = bb[1] if bb else 0; put('fg', fg.crop((0, top, fg.width, fg.height)), 82)
phone = Image.open(os.path.join(R, 'rg_phone.png')).convert('RGBA'); put('phone', phone, 90)
for n in ICONS: put('ic_' + n, Image.open(os.path.join(R, 'rg_ic_%s.png' % n)).convert('RGBA').resize((192, 192), Image.LANCZOS), 86)
# 직원 9명(사용자 제공 시트에서 오린 것, staff_cut.py): 책상 뒤라 아래 28%는 늘 가려지므로 잘라 둔다
staff = {}
for no in range(2, 11):
    t = Image.open(os.path.join(HERE, 'staff', 'staff_%02d.png' % no)).convert('RGBA'); hc = round(t.height * .72)
    put('st_%02d' % no, t.crop((0, 0, t.width, hc)), 88); staff[no] = [t.width, t.height]
desk = json.load(open(os.path.join(R, 'rg_desk.json'))); ph = json.load(open(os.path.join(R, 'rg_phone.json')))
geo = {'fgTop': round(top / 2, 1), 'deskBack': desk['deskBack'][0][1], 'deskFront': desk['deskFront'], 'lamp': desk['lamp'], 'mug': desk['mug'],
       'phoneSize': ph['size'], 'screen': ph['screen'], 'frame': ph['frame'], 'radius': ph['radius'], 'camera': ph['camera'], 'staff': staff}
js = '/* 퇴근길 전화(ring) v5.7 그림 — art/ring 의 Blender 원본을 렌더해 webp 로 줄인 것 (ring_build.py 가 만듦) */\n'
js += 'const RING_ART = ' + json.dumps(art, separators=(',', ':')) + ';\n'
js += 'const RING_GEO = ' + json.dumps(geo, separators=(',', ':')) + ';\n'
io.open(os.path.join(HERE, 'ring_assets.js'), 'w', encoding='utf-8').write(js)
print('ring_assets.js', len(js), {k: v // 1024 for k, v in sizes.items() if not k.startswith('ic_')}, 'icons', sum(v for k, v in sizes.items() if k.startswith('ic_')) // 1024, 'staff', sum(v for k, v in sizes.items() if k.startswith('st_')) // 1024, 'KB', geo)
