# 결재냐 반려냐(sign) — Blender 원본: 정면에서 조금 내려다본 사무실 책상 3종
#   레이어마다 따로 렌더(본체 _obj / 그림자 _shadow): bg(벽·창·책상·뒤 소품), mon(모니터), front(키보드·마우스·머그·도장·인주)
#   창 유리는 holdout(투명) → 게임이 뒤에 하늘을 그림. 모니터 화면 자리는 게임의 전자결재 화면(DOM)이 덮음
# 실행: blender -b --python sign_blender.py -- <출력폴더> [scene 이름 ...] [tool]
import bpy, math, sys, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'v28'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(HERE, 'render'); WHAT = set(ARGS[1:])
sys.argv = [sys.argv[0]]          # mosq_blender가 인자를 읽지 않게
import mosq_blender as B           # 재질 · 형태 도우미 · 사무용품 모델을 그대로 씀
from mosq_blender import M, WOOD, HOLD, box, cyl, ell, plane, tube, lathe, rrect, prim, smooth, DARK, SILVER, P, plant, C, torus
B.TEX = os.path.join(HERE, 'tex')
os.makedirs(OUT, exist_ok=True); rad = math.radians
SAVE_BLEND = os.environ.get('SIGN_SAVE_BLEND')

AW, AH = 426, 274; PPM = 463.0; ELEV = 24
SW, SH = 340, 186                  # 모니터 화면(도트) — 게임 화면 680×372
SCR_Y, SCR_Z = .12, .10            # 화면 면의 y, 화면 아래 끝 높이
WALL_Y = .46
e = rad(ELEV)
SWm, SHm = SW / PPM, SH / PPM / math.cos(e)
V_TOP = SCR_Y * math.sin(e) + (SCR_Z + SHm) * math.cos(e) + 18 / PPM
V_MID = V_TOP - AH / PPM / 2

def place(fn, loc, rz=0., s=1., *a):
    before = set(bpy.context.scene.objects); fn(*a)
    em = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(em)
    for o in set(bpy.context.scene.objects) - before - {em}:
        if o.parent is None: o.parent = em
    em.location = loc; em.rotation_euler = (0, 0, rad(rz)); em.scale = (s, s, s)
    return [o for o in em.children_recursive] + [em]

def xf(p, loc, rz, s):
    c, n = math.cos(rad(rz)), math.sin(rad(rz)); x, y, z = p[0] * s, p[1] * s, p[2] * s
    return (loc[0] + x * c - y * n, loc[1] + x * n + y * c, loc[2] + z)

def camera(sc):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = AW / PPM; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    d = 8; tz = V_MID / math.cos(e)       # (0, 0, tz)는 v = V_MID인 점
    co.location = (0, -d * math.cos(e), tz + d * math.sin(e)); co.rotation_euler = (rad(90 - ELEV), 0, 0)
    cam.clip_end = 40; sc.render.resolution_x, sc.render.resolution_y = AW * 4, AH * 4; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update(); return co

def proj(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return (v.x * AW, (1 - v.y) * AH)

def lights(k=1., warm=False, night=False):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = (1.1 if night else 3.0) * k; s.data.angle = rad(6)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.1, -1.2, 1.6))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .9, .78) if warm else (1, .95, .88)
    bpy.ops.object.light_add(type='AREA', location=(.9, -1.6, .9)); a = bpy.context.object; a.data.energy = (25 if night else 55) * k; a.data.size = 2.2
    a.data.color = (.62, .72, 1) if night else (.9, .93, 1)
    a.rotation_euler = (Vector((0, 0, .3)) - a.location).to_track_quat('-Z', 'Y').to_euler()

# ---------------- 모니터 3종 ----------------
def screen_hole():
    """화면 자리: 짙은 유리(게임 DOM이 덮음)"""
    plane(SWm, SHm, M('#0f1420', .9), (0, SCR_Y - .0005, SCR_Z + SHm / 2), (90, 0, 0))

def stand(col, base='rect'):
    tube([(0, SCR_Y + .05, .02), (0, SCR_Y + .06, SCR_Z + .12)], .022, col)
    if base == 'rect': box(.26, .17, .016, col, (0, SCR_Y + .03, 0), .008)
    else: cyl(.12, .014, col, (0, SCR_Y + .04, 0), v=48, r2=.11)

def monitor_navy():
    col = M('#2b3b6b', .5, coat=.08); dk = M('#1d2848', .5)
    bx, top, bot = .034, .03, .06            # 옆 · 위 · 아래(턱) 테두리
    w, h = SWm + 2 * bx, SHm + top + bot
    b = rrect(w, h, .05, .014, col); b.rotation_euler = (rad(90), 0, 0); b.location = (0, SCR_Y + .05, SCR_Z - bot + h / 2)
    box(w - .02, .06, h - .02, dk, (0, SCR_Y + .08, SCR_Z - bot + .01), .01)                    # 뒤 덮개
    plane(SWm + .012, SHm + .012, M('#121826', .5), (0, SCR_Y - .0003, SCR_Z + SHm / 2), (90, 0, 0))
    screen_hole()
    plane(.11, .016, M('#ffffff', .4, img='mon_logo.png'), (0, SCR_Y - .001, SCR_Z - bot * .5), (90, 0, 0))
    ell(.005, .002, .005, M('#7dff9a', .2, emit=8), (SWm / 2 - .01, SCR_Y - .002, SCR_Z - bot * .5))   # 전원등
    for i in range(3): cyl(.005, .003, M('#3c4c80', .4), (SWm / 2 - .05 - i * .02, SCR_Y - .001, SCR_Z - bot * .5), (90, 0, 0), v=12)
    stand(col)
    return {'led': (SWm / 2 - .01, SCR_Y - .002, SCR_Z - bot * .5)}

def monitor_charcoal():
    col = M('#33363d', .45, .3, coat=.1); dk = M('#24262b', .45)
    bx, top, bot = .02, .02, .045
    w, h = SWm + 2 * bx, SHm + top + bot
    b = rrect(w, h, .036, .008, col); b.rotation_euler = (rad(90), 0, 0); b.location = (0, SCR_Y + .036, SCR_Z - bot + h / 2)
    box(w - .03, .07, h - .04, dk, (0, SCR_Y + .06, SCR_Z - bot + .02), .02)
    plane(SWm + .008, SHm + .008, M('#101216', .5), (0, SCR_Y - .0003, SCR_Z + SHm / 2), (90, 0, 0))
    screen_hole()
    plane(.11, .016, M('#ffffff', .4, img='mon_logo_dk.png'), (0, SCR_Y - .001, SCR_Z - bot * .5), (90, 0, 0))
    ell(.004, .002, .004, M('#ffb347', .2, emit=8), (SWm / 2 - .012, SCR_Y - .002, SCR_Z - bot * .5))
    stand(M('#8e949e', .3, .8), 'round')
    return {'led': (SWm / 2 - .012, SCR_Y - .002, SCR_Z - bot * .5)}

def monitor_ivory():
    col = M('#e9e2cf', .6, coat=.05); dk = M('#d6cdb6', .5)
    bx, top, bot = .04, .036, .07
    w, h = SWm + 2 * bx, SHm + top + bot
    b = rrect(w, h, .06, .022, col); b.rotation_euler = (rad(90), 0, 0); b.location = (0, SCR_Y + .06, SCR_Z - bot + h / 2)
    box(w - .06, .09, h - .06, dk, (0, SCR_Y + .1, SCR_Z - bot + .03), .03)
    plane(SWm + .016, SHm + .016, M('#9c9480', .6), (0, SCR_Y - .0003, SCR_Z + SHm / 2), (90, 0, 0))
    screen_hole()
    plane(.11, .016, M('#ffffff', .4, img='mon_logo.png'), (-SWm / 2 + .07, SCR_Y - .001, SCR_Z - bot * .5), (90, 0, 0))
    for i in range(6): box(.018, .004, .01, M('#cfc6ae', .5), (SWm / 2 - .03 - i * .026, SCR_Y - .002, SCR_Z - bot * .62), .002)
    ell(.005, .002, .005, M('#7dff9a', .2, emit=8), (SWm / 2 + .005, SCR_Y - .002, SCR_Z - bot * .4))
    stand(col)
    return {'led': (SWm / 2 + .005, SCR_Y - .002, SCR_Z - bot * .4)}

# ---------------- 방 ----------------
def window(x0, x1, z0, z1, frame, mull=(), blinds=False):
    w, h, cx = x1 - x0, z1 - z0, (x0 + x1) / 2
    plane(w, h, HOLD(), (cx, WALL_Y + .03, (z0 + z1) / 2), (90, 0, 0)); t = .03
    box(w + 2 * t, .04, t, frame, (cx, WALL_Y + .01, z0 - t)); box(w + 2 * t, .04, t, frame, (cx, WALL_Y + .01, z1))
    box(t, .04, h, frame, (x0 - t / 2, WALL_Y + .01, z0)); box(t, .04, h, frame, (x1 + t / 2, WALL_Y + .01, z0))
    for x in mull: box(.02, .04, h, frame, (x, WALL_Y + .01, z0))
    box(w, .03, .016, frame, (cx, WALL_Y + .008, z0 + h * .62))
    box(w + .1, .08, .018, M('#eceae4', .4), (cx, WALL_Y - .02, z0 - t - .018))
    if blinds:
        for i in range(5): b = box(w, .03, .007, M('#f2f1ec', .35), (cx, WALL_Y - .005, z1 - .02 - i * .012), .002); b.rotation_euler = (rad(24), 0, 0)

def room(wall, wood, edge, frame, blinds=False):
    box(3.0, .05, 1.6, wall, (0, WALL_Y + .075, -.05), 0).name = 'wall'
    window(-1.1, -.04, .16, 1.0, frame, mull=(-.57,), blinds=blinds); window(.04, 1.1, .16, 1.0, frame, mull=(.57,), blinds=blinds)
    d = box(3.0, 1.4, .04, wood, (0, WALL_Y - .7, -.04), .004); d.name = 'desk'

SCENES = {}
def scene(name, mon, **kw):
    def deco(fn): SCENES[name] = (fn, mon, kw); return fn
    return deco

@scene('dusk', monitor_navy, warm=True)
def _():
    room(M('#d9cdb8', .8, bump=.02, bscale=80), WOOD('#c98a52', '#9a5f30', 3.2, .4, .25), M('#7a4a28', .5), M('#5a4636', .4, .2))
    back = []
    back += place(P['desk_lamp'], (-.5, .28, 0), 25, 1.35)
    back += place(plant, (.53, .30, 0), 0, 1.5, 0)
    back += place(P['binders'], (-.33, .36, 0), 90, .9)
    front = []
    front += place(P['keyboard'], (-.02, -.03, 0), 0, 1.15)
    front += place(P['mousepad'], (.29, -.02, 0), 0, 1.)
    front += place(P['mug'], (.39, -.07, 0), -20, 1.25)
    front += place(P['ink_pad'], (-.37, -.02, 0), 0, 1.25)
    front += place(P['stamp'], (-.29, -.06, 0), 0, 1.4)
    return back, front

@scene('night', monitor_charcoal, k=.38, night=True)
def _():
    room(M('#2b3550', .8, bump=.02, bscale=80), WOOD('#7d5538', '#523321', 3.0, .55, .08), M('#3e2618', .5), M('#262b36', .4, .3))
    back = []
    back += place(P['desk_lamp'], (-.5, .26, 0), 25, 1.35)
    back += place(P['pen_holder'], (-.32, .26, 0), 0, 1.3)
    back += place(plant, (.53, .30, 0), 0, 1.4, 0)
    bpy.ops.object.light_add(type='AREA', location=(-.36, .05, .32)); L = bpy.context.object; L.data.energy = 12; L.data.size = .25; L.data.color = (1, .76, .46)
    L.rotation_euler = (Vector((-.3, -.1, 0)) - L.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(0, -.4, .4)); L = bpy.context.object; L.data.energy = 6; L.data.size = .8; L.data.color = (.55, .7, 1)
    L.rotation_euler = (Vector((0, .1, 0)) - L.location).to_track_quat('-Z', 'Y').to_euler()
    front = []
    front += place(P['keyboard'], (-.02, -.03, 0), 0, 1.15)
    front += place(P['mousepad'], (.29, -.02, 0), 0, 1.)
    front += place(P['coffee_cup'], (.39, -.07, 0), 0, 1.3)
    front += place(P['ink_pad'], (-.37, -.02, 0), 0, 1.25)
    front += place(P['stamp'], (-.29, -.06, 0), 0, 1.4)
    return back, front

@scene('day', monitor_ivory, k=1.05)
def _():
    room(M('#e4e8ee', .75, bump=.02, bscale=80), WOOD('#e2c08e', '#c19a62', 2.8, .42, .2), M('#a5845a', .5), M('#eef0f2', .4), blinds=True)
    back = []
    back += place(P['binders'], (-.46, .33, 0), 80, .95)
    back += place(P['pen_holder'], (-.3, .28, 0), 0, 1.3)
    back += place(plant, (.52, .30, 0), 0, 1.55, 0)
    front = []
    front += place(P['keyboard'], (-.02, -.03, 0), 0, 1.15)
    front += place(P['mousepad'], (.29, -.02, 0), 0, 1.)
    front += place(P['water_cup'], (.39, -.07, 0), 0, 1.3)
    front += place(P['ink_pad'], (-.37, -.02, 0), 0, 1.25)
    front += place(P['stamp'], (-.29, -.06, 0), 0, 1.4)
    return back, front

def render_scene(name):
    fn, mon, kw = SCENES[name]
    sc = B.reset(int(os.environ.get('SIGN_SPP', 32))); sc.cycles.use_denoising = True
    lights(kw.get('k', 1.), kw.get('warm', False), kw.get('night', False))
    back, front = fn()
    before = set(sc.objects); info = mon(); monobj = list(set(sc.objects) - before)
    for o in sc.objects:
        if o.type == 'MESH' and o.name.startswith(('wall', 'desk')): pass
    co = camera(sc)
    # 그림자 받이(책상 · 벽 바로 앞)
    bpy.ops.mesh.primitive_plane_add(size=1); cd = bpy.context.object; cd.scale = (3, 1.4, 1); cd.location = (0, WALL_Y - .7, .0004); cd.is_shadow_catcher = True
    bpy.ops.mesh.primitive_plane_add(size=1); cw = bpy.context.object; cw.scale = (3, 1.6, 1); cw.rotation_euler = (rad(90), 0, 0); cw.location = (0, WALL_Y + .045, .7); cw.is_shadow_catcher = True
    catch = [cd, cw]
    room_objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE') and o not in catch and o not in monobj and o not in front and o not in back]
    meshes = lambda L: [o for o in L if o.type in ('MESH', 'CURVE')]
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'sign_%s.blend' % name)); return {}
    def vis(cam_on, shadow_on, catcher):
        for o in sc.objects:
            if o.type not in ('MESH', 'CURVE'): continue
            if o in catch: o.visible_camera = catcher; continue
            o.visible_camera = o in cam_on; o.visible_shadow = o in shadow_on
    def shoot(tag, spp):
        sc.cycles.samples = spp; sc.render.filepath = os.path.join(OUT, '%s_%s.png' % (name, tag)); bpy.ops.render.render(write_still=True)
    allm = set(meshes(sc.objects)) - set(catch)
    bgset = set(room_objs) | set(meshes(back))
    # 1) 배경: 방 + 뒤 소품(모니터 · 앞 소품 그림자 없음)
    vis(bgset, bgset, False); shoot('bg', int(os.environ.get('SIGN_SPP', 32)))
    # 2) 모니터 본체(모든 물체가 그림자 드리움 — 자연스러운 음영) / 그림자(모니터만 → 받이)
    vis(set(meshes(monobj)), allm, False); shoot('mon_obj', 32)
    vis(set(), set(meshes(monobj)), True); shoot('mon_shadow', 12)
    # 3) 앞 소품
    vis(set(meshes(front)), allm, False); shoot('front_obj', 32)
    vis(set(), set(meshes(front)), True); shoot('front_shadow', 12)
    r = lambda p: [round(x, 2) for x in proj(sc, co, p)]
    return {'screen': r((-SWm / 2, SCR_Y, SCR_Z + SHm)) + r((SWm / 2, SCR_Y, SCR_Z)), 'led': r(info['led']),
            'steam': r((.39, -.07, .13)) if name == 'dusk' else r((.39, -.07, .095)) if name == 'night' else None,
            'lamp': r(xf((.1, -.085, .19), (-.5, .28 if name == 'dusk' else .26, 0), 25, 1.35)) if name != 'day' else None}

def render_tool():
    """움직이는 결재 도장(나무 손잡이) — 따로 크게"""
    sc = B.reset(24); sc.cycles.use_denoising = True; lights()
    lathe([(0, 0), (.03, 0), (.03, .012), (.022, .016), (.016, .03), (.014, .07), (.02, .085), (.022, .1), (.016, .112), (0, .115)], M('#8a5a32', .38, coat=.5))
    cyl(.031, .012, M('#c0211a', .6), (0, 0, -.006), v=40)
    torus(.0225, .003, M('#d8b25a', .3, .8), (0, 0, .085))
    co = camera(sc); cam = sc.camera
    cam.data.ortho_scale = .16; cam.location = (0, -8 * math.cos(e), .06 + 8 * math.sin(e))
    sc.render.resolution_x = sc.render.resolution_y = 74 * 8
    sc.render.filepath = os.path.join(OUT, 'tool_obj.png'); bpy.ops.render.render(write_still=True)
    return {'size': 74}

if __name__ == '__main__':
    mp = os.path.join(OUT, 'meta.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
    for n in SCENES:
        if WHAT and n not in WHAT: continue
        meta[n] = render_scene(n); print('SCENE', n, flush=True); json.dump(meta, open(mp, 'w'), indent=1)
    if not WHAT or 'tool' in WHAT:
        meta['tool'] = render_tool(); json.dump(meta, open(mp, 'w'), indent=1); print('TOOL', flush=True)
