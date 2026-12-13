# 화이트보드 지우기(wipe) 청소 아이템 5종 — Blender 배경 모드로 모델링 + 투명 PNG 렌더
# 실행: blender -b --python tools_blender.py -- <출력 폴더>
import bpy, math, sys, os
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.dirname(__file__)
KFONT = 'C:/Windows/Fonts/malgunbd.ttf'

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, col, rough=.5, metal=0., trans=0., ior=1.45, coat=0., sheen=0., bump=None, bumpScale=8., pores=None, alpha=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if trans:
        b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if coat: b.inputs['Coat Weight'].default_value = coat
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = bumpScale; nz.inputs['Detail'].default_value = 8
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
        if pores:  # 스펀지 구멍: 보로노이 거리 → 어두운 구멍 + 움푹
            vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = pores
            vo.feature = 'F1'; nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
            ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .0; ramp.color_ramp.elements[0].color = (col[0] * .35, col[1] * .35, col[2] * .3, 1)
            ramp.color_ramp.elements[1].position = .34; ramp.color_ramp.elements[1].color = (*col, 1)
            nt.links.new(vo.outputs['Distance'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
            mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'ADD'
            nt.links.new(vo.outputs['Distance'], mx.inputs[0]); nt.links.new(nz.outputs['Fac'], mx.inputs[1])
            nt.links.new(mx.outputs['Value'], bp.inputs['Height'])
    return m

def box(name, size, loc, m, bev=.05, seg=4, sub=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bev:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bev; md.segments = seg; md.limit_method = 'NONE'
    if sub:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    o.data.materials.append(m); bpy.ops.object.shade_smooth()
    return o

def cyl(name, r, h, loc, m, bev=.02, verts=64, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot); o = bpy.context.object; o.name = name
    if bev:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bev; md.segments = 4; md.limit_method = 'ANGLE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth()
    return o

def text(body, loc, rot, size, m, ext=.01):
    bpy.ops.object.text_add(location=loc, rotation=rot); o = bpy.context.object
    o.data.body = body; o.data.size = size; o.data.extrude = ext; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'
    try: o.data.font = bpy.data.fonts.load(KFONT, check_existing=True)
    except Exception: pass
    o.data.materials.append(m)
    return o

def stage(res, ortho, target=(0, 0, .2), elev=34, az=-38):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = True
    try: sc.cycles.device = 'CPU'
    except Exception: pass
    sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (.82, .84, .9, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .28
    # 바닥(그림자만 남김)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); fl = bpy.context.object; fl.is_shadow_catcher = True
    # 조명: 게임 화면과 같은 왼쪽 위 주광 + 보조광 + 테두리광
    def area(loc, power, size, col=(1, 1, 1)):
        bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object; L.data.energy = power; L.data.size = size; L.data.color = col
        d = Vector(target) - L.location; L.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    area((-3.2, -2.6, 4.6), 230, 3.2, (1, .97, .9))
    area((3.4, -2.2, 1.8), 45, 4, (.85, .9, 1))
    area((.5, 3.6, 2.6), 120, 2.5)
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = ortho
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e, a = math.radians(elev), math.radians(az); dist = 12
    co.location = Vector(target) + Vector((math.sin(a) * math.cos(e) * dist, -math.cos(a) * math.cos(e) * dist, math.sin(e) * dist))
    co.rotation_euler = (Vector(target) - co.location).to_track_quat('-Z', 'Y').to_euler()

def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)

def felt(name, col):  # 펠트 + 마커 가루 얼룩
    m = mat(name, col, rough=1., sheen=.6, bump=.35, bumpScale=60)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.2; nz.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .5; ramp.color_ramp.elements[0].color = (*col, 1)
    ramp.color_ramp.elements[1].position = .72; ramp.color_ramp.elements[1].color = (col[0] * .55, col[1] * .6, col[2] * .85, 1)
    nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m

# ---------- 1. 기본 지우개 ----------
def eraser(large=False):
    clear()
    L, Wd, Hh, Pd = (1.75, .62, .34, .2) if large else (1.25, .5, .3, .14)
    body = mat('body', (.02, .035, .1) if large else (.025, .025, .03), rough=.3, coat=.4)
    grip = mat('grip', (.18, .2, .26) if large else (.22, .22, .24), rough=.7, bump=.15, bumpScale=90)
    pad = felt('felt', (.24, .24, .26) if not large else (.17, .175, .19))
    gold = mat('gold', (.78, .6, .28), rough=.35, metal=.8)
    box('pad', (L, Wd, Pd), (0, 0, Pd / 2), pad, bev=.025)
    box('base', (L * .99, Wd * .99, .07), (0, 0, Pd + .035), body, bev=.02)
    box('body', (L * .96, Wd * .9, Hh), (0, 0, Pd + .07 + Hh / 2 - .02), body, bev=.12, seg=6)
    box('grip', (L * .62, Wd * .52, .06), (0, 0, Pd + .07 + Hh - .02), grip, bev=.03)
    # 손가락 홈
    for s in (-1, 1): box('groove', (L * .7, .03, .05), (0, s * Wd * .36, Pd + .07 + Hh * .62), grip, bev=.012)
    t = text('지력상사', (0, -Wd * .455, Pd + .07 + Hh * .42), (math.radians(90), 0, 0), .15 if not large else .19, gold, ext=.006)
    stage((768, 512) if large else (512, 512), 2.3 if large else 1.75, target=(0, 0, .26))
    render('large_eraser' if large else 'eraser')

# ---------- 3. 분사형 클리너 ----------
def spray():
    clear()
    clearP = mat('bottle', (.7, .84, .95), rough=.06, trans=.8, ior=1.45)
    liquid = mat('liquid', (.08, .42, .9), rough=.03, trans=.6, ior=1.33)
    white = mat('white', (.7, .72, .76), rough=.32, coat=.3)
    blue = mat('blue', (.12, .36, .78), rough=.4)
    label = mat('label', (.86, .86, .83), rough=.6)
    cyl('body', .36, 1.45, (0, 0, .725), clearP, bev=.12)
    cyl('liquid', .325, .92, (0, 0, .5), liquid, bev=.08)
    cyl('label', .364, .46, (0, 0, .78), label, bev=.0)
    cyl('stripe', .366, .08, (0, 0, .62), blue, bev=.0)
    cyl('shoulder', .2, .18, (0, 0, 1.52), clearP, bev=.05)
    cyl('cap', .19, .18, (0, 0, 1.66), white, bev=.03)
    box('head', (.62, .34, .32), (.12, 0, 1.9), white, bev=.1, seg=5)
    cyl('nozzle', .07, .2, (.5, 0, 1.94), white, bev=.02, rot=(0, math.radians(90), 0))
    cyl('tip', .045, .05, (.61, 0, 1.94), blue, bev=.01, rot=(0, math.radians(90), 0))
    trig = box('trigger', (.12, .22, .42), (.3, 0, 1.6), blue, bev=.05)
    trig.rotation_euler = (0, math.radians(-14), 0)
    text('보드 클리너', (0, -.37, .835), (math.radians(90), 0, 0), .12, blue, ext=.004)
    text('지력상사', (0, -.37, .715), (math.radians(90), 0, 0), .075, white, ext=.003)
    stage((512, 768), 2.55, target=(.12, 0, 1.02), elev=16, az=-14)
    render('spray')

# ---------- 4. 극세사 천 ----------
def cloth():
    clear()
    fab = mat('fab', (.5, .55, .64), rough=.95, sheen=1., bump=.8, bumpScale=220)
    hem = mat('hem', (.2, .42, .78), rough=.8, sheen=.6, bump=.3, bumpScale=140)
    def slab(name, size, loc, m, rz=0):
        o = box(name, size, loc, m, bev=size[2] * .48, seg=6, sub=1)
        tx = bpy.data.textures.new(name + 'n', 'CLOUDS'); tx.noise_scale = .22
        d = o.modifiers.new('wr', 'DISPLACE'); d.texture = tx; d.strength = .06
        o.rotation_euler = (0, 0, math.radians(rz)); return o
    # 미리 subdivide 해 두어야 주름이 생긴다
    for i, (w, dpt, z, rz) in enumerate([(1.5, 1.0, .05, 0), (1.42, .96, .145, 2.5), (1.34, .92, .24, -2)]):
        o = slab('l%d' % i, (w, dpt, .1), (0, 0, z), fab, rz)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=12); bpy.ops.object.mode_set(mode='OBJECT')
    box('hem', (1.36, .05, .035), (0, -.46, .3), hem, bev=.015)
    stage((512, 512), 2.0, target=(0, 0, .15), elev=36)
    render('cloth')

# ---------- 5. 스펀지 ----------
def sponge():
    clear()
    foam = mat('foam', (.9, .62, .08), rough=.95, bump=.9, bumpScale=40, pores=34)
    scrub = mat('scrub', (.12, .52, .3), rough=1., bump=1.2, bumpScale=160)
    box('foam', (1.25, .78, .42), (0, 0, .21), foam, bev=.12, seg=6)
    box('scrub', (1.23, .76, .12), (0, 0, .47), scrub, bev=.04)
    stage((512, 512), 1.85, target=(0, 0, .25))
    render('sponge')

want = sys.argv[sys.argv.index('--') + 2:] if '--' in sys.argv else []
for nm, fn in [('eraser', lambda: eraser(False)), ('large_eraser', lambda: eraser(True)), ('spray', spray), ('cloth', cloth), ('sponge', sponge)]:
    if not want or nm in want: fn()
print('TOOLS DONE', OUT)
