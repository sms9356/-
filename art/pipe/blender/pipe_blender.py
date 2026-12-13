# 정수기 배관(pipe) — Blender 원본
#   배관 조각: 정면 정투영(벽에 붙은 점검 패널을 똑바로 봄), 재질 5종 × 모양 6방향(가로 · 세로 · 곡선 4) + 마감판 + 확장용 4종
#             패스 둘: _obj(본체 + 패널에 드리운 그림자) / _mask(유리 안쪽 물길 — 게임이 물을 이 모양으로 잘라 그림)
#   퍼즐 보드(프레임 + 타일 18칸), 연결 배관(정수기 → 보드), 출수 배관(보드 → 컵), 정수기 5종(본체 + 물통 마스크), 컵 10종(본체 + 물 마스크), 컵 선반
#   사무실 배경 5종: 정면에서 8° 내려다봄, 창 유리는 holdout(게임이 하늘을 뒤에 그림), 레이어 bg / front
# 실행: blender -b --python pipe_blender.py -- <출력폴더> [tiles] [board] [disp] [cups] [bg] [bg:이름]
import bpy, bmesh, math, sys, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'v28'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(HERE, 'render'); WHAT = set(ARGS[1:])
sys.argv = [sys.argv[0]]
import mosq_blender as B
from mosq_blender import M, WOOD, HOLD, box, cyl, ell, plane, tube, lathe, rrect, prim, smooth, P, plant, C, torus
B.TEX = os.path.join(HERE, 'tex')
os.makedirs(OUT, exist_ok=True); rad = math.radians
SAVE_BLEND = os.environ.get('PIPE_SAVE_BLEND'); SPP = int(os.environ.get('PIPE_SPP', 24))

PPM = 280.0; S = 4                      # 도트 1칸 = 1/280 m, 렌더는 4배
T = 42 / PPM                            # 타일 한 변(0.15 m)
R = .024; ZA = .034                     # 배관 반지름 · 축 높이(패널 위)
AW, AH = 426, 274
META = {}

def reset(spp=SPP):
    sc = B.reset(spp); sc.cycles.film_transparent_glass = True; sc.cycles.use_denoising = True; return sc

def GLASS(col='#eef6ff', rough=.04, ior=1.45, k=1.):
    m = bpy.data.materials.new('glass'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*C(col), 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = k; b.inputs['IOR'].default_value = ior; return m
def AGLASS(col='#e4f2ff', a=.26, rough=.08):
    """배관 관찰창 유리: 굴절 대신 반투명(알파) — 뒤의 타일과 게임이 그리는 물이 비쳐 보이게"""
    return M(col, rough, coat=.7, alpha=a)
def EMIT(col='#ffffff'):
    m = bpy.data.materials.new('em'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*C(col), 1); e.inputs['Strength'].default_value = 1
    nt.links.new(e.outputs[0], o.inputs['Surface']); return m

def cam_top(sc, w, h, cx=0., cy=0.):
    """위에서 똑바로(-Z) 보는 정투영. w, h는 도트 칸 수"""
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h) / PPM
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = (cx, cy, 5); co.rotation_euler = (0, 0, 0); cam.clip_end = 20
    sc.render.resolution_x, sc.render.resolution_y = w * S, h * S; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update(); return co

def cam_front(sc, w, h, cx, vz, elev):
    """정면에서 elev° 내려다봄. (cx, vz)는 화면 가운데의 가로 위치와 세로(투영) 위치"""
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h) / PPM
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = rad(elev); d = 8; tz = vz / math.cos(e)
    co.location = (cx, -d * math.cos(e), tz + d * math.sin(e)); co.rotation_euler = (rad(90 - elev), 0, 0)
    cam.clip_end = 40; sc.render.resolution_x, sc.render.resolution_y = w * S, h * S; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update(); return co

def proj(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x * sc.render.resolution_x / S, 2), round((1 - v.y) * sc.render.resolution_y / S, 2)]

def light_panel(k=1.):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 3.4 * k; s.data.angle = rad(5)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.0, 1.1, 1.7))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .95, .88)
    bpy.ops.object.light_add(type='AREA', location=(.8, -.6, 1.2)); a = bpy.context.object; a.data.energy = 18 * k; a.data.size = 1.2; a.data.color = (.86, .92, 1)
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()

def light_front(k=1., warm=False, night=False):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = (1.2 if night else 3.0) * k; s.data.angle = rad(6)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.1, -1.3, 1.6))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .88, .74) if warm else (1, .95, .88)
    bpy.ops.object.light_add(type='AREA', location=(.9, -1.6, .9)); a = bpy.context.object; a.data.energy = (22 if night else 50) * k; a.data.size = 2.2
    a.data.color = (.62, .72, 1) if night else (.9, .93, 1)
    a.rotation_euler = (Vector((0, 0, .3)) - a.location).to_track_quat('-Z', 'Y').to_euler()

def catcher(z=0., size=4.):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z)); f = bpy.context.object; f.is_shadow_catcher = True; return f

def axis_rot(u):
    """원기둥(Z축)을 방향 u(가로 x / 세로 y)로 눕히는 회전"""
    return (0, 90, 0) if abs(u[0]) > .5 else (90, 0, 0)

# ---------------- 배관 재질 5종 ----------------
def MAT(name):
    if name == 'steel':
        return dict(body=M('#cfd4dc', .2, 1.), dark=M('#8e959f', .3, 1.), bolt=M('#e6e9ee', .25, 1.), glass=AGLASS('#e8f4ff'), gasket=M('#26282d', .8))
    if name == 'copper':
        return dict(body=M('#c9784a', .28, 1.), dark=M('#8a4a2a', .35, 1.), bolt=M('#e1a578', .25, 1.), glass=AGLASS('#fff3e6'), gasket=M('#2b2220', .8))
    if name == 'acrylic':
        return dict(body=M('#cfe6f7', .12, coat=.6, alpha=.55), dark=M('#9cc6e6', .2, coat=.5), bolt=M('#dfe8f0', .3, .6), glass=AGLASS('#eef8ff', .2), gasket=M('#5b7f99', .5))
    if name == 'pvc':
        return dict(body=M('#ece5d2', .55, coat=.15), dark=M('#cfc6ae', .6), bolt=M('#9aa0a8', .3, .9), glass=AGLASS('#f4f6f8', .32), gasket=M('#3a3a3a', .8))
    if name == 'industrial':
        return dict(body=M('#3d434c', .38, .9), dark=M('#2a2e35', .45, .9), bolt=M('#d6ae52', .28, 1.), glass=AGLASS('#e6f2ff'), gasket=M('#1d1f23', .85), brass=M('#cfa448', .3, 1.))
    raise KeyError(name)
MATS = ['steel', 'copper', 'acrylic', 'pvc', 'industrial']

def collar(m, p, u, length=.016, r=R * 1.12):
    o = cyl(r, length, m, (p[0], p[1], ZA), axis_rot(u), v=40); o.location = (p[0], p[1], ZA); return o
def flange(mm, p, u, mat):
    """타일 가장자리 연결부: 플랜지 · 고무 패킹 · 볼트 2개"""
    f = cyl(.031, .007, mm['brass'] if 'brass' in mm and mat == 'industrial' else mm['dark'], (p[0], p[1], ZA), axis_rot(u), v=48); f.location = (p[0], p[1], ZA)
    gk = (p[0] - u[0] * .0045, p[1] - u[1] * .0045)
    g = cyl(.027, .002, mm['gasket'], (gk[0], gk[1], ZA), axis_rot(u), v=40); g.location = (gk[0], gk[1], ZA)
    side = (-u[1], u[0])
    for s in (-1, 1):
        b = cyl(.0042, .004, mm['bolt'], (0, 0, 0), (0, 0, 0), v=12); b.location = (p[0] + side[0] * s * .022, p[1] + side[1] * s * .022, ZA + .028)

def pipe_piece(dirs, mat, core_only=False):
    """dirs: 열린 방향 목록 [(ux, uy), ...] 2개(곧은 / 굽은). 반환: (보이는 물체, 물길 core 물체)"""
    mm = MAT(mat); h = T / 2; objs = []; core = []
    before = set(bpy.context.scene.objects)
    a, b = dirs
    if abs(a[0] + b[0]) < 1e-6 and abs(a[1] + b[1]) < 1e-6:          # 곧은 배관
        u = (abs(a[0]), abs(a[1])); L = T
        g = cyl(R, L - .03, mm['glass'], (0, 0, ZA), axis_rot(u), v=48); g.location = (0, 0, ZA); g.name = 'glass'
        c = cyl(R * .62, L - .034, EMIT(), (0, 0, ZA), axis_rot(u), v=32); c.location = (0, 0, ZA); c.name = 'core'; core.append(c)
        for s in (-1, 1):
            e = (u[0] * s * (h - .002), u[1] * s * (h - .002)); flange(mm, e, (u[0] * s, u[1] * s), mat)
            cc = (u[0] * s * (h - .016), u[1] * s * (h - .016)); collar(mm['body'], cc, u, .02)
        if mat == 'industrial':
            for s in (-1, 1): collar(mm['brass'], (u[0] * s * .026, u[1] * s * .026), u, .006, R * 1.06)
        if mat == 'pvc':
            for s in (-1, 1): collar(mm['body'], (u[0] * s * (h - .034), u[1] * s * (h - .034)), u, .02, R * 1.04)
    else:                                                                  # 굽은 배관(모서리를 중심으로 하는 1/4 원)
        cx, cy = (a[0] + b[0]) * h, (a[1] + b[1]) * h
        t0 = math.atan2(a[1] * h - cy, a[0] * h - cx); t1 = math.atan2(b[1] * h - cy, b[0] * h - cx)
        d = (t1 - t0 + math.pi) % (2 * math.pi) - math.pi
        pts = [(cx + h * math.cos(t0 + d * i / 28), cy + h * math.sin(t0 + d * i / 28), ZA) for i in range(29)]
        g = tube(pts, R, mm['glass']); g.data.bevel_resolution = 8; g.name = 'glass'
        c = tube(pts, R * .62, EMIT()); c.name = 'core'; core.append(c)
        for u in (a, b):
            flange(mm, (u[0] * (h - .002), u[1] * (h - .002)), u, mat)
            collar(mm['body'], (u[0] * (h - .016), u[1] * (h - .016)), (abs(u[0]), abs(u[1])), .02)
        tm = t0 + d / 2; mp = (cx + h * math.cos(tm), cy + h * math.sin(tm)); tg = (-math.sin(tm), math.cos(tm))
        band = cyl(R * 1.1, .012, mm['brass'] if mat == 'industrial' else mm['body'], (0, 0, 0), (0, 0, 0), v=40)
        band.location = (mp[0], mp[1], ZA); band.rotation_euler = Vector((tg[0], tg[1], 0)).to_track_quat('Z', 'Y').to_euler()
    objs = [o for o in bpy.context.scene.objects if o not in before]
    return objs, core

DIRV = {1: (0, 1), 2: (1, 0), 4: (0, -1), 8: (-1, 0)}
SHAPES = {'h': 10, 'v': 5, 'ur': 3, 'rd': 6, 'dl': 12, 'lu': 9}

def two_pass(sc, objs, core, tag, glass_hidden_in_mask=True):
    """_obj(그림자 포함) → _mask(물길만, 나머지 holdout)"""
    for c in core: c.visible_camera = False; c.visible_shadow = False
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, tag + '.blend')); return
    sc.cycles.samples = SPP; sc.render.filepath = os.path.join(OUT, tag + '_obj.png'); bpy.ops.render.render(write_still=True)
    hold = HOLD()
    for o in sc.objects:
        if o.type not in ('MESH', 'CURVE'): continue
        if o in core: o.visible_camera = True; continue
        if o.is_shadow_catcher: o.visible_camera = False; continue
        if o.name.startswith('glass') and glass_hidden_in_mask: o.visible_camera = False; continue
        o.data.materials.clear(); o.data.materials.append(hold)
    sc.cycles.samples = 1; sc.cycles.use_denoising = False
    sc.render.filepath = os.path.join(OUT, tag + '_mask.png'); bpy.ops.render.render(write_still=True)

def render_tile(mat, shape):
    sc = reset(); light_panel(); catcher()
    m = SHAPES[shape]; dirs = [DIRV[b] for b in (1, 2, 4, 8) if m & b]
    objs, core = pipe_piece(dirs, mat)
    cam_top(sc, 42, 42); two_pass(sc, objs, core, 'pipe_%s_%s' % (mat, shape))

def render_cap():
    sc = reset(); light_panel(); catcher()
    p = rrect(.05, .05, .006, .006, M('#8d949e', .3, .9), (0, 0, 0)); box(.046, .046, .002, M('#a5acb5', .35, .9), (0, 0, .006), .001)
    for sx in (-1, 1):
        for sy in (-1, 1): cyl(.0045, .004, M('#e3e6ea', .25, 1.), (sx * .016, sy * .016, .007), v=14)
    cam_top(sc, 42, 42)
    if not SAVE_BLEND: sc.render.filepath = os.path.join(OUT, 'pipe_cap_obj.png'); bpy.ops.render.render(write_still=True)

def render_ext(kind):
    """확장용(게임 규칙에는 쓰지 않음): T자 · 십자 · 마감 캡 · 밸브 — 스테인리스"""
    sc = reset(); light_panel(); catcher(); mm = MAT('steel'); h = T / 2
    arms = {'tee': [(1, 0), (-1, 0), (0, -1)], 'cross': [(1, 0), (-1, 0), (0, 1), (0, -1)], 'capend': [(-1, 0)], 'valve': [(1, 0), (-1, 0)]}[kind]
    for u in arms:
        ln = h - .004; ctr = (u[0] * ln / 2, u[1] * ln / 2)
        g = cyl(R, ln, mm['glass'], (0, 0, ZA), axis_rot(u), v=48); g.location = (ctr[0], ctr[1], ZA)
        flange(mm, (u[0] * (h - .002), u[1] * (h - .002)), u, 'steel')
    if kind in ('tee', 'cross'): ell(R * 1.35, R * 1.35, R * 1.35, mm['body'], (0, 0, ZA))
    if kind == 'capend': ell(R * 1.2, R * 1.2, R * 1.2, mm['body'], (0, 0, ZA))
    if kind == 'valve':
        collar(mm['body'], (0, 0), (1, 0), .03, R * 1.3); cyl(.005, .03, mm['body'], (0, 0, ZA))
        torus(.02, .004, M('#d23b3b', .35), (0, 0, ZA + .03))
        for a in (0, 90): b = box(.04, .004, .004, M('#d23b3b', .35), (0, 0, ZA + .028)); b.rotation_euler = (0, 0, rad(a))
    cam_top(sc, 42, 42)
    if not SAVE_BLEND: sc.render.filepath = os.path.join(OUT, 'ext_%s_obj.png' % kind); bpy.ops.render.render(write_still=True)

def render_inlet(mat):
    """정수기 → 보드 왼쪽 가장자리(32칸). 오른쪽 끝 = 보드 타일 가장자리"""
    sc = reset(); light_panel(); catcher(); mm = MAT(mat); L = 32 / PPM
    g = cyl(R, L - .02, mm['glass'], (0, 0, ZA), (0, 90, 0), v=48); g.location = (-L / 2 - .004, 0, ZA); g.name = 'glass'
    c = cyl(R * .62, L - .02, EMIT(), (0, 0, ZA), (0, 90, 0), v=32); c.location = (-L / 2 - .004, 0, ZA); c.name = 'core'
    flange(mm, (-.002, 0), (1, 0), mat); collar(mm['body'], (-.016, 0), (1, 0), .02)
    collar(mm['body'], (-L + .012, 0), (1, 0), .024, R * 1.2)
    cam_top(sc, 32, 42, -L / 2, 0); two_pass(sc, None, [c], 'inlet_%s' % mat)
    META['inlet'] = {'w': 32, 'h': 42}

def render_outlet(mat):
    """보드 오른쪽 가장자리 → 아래로 꺾인 수도꼭지. 그림 30×64칸, 위에서 21칸 = 행 가운데"""
    sc = reset(); light_panel(); catcher(); mm = MAT(mat); W_, H_ = 30, 64
    x1 = .055; rr = .03; ybot = -.105
    pts = [(.004, 0, ZA)] + [(x1, 0, ZA)] + [(x1 + rr * math.sin(rad(a)), -rr + rr * math.cos(rad(a)), ZA) for a in range(10, 91, 10)] + [(x1 + rr, ybot, ZA)]
    g = tube(pts, R * .92, mm['glass']); g.data.bevel_resolution = 8; g.name = 'glass'
    c = tube(pts, R * .56, EMIT()); c.name = 'core'
    flange(mm, (.002, 0), (-1, 0), mat); collar(mm['body'], (.016, 0), (1, 0), .02)
    n = cyl(R * 1.18, .026, mm['body'], (x1 + rr, ybot - .006, ZA), (90, 0, 0), v=40); n.location = (x1 + rr, ybot + .006, ZA)
    m2 = cyl(R * .8, .012, mm['dark'], (0, 0, 0), (90, 0, 0), v=32); m2.location = (x1 + rr, ybot - .012, ZA)
    cx = W_ / 2 / PPM; cy = (H_ / 2 - 21) / PPM
    cam_top(sc, W_, H_, cx, -cy); two_pass(sc, None, [c], 'outlet_%s' % mat)
    META['outlet'] = {'w': W_, 'h': H_, 'row_y': 21, 'nozzle': [round((x1 + rr) * PPM, 1), round(21 + (-ybot + .018) * PPM, 1)]}

# ---------------- 퍼즐 보드 ----------------
def render_board():
    """프레임(바깥 270×150) + 타일 6×3(42칸). 그림 288×168: 오른쪽 · 아래로 그림자 여유"""
    sc = reset(); light_panel(); catcher(-.0005)
    W6, H3 = 6 * T, 3 * T; fw, fh = 270 / PPM, 150 / PPM
    fr = rrect(fw, fh, .02, .01, M('#7d838c', .35, .85, bump=.01, bscale=60), (0, 0, 0)); fr.name = 'frame'
    rrect(fw - .016, fh - .016, .002, .006, M('#5d636c', .4, .85), (0, 0, .02))
    box(W6 + .01, H3 + .01, .012, M('#1b1e23', .6), (0, -.0, .012), .002)
    for i in range(6):
        for j in range(3):
            x = -W6 / 2 + T * (i + .5); y = -H3 / 2 + T * (j + .5)
            box(T - .006, T - .006, .006, M('#353a42' if (i + j) % 2 else '#30343c', .55, .4, bump=.015, bscale=90), (x, y, .022), .003)
    # 위 테두리의 노랑 · 검정 안전 띠
    n = 26
    for k in range(n):
        b = box(fw * .8 / n, .006, .0015, M('#f0c419' if k % 2 else '#1d1d1d', .5), (-fw * .4 + fw * .8 / n * (k + .5), fh / 2 - .009, .02), 0)
    for sx in (-1, 1):
        for sy in (-1, 1): cyl(.006, .005, M('#e3e6ea', .25, 1.), (sx * (fw / 2 - .012), sy * (fh / 2 - .012), .02), v=16)
    for sx in (-1, 0, 1):
        for sy in (-1, 1):
            if sx: continue
            cyl(.005, .004, M('#d0d4d9', .25, 1.), (sx, sy * (fh / 2 - .009), .02), v=12)
    cam_top(sc, 288, 168, 9 / PPM, -9 / PPM)
    if not SAVE_BLEND: sc.render.filepath = os.path.join(OUT, 'board_obj.png'); bpy.ops.render.render(write_still=True)
    META['board'] = {'w': 288, 'h': 168, 'frame': [0, 0, 270, 150], 'tiles': [9, 12]}   # 그림 왼쪽 위 기준 타일 시작(6×42, 3×42 → 270-252=18/2=9, 150-126=24/2=12)

# ---------------- 정수기 5종 ----------------
ELEV_F = 8
def frame_render(sc, objs, tag, pad=(6, 10, 6, 6), elev=ELEV_F, mask=None, pts=None, holdout_in_mask=True):
    """물체 범위를 맞춰 정면(elev°) 렌더. pad = 왼 · 오 · 위 · 아래 여유(칸)"""
    bpy.context.view_layer.update(); e = rad(elev); us, vs = [], []
    for o in objs:
        if o.type not in ('MESH', 'CURVE'): continue
        for c in o.bound_box:
            p = o.matrix_world @ Vector(c); us.append(p.x); vs.append(p.y * math.sin(e) + p.z * math.cos(e))
    u0, u1, v0, v1 = min(us) - pad[0] / PPM, max(us) + pad[1] / PPM, min(vs) - pad[3] / PPM, max(vs) + pad[2] / PPM
    w = int(math.ceil((u1 - u0) * PPM)); h = int(math.ceil((v1 - v0) * PPM))
    co = cam_front(sc, w, h, (u0 + u1) / 2, (v0 + v1) / 2, elev)
    # 세로가 더 긴 그림이면 ortho_scale은 세로 기준
    sc.camera.data.ortho_scale = max(w, h) / PPM
    info = {'w': w, 'h': h}
    if pts: info.update({k: proj(sc, co, p) for k, p in pts.items()})
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, tag + '.blend')); META[tag] = info; return info
    if mask:
        for c in mask: c.visible_camera = False; c.visible_shadow = False
    sc.render.filepath = os.path.join(OUT, tag + '_obj.png'); bpy.ops.render.render(write_still=True)
    if mask:
        hold = HOLD()
        for o in sc.objects:
            if o.type not in ('MESH', 'CURVE'): continue
            if o in mask: o.visible_camera = True; continue
            if o.is_shadow_catcher: o.visible_camera = False; continue
            if o.name.startswith('glass') and not holdout_in_mask: o.visible_camera = False; continue
            o.data.materials.clear(); o.data.materials.append(hold)
        sc.cycles.samples = 1; sc.cycles.use_denoising = False
        sc.render.filepath = os.path.join(OUT, tag + '_mask.png'); bpy.ops.render.render(write_still=True)
    META[tag] = info; return info

def bottle(z0, r=.075, hgt=.16, col='#bfe3ff'):
    """물통: 유리(glass) + 안쪽 물(core) + 손잡이 테"""
    prof = [(0, 0), (r * .55, 0), (r * .9, .012), (r, .03), (r, hgt * .25), (r * .97, hgt * .33), (r, hgt * .41), (r, hgt * .62), (r * .97, hgt * .7), (r, hgt * .78), (r * .95, hgt * .92), (r * .6, hgt), (r * .35, hgt * 1.04), (r * .35, hgt * 1.1)]
    g = lathe([(a, z0 + hgt * 1.1 - b) for a, b in prof][::-1], GLASS('#d6eeff', .05, 1.4)); g.name = 'glass_bottle'
    wprof = [(0, .006), (r * .9, .012), (r * .93, .03), (r * .93, hgt * .8), (r * .5, hgt * .95), (0, hgt * .97)]
    wt = lathe([(a, z0 + hgt * 1.1 - b) for a, b in wprof][::-1], M(col, .05)); wt.name = 'water'
    bpy.context.view_layer.update()
    return g, wt

def disp_common_taps(y, z, gap=.05):
    for x, col in ((-gap / 2, '#e2463f'), (gap / 2, '#3b7fe0')):
        box(.024, .02, .018, M('#f4f4f2', .35, coat=.3), (x, y - .012, z), .004)
        cyl(.007, .02, M(col, .35, coat=.2), (x, y - .02, z - .016), v=16)
    box(.11, .05, .012, M('#7a8088', .35, .8), (0, y - .03, z - .12), .004)          # 물받이

def side_nozzle(x, z, mm=None):
    cyl(.012, .028, mm or M('#c8ccd2', .25, 1.), (x + .014, 0, z), (0, 90, 0), v=24).location = (x + .014, 0, z)
    cyl(.016, .006, M('#2f6fd6', .3, coat=.3), (x + .003, 0, z), (0, 90, 0), v=24).location = (x + .003, 0, z)

def cabinet(w, top, col, h=.36):
    box(w, .2, h, col, (0, .01, top - h), .006)
    box(w - .02, .002, h * .42, M('#000000', .8) if False else col, (0, -.091, top - h * .5), .004)
    cyl(.004, .02, M('#c5c9cf', .3, 1.), (w * .3, -.095, top - h * .3), (90, 0, 0), v=12)

def logo_tex():
    from PIL import Image, ImageDraw, ImageFont
    for name, bg, fg, txt in (('pp_logo.png', (255, 255, 255, 0), (32, 58, 120, 255), '지력상사'), ('pp_logo_w.png', (255, 255, 255, 0), (255, 255, 255, 255), '지력상사'),
                              ('pp_boss.png', (20, 20, 24, 255), (232, 190, 92, 255), '지부장'), ('pp_mug.png', (250, 250, 248, 255), (36, 64, 130, 255), '지력상사')):
        im = Image.new('RGBA', (256, 128), bg); d = ImageDraw.Draw(im); f = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 40)
        # 건물 아이콘(막대 셋)
        for i, hh in enumerate((26, 40, 54)): d.rectangle([70 + i * 14, 62 - hh // 2, 80 + i * 14, 62], fill=fg if name != 'pp_boss.png' else (232, 190, 92, 255))
        tw = d.textlength(txt, font=f); d.text(((256 - tw) / 2, 70), txt, font=f, fill=fg)
        im.save(os.path.join(B.TEX, name))

def disp_model(k):
    """k: 0 일반 물통형 · 1 슬림형 · 2 구형 아이보리 · 3 스테인리스 · 4 지력상사 프리미엄. 반환(물통 물 core, 출수구 점, 물통 사각)"""
    if k == 0:
        body = M('#f1f2f0', .4, coat=.25); top = .30
        box(.2, .19, top, body, (0, 0, 0), .012); box(.17, .006, .2, M('#e3e5e4', .45), (0, -.096, .05), .004)
        disp_common_taps(-.095, .23); plane(.09, .045, M('#ffffff', .4, img='pp_logo.png'), (0, -.0985, .175), (90, 0, 0))
        g, wt = bottle(top + .005); nz = (.1, .15); side_nozzle(.1, .15)
    elif k == 1:
        body = M('#fafafa', .3, coat=.4); top = .40
        rrect(.15, .17, top, .03, body, (0, 0, 0)); box(.12, .004, .05, M('#20262e', .3), (0, -.087, .3), .003)
        box(.05, .002, .016, M('#5fd0ff', .2, emit=3), (0, -.09, .318), .001)
        disp_common_taps(-.08, .24, .04); g, wt = bottle(top + .004, .06, .12, '#c9ebff'); nz = (.075, .2); side_nozzle(.075, .2)
    elif k == 2:
        body = M('#e7dcc0', .55, coat=.1); top = .32
        box(.21, .2, top, body, (0, 0, 0), .02); box(.18, .006, .12, M('#d8ccae', .6), (0, -.1, .03), .006)
        for i in range(5): box(.16, .004, .004, M('#cdbf9d', .6), (0, -.102, .045 + i * .02), .001)
        disp_common_taps(-.1, .25); g, wt = bottle(top + .005, .08, .17, '#b6dcf7'); nz = (.105, .16); side_nozzle(.105, .16)
    elif k == 3:
        body = M('#c4c9cf', .22, 1., bump=.004, bscale=400); top = .34
        box(.22, .2, top, body, (0, 0, 0), .006); box(.2, .004, .14, M('#aeb4bb', .25, 1.), (0, -.1, .17), .003)
        for x, col in ((-.04, '#e2463f'), (0, '#f0f0f0'), (.04, '#3b7fe0')): cyl(.011, .006, M(col, .3, coat=.3, emit=.4), (x, -.1, .3), (90, 0, 0), v=20)
        box(.13, .05, .01, M('#8b9199', .3, 1.), (0, -.13, .08), .003)
        for x in (-.03, .03): cyl(.006, .03, M('#dfe3e8', .2, 1.), (x, -.12, .2), v=14)
        g, wt = bottle(top + .004, .07, .14); nz = (.11, .18); side_nozzle(.11, .18)
    else:
        body = M('#f6f7f9', .3, coat=.35); navy = M('#1f3a78', .35, coat=.3); top = .36
        rrect(.19, .18, top, .025, body, (0, 0, 0)); box(.19, .186, .1, navy, (0, 0, .0), .008)
        box(.12, .004, .04, M('#0f1a33', .3), (0, -.092, .29), .003); box(.06, .002, .012, M('#4fc3ff', .2, emit=4), (0, -.095, .304), .001)
        plane(.1, .05, M('#ffffff', .4, img='pp_logo_w.png'), (0, -.0945, .05), (90, 0, 0))
        plane(.09, .045, M('#ffffff', .4, img='pp_logo.png'), (0, -.0915, .2), (90, 0, 0))
        disp_common_taps(-.09, .25, .045); g, wt = bottle(top + .004, .072, .15, '#c3e6ff'); nz = (.095, .17); side_nozzle(.095, .17)
    return wt, (nz[0] + .028, 0, nz[1]), top

def render_disp(k):
    sc = reset(); light_front(1.); SC = .75; f = catcher(); f.location.z = -.36 * SC
    got = {}
    def build():
        cabinet(.24 if k != 1 else .19, 0, WOOD('#b07a48', '#8a5a30', 3, .45, .15))
        got['r'] = disp_model(k)
    place(build, (0, 0, 0), 0, SC)                     # 화면에 맞게 3/4 크기
    wt, nz, top = got['r']; nz = (nz[0] * SC, nz[1] * SC, nz[2] * SC)
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE') and not o.is_shadow_catcher]
    info = frame_render(sc, objs, 'disp%d' % k, pad=(4, 4, 4, 2), mask=[wt], pts={'nozzle': nz, 'floor': (0, -.1 * SC, -.36 * SC)}, holdout_in_mask=False)

# ---------------- 컵 10종 ----------------
CUPS = ['mug_logo', 'glass', 'paper', 'mug_blue', 'mug_green', 'ivory', 'steel', 'glass_handle', 'mug_boss', 'plastic']
def handle(m, x, z0, z1, r=.006):
    pts = [(x + .022 * math.sin(math.pi * i / 12), 0, z0 + (z1 - z0) * i / 12) for i in range(13)]
    tube(pts, r, m)

def cup_model(k):
    """반환: (물 core, 투명 여부, 입구 높이)"""
    name = CUPS[k]; r, hgt = .034, .082; clear = name in ('glass', 'glass_handle', 'plastic')
    if name.startswith('mug') or name == 'ivory':
        col = {'mug_logo': '#f7f7f4', 'mug_blue': '#2f6fc9', 'mug_green': '#3d9a5a', 'mug_boss': '#1c1d22', 'ivory': '#efe6d0'}[name]
        m = M(col, .25, coat=.5); inner = M('#f0efe9' if name != 'mug_boss' else '#2a2a2e', .3, coat=.3)
        if name == 'ivory': hgt = .07; r = .036
        prof = [(0, 0), (r * .9, 0), (r, .006), (r, hgt), (r - .004, hgt), (r - .004, .008), (0, .008)]
        o = lathe(prof, m); o.data.materials.append(inner)
        for p in o.data.polygons:
            if p.center.z > .009 and math.hypot(p.center.x, p.center.y) < r - .002: p.material_index = 1
        handle(m, r - .002, hgt * .25, hgt * .82)
        if name in ('mug_logo', 'mug_boss'): plane(.05, .025, M('#ffffff', .35, img='pp_mug.png' if name == 'mug_logo' else 'pp_boss.png'), (0, -r - .0004, hgt * .5), (90, 0, 0))
        if name == 'ivory': cyl(.06, .006, m, (0, 0, -.006), v=48)
    elif name == 'paper':
        prof = [(0, 0), (r * .78, 0), (r, hgt), (r + .002, hgt + .002), (r - .002, hgt + .002), (r * .78 - .002, .004), (0, .004)]
        o = lathe(prof, M('#f5f1e8', .7));
        cyl(r * .99, .02, M('#3b6cc9', .6), (0, 0, hgt * .45), v=48, r2=r * .93).scale = (1.004, 1.004, 1)
    elif name == 'steel':
        prof = [(0, 0), (r * .92, 0), (r, hgt), (r - .003, hgt), (r * .92 - .003, .004), (0, .004)]
        lathe(prof, M('#c3c8cf', .2, 1.))
    else:
        rr = r * (1.05 if name == 'plastic' else 1)
        prof = [(0, 0), (rr * .85, 0), (rr, hgt * (1.1 if name == 'plastic' else 1)), (rr - .003, hgt * (1.1 if name == 'plastic' else 1)), (rr * .85 - .003, .008), (0, .008)]
        g = lathe(prof, AGLASS('#eaf5ff', .3 if name != 'plastic' else .38, .05 if name != 'plastic' else .2)); g.name = 'glass_cup'
        if name == 'glass_handle': h_ = tube([(rr - .002 + .02 * math.sin(math.pi * i / 12), 0, hgt * .2 + hgt * .6 * i / 12) for i in range(13)], .005, AGLASS('#eaf5ff', .45)); h_.name = 'glass_h'
    rin = (r - .006) if not clear else r * .82
    top = hgt * (1.1 if name == 'plastic' else 1) - .006
    core = cyl(rin, top - .01, EMIT(), (0, 0, .01), v=40, r2=rin * 1.06 if name in ('paper', 'steel', 'plastic', 'glass') else None)
    return core, clear, top

def render_cup(k):
    sc = reset(); light_front(1.); catcher()
    core, clear, top = cup_model(k)
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE') and not o.is_shadow_catcher]
    info = frame_render(sc, objs, 'cup%d' % k, pad=(2, 4, 3, 2), elev=20, mask=[core], pts={'base': (0, 0, 0), 'top': (0, 0, top), 'bottom': (0, 0, .01)}, holdout_in_mask=not clear)
    info['clear'] = clear

def render_shelf():
    sc = reset(); light_front(1.); catcher()
    box(.17, .09, .014, WOOD('#c48a52', '#94602f', 3, .4, .2), (0, 0, 0), .003)
    for x in (-.05, .05):
        b = box(.006, .07, .05, M('#6d737c', .35, .8), (x, .01, -.05), .002)
    box(.16, .006, .07, M('#4a4f57', .4, .7), (0, .048, -.05), .002)
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE') and not o.is_shadow_catcher]
    frame_render(sc, objs, 'shelf', pad=(2, 6, 2, 6), pts={'top': (0, -.0, .014)})

# ---------------- 사무실 배경 5종 ----------------
WALL_Y = .3; ELEV_B = 8
def bg_camera(sc):
    e = rad(ELEV_B); v_desk = WALL_Y * math.sin(e)          # 벽과 책상이 만나는 선 → 도트 y 206
    v_mid = v_desk + (206 - AH / 2) / PPM
    return cam_front(sc, AW, AH, 0, v_mid, ELEV_B)

def win(x0, x1, z0, z1, frame, mull=(), blinds=False):
    w, h, cx = x1 - x0, z1 - z0, (x0 + x1) / 2
    plane(w, h, HOLD(), (cx, WALL_Y + .03, (z0 + z1) / 2), (90, 0, 0)); t = .025
    box(w + 2 * t, .04, t, frame, (cx, WALL_Y + .01, z0 - t)); box(w + 2 * t, .04, t, frame, (cx, WALL_Y + .01, z1))
    box(t, .04, h, frame, (x0 - t / 2, WALL_Y + .01, z0)); box(t, .04, h, frame, (x1 + t / 2, WALL_Y + .01, z0))
    for x in mull: box(.018, .04, h, frame, (x, WALL_Y + .01, z0))
    if blinds:
        for i in range(4): b = box(w, .03, .006, M('#f2f1ec', .35), (cx, WALL_Y - .004, z1 - .02 - i * .011), .002); b.rotation_euler = (rad(24), 0, 0)

def wall(m): box(2.2, .05, 1.4, m, (0, WALL_Y + .075, -.05), 0).name = 'wall'
def desk(m, d=2.0): box(2.2, d, .03, m, (0, WALL_Y - d / 2, -.03), .004).name = 'desk'

def place(fn, loc, rz=0., s=1., *a):
    before = set(bpy.context.scene.objects); fn(*a)
    em = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(em)
    for o in set(bpy.context.scene.objects) - before - {em}:
        if o.parent is None: o.parent = em
    em.location = loc; em.rotation_euler = (0, 0, rad(rz)); em.scale = (s, s, s)
    return [o for o in em.children_recursive] + [em]

def tray_stack(n=8):
    for i in range(n): box(.2, .15, .008, M('#9aa3ad', .3, .85), (0, 0, i * .009), .003)
def toolbox():
    box(.2, .09, .07, M('#c8322e', .45, coat=.2), (0, 0, 0), .006); box(.2, .09, .012, M('#a92a27', .45), (0, 0, .07), .004)
    tube([(-.05, 0, .082), (-.05, 0, .11), (.05, 0, .11), (.05, 0, .082)], .006, M('#2b2e35', .5))
def metal_shelf(levels=3, w=.32, h=.5):
    m = M('#8b929b', .35, .8)
    for x in (-w / 2, w / 2):
        for y in (-.06, .06): box(.012, .012, h, m, (x, y, 0), .001)
    for i in range(levels): box(w, .13, .008, m, (0, 0, .04 + i * (h - .06) / (levels - 1)), .002)
def sofa(col):
    m = M(col, .7, bump=.02, bscale=60)
    box(.6, .3, .16, m, (0, 0, 0), .03); box(.6, .1, .3, m, (0, .12, 0), .03)
    for x in (-.3, .3): box(.08, .3, .22, m, (x, 0, 0), .03)
def poster(w, h, col, z, x):
    box(w, .006, h, M(col, .6), (x, WALL_Y - .004, z), .002)

BGS = {}
def bgdef(name, sky, **kw):
    def deco(fn): BGS[name] = (fn, sky, kw); return fn
    return deco

@bgdef('office', 'day', k=.55)
def _():
    wall(M('#e7dcc6', .8, bump=.02, bscale=80))
    win(-.68, .68, .5, 1.0, M('#f0eee8', .4), mull=(-.23, .23), blinds=True)
    desk(WOOD('#c98a52', '#9a5f30', 3.2, .5, .03))
    back = place(plant, (.7, .26, .42), 0, 1.5, 0)
    box(.26, .1, .012, WOOD('#a8743f', '#7d5228', 3, .4, .05), (.7, .26, .405), .003)          # 화분 선반
    poster(.07, .07, '#ffe066', .58, -.5)
    front = place(P['notebook'], (-.3, -.1, 0), 12, 1.1) + place(P['pen'], (-.06, -.12, 0), 80, 1.1) + place(P['mug'], (.2, -.1, 0), -15, 1.05) + place(P['pen_holder'], (.37, -.06, 0), 0, 1.1)
    return back, front

@bgdef('night', 'night', k=.42, night=True)
def _():
    wall(M('#27304a', .8, bump=.02, bscale=80))
    win(-.68, .68, .5, 1.0, M('#20242e', .4, .3), mull=(-.23, .23))
    desk(WOOD('#7d5538', '#523321', 3.0, .55, .03))
    back = place(P['desk_lamp'], (.72, .2, 0), -25, 1.4) + place(P['clock'], (-.6, .28, .0), 0, 1.3)
    bpy.ops.object.light_add(type='AREA', location=(.6, .06, .34)); L = bpy.context.object; L.data.energy = 16; L.data.size = .3; L.data.color = (1, .76, .46)
    L.rotation_euler = (Vector((.4, -.1, 0)) - L.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(0, -.5, .6)); L = bpy.context.object; L.data.energy = 8; L.data.size = 1.; L.data.color = (.55, .7, 1)
    L.rotation_euler = (Vector((0, .2, .2)) - L.location).to_track_quat('-Z', 'Y').to_euler()
    front = place(P['coffee_cup'], (.26, -.1, 0), 0, 1.15) + place(P['report'], (-.3, -.1, 0), 8, 1.05) + place(P['highlighter'], (-.02, -.12, 0), 70, 1.1) + place(P['paper_cup'], (.4, -.06, 0), 0, 1.05)
    return back, front

@bgdef('cafeteria', 'day', k=.45)
def _():
    m = M('#d3dade', .45, bump=.01, bscale=40)
    wall(M('#dfe4e8', .5));
    for i in range(12):
        for j in range(8): box(.17, .006, .11, m, (-1.0 + i * .18, WALL_Y - .003, .01 + j * .12), .002)
    win(-.5, .5, .62, 1.0, M('#b9c1ca', .3, .8), mull=(0,))
    box(2.2, 2.0, .03, M('#9ea6b0', .38, .6, bump=.003, bscale=300), (0, WALL_Y - 1.0, -.03), .003).name = 'desk'
    back = place(tray_stack, (-.62, .2, 0), 0, 1.2, 9) + place(tray_stack, (.7, .2, 0), 0, 1.1, 6)
    box(.3, .08, .012, M('#a9b0b8', .3, .85), (.7, .27, .42), .002)
    front = place(P['paper_cup'], (.24, -.08, 0), 0, 1.1) + place(P['paper_cup'], (.32, -.12, 0), 0, 1.1) + place(tray_stack, (-.28, -.1, 0), 8, .9, 2)
    return back, front

@bgdef('meeting', 'dusk', k=.6, warm=True)
def _():
    wall(M('#d8d2e0', .8, bump=.02, bscale=80))
    win(-.7, .7, .48, 1.0, M('#5a4b66', .4, .2), mull=(-.35, 0, .35))
    desk(WOOD('#8f6440', '#6a4527', 3, .5, .03))
    back = place(sofa, (.72, .22, 0), 0, .9, '#5b6fb0') + place(plant, (-.64, .27, 0), 0, 1.6, 0)
    poster(.1, .07, '#f6f2e6', .58, -.5)
    front = place(P['report'], (-.3, -.1, 0), -6, 1.05) + place(P['clipboard'], (-.02, -.12, 0), 10, 1.0) + place(P['mug'], (.22, -.09, 0), 20, 1.05) + place(P['coffee_cup'], (.38, -.06, 0), 0, 1.05)
    return back, front

@bgdef('maint', 'night', k=.8, warm=True)
def _():
    wall(M('#8a8f94', .85, bump=.05, bscale=50))
    win(-.3, .3, .7, 1.0, M('#4b5158', .35, .7), mull=(0,))
    for z in (.48, .6): tube([(-1.1, WALL_Y - .02, z), (1.1, WALL_Y - .02, z)], .018, M('#6e7a5a', .45, .6))
    box(2.2, 2.0, .03, M('#5e646c', .55, .5, bump=.02, bscale=120), (0, WALL_Y - 1.0, -.03), .004).name = 'desk'
    back = place(metal_shelf, (-.6, .2, 0), 0, 1.2) + place(toolbox, (-.6, .2, .3), 0, 1.0) + place(metal_shelf, (.7, .2, 0), 0, 1.1, 2)
    box(.1, .02, .16, M('#d6b84a', .5), (.66, WALL_Y - .01, .5), .004)                    # 배전반
    poster(.08, .1, '#fff6c8', .56, -.5)
    front = place(toolbox, (-.3, -.12, 0), 6, .8) + place(P['clipboard'], (.02, -.13, 0), -8, 1.0) + place(P['water_bottle'], (.24, -.08, 0), 0, .8) + place(P['calculator'], (.38, -.08, 0), -10, 1.0)
    return back, front

def render_bg(name):
    fn, sky, kw = BGS[name]
    sc = reset(); sc.cycles.use_denoising = True; light_front(kw.get('k', 1.), kw.get('warm', False), kw.get('night', False))
    back, front = fn(); co = bg_camera(sc)
    meshes = lambda L: [o for o in L if o.type in ('MESH', 'CURVE')]
    fset = set(meshes(front)); allm = set(meshes(sc.objects))
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'bg_%s.blend' % name)); return
    for o in allm: o.visible_camera = o not in fset
    sc.cycles.samples = SPP; sc.render.filepath = os.path.join(OUT, 'bg_%s_bg.png' % name); bpy.ops.render.render(write_still=True)
    # 앞 소품: 방은 렌더에서 빼고 책상만 그림자 받이로 → 소품 그림자만 남음(방이 가린 주변광은 안 담김)
    for o in allm:
        if o in fset: o.visible_camera = True
        elif o.name.startswith('desk'): o.is_shadow_catcher = True; o.visible_camera = True
        else: o.hide_render = True
    sc.render.filepath = os.path.join(OUT, 'bg_%s_front.png' % name); bpy.ops.render.render(write_still=True)
    META['bg_' + name] = {'sky': sky, 'desk_y': proj(sc, co, (0, WALL_Y, 0))[1]}

if __name__ == '__main__':
    assert os.path.exists(os.path.join(B.TEX, "pp_logo.png")), "pipe_tex.py 먼저"
    todo = WHAT or {'tiles', 'board', 'disp', 'cups', 'bg'}
    if 'tiles' in todo:
        for mt in MATS:
            for sh in SHAPES: render_tile(mt, sh)
            render_inlet(mt); render_outlet(mt)
        render_cap()
        for kd in ('tee', 'cross', 'capend', 'valve'): render_ext(kd)
    if 'board' in todo: render_board(); render_shelf()
    if 'disp' in todo:
        for k in range(5): render_disp(k)
    if 'cups' in todo:
        for k in range(10): render_cup(k)
    for w in sorted(todo):
        if w == 'bg':
            for n in BGS: render_bg(n)
        elif w.startswith('bg:'): render_bg(w[3:])
    tag = '_'.join(sorted(todo)).replace(':', '-')
    json.dump(META, open(os.path.join(OUT, 'meta_%s.json' % tag), 'w'), indent=1)
    print('PIPE_DONE', tag)
