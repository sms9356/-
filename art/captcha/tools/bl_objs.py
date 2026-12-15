# Blender: Poly Haven 모델(CC0)을 스튜디오 배경 위에 놓고 사진처럼 렌더(회전 유형 E, 512²).
# blender -b -P bl_objs.py -- <출력 폴더> <모델id[:방위각[:높이각[:배경색hex]]]> ...
import bpy, sys, os, math, mathutils
argv = sys.argv[sys.argv.index('--') + 1:]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = argv[0] if os.path.isabs(argv[0]) else os.path.join(HERE, argv[0]); JOBS = argv[1:]
os.makedirs(OUT, exist_ok=True)
SIZE = int(os.environ.get('SIZE', '640'))
sc = bpy.context.scene
exec(open(os.path.join(HERE, 'gpu.py'), encoding='utf-8').read()); GPU = os.environ.get('CPU') != '1' and use_gpu(sc); print('GPU', GPU)

def reset():
  for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
  for blk in (bpy.data.meshes, bpy.data.materials, bpy.data.images):
    for b in list(blk):
      if b.users == 0: blk.remove(b)

def setup(bgcol):
  sc.render.engine = 'CYCLES'; sc.cycles.device = 'GPU' if GPU else 'CPU'; sc.cycles.samples = int(os.environ.get('SAMPLES', '64')); sc.cycles.use_denoising = True
  sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.resolution_percentage = 100
  sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'
  sc.render.image_settings.file_format = 'PNG'
  w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
  env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(HERE, 'ph', 'hdr', 'studio_small_08_2k.hdr'), check_existing=True)
  bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 1.0
  bg2 = nt.nodes.new('ShaderNodeBackground'); bg2.inputs['Color'].default_value = (*bgcol, 1)
  lp = nt.nodes.new('ShaderNodeLightPath'); mix = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes.new('ShaderNodeOutputWorld')
  nt.links.new(env.outputs['Color'], bg.inputs['Color']); nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
  nt.links.new(bg.outputs['Background'], mix.inputs[1]); nt.links.new(bg2.outputs['Background'], mix.inputs[2]); nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
  # 둥근 배경(사이클로라마): 바닥 → 곡면 → 뒷벽
  prof = [(-8, 0)] + [(2 + 2.5 * math.sin(a), 2.5 - 2.5 * math.cos(a)) for a in [i * math.pi / 2 / 10 for i in range(11)]] + [(4.5, 9)]
  verts, faces = [], []
  for x in (-9, 9):
    for (y, z) in prof: verts.append((x, y, z))
  n = len(prof)
  for i in range(n - 1): faces.append((i, i + 1, n + i + 1, n + i))
  me = bpy.data.meshes.new('cyc'); me.from_pydata(verts, [], faces); me.update()
  cyc = bpy.data.objects.new('cyc', me); sc.collection.objects.link(cyc)
  for p in me.polygons: p.use_smooth = True
  m = bpy.data.materials.new('cycm'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
  b.inputs['Base Color'].default_value = (*bgcol, 1); b.inputs['Roughness'].default_value = .85
  cyc.data.materials.append(m)
  return cyc

def hexrgb(h):
  h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
  return tuple(((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c)

for job in JOBS:
  parts = job.split(':'); mid, *rules = parts[0].split('/')
  az = float(parts[1]) if len(parts) > 1 and parts[1] else -35; el = float(parts[2]) if len(parts) > 2 and parts[2] else 14
  bgc = hexrgb(parts[3]) if len(parts) > 3 and parts[3] else hexrgb('d9dde3')
  reset(); setup(bgc)
  d = os.path.join(HERE, 'ph', 'models', mid); gl = [f for f in os.listdir(d) if f.endswith('.gltf')][0]
  before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(d, gl)); objs = [o for o in bpy.data.objects if o not in before]
  for o in list(objs):
    if o.type == 'MESH' and any((r[1:] in o.name) if r.startswith('!') else (r not in o.name) for r in rules):
      objs.remove(o); bpy.data.objects.remove(o, do_unlink=True)
  meshes = [o for o in objs if o.type == 'MESH']
  bpy.context.view_layer.update()
  pts = [o.matrix_world @ mathutils.Vector(c) for o in meshes for c in o.bound_box]
  mn = mathutils.Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); mx = mathutils.Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
  dim = mx - mn; s = 1.0 / max(dim); ctr = (mn + mx) / 2
  root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
  for o in objs:
    if o.parent is None: o.parent = root
  root.scale = (s, s, s); root.location = (-ctr.x * s, -ctr.y * s, -mn.z * s)
  bpy.context.view_layer.update()
  h = dim.z * s; wdt = max(dim.x, dim.y) * s
  cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 70
  tgt = mathutils.Vector((0, 0, h / 2)); r = 2.9 * max(h, wdt * .9, .55)
  a, e = math.radians(az), math.radians(el)
  cam.location = tgt + mathutils.Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * r
  cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
  sc.render.filepath = os.path.join(OUT, f"{'_'.join([mid] + [r.replace('!', 'no') for r in rules])}__{int(az)}.png"); bpy.ops.render.render(write_still=True)
  print('R', job, round(h, 2), round(wdt, 2), flush=True)
