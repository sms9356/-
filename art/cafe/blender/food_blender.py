# 구내식당 배식(cafe) 음식 80종 — Blender 배경 모드 절차적 모델링 + 3가지 렌더
#   pan  : 배식대 스테인리스 용기(국은 국통)에 담긴 여러 인분
#   icon : 식권용 작은 그릇(밥·국은 공기, 반찬은 접시)
#   tray : 식판 칸에 들어갈 1인분(그릇 없음, 접촉 그림자 포함)
# 실행: blender -b --python food_blender.py -- <출력 폴더> [ID ...] [--modes pan,icon,tray]
import bpy, bmesh, math, sys, os, json, random, time
from mathutils import Vector, Matrix, noise
from bpy_extras.object_utils import world_to_camera_view

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
MODES = ['pan', 'icon', 'tray']
if '--modes' in ARGS: i = ARGS.index('--modes'); MODES = ARGS[i + 1].split(','); ARGS = ARGS[:i] + ARGS[i + 2:]
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render')
ONLY = set(ARGS[1:])
for m in ('pan', 'icon', 'tray'): os.makedirs(os.path.join(OUT, m), exist_ok=True)
rad = math.radians; R = random.Random(1)

def C(h, k=1.):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4) * k for x in v)

# ---------------- 재질 ----------------
_mc = {}
def M(col, rough=.5, metal=0., coat=0., sss=0., bump=0., bscale=40., trans=0., emit=0., key=None):
    col = C(col) if isinstance(col, str) else col
    k = key or (col, rough, metal, coat, sss, bump, bscale, trans, emit)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('m%d' % len(_mc)); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .08, .05)
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = bscale; nz.inputs['Detail'].default_value = 8
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mc[k] = m; return m

def VARI(c1, c2, rough=.4, coat=0., scale=6., sss=0., bump=0., key=None):
    """두 색 사이를 노이즈로 섞음(구운 자국·양념 얼룩)"""
    k = key or ('V', c1, c2, rough, coat, scale, sss, bump)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('v%d' % len(_mc)); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if sss: b.inputs['Subsurface Weight'].default_value = sss
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 6
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*C(c1), 1); cr.color_ramp.elements[1].color = (*C(c2), 1)
    cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .65
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; nz2 = nt.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = scale * 9
        nt.links.new(tc.outputs['Object'], nz2.inputs['Vector']); nt.links.new(nz2.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mc[k] = m; return m

STEEL = lambda: M('#d4d8dd', .24, 1.)
STEEL2 = lambda: M('#b9bec6', .34, 1.)
CERAMIC = lambda: M('#f7f6f1', .18, coat=.6)
BROWNBOWL = lambda: M('#6b4a34', .28, coat=.5)

# ---------------- 형태 도우미 ----------------
NEW = []
def link(o): bpy.context.collection.objects.link(o); NEW.append(o); return o

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o

def mesh_from(bm, name='o'):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(bpy.data.objects.new(name, me))

def put(o, loc=(0, 0, 0), rot=(0, 0, 0), m=None, sc=None):
    o.location = loc; o.rotation_euler = [rad(a) for a in rot]
    if sc: o.scale = sc
    if m is not None:
        o.data.materials.clear(); o.data.materials.append(m)
    return o

def prim(kind, **kw):
    getattr(bpy.ops.mesh, 'primitive_%s_add' % kind)(**kw); o = bpy.context.object; bpy.context.collection.objects.unlink(o); return link(o)

def displace(o, amt, freq, seed=0):
    off = Vector((seed * 7.1, seed * 3.3, seed * 5.7))
    for v in o.data.vertices:
        n = v.co.normalized() if v.co.length > 1e-6 else Vector((0, 0, 1))
        v.co += n * amt * noise.noise(v.co * freq + off)
    return o

def lump(s, m, sq=(1, 1, .7), amt=.25, seed=None, sub=2):
    """불규칙한 덩어리(고기·감자·튀김)"""
    o = prim('ico_sphere', subdivisions=sub, radius=s)
    for v in o.data.vertices: v.co.x *= sq[0]; v.co.y *= sq[1]; v.co.z *= sq[2]
    displace(o, s * amt, 2.2 / s, R.random() * 100 if seed is None else seed)
    return put(smooth(o), m=m)

def cube(sx, sy, sz, m, bev=.25):
    o = prim('cube', size=1)
    for v in o.data.vertices: v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(sx, sy, sz) * bev; md.segments = 3
    return put(o, m=m)

def cylp(r, L, m, v=20, r2=None):
    o = prim('cylinder', vertices=v, radius=r, depth=L) if r2 is None else prim('cone', vertices=v, radius1=r, radius2=r2, depth=L)
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(r, L) * .2; md.segments = 2
    return put(smooth(o), m=m)

def ell(rx, ry, rz, m, seg=20):
    o = prim('uv_sphere', segments=seg, ring_count=seg // 2, radius=1)
    for v in o.data.vertices: v.co.x *= rx; v.co.y *= ry; v.co.z *= rz
    return put(smooth(o), m=m)

def sheet(w, d, m, wave=.06, t=.012, res=6, curl=0.):
    """얇은 판(불고기·배추잎·상추): 물결 + 두께"""
    o = prim('grid', x_subdivisions=res, y_subdivisions=res, size=1)
    sd = R.random() * 50
    for v in o.data.vertices:
        x, y = v.co.x * w, v.co.y * d
        v.co.x, v.co.y = x, y; v.co.z = wave * noise.noise(Vector((x * 3, y * 3, sd))) + curl * (x * x) / max(w * w, 1e-4)
    md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = t; md.offset = 0
    return put(smooth(o), m=m)

def strand(L, r, m, curl=.35, droop=.0):
    """나물·면·채: 굽은 가닥"""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 2; cu.resolution_u = 6; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); n = 5; sp.points.add(n - 1); a = R.uniform(0, 6.28); z = 0
    pts = []
    for i in range(n):
        t = i / (n - 1) - .5; a += R.uniform(-curl, curl) * 2
        pts.append((t * L * math.cos(a * .3), t * L * math.sin(a * .3) + R.uniform(-curl, curl) * L * .15, R.uniform(-.3, .3) * r * 6 - droop * (t * t)))
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    sp.order_u = 3; sp.use_endpoint_u = True
    o = link(bpy.data.objects.new('s', cu)); o.data.materials.append(m); return o

def ringp(R_, r, m, sq=(1, 1, 1)):
    o = prim('torus', major_radius=R_, minor_radius=r, major_segments=24, minor_segments=8)
    for v in o.data.vertices: v.co.x *= sq[0]; v.co.y *= sq[1]; v.co.z *= sq[2]
    return put(smooth(o), m=m)

def lathe(prof, m, seg=56, loc=(0, 0, 0)):
    """반지름-높이 윤곽을 돌려 만든 그릇(바깥→테두리→안쪽 순서의 닫힌 윤곽)"""
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=seg, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_from(bm, 'lathe'); return put(smooth(o), loc, m=m)

def rrect_solid(w, d, h, r, m, loc=(0, 0, 0), seg=6):
    pts = []
    for cx, cy, a0 in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)]:
        for i in range(seg + 1): a = rad(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in pts]; f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.z += h
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return put(mesh_from(bm, 'rr'), loc, m=m)

def apply_all(o):
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

def hotel_pan(w=2.7, d=1.75, h=.55):
    """스테인리스 배식 용기(테두리 있는 사각 팬)"""
    o = rrect_solid(w, d, h, .16, STEEL()); i = rrect_solid(w - .1, d - .1, h, .12, None, (0, 0, .05))
    b = o.modifiers.new('x', 'BOOLEAN'); b.object = i; b.operation = 'DIFFERENCE'; apply_all(o); bpy.data.objects.remove(i)
    rim = rrect_solid(w + .16, d + .16, .04, .22, STEEL(), (0, 0, h - .04)); ri = rrect_solid(w - .06, d - .06, .1, .14, None, (0, 0, h - .06))
    b = rim.modifiers.new('x', 'BOOLEAN'); b.object = ri; b.operation = 'DIFFERENCE'; apply_all(rim); bpy.data.objects.remove(ri)
    for x in (o, rim):
        md = x.modifiers.new('bv', 'BEVEL'); md.width = .015; md.segments = 2; md.limit_method = 'ANGLE'
        smooth(x)
        try: x.data.set_sharp_from_angle(angle=rad(40))
        except Exception: pass
    return o

def soup_pot(r=1.0, h=.75):
    lathe([(r, 0), (r, h), (r + .07, h + .02), (r + .07, h + .06), (r - .04, h + .06), (r - .04, .06), (0, .06), (0, 0)], STEEL())
    for s in (-1, 1): ringp(.13, .03, STEEL(), (1, 1, 1)).location = (s * (r + .1), 0, h - .1); NEW[-1].rotation_euler = (rad(90), 0, rad(90))

def bowl(r=.55, h=.5, m=None):
    m = m or CERAMIC()
    lathe([(r * .55, 0), (r * .62, .03), (r * .9, h * .45), (r, h), (r - .03, h + .01), (r - .06, h * .95), (r * .84, h * .45), (r * .48, .08), (0, .08), (0, 0)], m)

def plate(r=.75, h=.16, m=None):
    m = m or CERAMIC()
    lathe([(r * .62, 0), (r * .7, .02), (r * .92, h * .7), (r, h), (r - .03, h + .01), (r - .07, h * .75), (r * .7, .06), (0, .06), (0, 0)], m)

# ---------------- 담는 공간(footprint) ----------------
class FP:
    def __init__(s, shape, w, d, z0, h): s.shape, s.w, s.d, s.z0, s.h = shape, w, d, z0, h
    def sample(s, margin=0.):
        for _ in range(200):
            x, y = R.uniform(-.5, .5) * (s.w - margin), R.uniform(-.5, .5) * (s.d - margin)
            if s.shape != 'round' or (2 * x / (s.w - margin)) ** 2 + (2 * y / (s.d - margin)) ** 2 <= 1: return x, y
        return 0., 0.
    def heap(s, x, y):
        if s.shape == 'round': r2 = (2 * x / s.w) ** 2 + (2 * y / s.d) ** 2; return s.h * max(0., 1 - r2) ** .7
        a = max(0., 1 - (2 * x / s.w) ** 4) ** .5; b = max(0., 1 - (2 * y / s.d) ** 4) ** .5; return s.h * a * b
    @property
    def area(s): return s.w * s.d * (math.pi / 4 if s.shape == 'round' else 1)

def mound(fp, m, lift=1., rough=.03, res=28, edge=.02):
    """담긴 바탕 더미(밥·양념·볶음 바닥) — 담는 공간 모양을 따름"""
    bm = bmesh.new(); grid = {}
    for i in range(res + 1):
        for j in range(res + 1):
            u, v = i / res - .5, j / res - .5; x, y = u * (fp.w - edge), v * (fp.d - edge)
            if fp.shape == 'round':
                rr = max(abs(u), abs(v)) * 2; ang = math.atan2(v, u); x = math.cos(ang) * rr * (fp.w - edge) / 2; y = math.sin(ang) * rr * (fp.d - edge) / 2
            z = fp.z0 + fp.heap(x, y) * lift + rough * noise.noise(Vector((x * 4, y * 4, 1.7)))
            grid[i, j] = bm.verts.new((x, y, z))
    for i in range(res):
        for j in range(res): bm.faces.new([grid[i, j], grid[i + 1, j], grid[i + 1, j + 1], grid[i, j + 1]])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    o = mesh_from(bm, 'mound'); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .04; return put(smooth(o), m=m)

def scatter_on(o, n, maker, size, tilt=40, sink=.3):
    """물체 표면 위에 작은 것(밥알·깨·파·고춧가루)을 뿌림 — 같은 메시 공유로 가벼움"""
    me = o.data; mw = o.matrix_world; polys = [p for p in me.polygons if (mw.to_3x3() @ p.normal).z > .25]
    if not polys: return
    areas = [p.area for p in polys]; tot = sum(areas); proto = maker()
    proto_me = proto.data; bpy.data.objects.remove(proto); NEW.remove(proto)
    for k in range(n):
        r = R.random() * tot; acc = 0
        for p, a in zip(polys, areas):
            acc += a
            if acc >= r: break
        vs = [me.vertices[i].co for i in p.vertices]; w = [R.random() for _ in vs]; s = sum(w)
        pt = sum((v * (wi / s) for v, wi in zip(vs, w)), Vector()); nrm = (mw.to_3x3() @ p.normal).normalized()
        ob = link(bpy.data.objects.new('g', proto_me)); ob.location = mw @ pt + nrm * .012 * (1 - sink)
        ob.rotation_euler = (rad(R.uniform(-tilt, tilt)), rad(R.uniform(-tilt, tilt)), R.uniform(0, 6.28)); sc = R.uniform(.8, 1.2) * size; ob.scale = (sc, sc, sc)

CUR_MODE = ['']
def pile(fp, makers, n, zj=(.55, 1.0), tilt=30, margin=.1, sink=0.):
    """조각들을 담는 공간 안에 쌓음. makers: [(함수, 가중치)]"""
    tot = sum(w for _, w in makers); out = []
    if CUR_MODE[0] == 'tray': n = int(n * 1.6)
    for k in range(n):
        r = R.random() * tot; acc = 0
        for f, w in makers:
            acc += w
            if acc >= r: break
        x, y = fp.sample(margin); o = f(); z = fp.z0 + fp.heap(x, y) * R.uniform(*zj) - sink
        o.location = (x, y, z); o.rotation_euler = (rad(R.uniform(-tilt, tilt)), rad(R.uniform(-tilt, tilt)), R.uniform(0, 6.28)); out.append(o)
    return out

def arrange(fp, maker, pw, pd, overlap=.25, tilt=6, lift=.0, yaw=0.):
    """평평한 것(생선·돈가스·두부·계란말이)을 겹쳐 놓기"""
    nx = max(1, int((fp.w - .05) / (pw * (1 - overlap)))); ny = max(1, int((fp.d - .05) / (pd * (1 - overlap))))
    sx = (fp.w - pw) / max(1, nx - 1) if nx > 1 else 0; sy = (fp.d - pd) / max(1, ny - 1) if ny > 1 else 0
    out = []
    for j in range(ny):
        for i in range(nx):
            x = -((nx - 1) * sx) / 2 + i * sx + R.uniform(-.03, .03); y = ((ny - 1) * sy) / 2 - j * sy + R.uniform(-.03, .03)
            if fp.shape == 'round' and (2 * x / fp.w) ** 2 + (2 * y / fp.d) ** 2 > 1: continue
            o = maker(); o.location = (x, y, fp.z0 + lift + (ny - j) * .02 + i * .012)
            o.rotation_euler = (rad(R.uniform(-tilt, tilt)), rad(R.uniform(-tilt, tilt)), rad(yaw + R.uniform(-8, 8))); out.append(o)
    return out

def liquid(fp, col, rough=.06, sss=.0, level=0.):
    o = prim('cylinder', vertices=64, radius=1, depth=.02)
    for v in o.data.vertices: v.co.x *= fp.w / 2 * .985; v.co.y *= fp.d / 2 * .985
    o.location = (0, 0, fp.z0 + level); return put(smooth(o), (0, 0, fp.z0 + level), m=M(col, rough, coat=.9, sss=sss))

# ---------------- 재료 조각(공용) ----------------
def SES(): return ell(.022, .012, .006, M('#efe0b8', .5))
def SESB(): return ell(.022, .012, .006, M('#2a2420', .5))
def SCAL(): o = cylp(.03, .025, M('#5fae3c', .45, coat=.3), v=10); return o
def CHILI(): return cube(.035, .02, .004, M('#c22a16', .5), .1)
def GRAIN(col): return lambda: ell(.034, .016, .016, M(col, .45, sss=.35, coat=.15), seg=8)
def CARROT(s=.06): return cube(s, s, s * .8, M('#e8752a', .35, coat=.3))
def PEA(): return ell(.035, .035, .035, M('#6cb33f', .3, coat=.3), seg=10)
def ONION(): return sheet(.16, .05, M('#f1e6c8', .3, sss=.4, coat=.3), .01, .01, 3, curl=.4)
def GPEPPER(): return sheet(.12, .06, M('#3f8f2a', .3, coat=.4), .01, .015, 3, curl=.3)
def RPEPPER(): return sheet(.1, .05, M('#c8251c', .3, coat=.4), .01, .015, 3, curl=.3)
def TOFU(s=.14): return cube(s, s, s * .8, M('#f2ece0', .5, sss=.4), .12)
def POTATO(s=.12): return lump(s, VARI('#e6c56e', '#d9a94a', .45, sss=.2), (1, 1, .85), .12)
def ZUCC(): return cylp(.08, .04, VARI('#e5edb0', '#5f9a3a', .4, scale=3), v=16)

RED_SAUCE = lambda: VARI('#a8241a', '#d0461f', .28, coat=.6, scale=8)
SOY = lambda: VARI('#5a3216', '#7a4a22', .25, coat=.6, scale=8)

# ---------------- 음식 80종 ----------------
def rice_base(fp, col, mix=(), mode='', bump=.2):
    b = mound(fp, M(col, .55, sss=.3, bump=bump, bscale=90), rough=.03)
    if True:
        n = int(fp.area * {'tray': 520, 'icon': 380}.get(mode, 330))
        scatter_on(b, n, GRAIN(col), 1., tilt=70, sink=.5)
        for c2, frac in mix: scatter_on(b, int(n * frac), GRAIN(c2), 1., tilt=70, sink=.45)
    return b

def R001(fp, mode): rice_base(fp, '#f7f5ee', mode=mode)
def R002(fp, mode): rice_base(fp, '#eee7da', [('#6b3b5a', .22), ('#b98a54', .15)], mode, bump=.3) if True else None
def R003(fp, mode): rice_base(fp, '#d9c39a', [('#b98a54', .3)], mode, bump=.3)
def R004(fp, mode): rice_base(fp, '#8a5a8a', [('#5a2e5a', .3)], mode, bump=.3)
def R005(fp, mode): rice_base(fp, '#e8dcc0', [('#c9a874', .3)], mode, bump=.3)
def R006(fp, mode):
    b = rice_base(fp, '#f0d88a', [('#e9c35a', .25)], mode)
    pile(fp, [(CARROT, 3), (PEA, 3), (lambda: cube(.07, .06, .02, M('#f5d23c', .4, coat=.2), .3), 3), (lambda: cube(.06, .06, .04, M('#e7a1a0', .4, coat=.3)), 1)], int(fp.area * 26), (.92, 1.02), sink=.01)
def R007(fp, mode):
    b = rice_base(fp, '#d8613a', [('#b8401f', .3)], mode)
    pile(fp, [(lambda: sheet(.1, .07, M('#c13a1f', .3, coat=.5), .01, .012, 3), 3), (lambda: cube(.06, .06, .04, M('#e7a1a0', .4, coat=.3)), 1)], int(fp.area * 22), (.92, 1.02))
    if fp.w > .5:
        e = ell(.32 * min(1, fp.w / 1.2), .3 * min(1, fp.w / 1.2), .04, M('#fbfaf5', .3, sss=.3)); e.location = (.05 * fp.w, 0, fp.z0 + fp.h * .95)
        y = ell(.11 * min(1, fp.w / 1.2), .11 * min(1, fp.w / 1.2), .06, M('#f2a41c', .15, coat=.6)); y.location = (.05 * fp.w, 0, fp.z0 + fp.h * .95 + .03)
def R008(fp, mode):
    half = FP(fp.shape, fp.w * .55, fp.d, fp.z0, fp.h); b = mound(half, M('#f7f5ee', .55, sss=.3, bump=.2, bscale=90)); b.location.x = -fp.w * .22
    scatter_on(b, int(half.area * (420 if mode != 'pan' else 330)), GRAIN('#f7f5ee'), 1., 70, .5)
    cur = FP(fp.shape, fp.w * .6, fp.d * .95, fp.z0 - .02, fp.h * .55); s = mound(cur, M('#b9781e', .18, coat=.7), rough=.02); s.location.x = fp.w * .2
    for o in pile(cur, [(lambda: POTATO(.09), 3), (lambda: CARROT(.08), 2), (lambda: lump(.06, M('#7a4a2a', .3, coat=.4)), 1)], int(cur.area * 26), (.85, 1.0)): o.location.x += fp.w * .2
def R009(fp, mode):
    b = rice_base(fp, '#f7f5ee', mode=mode)
    cols = [('#3e8a2c', lambda: strand(.18, .012, M('#2f7a24', .4, coat=.3), .5)), ('#f1e2b4', lambda: strand(.16, .01, M('#f2e6c2', .4, sss=.3), .4)),
            ('#e8752a', lambda: strand(.16, .012, M('#e8752a', .35, coat=.3), .2)), ('#6a3f22', lambda: strand(.18, .013, M('#5a3a22', .4, coat=.3), .5)), ('#b5482c', lambda: lump(.05, RED_SAUCE()))]
    for k, (c, mk) in enumerate(cols):
        a = 2 * math.pi * k / len(cols)
        for i in range(max(4, int(fp.area * 22))):
            rr = R.uniform(.18, .42); x = math.cos(a + R.uniform(-.45, .45)) * rr * fp.w; y = math.sin(a + R.uniform(-.45, .45)) * rr * fp.d
            o = mk(); o.location = (x, y, fp.z0 + fp.heap(x, y) + .02); o.rotation_euler = (0, 0, R.uniform(0, 6.28))
    s = min(1, fp.w / 1.2)
    ell(.18 * s, .17 * s, .03, M('#fbfaf5', .3, sss=.3)).location = (0, 0, fp.z0 + fp.h + .02); ell(.08 * s, .08 * s, .05, M('#f2a41c', .15, coat=.6)).location = (0, 0, fp.z0 + fp.h + .05)
    lump(.07 * s, M('#b3221a', .25, coat=.6), (1, 1, .5)).location = (.12 * s, .1 * s, fp.z0 + fp.h + .03)
def R010(fp, mode):
    half = FP(fp.shape, fp.w * .55, fp.d, fp.z0, fp.h); b = mound(half, M('#f7f5ee', .55, sss=.3, bump=.2, bscale=90)); b.location.x = -fp.w * .22
    scatter_on(b, int(half.area * (420 if mode != 'pan' else 330)), GRAIN('#f7f5ee'), 1., 70, .5)
    cur = FP(fp.shape, fp.w * .6, fp.d * .95, fp.z0 - .02, fp.h * .55); s = mound(cur, M('#2a1a10', .15, coat=.8), rough=.02); s.location.x = fp.w * .2
    for o in pile(cur, [(lambda: lump(.05, M('#3a2414', .2, coat=.8)), 3), (lambda: cube(.06, .06, .05, M('#3a2a18', .2, coat=.8)), 2), (lambda: cube(.05, .05, .03, M('#5c8a2a', .3, coat=.6)), 1)], int(cur.area * 30), (.85, 1.0)): o.location.x += fp.w * .2

def soup(fp, broth, chunks, n, sss=.2, rough=.05, mode=''):
    liquid(fp, broth, rough, sss)
    inner = FP('round', fp.w * .86, fp.d * .86, fp.z0, 0.)
    for o in pile(inner, chunks, int(n * fp.area), (0, 0), tilt=25, margin=.04): o.location.z = fp.z0 + R.uniform(-.015, .015)
def EGGRIB(): return sheet(.14, .05, M('#f7d35a', .5, sss=.3), .015, .008, 4, curl=.6)
def WSEAWEED(): return sheet(.16, .1, M('#1d3a1a', .25, coat=.6), .02, .008, 4, curl=.3)
def SPROUT():
    o = strand(.22, .008, M('#f4efd8', .4, sss=.4), .25); return o
def BEEF(): return sheet(.1, .06, M('#6a3a24', .45, coat=.2), .015, .015, 3)
def RADISH(): return cube(.1, .1, .025, M('#f2efe2', .35, sss=.5), .15)

def S001(fp, mode): soup(fp, '#9c6a32', [(TOFU, 3), (ZUCC, 3), (SCAL, 3), (ONION, 1)], 26, mode=mode)
def S002(fp, mode): soup(fp, '#c23a1a', [(lambda: sheet(.13, .09, M('#c8431f', .3, coat=.5), .02, .012, 3), 4), (TOFU, 2), (lambda: lump(.06, M('#d9a78c', .4)), 2), (SCAL, 2)], 28, mode=mode)
def S003(fp, mode): soup(fp, '#cf3b16', [(lambda: lump(.12, M('#f7f2e6', .45, sss=.5), (1.2, 1, .45), .35), 5), (SCAL, 2), (lambda: ell(.09, .09, .03, M('#f2a41c', .2, coat=.5)), 1)], 18, mode=mode)
def S004(fp, mode): soup(fp, '#a8240f', [(lambda: strand(.18, .012, M('#6a3a24', .45), .5), 4), (lambda: strand(.2, .014, M('#5a3a22', .4, coat=.3), .5), 3), (lambda: strand(.2, .012, M('#4f9a2e', .4), .3), 2)], 36, mode=mode)
def S005(fp, mode): soup(fp, '#6e5434', [(WSEAWEED, 6), (BEEF, 2)], 30, sss=.1, mode=mode)
def S006(fp, mode): soup(fp, '#eee6d2', [(lambda: strand(.16, .015, M('#f4e3c8', .55), .6), 4), (EGGRIB, 3), (SCAL, 2)], 30, sss=.5, rough=.12, mode=mode)
def S007(fp, mode): soup(fp, '#e9d79a', [(EGGRIB, 6), (SCAL, 2)], 32, sss=.3, mode=mode)
def S008(fp, mode): soup(fp, '#5a3a1c', [(lambda: ell(.03, .025, .02, M('#c9a26a', .4)), 6), (TOFU, 2), (SCAL, 1), (ZUCC, 1)], 40, mode=mode)
def S009(fp, mode): soup(fp, '#d9c79c', [(lambda: sheet(.16, .08, M('#c9965a', .5), .02, .02, 3), 4), (RADISH, 2), (SCAL, 1)], 22, sss=.3, mode=mode)
def S010(fp, mode): soup(fp, '#e8e0c4', [(SPROUT, 7), (SCAL, 1)], 40, sss=.3, mode=mode)
def S011(fp, mode): soup(fp, '#c49a5c', [(RADISH, 4), (BEEF, 3), (SCAL, 1)], 26, mode=mode)
def S012(fp, mode): soup(fp, '#dcc99a', [(lambda: cylp(.09, .03, M('#e8cf7a', .4, sss=.2), v=16), 4), (SCAL, 2), (ONION, 1)], 24, sss=.3, mode=mode)
def S013(fp, mode): soup(fp, '#ece6d6', [(lambda: ell(.09, .05, .018, M('#f8f6ee', .35, sss=.5)), 6), (EGGRIB, 2), (lambda: strand(.12, .006, M('#1a1a16', .4), .5), 2)], 30, sss=.5, rough=.12, mode=mode)
def S014(fp, mode): soup(fp, '#d6c08c', [(lambda: lump(.12, M('#f1ebdc', .4, sss=.4), (1.3, 1, .6), .12), 3), (EGGRIB, 2), (SCAL, 1)], 12, sss=.3, mode=mode)
def S015(fp, mode): soup(fp, '#8f6230', [(lambda: sheet(.16, .1, VARI('#d9e6b0', '#7aa84a', .4, scale=4), .02, .01, 3), 5), (TOFU, 1), (SCAL, 1)], 26, mode=mode)

def sauced(fp, base_col, makers, dens, coat=.6, mode='', ses=True, zj=(.6, 1.05)):
    b = mound(fp, VARI(base_col, base_col, .3, coat=coat) if isinstance(base_col, str) else base_col, lift=.75)
    ps = pile(fp, makers, int(fp.area * dens), zj)
    if ses and mode != 'pan':
        for o in ps[:max(1, len(ps) // 3)]:
            if o.type == 'MESH': scatter_on(o, 3, SES if R.random() < .7 else SCAL, 1., 30, .3)
    return ps

def JEYUK(): return sheet(.24, .15, VARI('#7a2210', '#a8381a', .32, coat=.55, scale=7, bump=.3), .04, .03, 5)
def M001(fp, mode): sauced(fp, '#7a2412', [(JEYUK, 7), (lambda: sheet(.2, .06, M('#efe2c0', .3, sss=.4, coat=.3), .01, .012, 3, curl=.4), 2), (lambda: sheet(.14, .04, M('#3f8f2a', .3, coat=.4), .01, .015, 3, curl=.3), 1)], 34, mode=mode)
def M002(fp, mode): sauced(fp, '#5a3216', [(lambda: sheet(.16, .1, VARI('#5a3216', '#7a4a24', .28, coat=.7, scale=10), .03, .02, 4), 7), (ONION, 2), (lambda: strand(.12, .012, M('#e8752a', .35, coat=.3), .2), 1), (SCAL, 1)], 70, mode=mode)
def M003(fp, mode): sauced(fp, '#b8321a', [(lambda: lump(.08, RED_SAUCE(), (1.2, 1, .7)), 5), (lambda: sheet(.14, .1, M('#d9e6b0', .3, coat=.4), .02, .015, 3), 2), (lambda: cylp(.035, .14, M('#f4eedc', .3, sss=.3), v=12), 2), (GPEPPER, 1)], 55, mode=mode)
def M004(fp, mode): sauced(fp, '#4a2a12', [(lambda: lump(.09, SOY(), (1.2, 1, .8)), 4), (lambda: POTATO(.08), 2), (lambda: CARROT(.07), 2), (lambda: strand(.2, .008, M('#3a2414', .2, coat=.7, sss=.3), .5), 2)], 45, mode=mode)
def CUTLET(L=.7, W=.42):
    o = cube(L, W, .09, VARI('#a8601e', '#d9943e', .75, scale=18, bump=1.), .35); return o
def M005(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: CUTLET(.62 * s, .4 * s), .62 * s, .4 * s, .3, 8, .05): pass
    if mode != 'pan':
        pass
    d = mound(FP('round', fp.w * .55, fp.d * .45, fp.z0 + .1, .02), M('#4a200e', .12, coat=.9)); d.location.x = fp.w * .05; d.modifiers[0].thickness = .012
def M006(fp, mode): sauced(fp, M('#dcae62', .6), [(lambda: lump(.09, VARI('#c98a34', '#e8b864', .65, scale=14, bump=.8), (1.1, 1, .8), .35), 1)], 60, ses=False, mode=mode)
def M007(fp, mode):
    ps = sauced(fp, M('#e2a85a', .6), [(lambda: lump(.09, VARI('#c98a34', '#e8b864', .5, scale=14, bump=.7), (1.5, .8, .7), .3), 5), (lambda: sheet(.1, .05, M('#e8752a', .2, coat=.7), .01, .012, 3), 1), (lambda: sheet(.09, .05, M('#3f8f2a', .2, coat=.7), .01, .012, 3), 1)], 55, ses=False, mode=mode)
    g = mound(FP(fp.shape, fp.w * .7, fp.d * .6, fp.z0 + fp.h * .7, .04), M('#d9642a', .05, coat=1., sss=.3)); g.modifiers[0].thickness = .015
def M008(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: lump(.26 * s, VARI('#4a2a16', '#6a3a1e', .35, scale=10, bump=.4), (1.25, 1, .38), .08), .62 * s, .5 * s, .2, 4, .04): pass
    for o in pile(FP(fp.shape, fp.w * .8, fp.d * .7, fp.z0 + fp.h * .5, .02), [(lambda: lump(.05, M('#4a2410', .1, coat=.9), (1.4, 1, .3)), 1)], int(fp.area * 30), (0, 0)): pass
def FISH(L, W, skin):
    o = ell(L / 2, W / 2, .05, VARI(skin, '#6a4a2a', .3, coat=.4, scale=7, bump=.3), 24)
    for v in o.data.vertices:
        if v.co.x > L * .3: v.co.y *= max(.25, 1 - (v.co.x - L * .3) / (L * .3))
    return o
def M009(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: FISH(.8 * s, .3 * s, '#7a8696'), .8 * s, .3 * s, .3, 6, .04, 8): pass
def M010(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: FISH(.72 * s, .3 * s, '#c9c2b2'), .72 * s, .3 * s, .3, 6, .04, 8): pass
def M011(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: cube(.2 * s, .36 * s, .07, VARI('#d6ae78', '#a5713e', .5, scale=9, bump=.3), .35), .2 * s, .36 * s, .35, 10, .03, 20): pass
def M012(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: lump(.2 * s, VARI('#3a2012', '#5a3218', .25, coat=.6, scale=10), (1.25, 1, .4), .06), .5 * s, .4 * s, .25, 4, .04): pass
    if mode != 'pan':
        for o in NEW[-6:]:
            if o.type == 'MESH' and o.name.startswith('Ico'): scatter_on(o, 4, SES, 1., 20, .3)
def M013(fp, mode): sauced(fp, '#b8321a', [(lambda: ringp(.06, .022, RED_SAUCE(), (1.2, 1, 1)), 3), (lambda: strand(.16, .02, RED_SAUCE(), .7), 3), (ONION, 2), (lambda: cube(.1, .05, .02, M('#e8752a', .3, coat=.4)), 1), (GPEPPER, 1)], 60, mode=mode)
def M014(fp, mode): sauced(fp, '#d2361a', [(lambda: cylp(.04, .2, VARI('#e85a2a', '#c43418', .1, coat=.9, sss=.4), v=14), 6), (lambda: cube(.16, .1, .02, M('#c9842e', .2, coat=.8), .2), 2), (SCAL, 1)], 70, coat=.9, ses=False, mode=mode)
def M015(fp, mode):
    s = min(1, fp.w / 1.0)
    for o in arrange(fp, lambda: cube(.34 * s, .26 * s, .12 * s, VARI('#e8c27a', '#c98a3e', .4, scale=6, sss=.3), .2), .34 * s, .26 * s, .25, 8, .04): pass
    pile(FP(fp.shape, fp.w * .7, fp.d * .7, fp.z0 + .14 * s, .02), [(lambda: lump(.04, M('#6a3a1a', .1, coat=.9), (1.4, 1, .3)), 3), (SCAL, 1)], int(fp.area * 20), (0, 0))

def namul(fp, mk, dens, base=None, mode='', ses=True, sauce=None):
    if base: mound(fp, base, lift=.6)
    ps = pile(fp, [(mk, 1)], int(fp.area * dens), (.6, 1.05), tilt=35)
    if mode != 'pan':
        for o in [p for p in ps if p.type == 'CURVE'][:0]: pass
        if ses:
            b = mound(FP(fp.shape, fp.w * .85, fp.d * .85, fp.z0 + fp.h * .9, fp.h * .15), M('#000000', 1), lift=1.); b.hide_render = True
            scatter_on(b, int(fp.area * 60), SES, 1., 40, 0); bpy.data.objects.remove(b); NEW.remove(b)
    return ps
GREEN = lambda c='#2f7a24': M(c, .35, coat=.4)
def V001(fp, mode): namul(fp, lambda: sheet(.12, .05, GREEN('#2c6a1e'), .02, .008, 4, curl=.6), 260, GREEN('#2c5a1a'), mode)
def V002(fp, mode):
    namul(fp, lambda: strand(.24, .009, M('#f2ecd4', .4, sss=.4, coat=.2), .3), 300, M('#e8dcb0', .4), mode)
    pile(fp, [(lambda: ell(.034, .024, .024, M('#f2d24a', .35, sss=.3, coat=.3), 10), 1)], int(fp.area * 90), (.85, 1.1))
def V003(fp, mode): namul(fp, lambda: strand(.24, .014, VARI('#5a3a1e', '#7a5530', .4, coat=.3, scale=12), .4), 260, M('#4a3018', .4, coat=.3), mode)
def V004(fp, mode): namul(fp, lambda: strand(.18, .016, VARI('#f4efe0', '#d8542a', .35, coat=.5, scale=14), .3), 280, M('#d8542a', .3, coat=.5), mode)
def V005(fp, mode): namul(fp, lambda: sheet(.11, .06, GREEN('#3a5a22'), .025, .008, 4, curl=.6), 250, GREEN('#2e4a1a'), mode)
def V006(fp, mode): namul(fp, lambda: strand(.22, .018, M('#1e4a20', .25, coat=.6), .5), 240, M('#17361a', .3, coat=.5), mode)
def V007(fp, mode): namul(fp, lambda: sheet(.12, .07, GREEN('#3f8a2c'), .03, .008, 4, curl=.4), 230, GREEN('#2c6a1e'), mode)
def V008(fp, mode): namul(fp, lambda: strand(.22, .014, VARI('#5a9a2e', '#c8442a', .35, coat=.5, scale=10), .4), 250, M('#b8401f', .3, coat=.5), mode)
def V009(fp, mode):
    mound(fp, M('#b8401f', .3, coat=.5), lift=.5)
    pile(fp, [(lambda: cylp(.075, .025, VARI('#eef2c8', '#3f7a2a', .25, coat=.6, scale=3), v=18), 1)], int(fp.area * 120), (.6, 1.05), tilt=35)
    if mode != 'pan': pile(fp, [(CHILI, 2), (SES, 1)], int(fp.area * 60), (.95, 1.1))
def V010(fp, mode): namul(fp, lambda: strand(.26, .008, VARI('#3f8a2c', '#c8442a', .35, coat=.5, scale=14), .3), 360, M('#b8401f', .3, coat=.5), mode)

def B001(fp, mode): sauced(fp, '#7a4a22', [(lambda: POTATO(.075), 1)], 160, coat=.7, mode=mode, zj=(.5, 1.05))
def B002(fp, mode): sauced(fp, '#8a5224', [(lambda: cube(.16, .16, .1, VARI('#d9a86a', '#a8682e', .25, coat=.7, sss=.4, scale=6), .2), 1)], 70, mode=mode)
def B003(fp, mode): sauced(fp, '#a86a32', [(lambda: sheet(.18, .06, VARI('#c98a4a', '#e2b070', .3, coat=.6, scale=8), .02, .02, 3), 5), (ONION, 1), (GPEPPER, 1)], 90, mode=mode)
def B004(fp, mode): sauced(fp, '#5a3216', [(lambda: ell(.055, .045, .045, VARI('#7a4a22', '#a8743e', .15, coat=.8, scale=6), 16), 6), (lambda: lump(.05, SOY()), 1)], 130, mode=mode, ses=False)
def B005(fp, mode):
    def LOTUS():
        o = cylp(.09, .03, VARI('#6a3a18', '#8a5228', .2, coat=.8, scale=6), v=20)
        for i in range(6):
            a = 2 * math.pi * i / 6; h_ = cylp(.018, .06, M('#2a1408', .3), v=10); h_.parent = o; h_.location = (math.cos(a) * .05, math.sin(a) * .05, .0)
        return o
    sauced(fp, '#4a2810', [(LOTUS, 1)], 70, mode=mode)
def B006(fp, mode): namul(fp, lambda: strand(.2, .012, VARI('#4a2810', '#7a4a22', .2, coat=.8, scale=10), .4), 300, M('#3a2010', .3, coat=.6), mode)
def B007(fp, mode): namul(fp, lambda: strand(.2, .014, VARI('#d8542a', '#f0a06a', .3, coat=.6, scale=10), .6), 300, M('#c8442a', .3, coat=.6), mode)
def B008(fp, mode): namul(fp, lambda: (lambda o: o)(cylp(.012, .1, VARI('#c9b28a', '#7a6a5a', .25, coat=.6, scale=20), v=8)), 420, M('#a8865a', .3, coat=.5), mode)
def B009(fp, mode): sauced(fp, '#7a5a3a', [(lambda: lump(.07, VARI('#c9a27a', '#6a4a2a', .3, coat=.5, scale=6), (1.3, 1, .5), .3), 4), (lambda: strand(.14, .02, M('#e8dcc0', .3, coat=.4, sss=.3), .2), 2), (ONION, 1)], 80, mode=mode)
def B010(fp, mode): sauced(fp, '#5a2a3a', [(lambda: sheet(.18, .07, VARI('#5a2050', '#c9b07a', .25, coat=.7, scale=5), .02, .03, 3, curl=.3), 1)], 90, mode=mode)

def GMARI():
    o = cylp(.13, .09, VARI('#f7d44e', '#efb62a', .4, sss=.3, scale=3), v=28)
    for v in o.data.vertices: v.co.y *= .72
    c = ringp(.085, .012, M('#e9a520', .45), (1, .72, 1)); c.parent = o; c.location = (0, 0, .045)
    s2 = ringp(.045, .01, M('#fbe7a0', .45), (1, .72, 1)); s2.parent = o; s2.location = (0, 0, .046)
    return o
def F001(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: (lambda o: (setattr(o, 'scale', (s * 1.15, s * 1.15, s)), o)[1])(GMARI()), .3 * s, .22 * s, .12, 8, .05, 0)
def F002(fp, mode):
    o = mound(FP(fp.shape, fp.w * .92, fp.d * .92, fp.z0, fp.h * 1.1), VARI('#f6d878', '#e9c050', .35, sss=.4, scale=4, bump=.2), lift=1.)
    pile(FP(fp.shape, fp.w * .7, fp.d * .7, fp.z0 + fp.h * 1.05, .02), [(SCAL, 1), (lambda: cube(.04, .04, .02, M('#e8752a', .35)), .4)], int(fp.area * 40), (0, 0))
def F003(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: cube(.3 * s, .22 * s, .08, VARI('#f2ece0', '#c84a22', .3, coat=.6, sss=.3, scale=5), .2), .3 * s, .22 * s, .3, 6, .03)
    pile(FP(fp.shape, fp.w * .8, fp.d * .8, fp.z0 + .1, .02), [(SCAL, 2), (CHILI, 2), (SES, 1)], int(fp.area * 60), (0, 0))
def F004(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: cube(.3 * s, .22 * s, .08, VARI('#f6efe0', '#d9a458', .5, sss=.3, scale=4), .2), .3 * s, .22 * s, .3, 6, .03)
def F005(fp, mode):
    mound(fp, M('#1a1d14', .5), lift=.7)
    pile(fp, [(lambda: sheet(.05, .04, M('#1f2a18', .35, coat=.3), .01, .006, 2), 4), (SES, 1)], int(fp.area * 500), (.7, 1.05), tilt=60)
def F006(fp, mode): sauced(fp, '#c23a1a', [(lambda: cube(.11, .11, .1, VARI('#e85a3a', '#f2d8c0', .25, coat=.5, sss=.4, scale=9), .15), 1)], 120, mode=mode, ses=False)
def KIMCHI():
    return sheet(.26, .17, VARI('#b02814', '#e8b890', .34, coat=.45, sss=.3, scale=3.2, bump=.25), .05, .03, 6, curl=.5)
def F007(fp, mode): sauced(fp, '#a82a16', [(KIMCHI, 1)], 38, mode=mode, ses=False)
def F008(fp, mode): namul(fp, lambda: strand(.2, .01, VARI('#e85a3a', '#f4d8c8', .3, coat=.5, scale=12), .3), 380, M('#c8442a', .3, coat=.5), mode)
def F009(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: (lambda o: (o.data.transform(Matrix.Scale(.5, 4, (0, 1, 0))), o)[1])(cylp(.15 * s, .03, M('#f6d42a', .3, sss=.4), v=24)), .26 * s, .16 * s, .4, 20, .02)
def F010(fp, mode):
    mound(fp, M('#4f9a2e', .5), lift=.5)
    pile(fp, [(lambda: sheet(.14, .11, GREEN('#7cc04a'), .04, .01, 4, curl=.5), 5), (lambda: sheet(.1, .08, M('#a83a5a', .4, coat=.3), .03, .01, 3), 1), (lambda: cylp(.05, .02, VARI('#eef2c8', '#3f7a2a', .3, coat=.4, scale=3)), 1), (lambda: ell(.045, .045, .04, M('#d8301e', .2, coat=.6), 14), 1)], int(fp.area * 120), (.6, 1.1), tilt=50)
    if mode != 'pan':
        d = mound(FP(fp.shape, fp.w * .4, fp.d * .4, fp.z0 + fp.h * .95, .03), M('#f4e6c0', .2, coat=.6)); d.modifiers[0].thickness = .01

def E001(fp, mode):
    def BRO():
        st = cylp(.025, .08, M('#7aa84a', .4), v=10); hd = lump(.06, M('#2f7a24', .6, bump=.5, bscale=200), (1, 1, .8), .4); hd.parent = st; hd.location = (0, 0, .06); return st
    pile(fp, [(BRO, 1)], int(fp.area * 70), (.5, 1.), tilt=40)
    if mode != 'pan': pile(fp, [(SES, 1)], int(fp.area * 40), (1., 1.1))
def E002(fp, mode): sauced(fp, '#c8501f', [(lambda: cylp(.04, .1, VARI('#c84a2a', '#e8956a', .25, coat=.7), v=14), 5), (ONION, 2), (GPEPPER, 1), (lambda: sheet(.08, .05, M('#f2d23a', .3, coat=.5), .01, .012, 3), 1)], 85, mode=mode)
def E003(fp, mode): namul(fp, lambda: strand(.3, .009, M('#4a2a14', .15, coat=.9, sss=.4), .6), 300, M('#3a2010', .2, coat=.8), mode)
def E003x(): pass
def DUMP():
    o = ell(.13, .07, .06, VARI('#f2e2b8', '#c9883a', .5, scale=8, sss=.3), 20)
    for v in o.data.vertices:
        if v.co.z < 0: v.co.z *= .3
    return o
def E004(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: (lambda o: (setattr(o, 'scale', (s, s, s)), o)[1])(DUMP()), .25 * s, .13 * s, .15, 10, .05, 10)
def E005(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: cube(.3 * s, .28 * s, .04, VARI('#d8642a', '#f0a050', .45, scale=7, bump=.4), .3), .3 * s, .28 * s, .25, 6, .03, 20)
def E006(fp, mode): namul(fp, lambda: strand(.18, .014, M('#f1e2b0', .35, sss=.4, coat=.3), .3), 340, M('#e8d8a8', .4), mode, ses=True)
def E007(fp, mode): namul(fp, lambda: strand(.16, .016, VARI('#c9b070', '#c84a22', .3, coat=.6, scale=10), .4), 300, M('#b8501f', .3, coat=.6), mode)
def E008(fp, mode):
    s = min(1, fp.w / .9)
    arrange(fp, lambda: cylp(.09 * s, .04, VARI('#f0c04a', '#c9883a', .45, scale=8, bump=.2), v=20), .18 * s, .18 * s, .1, 8, .03)
def E009(fp, mode): sauced(fp, M('#e2b870', .6), [(lambda: ringp(.07, .03, VARI('#d9a04a', '#f0cc7a', .6, scale=14, bump=.8), (1.2, 1, 1)), 3), (lambda: lump(.07, VARI('#d9a04a', '#f0cc7a', .6, scale=14, bump=.8), (1.6, .7, .6), .3), 1)], 70, ses=False, mode=mode)
def E010(fp, mode):
    mound(fp, M('#e8e2a8', .2, coat=.8, sss=.3), lift=.4)
    pile(fp, [(lambda: cylp(.075, .025, VARI('#d6e09a', '#7a9a3a', .2, coat=.7, scale=3, sss=.3), v=18), 1)], int(fp.area * 130), (.6, 1.05), tilt=30)

CAT = {'R': 'rice', 'S': 'soup', 'M': 'main', 'V': 'veg', 'B': 'braise', 'F': 'side', 'E': 'extra'}
IDS = [('%s%03d' % (p, i)) for p, n in [('R', 10), ('S', 15), ('M', 15), ('V', 10), ('B', 10), ('F', 10), ('E', 10)] for i in range(1, n + 1)]

# ---------------- 무대 · 카메라 ----------------
ELEV = 50
VIEW = {  # 모드별 고정 화면(정투영 폭, 해상도, 카메라가 보는 점)
    'pan_rect': (3.5, (300, 236), (0, .1, .3)), 'pan_soup': (3.5, (300, 236), (0, .1, .3)),
    'icon_bowl': (1.62, (144, 128), (0, 0, .3)), 'icon_plate': (1.9, (144, 128), (0, 0, .12)),
    'tray_rice': (2.3, (330, 260), (0, 0, .08)), 'tray_soup': (1.5, (216, 184), (0, 0, .04)), 'tray_side': (1.3, (196, 166), (0, 0, .06)),
}
FPS = {  # 담는 공간
    'pan_rect': lambda: FP('rect', 2.5, 1.55, .36, .32), 'pan_soup': lambda: FP('round', 1.92, 1.92, .6, 0.),
    'icon_bowl_rice': lambda: FP('round', 1.0, 1.0, .46, .22), 'icon_bowl_soup': lambda: FP('round', .94, .94, .4, 0.),
    'icon_plate': lambda: FP('round', 1.2, 1.2, .08, .22),
    'tray_rice': lambda: FP('round', 1.55, 1.05, 0., .32), 'tray_soup': lambda: FP('round', 1.1, 1.1, .02, 0.), 'tray_side': lambda: FP('round', .98, .74, 0., .24),
}

def stage(view, shadow=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True; sc.cycles.samples = 24
    sc.render.film_transparent = True; sc.cycles.film_transparent_glass = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (.95, .9, .82, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .45
    if shadow:
        bpy.ops.mesh.primitive_plane_add(size=30); fl = bpy.context.object; fl.name = 'floor'; fl.is_shadow_catcher = True
    def area(loc, power, size, col):
        bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object; L.data.energy = power; L.data.size = size; L.data.color = col
        L.rotation_euler = (Vector((0, 0, .2)) - L.location).to_track_quat('-Z', 'Y').to_euler()
    area((-3.0, 1.6, 5.0), 260, 3.2, (1, .93, .82)); area((3.4, -2.6, 2.8), 60, 4.0, (.9, .93, 1)); area((.4, 4.0, 3.2), 110, 2.4, (1, .97, .92))
    os_, res, tgt = VIEW[view]
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = os_; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = rad(ELEV); d = 20; co.location = (tgt[0], tgt[1] - d * math.cos(e), tgt[2] + d * math.sin(e)); co.rotation_euler = (rad(90 - ELEV), 0, 0)
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    return sc, co

def anchor(sc, co, p=(0, 0, 0)):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x, 4), round(1 - v.y, 4)]

def build(fid, mode):
    CUR_MODE[0] = mode; cat = CAT[fid[0]]; R.seed(hash(fid) % 1000 + {'pan': 0, 'icon': 1, 'tray': 2}[mode])
    if mode == 'pan':
        view = 'pan_soup' if cat == 'soup' else 'pan_rect'
        sc, co = stage(view); NEW.clear(); _mc.clear()
        if cat == 'soup': soup_pot(); fp = FPS['pan_soup']()
        else: hotel_pan(); fp = FPS['pan_rect']()
    elif mode == 'icon':
        if cat in ('rice', 'soup'):
            view = 'icon_bowl'; sc, co = stage(view); NEW.clear(); _mc.clear(); bowl(.56, .46); fp = FPS['icon_bowl_rice' if cat == 'rice' else 'icon_bowl_soup']()
        else:
            view = 'icon_plate'; sc, co = stage(view); NEW.clear(); _mc.clear(); plate(.74, .14); fp = FPS['icon_plate']()
    else:
        view = {'rice': 'tray_rice', 'soup': 'tray_soup'}.get(cat, 'tray_side'); sc, co = stage(view); NEW.clear(); _mc.clear(); fp = FPS[view]()
    globals()[fid](fp, mode)
    if os.environ.get('FOOD_SAVE_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'{fid}_{mode}.blend'))
    else: sc.render.filepath = os.path.join(OUT, mode, fid + '.png'); bpy.ops.render.render(write_still=True)
    os_, res, tgt = VIEW[view]
    return {'view': view, 'ortho': os_, 'res': list(res), 'anchor': anchor(sc, co), 'ppu': round(res[0] / os_, 4)}

if __name__ == '__main__':
    meta = {}; mp = os.path.join(OUT, 'meta.json')
    if os.path.exists(mp): meta = json.load(open(mp))
    for fid in IDS:
        if ONLY and fid not in ONLY: continue
        for mode in MODES:
            t = time.time()
            try: meta.setdefault(fid, {})[mode] = build(fid, mode); print('FOOD', fid, mode, round(time.time() - t, 1), flush=True)
            except Exception as ex:
                import traceback; traceback.print_exc(); print('FAIL', fid, mode, ex, flush=True)
            json.dump(meta, open(mp, 'w'), indent=0)
