# Blender: 거리 파노라마 위에 CC0 모델을 놓아 1024² 장면 + 정답 마스크(유형 B: 한 장 4×4 분할)
# blender -b -P bl_split.py -- <scenes.json> <출력 폴더> [시작 번호] [끝 번호]
# 장면마다 3장: <id>_bg.png(배경만) · <id>_obj.png(물체+그림자, 투명) · <id>_mask.png(정답 물체 빨강 · 다른 물체 초록)
import bpy, sys, os, math, json, mathutils
argv = sys.argv[sys.argv.index('--') + 1:]
HERE = os.path.dirname(os.path.abspath(__file__))
SC = json.load(open(argv[0] if os.path.isabs(argv[0]) else os.path.join(HERE, argv[0]), encoding='utf-8'))
OUT = argv[1] if os.path.isabs(argv[1]) else os.path.join(HERE, argv[1]); os.makedirs(OUT, exist_ok=True)
MASKONLY = os.environ.get('MASKONLY') == '1'
A = int(argv[2]) if len(argv) > 2 else 0; B = int(argv[3]) if len(argv) > 3 else len(SC)
RES = int(os.environ.get('RES', '1024'))
sc = bpy.context.scene
exec(open(os.path.join(HERE, 'gpu.py'), encoding='utf-8').read()); GPU = os.environ.get('CPU') != '1' and use_gpu(sc); print('GPU', GPU)
LIB = {}

def load_model(mid):
  """모델을 한 번만 불러 숨겨 둔 컬렉션에 두고, 장면마다 인스턴스로 씀"""
  if mid in LIB: return LIB[mid]
  base, *rules = mid.split('/')
  d = os.path.join(HERE, 'ph', 'models', base); gl = [f for f in os.listdir(d) if f.endswith('.gltf')][0]
  before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(d, gl)); objs = [o for o in bpy.data.objects if o not in before]
  for o in list(objs):
    if o.type == 'MESH' and any((r[1:] in o.name) if r.startswith('!') else (r not in o.name) for r in rules):
      objs.remove(o); bpy.data.objects.remove(o, do_unlink=True)
  col = bpy.data.collections.new('lib_' + mid)
  for o in objs:
    for c in list(o.users_collection): c.objects.unlink(o)
    col.objects.link(o)
  bpy.context.view_layer.update()
  pts = [o.matrix_world @ mathutils.Vector(c) for o in objs if o.type == 'MESH' for c in o.bound_box]
  mnz = min(p.z for p in pts); cx = sum(p.x for p in pts) / len(pts); cy = sum(p.y for p in pts) / len(pts)
  col.instance_offset = (cx, cy, mnz)
  LIB[mid] = col; return col

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc.render.resolution_x = sc.render.resolution_y = RES; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.sensor_fit = 'HORIZONTAL'
# 그림자 받이 바닥
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0)); ground = bpy.context.active_object; ground.is_shadow_catcher = True
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
envH = nt.nodes.new('ShaderNodeTexEnvironment'); envJ = nt.nodes.new('ShaderNodeTexEnvironment')
bgH = nt.nodes.new('ShaderNodeBackground'); bgJ = nt.nodes.new('ShaderNodeBackground'); lp = nt.nodes.new('ShaderNodeLightPath')
mix = nt.nodes.new('ShaderNodeMixShader'); wout = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(envH.outputs['Color'], bgH.inputs['Color']); nt.links.new(envJ.outputs['Color'], bgJ.inputs['Color'])
nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac']); nt.links.new(bgH.outputs['Background'], mix.inputs[1]); nt.links.new(bgJ.outputs['Background'], mix.inputs[2])
nt.links.new(mix.outputs['Shader'], wout.inputs['Surface'])
for o in sc.collection.objects: pass

def render(path, engine, transparent, samples=48):
  sc.render.engine = engine; sc.render.film_transparent = transparent
  if engine == 'CYCLES': sc.cycles.device = 'GPU' if GPU else 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = samples > 8
  sc.render.filepath = path; bpy.ops.render.render(write_still=True)

for s in SC[A:B]:
  sid = s['id']
  envH.image = bpy.data.images.load(os.path.join(HERE, 'ph', 'hdr', s['hdri'] + '_2k.hdr'), check_existing=True)
  envJ.image = bpy.data.images.load(os.path.join(HERE, 'ph', 'jpg', s['hdri'] + '.jpg'), check_existing=True)
  bgH.inputs['Strength'].default_value = s.get('light', 1.0)
  yaw, pitch = math.radians(s['yaw']), math.radians(s['pitch'])
  cam.location = (0, 0, s.get('camz', 1.6)); cam.rotation_euler = (math.pi / 2 + pitch, 0, yaw); cam.data.angle = math.radians(s['fov'])
  f = mathutils.Vector((-math.sin(yaw), math.cos(yaw), 0)); r = mathutils.Vector((math.cos(yaw), math.sin(yaw), 0))
  inst = []
  for i, ob in enumerate(s['objects']):
    col = load_model(ob['model'])
    e = bpy.data.objects.new(f'i{i}', None); e.instance_type = 'COLLECTION'; e.instance_collection = col; sc.collection.objects.link(e)
    p = f * ob['d'] + r * ob['x']; e.location = (p.x, p.y, 0); e.rotation_euler = (0, 0, yaw + math.radians(ob.get('rot', 180)))
    k = ob.get('scale', 1.0); e.scale = (k, k, k); inst.append((e, ob.get('target', False)))
  # 1) 배경만(사진 그대로: Standard)  2) 물체 + 그림자(투명)
  if not MASKONLY:
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    for e, _ in inst: e.hide_render = True
    ground.hide_render = True
    render(os.path.join(OUT, sid + '_bg.png'), 'CYCLES', False, 4)
    for e, _ in inst: e.hide_render = False
    ground.hide_render = False
    sc.view_settings.view_transform = s.get('vt', 'AgX'); sc.view_settings.look = 'AgX - Base Contrast' if s.get('vt', 'AgX') == 'AgX' else 'None'
    sc.view_settings.exposure = s.get('exposure', 0.0)
    render(os.path.join(OUT, sid + '_obj.png'), 'CYCLES', True, s.get('samples', 48))
    sc.view_settings.exposure = 0.0
  # 3) 마스크(Workbench 평면색: 정답 빨강, 다른 물체 초록, 바닥 없음)
  ground.hide_render = True
  sh = sc.display.shading; sc.render.engine = 'BLENDER_WORKBENCH'
  sh.light = 'FLAT'; sh.color_type = 'OBJECT'; sc.display_settings.display_device = 'sRGB'; sc.view_settings.view_transform = 'Standard'
  sc.render.film_transparent = True
  sc.display.render_aa = 'OFF'
  for e, t in inst:
    c = (1, 0, 0, 1) if t else (0, 1, 0, 1); e.color = c
    for o in e.instance_collection.all_objects: o.color = c
  sc.render.filepath = os.path.join(OUT, sid + '_mask.png'); bpy.ops.render.render(write_still=True)
  for e, _ in inst: bpy.data.objects.remove(e, do_unlink=True)
  print('R', sid, flush=True)
