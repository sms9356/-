# 구내식당 배식(cafe) 무대 — 배경(벽·창·칠판·배식대·벨트·테이블·식판), 앞 난간 레이어, 배식 도구 4종
# 실행: blender -b --python cafe_scene.py -- <출력 폴더>
import bpy, bmesh, math, sys, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene')
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
os.makedirs(OUT, exist_ok=True); rad = math.radians
ONLY = set(ARGS[1:])

def C(h, k=1.):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4) * k for x in v)
_mc = {}
def M(col, rough=.5, metal=0., coat=0., emit=0., img=None, bump=0., bscale=30., trans=0., alpha=1.):
    k = (col, rough, metal, coat, emit, img, bump, bscale, trans, alpha)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('m%d' % len(_mc)); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*C(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if img:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); t.interpolation = 'Closest' if img != 'window.png' else 'Linear'
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    elif emit: b.inputs['Emission Color'].default_value = (*C(col), 1); b.inputs['Emission Strength'].default_value = emit
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = bscale; nz.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mc[k] = m; return m

def WOOD(c1='#b98250', c2='#8a5a32', scale=3.):
    k = ('wood', c1, c2, scale)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .55
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale * .08, scale * 3., scale * .5)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.; nz.inputs['Detail'].default_value = 8; nz.inputs['Distortion'].default_value = .4
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*C(c2), 1); cr.color_ramp.elements[1].color = (*C(c1), 1); cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[1].position = .7
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    _mc[k] = m; return m

def CHECK(c1, c2, scale):
    m = bpy.data.materials.new('chk'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .8
    tc = nt.nodes.new('ShaderNodeTexCoord'); ch = nt.nodes.new('ShaderNodeTexChecker'); ch.inputs['Scale'].default_value = scale
    ch.inputs['Color1'].default_value = (*C(c1), 1); ch.inputs['Color2'].default_value = (*C(c2), 1)
    nt.links.new(tc.outputs['UV'], ch.inputs['Vector']); nt.links.new(ch.outputs['Color'], b.inputs['Base Color']); return m

STEEL = lambda: M('#d6dae0', .22, 1.)
STEEL_B = lambda: M('#c4c9d0', .38, 1., bump=.03, bscale=300)

def link(o): bpy.context.collection.objects.link(o); return o
def prim(kind, m=None, loc=(0, 0, 0), rot=(0, 0, 0), sc=None, **kw):
    getattr(bpy.ops.mesh, 'primitive_%s_add' % kind)(**kw); o = bpy.context.object; o.location = loc; o.rotation_euler = [rad(a) for a in rot]
    if sc: o.scale = sc
    if m: o.data.materials.append(m)
    return o
def box(w, d, h, m, loc, bev=.02, rot=(0, 0, 0)):
    o = prim('cube', m, (loc[0], loc[1], loc[2] + h / 2), rot, size=1); o.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: md = o.modifiers.new('b', 'BEVEL'); md.width = bev; md.segments = 3
    return o
def cyl(r, h, m, loc, rot=(0, 0, 0), v=32):
    o = prim('cylinder', m, (loc[0], loc[1], loc[2]), rot, vertices=v, radius=r, depth=h); return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def apply_mods(o):
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

def rrect_solid(w, d, h, r, m, loc=(0, 0, 0), seg=6):
    pts = []
    for cx, cy, a0 in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)]:
        for i in range(seg + 1): a = rad(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in pts]; f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.z += h
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('rr'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('rr', me)); o.location = loc
    if m: o.data.materials.append(m)
    return o

def cut(o, cutter):
    b = o.modifiers.new('x', 'BOOLEAN'); b.object = cutter; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; apply_mods(o); bpy.data.objects.remove(cutter)

# ---------------- 장면 공통 ----------------
K = 38.6; ELEV = 50; W, H = 852, 548; SCALE = float(os.environ.get('CAFE_SCALE', 1.5))
TRAY_S = 2.3; TRAY_C = (0., -3.25, -3.2)   # 식판 중심(테이블 위)
BELT_Y = (.0, 1.85); BELT_CY = .92

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mc.clear(); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('CAFE_SPP', 64)); sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#f3dcc0'), 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .55
    return sc

def camera(sc, ortho, res, tgt=(0, 0, 0)):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = ortho; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = rad(ELEV); d = 40; co.location = (tgt[0], tgt[1] - d * math.cos(e), tgt[2] + d * math.sin(e)); co.rotation_euler = (rad(90 - ELEV), 0, 0)
    cam.clip_end = 200; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; return co

def area(loc, power, size, col, tgt=(0, 0, 0)):
    bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object; L.data.energy = power; L.data.size = size; L.data.color = col
    L.rotation_euler = (Vector(tgt) - L.location).to_track_quat('-Z', 'Y').to_euler(); return L

def point(loc, power, col, r=.3):
    bpy.ops.object.light_add(type='POINT', location=loc); L = bpy.context.object; L.data.energy = power; L.data.color = col; L.data.shadow_soft_size = r; return L

def tray():
    """5칸 스테인리스 식판(위 3칸 반찬, 아래 왼쪽 밥, 아래 오른쪽 둥근 국) — 식판 단위로 만들고 TRAY_S배"""
    T = rrect_solid(3.7, 2.4, .18, .26, STEEL_B())
    wells = []
    for x in (-1.19, 0, 1.19): wells.append(rrect_solid(1.08, .82, .3, .14, None, (x, .62, .04)))
    wells.append(rrect_solid(1.95, 1.18, .3, .18, None, (-.62, -.52, .04)))
    c = cyl(.62, .3, None, (1.1, -.52, .19), v=64); wells.append(c)
    for wobj in wells: cut(T, wobj)
    md = T.modifiers.new('b', 'BEVEL'); md.width = .025; md.segments = 3; md.limit_method = 'ANGLE'; smooth(T)
    T.scale = (TRAY_S,) * 3; T.location = TRAY_C
    return T

SLOTS = {'side0': (-1.19, .62), 'side1': (0, .62), 'side2': (1.19, .62), 'rice': (-.62, -.52), 'soup': (1.1, -.52)}

def build_bg(sc):
    # 벽(뒤) — 따뜻한 크림색 + 아래 징두리 나무판
    box(30, .3, 9, M('#efe1c8', .8, bump=.05, bscale=60), (0, 4.4, -1), 0)
    box(30, .25, 1.6, WOOD('#a8743e', '#7a4e2a', 2.), (0, 4.2, -.2), .02)
    # 창문 3개(노을 도시) + 창틀
    for x in (-1.6, 3.3, 8.2):
        f = box(4.3, .2, 3.4, M('#f6efe2', .5), (x, 4.2, 1.6), .03)
        g = prim('plane', M('#ffffff', .3, emit=1.6, img='window.png'), (x, 4.08, 3.3), (90, 0, 0), size=1); g.scale = (3.9, 3.0, 1)
        box(.08, .1, 3.0, M('#f6efe2', .5), (x, 4.0, 1.8), .01); box(3.9, .1, .08, M('#f6efe2', .5), (x, 4.0, 3.25), .01)
    # 칠판(지력상사 사내식당) — 앞으로 기울여 걸기
    sg = prim('plane', M('#ffffff', .6, img='sign.png'), (-8.35, 3.95, 3.15), (90 - 24, 0, 0), size=1); sg.scale = (3.6, 2.25, 1)
    box(3.85, .12, 2.5, WOOD('#7a4e2a', '#5a361e', 3.), (-8.35, 4.08, 1.95), .03, rot=(-24, 0, 0))
    # 주간 식단표(오른쪽 벽)
    mb = prim('plane', M('#ffffff', .6, img='menu_board.png'), (12.2, 3.95, 2.6), (90 - 18, 0, 0), size=1); mb.scale = (2.1, 2.8, 1)
    # 펜던트 조명 2개
    for x in (-5.4, 5.6):
        cyl(.015, 4, M('#222222', .5), (x, 2.4, 8.2))
        sh = prim('cone', M('#2e3a46', .35, .6), (x, 2.4, 5.9), (0, 0, 0), vertices=40, radius1=.75, radius2=.16, depth=.6); smooth(sh)
        prim('uv_sphere', M('#fff3d0', .2, emit=14), (x, 2.4, 5.6), segments=24, ring_count=12, radius=.22)
        point((x, 2.4, 5.3), 380, (1, .86, .62), .4)
    # 뒤 선반: 식판 더미·밥솥·화분
    box(30, 1.8, .9, M('#cfd4da', .35, .8), (0, 3.2, -.9), .02)
    for x, n in ((-10.3, 9), (-9.1, 7)):
        for i in range(n): box(1.05, 1.4, .07, STEEL(), (x, 3.2, i * .09), .02)
    rc = cyl(.7, 1.0, M('#e8e3da', .3, coat=.4), (10.4, 3.2, .5), v=48); smooth(rc); cyl(.72, .12, M('#c23a2a', .3, coat=.4), (10.4, 3.2, 1.05), v=48)
    pot = cyl(.42, .7, M('#c9a27a', .6), (-6.6, 3.3, .35)); smooth(pot)
    for i in range(14):
        a = i * 2.4; lf = prim('uv_sphere', M('#3f8a3a', .5, coat=.2), (-6.6 + .35 * math.cos(a), 3.3 + .3 * math.sin(a), 1.0 + (i % 5) * .22), (0, 30 * math.cos(a), a * 57), segments=12, ring_count=6, radius=.32)
        lf.scale = (1.4, .5, .18); smooth(lf)
    # 배식대: 스테인리스 본체 + 벨트(어두운 고무) + 뒤 가림판 + 위 열등 바
    box(30, 2.4, .12, STEEL_B(), (0, 1.0, -.12), .02)
    box(30, BELT_Y[1] - BELT_Y[0], .04, M('#4a505a', .75), (0, (BELT_Y[0] + BELT_Y[1]) / 2, -.03), 0)
    box(30, .25, .5, STEEL(), (0, 2.25, -.1), .03)
    box(30, .6, .12, STEEL(), (0, 1.25, 3.3), .03)
    for x in range(-10, 12, 3):
        prim('cylinder', M('#fff2c8', .2, emit=10), (x, 1.25, 3.26), vertices=24, radius=.22, depth=.04)
        point((x, 1.15, 3.0), 55, (1, .85, .6), .2)
    for x in (-11.5, 11.5): cyl(.06, 3.4, STEEL(), (x, 1.5, 1.6))
    # 배식대 앞면(아래로 내려가는 판) + 앞 턱
    box(30, .12, 3.0, WOOD('#d9b384', '#b98a58', 2.5), (0, -.25, -3.05), .01)
    for x in range(-12, 13, 3): box(.06, .05, 2.6, M('#8a5e36', .6), (x + 1.5, -.33, -2.85), .01)
    box(30, .06, .12, STEEL(), (0, -.34, -1.1), .01); box(30, .06, .12, STEEL(), (0, -.34, -3.0), .01)
    box(30, .3, .14, STEEL(), (0, -.15, -.12), .03)
    # 테이블 + 체크 매트
    box(30, 9, .25, WOOD('#c99a62', '#a87442', 2.2), (0, -4.8, -3.45), .04)
    mat = prim('plane', CHECK('#f4f2ec', '#6f8fc8', 14), (0, -3.3, -3.195), size=1); mat.scale = (10.6, 6.6, 1)
    tray()

def build_front(sc):
    """앞 난간 — 벨트 위 반찬 통 아래쪽을 살짝 가리는 앞 레이어"""
    box(30, .3, .14, STEEL(), (0, -.15, -.12), .03)
    r = cyl(.055, 30, STEEL(), (0, -.05, .42), (0, 90, 0)); smooth(r)
    for x in (-11.2, -5.6, 0, 5.6, 11.2): cyl(.04, .55, STEEL(), (x, -.05, .15))

def lights(sc):
    area((-12, -6, 14), 2600, 10, (1, .9, .76), (0, 0, -1)); area((12, -10, 8), 700, 12, (.86, .9, 1), (0, -2, -2)); area((0, 8, 10), 600, 10, (1, .95, .88), (0, 0, 0))

def px(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x * W, 2), round((1 - v.y) * H, 2)]

def render(sc, path):
    if os.environ.get('CAFE_SAVE_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, os.path.basename(path).replace('.png', '.blend'))); return
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)

meta = {'K': K, 'elev': ELEV, 'W': W, 'H': H, 'scale': SCALE, 'traySc': TRAY_S}
if not ONLY or 'bg' in ONLY:
    sc = reset(); co = camera(sc, W / K, (int(W * SCALE), int(H * SCALE))); build_bg(sc); lights(sc); render(sc, os.path.join(OUT, 'bg.png'))
    meta['belt'] = {'top': px(sc, co, (0, BELT_Y[1], 0))[1], 'bot': px(sc, co, (0, BELT_Y[0], 0))[1], 'cy': px(sc, co, (0, BELT_CY, 0))[1]}
    meta['slots'] = {k: px(sc, co, (TRAY_C[0] + x * TRAY_S, TRAY_C[1] + y * TRAY_S, TRAY_C[2] + .04 * TRAY_S)) for k, (x, y) in SLOTS.items()}
    meta['trayC'] = px(sc, co, TRAY_C)
    meta['label_y'] = px(sc, co, (0, -.25, -.4))[1]
if not ONLY or 'front' in ONLY:
    sc = reset(); co = camera(sc, W / K, (int(W * SCALE), int(H * SCALE))); build_front(sc); lights(sc); render(sc, os.path.join(OUT, 'front.png'))

# ---------------- 배식 도구(주걱·국자·집게·숟가락) ----------------
def utensil(kind):
    o = []
    if kind == 'paddle':
        b = prim('uv_sphere', M('#f4f1ea', .3, coat=.4), (0, .25, 0), segments=32, ring_count=16, radius=.32); b.scale = (1, 1.25, .09); smooth(b); o.append(b)
        hd = cyl(.06, 1.3, M('#f4f1ea', .3, coat=.4), (0, -.6, .12), (90 - 8, 0, 0)); o.append(hd)
    elif kind == 'ladle':
        bw = prim('uv_sphere', STEEL(), (0, .3, .0), segments=40, ring_count=20, radius=.34); bw.scale = (1, 1, .7); smooth(bw)
        ins = prim('uv_sphere', None, (0, .3, .2), segments=40, ring_count=20, radius=.31); ins.scale = (1, 1, .7); cut(bw, ins); smooth(bw)
        hd = cyl(.035, 1.6, STEEL(), (0, -.6, .55), (90 - 30, 0, 0)); smooth(hd)
    elif kind == 'tongs':
        for s in (-1, 1):
            a = box(.09, 1.5, .03, STEEL(), (s * .1, -.1, .1), .01, rot=(0, 0, s * 4))
            t = box(.16, .22, .03, STEEL(), (s * .14, .66, .1), .01, rot=(0, 0, s * 4))
        cyl(.07, .3, M('#2a2f38', .5), (0, -.85, .1), (0, 90, 0))
    elif kind == 'spoon':
        b = prim('uv_sphere', STEEL(), (0, .45, 0), segments=32, ring_count=16, radius=.2); b.scale = (1, 1.4, .25); smooth(b)
        hd = box(.08, 1.1, .03, STEEL(), (0, -.3, .04), .015)

if not ONLY or 'ut' in ONLY:
    meta['ut'] = {}
    for kind in ('paddle', 'ladle', 'tongs', 'spoon'):
        sc = reset(); co = camera(sc, 2.4, (180, 180)); utensil(kind); lights(sc)
        for o in bpy.data.objects:
            if o.type == 'MESH': o.rotation_euler.z += rad(-35)
        render(sc, os.path.join(OUT, 'ut_%s.png' % kind)); meta['ut'][kind] = {'ppu': 180 / 2.4}
mp = os.path.join(OUT, 'meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}
old.update(meta); json.dump(old, open(mp, 'w'), indent=1)
print('SCENE_OK', json.dumps(meta))
