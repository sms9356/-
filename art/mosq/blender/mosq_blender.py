# 야근 모기(mosq) — Blender 원본: 사무실 배경 5종 + 사무용품 소품(개별 스프라이트용)
#   bg   : 벽·창(유리는 투명 → 게임에서 하늘을 뒤에 그림)·책상 표면, 426×274 도트의 4배로 렌더
#   prop : 소품 하나씩 — 본체(_obj)와 그림자(_shadow)를 따로, 도트 1칸의 8배로 렌더
# 실행: blender -b --python mosq_blender.py -- <출력 폴더> [bg|props] [이름 ...]
import bpy, bmesh, math, sys, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(HERE, 'render')
WHAT = ARGS[1] if len(ARGS) > 1 else 'all'; ONLY = set(ARGS[2:])
TEX = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True); rad = math.radians
PPM = 328.0            # 도트 1칸 = 1/328 m (화면 426칸 = 1.3 m)
ELEV = 58; AW, AH = 426, 274; WALL_Y = .30; TGT = (0, .117, 0)
SAVE_BLEND = os.environ.get('MOSQ_SAVE_BLEND')

def C(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)
_mc = {}
def M(col, rough=.5, metal=0., coat=0., emit=0., img=None, bump=0., bscale=30., alpha=1.):
    k = (col, rough, metal, coat, emit, img, bump, bscale, alpha)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('m%d' % len(_mc)); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*C(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    elif emit: b.inputs['Emission Color'].default_value = (*C(col), 1); b.inputs['Emission Strength'].default_value = emit
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = bscale
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mc[k] = m; return m

def WOOD(c1, c2, scale=3., rough=.45, coat=.2, vertical=False):
    k = ('wood', c1, c2, scale, rough, coat, vertical)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if coat: b.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale * 6., 1., scale * .3) if vertical else (scale * .4, scale * 10., scale * 1.)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.; nz.inputs['Detail'].default_value = 6; nz.inputs['Distortion'].default_value = .25
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*C(c2), 1); cr.color_ramp.elements[1].color = (*C(c1), 1); cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[1].position = .7
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    _mc[k] = m; return m

def TILE(c1, c2, scale):
    m = bpy.data.materials.new('tile'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .25; b.inputs['Coat Weight'].default_value = .4
    tc = nt.nodes.new('ShaderNodeTexCoord'); br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = scale
    br.inputs['Color1'].default_value = (*C(c1), 1); br.inputs['Color2'].default_value = (*C(c1), 1); br.inputs['Mortar'].default_value = (*C(c2), 1); br.inputs['Mortar Size'].default_value = .02
    br.offset = .5; br.inputs['Brick Width'].default_value = .5; br.inputs['Row Height'].default_value = .25
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (rad(90), 0, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color']); return m

def HOLD():
    m = bpy.data.materials.new('hold'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); hd = nt.nodes.new('ShaderNodeHoldout'); nt.links.new(hd.outputs[0], o.inputs['Surface']); return m

# ---------------- 형태 도우미 ----------------
def link(o): bpy.context.collection.objects.link(o); return o
def prim(kind, m=None, loc=(0, 0, 0), rot=(0, 0, 0), sc=None, **kw):
    getattr(bpy.ops.mesh, 'primitive_%s_add' % kind)(**kw); o = bpy.context.object; o.location = loc; o.rotation_euler = [rad(a) for a in rot]
    if sc: o.scale = sc
    if m: o.data.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def box(w, d, h, m, loc, bev=.003, rot=(0, 0, 0)):
    """loc = 바닥 가운데"""
    o = prim('cube', m, (loc[0], loc[1], loc[2] + h / 2), rot, size=1); o.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: md = o.modifiers.new('b', 'BEVEL'); md.width = min(bev, w / 2.2, d / 2.2, h / 2.2); md.segments = 3
    return o
def cyl(r, h, m, loc, rot=(0, 0, 0), v=40, r2=None):
    """loc = 바닥 가운데(세운 원기둥)"""
    if r2 is None: o = prim('cylinder', m, loc, rot, vertices=v, radius=r, depth=h)
    else: o = prim('cone', m, loc, rot, vertices=v, radius1=r, radius2=r2, depth=h)
    if rot == (0, 0, 0): o.location.z += h / 2
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(r, h) * .12; md.segments = 2; md.limit_method = 'ANGLE'
    return smooth(o)
def ell(rx, ry, rz, m, loc, rot=(0, 0, 0), seg=24):
    o = prim('uv_sphere', m, loc, rot, segments=seg, ring_count=seg // 2, radius=1); o.scale = (rx, ry, rz); return smooth(o)
def plane(w, d, m, loc, rot=(0, 0, 0)):
    o = prim('plane', m, loc, rot, size=1); o.scale = (w, d, 1); return o
def torus(R_, r, m, loc, rot=(0, 0, 0), sq=(1, 1, 1)):
    o = prim('torus', m, loc, rot, major_radius=R_, minor_radius=r, major_segments=32, minor_segments=10); o.scale = sq; return smooth(o)
def tube(pts, r, m, res=8):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    o = link(bpy.data.objects.new('t', cu)); o.data.materials.append(m); return o
def lathe(prof, m, loc=(0, 0, 0), seg=48):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=seg, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('l', me)); o.location = loc
    o.data.materials.append(m); return smooth(o)
def rrect(w, d, h, r, m, loc=(0, 0, 0), seg=5):
    pts = []
    for cx, cy, a0 in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)]:
        for i in range(seg + 1): a = rad(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in pts]; f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.z += h
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('rr'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('rr', me)); o.location = loc
    if m: o.data.materials.append(m)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(h * .3, .003); md.segments = 2
    return o

# ---------------- 재질 모음 ----------------
WHITE = lambda: M('#f4f3ef', .35, coat=.3)
SILVER = lambda: M('#c3c8cf', .3, .85)
DARK = lambda: M('#2b2e35', .45)
PAPER = lambda img=None: M('#fbfaf6', .8, img=img)

# ---------------- 소품 ----------------
P = {}; PTS = {}
def prop(name, **pts):
    def deco(fn): P[name] = fn; PTS[name] = pts; return fn
    return deco

def laptop(body, scr, keys='keys.png', bez='#1d1f24'):
    box(.30, .21, .014, body, (0, 0, 0), .006)
    plane(.27, .095, M('#ffffff', .5, img=keys), (0, .03, .0145))
    plane(.08, .05, M('#b9bec6', .4), (0, -.065, .0145))
    lid = box(.30, .012, .205, body, (0, .105, 0), .005); lid.rotation_euler = (rad(-14), 0, 0); lid.location = (0, .11, .008)
    bz = plane(.284, .19, M(bez, .3), (0, .1035, .11), (90 - 14, 0, 0))
    sc = plane(.262, .164, M('#ffffff', .25, img=scr, emit=1.1), (0, .1028, .112), (90 - 14, 0, 0))
@prop('laptop_work', land=[(.12, -.07, .015), (-.12, -.07, .015)], screen=[(0, .1, .112)])
def _(): laptop(SILVER(), 'scr_work.png')
@prop('laptop_personal', land=[(.12, -.07, .015)], screen=[(0, .1, .112)])
def _(): laptop(M('#4a4f5a', .35, .6), 'scr_sheet.png', 'keys.png')
@prop('desk_phone', land=[(.06, -.04, .03)])
def _():
    b = box(.2, .17, .05, M('#2f333b', .4), (0, 0, 0), .012); b.rotation_euler = (rad(-6), 0, 0)
    box(.15, .055, .035, M('#3a3f48', .35), (-.0, .05, .05), .014)
    for i in range(3): ell(.022, .03, .016, M('#3a3f48', .35), (-.075 + i * .15 / 2 * 0 + (-.0 if i == 1 else (-.07 if i == 0 else .07)), .05, .07))
    plane(.07, .07, M('#d9dce2', .5, img='calc.png'), (.03, -.04, .056), (-6, 0, 0)); plane(.05, .02, M('#9fd1a0', .3, emit=.5), (-.06, -.03, .056), (-6, 0, 0))
    tube([(-.08, .07, .05), (-.12, .04, .02), (-.11, -.02, .003), (-.13, -.08, .003)], .003, M('#2b2e35', .5))
@prop('smartphone_work', land=[(0, 0, .01)])
def _():
    rrect(.075, .155, .008, .01, M('#2a3f6a', .5)); plane(.067, .145, M('#0e1118', .08, .2, coat=1.), (0, 0, .0085))
    plane(.05, .03, M('#5a8ad8', .3, emit=.6), (0, .04, .0087))
@prop('smartphone', land=[(0, 0, .01)])
def _():
    rrect(.072, .15, .008, .011, M('#e8b6b0', .4)); plane(.064, .14, M('#0e1118', .08, .2, coat=1.), (0, 0, .0085))
    for i in range(3): plane(.012, .012, M(['#f2a33a', '#3c7be0', '#3fae5a'][i], .4, emit=.6), (-.018 + i * .018, .03, .0087))
@prop('mug', steam=[(0, 0, .1)], land=[(0, -.03, .097)])
def _():
    o = lathe([(0, 0), (.044, 0), (.046, .004), (.046, .095), (.041, .097), (.04, .01), (0, .01)], M('#ffffff', .3, coat=.6, img='mug_logo.png'))
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.cylinder_project(); bpy.ops.object.mode_set(mode='OBJECT')
    torus(.026, .007, WHITE(), (.05, 0, .05), (90, 0, 0), (1, 1, 1.2)); cyl(.039, .002, M('#4a2a18', .1, coat=1), (0, 0, .082))
@prop('paper_cup', land=[(0, -.02, .09)])
def _():
    cyl(.03, .09, M('#f6f3ea', .6), (0, 0, 0), r2=.04); cyl(.036, .035, M('#a8794e', .7), (0, 0, .03), r2=.039); cyl(.037, .002, M('#5a3420', .15, coat=1), (0, 0, .083))
@prop('coffee_cup', steam=[(0, 0, .07)])
def _():
    cyl(.075, .008, WHITE(), (0, 0, 0), v=48, r2=.07); lathe([(0, .008), (.03, .008), (.042, .03), (.045, .062), (.041, .063), (.038, .03), (0, .016)], WHITE())
    torus(.016, .005, WHITE(), (.05, 0, .04), (90, 0, 0)); cyl(.04, .002, M('#3e2416', .1, coat=1), (0, 0, .055))
@prop('calendar', land=[(0, .0, .112)])
def _():
    plane(.17, .124, PAPER('cal.png'), (0, -.026, .056), (90 - 24, 0, 0))
    plane(.17, .124, M('#5a4a7a', .6), (0, .026, .056), (90 + 24, 0, 0))
    box(.17, .075, .004, M('#5a4a7a', .6), (0, 0, 0))
    for i in range(9): torus(.007, .0018, SILVER(), (-.064 + i * .016, 0, .113), (0, 90, 0))
@prop('clock', clock=[(0, -.019, .067)])
def _():
    o = cyl(.055, .03, M('#c9483a', .35, coat=.4), (0, 0, .07), (90 - 12, 0, 0), v=48); o.location = (0, 0, .062)
    f = prim('cylinder', M('#ffffff', .4, img='clock.png'), (0, -.0175, .0665), (90 - 12, 0, 0), vertices=48, radius=.045, depth=.002)
    box(.05, .03, .008, M('#8a2f26', .5), (0, 0, 0))
@prop('desk_lamp', glow=[(.1, -.085, .19)])
def _():
    cyl(.07, .018, DARK(), (0, 0, 0), v=48); cyl(.018, .012, SILVER(), (0, 0, .018))
    tube([(0, .0, .025), (-.01, .03, .2)], .009, DARK()); ell(.014, .014, .014, SILVER(), (-.01, .03, .2))
    tube([(-.01, .03, .2), (.08, -.06, .25)], .008, DARK()); ell(.013, .013, .013, SILVER(), (.08, -.06, .25))
    sh = prim('cone', M('#3b414c', .3, .55), (.095, -.075, .225), (-35, 18, 0), vertices=40, radius1=.075, radius2=.025, depth=.1); smooth(sh)
    ell(.03, .03, .022, M('#fff1c4', .2, emit=14), (.1, -.085, .19))
@prop('pen_holder')
def _():
    o = cyl(.038, .1, M('#9aa1ab', .35, .7), (0, 0, 0), v=40)
    for i, (c, x, y, h, t) in enumerate([('#2a63c9', -.012, .01, .15, 8), ('#d03a2a', .014, .006, .14, -10), ('#f2c230', .0, -.014, .13, 4), ('#2b2e35', -.016, -.01, .145, -6)]):
        p = cyl(.006, h, M(c, .35), (x, y, .025 + h / 2), (t, -t * .6, 0), v=12)
@prop('pen', land=[])
def _():
    p = cyl(.006, .15, M('#2a63c9', .3, coat=.3), (0, 0, .006), (0, 90, 18), v=16); cyl(.0065, .04, M('#e9ecf0', .3), (.06 * math.cos(rad(18)), .06 * math.sin(rad(18)), .006), (0, 90, 18), v=16)
@prop('highlighter')
def _():
    cyl(.011, .1, M('#f4e04a', .35, coat=.3), (0, 0, .011), (0, 90, -12), v=16); cyl(.0115, .035, M('#ffe95c', .3, coat=.4), (-.065 * math.cos(rad(12)), .065 * math.sin(rad(12)), .011), (0, 90, -12), v=16)
@prop('binders', land=[(0, 0, .14)])
def _():
    for i, (c, img) in enumerate([('#2a5fb8', 'binder_b.png'), ('#e8b52f', 'binder_y.png'), ('#2a5fb8', 'binder_b.png')]):
        z = i * .046; box(.24, .31, .044, M(c, .55), (i * .006 - .006, 0, z), .006); box(.226, .3, .036, M('#f8f6ee', .8), (i * .006 - .006 + .006, 0, z + .004), .002)
        plane(.12, .036, M('#ffffff', .6, img=img), (i * .006 - .006, -.1555, z + .022), (90, 0, 0))
@prop('report', land=[(0, 0, .006), (.05, -.08, .006)])
def _():
    for i in range(4): plane(.21, .297, PAPER(), (i * .002, -i * .001, .0006 * i), (0, 0, i * 1.2))
    plane(.21, .297, PAPER('report.png'), (0, 0, .003), (0, 0, -3)); box(.012, .004, .002, SILVER(), (-.09, .13, .0032), 0)
@prop('approval', land=[(0, -.03, .006)])
def _():
    box(.23, .31, .004, M('#2f4f8a', .6), (0, 0, 0), .002); plane(.21, .297, PAPER('approve.png'), (.006, -.004, .0045), (0, 0, 2))
@prop('clipboard', land=[(0, -.04, .008)])
def _():
    rrect(.23, .32, .005, .01, M('#8a5a32', .55)); plane(.205, .28, PAPER('check.png'), (0, -.015, .0055))
    box(.1, .03, .012, SILVER(), (0, .14, .005), .004)
@prop('postit', land=[(0, 0, .016)], flutter=[(.03, -.03, .016)])
def _():
    box(.076, .076, .015, M('#f7d84a', .8), (0, 0, 0), .001); box(.076, .076, .001, M('#ffe36a', .8), (0, 0, .015), 0)
@prop('postit_pink', land=[(0, 0, .016)])
def _():
    box(.076, .076, .012, M('#f59ac0', .8), (0, 0, 0), .001); box(.06, .06, .001, M('#ffe36a', .8), (.03, .02, .012), 0)
@prop('id_badge', land=[(0, -.02, .004)])
def _():
    rrect(.06, .092, .003, .006, M('#ffffff', .4, coat=.5)); plane(.054, .086, M('#ffffff', .4, img='badge.png'), (0, 0, .0032))
    tube([(-.018, .046, .002), (-.05, .1, .002), (0, .16, .002), (.05, .1, .002), (.018, .046, .002)], .004, M('#2a63c9', .7))
@prop('corp_card')
def _():
    rrect(.086, .054, .002, .005, M('#1d2a4a', .3)); plane(.084, .052, M('#ffffff', .3, coat=.6, img='card.png'), (0, 0, .0021), (0, 0, 180))
@prop('calculator', land=[(0, -.03, .02)])
def _():
    b = rrect(.095, .155, .018, .008, M('#5d6470', .5)); plane(.088, .146, M('#ffffff', .45, img='calc.png'), (0, 0, .0182), (0, 0, 180))
@prop('keyboard', land=[(-.12, 0, .025), (.12, 0, .025)])
def _():
    b = box(.38, .13, .018, M('#2b2e35', .45), (0, 0, 0), .005); b.rotation_euler = (rad(4), 0, 0)
    plane(.37, .12, M('#ffffff', .5, img='keys.png'), (0, 0, .0195), (4, 0, 0))
@prop('mouse')
def _():
    ell(.032, .052, .02, M('#f1f2f4', .3, coat=.4), (0, 0, .0)); cyl(.004, .01, DARK(), (0, .025, .014), (90, 0, 0), v=12)
@prop('mousepad', land=[(-.06, .04, .003), (.06, -.05, .003)])
def _():
    rrect(.24, .19, .003, .02, M('#2f4f8a', .8)); rrect(.22, .17, .0005, .018, M('#3a5f9e', .85), (0, 0, .003))
    ell(.032, .052, .02, M('#f1f2f4', .3, coat=.4), (.06, .01, .003))
@prop('cookies', land=[(-.05, -.02, .02)])
def _():
    cyl(.085, .012, WHITE(), (0, 0, 0), v=56, r2=.075)
    import random as _r; rr = _r.Random(3)
    for i, (x, y, z, rot) in enumerate([(-.028, .018, .014, 8), (.03, .012, .016, -12), (-.002, -.03, .026, 20)]):
        c = cyl(.036, .01, M('#c98c4a', .7, bump=.4, bscale=80), (x, y, z), (rot, rot * .5, 0), v=32)
        for k in range(6): a = rr.uniform(0, 6.28); d = rr.uniform(0, .025); ell(.005, .005, .003, M('#3a2214', .5), (x + d * math.cos(a), y + d * math.sin(a), z + .011))
@prop('water_bottle', land=[(0, 0, .225)])
def _():
    o = lathe([(0, 0), (.032, 0), (.034, .01), (.034, .16), (.022, .19), (.014, .2), (0, .2)], M('#bfe2fb', .08, coat=.8), seg=40)
    l = prim('cylinder', M('#ffffff', .5, img='label.png'), (0, 0, .09), vertices=40, radius=.0345, depth=.06)
    cyl(.014, .022, M('#2a63c9', .4), (0, 0, .2), v=24)
@prop('plant', frames=2)
def _(): plant(0)
def plant(f, big=1.):
    lathe([(0, 0), (.06, 0), (.072, .1), (.076, .104), (.07, .106), (.064, .095), (0, .09)], M('#f4f1ea', .3, coat=.4)); cyl(.066, .004, M('#4a3020', .9), (0, 0, .092))
    import random as _r; rr = _r.Random(5)
    for i in range(16):
        a = i * 2.39996; up = rr.uniform(35, 70); L = rr.uniform(.09, .15) * big; sway = (2.5 if f else -2.5) * (1 + (i % 3))
        lf = ell(L / 2, L * .16, .004, M(['#3f9a3a', '#56b048', '#2f7f34'][i % 3], .45, coat=.3), (0, 0, 0), seg=16)
        lf.rotation_euler = (0, rad(-up), a + rad(sway)); lf.location = (math.cos(a) * L * .42 * math.cos(rad(up)), math.sin(a) * L * .42 * math.cos(rad(up)), .1 + math.sin(rad(up)) * L * .42)
@prop('stapler')
def _():
    b = box(.15, .04, .025, M('#2b2e35', .4), (0, 0, 0), .008); t = box(.15, .036, .018, M('#c0392b', .35, coat=.4), (0, 0, .03), .008); t.rotation_euler = (0, rad(-4), 0)
@prop('ink_pad', land=[(0, 0, .022)])
def _():
    cyl(.045, .022, M('#2b2e35', .4), (0, 0, 0), v=48); cyl(.039, .003, M('#c0211a', .8, bump=.3, bscale=120), (0, 0, .02), v=48)
    l = cyl(.046, .012, M('#2b2e35', .4), (0, .07, .0), v=48)
@prop('stamp')
def _():
    cyl(.016, .012, M('#c0211a', .6), (0, 0, 0), v=24); cyl(.014, .06, M('#8a5a32', .4, coat=.4), (0, 0, .012), v=24, r2=.011); ell(.016, .016, .014, M('#8a5a32', .4, coat=.4), (0, 0, .074))
@prop('remote')
def _():
    b = rrect(.045, .16, .015, .012, M('#2b2e35', .4)); b.rotation_euler = (0, 0, rad(18))
    for i in range(6): ell(.006, .006, .003, M(['#d03a2a', '#c9ccd2'][i > 0], .4), (-.01 * math.cos(rad(18)) + (i % 2) * .016 - (i // 2) * .016 * math.sin(rad(18)) * -1 * 0 + .0, .05 - (i // 2) * .025, .016))
@prop('fountain_pen')
def _():
    cyl(.007, .13, M('#14161c', .15, coat=1), (0, 0, .007), (0, 90, 25), v=16); cyl(.0072, .012, M('#d9b45a', .2, 1.), (.02, .009, .007), (0, 90, 25), v=16)
@prop('tea_bags')
def _():
    box(.11, .07, .045, M('#3f8a3a', .6), (0, 0, 0), .004); plane(.07, .03, M('#f6f2e4', .7), (0, -.0355, .025), (90, 0, 0))
    for i in range(2): box(.05, .06, .004, M('#f3e6c4', .8), (.09 + i * .018, -.02 - i * .03, 0), .001)
@prop('coffee_mix')
def _():
    for i in range(5): b = box(.15, .018, .006, M('#ffffff', .6, img='mix.png'), (0, i * .02 - .04, .0 + (i % 2) * .004), .002); b.rotation_euler = (0, 0, rad(-8 + i * 3))
@prop('trash_bin')
def _():
    lathe([(0, 0), (.1, 0), (.12, .22), (.115, .222), (.095, .01), (0, .01)], M('#9aa1ab', .4, .5), seg=48)
@prop('nameplate')
def _():
    box(.26, .04, .012, M('#3a2a1e', .4, coat=.5), (0, 0, 0), .004)
    p = box(.24, .006, .06, M('#20242c', .3), (0, 0, .012), .002); p.rotation_euler = (rad(-12), 0, 0)
    plane(.236, .056, M('#ffffff', .3, coat=.7, img='nameplate.png'), (0, -.0045, .042), (90 - 12, 0, 0))
@prop('monitor', screen=[(0, -.01, .2)])
def _():
    cyl(.07, .01, DARK(), (0, 0, 0), v=40); box(.03, .02, .14, DARK(), (0, .01, .01), .004)
    box(.44, .025, .27, M('#1d1f24', .35), (0, -.005, .09), .006); plane(.42, .25, M('#ffffff', .25, img='scr_night.png', emit=1.3), (0, -.018, .225), (90, 0, 0))
@prop('photo_frame')
def _():
    f = box(.13, .016, .16, M('#b98a4e', .5, coat=.3), (0, 0, 0), .004); f.rotation_euler = (rad(-14), 0, 0)
    plane(.1, .13, M('#ffffff', .4, img='photo.png'), (0, -.0115 + .0, .079), (90 - 14, 0, 0))
@prop('drawer_unit', land=[(0, -.02, .2)])
def _():
    box(.3, .3, .2, M('#9aa1ab', .4, .4), (0, 0, 0), .006)
    for i in range(3):
        box(.27, .01, .052, M('#b7bdc6', .35, .4), (0, -.152, .012 + i * .063), .003); box(.08, .012, .01, SILVER(), (0, -.16, .03 + i * .063), .003)
@prop('notebook', land=[(0, 0, .006)])
def _():
    box(.17, .23, .005, M('#ffffff', .7), (0, 0, 0), .001); plane(.165, .225, PAPER('notebook.png'), (0, 0, .0052))
    for i in range(9): torus(.006, .0016, SILVER(), (-.07 + i * .0175, .115, .004), (0, 90, 0))
@prop('water_cup')
def _():
    cyl(.035, .085, M('#d9eefb', .1, coat=.8), (0, 0, 0), r2=.04); cyl(.038, .002, M('#9fd2f5', .05, coat=1), (0, 0, .07))

# ---------------- 장면 공통 ----------------
def reset(spp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); _mc.clear(); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = spp; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#e9eef5'), 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .5
    return sc

def lights(k=1., warm=False):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 3.2 * k; s.data.angle = rad(4)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.0, .55, 1.5))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .94, .84) if not warm else (1, .78, .55)
    bpy.ops.object.light_add(type='AREA', location=(1.2, -1.6, 1.4)); a = bpy.context.object; a.data.energy = 60 * k; a.data.size = 2.5; a.data.color = (.88, .92, 1)
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()

def camera(sc, w_m, res, tgt):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = w_m; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = rad(ELEV); d = 8; co.location = (tgt[0], tgt[1] - d * math.cos(e), tgt[2] + d * math.sin(e)); co.rotation_euler = (rad(90 - ELEV), 0, 0)
    cam.clip_end = 40; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update(); return co

def proj(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return (v.x * sc.render.resolution_x, (1 - v.y) * sc.render.resolution_y)

# ---------------- 소품 렌더 ----------------
SS = 8
def render_prop(name, frame=0):
    sc = reset(int(os.environ.get('MOSQ_SPP', 6))); sc.cycles.use_denoising = False; lights()
    if name == 'plant': plant(frame)
    else: P[name]()
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE')]
    bpy.context.view_layer.update()
    # 화면 투영 범위(그림자 여유: 오른쪽·아래로)
    e = rad(ELEV); us, vs = [], []
    for o in objs:
        for c in o.bound_box:
            p = o.matrix_world @ Vector(c); us.append(p.x); vs.append(p.y * math.sin(e) + p.z * math.cos(e))
    hz = max((o.matrix_world @ Vector(c)).z for o in objs for c in o.bound_box)
    u0, u1, v0, v1 = min(us) - .012, max(us) + .03 + hz * .75, min(vs) - .03 - hz * .45, max(vs) + .012
    wpx = int(math.ceil((u1 - u0) * PPM)) + 2; hpx = int(math.ceil((v1 - v0) * PPM)) + 2
    uc, vc = (u0 + u1) / 2, (v0 + v1) / 2
    # 카메라 기준점: 화면 가운데가 (uc, vc)가 되는 바닥면 위 점
    tgt = (uc, vc / math.sin(e), 0)
    co = camera(sc, wpx / PPM, (wpx * SS, hpx * SS), tgt)
    bpy.ops.mesh.primitive_plane_add(size=6); fl = bpy.context.object; fl.is_shadow_catcher = True
    fl.visible_camera = False
    tag = name + ('' if frame == 0 else '_f%d' % frame)
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, tag + '.blend')); return None
    sc.render.filepath = os.path.join(OUT, tag + '_obj.png'); bpy.ops.render.render(write_still=True)
    fl.visible_camera = True
    for o in objs: o.visible_camera = False
    sc.cycles.samples = 4; sc.render.filepath = os.path.join(OUT, tag + '_shadow.png'); bpy.ops.render.render(write_still=True)
    pts = {k: [[round(x / SS, 2), round(y / SS, 2)] for x, y in (proj(sc, co, p) for p in v)] for k, v in PTS[name].items() if k != 'frames'}
    return {'w': wpx, 'h': hpx, 'anchor': [round(c / SS, 2) for c in proj(sc, co, (0, 0, 0))], **pts}

# ---------------- 배경 5종 ----------------
def window(x0, x1, z0, z1, frame, sill=True, blinds=True, mull=None):
    """창: 유리는 holdout(투명) — 게임이 뒤에 하늘을 그림"""
    w, h, cx, cz = x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2
    g = plane(w, h, HOLD(), (cx, WALL_Y + .03, cz), (90, 0, 0))
    t = .022
    box(w + 2 * t, .03, t, frame, (cx, WALL_Y + .015, z0 - t)); box(w + 2 * t, .03, t, frame, (cx, WALL_Y + .015, z1))
    box(t, .03, h, frame, (x0 - t / 2, WALL_Y + .015, z0)); box(t, .03, h, frame, (x1 + t / 2, WALL_Y + .015, z0))
    for x in (mull or [cx]): box(.014, .03, h, frame, (x, WALL_Y + .014, z0))
    box(w, .02, .012, frame, (cx, WALL_Y + .012, z0 + h * .55))
    if sill: box(w + .08, .06, .014, M('#eef0f2', .4), (cx, WALL_Y - .005, z0 - t - .014))
    if blinds:
        for i in range(7): b = box(w, .03, .006, M('#f2f3f5', .35), (cx, WALL_Y + .0, z1 - .012 - i * .009), .002); b.rotation_euler = (rad(20), 0, 0)
        box(w + .02, .04, .02, M('#e6e8eb', .4), (cx, WALL_Y + .0, z1 - .02))
    return g

def wall(m, x0=-1.2, x1=1.2):
    box(x1 - x0, .04, 1.2, m, ((x0 + x1) / 2, WALL_Y + .06, -.02), 0)

def desk(m, edge=None):
    d = box(2.6, 1.6, .04, m, (0, WALL_Y - .8, -.04), .004); d.name = 'desk'
    if edge: box(2.6, .02, .045, edge, (0, WALL_Y - .01, -.042), .002)

BGS = {}
def bgdef(name, warm=False, k=1.):
    def deco(fn): BGS[name] = (fn, warm, k); return fn
    return deco

@bgdef('office_day')
def _():
    wall(M('#cbd4de', .8, bump=.03, bscale=80)); window(-.56, .56, .07, .62, M('#4d5563', .4, .3), mull=[-.19, .19])
    desk(WOOD('#d48f50', '#a7612c', 3.2, .4, .25), M('#8a5530', .5))
@bgdef('office_night', k=.32)
def _():
    wall(M('#27314a', .8, bump=.03, bscale=80)); window(-.6, .6, .07, .62, M('#2a2f3a', .4, .3), mull=[-.2, .2], blinds=False, sill=False)
    box(1.28, .06, .014, M('#3a4152', .5), (0, WALL_Y - .005, .034))
    desk(WOOD('#7d5538', '#523321', 3.0, .55, .05), M('#3e2618', .5))
    bpy.ops.object.light_add(type='AREA', location=(-.4, -.02, .9)); L = bpy.context.object; L.data.energy = 9; L.data.size = .9; L.data.color = (1, .76, .46)
    bpy.ops.object.light_add(type='AREA', location=(.3, .1, .9)); L = bpy.context.object; L.data.energy = 4; L.data.size = 1.2; L.data.color = (.55, .68, 1)
@bgdef('manager_desk', warm=True)
def _():
    wall(M('#6a4026', .55, bump=.02, bscale=60))
    for x in (-1.0, -.82, -.64, -.46, .46, .64, .82, 1.0): box(.01, .02, 1.0, M('#4a2a16', .5), (x, WALL_Y + .03, -.02))
    box(2.4, .02, .018, M('#4a2a16', .5), (0, WALL_Y + .03, .36))
    window(-.38, .38, .09, .62, M('#3a2416', .4), mull=[0], blinds=False)
    desk(WOOD('#7a3420', '#4d1d12', 3.4, .45, .2), M('#3a160c', .4))
    plane(.6, .34, M('#ffffff', .7, img='mat.png'), (0, WALL_Y - .36, .0012))
@bgdef('meeting_room')
def _():
    wall(M('#e6e9ee', .7, bump=.02, bscale=80)); window(-.62, -.08, .08, .62, M('#5a6270', .4, .3), mull=[-.35])
    box(.5, .02, .32, M('#24262c', .4), (.36, WALL_Y + .02, .16), .004); plane(.47, .29, M('#ffffff', .3, img='scr_present.png', emit=1.0), (.36, WALL_Y + .008, .32), (90, 0, 0))
    desk(M('#dcd8d1', .35, coat=.3, bump=.02, bscale=200), M('#6b6f78', .4))
@bgdef('pantry', warm=True, k=1.05)
def _():
    box(2.4, .04, 1.2, TILE('#f6f6f2', '#c9ccd0', 9.), (0, WALL_Y + .06, -.02), 0); window(-.28, .28, .14, .5, M('#e9ecef', .4), mull=[0], blinds=False)
    box(2.4, .2, .03, M('#d9c3a0', .5), (0, WALL_Y - .06, .6), .004)
    desk(WOOD('#ecd3a6', '#cfa872', 2.6, .45, .2), M('#b08b5a', .5))

def render_bg(name):
    fn, warm, k = BGS[name]; sc = reset(int(os.environ.get('MOSQ_BG_SPP', 20))); lights(k, warm); fn()
    for o in sc.objects:
        if o.type == 'MESH' and o.name != 'desk' and (o.location.y > WALL_Y - .12 or o.dimensions.z > .5): o.visible_shadow = False
    co = camera(sc, AW / PPM, (AW * 4, AH * 4), TGT)
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'bg_' + name + '.blend')); return {}
    sc.render.filepath = os.path.join(OUT, 'bg_' + name + '.png'); bpy.ops.render.render(write_still=True)
    return {'deskBackY': round(proj(sc, co, (0, WALL_Y, 0))[1] / 4, 2)}

if __name__ == '__main__':
    mp = os.path.join(OUT, 'meta.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {'props': {}, 'bgs': {}}
    if WHAT in ('all', 'bg'):
        for n in BGS:
            if ONLY and n not in ONLY: continue
            meta['bgs'][n] = render_bg(n); print('BG', n, flush=True); json.dump(meta, open(mp, 'w'), indent=0)
    if WHAT in ('all', 'props'):
        for n in P:
            if ONLY and n not in ONLY: continue
            for f in range(PTS[n].get('frames', 1)):
                r = render_prop(n, f)
                if r: meta['props'][n + ('' if f == 0 else '_f%d' % f)] = r
                print('PROP', n, f, flush=True); json.dump(meta, open(mp, 'w'), indent=0)
