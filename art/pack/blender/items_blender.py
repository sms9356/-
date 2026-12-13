# 퇴근 준비(pack) 소품 100종 — Blender 배경 모드로 절차적 모델링 + 투명 PNG 렌더(물체 / 접촉 그림자 따로)
# 실행: blender -b --python items_blender.py -- <출력 폴더> [ID ...]
import bpy, bmesh, math, sys, os, json, time
from mathutils import Vector, Matrix, noise

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(os.path.dirname(__file__), 'render')
ONLY = set(ARGS[1:])
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
os.makedirs(os.path.join(OUT, 'item'), exist_ok=True); os.makedirs(os.path.join(OUT, 'shadow'), exist_ok=True)
rad = math.radians

def C(h, k=1.):  # sRGB hex → linear
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4) * k for x in v)

# ---------------- 재질 ----------------
_mc = {}
def M(col, rough=.5, metal=0., trans=0., ior=1.45, coat=0., sheen=0., bump=0., bscale=60., sss=0., key=None):
    k = key or (col, rough, metal, trans, coat, sheen, bump, bscale, sss)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('m%d' % len(_mc)); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if coat: b.inputs['Coat Weight'].default_value = coat
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if sss: b.inputs['Subsurface Weight'].default_value = sss
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = bscale; nz.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mc[k] = m; return m

def KNIT(col):  # 니트 골
    m = M(col, .95, sheen=.6, key=('knit', col)); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 14; wv.wave_type = 'BANDS'; wv.bands_direction = 'X'
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(wv.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def P(img, rough=.45, coat=0., rot=0, metal=0., sheen=0.):
    """인쇄면: Generated 좌표(물체 bbox 0..1)를 위에서 투영. rot=90 이면 그림을 90도 돌림"""
    k = ('P', img, rough, coat, rot, metal, sheen)
    if k in _mc: return _mc[k]
    m = bpy.data.materials.new('p_' + img); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    if rot: mp.inputs['Rotation'].default_value[2] = rad(rot); mp.inputs['Location'].default_value = (1, 0, 0) if rot == 90 else (0, 1, 0)
    it = nt.nodes.new('ShaderNodeTexImage'); it.image = bpy.data.images.load(os.path.join(TEX, img + '.png'), check_existing=True); it.extension = 'EXTEND'
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], it.inputs['Vector']); nt.links.new(it.outputs['Color'], b.inputs['Base Color'])
    _mc[k] = m; return m

def CYLDECAL(img, base, span=1.6):
    """머그 둘레 인쇄: 물체 좌표로 원통 투영(카메라 쪽 정면 span 라디안), 바깥은 바탕색"""
    m = bpy.data.materials.new('cd_' + img); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .18; b.inputs['Coat Weight'].default_value = .5
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    gx = nt.nodes.new('ShaderNodeMath'); gx.operation = 'SUBTRACT'; gx.inputs[1].default_value = .5; nt.links.new(sep.outputs['X'], gx.inputs[0])
    gy = nt.nodes.new('ShaderNodeMath'); gy.operation = 'SUBTRACT'; gy.inputs[1].default_value = .5; nt.links.new(sep.outputs['Y'], gy.inputs[0])
    at = nt.nodes.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; nt.links.new(gx.outputs[0], at.inputs[0])
    ng = nt.nodes.new('ShaderNodeMath'); ng.operation = 'MULTIPLY'; ng.inputs[1].default_value = -1; nt.links.new(gy.outputs[0], ng.inputs[0]); nt.links.new(ng.outputs[0], at.inputs[1])
    u = nt.nodes.new('ShaderNodeMath'); u.operation = 'MULTIPLY_ADD'; u.inputs[1].default_value = 1 / span; u.inputs[2].default_value = .5; nt.links.new(at.outputs[0], u.inputs[0])
    v = nt.nodes.new('ShaderNodeMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = 2.2; v.inputs[2].default_value = -.55; nt.links.new(sep.outputs['Z'], v.inputs[0])
    cmb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(u.outputs[0], cmb.inputs['X']); nt.links.new(v.outputs[0], cmb.inputs['Y'])
    it = nt.nodes.new('ShaderNodeTexImage'); it.image = bpy.data.images.load(os.path.join(TEX, img + '.png'), check_existing=True); it.extension = 'CLIP'
    nt.links.new(cmb.outputs['Vector'], it.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = (*base, 1)
    nt.links.new(it.outputs['Alpha'], mx.inputs['Factor']); nt.links.new(it.outputs['Color'], mx.inputs['B']); nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])
    return m

# 공통 재질
W_PL = lambda: M(C('#f3f2ee'), .32, coat=.2)
BLK = lambda: M(C('#1d1e22'), .32, coat=.3)
STEEL = lambda: M(C('#cfd3d8'), .26, 1.)
DSTEEL = lambda: M(C('#7d828b'), .32, 1.)
GOLDM = lambda: M(C('#dcb86e'), .28, 1.)
BRASS = lambda: M(C('#c99a48'), .3, 1.)
PAPER = lambda: M(C('#f6f3ea'), .85)
GLASS = lambda: M(C('#eef6fa'), .04, trans=1., ior=1.45)
RUBBER = lambda: M(C('#2a2b2f'), .8)
LEATHER = lambda h: M(C(h), .5, bump=.25, bscale=140)
FABRIC = lambda h: M(C(h), .95, sheen=.5, bump=.3, bscale=220)

# ---------------- 형태 ----------------
NEW = []
def link(o): bpy.context.collection.objects.link(o); NEW.append(o); return o

def post(o, bev=0., sharp=35, seg=3, smooth=True):
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    if bev > 0:
        es = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > rad(50)]
        if es: bmesh.ops.bevel(bm, geom=es, offset=bev, segments=seg, affect='EDGES', profile=.5, clamp_overlap=True)
    bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
        try: me.set_sharp_from_angle(angle=rad(sharp))
        except Exception: pass
    return o

def place(o, loc, rot, m):
    o.location = loc; o.rotation_euler = [rad(a) for a in rot]
    if m: o.data.materials.append(m)
    return o

def poly(pts2, h, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0., name='p'):
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in pts2]; f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in ext['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.z += h
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me))
    place(o, loc, rot, m); return post(o, bev)

def rrect(w, d, h, r, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0., seg=6):
    r = max(0., min(r, w / 2 - 1e-4, d / 2 - 1e-4)); pts = []
    if r <= 1e-4: pts = [(w / 2, d / 2), (-w / 2, d / 2), (-w / 2, -d / 2), (w / 2, -d / 2)]
    else:
        for cx, cy, a0 in [(w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)]:
            for i in range(seg + 1): a = rad(a0 + 90 * i / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return poly(pts, h, m, loc, rot, bev=min(bev, h * .45) if bev else 0.)

def box(w, d, h, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0.):
    """중심 기준 상자(높이 방향도 중심)"""
    o = rrect(w, d, h, 0, m, (0, 0, 0), (0, 0, 0), bev)
    for v in o.data.vertices: v.co.z -= h / 2
    return place(o, loc, rot, None)

def soft(w, d, h, m, loc=(0, 0, 0), rot=(0, 0, 0), r=.4, lumpy=0., sub=2):
    """둥근 상자(가방·파우치·옷감): 큰 베벨 + 세분 + 선택적 울퉁불퉁"""
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; bpy.context.collection.objects.unlink(o); link(o)
    for v in o.data.vertices: v.co.x *= w; v.co.y *= d; v.co.z *= h
    md = o.modifiers.new('b', 'BEVEL'); md.width = min(w, d, h) * r; md.segments = 4; md.limit_method = 'NONE'
    md2 = o.modifiers.new('s', 'SUBSURF'); md2.levels = md2.render_levels = sub
    if lumpy:
        bpy.context.view_layer.objects.active = o
        for md_ in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md_.name)
        for v in o.data.vertices:
            n = noise.noise(Vector((v.co.x * 3.1, v.co.y * 3.1, v.co.z * 3.1))); v.co.z += n * lumpy * (1 if v.co.z > 0 else .2)
    place(o, loc, rot, m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def cyl(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0., v=48, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h)
    o = bpy.context.object; bpy.context.collection.objects.unlink(o); link(o)
    place(o, loc, rot, m); return post(o, bev)

def sph(r, m, loc=(0, 0, 0), sc=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=20); o = bpy.context.object; bpy.context.collection.objects.unlink(o); link(o)
    for v in o.data.vertices: v.co.x *= sc[0]; v.co.y *= sc[1]; v.co.z *= sc[2]
    place(o, loc, rot, m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def tor(R, r, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=12); o = bpy.context.object; bpy.context.collection.objects.unlink(o); link(o)
    for v in o.data.vertices: v.co.x *= sc[0]; v.co.y *= sc[1]; v.co.z *= sc[2]
    place(o, loc, rot, m)
    for p in o.data.polygons: p.use_smooth = True
    return o

def ring(ro, ri, h, m, loc=(0, 0, 0), rot=(0, 0, 0), n=48):
    bm = bmesh.new(); L = []
    for z in (0, h):
        L.append([bm.verts.new((ro * math.cos(2 * math.pi * i / n), ro * math.sin(2 * math.pi * i / n), z)) for i in range(n)])
        L.append([bm.verts.new((ri * math.cos(2 * math.pi * i / n), ri * math.sin(2 * math.pi * i / n), z)) for i in range(n)])
    o0, i0, o1, i1 = L
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([o0[i], o0[j], o1[j], o1[i]]); bm.faces.new([i0[j], i0[i], i1[i], i1[j]])
        bm.faces.new([o1[i], o1[j], i1[j], i1[i]]); bm.faces.new([o0[j], o0[i], i0[i], i0[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('ring'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('ring', me)); place(o, loc, rot, m); return post(o, min(.01, (ro - ri) * .2))

def tube(pts, r, m, closed=False):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.resolution_u = 14; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    sp.order_u = 3; sp.use_endpoint_u = not closed; sp.use_cyclic_u = closed
    o = link(bpy.data.objects.new('t', cu)); o.data.materials.append(m); return o

def sticker(img, w, d, loc, rot=(0, 0, 0), r=.02):
    return rrect(w, d, .004, r, P(img, .4), loc, rot)

# ---------------- 부품 ----------------
def card(img, loc=(0, 0, 0), yaw=0, w=.856, d=.54, thick=.012):
    return rrect(w, d, thick, .045, P(img, .28, coat=.5), loc, (0, 0, yaw), bev=.004)

def key(mat, loc, yaw, L=.62, bowR=.15, double=False):
    g = []
    g.append(ring(bowR, bowR * .42, .03, mat, loc))
    x0 = loc[0] + bowR * .9
    g.append(box(L, .085, .028, mat, (x0 + L / 2, loc[1], loc[2] + .015)))
    for i, t in enumerate([.05, .03, .06, .04, .055] + ([.04, .05] if double else [])):
        g.append(box(.05, t, .028, mat, (x0 + L * .45 + i * .055, loc[1] - .042 - t / 2, loc[2] + .015)))
        if double: g.append(box(.05, t * .8, .028, mat, (x0 + L * .45 + i * .055, loc[1] + .042 + t * .4, loc[2] + .015)))
    return g

def doc_stack(img, n=3, extra=None, w=.9, d=1.27):
    for i in range(n):
        top = i == n - 1
        rrect(w, d, .008, .01, P(img, .8) if top else PAPER(), (.012 * (n - 1 - i) - .01, -.015 * (n - 1 - i), .009 * i), (0, 0, (n - 1 - i) * 2.2 - 1))

def screen_dev(w, d, h, body, scr, r=.12, bezel=.06, img_rot=0):
    rrect(w, d, h, r, body, bev=.02)
    rrect(w - bezel * 2, d - bezel * 2, .004, r * .6, M(C('#0b0d12'), .12, coat=.6), (0, 0, h))
    rrect(w - bezel * 2.6, d - bezel * 2.6, .006, r * .4, P(scr, .15, coat=.6, rot=img_rot), (0, 0, h + .001))

def usb_conn(x, y, z, L=.16, rot=0):
    box(L, .12, .045, STEEL(), (x + L / 2 * math.cos(rad(rot)), y + L / 2 * math.sin(rad(rot)), z), (0, 0, rot), bev=.005)

def pen(L, r, body, cap, loc, yaw, tip=GOLDM(), clip=None):
    cyl(r, L, body, loc, (0, 90, yaw), bev=.02)
    cx, cy = loc[0] + math.cos(rad(yaw)) * L * .38, loc[1] + math.sin(rad(yaw)) * L * .38
    cyl(r * 1.08, L * .3, cap, (cx, cy, loc[2]), (0, 90, yaw), bev=.02)
    tx, ty = loc[0] - math.cos(rad(yaw)) * (L / 2 + .05), loc[1] - math.sin(rad(yaw)) * (L / 2 + .05)
    cyl(r * .9, .1, tip, (tx, ty, loc[2]), (0, -90, yaw), r2=r * .25)
    if clip: box(L * .22, .025, .02, clip, (cx + .0, cy - 0, loc[2] + r + .01), (0, 0, yaw))

def zipper(L, x, y, z, yaw=0):
    box(L, .03, .02, STEEL(), (x, y, z), (0, 0, yaw)); box(.12, .05, .02, STEEL(), (x + L * .4 * math.cos(rad(yaw)), y + L * .4 * math.sin(rad(yaw)) - .04, z + .01), (0, 0, yaw - 20), bev=.006)

# ---------------- 개인 물건 50종 ----------------
def P001():  # 내 노트북 (펼친 노트북, 화려한 배경화면, 스티커)
    body = M(C('#c9ccd2'), .3, .85)
    rrect(3.0, 2.0, .08, .1, body, bev=.02)
    rrect(2.7, .95, .005, .02, P('keyboard', .6), (0, .38, .08))
    rrect(1.0, .62, .004, .06, M(C('#b9bcc3'), .25, .8), (0, -.52, .08))
    lid = rrect(3.0, 2.0, .05, .1, body, bev=.015)
    sc = rrect(2.78, 1.78, .004, .04, P('scr_laptop_personal', .12, coat=.5))
    for o, z in ((lid, 0), (sc, .05)):
        o.data.transform(Matrix.Translation((0, 1.0, z))); o.location = (0, 1.0, .08); o.rotation_euler = (rad(78), 0, 0)
    cyl(.12, .006, M(C('#ff7aa8'), .4), (1.05, -.78, .085)); cyl(.08, .007, M(C('#ffd34d'), .4), (1.22, -.62, .085))
def P002():  # 개인 태블릿 (로즈골드, 노을 화면, 펜슬)
    screen_dev(1.7, 2.4, .06, M(C('#e7c0aa'), .3, .7), 'scr_tablet_personal')
    cyl(.035, 1.5, W_PL(), (1.02, 0, .04), (90, 0, 0), bev=.01); cyl(.035, .12, M(C('#9a9a9a'), .3), (1.02, -.81, .04), (90, 0, 0), r2=.005)
def P003():  # 개인 스마트폰 (민트 케이스)
    rrect(.82, 1.62, .1, .14, M(C('#8fd3c1'), .55), bev=.03)
    rrect(.72, 1.52, .006, .1, P('scr_phone', .12, coat=.6), (0, 0, .1))
    cyl(.04, .01, M(C('#ffffff'), .3), (.2, .62, .105))
def P004():  # 개인 충전기 (흰색, 별 스티커)
    rrect(.5, .5, .42, .1, W_PL(), bev=.04)
    for x in (-.1, .1): cyl(.035, .22, STEEL(), (x, .3, .22), (90, 0, 0))
    cyl(.075, .006, M(C('#ff8fb1'), .4), (0, -.05, .42))
    rrect(.16, .06, .01, .02, M(C('#1a1a1a'), .3), (0, -.18, .42))
def P005():  # 개인 충전 케이블 (분홍 코일)
    m = M(C('#f6a9c0'), .45, coat=.2); pts = []
    for i in range(70):
        a = i / 70 * math.pi * 2 * 3.1; rr = .42 + .04 * math.sin(i * .7)
        pts.append((math.cos(a) * rr + i * .004, math.sin(a) * rr * .8, .03 + .012 * (i % 7) / 7))
    tube(pts, .028, m)
    box(.22, .1, .07, W_PL(), (.7, .05, .04), bev=.02); box(.1, .07, .03, STEEL(), (.85, .05, .04))
    box(.22, .1, .07, W_PL(), (.62, -.32, .04), (0, 0, -30), bev=.02)
def P006():  # 보조배터리
    rrect(.72, 1.35, .26, .12, M(C('#2e3138'), .35, coat=.2), bev=.05)
    for i in range(4): cyl(.022, .01, M(C('#5ab8ff'), .2), (-.15 + i * .1, -.5, .26))
    rrect(.26, .05, .02, .02, M(C('#0e0e0e'), .3), (0, .63, .12), (90, 0, 0))
def P007():  # 무선 이어폰 (케이스 + 이어버드)
    soft(.72, .52, .34, W_PL(), (0, 0, .17), r=.45)
    box(.7, .005, .01, M(C('#cfcfcf'), .4), (0, -.01, .255)); cyl(.018, .01, M(C('#7be07b'), .2), (0, -.262, .17), (90, 0, 0))
    for x, yw in ((.62, 20), (.86, -30)):
        sph(.1, W_PL(), (x, -.3, .1), (1, 1, .85)); cyl(.035, .3, W_PL(), (x + .05, -.45, .05), (90, 0, yw), bev=.01)
def P008():  # 유선 이어폰
    m = W_PL()
    for x in (-.35, .05):
        sph(.11, m, (x, .3, .1), (1, 1, .8)); cyl(.035, .22, m, (x, .15, .05), (90, 0, 0))
    tube([(-.35, .04, .04), (-.3, -.3, .03), (0, -.5, .03), (.05, .04, .04)], .018, m)
    tube([(-.12, -.42, .03), (.2, -.7, .03), (.5, -.5, .03), (.6, -.2, .03)], .02, m)
    cyl(.04, .2, STEEL(), (.66, -.05, .04), (90, 0, 10)); cyl(.05, .12, m, (.65, -.18, .04), (90, 0, 10))
def P009():  # 개인 헤드폰
    blk = M(C('#2b2c31'), .45, coat=.2)
    tube([(-.85, -.1, .14), (-.8, .5, .14), (0, .92, .14), (.8, .5, .14), (.85, -.1, .14)], .07, blk)
    for x in (-.86, .86):
        cyl(.36, .22, blk, (x, -.28, .11), (0, 0, 0), bev=.04); tor(.28, .08, M(C('#3d3e44'), .8), (x, -.28, .23))
        cyl(.2, .01, M(C('#c9a46a'), .3, 1.), (x, -.28, .225))
def P010():  # 개인 USB 메모리 (분홍 + 하트 고리)
    rrect(.5, .2, .1, .06, M(C('#ff8fb1'), .35, coat=.3), bev=.02); usb_conn(.25, 0, .05)
    tor(.07, .015, STEEL(), (-.3, 0, .05), (90, 0, 0)); sph(.08, M(C('#ffd34d'), .3, coat=.4), (-.44, -.04, .06), (1, 1, .6))
def P011():  # 개인 외장 SSD (주황 범퍼)
    rrect(.78, 1.12, .16, .16, M(C('#2f3238'), .5), bev=.03)
    rrect(.78, .22, .17, .1, M(C('#f07b2a'), .6), (0, .45, 0), bev=.03)
    rrect(.5, .7, .005, .08, M(C('#3a3e46'), .35), (0, -.1, .16))
def P012():  # 개인 무선 마우스 (라벤더)
    sph(.42, M(C('#b9a7e6'), .35, coat=.3), (0, 0, .02), (.72, 1.12, .42))
    cyl(.045, .1, M(C('#4a4060'), .5), (0, .2, .17), (0, 90, 0)); box(.008, .35, .01, M(C('#8f7fc0'), .4), (0, .25, .17))
def P013():  # 개인 지갑 (갈색 가죽)
    lt = LEATHER('#7a4a2a'); rrect(1.15, .86, .16, .07, lt, bev=.03)
    rrect(1.05, .76, .006, .05, M(C('#8d5a35'), .5, bump=.2, bscale=140), (0, 0, .16))
    rrect(.3, .16, .02, .05, lt, (.48, 0, .13)); cyl(.035, .03, GOLDM(), (.55, 0, .16))
def P014(): card('card_personal', yaw=8)
def P015(): card('card_check', yaw=-6)
def P016(): card('card_transit', yaw=5)
def P017(): card('card_license', yaw=-8)
def P018():  # 집 열쇠 (집 모양 가죽 키링)
    key(BRASS(), (-.2, -.05, 0), 0, L=.6)
    tor(.17, .02, STEEL(), (-.36, .12, .03), (80, 0, 20))
    poly([(-.25, -.2), (.25, -.2), (.25, .12), (0, .36), (-.25, .12)], .07, LEATHER('#a0622f'), (-.58, .38, 0), (0, 0, 15), bev=.015)
    cyl(.04, .02, M(C('#e9d8b0'), .4), (-.58, .38, .07))
def P019():  # 자동차 스마트키
    soft(.42, .76, .16, M(C('#18191c'), .2, coat=.6), (0, 0, .08), r=.45)
    for i, y in enumerate((.12, -.06, -.24)): cyl(.07, .03, M(C('#3f4148'), .4), (0, y, .16), bev=.01)
    box(.1, .03, .02, M(C('#c0c0c0'), .3, 1.), (0, -.05, .175)); tor(.12, .018, STEEL(), (0, .5, .03))
def P020():  # 개인 카드지갑
    rrect(.95, .66, .07, .06, LEATHER('#2b2d33'), bev=.02)
    rrect(.86, .5, .012, .04, M(C('#f2c14e'), .35, coat=.4), (.02, .14, .07), (0, 0, 3)); rrect(.86, .5, .012, .04, M(C('#e7678a'), .35, coat=.4), (-.03, .07, .075), (0, 0, -4))
    rrect(.95, .42, .02, .05, LEATHER('#2b2d33'), (0, -.12, .085), bev=.008)
def P021():  # 손목시계
    lt = LEATHER('#6b3f22')
    rrect(.3, .62, .05, .03, lt, (0, .5, 0), bev=.01); rrect(.3, .7, .05, .03, lt, (0, -.52, 0), bev=.01)
    box(.36, .06, .04, STEEL(), (0, -.62, .06)); cyl(.33, .13, STEEL(), (0, 0, .065), bev=.03)
    cyl(.28, .01, M(C('#f8f6f0'), .3), (0, 0, .13)); cyl(.29, .02, GLASS(), (0, 0, .135))
    box(.02, .2, .01, M(C('#1a1a1a'), .3), (0, .08, .142)); box(.15, .018, .01, M(C('#1a1a1a'), .3), (.06, 0, .143), (0, 0, 20))
    for a in range(12): box(.015, .04, .006, M(C('#333333'), .3), (math.sin(a * .5236) * .23, math.cos(a * .5236) * .23, .14), (0, 0, -a * 30))
def glasses(rim, lens, thick=.025):
    for x in (-.33, .33):
        tor(.25, thick, rim, (x, 0, .06), (0, 0, 0), (1, .78, 1)); cyl(.245, .008, lens, (x, 0, .06), (0, 0, 0)).scale = (1, .78, 1)
    tube([(-.09, .02, .08), (0, .07, .1), (.09, .02, .08)], thick * .8, rim)
    for s in (-1, 1): box(.03, .62, .03, rim, (s * .55, .32, .04), (0, 0, s * 8))
def P022(): glasses(M(C('#7b4a2a'), .35, coat=.3), GLASS())
def P023(): glasses(M(C('#151518'), .3, coat=.4), M(C('#1d232c'), .08, coat=.8), .035)
def P024(): soft(1.45, .56, .38, M(C('#2a3550'), .35, coat=.3), (0, 0, .19), r=.48); box(1.42, .01, .012, M(C('#141a2a'), .4), (0, -.002, .27))
def P025():  # 안경닦이 (하늘색 극세사, 접힘)
    soft(.9, .82, .05, FABRIC('#9cc9ef'), (0, 0, .025), r=.2, lumpy=.02, sub=3); soft(.88, .4, .05, FABRIC('#8fbfea'), (.02, .2, .07), (0, 0, 3), r=.2, lumpy=.02, sub=3)
def P026():  # 개인 다이어리 (가죽 + 끈)
    rrect(1.0, 1.36, .06, .04, LEATHER('#5a3420'), bev=.02); rrect(.94, 1.3, .14, .02, M(C('#efe6d0'), .9), (.02, 0, .03))
    rrect(1.0, 1.36, .05, .04, LEATHER('#6a3e26'), (0, 0, .17), bev=.02)
    box(1.06, .16, .05, LEATHER('#4a2a18'), (0, .1, .2)); cyl(.05, .03, BRASS(), (.48, .1, .23), (0, 0, 0))
def P027():  # 개인 수첩 (꽃무늬 스프링)
    rrect(.9, 1.24, .12, .03, P('note_personal', .7), bev=.01)
    for i in range(11): tor(.05, .012, STEEL(), (-.45, -.5 + i * .1, .06), (90, 0, 0))
def P028():  # 개인 만년필
    pen(1.3, .07, M(C('#111216'), .18, coat=.7), M(C('#111216'), .18, coat=.7), (0, 0, .08), 18, tip=GOLDM(), clip=GOLDM())
    cyl(.074, .03, GOLDM(), (math.cos(rad(18)) * .2, math.sin(rad(18)) * .2, .08), (0, 90, 18))
def P029(): soft(1.6, .5, .32, FABRIC('#2d3d63'), (0, 0, .16), r=.45); zipper(1.4, 0, .05, .3)
def P030():  # 읽던 책
    rrect(1.2, 1.6, .3, .02, M(C('#f1e8d4'), .9)); rrect(1.24, 1.64, .04, .03, M(C('#365a7a'), .5), (0, 0, -.02))
    rrect(1.24, 1.64, .04, .03, P('book', .55), (0, 0, .3)); box(.08, .4, .005, M(C('#c0392b'), .5), (.25, -.95, .2))
def P031():  # 개인 텀블러 (민트 분체도장)
    cyl(.3, 1.0, M(C('#9fd8cf'), .65), (0, 0, .5), bev=.03); cyl(.305, .12, STEEL(), (0, 0, 1.03), bev=.01)
    cyl(.29, .1, M(C('#22262c'), .35), (0, 0, 1.14), bev=.03); box(.16, .06, .03, M(C('#3a3f48'), .4), (0, -.12, 1.2), bev=.01)
def P032():  # 개인 물병 (투명 파랑)
    cyl(.27, 1.1, M(C('#bfe3ff'), .05, trans=.9), (0, 0, .55), bev=.06); cyl(.25, .7, M(C('#7cc4ff'), .05, trans=.8, ior=1.33), (0, 0, .36))
    cyl(.2, .2, M(C('#1f4f9c'), .4), (0, 0, 1.18), bev=.03); tor(.1, .025, M(C('#1f4f9c'), .4), (0, .22, 1.24), (90, 0, 0))
def P033():  # 개인 도시락통
    rrect(1.3, .86, .36, .16, M(C('#f0e6d2'), .4), bev=.04); rrect(1.32, .88, .1, .17, M(C('#d9cdb4'), .35), (0, 0, .36), bev=.03)
    box(.18, .92, .06, M(C('#2e4a8c'), .6), (0, 0, .46))
def P034():  # 접이식 우산 (남색, 끈)
    fb = FABRIC('#24345c'); cyl(.15, 1.25, fb, (0, 0, .15), (0, 90, 8), bev=.04)
    cyl(.15, .2, fb, (.7, .1, .15), (0, 90, 8), r2=.04); cyl(.1, .35, M(C('#1c1c1f'), .6), (-.78, -.1, .12), (0, 90, 8), bev=.03)
    box(.08, .34, .32, M(C('#3a4b78'), .8), (0, 0, .15), (0, 0, 8))
def P035():  # 손수건 (타탄)
    soft(.92, .92, .04, P('plaid', .95, sheen=.5), (0, 0, .02), r=.15, lumpy=.015, sub=3)
    soft(.9, .45, .04, P('plaid', .95, sheen=.5), (.02, .22, .06), (0, 0, 2), r=.15, lumpy=.015, sub=3)
def P036():  # 핸드크림
    rrect(1.1, .44, .2, .14, P('handcream', .3, coat=.3, rot=90), bev=.08); cyl(.13, .18, W_PL(), (-.62, 0, .12), (0, 90, 0), bev=.02)
    box(.12, .46, .04, M(C('#f3d9d0'), .4), (.58, 0, .06))
def P037(): cyl(.1, .5, M(C('#e0465a'), .3, coat=.4), (0, 0, .1), (0, 90, 15), bev=.02); cyl(.102, .2, W_PL(), (.3, .08, .1), (0, 90, 15), bev=.02)
def P038():  # 휴대용 향수
    rrect(.46, .3, .58, .06, M(C('#ffe4ef'), .03, trans=.95), bev=.04); rrect(.38, .22, .42, .04, M(C('#f7a8c8'), .05, trans=.7), (0, 0, .03))
    cyl(.12, .2, GOLDM(), (0, 0, .68), bev=.02)
def P039(): cyl(.38, .11, M(C('#e9c3b5'), .3, .7), (0, 0, .055), bev=.03); cyl(.26, .012, M(C('#f6d9cd'), .3, .6), (0, 0, .11)); tor(.3, .012, GOLDM(), (0, 0, .11))
def P040():  # 휴대용 빗
    wd = M(C('#c99a62'), .55, bump=.08, bscale=30); sph(.42, wd, (0, .32, .04), (.85, 1, .12)); rrect(.18, .9, .08, .08, wd, (0, -.45, 0), bev=.02)
    sph(.36, M(C('#1d1d1f'), .7), (0, .32, .07), (.85, 1, .1))
    for i in range(30): a = i * 2.399; r_ = .28 * math.sqrt(i / 30); cyl(.012, .06, W_PL(), (math.cos(a) * r_ * .85, .32 + math.sin(a) * r_, .12))
def P041(): soft(.9, .62, .32, FABRIC('#d23a3a'), (0, 0, .16), r=.4); box(.3, .09, .02, W_PL(), (0, 0, .33)); box(.09, .3, .02, W_PL(), (0, 0, .33)); zipper(.8, 0, .3, .26)
def P042():  # 휴대용 칫솔 세트
    rrect(1.5, .38, .2, .17, M(C('#e8f2ff'), .05, trans=.85), bev=.06)
    rrect(1.25, .1, .06, .04, M(C('#3d7be0'), .3), (-.05, -.05, .06)); box(.22, .08, .08, W_PL(), (.52, -.05, .1))
    rrect(.7, .14, .08, .06, M(C('#f4f4f4'), .3), (-.2, .09, .05), bev=.02)
def P043(): soft(.9, .52, .18, M(C('#bfe0ff'), .3, coat=.3), (0, 0, .09), r=.35); sph(.18, M(C('#ffffff'), .9, sheen=.3), (0, 0, .2), (1.3, .6, .4))
def P044(): soft(1.3, .8, .3, M(C('#9fd0f2'), .3, coat=.3), (0, 0, .15), r=.35); rrect(.66, .36, .04, .1, W_PL(), (0, 0, .28), bev=.015); box(.4, .1, .02, M(C('#e1e8ef'), .3), (0, -.06, .32))
def P045(): cyl(.18, .52, M(C('#dff1ff'), .04, trans=.95), (0, 0, .26), bev=.05); cyl(.16, .36, M(C('#9ad0ff'), .05, trans=.6), (0, 0, .19)); cyl(.1, .1, W_PL(), (0, 0, .56)); box(.2, .07, .06, W_PL(), (.06, 0, .64))
def P046():  # 개인 마스크
    o = sph(.5, M(C('#f8f8f6'), .9, sheen=.3), (0, 0, 0), (1, .62, .28))
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.01], context='VERTS'); bm.to_mesh(o.data); bm.free()
    for i in range(3): box(.98, .01, .01, M(C('#e6e6e4'), .9), (0, -.12 + i * .12, .1 + (.02 if i == 1 else 0)))
    for s in (-1, 1): tor(.2, .012, M(C('#f1f1f0'), .9), (s * .58, 0, .02), (0, 0, 0), (.6, 1, 1))
def P047(): soft(1.0, .8, .12, P('ecobag', .95, sheen=.4), (0, 0, .06), r=.2, lumpy=.01, sub=3); tube([(-.3, .4, .1), (-.2, .62, .12), (.2, .62, .12), (.3, .4, .1)], .03, FABRIC('#d8c8a6'))
def P048(): soft(1.3, .78, .42, LEATHER('#d99aa0'), (0, 0, .21), r=.42); zipper(1.15, 0, .02, .4); tor(.07, .015, GOLDM(), (.62, .05, .36), (90, 0, 0))
def P049():  # 개인 간식
    soft(1.2, .55, .12, P('snack', .35, coat=.4), (0, 0, .06), r=.35, sub=2)
    for s in (-1, 1): box(.08, .56, .03, M(C('#b98a5a'), .4), (s * .63, 0, .05))
def P050():  # 접은 카디건
    k = KNIT(C('#9a9ea6')); soft(1.3, 1.0, .22, k, (0, 0, .11), r=.3, sub=2); soft(1.26, .62, .12, k, (0, .18, .26), r=.3, sub=2)
    poly([(-.3, .49), (.3, .49), (0, -.1)], .02, M(C('#7d828a'), .9), (0, 0, .32))
    for i in range(3): cyl(.045, .03, M(C('#e9e0cc'), .3), (0, -.2 - i * .14, .235))

# ---------------- 회사 물건 50종 ----------------
def C001(): rrect(1.02, 1.4, .05, .06, LEATHER('#1f2e55'), (0, 0, 0), bev=.015); doc_stack('doc_approval', 3); box(.3, .08, .06, BLK(), (0, .58, .1)); tube([(-.12, .58, .12), (0, .72, .16), (.12, .58, .12)], .012, STEEL())
def C002(): doc_stack('doc_report', 3); box(.1, .02, .015, STEEL(), (-.32, .54, .03), (0, 0, -40))
def C003(): rrect(.98, 1.34, .02, .03, M(C('#3a64b0'), .4), (.06, -.03, 0), (0, 0, 4)); doc_stack('doc_contract', 2)
def C004(): doc_stack('doc_expense', 3); tube([(.25, .6, .035), (.25, .75, .035), (.32, .75, .035), (.32, .5, .035), (.28, .5, .035), (.28, .68, .035)], .01, STEEL())
def C005(): rrect(1.02, 1.45, .04, .04, M(C('#a5774a'), .6, bump=.05, bscale=20), (0, -.04, 0), bev=.01); doc_stack('doc_minutes', 2); box(.5, .14, .08, STEEL(), (0, .6, .08), bev=.02)
def C006(): doc_stack('doc_plan', 3); box(.06, 1.27, .05, BLK(), (-.44, 0, .03))
def C007(): doc_stack('doc_statement', 4)
def C008(): doc_stack('doc_po', 3); box(.1, .02, .015, STEEL(), (-.32, .54, .03), (0, 0, -40)); box(.12, .3, .01, M(C('#ffd34d'), .5), (.48, .2, .03))
def C009(): doc_stack('doc_tax', 2); rrect(.96, 1.32, .012, .02, M(C('#f4f8ff'), .04, trans=.9), (0, 0, .03))
def C010(): rrect(.46, 1.3, .006, .01, P('receipt', .75), (0, 0, 0), (0, 0, -6)); rrect(.46, .2, .006, .01, PAPER(), (.05, .72, .02), (12, 0, -6))
def C011(): card('card_corp', yaw=-7)
def C012(): card('card_access', yaw=6); cyl(.05, .015, M(C('#dcdcdc'), .3), (-.3, .18, .012)); tube([(-.3, .2, .03), (-.42, .45, .04), (-.6, .6, .04)], .03, M(C('#2e4a8c'), .6))
def C013(): key(STEEL(), (-.2, -.15, 0), 0, L=.58); tor(.17, .02, STEEL(), (-.36, .02, .03), (80, 0, 20)); rrect(.32, .42, .02, .04, P('tag_office', .4), (-.55, .3, 0), (0, 0, 12))
def C014(): key(STEEL(), (-.15, -.12, 0), 0, L=.42, bowR=.12); tor(.14, .018, STEEL(), (-.28, .02, .03), (80, 0, 20)); rrect(.3, .4, .02, .04, P('tag_cabinet', .4), (-.5, .28, 0), (0, 0, -10))
def C015(): key(BRASS(), (-.25, -.15, 0), 0, L=.8, bowR=.19, double=True); tor(.18, .022, STEEL(), (-.44, .05, .03), (80, 0, 20)); rrect(.34, .44, .02, .04, P('tag_safe', .4), (-.68, .35, 0), (0, 0, 8))
def C016(): rrect(.62, .9, .015, .04, P('badge_staff', .3, coat=.4), (0, -.1, .01)); rrect(.68, .96, .01, .05, M(C('#f0f6ff'), .04, trans=.9), (0, -.1, .028)); tube([(-.2, .38, .03), (-.35, .8, .04), (0, 1.0, .04), (.35, .8, .04), (.2, .38, .03)], .028, M(C('#2f6bd0'), .6)); box(.16, .08, .04, STEEL(), (0, .4, .03))
def C017():
    for i in range(6): rrect(.9, .52, .012, .02, P('bizcard', .5) if i == 5 else M(C('#f7f7f5'), .6), (i * .01, i * .006, i * .013), (0, 0, -3 + i * .8))
def C018(): rrect(.56, .2, .1, .05, M(C('#1f2e55'), .35, coat=.3), bev=.02); sticker('logo_strip', .36, .1, (-.03, 0, .1)); usb_conn(.28, 0, .05); box(.12, .06, .04, M(C('#1f2e55'), .4), (-.34, 0, .05))
def C019(): rrect(.84, 1.2, .16, .08, M(C('#a7adb7'), .35, .8), bev=.03); sticker('asset_tag', .5, .25, (0, -.35, .16)); sticker('logo_strip_w', .44, .11, (0, .3, .16))
def C020(): rrect(1.86, 2.56, .1, .18, M(C('#22314f'), .75), bev=.04); rrect(1.7, 2.4, .05, .12, M(C('#3c414b'), .3, .6), (0, 0, .1)); rrect(1.56, 2.26, .006, .08, P('scr_tablet_company', .15, coat=.6, rot=90), (0, 0, .15))
def C021(): sph(.42, M(C('#1f2024'), .35, coat=.2), (0, 0, .02), (.7, 1.1, .4)); cyl(.045, .1, M(C('#555555'), .5), (0, .2, .16), (0, 90, 0)); sticker('asset_tag', .3, .15, (0, -.2, .15), (-20, 0, 0))
def C022(): rrect(.64, .78, .3, .08, M(C('#5f646d'), .55), bev=.03); sticker('asset_tag', .42, .21, (0, -.1, .3)); tube([(0, .39, .1), (.1, .7, .06), (.5, .8, .04), (.6, .5, .04)], .03, M(C('#2a2b2f'), .5))
def C023(): rrect(1.4, .4, .16, .08, M(C('#b7bcc4'), .3, .8), bev=.03); [rrect(.16, .03, .07, .01, M(C('#0e0e10'), .3), (-.45 + i * .3, -.2, .045), (90, 0, 0)) for i in range(4)]; sticker('asset_tag', .3, .15, (.3, .05, .16)); tube([(.7, 0, .06), (.9, .1, .04), (1.1, -.1, .04)], .03, BLK())
def C024():  # 업무용 계산기
    rrect(1.0, 1.45, .12, .08, M(C('#3a3e46'), .45), bev=.03); rrect(.82, .3, .01, .03, P('calc_lcd', .3), (0, .45, .12))
    for r in range(5):
        for c_ in range(4): rrect(.17, .13, .05, .03, M(C('#f08a2b'), .4) if (r, c_) == (4, 3) else M(C('#d9dce2'), .4), (-.3 + c_ * .2, .14 - r * .18, .12), bev=.012)
def C025(): rrect(.36, .36, .95, .06, M(C('#9a5b2e'), .45, bump=.05, bscale=20), bev=.02); rrect(.38, .38, .08, .06, M(C('#c0392b'), .6), bev=.01); cyl(.1, .06, BRASS(), (0, 0, .97))
def C026(): rrect(.62, .46, .26, .06, BLK(), bev=.03); rrect(.5, .34, .012, .04, M(C('#c0392b'), .5), (0, 0, .26)); cyl(.16, .4, BLK(), (0, 0, .46), bev=.05); sph(.2, BLK(), (0, 0, .68), (1, 1, .7))
def C027(): cyl(.45, .16, M(C('#7c1d1d'), .35, .3), (0, 0, .08), bev=.02); cyl(.38, .02, M(C('#c0272d'), .85), (0, 0, .16)); cyl(.46, .06, M(C('#7c1d1d'), .35, .3), (.55, .55, .03), bev=.02)
def C028():  # 스테이플러
    rrect(1.4, .38, .1, .1, BLK(), bev=.03); rrect(1.3, .32, .16, .12, M(C('#2f6bd0'), .35, coat=.3), (.04, 0, .14), (0, -3, 0), bev=.05)
    rrect(.3, .3, .03, .05, STEEL(), (-.5, 0, .1)); cyl(.06, .4, STEEL(), (.62, 0, .14), (90, 0, 0))
def C029(): rrect(.72, .4, .18, .02, P('staples_box', .5), bev=.006)
def C030(): rrect(1.3, .72, .18, .1, M(C('#808792'), .4, .5), bev=.03); rrect(1.1, .32, .14, .1, BLK(), (0, .12, .2), (-4, 0, 0), bev=.04); box(1.0, .08, .02, M(C('#c9cdd3'), .4), (0, -.3, .19))
def C031():  # 사무용 가위
    st = STEEL(); h = M(C('#2f6bd0'), .4, coat=.3)
    for s in (-1, 1): poly([(0, -.04), (.8, -.01), (.8, .01), (0, .04)], .025, st, (0, 0, .02 if s > 0 else 0), (0, 0, s * 9))
    tor(.16, .045, h, (-.32, .14, .03), (0, 0, 0), (1.2, 1, 1)); tor(.14, .045, h, (-.32, -.14, .03), (0, 0, 0), (1.3, 1, 1)); cyl(.035, .06, st, (0, 0, .04))
def C032(): rrect(1.25, .22, .14, .07, M(C('#f2c230'), .35, coat=.3), bev=.03); poly([(0, -.07), (.32, -.07), (.42, .07), (0, .07)], .012, STEEL(), (.6, 0, .06)); box(.16, .1, .04, BLK(), (.1, 0, .15), bev=.01)
def C033(): soft(1.1, .46, .38, M(C('#1c1d22'), .25, coat=.5), (0, 0, .19), r=.35); ring(.3, .17, .22, M(C('#eef2f5'), .2, trans=.6), (.1, 0, .4), (0, 90, 0)); box(.12, .44, .06, STEEL(), (-.5, 0, .42))
def C034(): ring(.42, .26, .14, M(C('#f4f2ea'), .6)); ring(.43, .41, .145, M(C('#e7d27c'), .5)); ring(.26, .2, .14, M(C('#c4a274'), .8))
def C035(): cyl(.17, .66, W_PL(), (0, 0, .33), bev=.02); cyl(.172, .36, M(C('#2f6bd0'), .4), (0, 0, .33)); cyl(.18, .28, M(C('#2f6bd0'), .3, coat=.3), (0, 0, .78), bev=.03)
def C036(): soft(.95, .34, .3, M(C('#7fb9ff'), .1, trans=.5), (0, 0, .15), r=.4); cyl(.11, .26, W_PL(), (-.1, 0, .15), (90, 0, 0)); box(.18, .08, .06, W_PL(), (.52, 0, .05), (0, 0, 0), bev=.01)
def C037(): rrect(2.1, .34, .035, .03, P('ruler', .2, coat=.3), bev=.01)
def C038():  # 문서 클립 (코팅 클립 5개)
    for i, (col, x, y, a) in enumerate([('#e74c3c', -.3, .1, 10), ('#3498db', .05, .2, -20), ('#2ecc71', .3, -.05, 35), ('#f1c40f', -.1, -.2, -5), ('#9b59b6', .25, -.35, 60)]):
        ca, sa = math.cos(rad(a)), math.sin(rad(a)); pts = [(-.18, -.05), (.16, -.05), (.18, 0), (.16, .05), (-.2, .05), (-.22, 0), (-.2, -.03), (.12, -.03), (.13, 0), (.12, .02), (-.12, .02)]
        tube([(x + px * ca - py * sa, y + px * sa + py * ca, .02 + i * .006) for px, py in pts], .013, M(C(col), .35, coat=.3))
def C039():  # 집게 클립
    for i, (x, y, a, s) in enumerate([(-.3, .05, 10, 1.), (.15, .15, -15, .85), (0, -.3, 30, .7)]):
        o = poly([(-.22 * s, 0), (.22 * s, 0), (.14 * s, .26 * s), (-.14 * s, .26 * s)], .22 * s, BLK(), (x, y, 0), (90, 0, a), bev=.01); o.location.z = 0
        tube([(x - .18 * s, y - .05, .26 * s), (x - .2 * s, y + .25 * s, .32 * s), (x + .2 * s, y + .25 * s, .32 * s), (x + .18 * s, y - .05, .26 * s)], .012, STEEL())
def C040():
    for i in range(10): rrect(.8, .8, .015, .01, M(C('#f8dc5c'), .7) if i < 9 else P('postit_corp', .7), (0, 0, i * .015))
def C041():
    for i, col in enumerate(['#f9e43a', '#ff5fa2', '#62e05b']): rrect(.95, .22, .13, .06, M(C(col), .35, coat=.3), (.02 * i, .3 - i * .3, 0), (0, 0, 4 - i * 3), bev=.03); rrect(.3, .24, .15, .07, M(C(col, .6), .35), (.4 + .02 * i, .3 - i * .3, 0), (0, 0, 4 - i * 3), bev=.03)
def C042():
    for i, col in enumerate(['#22356b', '#1d1d20']): pen(1.15, .05, M(C(col), .3, coat=.3), M(C(col), .3, coat=.3), (0, .15 - i * .3, .05), 6 - i * 10, tip=STEEL(), clip=STEEL())
    sticker('logo_strip', .3, .075, (-.1, .14, .1), (0, 0, 6))
def C043():
    for i, col in enumerate(['#1b1b1b', '#d42e2e', '#2f5fd0']): cyl(.09, .95, W_PL(), (0, .3 - i * .3, .09), (0, 90, 3 - i * 4), bev=.02); cyl(.095, .32, M(C(col), .35, coat=.3), (.5, .3 - i * .3 + .03, .09), (0, 90, 3 - i * 4), bev=.03)
def C044(): rrect(1.0, .46, .1, .06, M(C('#3a3a3e'), .95, sheen=.5)); soft(.98, .44, .26, M(C('#121a33'), .3, coat=.4), (0, 0, .22), r=.3); box(.6, .2, .04, M(C('#2b3450'), .6), (0, 0, .36))
def C045(): rrect(1.1, 1.42, .32, .04, M(C('#2a5bb5'), .5), bev=.02); rrect(.5, .17, .006, .02, P('binder_label', .5), (0, -.4, .32)); ring(.1, .07, .01, STEEL(), (0, .45, .32))
def C046(): rrect(1.32, .94, .025, .02, P('envelope', .85), (0, 0, 0), (0, 0, -5)); cyl(.06, .02, M(C('#9b7a4e'), .7), (.45, .1, .03)); cyl(.06, .02, M(C('#9b7a4e'), .7), (.45, -.15, .03)); tube([(.45, .1, .05), (.5, -.02, .05), (.45, -.15, .05), (.38, -.3, .03)], .008, M(C('#f0e6d0'), .9))
def C047(): rrect(.9, 1.25, .14, .05, P('note_company', .5), bev=.02); box(.05, 1.27, .15, M(C('#141c33'), .6), (.3, 0, .07))
def C048():  # 탁상 달력(삼각 받침)
    o = rrect(1.24, .88, .012, .01, P('calendar', .6)); o.data.transform(Matrix.Translation((0, .44, 0))); o.location = (0, -.3, .03); o.rotation_euler = (rad(70), 0, 0)
    b = rrect(1.24, .88, .012, .01, M(C('#3b3b40'), .7)); b.data.transform(Matrix.Translation((0, -.44, 0))); b.location = (0, .3, .03); b.rotation_euler = (rad(-70), 0, 0)
    rrect(1.3, .7, .03, .02, M(C('#3b3b40'), .7))
    for i in range(14): tor(.045, .009, STEEL(), (-.55 + i * .085, 0, .86), (0, 90, 0))
def C049():  # 탕비실 머그컵
    cyl(.38, .78, CYLDECAL('mug_decal', C('#fbfbf8')), (0, 0, .39), bev=.03); cyl(.33, .02, M(C('#ececea'), .2), (0, 0, .77))
    cyl(.32, .05, M(C('#3a2416'), .1, coat=.6), (0, 0, .7)); tor(.2, .055, M(C('#fbfbf8'), .18, coat=.5), (.45, 0, .42), (90, 0, 0), (1, .9, 1.25))
def C050():  # 회사 공용 문구 세트 (투명 상자)
    rrect(1.4, .9, .36, .08, M(C('#eef6fb'), .05, trans=.85), bev=.02)
    for i, col in enumerate(['#22356b', '#d42e2e', '#2f5fd0', '#1b1b1b']): cyl(.04, .9, M(C(col), .35), (0, .25 - i * .12, .1 + i * .02), (0, 90, 2 - i * 2))
    rrect(.3, .16, .1, .03, M(C('#f2f2f2'), .6), (-.4, -.25, .05)); rrect(.4, .2, .06, .02, M(C('#f8dc5c'), .6), (.4, -.25, .05))
    rrect(.5, .02, .12, .01, P('logo_strip_w', .4), (0, -.46, .14), (90, 0, 0))

ITEMS = [('P%03d' % i) for i in range(1, 51)] + [('C%03d' % i) for i in range(1, 51)]
YAW = {'P001': -14, 'P002': 12, 'P003': -10, 'P006': 18, 'P011': -12, 'P013': 10, 'P020': -8, 'P024': 12, 'P026': -8, 'P027': 10, 'P030': -10, 'P033': -10, 'P034': 14, 'P041': 10, 'P044': -8, 'P048': 8, 'P049': -10, 'P050': 6,
       'C001': 6, 'C002': -6, 'C006': 8, 'C017': 10, 'C019': -10, 'C020': 10, 'C022': -12, 'C024': -8, 'C028': -14, 'C030': 10, 'C033': -12, 'C037': 12, 'C044': -10, 'C045': 8, 'C047': -8, 'C050': -6}

# ---------------- 무대 ----------------
def stage():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.cycles.film_transparent_glass = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (.86, .85, .82, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .32
    bpy.ops.mesh.primitive_plane_add(size=40); fl = bpy.context.object; fl.name = 'floor'; fl.is_shadow_catcher = True
    def area(loc, power, size, col):
        bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object; L.data.energy = power; L.data.size = size; L.data.color = col
        L.rotation_euler = (Vector((0, 0, .3)) - L.location).to_track_quat('-Z', 'Y').to_euler()
    area((-3.4, 2.2, 5.2), 330, 3.0, (1, .95, .86))   # 왼쪽 위(화면 기준) 따뜻한 주광
    area((3.6, -2.4, 2.6), 70, 4.0, (.86, .9, 1))     # 오른쪽 앞 보조광
    area((.5, 4.2, 3.0), 120, 2.5, (1, 1, 1))         # 뒤쪽 테두리광
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = rad(50); co.location = (0, -12 * math.cos(e), 12 * math.sin(e)); co.rotation_euler = (rad(90 - 50), 0, 0)
    return sc, co, fl

def frame(sc, co, objs, res=448, pad=1.34):
    dg = bpy.context.evaluated_depsgraph_get(); inv = co.matrix_world.inverted(); xs, ys = [], []
    for o in objs:
        ev = o.evaluated_get(dg)
        for c in ev.bound_box:
            p = inv @ (o.matrix_world @ Vector(c)); xs.append(p.x); ys.append(p.y)
    cx, cy, w, h = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, max(xs) - min(xs), max(ys) - min(ys)
    s = max(w, h) * pad; co.data.ortho_scale = s; co.data.shift_x = cx / s; co.data.shift_y = cy / s - .02
    sc.render.resolution_x = sc.render.resolution_y = res
    return s

def build(iid):
    sc, co, fl = stage(); NEW.clear(); _mc.clear()
    globals()[iid]()
    objs = [o for o in NEW if o.name in bpy.data.objects]
    dg = bpy.context.evaluated_depsgraph_get(); conv = []
    for o in objs:  # 곡선(케이블·고리)은 메시로 바꿔야 화면 맞춤 범위가 정확함
        if o.type == 'CURVE':
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n = bpy.data.objects.new(o.name + 'm', me); n.matrix_world = o.matrix_world.copy()
            bpy.context.collection.objects.link(n); bpy.data.objects.remove(o); conv.append(n)
        else: conv.append(o)
    objs = conv
    yaw = YAW.get(iid, 0)
    if yaw:
        R = Matrix.Rotation(rad(yaw), 4, 'Z')
        for o in objs: o.matrix_world = R @ o.matrix_world
    bpy.context.view_layer.update()
    s = frame(sc, co, objs)
    # 1) 물체만(그림자 받는 바닥 숨김)
    fl.hide_render = True; sc.cycles.samples = 28; sc.render.resolution_percentage = 100
    sc.render.filepath = os.path.join(OUT, 'item', iid + '.png'); bpy.ops.render.render(write_still=True)
    # 2) 접촉 그림자만(물체는 카메라에서 숨기고 그림자는 그대로)
    fl.hide_render = False
    for o in objs: o.visible_camera = False
    sc.cycles.samples = 16; sc.render.resolution_percentage = 50
    sc.render.filepath = os.path.join(OUT, 'shadow', iid + '.png'); bpy.ops.render.render(write_still=True)
    return s

if __name__ == '__main__':
    meta = {}; mp = os.path.join(OUT, 'meta.json')
    if os.path.exists(mp): meta = json.load(open(mp))
    for iid in ITEMS:
        if ONLY and iid not in ONLY: continue
        t = time.time()
        try: meta[iid] = {'ortho': build(iid)}; print('ITEM', iid, round(time.time() - t, 1), flush=True)
        except Exception as ex:
            import traceback; traceback.print_exc(); print('FAIL', iid, ex, flush=True)
        json.dump(meta, open(mp, 'w'), indent=0)
    if not ONLY: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'pack_items_last.blend'))
