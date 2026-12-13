# 1차 배치(shell 머그컵 · vacuum 로봇청소기) 소품 모델링·렌더링 스크립트
# 실행: blender -b -P batch1_props.py -- <출력 폴더>
# 1 Blender 단위 = 게임 도트 1칸. 조명·재질 설정은 art/seal/blender/seal_props.py와 같다(빛은 화면 왼쪽 위).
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

# ---- batch 1 materials
M = {
    'glaze': mat('glaze', '#f3ead8', .22),
    'glazeD': mat('glazeD', '#e2d5bb', .3),
    'band': mat('band', '#b8402f', .28),
    'vbody': mat('vbody', '#dfe2e7', .35),
    'vtop': mat('vtop', '#f4f5f7', .18),
    'vbump': mat('vbump', '#3a3d44', .5),
    'vturret': mat('vturret', '#2a2c31', .3),
    'vglass': mat('vglass', '#15171b', .08),
    'chrome': mat('chrome', '#c9d0dc', .2, 1.),
}

def obj(o, m, group, bevel=0, parent=None):
    if m: o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
    if parent: o.parent = parent
    o['group'] = group; return o

def cyl(group, m, r, h, x=0, y=0, z=0, v=64, bevel=0, r2=None, parent=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=(x, y, z + h / 2))
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=(x, y, z + h / 2))
    return obj(bpy.context.object, m, group, bevel, parent)

def ring(group, m, R, r, x=0, y=0, z=0, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=16, location=(x, y, z), rotation=rot)
    return obj(bpy.context.object, m, group, 0, parent)

def box(group, m, sx, sy, sz, x=0, y=0, z=0, bevel=0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2)); o = bpy.context.object; o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    return obj(o, m, group, bevel, parent)

# ---- 「머그컵 야바위」(shell): a ceramic office mug turned upside down over the stamp; red band by the rim, foot ring on top, handle to the right
G = 'mug'
cyl(G, M['glaze'], 10.4, 19, r2=9.6, bevel=.5)
ring(G, M['glazeD'], 7.4, .55, z=19.0)
cyl(G, M['glazeD'], 7.2, .3, z=18.9)
cyl(G, M['band'], 10.5, 3.2, z=2.2, r2=10.4)
ring(G, M['glaze'], 5.0, 1.25, x=10.6, z=10.5, rot=(math.radians(90), 0, 0))

# ---- 「로봇청소기 조종」(vacuum): a round robot cleaner seen from above, front = +X; rendered at 16 headings for a sprite sheet
pivot = bpy.data.objects.new('vac_pivot', None); sc.collection.objects.link(pivot)
G = 'vac'
cyl(G, M['vbody'], 8, 2.4, bevel=.6, parent=pivot)
ring(G, M['vbump'], 7.75, .55, z=1.3, parent=pivot)
cyl(G, M['vtop'], 6.4, .25, z=2.4, parent=pivot)
cyl(G, M['vturret'], 2.3, 1.3, x=-2.2, z=2.6, bevel=.3, parent=pivot)
cyl(G, M['vglass'], 1.6, .2, x=-2.2, z=3.9, parent=pivot)
ring(G, M['chrome'], 1.1, .25, x=2.4, z=2.7, parent=pivot)
box(G, M['vglass'], 1.0, 5.0, .9, x=7.3, z=1.0, parent=pivot)

bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); catcher = bpy.context.object; catcher.is_shadow_catcher = True; catcher['group'] = '_catcher'
cam_d = bpy.data.cameras.new('cam'); cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam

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

def shoot(name, groups):
    for suffix, shadow, holdout in (('_obj', False, False), ('_shadow', True, True)):
        show(groups, shadow, holdout)
        sc.render.filepath = os.path.join(OUT, f'b1_{name}{suffix}.png')
        bpy.ops.render.render(write_still=True)
    print('rendered', name)

frame(70, (1.5, 0, 9.5), 32, 30); shoot('mug', ['mug'])
frame(0, (0, 0, 1.5), 22, 22)
for k in range(16):
    pivot.rotation_euler = (0, 0, -math.radians(k * 22.5))  # game angle k*22.5 deg (screen y points down)
    shoot(f'vac{k:02d}', ['vac'])

pivot.rotation_euler = (0, 0, 0); show(['mug', 'vac'], True, False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(OUT.rstrip('/\\')), 'blender', 'batch1_props.blend'))
print('DONE')
