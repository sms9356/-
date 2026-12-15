# 유형 B(4×4 칸 고르기) 장면 후보를 무작위로 배치: python gen_b.py <출력 json> [장면당 후보 수] [씨앗]
# 배경 사진의 바닥 영역(1024 기준 픽셀)에서 발 위치를 골라 지면으로 역투영 → 거리 d, 좌우 x
import json, math, random, sys
OUT = sys.argv[1]; PER = int(sys.argv[2]) if len(sys.argv) > 2 else 5; random.seed(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
PITCH, FOV, CAMZ = -10, 70, 1.6
T = math.tan(math.radians(FOV / 2)); P = math.radians(PITCH)
def ground(u, v):
  xc = (u - 512) / 512 * T; yc = (512 - v) / 512 * T
  dz = yc * math.cos(P) + math.sin(P)
  if dz >= -1e-3: return None
  t = -CAMZ / dz; return t * (-yc * math.sin(P) + math.cos(P)), t * xc
# (hdri, yaw, 바닥 영역 vmin vmax umin umax, 금지 정답, 밝기)
VIEWS = [
 ('palermo_square', 0, (450, 800, 40, 990), ['화분']), ('palermo_square', 120, (480, 800, 40, 990), ['화분']),
 ('palermo_square', 180, (490, 800, 40, 990), ['화분', '가로등']), ('palermo_square', 240, (520, 800, 40, 990), ['화분']),
 ('palermo_square', 60, (490, 800, 40, 990), ['화분']), ('palermo_square', 300, (520, 800, 40, 990), ['화분']),
 ('cobblestone_parish_road', 180, (660, 860, 40, 990), ['가로등']), ('cobblestone_parish_road', 60, (650, 860, 40, 990), []),
 ('cobblestone_parish_road', 240, (610, 860, 40, 990), []),
 ('braustuble_alley', 240, (520, 850, 220, 860), ['화분', '가로등']), ('braustuble_alley', 60, (540, 860, 120, 680), ['화분', '가로등']),
 ('urban_street_03', 180, (600, 668, 30, 990), []), ('urban_street_04', 0, (545, 640, 620, 1000), ['가로등']),
]
# 이름 → [(모델, 최소 거리, 최대 거리, 반지름)]
TYPES = {
 '소화전': [('fire_hydrant/!aged', 2.6, 5.2, .3)], '가로등': [('street_lamp_01', 4.5, 9.5, .4)],
 '벤치': [('painted_wooden_bench', 3.0, 7.0, .7)], '쓰레기통': [('metal_trash_can/!rust/!lid', 2.8, 6.0, .45)],
 '화분': [('potted_plant_01', 2.8, 6.0, .4), ('potted_plant_02', 2.8, 5.5, .4), ('planter_box_01', 2.6, 4.8, .5)],
 '의자': [('plastic_monobloc_chair_01', 2.8, 5.8, .4)], '소화기': [('korean_fire_extinguisher_01', 2.4, 4.2, .25)],
 '여행 가방': [('vintage_suitcase/01', 2.4, 4.4, .5)], '주의 표지판': [('WetFloorSign_01', 2.4, 4.4, .25)],
 '야외 테이블': [('wooden_picnic_table', 4.0, 8.0, 1.4)],
}
EXTRA = [('concrete_road_barrier', 3.0, 8.0, .8), ('utility_box_01', 3.0, 7.0, .35), ('garden_gnome', 2.4, 4.0, .2), ('CoffeeCart_01', 4.5, 9.0, 1.1)]
MAXN = {'가로등': 2, '벤치': 2, '야외 테이블': 1}
def place(view, spec, placed):
  vmin, vmax, umin, umax = view[2]
  m, dmin, dmax, rad = spec
  for _ in range(400):
    g = ground(random.uniform(umin, umax), random.uniform(vmin, vmax))
    if not g or not (dmin <= g[0] <= dmax): continue
    if all(math.hypot(g[0] - p['d'], g[1] - p['x']) >= rad + p['_r'] + .5 for p in placed):
      return {'model': m, 'd': round(g[0], 2), 'x': round(g[1], 2), 'rot': random.choice([random.uniform(150, 210), random.uniform(120, 240)]), '_r': rad}
  return None
names = list(TYPES); out = []; k = 0
for vi, view in enumerate(VIEWS):
  ok = [n for n in names if n not in view[3]]; random.shuffle(ok)
  for j in range(PER):
    tn = ok[j % len(ok)]; placed = []
    for _ in range(random.randint(1, MAXN.get(tn, 3))):
      o = place(view, random.choice(TYPES[tn]), placed)
      if o: o['target'] = True; placed.append(o)
    pool = [s for n in names if n != tn for s in TYPES[n]] + EXTRA
    for _ in range(random.randint(2, 4)):
      o = place(view, random.choice(pool), placed)
      if o: placed.append(o)
    for p in placed: p.pop('_r'); p['rot'] = round(p['rot'])
    out.append({'id': f'b{k:03d}', 'hdri': view[0], 'yaw': view[1], 'pitch': PITCH, 'fov': FOV, 'camz': CAMZ, 'tn': tn, 'objects': placed}); k += 1
json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(len(out))
