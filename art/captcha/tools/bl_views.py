# Blender: Poly Haven 파노라마(톤매핑 JPG)를 원근 카메라로 찍어 1024² 장면 사진을 만든다(퍼즐 유형 D).
# blender -b -P bl_views.py -- <출력 폴더> <id:yaw:pitch:fov> ...
import bpy, sys, os, math
argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]; JOBS = argv[1:]
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = OUT if os.path.isabs(OUT) else os.path.join(HERE, OUT)
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 6; sc.cycles.use_denoising = False
sc.render.resolution_x = sc.render.resolution_y = 1024; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
env = nt.nodes.new('ShaderNodeTexEnvironment'); bg = nt.nodes.new('ShaderNodeBackground'); out = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(env.outputs['Color'], bg.inputs['Color']); nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
os.makedirs(OUT, exist_ok=True)
cur = None
for job in JOBS:
  hid, yaw, pitch, fov = job.split(':'); yaw, pitch, fov = float(yaw), float(pitch), float(fov)
  if cur != hid:
    img = bpy.data.images.load(os.path.join(HERE, 'ph', 'jpg', hid + '.jpg'), check_existing=True); env.image = img; cur = hid
  cam.data.sensor_fit = 'HORIZONTAL'; cam.data.angle = math.radians(fov)
  cam.location = (0, 0, 0); cam.rotation_euler = (math.radians(90 + pitch), 0, math.radians(yaw))
  sc.render.filepath = os.path.join(OUT, f'{hid}__{int(yaw)}_{int(pitch)}_{int(fov)}.png')
  bpy.ops.render.render(write_still=True)
  print('R', job, flush=True)
