# 야근 모기 도트 에셋 → 무손실 WebP(data URL) → mosq_assets.js · mosq_data.js, 그리고 web/·data/ 사본
import os, io, json, base64
from PIL import Image
from scenes import SCENES, PROP_NAMES
D = os.path.dirname(os.path.abspath(__file__)); PX = os.path.join(D, 'pixel'); WEB = os.path.join(D, 'web'); DATA = os.path.join(D, 'data')
os.makedirs(WEB, exist_ok=True); os.makedirs(DATA, exist_ok=True)
meta = json.load(open(os.path.join(PX, 'meta.json')))
total = 0
def enc(path, name):
    global total
    im = Image.open(path).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True); raw = b.getvalue()
    open(os.path.join(WEB, name + '.webp'), 'wb').write(raw); total += len(raw)
    return 'data:image/webp;base64,' + base64.b64encode(raw).decode()

used = sorted({p for sc in SCENES for s in sc['slots'] for p in s['pool']})
props = {}
for pid in used + (['plant_f1'] if 'plant' in used else []):
    m = meta['props'][pid]; e = {'u': enc(os.path.join(PX, pid + '.png'), 'prop_' + pid)}
    e.update({k: v for k, v in m.items()})
    props[pid] = e
IMG = {'bg': {sc['id']: enc(os.path.join(PX, 'bg_' + sc['id'] + '.png'), 'bg_' + sc['id']) for sc in SCENES},
       'sky': {k: enc(os.path.join(PX, 'sky_' + k + '.png'), 'sky_' + k) for k in sorted({sc['sky'] for sc in SCENES})},
       'cloud': {k: [enc(os.path.join(PX, f'cloud_{k}{i}.png'), f'cloud_{k}{i}') for i in range(3)] for k in sorted({sc['clouds'] for sc in SCENES})},
       'props': props, 'mosq': enc(os.path.join(PX, 'mosquito_sheet.png'), 'mosquito_sheet'), 'dist': enc(os.path.join(PX, 'distractor_sheet.png'), 'distractor_sheet'),
       'sw': enc(os.path.join(PX, 'swatter_sheet.png'), 'swatter_sheet')}
sw = json.load(open(os.path.join(PX, 'swatters.json'), encoding='utf-8')); ins = json.load(open(os.path.join(PX, 'insects.json'), encoding='utf-8'))
js = '/* 야근 모기(mosq) v4.5 그래픽: Blender 사전 렌더 → 도트 후처리(배경 5종 · 소품) + 손으로 찍은 도트(모기 10종 · 방해 곤충 5종 · 파리채 5종) */\n'
js += 'const MOSQ_IMG = ' + json.dumps(IMG, separators=(',', ':')) + ';\n'
js += 'const MOSQ_SW_META = ' + json.dumps({'cell': sw['cell'], 'pivot': sw['pivot']}) + ';\n'
open(os.path.join(D, 'mosq_assets.js'), 'w', encoding='utf-8').write(js)

CONFIG = '''const MOSQ_CONFIG = {
  TIME_LIMIT: 60,                     // 기본 제한 시간(초). 난이도·캐주얼 보정은 공통 타이머 규칙 그대로
  GAME_SPEED: 1.0, ANIMATION_SPEED: 1.0,   // 공통 ctx.speed 가속을 되돌린 실제 시간으로 움직임
  TARGET_COUNT: 3,
  MAX_MISSES: 6, RELAXED_MAX_MISSES: 9,    // 6번(완화 9번)까지 허용, 그다음 헛손질에서 실패
  MOSQUITO_VARIANTS: 10, BACKGROUND_VARIANTS: 5, SWATTER_VARIANTS: 5,
  RANDOM_BACKGROUND: true, RANDOM_MOSQUITO: true, RANDOM_SPAWN_POSITION: true, RANDOM_FLIGHT_PATTERN: true, RANDOM_LANDING_POSITION: true, RANDOM_SWATTER: true,
  ENABLE_DISTRACTORS: true, DISTRACTOR_COUNT_MIN: 2, DISTRACTOR_COUNT_MAX: 4,   // 완화 모드는 최대 2마리
  FLIGHT_SPEED_MIN: 48, FLIGHT_SPEED_MAX: 66,   // 논리 좌표(213×137) 단위/초
  FLIGHT_HIT_RADIUS: 7, REST_HIT_RADIUS: 9,
  REST_DURATION_MIN: 0.5, REST_DURATION_MAX: 0.9, REST_PROBABILITY: 0.45,
  WING_ANIMATION_FPS: 24,
  SWAT_WINDUP_MS: 40, SWAT_IMPACT_MS: 60, SWAT_RECOVERY_MS: 100,
  ENABLE_FLIGHT_TRAILS: true, ENABLE_DYNAMIC_SHADOWS: true, ENABLE_LANDING_ANIMATION: true,
  ENABLE_IMPACT_EFFECTS: true, ENABLE_SCREEN_SHAKE: false,
  ENABLE_BUZZING_SOUND: true, ENABLE_SWAT_SOUND: true,
  ENABLE_MOUSE: true, ENABLE_TOUCH: true
};
'''
data = '/* ---- 야근 모기(mosq) v4.5 리마스터: 설정 · 모기 10종 · 방해 곤충 5종 · 파리채 5종 · 사무실 5종 ---- */\n' + CONFIG
data += 'const MOSQ_TYPES = ' + json.dumps(ins['mosq'], ensure_ascii=False) + ';\n'
# 방해 곤충: [id, 이름, 최소 속도, 최대 속도, 방향 바꾸기(A 지그재그 / B 곡선), 날갯짓 fps]
DIST = [['D01', '일반 집파리', 50, 72, 'B', 26], ['D02', '작은 날파리', 52, 76, 'A', 30], ['D03', '초파리', 36, 54, 'A', 26], ['D04', '나방', 26, 40, 'B', 9], ['D05', '깔따구', 40, 58, 'B', 24]]
data += 'const MOSQ_DISTRACTORS = ' + json.dumps(DIST, ensure_ascii=False) + ';\n'
data += 'const MOSQ_SWATTERS = ' + json.dumps(sw['items'], ensure_ascii=False) + ';\n'
data += 'const MOSQ_PROP = ' + json.dumps({k: ({'name': PROP_NAMES[k], 'frames': 2} if k == 'plant' else {'name': PROP_NAMES[k]}) for k in used}, ensure_ascii=False) + ';\n'
scn = [dict(sc, deskBackY=meta['bgs'].get(sc['id'], {}).get('deskBackY', 86)) for sc in SCENES]
data += 'const MOSQ_SCENES = ' + json.dumps(scn, ensure_ascii=False) + ';\n'
data += '''/* 배경 셔플 백: 다섯 배경이 한 바퀴에 한 번씩, 직전 배경은 바로 다음에 안 나옴 */
let MOSQ_BAG = [], MOSQ_LAST = null;
function mosqPickScene() {
  if (!MOSQ_CONFIG.RANDOM_BACKGROUND) return MOSQ_SCENES[0];
  if (!MOSQ_BAG.length) { MOSQ_BAG = shuffle(MOSQ_SCENES.map((_, i) => i)); if (MOSQ_BAG[0] === MOSQ_LAST && MOSQ_BAG.length > 1) MOSQ_BAG.push(MOSQ_BAG.shift()); }
  const i = MOSQ_BAG.shift(); MOSQ_LAST = i; return MOSQ_SCENES[i];
}
/* 소품 배치: 칸마다 후보 중 하나(같은 판에 같은 소품 두 번은 피함) */
function mosqPlaceProps(sc) {
  const out = [], used = new Set();
  for (const s of sc.slots) { if (Math.random() > (s.p == null ? 1 : s.p)) continue; const c = shuffle(s.pool.slice()).find(id => !used.has(id)) || s.pool[0]; used.add(c); out.push({ id: c, x: s.x, y: s.y }); }
  return out;
}
'''
open(os.path.join(D, 'mosq_data.js'), 'w', encoding='utf-8').write(data)
json.dump(scn, open(os.path.join(DATA, 'mosq-scenes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'mosquitoes': ins['mosq'], 'distractors': DIST, 'frames': ins['frames'], 'cell': ins['cell'], 'pivot': ins['pivot']}, open(os.path.join(DATA, 'mosq-insects.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(sw, open(os.path.join(DATA, 'mosq-swatters.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({k: PROP_NAMES[k] for k in used}, open(os.path.join(DATA, 'mosq-props.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ASSETS', len(props), 'props', round(total / 1024), 'KB raw', round(len(js) / 1024), 'KB js')
