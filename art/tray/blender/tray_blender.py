# 커피 나르기(tray) v5.3 — Blender 원본(사전 렌더 → 게임은 그림만 씀)
#   cups   : 컵 20종(종이컵 5 · 테이크아웃 5 · 머그 5 · 특별 5), 옆에서 14° 위 · 1 cm = 10 px, 바닥 가운데·윗면 좌표 저장
#   trays  : 쟁반 5종(원목 · 검정 카페 · 스테인리스 · 갈색 미끄럼 방지 · 지력상사 고급), 같은 카메라
#   halls  : 복도 배경 5종 — 가로로 이어 붙는 타일(852×548의 2배), 창 유리는 비워 둠(게임이 바깥 풍경을 느리게 뒤에 그림)
#   doors  : 회의실 문(닫힘·열림) · 회의실 안내 입간판, 배경과 같은 축척
# 실행: blender -b --python tray_blender.py -- <출력 폴더> <cups|trays|halls|doors|all> [이름 ...]
import os, math, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def CYLIMG(img, h, z0=0., rough=.45, coat=0., metal=0.):
    k = ('cyl', img, h, z0, rough, coat, metal)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('cyl'); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
    at = nt.nodes.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; nt.links.new(sp.outputs['Y'], at.inputs[0]); nt.links.new(sp.outputs['X'], at.inputs[1])
    u = nt.nodes.new('ShaderNodeMath'); u.operation = 'MULTIPLY_ADD'; u.inputs[1].default_value = 1 / (2 * math.pi); u.inputs[2].default_value = .5; nt.links.new(at.outputs[0], u.inputs[0])
    v = nt.nodes.new('ShaderNodeMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = 1 / h; v.inputs[2].default_value = -z0 / h; nt.links.new(sp.outputs['Z'], v.inputs[0])
    cb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(u.outputs[0], cb.inputs[0]); nt.links.new(v.outputs[0], cb.inputs[1])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); t.extension = 'EXTEND'
    nt.links.new(cb.outputs[0], t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    _mc[k] = m; return m
def CLEAR(col='#eef4f8', a=.25):
    k = ('clear', col, a)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('clear'); b.inputs['Base Color'].default_value = (*C(col), 1); b.inputs['Roughness'].default_value = .05
    b.inputs['Transmission Weight'].default_value = 1.; b.inputs['Alpha'].default_value = a; b.inputs['Coat Weight'].default_value = .6; _mc[k] = m; return m
def IMG_PLANE(img, w, h, loc, rot=(90, 0, 0), rough=.5, emit=0.):
    return plane(w, h, M('#ffffff', rough, img=img, emit=emit), loc, rot)
def ortho(sc, scale, res, loc, rot):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale; cam.sensor_fit = 'HORIZONTAL'
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; co.location = loc; co.rotation_euler = [rad(a) for a in rot]; cam.clip_end = 80
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; bpy.context.view_layer.update(); return co
def P(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x * sc.render.resolution_x, 2), round((1 - v.y) * sc.render.resolution_y, 2)]
def key_light(k=1., loc=(-.6, -.5, 1.2), size=.6, e=30., col=(1, .96, .9)):
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = e * k; a.data.size = size; a.data.color = col
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler(); return a
def fit_y(sc, co, pt, want):
    """세계 좌표 pt가 화면 y=want(px)에 오도록 shift_y를 할선법으로 맞춤"""
    def at(s): co.data.shift_y = s; bpy.context.view_layer.update(); return P(sc, co, pt)[1] - want
    s0, s1 = 0., .05; f0, f1 = at(s0), at(s1)
    for _ in range(6):
        if abs(f1 - f0) < 1e-9: break
        s0, s1, f0 = s1, s1 - f1 * (s1 - s0) / (f1 - f0), f1; f1 = at(s1)
        if abs(f1) < .05: break
    return co
def small_cam(sc, wcm, hcm, base_px, el=14.):
    """1 cm = 10 px · 바닥 가운데(0,0,0)가 (가로 가운데, base_px)에 오게"""
    res = (int(wcm * 10), int(hcm * 10)); e = rad(el); d = 3.
    co = ortho(sc, wcm / 100, res, (0, -d * math.cos(e), d * math.sin(e)), (90 - el, 0, 0))
    sc.cycles.film_transparent_glass = True; sc.cycles.film_transparent_roughness = .1
    return fit_y(sc, co, (0, 0, 0), base_px)

# ================= 컵 20종 =================
CUPS = [
 ('C01', '흰 종이컵', 'paper', 'cup_white.png'), ('C02', '노란 믹스커피 컵', 'paper', 'cup_mix.png'), ('C03', '갈색 종이컵', 'paper', 'cup_kraft.png'),
 ('C04', '지력상사 로고 종이컵', 'paper', 'cup_logo.png'), ('C05', '크림색 종이컵', 'paper', 'cup_cream.png'),
 ('C06', '아메리카노 테이크아웃', 'take', 'take_white.png'), ('C07', '라테 테이크아웃', 'take', 'take_cream.png'), ('C08', '검은 뚜껑 컵', 'take', 'take_kraft.png'),
 ('C09', '파란 테이크아웃', 'take', 'take_blue.png'), ('C10', '빨간 테이크아웃', 'take', 'take_red.png'),
 ('C11', '흰 머그', 'mug', '#f4f3ef'), ('C12', '파란 머그', 'mug', '#2f6ab8'), ('C13', '녹색 머그', 'mug', '#2f7a4a'), ('C14', '노란 머그', 'mug', '#f2c84a'), ('C15', '지부장 전용 머그', 'mug', 'mug_boss.png'),
 ('C16', '투명 아이스커피', 'iced', '#3a2214'), ('C17', '아이스라테', 'iced', 'latte'), ('C18', '스테인리스 텀블러', 'tumbler', ''), ('C19', '밀크티', 'iced', 'milktea'), ('C20', '지력상사 특별 컵', 'take', 'cup_special.png')]
COFFEE = lambda: M('#3a2214', .15, coat=.8)
def cup_model(cid, kind, look):
    top = 0.
    if kind == 'paper':
        h, r0, r1 = .085, .026, .036; o = lathe([(0, 0), (r0, 0), (r1, h), (r1 + .0015, h + .002), (r1 - .001, h + .002), (r0 - .001, .004), (0, .004)], CYLIMG(look, h, 0, .55))
        cyl(r1 - .003, .001, COFFEE(), (0, 0, h - .012), v=40); top = h + .002; rim = r1 + .0015
    elif kind == 'take':
        h, r0, r1 = .105, .029, .043; lathe([(0, 0), (r0, 0), (r1, h), (0, h)], CYLIMG(look, h, 0, .5))
        sl = lathe([(.0335, .032), (.0348, .032), (.0398, .072), (.0385, .072)], CYLIMG('sleeve.png', .04, .032, .8)) if look != 'cup_special.png' else None
        lidc = '#1d1f24' if look == 'take_kraft.png' else '#d8b25a' if look == 'cup_special.png' else '#f4f3ef'
        lathe([(0, h + .013), (.012, h + .013), (.034, h + .009), (.042, h + .006), (.0455, h + .002), (.0455, h - .004), (.043, h - .004), (0, h - .004)], M(lidc, .35, .8 if lidc == '#d8b25a' else 0, coat=.5))
        top = h + .013; rim = .0455
    elif kind == 'mug':
        h, r = .09, .038; mat = CYLIMG(look, h, 0, .3, .6) if look.endswith('.png') else M(look, .3, coat=.6)
        lathe([(0, 0), (r - .003, 0), (r, .004), (r, h), (r - .004, h), (r - .004, .008), (0, .008)], mat)
        torus(.024, .006, mat if not look.endswith('.png') else M('#1d1f24', .3, coat=.6), (r + .012, 0, h * .52), (90, 0, 0), (1, 1, 1.15))
        cyl(r - .005, .001, COFFEE(), (0, 0, h - .012), v=40); top = h; rim = r
    elif kind == 'iced':
        h, r0, r1 = .12, .03, .046; lathe([(0, 0), (r0, 0), (r1, h), (r1 + .002, h + .002), (r1 - .0005, h + .002), (r0 - .001, .003), (0, .003)], CLEAR())
        liq = {'latte': '#d9b48a', 'milktea': '#c9a07a'}.get(look, look)
        lathe([(0, .004), (r0 - .002, .004), (r1 - .004, h - .02), (0, h - .02)], M(liq, .2, coat=.5))
        if look == 'latte': lathe([(0, .004), (r0 - .0018, .004), (r0 + .006, .05), (0, .05)], M('#3a2214', .2, coat=.5))
        if look == 'milktea':
            for k in range(14): ell(.0055, .0055, .0055, M('#1d1410', .2, coat=.8), (math.cos(k * 2.4) * .018, math.sin(k * 2.4) * .018, .01 + (k % 3) * .008))
        for k in range(6): box(.016, .016, .016, CLEAR('#ffffff', .5), (math.cos(k) * .016, math.sin(k * 1.7) * .014, h - .045 + (k % 3) * .009), .003, (k * 20, k * 13, k * 31))
        lathe([(0, h + .006), (r1 + .002, h + .004), (r1 + .002, h), (0, h)], CLEAR('#ffffff', .35))
        tube([(.008, 0, .02), (.012, 0, h + .03), (.022, 0, h + .045)], .0035, M('#2b2e35' if look != 'milktea' else '#c8302a', .3, coat=.4))
        top = h + .006; rim = r1 + .002
    else:   # tumbler
        h, r = .15, .036; lathe([(0, 0), (r, 0), (r, h), (0, h)], M('#c9ccd2', .22, .95)); lathe([(0, h), (r + .001, h), (r + .001, h + .022), (.02, h + .026), (0, h + .026)], M('#2b2e35', .35))
        top = h + .026; rim = r + .001
    return top, rim
def render_cups(out, only):
    meta = {}
    for cid, name, kind, look in CUPS:
        if only and cid not in only: continue
        reset(40); sc = bpy.context.scene; top, rim = cup_model(cid, kind, look)
        key_light(1., (-.3, -.4, .45), .4, 7.); key_light(.6, (.35, -.25, .3), .4, 4., (.9, .94, 1)); key_light(.4, (0, .3, .35), .4, 3.)
        sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .5; sc.view_settings.look = 'None'
        co = small_cam(sc, 14, 22, 205)
        meta[cid] = {'base': P(sc, co, (0, 0, 0)), 'top': P(sc, co, (0, 0, top)), 'rimL': P(sc, co, (-rim, 0, top)), 'rimR': P(sc, co, (rim, 0, top)), 'rimF': P(sc, co, (0, -rim, top)), 'kind': kind, 'name': name}
        sc.render.filepath = os.path.join(out, 'cup_' + cid + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'cup_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1, ensure_ascii=False)

# ================= 쟁반 5종 =================
TRAYS = [('T01', '원목 쟁반'), ('T02', '검정 카페 쟁반'), ('T03', '스테인리스 쟁반'), ('T04', '갈색 미끄럼 방지 쟁반'), ('T05', '지력상사 고급 쟁반')]
def tray_model(tid):
    L, D = .40, .28
    if tid == 'T01': m = WOOD('#c98a4a', '#a8683a', 6., .4, .35); rrect(L, D, .006, .02, m); [box(L, .008, .016, m, (0, s * (D / 2 - .004), 0), .003) for s in (-1, 1)]; [box(.008, D, .016, m, (s * (L / 2 - .004), 0, 0), .003) for s in (-1, 1)]
    elif tid == 'T02': m = M('#1d1f24', .3, coat=.6); rrect(L, D, .006, .04, m); rrect(L + .01, D + .01, .012, .045, m)
    elif tid == 'T03': m = M('#c9ccd2', .2, .95); rrect(L, D, .004, .03, m); o = rrect(L + .012, D + .012, .014, .036, m)
    elif tid == 'T04': m = M('#6a4024', .5); rrect(L, D, .006, .03, m); rrect(L - .02, D - .02, .002, .025, M('#4a2a18', .9, bump=.4, bscale=300.)).location.z = .006; rrect(L + .008, D + .008, .012, .034, m)
    else:
        m = M('#1f3a7a', .3, coat=.7); g = M('#d8b25a', .22, .95); rrect(L, D, .006, .03, m); o = rrect(L + .012, D + .012, .016, .036, g)
        IMG_PLANE('plate_brand.png', .1, .02, (0, -(D + .012) / 2 - .0006, .008), (90, 0, 0), .4)
    for side in (-1, 1): cyl(.006, .002, M('#3a3d44', .5), (side * .15, 0, -.002), v=16)
    return .006
def coaster():
    rrect(.104, .104, .004, .05, M('#b98a5a', .85, bump=.25, bscale=400.)); cyl(.034, .0006, M('#8a5e3a', .9), (0, 0, .004), v=48)
    return .0046
def render_trays(out, only):
    meta = {}
    for tid, name in TRAYS + [('coaster', '컵 받침 판지')]:
        if only and tid not in only: continue
        reset(40); sc = bpy.context.scene; surf = tray_model(tid) if tid != 'coaster' else coaster()
        key_light(1., (-.4, -.5, .5), .5, 9.); key_light(.6, (.45, -.3, .3), .5, 5., (.9, .94, 1)); key_light(.4, (0, .4, .4), .5, 4.)
        sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .5; sc.view_settings.look = 'None'
        co = small_cam(sc, 44, 12, 80) if tid != 'coaster' else small_cam(sc, 14, 5, 34)
        hw = .2 if tid != 'coaster' else .052
        meta[tid] = {'center': P(sc, co, (0, 0, surf)), 'left': P(sc, co, (-hw, 0, surf)), 'right': P(sc, co, (hw, 0, surf)), 'base': P(sc, co, (0, 0, 0)), 'name': name}
        sc.render.filepath = os.path.join(out, ('tray_' if tid != 'coaster' else '') + tid + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'tray_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1, ensure_ascii=False)

# ================= 복도 배경 5종(가로로 이어지는 타일) =================
PPM, EL, PER = 96., 20., 852 / 96.     # 화면 1 m = 96 px, 위 20°, 타일 한 칸 = 8.875 m
DOOR_MODE = [False]
OV = 64                                # 오른쪽으로 64 px 더 그려서 빌드 때 이음매를 섞음
FEET = (0, -1.2, 0)                     # 김사원 발 위치 → 화면 y 478
def hall_cam(sc, scale=2):
    e = rad(EL); d = 20; wm = PER * (852 + OV) / 852; x0 = -PER / 2 + wm / 2
    co = ortho(sc, wm, ((852 + OV) * scale, 548 * scale), (x0, -d * math.cos(e), d * math.sin(e)), (90 - EL, 0, 0))
    return fit_y(sc, co, (x0, FEET[1], 0), 478 * scale)
def rep(fn, x, *a, **k):
    """한 칸 주기로 되풀이(화면 밖 여유 포함) — 타일을 이어 붙여도 끊기지 않게"""
    for dx in (-PER, 0, PER):
        if DOOR_MODE[0] and abs(x + dx) < 1.05: continue      # 문 자리(타일 가운데)는 비움
        if -PER / 2 - 1.6 < x + dx < PER / 2 + PER * OV / 852 + 1.6: fn(x + dx, *a, **k)
def hall_window(x, w, z0, z1, frame):
    hold = HOLD(); plane(w, z1 - z0, hold, (x, .02, (z0 + z1) / 2), (90, 0, 0))
    fm = M(frame, .4)
    for zz in (z0, z1): box(w + .08, .08, .06, fm, (x, -.02, zz - .03), .004)
    for xx in (x - w / 2, x + w / 2, x): box(.05, .08, z1 - z0, fm, (xx, -.02, z0), .004)
    box(w + .16, .16, .04, fm, (x, -.06, z0 - .07), .004)
def sconce(x, z, col='#fff2c8', e=6.):
    box(.12, .06, .2, M('#2b2e35', .4, .5), (x, -.02, z), .01); ell(.07, .04, .09, M(col, .2, emit=e), (x, -.07, z + .12))
def plant(x, y, s=1.):
    cyl(.16 * s, .42 * s, M('#e8e2d6', .5), (x, y, 0), v=32, r2=.12 * s)
    for k in range(11):
        a = k * 2.4; ell(.06 * s, .025 * s, .32 * s, M('#3d7a3d' if k % 2 else '#4f9a46', .55), (x + math.cos(a) * .09 * s, y + math.sin(a) * .09 * s, .7 * s), (math.cos(a) * 28, math.sin(a) * 28, 0))
def bench(x, col):
    box(1.1, .4, .06, M(col, .5), (x, -.3, .42), .02); box(1.1, .06, .4, M(col, .5), (x, -.1, .48), .02)
    for s in (-1, 1): box(.05, .36, .42, M('#2b2e35', .4, .5), (x + s * .5, -.3, 0), .005)
def cooler(x):
    box(.34, .34, 1.0, M('#f4f3ef', .4), (x, -.25, 0), .02); cyl(.15, .4, CLEAR('#bfe2f5', .45), (x, -.25, 1.0), v=32); box(.16, .02, .08, M('#2f6ab8', .3), (x, -.43, .8), .005)
def poster(x, z, img): box(.5, .02, .7, M('#3a3d44', .4), (x, -.01, z), .004); IMG_PLANE(img, .44, .62, (x, -.025, z + .35), (90, 0, 0), .5)
HALLS = {}
def hall(name):
    def deco(fn): HALLS[name] = fn; return fn
    return deco
def base(wall, wains, floor, base_c, ceil='#3a3240', wains_h=1.0):
    plane(PER * 3, 6, floor, (0, -3, 0)); plane(PER * 3, 5.2, wall, (0, .04, 2.6), (90, 0, 0))
    if wains: box(PER * 3, .04, wains_h, wains, (0, .0, 0), .002); box(PER * 3, .07, .04, M(base_c, .4), (0, -.01, wains_h), .002)
    box(PER * 3, .05, .12, M(base_c, .5), (0, -.02, 0), .002)
    box(PER * 3, .3, .22, M(ceil, .5), (0, -.1, 3.35), .004); box(PER * 3, .05, 1.6, M(ceil, .6), (0, .02, 3.55), .002)
    for k in range(-1, 2): box(PER * .9, .05, .05, M('#fff6e0', .2, emit=4.), (k * PER, -.26, 3.33), .002)
def light(world, wstr, k=1., warm=(1, .9, .78)):
    sc = bpy.context.scene; bg = sc.world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*C(world), 1); bg.inputs['Strength'].default_value = wstr
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 2.6 * k; s.data.angle = rad(18); s.data.color = warm
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((.35, -1., 1.1))).to_track_quat('-Z', 'Y').to_euler()
@hall('dusk')      # 저녁 복도(시안): 베이지 벽 · 원목 징두리 · 노을 창 · 벽 조명 · 지력상사 명패 · 화분
def _():
    base(M('#ecdcc6', .7), WOOD('#8a5634', '#6a4024', 3., vertical=True), WOOD('#7a5236', '#5e3e28', 2.), '#4a2e1e')
    for x in (-2.9, 0., 2.9): rep(hall_window, x, 1.5, 1.25, 2.75, '#f4efe4')
    for x in (-1.45, 1.45): rep(sconce, x, 2.1)
    rep(lambda x: IMG_PLANE('plate_brand.png', .9, .18, (x, -.03, 2.95), (90, 0, 0), .4), -4.3); rep(plant, -1.45, -.35); rep(plant, 4.35, -.35, .9)
    light('#3a2a40', .4, .55, (1, .8, .6))
@hall('modern')    # 현대 대기업: 흰 벽 · 유리 칸막이 · 파란 띠
def _():
    base(M('#eef1f5', .5), M('#2f4a8a', .5), M('#b8bec6', .25, coat=.5), '#6d7684', '#d8dde3', .12)
    for x in (-2.4, 2.4): rep(hall_window, x, 2.6, .9, 2.9, '#9aa3ad')
    box(PER * 3, .02, .08, M('#2f6ab8', .3, emit=.6), (0, .0, 1.05), .002)
    rep(lambda x: IMG_PLANE('plate_brand.png', 1.0, .2, (x, -.03, 3.05), (90, 0, 0), .4), 0.); rep(plant, 0., -.35, 1.1); rep(cooler, -4.2)
    light('#e9eef5', .3, .5, (1, .98, .95))
@hall('retro')     # 레트로 사무실: 녹색 징두리 · 크림 벽 · 테라초 바닥 · 게시물
def _():
    base(M('#efe6cc', .7), M('#3d755d', .5), TILE('#d8cfbe', '#8a8478', 2.5), '#2a4a3a')
    for x in (-2.7, 2.7): rep(hall_window, x, 1.6, 1.3, 2.7, '#3d755d')
    rep(poster, 0., 1.4, 'poster_notice.png'); rep(poster, .7, 1.4, 'poster_safe.png'); rep(poster, -4.1, 1.4, 'poster_event.png'); rep(bench, -.2, '#c46a1e'); rep(plant, 4.2, -.35)
    for x in (-1.35, 1.35): rep(sconce, x, 2.2, '#fff2c8', 5.)
    light('#f0ead8', .25, .5, (1, .95, .85))
@hall('night')     # 야근 복도: 어두운 벽 · 비상등 · 야경
def _():
    base(M('#3a4256', .7), M('#2a2e38', .6), M('#2a2e38', .3, coat=.6), '#1d1f24', '#1d1f24')
    for x in (-2.9, 0., 2.9): rep(hall_window, x, 1.5, 1.25, 2.75, '#2b2e35')
    for x in (-1.45, 1.45): rep(sconce, x, 2.1, '#ffd9a0', 9.)
    rep(lambda x: box(.36, .04, .14, M('#3ad06a', .3, emit=4.), (x, -.03, 2.9), .01), 4.2); rep(plant, -1.45, -.35)
    light('#141a2a', .3, .4, (.8, .86, 1))
@hall('winter')    # 겨울 복도: 따뜻한 원목 · 눈 오는 창 · 목도리 걸이
def _():
    base(TILE('#efe6d8', '#ddd0bc', 6.), WOOD('#a87040', '#8a5634', 3., vertical=True), WOOD('#8a5634', '#6a4024', 2.), '#6a4024')
    for x in (-2.9, 0., 2.9): rep(hall_window, x, 1.5, 1.25, 2.75, '#f4efe4')
    for x in (-1.45, 1.45): rep(sconce, x, 2.1, '#ffe2b0', 7.)
    rep(lambda x: [box(.5, .05, .04, M('#6a4024', .5), (x, -.03, 1.75), .005), box(.12, .03, .5, M('#c8302a', .7), (x - .12, -.06, 1.27), .01), box(.12, .03, .45, M('#2f6ab8', .7), (x + .1, -.06, 1.32), .01)], 4.4)
    rep(plant, -1.45, -.35, .9)
    light('#3a4a6a', .35, .55, (1, .85, .7))
def render_halls(out, only):
    for nm, fn in HALLS.items():
        if only and nm not in only: continue
        reset(48); fn(); sc = bpy.context.scene; hall_cam(sc)
        sc.render.filepath = os.path.join(out, 'hall_' + nm + '.png'); bpy.ops.render.render(write_still=True)

# ================= 회의실 문 · 입간판 =================
def door(open_):
    fm = M('#3a3d44', .4, .3); box(1.3, .14, .08, fm, (0, -.04, 2.3), .006)
    for s in (-1, 1): box(.08, .14, 2.3, fm, (s * .61, -.04, 0), .006)
    plane(1.14, 2.28, M('#2a1e1a', .8) if not open_ else M('#ffffff', .6, img='room_in.png', emit=.9), (0, -.05 if open_ else -.005, 1.14), (90, 0, 0))
    leaf = WOOD('#9a6a42', '#7a4a2a', 4., vertical=True)
    if not open_: box(1.12, .05, 2.26, leaf, (0, -.03, 0), .006); cyl(.025, .14, M('#c9a24a', .3, .9), (.44, -.08, 1.05), (0, 90, 0), v=16); box(.5, .01, 1.0, CLEAR('#cfe2ee', .6), (0, -.06, 1.05), .004)
    else: box(.05, 1.1, 2.26, leaf, (.56, -.6, 0), .006)
    IMG_PLANE('sign_meeting.png', .8, .25, (0, -.12, 2.52), (90, 0, 0), .4, .4); IMG_PLANE('plate_room.png', .4, .1, (-.92, -.03, 1.55), (90, 0, 0), .4)
def stand_sign():
    for s in (-1, 1): box(.035, .035, 1.25, M('#3a3d44', .4, .6), (s * .42, 0, 0), .004)
    box(.94, .03, .32, M('#fbfaf6', .5), (0, -.01, .86), .004); IMG_PLANE('sign_arrow.png', .9, .28, (0, -.03, 1.02), (90, 0, 0), .4, .25)
    for s in (-1, 1): box(.3, .22, .03, M('#3a3d44', .4, .6), (s * .42, 0, 0), .006)
def render_doors(out, only):
    meta = {}
    for nm, fn in (('stand_sign', stand_sign),):
        if only and nm not in only: continue
        reset(48); fn(); sc = bpy.context.scene; sc.view_settings.look = 'None'
        key_light(1., (-1.5, -3, 3), 2., 260.); key_light(.5, (1.5, -2.5, 2), 2., 120., (.9, .94, 1))
        sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .5
        w = 1.2; e = rad(EL); d = 20; scale = 2
        co = ortho(sc, w, (int(w * PPM * scale), int(1.6 * PPM * scale)), (0, -d * math.cos(e), d * math.sin(e)), (90 - EL, 0, 0))
        fit_y(sc, co, (0, 0, 0), sc.render.resolution_y - 12); meta[nm] = {'foot': P(sc, co, (0, 0, 0)), 'scale': scale, 'res': [sc.render.resolution_x, sc.render.resolution_y]}
        sc.render.filepath = os.path.join(out, nm + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'door_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)

DOOR_X = (-1.25, 1.25)   # 문 타일 잘라 낼 가로 범위(m)
def render_doortiles(out, only):
    """복도 타일과 같은 장면에서 가운데 문 부분만 잘라 렌더(닫힘·열림) — 게임은 타일 위 같은 자리에 덮어 그림"""
    meta = {}
    for nm in HALLS:
        for st in ('closed', 'open'):
            key = nm + '_' + st
            if only and nm not in only and key not in only: continue
            reset(48); DOOR_MODE[0] = True; HALLS[nm](); door(st == 'open'); DOOR_MODE[0] = False; sc = bpy.context.scene; hall_cam(sc)
            W = 852 + OV; x0 = (DOOR_X[0] + PER / 2) * PPM / W; x1 = (DOOR_X[1] + PER / 2) * PPM / W
            sc.render.use_border = True; sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, 0., 1.
            meta[key] = {'x0px': round((DOOR_X[0] + PER / 2) * PPM, 2), 'x1px': round((DOOR_X[1] + PER / 2) * PPM, 2)}
            sc.render.filepath = os.path.join(out, 'door_' + key + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'doortile_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)

if __name__ == '__main__':
    if WHAT == 'doortiles': render_doortiles(OUT, ONLY)
    if WHAT in ('cups', 'all'): render_cups(OUT, ONLY)
    if WHAT in ('trays', 'all'): render_trays(OUT, ONLY)
    if WHAT == 'preview':   # 빠른 확인용 저해상도
        for nm in HALLS:
            if ONLY and nm not in ONLY: continue
            reset(12); HALLS[nm](); sc = bpy.context.scene; hall_cam(sc, 1); sc.render.filepath = os.path.join(OUT, 'pv_hall_' + nm + '.png'); bpy.ops.render.render(write_still=True)
    if WHAT in ('halls', 'all'): render_halls(OUT, ONLY)
    if WHAT in ('doors', 'all'): render_doors(OUT, ONLY)
