# 자판기 심부름(vend) v5.1 — Blender 원본
#   drinks   : 음료 50종(실제 크기 모델 · 라벨 그림), 정사각 256px 투명 배경
#   coins    : 100·500원 동전(가상 도안) 정면
#   machines : 자판기 5종 — 몸체(body, 바닥 그림자 포함)와 앞판(front)을 따로, 게임 화면과 같은 카메라(1704×1096)
#              조작 위치(진열 칸·가격표·전광판·동전 버튼·반환·투입구·반환구·배출구)를 화면 좌표로 meta.json에 저장
#   bgs      : 배경 5종(같은 카메라, 852×548)
# 실행: blender -b --python vend_blender.py -- <출력 폴더> <drinks|coins|machines|bgs|all> [이름 ...]
import os, math, json, re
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
def GLASS(col, alpha=.3, rough=.04):
    k = ('glass', col, alpha, rough)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('glass'); b.inputs['Base Color'].default_value = (*C(col), 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = 1.; b.inputs['IOR'].default_value = 1.45; b.inputs['Alpha'].default_value = max(alpha, .15)
    b.inputs['Coat Weight'].default_value = .6; _mc[k] = m; return m
def IMG_PLANE(img, w, h, loc, rot=(90, 0, 0), rough=.5, emit=0.):
    return plane(w, h, M('#ffffff', rough, img=img, emit=emit), loc, rot)

def light_rig(k=1.):
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 3.2 * k; s.data.angle = rad(8)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((-1.2, -1.6, 1.5))).to_track_quat('-Z', 'Y').to_euler(); s.data.color = (1, .94, .84)
    bpy.ops.object.light_add(type='AREA', location=(1.4, -1.4, .6)); a = bpy.context.object; a.data.energy = 30 * k; a.data.size = 2.5; a.data.color = (.86, .9, 1)
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(-.2, 1.4, 1.2)); r = bpy.context.object; r.data.energy = 26 * k; r.data.size = 1.5; r.data.color = (1, .95, .85)
    r.rotation_euler = (Vector((0, 0, 0)) - r.location).to_track_quat('-Z', 'Y').to_euler()

def frame_render(name, out, res, elev, pad=1.08, spp=48):
    global ELEV
    sc = bpy.context.scene; ELEV = elev; e = rad(elev)
    objs = [o for o in sc.objects if o.type in ('MESH', 'CURVE')]; bpy.context.view_layer.update()
    us, vs = [], []
    for o in objs:
        for c in o.bound_box:
            p = o.matrix_world @ Vector(c); us.append(p.x); vs.append(p.y * math.sin(e) + p.z * math.cos(e))
    u0, u1, v0, v1 = min(us), max(us), min(vs), max(vs); uc, vc = (u0 + u1) / 2, (v0 + v1) / 2
    w = max(u1 - u0, v1 - v0) * pad
    co = camera(sc, w, (res, res), (uc, 0, vc / math.cos(e))); co.data.sensor_fit = 'HORIZONTAL'
    sc.cycles.samples = spp; sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True)

# ================= 음료 50종 =================
SRC = open(os.path.join(HERE, 'vend_data.js'), encoding='utf-8').read()
ROWS = re.findall(r"\['(D\d{3})', '([^']+)', '(\w+)', (\d+), '(\w+)', '(\w+)', '(#[0-9a-f]{6})', '(#[0-9a-f]{6})'\]", SRC)
ALU = lambda: M('#c9ccd2', .28, .92)
def can_body(did, r, h, prim, sec):
    prof = [(0, .004), (r * .7, 0), (r * .93, .003), (r, .012), (r, h - .016), (r * .84, h - .003), (r * .84, h), (r * .8, h), (0, h - .002)]
    o = lathe(prof, CYLIMG('lbl_%s.png' % did, h - .02, .008, .32, .4, .55), seg=72)
    lathe([(r * .99, h - .017), (r * 1.003, h - .017), (r * .845, h - .002), (r * .835, h - .002)], ALU(), seg=72)
    lathe([(0, h - .004), (r * .8, h - .004), (r * .84, h + .001), (r * .78, h + .001), (0, h - .001)], ALU(), seg=72)
    box(r * .5, r * .3, .0015, ALU(), (0, -r * .15, h - .002), .0006)
    lathe([(0, .001), (r * .7, 0), (r * .93, .003), (r * .95, .008), (0, .006)], ALU(), seg=72)
def pet_body(did, r, h, prim, sec, liq=None):
    prof = [(0, 0), (r * .9, 0), (r, .01), (r, h * .62), (r * .96, h * .7), (r * .55, h * .84), (r * .42, h * .9), (r * .42, h * .93), (0, h * .93)]
    lathe(prof, GLASS('#eef6f8', .22), seg=64)
    lp = [(0, .003), (r * .86, .003), (r * .95, .012), (r * .95, h * .6), (r * .9, h * .68), (0, h * .68)]
    lathe(lp, M(liq or prim, .15, coat=.5, alpha=.9), seg=48)
    lathe([(r * 1.004, h * .3), (r * 1.004, h * .6)], CYLIMG('lbl_%s.png' % did, h * .3, h * .3, .5), seg=72)
    cyl(r * .5, h * .07, M(sec, .35, coat=.4), (0, 0, h * .93), v=40); cyl(r * .55, .004, M(sec, .35), (0, 0, h * .9), v=40)
def glass_body(did, r, h, prim, sec):
    prof = [(0, 0), (r * .92, 0), (r, .008), (r, h * .55), (r * .85, h * .68), (r * .4, h * .82), (r * .34, h * .95), (r * .38, h * .965), (r * .38, h * .98), (0, h * .98)]
    lathe(prof, GLASS('#b8d0c8', .25, .02), seg=64)
    lathe([(0, .004), (r * .9, .004), (r * .95, .012), (r * .95, h * .54), (r * .8, h * .66), (r * .3, h * .78), (0, h * .78)], M(prim, .1, coat=.8, alpha=.92), seg=48)
    lathe([(r * 1.004, h * .14), (r * 1.004, h * .42)], CYLIMG('lbl_%s.png' % did, h * .28, h * .14, .45, .3), seg=72)
    cyl(r * .42, h * .05, M(sec, .25, .7), (0, 0, h * .96), v=32)
def small_body(did, r, h, prim, sec, mat):
    prof = [(0, 0), (r * .9, 0), (r, .008), (r, h * .55), (r * .9, h * .62), (r * .78, h * .7), (r * .78, h * .86), (r * .62, h * .93), (r * .6, h), (0, h)]
    if mat == 'glass': lathe(prof, GLASS('#8a5a2a', .5, .03), seg=64); lathe([(0, .004), (r * .92, .004), (r * .95, h * .55), (r * .7, h * .82), (0, h * .82)], M(prim, .1, coat=.8, alpha=.95), seg=48)
    else: lathe(prof, M(prim, .3, coat=.5), seg=64)
    lathe([(r * 1.004, h * .1), (r * 1.004, h * .55)], CYLIMG('lbl_%s.png' % did, h * .45, h * .1, .4, .3), seg=72)
    cyl(r * .64, h * .06, M(sec, .25, .6 if mat == 'glass' else 0.), (0, 0, h * .98), v=32)
def cup_body(did, prim, sec):
    H = .095; prof = [(0, 0), (.028, 0), (.04, H), (.0415, H + .002), (.039, H + .002), (.0375, .004), (0, .004)]
    lathe(prof, CYLIMG('lbl_%s.png' % did, H, 0, .7), seg=64)
    lathe([(0, H + .002), (.0425, H + .002), (.043, H + .009), (.036, H + .017), (.012, H + .021), (0, H + .021)], M('#f4f3ef', .3, coat=.4), seg=64)
    box(.012, .006, .004, M(sec, .4), (.022, 0, H + .017), .001)
def carton_body(did, prim, sec):
    w, d, h = .062, .062, .1
    box(w, d, h, M(prim, .55), (0, 0, 0), .002)
    IMG_PLANE('lbl_%s.png' % did, w * .98, h * .98, (0, -d / 2 - .0006, h / 2))
    IMG_PLANE('lbls_%s.png' % did, d * .98, h * .98, (w / 2 + .0006, 0, h / 2), (90, 0, 90))
    IMG_PLANE('lbls_%s.png' % did, d * .98, h * .98, (-w / 2 - .0006, 0, h / 2), (90, 0, -90))
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in [(-w / 2, -d / 2, h), (w / 2, -d / 2, h), (w / 2, d / 2, h), (-w / 2, d / 2, h), (-w / 2, 0, h + .025), (w / 2, 0, h + .025)]]
    for f in ((0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5)): bm.faces.new([vs[i] for i in f])
    me = bpy.data.meshes.new('gab'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('gab', me)); o.data.materials.append(M(sec, .5))
    box(w + .002, .006, .012, M(prim, .5), (0, 0, h + .022), .001)
    cyl(.004, .03, M('#ffffff', .4), (.02, -.02, h + .01), (0, -20, 0), v=12)
def build_drink(did, name, cat, price, kind, mat, prim, sec):
    if kind == 'can': can_body(did, .033, .122, prim, sec)
    elif kind == 'slim': can_body(did, .029, .15, prim, sec)
    elif kind == 'pet': pet_body(did, .033, .2, prim, sec, '#eaf6fb' if name in ('생수', '탄산수') else None)
    elif kind == 'glass': glass_body(did, .03, .19, prim, sec)
    elif kind == 'small': small_body(did, .022, .1, prim, sec, mat)
    elif kind == 'cup': cup_body(did, prim, sec)
    else: carton_body(did, prim, sec)
def render_drinks(out, only):
    for row in ROWS:
        if only and row[0] not in only: continue
        reset(40); light_rig(); build_drink(*row); frame_render(row[0], out, 256, 8)

def render_coins(out, only):
    global ELEV
    for v in (100, 500):
        reset(48); ELEV = 0; light_rig(1.1)
        r = .0115 if v == 100 else .0133
        o = cyl(r, .0022, M('#c9ccd2', .3, .9), (0, 0, 0), (90, 0, 0), v=72); o.location = (0, 0, 0)
        IMG_PLANE('coin_%d.png' % v, r * 1.96, r * 1.96, (0, -.0012, 0), (90, 0, 0), .35).data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .85
        sc = bpy.context.scene; camera(sc, r * 2.12, (128, 128), (0, 0, 0)); sc.render.filepath = os.path.join(out, 'coin_%d.png' % v); bpy.ops.render.render(write_still=True)

# ================= 게임 화면 카메라(자판기·배경 공용) =================
CAM_YAW, CAM_EL, PPM = -9., 4., 296.        # 1 m = 303 px(게임 화면 852×548 기준)
MX, MY = 404, 543                           # 자판기 앞면 바닥 가운데가 화면에 놓일 자리
MW, MD, MH = 1.05, .7, 1.75; FY = -MD / 2  # 자판기 폭·깊이·높이, 앞면 y
def game_cam(sc, scale=2):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 852 / PPM; cam.sensor_fit = 'HORIZONTAL'
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    y, e = rad(CAM_YAW), rad(CAM_EL); dvec = Vector((-math.sin(y) * math.cos(e), math.cos(y) * math.cos(e), -math.sin(e)))
    co.location = Vector((0, 0, .9)) - dvec * 10; co.rotation_euler = (rad(90 - CAM_EL), 0, y); cam.clip_end = 60
    sc.render.resolution_x, sc.render.resolution_y = 852 * scale, 548 * scale; sc.render.resolution_percentage = 100
    for _ in range(3):
        bpy.context.view_layer.update(); px_, py_ = gp(sc, co, (0, FY, 0))
        cam.shift_x += (px_ - MX) / 852; cam.shift_y += (MY - py_) / 852
    bpy.context.view_layer.update(); return co
def gp(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return (round(v.x * 852, 1), round((1 - v.y) * 548, 1))

# ================= 자판기 5종 =================
# 앞면 배치(x는 가운데 0, z는 바닥 0, 단위 m) — 5종 모두 같음
WIN = (-.47, .17, .64, 1.56)      # 진열창 x0 x1 z0 z1
COLS = [-.363, -.15, .063]; SHELF = [.66, .965, 1.27]; SLOT_Y = FY + .2
CP = (.22, .49)                    # 조작판 x0 x1
LED = (.245, .465, 1.40, 1.50); SLOT = (.355, 1.30); B500 = (.355, 1.175); B100 = (.355, 1.065); BRET = (.355, .955)
CRET = (.27, .44, .68, .80)        # 동전 반환구
DISP = (-.42, .10, .14, .34)       # 배출구
PIC = (.235, .475, .32, .56)       # 그림판
VAR = {
    'red':   dict(body='#c8302a', front='#d8382f', trim='SILVER', inner='#f6f2ea', panel='#2b2e35', side='#a82420', head='head_red.png', light=(1, .96, .88)),
    'blue':  dict(body='#c3c8cf', front='#1f4fa0', trim='SILVER', inner='#eaf2fa', panel='#1a2a44', side='#9aa3ad', head='head_blue.png', light=(.85, .93, 1), strip='#5ac8ff'),
    'ivory': dict(body='#efe4cc', front='#e9dcc0', trim='BRASS', inner='#fbf3e2', panel='#6a3f22', side='#d8c8a6', head='head_ivory.png', light=(1, .9, .72), round=True),
    'steel': dict(body='#9aa1aa', front='#2a2d33', trim='GOLD', inner='#e8e8ea', panel='#16181c', side='#7f8690', head='head_steel.png', light=(1, .97, .92), brushed=True),
    'jr':    dict(body='#14234a', front='#1b2d5c', trim='GOLD', inner='#f2efe6', panel='#0e1834', side='#0e1834', head='head_jr.png', light=(1, .93, .8)),
}
def trim_mat(k): return {'SILVER': M('#c3c8cf', .25, .9), 'BRASS': M('#c9a24a', .3, .85), 'GOLD': M('#d8b25a', .22, .95)}[k]
def machine(v):
    V = VAR[v]; body = M(V['body'], .22 if V.get('brushed') else .35, .85 if V.get('brushed') else 0., coat=.5)
    fr = M(V['front'], .2 if V.get('brushed') else .32, .5 if V.get('brushed') else 0., coat=.7); tr = trim_mat(V['trim']); FRONT = []
    # 몸체(옆판·윗판·뒤판)
    bd = box(MW, MD - .04, MH, body, (0, .02, 0), .012)
    for (a, b, c, d_), dep in ((WIN, .44), (DISP, .2), (CRET, .07)):     # 몸체 안쪽을 비움(진열창·배출구·반환구)
        cut = box(b - a - .002, dep + .1, d_ - c - .002, None, ((a + b) / 2, FY - .1 + (dep + .1) / 2, c + .001), 0); cut.hide_render = True; cut.display_type = 'WIRE'
        md = bd.modifiers.new('cut', 'BOOLEAN'); md.object = cut; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    box(.012, MD - .1, MH - .3, M(V['side'], .4, coat=.4), (-MW / 2 - .002, .03, .15), .004)
    box(MW + .01, MD - .02, .08, M('#22242a', .5), (0, .01, 0), .004)           # 아래 받침
    if V.get('round'):
        o = cyl(MD / 2 - .02, MW, body, (0, .02, MH - .05), (0, 90, 0), v=48); o.scale = (1, 1, .35)
    # 진열창 안쪽(뒤판·선반·조명)
    x0, x1, z0, z1 = WIN; wv = x1 - x0
    box(wv, .02, z1 - z0, M(V['inner'], .6), ((x0 + x1) / 2, FY + .42, z0), .002)
    for s in (-1, 1): box(.02, .44, z1 - z0, M(V['inner'], .6), ((x0 + x1) / 2 + s * (wv / 2 - .01), FY + .21, z0), .002)
    box(wv, .44, .02, M(V['inner'], .6), ((x0 + x1) / 2, FY + .21, z1 - .02), .002)
    for zs in SHELF:
        box(wv, .4, .012, M('#d0d4da', .3, .7), ((x0 + x1) / 2, FY + .22, zs - .012), .002)
        box(wv, .012, .04, M('#f8f8f4', .4), ((x0 + x1) / 2, FY + .03, zs - .03), .002)   # 가격표 붙이는 턱(그림은 게임이 그림)
    plane(wv - .04, .02, M('#ffffff', .3, emit=2.5), ((x0 + x1) / 2, FY + .08, z1 - .025), (0, 0, 0))
    bpy.ops.object.light_add(type='AREA', location=((x0 + x1) / 2, FY + .18, z1 - .04)); l = bpy.context.object; l.data.energy = 9; l.data.size = .5; l.data.color = V['light']
    l.rotation_euler = (0, 0, 0)
    # 배출구 안쪽
    a0, a1, b0, b1 = DISP; box(a1 - a0, .16, .02, M('#3a3d44', .5), ((a0 + a1) / 2, FY + .1, b0 - .01), .002)
    box(a1 - a0, .02, b1 - b0, M('#26282e', .6), ((a0 + a1) / 2, FY + .18, b0), .002)
    # 동전 반환구 안쪽
    c0, c1, d0, d1 = CRET; box(c1 - c0, .06, d1 - d0, M('#9aa1aa', .3, .85), ((c0 + c1) / 2, FY + .035, d0), .002)
    # ---- 앞판(구멍 뚫린 판) — 떨어지는 음료를 가림 ----
    pf = box(MW - .004, .03, MH - .1, fr, (0, FY + .005, .08), .006); FRONT.append(pf)
    for (a, b, c, d_) in (WIN, DISP, (CRET[0], CRET[1], CRET[2], CRET[3])):
        cut = box(b - a, .2, d_ - c, None, ((a + b) / 2, FY, c), 0); cut.display_type = 'WIRE'; cut.hide_render = True
        md = pf.modifiers.new('cut', 'BOOLEAN'); md.object = cut; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    pf.modifiers.move(pf.modifiers.find('b'), len(pf.modifiers) - 1) if pf.modifiers.find('b') >= 0 else None
    # 창 테두리 · 배출구 테두리 · 머리판 · 조작판
    for (a, b, c, d_), wdt in ((WIN, .018), (DISP, .014), (CRET, .01)):
        for zz in (c - wdt, d_): FRONT.append(box(b - a + 2 * wdt, .02, wdt, tr, ((a + b) / 2, FY - .012, zz), .003))
        for xx in (a - wdt / 2, b + wdt / 2): FRONT.append(box(wdt, .02, d_ - c + 2 * wdt, tr, (xx, FY - .012, c - wdt), .003))
    FRONT.append(IMG_PLANE(V['head'], MW - .08, .115, (0, FY - .012, MH - .1), (90, 0, 0), .35, .35))
    FRONT.append(box(MW - .06, .015, .13, tr, (0, FY - .004, MH - .165), .004))
    cpb = box(CP[1] - CP[0], .012, WIN[3] - .3, M(V['panel'], .35, coat=.6), ((CP[0] + CP[1]) / 2, FY - .012, .3), .004); FRONT.append(cpb)
    cut = box(CRET[1] - CRET[0], .2, CRET[3] - CRET[2], None, ((CRET[0] + CRET[1]) / 2, FY, CRET[2]), 0); cut.hide_render = True; cut.display_type = 'WIRE'
    md = cpb.modifiers.new('cut', 'BOOLEAN'); md.object = cut; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    FRONT.append(box(LED[1] - LED[0] + .02, .01, LED[3] - LED[2] + .02, tr, ((LED[0] + LED[1]) / 2, FY - .02, LED[2] - .01), .003))
    FRONT.append(box(LED[1] - LED[0], .01, LED[3] - LED[2], M('#0a0d0a', .15, coat=1.), ((LED[0] + LED[1]) / 2, FY - .026, LED[2]), .002))
    sx, sz = SLOT; FRONT.append(box(.1, .015, .07, M('#c3c8cf', .22, .9), (sx, FY - .022, sz - .035), .006))
    FRONT.append(box(.008, .01, .045, M('#050505', .5), (sx, FY - .03, sz - .0225), .001))
    for bx, bz in (B500, B100, BRET): FRONT.append(box(.19, .008, .072, M('#0c0d10', .4), (bx, FY - .02, bz - .036), .006))
    FRONT.append(IMG_PLANE('panel_cup.png', PIC[1] - PIC[0], PIC[3] - PIC[2], ((PIC[0] + PIC[1]) / 2, FY - .02, (PIC[2] + PIC[3]) / 2), (90, 0, 0), .4, .25))
    if V.get('strip'):
        for xx in (WIN[0] - .035, WIN[1] + .035): FRONT.append(box(.008, .01, WIN[3] - WIN[2], M(V['strip'], .2, emit=4.), (xx, FY - .02, WIN[2]), .002))
    # 바닥 그림자 받이
    fl = plane(4, 3, M('#ffffff', .8), (0, .4, 0), (0, 0, 0)); fl.is_shadow_catcher = True
    return FRONT, fl
def machine_lights(k=1.):
    bpy.ops.object.light_add(type='AREA', location=(-1.6, -2.4, 2.6)); a = bpy.context.object; a.data.energy = 150 * k; a.data.size = 2.2; a.data.color = (1, .95, .88)
    a.rotation_euler = (Vector((0, 0, .9)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(2.2, -1.8, 1.2)); b = bpy.context.object; b.data.energy = 60 * k; b.data.size = 2.5; b.data.color = (.85, .9, 1)
    b.rotation_euler = (Vector((0, 0, .9)) - b.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = .8 * k; s.data.angle = rad(10); s.rotation_euler = (rad(30), rad(-25), 0)
def render_machines(out, only):
    meta = {}
    for v in VAR:
        if only and v not in only: continue
        reset(48); FRONT, fl = machine(v); machine_lights(); sc = bpy.context.scene; co = game_cam(sc)
        sc.render.filepath = os.path.join(out, 'vm_%s_body.png' % v); bpy.ops.render.render(write_still=True)
        keep = set(FRONT)
        for o in sc.objects:
            if o.type in ('MESH', 'CURVE') and o not in keep: o.hide_render = True
        sc.render.filepath = os.path.join(out, 'vm_%s_front.png' % v); bpy.ops.render.render(write_still=True)
        if not meta.get('layout'):
            q = lambda x, z, y=FY - .03: gp(sc, co, (x, y, z))
            rect = lambda a, b, c, d_, y=FY - .03: [q(a, d_, y), q(b, d_, y), q(b, c, y), q(a, c, y)]
            meta['layout'] = {
                'window': rect(*WIN, FY), 'disp': rect(*DISP, FY), 'cret': rect(*CRET), 'led': rect(*LED),
                'slots': [[{'foot': gp(sc, co, (x, SLOT_Y, z)), 'top': gp(sc, co, (x, SLOT_Y, z + .27)), 'tag': q(x, z - .01, FY + .02),
                            'tagL': q(x - .1, z - .01, FY + .02), 'tagR': q(x + .1, z - .01, FY + .02)} for x in COLS] for z in reversed(SHELF)],
                'slot': q(*SLOT), 'b500': q(*B500), 'b100': q(*B100), 'bret': q(*BRET),
                'bw': round(.19 * PPM * math.cos(rad(CAM_YAW)), 1), 'bh': round(.072 * PPM, 1),
                'disp_floor': gp(sc, co, ((DISP[0] + DISP[1]) / 2, FY + .08, DISP[2])), 'win_floor_z': gp(sc, co, (0, FY + .1, WIN[2]))[1],
                'ppm': PPM, 'top': gp(sc, co, (0, FY, MH))}
    mp = os.path.join(out, 'vm_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)

# ================= 배경 5종 =================
def window(x0, x1, z0, z1, city, y, frame_c='#f4f3ef', glow=1.):
    w, hh = x1 - x0, z1 - z0
    plane(w, hh, M('#ffffff', .5, img=city, emit=glow), ((x0 + x1) / 2, y - .01, (z0 + z1) / 2), (90, 0, 0))
    fm = M(frame_c, .4)
    for zz in (z0, z1): box(w + .06, .05, .04, fm, ((x0 + x1) / 2, y - .03, zz - .02), .004)
    for xx in (x0, x1, (x0 + x1) / 2): box(.035, .05, hh, fm, (xx, y - .03, z0), .004)
    box(w + .12, .12, .035, fm, ((x0 + x1) / 2, y - .06, z0 - .06), .004)
def pendant(x, y, z=2.25, col='#2b2e35', e=40):
    cyl(.004, .6, M('#2b2e35', .4), (x, y, z), v=8)
    cyl(.16, .14, M(col, .3, .6), (x, y, z - .05), v=48, r2=.04)
    ell(.05, .05, .04, M('#fff2c8', .2, emit=12.), (x, y, z - .05))
    bpy.ops.object.light_add(type='POINT', location=(x, y - .05, z - .15)); l = bpy.context.object; l.data.energy = e; l.data.color = (1, .82, .6); l.data.shadow_soft_size = .08
def plant(x, y, s=1.):
    cyl(.14 * s, .3 * s, M('#e8e2d6', .5), (x, y, 0), v=32, r2=.11 * s)
    for k in range(9):
        a = k * 2.4; ell(.05 * s, .02 * s, .22 * s, M('#3d7a3d' if k % 2 else '#4f9a46', .55), (x + math.cos(a) * .08 * s, y + math.sin(a) * .08 * s, .45 * s), (math.cos(a) * 25, math.sin(a) * 25, 0))
def chair(x, y, col, rz=0):
    def f():
        box(.44, .42, .05, M(col, .5), (0, 0, .44), .02); box(.42, .05, .42, M(col, .5), (0, .2, .48), .02)
        for sx in (-1, 1):
            for sy in (-1, 1): cyl(.015, .44, M('#2b2e35', .4, .5), (sx * .18, sy * .17, 0), v=12)
    e = bpy.data.objects.new('g', None); link(e); objs = set(bpy.data.objects); f()
    for o in set(bpy.data.objects) - objs:
        if o.parent is None and o is not e: o.parent = e
    e.location = (x, y, 0); e.rotation_euler = (0, 0, rad(rz))
def counter(x0, x1, y, top, front, h=.9):
    box(x1 - x0, .6, h - .04, front, ((x0 + x1) / 2, y, 0), .004); box(x1 - x0 + .04, .64, .04, top, ((x0 + x1) / 2, y, h - .04), .004)
def room(wall, floor, wall_y=.9, base=None):
    plane(12, 6, floor, (0, 1.5, 0), (0, 0, 0)); plane(12, 4, wall, (0, wall_y, 2), (90, 0, 0))
    if base: box(12, .02, .12, base, (0, wall_y - .01, 0), .002)
def bg_light(world, wstr, k=1., warm=(1, .9, .78)):
    sc = bpy.context.scene; sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*C(world), 1); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = wstr
    bpy.ops.object.light_add(type='AREA', location=(0, -3, 2.4)); a = bpy.context.object; a.data.energy = 300 * k; a.data.size = 4; a.data.color = warm
    a.rotation_euler = (Vector((0, .6, .8)) - a.location).to_track_quat('-Z', 'Y').to_euler()

BGS = {}
def bg(name):
    def deco(fn): BGS[name] = fn; return fn
    return deco
@bg('pantry')      # 야근 탕비실(시안): 원목 벽 · 펜던트 · 야경 창 · 화분 · 의자
def _():
    room(WOOD('#a87048', '#8a5634', 3., vertical=True), WOOD('#6a4a34', '#553a28', 2.), base=M('#3e2a20', .5))
    box(12, .03, 1.0, WOOD('#7a4a2a', '#5a3a22', 3., vertical=True), (0, .88, 0), .003)
    window(-1.55, -.75, 1.05, 2.0, 'city_night.png', .88, '#3e2a20', 1.5)
    pendant(-.95, .3); pendant(.95, .3)
    plant(-1.12, .55, 1.); chair(1.05, .2, '#3d755d', -20)
    counter(.78, 1.6, .55, WOOD('#d9a66c', '#b07a46', 2.5), WOOD('#8a5634', '#6a4024', 2.5))
    bg_light('#2a2040', .3, .55, (1, .82, .62))
@bg('lounge')      # 일반 휴게실: 소파 · 게시판 · 낮
def _():
    room(M('#e6e9ee', .7), WOOD('#cdb083', '#b8986a', 2.), base=M('#9aa3ad', .4))
    window(-1.6, -.75, 1.0, 2.0, 'city_day.png', .88, '#f4f3ef', 1.2)
    box(.9, .02, .6, M('#c9a57e', .8), (1.15, .87, 1.2), .004)
    for i, (dx, dz, c) in enumerate([(-.25, .2, '#ffe27a'), (0, .32, '#9fd4ff'), (.22, .15, '#f6a3bf'), (.1, .05, '#ffffff'), (-.18, -.05, '#ffffff')]):
        box(.16, .004, .16 if c != '#ffffff' else .22, M(c, .7), (1.15 + dx, .855, 1.5 + dz - .3), .001)
    box(1.1, .5, .42, M('#4f6f9e', .7), (1.25, .55, 0), .05); box(1.1, .14, .4, M('#4f6f9e', .7), (1.25, .76, .42), .05)
    for s in (-1, 1): box(.14, .5, .26, M('#3f5f8e', .7), (1.25 + s * .55, .55, .42), .05)
    plant(-1.15, .5, .9)
    bg_light('#dfe9f5', .22, .42, (1, .97, .92))
@bg('corridor')    # 레트로 복도: 타일 · 형광등 · 문
def _():
    room(M('#cfe0c8', .6), TILE('#d8cfbe', '#8a8478', 3.), base=M('#3d755d', .5))
    box(12, .02, .9, M('#3d755d', .5), (0, .885, 0), .002)
    for x in (-1.25, 1.3):
        box(.8, .04, 2.0, WOOD('#8a5634', '#6a4024', 2., vertical=True), (x, .87, 0), .004); cyl(.02, .02, M('#c9a24a', .3, .9), (x + .3, .84, 1.0), (90, 0, 0))
        IMG_PLANE('glassdoor.png', .5, .3, (x, .845, 1.6), (90, 0, 0), .3, .3)
    for x in (-1.0, 0, 1.0): box(.9, .12, .05, M('#ffffff', .2, emit=3.), (x, .2, 2.4), .004)
    bg_light('#e8efe4', .2, .38, (.95, 1, .96))
@bg('cafeteria')   # 구내식당: 스테인리스 · 식판
def _():
    room(TILE('#f4f3ef', '#cfd6dc', 8.), M('#b8bec6', .35, coat=.4), base=M('#6d7684', .4, .5))
    counter(-1.75, -.7, .5, M('#c3c8cf', .25, .9), M('#9aa3ad', .3, .8))
    for k in range(6): box(.4, .3, .015, M('#d8dde3' if k % 2 else '#c4ccd4', .3, .4), (-1.25, .45, .9 + k * .018), .004)
    box(.8, .02, .5, M('#2b2e35', .4), (1.2, .87, 1.3), .004); IMG_PLANE('menu_board.png', .72, .4, (1.2, .855, 1.55), (90, 0, 0), .4, .3)
    for x in (.95, 1.5): chair(x, .1, '#e8a33d', 10)
    bg_light('#f0f2f4', .22, .45, (1, .98, .94))
@bg('winter')      # 겨울 야근 휴게실: 눈 · 난로 · 목도리
def _():
    room(TILE('#efe6d8', '#ddd0bc', 6.), WOOD('#8a5634', '#6a4024', 2.), base=M('#6a4024', .5))
    box(12, .03, 1.0, WOOD('#a87040', '#8a5634', 3., vertical=True), (0, .88, 0), .003)
    window(-1.6, -.75, 1.05, 2.0, 'city_winter.png', .88, '#f4f3ef', 1.4)
    pendant(-.95, .3); pendant(.95, .3, e=30)
    box(.36, .24, .5, M('#f4f3ef', .4), (1.25, .5, 0), .02)
    for k in range(5): box(.3, .01, .02, M('#ff7a3a', .3, emit=3.), (1.25, .375, .12 + k * .07), .002)
    chair(1.0, .05, '#b8402f', -15); box(.5, .06, .05, M('#d0604f', .7), (.98, -.02, .5), .02)
    plant(-1.15, .5, .9)
    bg_light('#3a4a6a', .3, .6, (1, .85, .7))
def render_bgs(out, only):
    for nm, fn in BGS.items():
        if only and nm not in only: continue
        reset(64); fn(); sc = bpy.context.scene; sc.render.film_transparent = False; game_cam(sc, 1)
        sc.render.filepath = os.path.join(out, 'bg_' + nm + '.png'); bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    if WHAT in ('drinks', 'all'): render_drinks(OUT, ONLY)
    if WHAT in ('coins', 'all'): render_coins(OUT, ONLY)
    if WHAT in ('machines', 'all'): render_machines(OUT, ONLY)
    if WHAT in ('bgs', 'all'): render_bgs(OUT, ONLY)
