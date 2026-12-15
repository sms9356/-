# Poly Haven(CC0) 내려받기: HDRI 톤매핑 JPG(배경) · 2k HDR(조명) · 모델 glTF 1k
import json, os, sys, urllib.request, time
HERE = os.path.dirname(os.path.abspath(__file__)); PH = os.path.join(HERE, 'ph')
UA = {'User-Agent': 'asset-fetch/1.0'}
B_HDRI = ['urban_street_01', 'urban_street_03', 'urban_street_04', 'palermo_square', 'german_town_street', 'cobblestone_parish_road', 'braustuble_alley',
          'konigsallee', 'park_parking', 'borghese_gardens', 'potsdamer_platz', 'modern_evening_street']
D_HDRI = ['cobblestone_street_night', 'modern_buildings_night', 'shanghai_bund', 'zwinger_night', 'alps_field', 'kiara_5_noon', 'champagne_castle_1',
          'snowy_forest_path_01', 'snowy_park_01', 'snowy_forest', 'spiaggia_di_mondello', 'secluded_beach', 'umhlanga_sunrise', 'fish_hoek_beach',
          'stone_alley_03', 'piazza_san_marco', 'quattro_canti', 'venice_sunrise', 'ninomaru_teien', 'chinese_garden', 'zhengyang_gate',
          'unfinished_office', 'comfy_cafe', 'medieval_cafe', 'warm_restaurant', 'reading_room', 'old_hall', 'entrance_hall', 'hamburg_hbf',
          'metro_noord', 'greenwich_park', 'cloudy_vondelpark']
E_HDRI = ['studio_small_08', 'photo_studio_loft_hall']
MODELS = ['fire_hydrant', 'street_lamp_01', 'street_lamp_02', 'painted_wooden_bench', 'modular_street_seating', 'metal_trash_can', 'korean_public_payphone_01',
          'plastic_monobloc_chair_01', 'potted_plant_01', 'potted_plant_02', 'planter_box_01', 'concrete_road_barrier', 'WetFloorSign_01',
          'korean_fire_extinguisher_01', 'wooden_picnic_table', 'utility_box_01',
          'alarm_clock_01', 'mantel_clock_01', 'wall_clock', 'vintage_grandfather_clock_01', 'classic_laptop', 'Television_01', 'television_02',
          'WoodenChair_01', 'GreenChair_01', 'SchoolChair_01', 'ArmChair_01', 'dining_chair_02', 'modern_arm_chair_01', 'Rockingchair_01',
          'BarberShopChair_01', 'vintage_telephone_wall_clock', 'Camera_01', 'CashRegister_01', 'vintage_microwave', 'vintage_electric_kettle',
          'desk_lamp_arm_01', 'Lantern_01', 'covered_car', 'dutch_ship_medium', 'wheelchair_01', 'Sofa_01', 'boombox', 'garden_gnome',
          'horse_statue_01', 'concrete_cat_statue', 'watering_can_metal_01', 'rubber_duck_toy', 'vintage_suitcase', 'vintage_video_camera', 'CoffeeCart_01']

def jget(u):
  for k in range(4):
    try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
    except Exception: time.sleep(3 + 4 * k)
  raise RuntimeError(u)
def fget(u, p):
  if os.path.exists(p) and os.path.getsize(p) > 0: return
  os.makedirs(os.path.dirname(p), exist_ok=True)
  for k in range(4):
    try:
      b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300).read(); open(p, 'wb').write(b); return
    except Exception: time.sleep(3 + 4 * k)
  print('FAIL', u, flush=True)

for h in B_HDRI + D_HDRI + E_HDRI:
  f = jget(f'https://api.polyhaven.com/files/{h}')
  if h not in E_HDRI: fget(f['tonemapped']['url'], os.path.join(PH, 'jpg', h + '.jpg'))
  if h in B_HDRI or h in E_HDRI: fget(f['hdri']['2k']['hdr']['url'], os.path.join(PH, 'hdr', h + '_2k.hdr'))
  print('hdri', h, flush=True)
for m in MODELS:
  f = jget(f'https://api.polyhaven.com/files/{m}'); g = f['gltf']['1k']['gltf']; d = os.path.join(PH, 'models', m)
  fget(g['url'], os.path.join(d, os.path.basename(g['url'])))
  for rel, it in g.get('include', {}).items(): fget(it['url'], os.path.join(d, rel))
  print('model', m, flush=True)
print('DONE')
