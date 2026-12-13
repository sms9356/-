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

