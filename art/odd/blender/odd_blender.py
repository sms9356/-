# 조는 동료 깨우기(odd) v4.9 — Blender 원본: 책상 3종 · 의자 3종 · 노트북 2종 · 책상 소품 13종 · 사무실 가구 4종
# 정면에서 14° 내려다보는 정투영(직원 도트와 같은 방향). 소품마다 따로 투명 배경으로 렌더 → odd_build.py가 도트로 줄임
# 실행: blender -b --python odd_blender.py -- <출력 폴더> [이름 ...]
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
ELEV = 14; RPM = 700.0   # 렌더 밀도: 1 m = 700 px (게임 도트로는 약 1/8.75)

P = {}; PTS = {}
def prop(name, **pts):
    def deco(fn): P[name] = fn; PTS[name] = pts; return fn
    return deco

# ---------------- 책상 ----------------
def desk(top, body, handle):
    W, Dp, Hh = 1.30, .50, .22
    box(W, Dp, .035, top, (0, 0, Hh - .035), .006)                         # 상판
    box(W - .04, .02, Hh - .05, body, (0, -Dp / 2 + .03, .015), .004)      # 앞판(가림판)
    for sx in (-1, 1):
        box(.04, Dp - .04, Hh - .04, body, (sx * (W / 2 - .04), 0, 0), .004)
    # 오른쪽 서랍장
    box(.34, .02, .15, body, (.40, -Dp / 2 + .02, .03), .004)
    box(.30, .012, .055, top, (.40, -Dp / 2 + .008, .105), .003)
    box(.30, .012, .055, top, (.40, -Dp / 2 + .008, .04), .003)
    for z in (.128, .063): box(.08, .014, .01, handle, (.40, -Dp / 2 - .002, z), .003)
    # 왼쪽 가림판 홈 장식
    box(.56, .006, .006, M('#00000000'[:7], .8), (-.25, -Dp / 2 + .016, .16), 0)
for nm, c1, c2, body in [('desk_oak', '#d9a66c', '#b98048', '#c9925a'), ('desk_walnut', '#a0673e', '#7a4a2a', '#8a5634'), ('desk_ash', '#e6cfa4', '#cdb083', '#dcc49a')]:
    def _f(c1=c1, c2=c2, body=body):
        desk(WOOD(c1, c2, 3.0, .42, .3), WOOD(body, c2, 2.4, .5, .15, vertical=True), M('#d8d2c4', .3, .8))
    prop(nm, top_back=[(0, .25, .22)], top_front=[(0, -.25, .22)], base=[(0, -.25, 0)])(_f)

# ---------------- 의자(등받이 + 팔걸이 일부) ----------------
for nm, col, col2 in [('chair_black', '#2c2d33', '#1c1d22'), ('chair_navy', '#2b3a5c', '#1b2540'), ('chair_gray', '#6b6f78', '#4a4e57')]:
    def _f(col=col, col2=col2):
        box(.44, .07, .48, M(col, .65, bump=.15, bscale=160), (0, .03, .29), .05)
        box(.36, .02, .38, M(col2, .7), (0, -.01, .33), .04)
        box(.1, .04, .08, M('#3a3b42', .4), (0, .07, .22), .01)
        for sx in (-1, 1):
            box(.05, .30, .03, M('#26272c', .4), (sx * .26, -.13, .27), .012)
            box(.03, .03, .09, M('#9aa0a8', .3, .8), (sx * .26, -.13, .18), .004)
        box(.46, .44, .07, M(col, .6), (0, -.2, .2), .025)
        cyl(.025, .2, M('#9aa0a8', .3, .8), (0, -.12, 0), v=20)
    prop(nm, top=[(0, 0, .76)], seat=[(0, -.18, .29)])(_f)

# ---------------- 노트북(화면은 직원 쪽, 카메라에는 뚜껑 뒷면) ----------------
def lid_logo():
    return M('#ffffff', .3, img='lid_logo.png')
for nm, col in [('laptop_silver', '#c4c9d0'), ('laptop_dark', '#4a4f5a')]:
    def _f(col=col):
        body = M(col, .3, .7)
        box(.28, .19, .014, body, (0, .02, 0), .006)
        lid = box(.28, .012, .19, body, (0, 0, 0), .005); lid.location = (0, -.0948, .105); lid.rotation_euler = (rad(12), 0, 0)
        plane(.05, .05, lid_logo(), (0, -.1015, .1036), (102, 0, 0))
    prop(nm, lid_top=[(0, -.03, .2)], base=[(0, 0, 0)])(_f)

# ---------------- 책상 소품 ----------------
@prop('mug_white', base=[(0, 0, 0)])
def _():
    lathe([(0, 0), (.042, 0), (.045, .1), (.04, .1), (.037, .01), (0, .01)], M('#f6f4ef', .3, coat=.5)); cyl(.036, .003, M('#4a2a18', .2), (0, 0, .085))
    torus(.025, .007, M('#f6f4ef', .3, coat=.5), (.05, 0, .05), (90, 0, 0), sq=(1, 1, 1.2))
@prop('mug_red', base=[(0, 0, 0)])
def _():
    lathe([(0, 0), (.042, 0), (.045, .1), (.04, .1), (.037, .01), (0, .01)], M('#b8402f', .35, coat=.4)); cyl(.036, .003, M('#4a2a18', .2), (0, 0, .085))
    torus(.025, .007, M('#b8402f', .35, coat=.4), (.05, 0, .05), (90, 0, 0), sq=(1, 1, 1.2))
@prop('tumbler', base=[(0, 0, 0)])
def _():
    lathe([(0, 0), (.036, 0), (.038, .16), (0, .16)], M('#5aa9b8', .3, .4)); cyl(.039, .03, M('#2b2e35', .4), (0, 0, .16), v=32)
    cyl(.0385, .02, M('#d8dde3', .3, .8), (0, 0, .05), v=32)
@prop('phone', base=[(0, 0, 0)], hand=[(-.06, 0, .07)])
def _():
    b = rrect(.2, .17, .05, .02, M('#2e3138', .45)); b.rotation_euler = (rad(8), 0, 0)
    box(.08, .06, .006, M('#9fd4b0', .3, emit=.4), (.04, -.02, .052), .002)
    for i in range(3):
        for j in range(3): box(.016, .014, .006, M('#c9ccd2', .4), (-.01 + i * .022 - .03, -.045 + j * .022, .05), .002)
    hs = rrect(.06, .2, .035, .02, M('#3a3d44', .4), (-.06, 0, .05))
@prop('calculator', base=[(0, 0, 0)])
def _():
    b = rrect(.11, .16, .018, .01, M('#5d6470', .5)); b.rotation_euler = (rad(6), 0, 0); plane(.1, .15, M('#ffffff', .45, img='calc.png'), (0, 0, .0195), (6, 0, 180))
@prop('tablet', base=[(0, 0, 0)])
def _():
    b = rrect(.22, .16, .01, .012, M('#2b2e35', .3)); b.rotation_euler = (rad(10), 0, 0)
    plane(.2, .14, M('#8fd0ff', .2, emit=.6), (0, .0, .0115), (10, 0, 0))
@prop('pen_cup', base=[(0, 0, 0)])
def _():
    lathe([(0, 0), (.035, 0), (.035, .1), (.031, .1), (.031, .006), (0, .006)], M('#3a3d44', .5, .3))
    for i, (x, y, c, t) in enumerate([(-.012, 0, '#2a63c9', 8), (.01, .008, '#c0392b', -6), (0, -.01, '#14161c', 2), (.014, -.006, '#f2bb66', -12)]):
        o = cyl(.004, .15, M(c, .4), (x, y, .075), (t, t * .4, 0.001), v=10); o.location = (x, y, .075)
@prop('calendar', base=[(0, 0, 0)])
def _():
    for s in (-1, 1):
        p = box(.15, .006, .12, M('#ffffff', .5, img='cal.png'), (0, s * .025, 0), .002); p.rotation_euler = (rad(-s * 18), 0, 0)
    for i in range(6): torus(.006, .0015, M('#c3c8cf', .3, .85), (-.05 + i * .02, 0, .118), (90, 0, 0))
@prop('files', base=[(0, 0, 0)])
def _():
    box(.24, .32, .03, M('#ffffff', .5, img='binder_b.png'), (0, 0, 0), .004)
    b = box(.23, .31, .03, M('#ffffff', .5, img='binder_r.png'), (.01, .0, .03), .004); b.rotation_euler = (0, 0, rad(6))
    box(.21, .29, .012, M('#fbfaf6', .8, img='report.png'), (-.005, 0, .06), .001).rotation_euler = (0, 0, rad(-4))
@prop('doc_tray', base=[(0, 0, 0)])
def _():
    box(.26, .34, .05, M('#3a3d44', .4), (0, 0, 0), .006)
    for i in range(4): b = box(.21, .29, .004, M('#fbfaf6', .8), (0, 0, .012 + i * .007), .001); b.rotation_euler = (0, 0, rad(-3 + i * 2))
@prop('postit', base=[(0, 0, 0)])
def _():
    box(.08, .08, .02, M('#f6d65a', .7), (0, 0, 0), .002); box(.08, .08, .004, M('#ffe27a', .7), (0, 0, .02), .001).rotation_euler = (0, 0, rad(8))
@prop('succulent', base=[(0, 0, 0)])
def _():
    lathe([(0, 0), (.04, 0), (.048, .07), (0, .07)], M('#e7d3b5', .5)); cyl(.044, .004, M('#4a3020', .9), (0, 0, .066))
    for i in range(9):
        a = i * 2.4; L = .03 + (i % 3) * .008; e = ell(L * .5, L * .2, L * .9, M(['#6fae6a', '#4f9a55', '#86c07a'][i % 3], .5), (math.cos(a) * .015, math.sin(a) * .015, .08))
        e.rotation_euler = (math.sin(a) * .5, -math.cos(a) * .5, a)
@prop('ballpen', base=[(0, 0, 0)])
def _():
    cyl(.005, .14, M('#2a63c9', .3), (0, 0, .005), (0, 90, 20), v=12)

# ---------------- 사무실 가구(배경에 합성) ----------------
@prop('cabinet', base=[(0, -.22, 0)])
def _():
    box(.46, .46, 1.05, M('#b5bcc6', .4, .45), (0, 0, 0), .008)
    for i in range(4):
        box(.42, .012, .23, M('#c9cfd8', .35, .45), (0, -.232, .03 + i * .255), .004)
        box(.1, .014, .016, M('#e8ebef', .25, .9), (0, -.24, .2 + i * .255), .004)
        box(.07, .006, .03, M('#ffffff', .6), (0, -.24, .16 + i * .255), .001)
    box(.24, .32, .05, M('#ffffff', .5, img='binder_g.png'), (0, 0, 1.05), .004)
@prop('plant_floor', base=[(0, 0, 0)])
def _():
    lathe([(0, 0), (.13, 0), (.16, .34), (.165, .35), (0, .35)], M('#efe9df', .4, coat=.3)); cyl(.15, .006, M('#4a3020', .9), (0, 0, .34))
    import random as _r; rr = _r.Random(8)
    for i in range(26):
        a = i * 2.39996; up = rr.uniform(40, 80); L = rr.uniform(.22, .38)
        lf = ell(L / 2, L * .2, .006, M(['#3f9a3a', '#56b048', '#2f7f34'][i % 3], .45, coat=.3), (0, 0, 0), seg=16)
        lf.rotation_euler = (0, rad(-up), a); lf.location = (math.cos(a) * L * .42 * math.cos(rad(up)), math.sin(a) * L * .42 * math.cos(rad(up)), .36 + math.sin(rad(up)) * L * .42 + i * .012)
@prop('water_cooler', base=[(0, 0, 0)])
def _():
    box(.32, .32, .9, M('#eef0f2', .35, coat=.3), (0, 0, 0), .01)
    box(.2, .02, .12, M('#2b2e35', .4), (0, -.16, .55), .004)
    for x, c in ((-.05, '#2a63c9'), (.05, '#c0392b')): box(.04, .03, .03, M(c, .4), (x, -.17, .6), .004)
    lathe([(0, 0), (.13, 0), (.14, .05), (.14, .3), (.08, .38), (.03, .4), (0, .4)], M('#9fd2f5', .05, coat=1, alpha=.75), (0, 0, .9))
@prop('printer', base=[(0, 0, 0)])
def _():
    box(.5, .4, .3, M('#e8eaed', .4), (0, 0, 0), .012); box(.42, .3, .02, M('#3a3d44', .4), (0, .02, .3), .004)
    box(.3, .02, .05, M('#3a3d44', .4), (0, -.2, .12), .004); box(.1, .02, .05, M('#2b2e35', .3), (.15, -.2, .24), .004)
    box(.28, .2, .006, M('#fbfaf6', .8), (0, -.25, .1), .001)

# ---------------- 렌더 ----------------
def render_prop(name):
    sc = reset(int(os.environ.get('ODD_SPP', 12))); sc.cycles.use_denoising = True
    # 빛: 왼쪽 위 앞에서 오는 따뜻한 저녁 조명(직원 도트와 같은 방향) + 하늘빛 보조
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 3.0; s.data.angle = rad(6)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.0, -1.2, 1.9))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .9, .76)
    bpy.ops.object.light_add(type='AREA', location=(1.2, -1.4, 2.4)); a = bpy.context.object; a.data.energy = 40; a.data.size = 3; a.data.color = (.86, .9, 1)
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    P[name]()
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE')]
    bpy.context.view_layer.update()
    e = rad(ELEV); us, vs = [], []
    for o in objs:
        for c in o.bound_box:
            p = o.matrix_world @ Vector(c); us.append(p.x); vs.append(p.y * math.sin(e) + p.z * math.cos(e))
    u0, u1, v0, v1 = min(us) - .01, max(us) + .01, min(vs) - .01, max(vs) + .01
    wpx = int(math.ceil((u1 - u0) * RPM)); hpx = int(math.ceil((v1 - v0) * RPM))
    uc, vc = (u0 + u1) / 2, (v0 + v1) / 2
    co = camera(sc, wpx / RPM, (wpx, hpx), (uc, vc / math.sin(e), 0)); co.data.sensor_fit = 'HORIZONTAL'; bpy.context.view_layer.update()
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)
    pts = {k: [[round(x, 1), round(y, 1)] for x, y in (proj(sc, co, p) for p in v)] for k, v in PTS[name].items()}
    return {'w': wpx, 'h': hpx, **pts}

if __name__ == '__main__':
    mp = os.path.join(OUT, 'meta.json'); meta = json.load(open(mp)) if os.path.exists(mp) else {}
    only = set(ARGS[1:])
    for n in P:
        if only and n not in only: continue
        meta[n] = render_prop(n); print('PROP', n, flush=True); json.dump(meta, open(mp, 'w'), indent=0)
