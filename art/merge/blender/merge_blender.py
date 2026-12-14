# 직장인 필수템(merge) v5.0 — Blender 원본
#   items  : 아이템 속 소품 30종(6단계 × 외형 5종). 24° 내려다보는 정투영, 정사각 512px, 투명 배경
#   shells : 원형 캡슐 6종(단계별 색). 정면 정투영이라 화면에서 정확한 원
#   boards : 금속 퍼즐 프레임 3종 — 안쪽 판(panel)과 앞 프레임(frame)을 따로 렌더(1 mm = 2 px)
#   bgs    : 사무실 배경 5종(852×548, 장면 폭 1.5 m)
#   props  : 사무용품 20종 개별 렌더
# 실행: blender -b --python merge_blender.py -- <출력 폴더> <items|shells|boards|bgs|props|all> [이름 ...]
import os, math, json, random
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector

# ---------------- 재질 도우미 ----------------
def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def CYLIMG(img, h, z0=0., rough=.55, coat=0., metal=0.):
    """원통에 감아 붙이는 그림(둘레 = 가로, 높이 h = 세로)"""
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
def STRIPES(c1, c2, n, rough=.5):
    """세운 축 둘레로 n쌍 줄무늬(파라솔)"""
    m, nt, b = node_mat('stripe'); b.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
    at = nt.nodes.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; nt.links.new(sp.outputs['Y'], at.inputs[0]); nt.links.new(sp.outputs['X'], at.inputs[1])
    mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = n / (2 * math.pi); nt.links.new(at.outputs[0], mu.inputs[0])
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'; nt.links.new(mu.outputs[0], fr.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
    cr.color_ramp.elements[0].color = (*C(c1), 1); cr.color_ramp.elements[1].position = .5; cr.color_ramp.elements[1].color = (*C(c2), 1)
    nt.links.new(fr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); return m
def GRID(base, line, step, width=.035, rough=.6, metal=0.):
    """정면(x·z) 격자무늬 판"""
    m, nt, b = node_mat('grid'); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
    outs = []
    for ax in ('X', 'Z'):
        d = nt.nodes.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = step; nt.links.new(sp.outputs[ax], d.inputs[0])
        f = nt.nodes.new('ShaderNodeMath'); f.operation = 'FRACT'; nt.links.new(d.outputs[0], f.inputs[0])
        lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = width; nt.links.new(f.outputs[0], lt.inputs[0]); outs.append(lt)
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; nt.links.new(outs[0].outputs[0], mx.inputs[0]); nt.links.new(outs[1].outputs[0], mx.inputs[1])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*C(base), 1); cr.color_ramp.elements[1].color = (*C(line), 1)
    nt.links.new(mx.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); return m
def RADIAL(c_in, c_out, rough=.35, coat=.5):
    """정면 원판: 가운데 밝고 가장자리 진한 색"""
    m, nt, b = node_mat('rad'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
    cb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(sp.outputs['X'], cb.inputs[0]); nt.links.new(sp.outputs['Y'], cb.inputs[1])
    l = nt.nodes.new('ShaderNodeVectorMath'); l.operation = 'LENGTH'; nt.links.new(cb.outputs[0], l.inputs[0])
    l.outputs[0].name
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*C(c_in), 1); cr.color_ramp.elements[0].position = .15
    cr.color_ramp.elements[1].color = (*C(c_out), 1); cr.color_ramp.elements[1].position = 1.
    nt.links.new(l.outputs['Value'], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); return m
def GLASS(col, alpha=.35, rough=.05):
    return M(col, rough, coat=1., alpha=alpha)

def new_objs(fn):
    before = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in before]
def place(fn, loc=(0, 0, 0), rz=0., s=1.):
    """소품 함수를 원점에서 만든 뒤 빈 객체에 붙여 옮김"""
    objs = new_objs(fn); e = bpy.data.objects.new('grp', None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, rad(rz)); e.scale = (s, s, s); return e

def crinkle(o, z0, amp=.18, n=11):
    """사탕 포장지 끝 주름: z0보다 바깥쪽 꼭짓점을 둘레 방향으로 물결지게"""
    for v in o.data.vertices:
        if abs(v.co.z) > z0:
            th = math.atan2(v.co.y, v.co.x); k = 1 + amp * math.sin(n * th) * min(1, (abs(v.co.z) - z0) / .01)
            v.co.x *= k; v.co.y *= k

# =============== 아이템 속 소품(6단계 × 5) ===============
IT = {}
def item(name):
    def deco(fn): IT[name] = fn; return fn
    return deco

# --- LV1 사탕: 사탕알 + 반투명 포장지 + 양 끝 주름
CANDY = [('CANDY_01', '#e0405a', '#ffd0dc', '#ff7d9a'), ('CANDY_02', '#7a3fa0', '#e6d2ff', '#a46ad0'), ('CANDY_03', '#f2cf3a', '#fff6c8', '#f6e07a'),
         ('CANDY_04', '#f5a07a', '#ffe1d0', '#ffb994'), ('CANDY_05', '#f6efe0', '#dfeeff', '#7fb0e8')]
for nm, body, wrap, stripe in CANDY:
    def _f(body=body, wrap=wrap, stripe=stripe, nm=nm):
        ell(.05, .036, .036, M(body, .18, coat=1.), (0, 0, 0))
        if nm == 'CANDY_05':
            for i in range(3): torus(.036, .004, M('#7fb0e8', .3), (-.025 + i * .025, 0, 0), (0, 90, 0))
        else:
            for i in range(3): torus(.034, .003, M('#ffffff', .2, coat=1., alpha=.7), (-.02 + i * .02, 0, 0), (0, 90, 10 * i))
        ell(.056, .041, .041, GLASS(wrap, .32), (0, 0, 0))
        for s in (-1, 1):
            o = lathe([(.0, 0), (.02, .0), (.006, .016), (.008, .022), (.03, .05), (.036, .056), (0, .056)], GLASS(stripe, .7, .2), seg=64)
            crinkle(o, .02, .22, 9); o.rotation_euler = (0, rad(90 * s), 0); o.location = (s * .046, 0, 0)
    item(nm)(_f)

# --- LV2 믹스커피: 종이컵(그림 감기) + 커피 표면, 테이크아웃은 뚜껑
CUPS = [('COFFEE_01', 'cup_white.png'), ('COFFEE_02', 'cup_kraft.png'), ('COFFEE_03', 'cup_cream.png'), ('COFFEE_04', 'cup_jr.png'), ('COFFEE_05', 'cup_take.png')]
for nm, img in CUPS:
    def _f(img=img, nm=nm):
        H = .09; prof = [(0, 0), (.028, 0), (.04, H), (.0415, H + .002), (.039, H + .002), (.0375, .004), (0, .004)]
        lathe(prof, CYLIMG(img, H, 0, .7), seg=64)
        torus(.0405, .0022, M('#fbfaf6', .6), (0, 0, H + .001))
        if nm == 'COFFEE_05':
            lathe([(0, H + .002), (.0425, H + .002), (.043, H + .008), (.036, H + .016), (.012, H + .02), (0, H + .02)], M('#f4f3ef', .35, coat=.4), seg=64)
            box(.012, .006, .004, M('#2b2e35', .4), (.022, 0, H + .016), .001)
        else:
            cyl(.0385, .002, M('#7a4a2a', .15, coat=.8), (0, 0, H - .012), v=48)
            ell(.024, .017, .001, M('#a8703e', .3, coat=.6), (-.006, .003, H - .0095))
    item(nm)(_f)

# --- LV3 파스: 포장 봉지(그림) + 천 패치, 롤형
def pouch(img, w=.11, d=.075):
    box(w, d, .006, M('#eef0ea', .55), (0, 0, 0), .002)
    plane(w * .96, d * .9, M('#ffffff', .5, img=img), (0, 0, .0062))
    for s in (-1, 1):
        for i in range(8): box(.008, d * .1, .007, M('#dfe3da', .5), (s * (w / 2 - .004), -d / 2 + d * (i + .5) / 8, 0), .001)
def patch_cloth(w=.09, d=.065, curl=0.):
    o = box(w, d, .003, M('#ead7b5', .9, img='patch_cloth.png'), (0, 0, 0), .001)
    plane(w * .98, d * .98, M('#ffffff', .9, img='patch_cloth.png'), (0, 0, .0032))
    return o
@item('PATCH_01')
def _():
    g = place(lambda: patch_cloth(), (.022, .012, -.01), -18); g.rotation_euler = (rad(60), 0, rad(-14))
    p = place(lambda: pouch('patch_white.png'), (-.005, -.01, 0), 0); p.rotation_euler = (rad(64), 0, rad(6))
@item('PATCH_02')
def _():
    p = place(lambda: pouch('patch_green.png'), (0, 0, 0)); p.rotation_euler = (rad(62), 0, rad(-8))
    q = place(lambda: pouch('patch_green.png', .1, .068), (.02, .015, -.02)); q.rotation_euler = (rad(58), 0, rad(14))
@item('PATCH_03')
def _():
    p = place(lambda: patch_cloth(.07, .07), (0, 0, 0)); p.rotation_euler = (rad(62), 0, rad(-10))
    l = box(.036, .072, .0015, M('#fbfaf6', .3, coat=.5), (0, 0, 0), .0005); l.location = (.028, -.012, .0); l.rotation_euler = (rad(62), rad(-28), rad(-10))
@item('PATCH_04')
def _():
    p = place(lambda: pouch('patch_beige.png'), (0, 0, 0)); p.rotation_euler = (rad(62), 0, rad(10))
    g = place(lambda: patch_cloth(.06, .045), (-.03, -.03, -.03)); g.rotation_euler = (rad(30), 0, rad(-20))
def _patch5():
    m = M('#ead7b5', .9, img='patch_cloth.png')
    o = cyl(.032, .07, M('#e2cda6', .85), (0, 0, 0), (0, 90, 0), v=48); o.location = (0, 0, 0)
    for r in (.024, .016, .009): torus(r, .0012, M('#cdb489', .8), (.0352, 0, 0), (0, 90, 0))
    cyl(.006, .072, M('#fbfaf6', .4), (0, 0, 0), (0, 90, 0), v=24)
    t = box(.064, .045, .002, m, (0, 0, 0), .001); t.location = (0, -.04, -.026); t.rotation_euler = (rad(-35), 0, 0)
item('PATCH_05')(lambda: tilt(_patch5, 20, 0, -40))

# --- LV4 영양제: 캡슐·연질캡슐·정제
def capsule(c1, c2, L=.075, r=.02, alpha=1., beads=False):
    for s, c in ((-1, c1), (1, c2)):
        mt = M(c, .12, coat=1., alpha=alpha)
        cyl(r, L / 2 - r, mt, (0, 0, 0), (0, 90, 0), v=48).location = (s * (L / 2 - r) / 2, 0, 0)
        ell(r, r, r, mt, (s * (L / 2 - r), 0, 0), seg=32)
    if beads:
        rr = random.Random(3)
        for i in range(14): ell(.004, .004, .004, M(['#fff3c0', '#ffd27a', '#ffffff'][i % 3], .3), (rr.uniform(-.025, .025), rr.uniform(-.008, .008), rr.uniform(-.01, .01)), seg=10)
def tilt(fn, rx=0, ry=-30, rz=20):
    g = place(fn); g.rotation_euler = (rad(rx), rad(ry), rad(rz)); return g
item('VITAMIN_01')(lambda: tilt(lambda: capsule('#c0392b', '#f4ede0')))
@item('VITAMIN_02')
def _():
    tilt(lambda: ell(.04, .024, .024, M('#f2b51e', .05, coat=1., alpha=.88), (0, 0, 0), seg=40), 0, -24, 15)
    tilt(lambda: ell(.03, .018, .018, M('#f6c33a', .05, coat=1., alpha=.88), (.0, .03, -.03), seg=32), 0, 20, -30)
item('VITAMIN_03')(lambda: tilt(lambda: capsule('#f08a24', '#f08a24', alpha=.6, beads=True), 0, -26, -15))
@item('VITAMIN_04')
def _():
    def tab():
        o = cyl(.032, .014, M('#f6f4ee', .5, coat=.2), (0, 0, 0), v=48); box(.06, .003, .002, M('#d6d2c8', .6), (0, 0, .0135), .0008)
    a = place(tab, (-.012, .01, 0)); a.rotation_euler = (rad(30), rad(10), 0)
    b = place(tab, (.022, -.02, -.012)); b.rotation_euler = (rad(48), rad(-14), rad(30))
item('VITAMIN_05')(lambda: tilt(lambda: capsule('#3d9a5d', '#f4ede0'), 0, -32, 25))

# --- LV5 텀블러: 스테인리스 몸통 + 뚜껑 + 고무 그립
TUMB = [('TUMBLER_01', '#3f7fd6', .55, .32, None), ('TUMBLER_02', '#2a2c33', .2, .55, None), ('TUMBLER_03', '#f4f3ef', 0., .3, None),
        ('TUMBLER_04', '#7fd1c0', .3, .35, None), ('TUMBLER_05', '#1d2c4f', .4, .3, 'tumbler_jr.png')]
for nm, col, met, rough, img in TUMB:
    def _f(col=col, met=met, rough=rough, img=img):
        H = .13; lathe([(0, 0), (.03, 0), (.0335, .004), (.0345, H), (0, H)], M(col, rough, met, coat=.4), seg=64)
        cyl(.0352, .03, M('#3a3d44', .8), (0, 0, .035), v=64)
        if img: cyl(.0352, .03, CYLIMG(img, .03, -.015, .35, .4, .3), (0, 0, .078), v=64)
        cyl(.0348, .006, M('#c3c8cf', .25, .9), (0, 0, H), v=64)
        lathe([(0, H + .006), (.0335, H + .006), (.034, H + .022), (.03, H + .03), (0, H + .03)], M('#24262c', .35, coat=.3), seg=64)
        box(.016, .02, .008, M('#3a3d44', .4), (0, 0, H + .028), .003)
    item(nm)(lambda f=_f: tilt(f, 0, 12, 0))

# --- LV6 연차: 연차 신청서·휴가 달력·승인 서류·파라솔·여행 가방
def paper(img, w=.08, hh=.105):
    box(w, .002, hh, M('#fbf8f0', .8), (0, 0, 0), .0005); plane(w * .98, hh * .98, M('#ffffff', .8, img=img), (0, -.0012, hh / 2), (90, 0, 0))
@item('VACATION_01')
def _():
    g = place(lambda: paper('vac_form.png')); g.rotation_euler = (rad(-14), 0, rad(-8)); g.location = (0, 0, -.05)
    o = cyl(.004, .1, M('#2a63c9', .3), (0, 0, 0), (0, 70, 0), v=12); o.location = (.03, -.02, -.02)
@item('VACATION_02')
def _():
    bk = box(.1, .004, .085, M('#ffffff', .5), (0, .022, -.04), .0015); bk.rotation_euler = (rad(16), 0, 0)
    fr = place(lambda: (box(.1, .004, .085, M('#ffffff', .5), (0, 0, 0), .0015), plane(.096, .082, M('#ffffff', .6, img='vac_cal.png'), (0, -.0025, .0425), (90, 0, 0))), (0, -.022, -.04))
    fr.rotation_euler = (rad(-16), 0, 0)
    for i in range(6): torus(.004, .001, M('#c3c8cf', .3, .85), (-.04 + i * .016, 0, .043), (90, 0, 0))
@item('VACATION_03')
def _():
    g = place(lambda: paper('vac_approved.png')); g.rotation_euler = (rad(-14), 0, rad(6)); g.location = (-.012, 0, -.05)
    s = place(lambda: (cyl(.014, .012, M('#c0392b', .4), (0, 0, 0), v=32), cyl(.006, .025, M('#5a3a2a', .5), (0, 0, .012), v=16), ell(.01, .01, .009, M('#5a3a2a', .5), (0, 0, .04))), (.035, -.03, -.05))
@item('VACATION_04')
def _():
    ell(.06, .045, .012, M('#f0d9a0', .9, bump=.3, bscale=200), (0, 0, -.05))
    cyl(.0025, .1, M('#f4f3ef', .4), (0, 0, -.05), (0, 8, 0), v=12)
    c = cyl(.065, .028, STRIPES('#e0405a', '#fbfaf6', 5), (0, 0, 0), v=40, r2=.002); c.location = (.007, 0, .045); c.rotation_euler = (0, rad(8), 0)
    ell(.012, .008, .008, M('#3d9a5d', .4, coat=.6), (-.035, -.015, -.042))
    ell(.008, .008, .008, M('#f6c33a', .2, emit=1.5), (.05, .02, .04))
@item('VACATION_05')
def _():
    rrect(.075, .03, .09, .01, M('#f08a24', .35, coat=.5), (0, 0, -.045))
    for x in (-.022, .022): box(.006, .032, .09, M('#c0601a', .4), (x, 0, -.045), .002)
    torus(.012, .003, M('#2b2e35', .4), (0, 0, .05), (90, 0, 0))
    for x in (-.028, .028): cyl(.006, .006, M('#2b2e35', .5), (x, -.01, -.052), (0, 90, 0), v=16)
    t = place(lambda: plane(.07, .035, M('#ffffff', .6, img='ticket.png'), (0, 0, 0), (90, 0, 0)), (.03, -.03, -.02)); t.rotation_euler = (rad(-10), 0, rad(-12))

# =============== 렌더 공통 ===============
def light_rig(k=1.):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 3.4 * k; s.data.angle = rad(8)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.2, -1.4, 1.6))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .92, .8)
    bpy.ops.object.light_add(type='AREA', location=(1.4, -1.2, .6)); a = bpy.context.object; a.data.energy = 26 * k; a.data.size = 2.5; a.data.color = (.85, .88, 1)
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(.2, 1.4, 1.2)); r = bpy.context.object; r.data.energy = 30 * k; r.data.size = 1.5; r.data.color = (1, .95, .85)
    r.rotation_euler = (Vector((0, 0, 0)) - r.location).to_track_quat('-Z', 'Y').to_euler()

def frame_render(name, out, res, elev, square=True, pad=1.06, spp=40):
    global ELEV
    sc = bpy.context.scene; ELEV = elev; e = rad(elev)
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE')]; bpy.context.view_layer.update()
    us, vs = [], []
    for o in objs:
        for c in o.bound_box:
            p = o.matrix_world @ Vector(c); us.append(p.x); vs.append(p.y * math.sin(e) + p.z * math.cos(e))
    u0, u1, v0, v1 = min(us), max(us), min(vs), max(vs); uc, vc = (u0 + u1) / 2, (v0 + v1) / 2
    w = max(u1 - u0, v1 - v0) * pad if square else (u1 - u0) * pad
    hres = res if square else int(res * (v1 - v0) / (u1 - u0))
    tgt = (uc, 0, vc / math.cos(e)) if elev < 80 else (uc, vc, 0)
    co = camera(sc, w, (res, hres), tgt); co.data.sensor_fit = 'HORIZONTAL'
    sc.cycles.samples = spp; sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True)

def render_items(out, only):
    for nm, fn in IT.items():
        if only and nm not in only: continue
        reset(40); light_rig(); fn(); frame_render(nm, out, 512, 24)

# --- 캡슐(정면): 뒤판 + 가운데 밝은 원판 + 반짝이는 테두리
SHELL = [('candy', '#f497b6', '#d9507e', '#f27aa3'), ('coffee', '#e9ae68', '#b8742e', '#d99248'), ('patch', '#8fd08a', '#3f8f4c', '#5fb36a'),
         ('vitamin', '#f9d65a', '#d89a12', '#f2c53d'), ('tumbler', '#86b6f2', '#2a5cb4', '#3f7fd6'), ('vacation', '#ffd77a', '#b87a14', 'GOLD')]
def render_shells(out, only):
    global ELEV
    for i, (nm, cin, cout, rim) in enumerate(SHELL):
        if only and nm not in only: continue
        reset(48); ELEV = 0
        bpy.ops.object.light_add(type='AREA', location=(-1.6, -3, 2.2)); a = bpy.context.object; a.data.energy = 110; a.data.size = 2.2; a.data.color = (1, .93, .82)
        a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()
        bpy.ops.object.light_add(type='AREA', location=(2.2, -2.4, -.6)); b = bpy.context.object; b.data.energy = 35; b.data.size = 2.5; b.data.color = (.85, .9, 1)
        b.rotation_euler = (Vector((0, 0, 0)) - b.location).to_track_quat('-Z', 'Y').to_euler()
        cyl(1., .16, M(cout, .4), (0, 0, 0), (90, 0, 0), v=96).location = (0, .02, 0)
        cyl(.88, .02, RADIAL(cin, cout, .45, .2), (0, 0, 0), (90, 0, 0), v=96).location = (0, -.07, 0)
        rm = M('#e8b04a', .22, 1.) if rim == 'GOLD' else M(rim, .18, coat=1.)
        o = prim('torus', rm, (0, -.06, 0), (90, 0, 0), major_radius=.93, minor_radius=.075, major_segments=128, minor_segments=24); smooth(o)
        sc = bpy.context.scene; co = camera(sc, 2.04, (512, 512), (0, 0, 0)); sc.render.filepath = os.path.join(out, 'shell_' + nm + '.png'); bpy.ops.render.render(write_still=True)

# --- 퍼즐 보드 3종(1 mm 단위, 안쪽 360×428)
BOARDS = [('graphite', '#3a3d48', '#c9a24a', '#3b3450', '#4a4264'), ('steel', '#8e98a5', '#4f6f9e', '#26304a', '#33405e'), ('brass', '#b8893a', '#e3c27a', '#3d2a40', '#4f3954')]
def render_boards(out, only):
    global ELEV
    for nm, fr, acc, base, line in BOARDS:
        if only and nm not in only: continue
        for part in ('panel', 'frame'):
            reset(48); ELEV = 0; mm = .001; W, H, T = 360 * mm, 428 * mm, 16 * mm
            bpy.ops.object.light_add(type='AREA', location=(-.4, -1.2, .6)); a = bpy.context.object; a.data.energy = 14; a.data.size = .8; a.data.color = (1, .9, .75)
            a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()
            bpy.ops.object.light_add(type='AREA', location=(.5, -1.0, -.2)); b = bpy.context.object; b.data.energy = 6; b.data.size = 1.; b.data.color = (.8, .85, 1)
            b.rotation_euler = (Vector((0, 0, 0)) - b.location).to_track_quat('-Z', 'Y').to_euler()
            if part == 'panel':
                o = box(W + .004, .004, H + .004, GRID(base, line, .045, .03, .65), (0, .008, -H / 2 - .002), 0)
            else:
                fm = M(fr, .32, .75); am = M(acc, .28, .9)
                box(W + 2 * T, .02, T, fm, (0, 0, H / 2), .004); box(W + 2 * T, .02, T, fm, (0, 0, -H / 2 - T), .004)
                box(T, .02, H, fm, (-W / 2 - T / 2, 0, -H / 2), .004); box(T, .02, H, fm, (W / 2 + T / 2, 0, -H / 2), .004)
                for sx in (-1, 1):
                    for sz in (-1, 1):
                        zz = H / 2 + T if sz > 0 else -H / 2 - T
                        box(.034, .024, .01, am, (sx * (W / 2 + T - .017), -.002, zz - (.01 if sz > 0 else 0)), .002)
                        box(.01, .024, .034, am, (sx * (W / 2 + T - .005), -.002, zz - (.034 if sz > 0 else 0)), .002)
                for z in [H / 2 - k * .1 for k in range(5)]:
                    for sx in (-1, 1): cyl(.0035, .004, M('#d8dde3', .25, .9), (0, 0, 0), (90, 0, 0), v=6).location = (sx * (W / 2 + T / 2), -.012, z - .03)
                for x in (-.13, .13):   # 위쪽 고정 클립
                    box(.05, .026, .03, fm, (x, -.003, H / 2 + T - .004), .004); box(.03, .028, .012, am, (x, -.004, H / 2 + T + .006), .003)
                    cyl(.004, .004, M('#d8dde3', .25, .9), (0, 0, 0), (90, 0, 0), v=6).location = (x, -.017, H / 2 + T + .01)
            sc = bpy.context.scene; co = camera(sc, .4, (800, 984), (0, 0, (256 - 236) / 2 * mm)); co.data.sensor_fit = 'HORIZONTAL'
            sc.render.filepath = os.path.join(out, 'board_%s_%s.png' % (nm, part)); bpy.ops.render.render(write_still=True)

# =============== 사무용품(배경 · 개별) ===============
PR = {}
def pr(name):
    def deco(fn): PR[name] = fn; return fn
    return deco
@pr('lamp')
def _():
    cyl(.07, .015, M('#3f6fb8', .35, .5), (0, 0, 0), v=48)
    tube([(0, 0, .015), (-.02, .0, .17), (.09, 0, .29)], .008, M('#c3c8cf', .3, .85))
    sh = cyl(.06, .09, M('#3f6fb8', .35, .5), (0, 0, 0), (0, 0, 0), v=48, r2=.025); sh.location = (.11, 0, .27); sh.rotation_euler = (0, rad(-50), 0)
    ell(.022, .022, .022, M('#fff2c8', .2, emit=8.), (.135, 0, .245))
@pr('lamp_banker')
def _():
    cyl(.06, .012, M('#b8893a', .28, .95), (0, 0, 0), v=48); cyl(.008, .16, M('#b8893a', .28, .95), (0, 0, .012), v=16)
    o = ell(.11, .05, .035, M('#1f6b46', .12, coat=1.), (0, 0, .18)); ell(.08, .03, .01, M('#fff2c8', .2, emit=6.), (0, 0, .15))
@pr('mug')
def _():
    lathe([(0, 0), (.042, 0), (.045, .1), (.04, .1), (.037, .01), (0, .01)], M('#f6f4ef', .3, coat=.5)); cyl(.036, .003, M('#4a2a18', .2), (0, 0, .085))
    torus(.025, .007, M('#f6f4ef', .3, coat=.5), (.05, 0, .05), (90, 0, 0), sq=(1, 1, 1.2))
    plane(.04, .03, M('#ffffff', .4, img='mug_logo.png'), (0, -.0445, .05), (90, 0, 0))
@pr('mug_red')
def _():
    lathe([(0, 0), (.042, 0), (.045, .1), (.04, .1), (.037, .01), (0, .01)], M('#b8402f', .35, coat=.4)); cyl(.036, .003, M('#4a2a18', .2), (0, 0, .085))
    torus(.025, .007, M('#b8402f', .35, coat=.4), (.05, 0, .05), (90, 0, 0), sq=(1, 1, 1.2))
@pr('laptop')
def _():
    body = M('#c4c9d0', .3, .7); box(.3, .21, .014, body, (0, 0, 0), .006); box(.26, .1, .002, M('#2b2e35', .5), (0, .03, .014), .001)
    lid = box(.3, .012, .2, body, (0, 0, 0), .005); lid.location = (0, .105, .1); lid.rotation_euler = (rad(-14), 0, 0)
    s = plane(.27, .17, M('#8fd0ff', .2, img='scr_sheet.png', emit=.8), (0, .098, .108), (90 - 14, 0, 0))
@pr('binders')
def _():
    for i, img in enumerate(['binder_b.png', 'binder_r.png', 'binder_y.png', 'binder_g.png']):
        b = box(.05, .24, .3, M('#ffffff', .5, img=img), (i * .055, 0, 0), .004); b.rotation_euler = (0, rad(-3 if i < 3 else -14), 0)
@pr('binders_purple')
def _():
    for i, c in enumerate(['#7a5fb8', '#6a4fa8', '#8b70c8', '#f4f3ef']):
        b = box(.05, .24, .3, M(c, .45), (i * .055, 0, 0), .004); b.rotation_euler = (0, rad(-2 if i < 3 else -10), 0)
        box(.03, .002, .06, M('#fbfaf6', .6), (i * .055, -.121, .2), .001); cyl(.008, .003, M('#c3c8cf', .3, .8), (i * .055, -.121, .1), (90, 0, 0), v=16)
@pr('calendar')
def _():
    for s in (-1, 1):
        p = box(.15, .006, .12, M('#ffffff', .5, img='cal.png'), (0, s * .025, 0), .002); p.rotation_euler = (rad(-s * 18), 0, 0)
    for i in range(6): torus(.006, .0015, M('#c3c8cf', .3, .85), (-.05 + i * .02, 0, .118), (90, 0, 0))
@pr('pen_cup')
def _():
    lathe([(0, 0), (.04, 0), (.04, .11), (.036, .11), (.036, .006), (0, .006)], M('#c3c8cf', .25, .85))
    for x, y, c, t in [(-.014, 0, '#2a63c9', 8), (.012, .01, '#c0392b', -6), (0, -.012, '#14161c', 2), (.016, -.006, '#f2bb66', -12), (-.006, .014, '#3d9a5d', 5)]:
        o = cyl(.0045, .16, M(c, .4), (x, y, .075), (t, t * .4, .001), v=10); o.location = (x, y, .075)
@pr('ballpen')
def _():
    cyl(.005, .14, M('#2a63c9', .3), (0, 0, .005), (0, 90, 20), v=12)
@pr('highlighter')
def _():
    cyl(.009, .11, M('#f6e04a', .35), (0, 0, .009), (0, 90, -15), v=16); cyl(.0095, .035, M('#2b2e35', .4), (.06, -.016, .009), (0, 90, -15), v=16)
@pr('plant')
def _():
    lathe([(0, 0), (.07, 0), (.085, .12), (.09, .125), (0, .125)], M('#efe9df', .4, coat=.3)); cyl(.08, .006, M('#4a3020', .9), (0, 0, .118))
    rr = random.Random(5)
    for i in range(22):
        a = i * 2.39996; up = rr.uniform(10, 70); L = rr.uniform(.09, .17)
        lf = ell(L / 2, L * .22, .004, M(['#3f9a3a', '#56b048', '#2f7f34'][i % 3], .45, coat=.3), (0, 0, 0), seg=16)
        lf.rotation_euler = (0, rad(-up), a); lf.location = (math.cos(a) * L * .45 * math.cos(rad(up)), math.sin(a) * L * .45 * math.cos(rad(up)), .13 + math.sin(rad(up)) * L * .45)
@pr('drawer')
def _():
    box(.26, .3, .2, WOOD('#c9925a', '#a87040', 3.), (0, 0, 0), .006)
    for i in range(2):
        box(.23, .01, .08, WOOD('#d9a66c', '#b98048', 3.), (0, -.15, .015 + i * .095), .003)
        box(.08, .012, .012, M('#c3c8cf', .3, .85), (0, -.158, .05 + i * .095), .003)
@pr('postit')
def _():
    box(.08, .08, .02, M('#f6d65a', .7), (0, 0, 0), .002); box(.08, .08, .004, M('#ffe27a', .7), (0, 0, .02), .001).rotation_euler = (0, 0, rad(8))
@pr('id_card')
def _():
    box(.054, .086, .002, M('#fbfaf6', .4, coat=.4), (0, 0, 0), .001); plane(.05, .08, M('#ffffff', .5, img='badge.png'), (0, 0, .0021))
@pr('phone')
def _():
    b = rrect(.2, .17, .05, .02, M('#2e3138', .45)); b.rotation_euler = (rad(8), 0, 0)
    box(.08, .06, .006, M('#9fd4b0', .3, emit=.4), (.04, -.02, .052), .002)
    for i in range(3):
        for j in range(3): box(.016, .014, .006, M('#c9ccd2', .4), (-.01 + i * .022 - .03, -.045 + j * .022, .05), .002)
    rrect(.06, .2, .035, .02, M('#3a3d44', .4), (-.06, 0, .05))
@pr('calculator')
def _():
    b = rrect(.11, .16, .018, .01, M('#5d6470', .5)); b.rotation_euler = (rad(6), 0, 0); plane(.1, .15, M('#ffffff', .45, img='calc.png'), (0, 0, .0195), (6, 0, 180))
@pr('clock')
def _():
    o = cyl(.06, .025, M('#2b2e35', .35, .4), (0, 0, 0), (90, 0, 0), v=48); o.location = (0, 0, .065)
    plane(.1, .1, M('#ffffff', .4, img='clock.png'), (0, -.0128, .065), (90, 0, 0)); box(.06, .03, .008, M('#2b2e35', .35, .4), (0, 0, 0), .003)
@pr('figure_base')
def _():
    cyl(.045, .012, WOOD('#d9a66c', '#a87040', 6.), (0, 0, 0), v=48); cyl(.04, .003, M('#c9a24a', .3, .9), (0, 0, .012), v=48)
@pr('pushpin')
def _():
    ell(.012, .012, .008, M('#e0405a', .15, coat=1.), (0, 0, .02)); cyl(.006, .012, M('#e0405a', .15, coat=1.), (0, 0, .004), v=24); cyl(.0012, .01, M('#c3c8cf', .3, .9), (0, 0, -.006), v=8)
@pr('notebook')
def _():
    box(.15, .21, .016, M('#2f4a7a', .55), (0, 0, 0), .003); box(.146, .2, .012, M('#fbf8f0', .8), (.003, 0, .002), .001)
    box(.012, .21, .002, M('#c0392b', .5), (.045, 0, .016), .0005)
@pr('coaster')
def _():
    cyl(.05, .006, WOOD('#a0673e', '#7a4a2a', 5.), (0, 0, 0), v=48)
@pr('doc_box')
def _():
    box(.26, .34, .05, M('#3a3d44', .4), (0, 0, 0), .006)
    for i in range(4): b = box(.21, .29, .004, M('#fbfaf6', .8), (0, 0, .012 + i * .007), .001); b.rotation_euler = (0, 0, rad(-3 + i * 2))
@pr('books')
def _():
    for i, (c, w) in enumerate([('#3f6fb8', .032), ('#c0392b', .026), ('#f2bb66', .03)]):
        b = box(.22, .16, w, M(c, .5), (0, 0, sum(x[1] for x in [('#3f6fb8', .032), ('#c0392b', .026), ('#f2bb66', .03)][:i])), .004); b.rotation_euler = (0, 0, rad((-6, 4, -2)[i]))
        box(.214, .152, w * .8, M('#f4efe2', .8), (.004, 0, b.location.z - w / 2 + w * .1), .001).rotation_euler = (0, 0, rad((-6, 4, -2)[i]))
@pr('stamp')
def _():
    cyl(.018, .015, M('#c0392b', .4), (0, 0, 0), v=32); cyl(.008, .035, M('#5a3a2a', .5), (0, 0, .015), v=16); ell(.014, .014, .012, M('#5a3a2a', .5), (0, 0, .055))
    box(.07, .05, .012, M('#2b2e35', .5), (.06, 0, 0), .003); box(.06, .04, .002, M('#a02020', .6), (.06, 0, .012), .001)
@pr('coffee_machine')
def _():
    box(.24, .26, .36, M('#2b2e35', .3, .5), (0, 0, 0), .01); box(.2, .02, .08, M('#c3c8cf', .25, .9), (0, -.13, .26), .004)
    box(.14, .1, .02, M('#c3c8cf', .25, .9), (0, -.1, .02), .004); cyl(.012, .03, M('#c3c8cf', .25, .9), (0, -.1, .16), v=16)
    box(.05, .01, .03, M('#9fd4ff', .3, emit=1.), (.06, -.131, .3), .002)
@pr('cup_stack')
def _():
    for i in range(6): lathe([(0, 0), (.028, 0), (.04, .09), (.0415, .092), (.039, .092), (.0375, .004), (0, .004)], CYLIMG('cup_white.png', .09, 0, .7), (0, 0, i * .014), seg=40)
@pr('candy_jar')
def _():
    lathe([(0, 0), (.06, 0), (.065, .14), (.05, .16), (.05, .18), (0, .18)], GLASS('#dfeeff', .28), seg=48); cyl(.055, .02, M('#c0392b', .4), (0, 0, .18), v=48)
    rr = random.Random(2)
    for i in range(26): ell(.012, .009, .009, M(['#e0405a', '#f2cf3a', '#7a3fa0', '#3d9a5d', '#f5a07a'][i % 5], .2, coat=1.), (rr.uniform(-.04, .04), rr.uniform(-.04, .04), .012 + rr.uniform(0, .09)))
@pr('snack_box')
def _():
    box(.16, .1, .14, M('#f2bb66', .5), (0, 0, 0), .004); box(.16, .002, .05, M('#c0392b', .5), (0, -.051, .06), .001)
    for i in range(3): box(.04, .03, .05, M(['#e0405a', '#3f6fb8', '#3d9a5d'][i], .4), (-.05 + i * .05, .0, .14), .002)
@pr('frame_poster')
def _():
    box(.2, .02, .26, M('#5a3a2a', .4), (0, 0, 0), .004); plane(.17, .23, M('#ffffff', .6, img='poster_bean.png'), (0, -.011, .13), (90, 0, 0))
@pr('scarf')
def _():
    tube([(-.1, 0, .02), (-.04, -.02, .035), (.03, .01, .02), (.1, -.01, .03)], .02, M('#c0392b', .9, bump=.4, bscale=120))
@pr('heater')
def _():
    box(.18, .1, .2, M('#f4f3ef', .4), (0, 0, 0), .01)
    for i in range(5): box(.14, .012, .01, M('#e8703a', .3, emit=1.6), (0, -.051, .04 + i * .03), .002)
@pr('shelf')
def _():
    box(.6, .16, .02, WOOD('#c9925a', '#a87040', 4.), (0, 0, 0), .003)
    for x in (-.25, .25): box(.02, .14, .06, M('#2b2e35', .4, .5), (x, 0, -.06), .002)

PROP_LIST = ['lamp', 'mug', 'laptop', 'binders', 'calendar', 'pen_cup', 'ballpen', 'highlighter', 'plant', 'drawer', 'postit', 'id_card', 'phone', 'calculator',
             'clock', 'figure_base', 'pushpin', 'notebook', 'coaster', 'doc_box']
def render_props(out, only):
    for nm in PROP_LIST + ['lamp_banker', 'stamp', 'books', 'binders_purple', 'candy_jar', 'coffee_machine']:
        if only and nm not in only: continue
        reset(32); light_rig(); PR[nm](); frame_render(nm, out, 384 if nm != 'pushpin' else 128, 20)

# =============== 사무실 배경 5종 ===============
BW = 1.5; EB = 12   # 장면 폭 1.5 m(852px), 12° 내려다봄
def px(x): return (x - 426) * BW / 852
def window(x0, x1, z0, z1, city, frame_c='#f4f3ef', y=.349, glow=1.):
    w, hh = x1 - x0, z1 - z0
    plane(w, hh, M('#ffffff', .5, img=city, emit=glow), ((x0 + x1) / 2, y - .006, (z0 + z1) / 2), (90, 0, 0))
    fm = M(frame_c, .4)
    for zz in (z0, z1): box(w + .04, .03, .03, fm, ((x0 + x1) / 2, y - .02, zz - .015), .004)
    for xx in (x0, x1, (x0 + x1) / 2): box(.025, .03, hh, fm, (xx, y - .02, z0), .004)
    box(w + .08, .08, .025, fm, ((x0 + x1) / 2, y - .03, z0 - .045), .004)
def pendant(x, z=.74, y=.16, col='#2b2e35'):
    cyl(.003, .4, M('#2b2e35', .4), (x, y, z), v=8)
    cyl(.07, .06, M(col, .3, .6), (x, y, z - .02), v=40, r2=.02)
    ell(.025, .025, .02, M('#fff2c8', .2, emit=10.), (x, y, z - .025))
    bpy.ops.object.light_add(type='POINT', location=(x, y - .02, z - .06)); l = bpy.context.object; l.data.energy = 9; l.data.color = (1, .82, .6); l.data.shadow_soft_size = .04
def desk_and_wall(wall, desk, front=None, wall_y=.35):
    plane(3, 2, wall, (0, wall_y + .02, .5), (90, 0, 0))
    box(2.6, .62, .04, desk, (0, .05, -.04), .006)
    if front: box(2.6, .02, .05, front, (0, -.26, -.06), .004)
def bg_lights(k_sun=1., world='#2a2440', wstr=.35, warm=(1, .82, .6), lamp_at=None, lamp_e=60):
    sc = bpy.context.scene; sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*C(world), 1); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = wstr
    bpy.ops.object.light_add(type='AREA', location=(0, -1.6, 1.2)); a = bpy.context.object; a.data.energy = 38 * k_sun; a.data.size = 3; a.data.color = warm
    a.rotation_euler = (Vector((0, .2, .3)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    if lamp_at:
        bpy.ops.object.light_add(type='SPOT', location=lamp_at); s = bpy.context.object; s.data.energy = lamp_e; s.data.spot_size = rad(80); s.data.spot_blend = .8; s.data.color = (1, .85, .62); s.data.shadow_soft_size = .03
        s.rotation_euler = (Vector((lamp_at[0] + .15, lamp_at[1], 0)) - Vector(lamp_at)).to_track_quat('-Z', 'Y').to_euler()

BGS = {}
def bg(name):
    def deco(fn): BGS[name] = fn; return fn
    return deco
@bg('night')      # 01 따뜻한 야근 책상(기본, 시안)
def _():
    desk_and_wall(TILE('#d9c3a5', '#c4ab8a', 6.) , WOOD('#d9a66c', '#b07a46', 2.5), WOOD('#b98048', '#8a5634', 2.5))
    box(3, .03, .26, WOOD('#a87048', '#8a5634', 3., vertical=True), (0, .345, 0), .003)
    window(px(20), px(230), .42, .80, 'city_night.png', '#5a4a6a', glow=1.6)
    pendant(px(300)); pendant(px(552))
    place(PR['lamp'], (px(60), .1, 0), 20, 1.1); place(PR['books'], (px(130), -.02, 0), -8, .9)
    place(PR['shelf'], (px(720), .27, .56), 0, .7); place(PR['plant'], (px(690), .26, .57), 0, .9); place(PR['books'], (px(800), .26, .57), 90, .6)
    place(PR['mug'], (px(662), -.02, 0), 200, .95); place(PR['pen_cup'], (px(735), .05, 0), 0, .95)
    place(PR['drawer'], (px(805), .14, 0), 0, 1.); place(PR['binders_purple'], (px(770), .14, .2), 0, .85)
    bg_lights(.7, '#3a2c58', .3, lamp_at=(px(80), .02, .36))
@bg('boss')       # 02 지부장 사무실
def _():
    desk_and_wall(WOOD('#5a3a2a', '#3e2a20', 2., vertical=True), WOOD('#7a4a2a', '#4a2c1a', 2.5, coat=.6), WOOD('#5a3a2a', '#3e2a20', 2.5))
    for x in range(-6, 7): box(.01, .02, .9, M('#3e2a20', .5), (x * .12, .35, 0), .002)
    window(px(18), px(232), .40, .80, 'city_boss.png', '#2b1d16', glow=1.4)
    pendant(px(300), col='#b8893a'); pendant(px(552), col='#b8893a')
    place(PR['lamp_banker'], (px(75), .08, 0), 0, 1.1); place(PR['stamp'], (px(150), -.06, 0), 10, 1.)
    place(PR['binders'], (px(760), .16, 0), 0, .95); place(PR['clock'], (px(668), .02, 0), -10, 1.)
    place(PR['shelf'], (px(720), .27, .56), 0, .7); place(PR['books'], (px(690), .26, .57), 90, .6); place(PR['plant'], (px(790), .26, .57), 0, .7)
    bg_lights(.8, '#241a2c', .3, lamp_at=(px(75), .0, .3), lamp_e=45)
@bg('staff')      # 03 일반 직원 책상(낮)
def _():
    desk_and_wall(M('#e6e9ee', .7), WOOD('#e6cfa4', '#cdb083', 2.5), WOOD('#d8bf92', '#c0a072', 2.5))
    window(px(16), px(236), .40, .80, 'city_day.png', '#f4f3ef', glow=1.2)
    pendant(px(300), col='#f4f3ef'); pendant(px(552), col='#f4f3ef')
    place(PR['laptop'], (px(110), .08, 0), 16, .95); place(PR['postit'], (px(40), -.05, 0), 10, 1.)
    for i, (x, z, c) in enumerate([(650, .62, '#ffe27a'), (700, .66, '#9fd4ff'), (760, .6, '#f6a3bf'), (810, .65, '#ffe27a')]): box(.07, .004, .07, M(c, .7), (px(x), .345, z), .001).rotation_euler = (0, rad((-6, 5, -3, 7)[i]), 0)
    place(PR['calendar'], (px(665), -.02, 0), -12, 1.); place(PR['pen_cup'], (px(740), .06, 0), 0, .95); place(PR['doc_box'], (px(815), .1, 0), 10, .9)
    bg_lights(.5, '#dfe9f5', .2, warm=(1, .97, .92))
@bg('winter')     # 04 겨울철 사무실
def _():
    desk_and_wall(TILE('#efe6d8', '#ddd0bc', 6.), WOOD('#c9925a', '#a87040', 2.5), WOOD('#a87040', '#8a5634', 2.5))
    box(3, .03, .26, WOOD('#8a5634', '#6a4024', 3., vertical=True), (0, .345, 0), .003)
    window(px(14), px(238), .38, .80, 'city_winter.png', '#f4f3ef', glow=1.5)
    pendant(px(300)); pendant(px(552))
    place(PR['heater'], (px(70), .12, 0), 10, .9); place(PR['scarf'], (px(150), -.06, 0), -10, .8)
    place(PR['mug_red'], (px(662), -.02, 0), 200, .95); place(PR['calendar'], (px(745), .06, 0), -8, .9); place(PR['plant'], (px(815), .12, 0), 0, .9)
    place(PR['shelf'], (px(740), .27, .56), 0, .7); place(PR['books'], (px(720), .26, .57), 90, .6)
    bg_lights(.7, '#3a4a6a', .28, lamp_at=(px(70), .0, .3), lamp_e=20)
@bg('pantry')     # 05 회사 탕비실
def _():
    desk_and_wall(TILE('#f4f3ef', '#cfd6dc', 10.), M('#d8dde3', .25, coat=.6), M('#9aa3ad', .4, .4))
    place(PR['frame_poster'], (px(110), .33, .44), 0, .9)
    pendant(px(300), col='#3d755d'); pendant(px(552), col='#3d755d')
    place(PR['coffee_machine'], (px(80), .1, 0), 12, 1.); place(PR['cup_stack'], (px(170), -.02, 0), 0, .9)
    place(PR['candy_jar'], (px(662), -.01, 0), 0, 1.); place(PR['snack_box'], (px(745), .08, 0), -8, .9); place(PR['plant'], (px(818), .12, 0), 0, .9)
    place(PR['shelf'], (px(720), .27, .56), 0, .7); place(PR['mug'], (px(680), .26, .58), 150, .7); place(PR['mug_red'], (px(740), .26, .58), 200, .7); place(PR['mug'], (px(800), .26, .58), 170, .7)
    bg_lights(.45, '#e8eef2', .18, warm=(1, .95, .88))

def render_bgs(out, only):
    global ELEV
    meta = {}
    for nm, fn in BGS.items():
        if only and nm not in only: continue
        reset(64); fn(); ELEV = EB; sc = bpy.context.scene; sc.render.film_transparent = False
        e = rad(EB); vb = -.25 * math.sin(e) - .05; Hm = BW * 548 / 852; vc = vb + Hm / 2
        co = camera(sc, BW, (852, 548), (0, 0, vc / math.cos(e))); co.data.sensor_fit = 'HORIZONTAL'; bpy.context.view_layer.update()
        sc.render.filepath = os.path.join(out, 'bg_' + nm + '.png'); bpy.ops.render.render(write_still=True)
        meta[nm] = {'desk_y': round(proj(sc, co, (0, .1, 0))[1], 1), 'wall_y': round(proj(sc, co, (0, .35, 0))[1], 1),
                    'lamps': [[round(v, 1) for v in proj(sc, co, (px(x), .16, .715))] for x in (300, 552)]}
    mp = os.path.join(out, 'bg_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)

if __name__ == '__main__':
    what = WHAT; only = ONLY
    if what in ('items', 'all'): render_items(OUT, only)
    if what in ('shells', 'all'): render_shells(OUT, only)
    if what in ('boards', 'all'): render_boards(OUT, only)
    if what in ('props', 'all'): render_props(OUT, only)
    if what in ('bgs', 'all'): render_bgs(OUT, only)
