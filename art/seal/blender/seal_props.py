# 「도장 타이밍」(seal) 전용 소품 모델링·렌더링 스크립트
# 실행: blender -b -P seal_props.py -- <출력 폴더>
# 1 Blender 단위 = 게임 도트 1칸. 각 소품을 정투영 카메라로 8배 해상도 렌더링한다.
#   <name>.png        소품 + 접촉 그림자
#   <name>_obj.png    소품만
#   <name>_shadow.png 그림자만 (소품은 holdout)
# 이후 pixelize.py가 도트 크기로 줄이고 팔레트·외곽선을 정리한다.
import bpy, math, os, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.dirname(__file__)
os.makedirs(OUT, exist_ok=True)
SCALE = 8

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 96
try: sc.cycles.use_denoising = False
except Exception: pass
sc.render.film_transparent = True
sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (1,)

# warm office ambience, one sun from the upper left (screen), slightly behind
w = bpy.data.worlds.new('office'); sc.world = w
try: w.use_nodes = True
except Exception: pass
bgn = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
bgn.inputs['Color'].default_value = srgb('#9a8670'); bgn.inputs['Strength'].default_value = .55
if not bgn.outputs['Background'].is_linked:
    out = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld')
    w.node_tree.links.new(bgn.outputs['Background'], out.inputs['Surface'])
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 3.6; sun_d.angle = math.radians(6); sun_d.color = (1, .93, .82)
sun = bpy.data.objects.new('sun', sun_d); sc.collection.objects.link(sun)
sun.rotation_euler = Vector((1.0, -0.55, -1.5)).to_track_quat('-Z', 'Y').to_euler()

def mat(name, col, rough=.6, metal=0., noise=None):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; p = nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = srgb(col); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if noise:  # (dark colour, scale, stretch-x) — wood grain / leather tooth
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); nz = nt.nodes.new('ShaderNodeTexNoise'); cr = nt.nodes.new('ShaderNodeValToRGB')
        mp.inputs['Scale'].default_value = (noise[2], 1, 1); nz.inputs['Scale'].default_value = noise[1]; nz.inputs['Detail'].default_value = 6
        cr.color_ramp.elements[0].color = srgb(noise[0]); cr.color_ramp.elements[1].color = srgb(col)
        nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
        nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], p.inputs['Base Color'])
    if not p.outputs['BSDF'].is_linked:
        o = nt.nodes.get('Material Output') or nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(p.outputs['BSDF'], o.inputs['Surface'])
    return m

M = {
    'wood': mat('wood', '#7a4a2c', .45, noise=('#4a2a18', 9, 4)),
    'woodL': mat('woodL', '#8f5a36', .4, noise=('#5a3520', 9, 4)),
    'walnut': mat('walnut', '#4e3224', .5, noise=('#2e1c14', 7, 5)),
    'brass': mat('brass', '#d8ae55', .32, 1.),
    'brassD': mat('brassD', '#a07a2a', .4, 1.),
    'rubber': mat('rubber', '#b8402f', .85),
    'ink': mat('ink', '#a3261b', .3, noise=('#7a1a12', 14, 1)),
    'inkD': mat('inkD', '#6e1610', .45),
    'case': mat('case', '#231a17', .35),
    'lining': mat('lining', '#cbb88f', .9),
    'caseRim': mat('caseRim', '#c9a24a', .3, 1.),
    'black': mat('black', '#1c1a1e', .25),
    'chrome': mat('chrome', '#c9d0dc', .2, 1.),
    'tray': mat('tray', '#7d8392', .5, .15),
    'trayD': mat('trayD', '#646a78', .55, .15),
    'paper': mat('paper', '#f6efe0', .9),
    'paperB': mat('paperB', '#fbf6ea', .9),
}

def obj(o, m, group, bevel=0):
    if m: o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    o['group'] = group; return o

def cyl(group, m, r, h, x=0, y=0, z=0, v=64, bevel=0, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=(x, y, z + h / 2))
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=(x, y, z + h / 2))
    return obj(bpy.context.object, m, group, bevel)

def box(group, m, sx, sy, sz, x=0, y=0, z=0, bevel=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2), rotation=rot); o = bpy.context.object; o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    return obj(o, m, group, bevel)

def sphere(group, m, r, x=0, y=0, z=0, sz=1.):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale = (1, 1, sz)
    bpy.ops.object.transform_apply(scale=True)
    return obj(o, m, group)

# ---- stamp: domed knob, waisted wooden handle, flared foot, brass collar, red rubber face (inked)
G = 'stamp'
sphere(G, M['wood'], 3.5, 0, 0, 16.2, .8)
cyl(G, M['wood'], 3.0, 9.5, z=6.8, r2=3.4)
cyl(G, M['woodL'], 4.6, 3.2, z=3.6, r2=3.0)
cyl(G, M['brassD'], 4.9, .9, z=2.7, bevel=.2)
cyl(G, M['wood'], 4.8, 1.2, z=1.5)
cyl(G, M['rubber'], 4.9, 1.5, z=0, bevel=.15)

# ---- ink pad: round lacquered case, brass rim, wet red ink; the lid lies open behind it
G = 'inkpad'
cyl(G, M['case'], 11, 3.2, bevel=.6)
def ring(group, m, R, r, x=0, y=0, z=0):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=16, location=(x, y, z)); return obj(bpy.context.object, m, group)
ring(G, M['caseRim'], 10.2, .45, z=3.2)
cyl(G, M['ink'], 9.8, .35, z=2.95)
for (x, y, r) in [(-3.5, 1.5, 2.3), (2.8, -2, 2.0), (.5, 4.2, 1.8), (-1, -4.5, 1.5)]:
    cyl(G, M['inkD'], r, .06, x, y, 3.3, v=32)
cyl(G, M['case'], 10.6, 2.0, 3, 14.5, 0, bevel=.5)
ring(G, M['caseRim'], 10.1, .4, 3, 14.5, 2.0)
cyl(G, M['lining'], 9.2, .2, 3, 14.5, 1.95)

# ---- name plate: walnut wedge base, brass plate with a raised frame on the sloped face
G = 'nameplate'
box(G, M['walnut'], 44, 9, 3, bevel=.6)
box(G, M['walnut'], 42, 5, 3.4, 0, .8, 3, bevel=.5)
box(G, M['brassD'], 40, 1.0, 6.4, 0, -1.4, 3.3, bevel=.25, rot=(math.radians(-28), 0, 0))
box(G, M['brass'], 37, 1.2, 4.9, 0, -1.62, 4.05, bevel=.15, rot=(math.radians(-28), 0, 0))

# ---- ballpoint pen: black barrel, chrome clip, cone and tip
G = 'pen'
pen = []
pivot = bpy.data.objects.new('pen_pivot', None); sc.collection.objects.link(pivot)
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.95, depth=18, location=(0, 0, 1), rotation=(0, math.radians(90), 0)); pen.append(obj(bpy.context.object, M['black'], G))
bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=.95, radius2=.25, depth=3, location=(-10.5, 0, 1), rotation=(0, math.radians(-90), 0)); pen.append(obj(bpy.context.object, M['chrome'], G))
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1.0, depth=1.2, location=(9.4, 0, 1), rotation=(0, math.radians(90), 0)); pen.append(obj(bpy.context.object, M['chrome'], G))
pen.append(box(G, M['chrome'], 7, .5, .4, 5.5, 0, 1.9, bevel=.12))
for o in pen: o.parent = pivot
pivot.rotation_euler.z = math.radians(14)

# ---- letter tray: base, back and side walls (tray_back) + low front lip (tray_front); a single paper sheet
G = 'tray_back'
box(G, M['trayD'], 44, 18, 1.2, bevel=.3)
box(G, M['tray'], 44, 1.4, 6, 0, 8.3, 0, bevel=.35)
box(G, M['tray'], 1.4, 18, 5, -21.3, 0, 0, bevel=.35)
box(G, M['tray'], 1.4, 18, 5, 21.3, 0, 0, bevel=.35)
G = 'tray_front'
box(G, M['tray'], 44, 1.4, 3.2, 0, -8.3, 0, bevel=.35)
G = 'sheet'
box(G, M['paper'], 38, 14, .45, bevel=.08)
box(G, M['paperB'], 37.6, 13.6, .12, .3, -.3, .45)

# shadow catcher under everything
bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); catcher = bpy.context.object; catcher.is_shadow_catcher = True; catcher['group'] = '_catcher'

cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam

# asset: (group(s), width dots, height dots, camera tilt from straight down in degrees, centre)
SHOTS = {
    'stamp': (['stamp'], 12, 22, 80, (0, 0, 9.4)),
    'inkpad': (['inkpad'], 34, 30, 35, (1.5, 6.5, 2)),
    'nameplate': (['nameplate'], 48, 16, 35, (0, 0, 3)),
    'pen': (['pen'], 26, 10, 35, (0, 0, 1)),
    'tray_back': (['tray_back'], 48, 22, 35, (0, .8, 2.5)),
    'tray_front': (['tray_front'], 48, 22, 35, (0, .8, 2.5)),
    'sheet': (['sheet'], 42, 16, 35, (0, 0, 0)),
}

def frame(tilt, centre, w, h):
    t = math.radians(tilt); d = 120
    cam.rotation_euler = (t, 0, 0)
    c = Vector(centre); cam.location = c + Vector((0, -math.sin(t) * d, math.cos(t) * d))
    cam_d.ortho_scale = max(w, h); cam_d.clip_end = 1000
    sc.render.resolution_x = w * SCALE; sc.render.resolution_y = h * SCALE

def show(groups, shadow=True, holdout=False):
    for o in sc.objects:
        gname = o.get('group')
        if gname is None: continue
        if gname == '_catcher': o.hide_render = not shadow; continue
        on = gname in groups; o.hide_render = not on
        try: o.is_holdout = holdout and on
        except Exception: pass

for name, (groups, w, h, tilt, centre) in SHOTS.items():
    frame(tilt, centre, w, h)
    for suffix, shadow, holdout in (('', True, False), ('_obj', False, False), ('_shadow', True, True)):
        show(groups, shadow, holdout)
        sc.render.filepath = os.path.join(OUT, f'seal_{name}{suffix}.png')
        bpy.ops.render.render(write_still=True)
    print('rendered', name)

show([n for g in SHOTS.values() for n in g[0]], True, False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(OUT.rstrip('/\\')), 'blender', 'seal_props.blend'))
print('DONE')
