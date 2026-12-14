# 초고속 승진(climb) v5.4 — Blender 원본(사전 렌더 → 게임은 그림만 씀)
#   bg     : 세로로 긴 회사 벽 한 장(아래 → 위: 일반 사무실 · 관리직 층 · 부서장 층 · 임원 층 · 사장실), 창 유리는 비워 둠(게임이 하늘 · 도시를 뒤에 그림)
#   plats  : 발판 P01~P07(너비 32 · 37 · 42) · P08 사장실 발판(64, 왕관 깃발) — 받침대는 그림만(판정 없음)
#   obs    : 장애물 O1~O8 스프라이트 · 사장실 문(닫힘 · 열림)
# 축척: 배경 1 m = 120 px(1배) → 1.5배 렌더, 발판 · 장애물은 게임 1칸 = 0.04 m = 6 px
# 실행: blender -b --python climb_blender.py -- <출력 폴더> <bg|plats|obs|preview|all> [이름 ...]
import os, math, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def TEXREP(img, rx, ry, rough=.6, coat=0.):
    """평면 UV를 rx × ry번 되풀이하는 그림 재질(벽지)"""
    k = ('rep', img, rx, ry, rough, coat)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('rep'); b.inputs['Roughness'].default_value = rough
    if coat: b.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rx, ry, 1)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img))
    nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    _mc[k] = m; return m
def MARBLE(c1='#e2ded7', c2='#b3aea5', scale=3.2, rough=.25):
    k = ('marble', c1, c2, scale)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('marble'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = .5
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 12; nz.inputs['Distortion'].default_value = 2.2
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .40; e[0].color = (*C(c2), 1); e[1].position = .6; e[1].color = (*C(c1), 1)
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color']); _mc[k] = m; return m
def GOLD(): return M('#d8b25a', .22, .95)
def BRASS(): return M('#c9a24a', .3, .9)
def IMG_PLANE(img, w, h, loc, rot=(90, 0, 0), rough=.5, emit=0.):
    return plane(w, h, M('#ffffff', rough, img=img, emit=emit), loc, rot)
def ortho(sc, scale, res, loc, rot):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale; cam.sensor_fit = 'AUTO'
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; co.location = loc; co.rotation_euler = [rad(a) for a in rot]; cam.clip_end = 80
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; bpy.context.view_layer.update(); return co
def P(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x * sc.render.resolution_x, 2), round((1 - v.y) * sc.render.resolution_y, 2)]
def area(loc, e, size=2., col=(1, .96, .9), tgt=(0, 0, 0)):
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = e; a.data.size = size; a.data.color = col
    a.rotation_euler = (Vector(tgt) - a.location).to_track_quat('-Z', 'Y').to_euler(); return a

# ================= 배경(세로 긴 벽 한 장) =================
PPM = 120.; BW = 852 / PPM          # 7.1 m
BANDS = [0, 600, 900, 1200, 1500, 2100]   # 구역 경계(px, 아래에서부터): 사무실 600 · 관리직 300 · 부서장 300 · 임원 300 · 사장실 600
ZB = [b / PPM for b in BANDS]; BH = ZB[-1]
def win(x, w, z0, z1, frame, sill=True, mull=True):
    plane(w, z1 - z0, HOLD(), (x, .02, (z0 + z1) / 2), (90, 0, 0))
    for zz in (z0, z1): box(w + .1, .1, .07, frame, (x, -.03, zz - .035), .006)
    for xx in (x - w / 2, x + w / 2): box(.07, .1, z1 - z0, frame, (xx, -.03, z0), .006)
    if mull: box(.045, .08, z1 - z0, frame, (x, -.02, z0), .004); box(w, .08, .04, frame, (x, -.02, z0 + (z1 - z0) * .62), .004)
    if sill: box(w + .24, .18, .05, frame, (x, -.08, z0 - .09), .006)
def frame_pic(x, z, w, h, img, fr, mat_c='#f4efe4'):
    box(w + .1, .04, h + .1, fr, (x, -.02, z - .05), .008); plane(w, h, M(mat_c, .7), (x, -.042, z + h / 2), (90, 0, 0)); IMG_PLANE(img, w - .08, h - .08, (x, -.045, z + h / 2), (90, 0, 0), .5)
def sconce(x, z, col='#fff2c8', e=6., metal='#2b2e35'):
    box(.1, .05, .18, M(metal, .35, .7), (x, -.02, z), .01); ell(.075, .045, .085, M(col, .2, emit=e), (x, -.07, z + .14))
def plant(x, z, s=1.):
    cyl(.15 * s, .36 * s, M('#e8e2d6', .5), (x, -.25, z), v=32, r2=.12 * s)
    for k in range(12):
        a = k * 2.4; ell(.05 * s, .02 * s, .3 * s, M('#3d7a3d' if k % 2 else '#4f9a46', .55), (x + math.cos(a) * .08 * s, -.25 + math.sin(a) * .05 * s, z + .62 * s), (math.cos(a) * 26, math.sin(a) * 30, 0))
def cabinet(x, z, w=.55, h=1.3, col='#8a94a6', label='drawer_label.png'):
    box(w, .45, h, M(col, .35, .5), (x, -.25, z), .01); n = 3
    for i in range(n):
        zz = z + .06 + i * (h - .1) / n; box(w - .06, .02, (h - .1) / n - .05, M(col, .3, .55), (x, -.48, zz), .006); box(.16, .03, .03, M('#d8dde3', .2, .9), (x, -.5, zz + (h - .1) / n - .16), .004)
        IMG_PLANE(label, .18, .06, (x - .15, -.491, zz + (h - .1) / n - .1), (90, 0, 0), .5)
def bookshelf(x, z, w=.9, h=2.0):
    wd = WOOD('#5a3a22', '#3e2616', 4.); rnd = __import__('random').Random(int(x * 100))
    box(w, .03, h, M('#2a1a10', .7), (x, -.02, z), .004); box(w, .35, .06, wd, (x, -.2, z + h - .06), .006)
    for s in (-1, 1): box(.05, .35, h, wd, (x + s * (w / 2 - .025), -.2, z), .006)
    for r in range(4):
        zz = z + .08 + r * (h - .1) / 4; box(w - .06, .33, .03, wd, (x, -.2, zz), .004); xx = x - w / 2 + .06
        while xx < x + w / 2 - .1:
            bw = rnd.uniform(.035, .07); bh = rnd.uniform(.26, .4); box(bw, .22, bh, M(rnd.choice(['#2f4a8a', '#b8402f', '#2f7a4a', '#c46a1e', '#f4efe4', '#3a3d44']), .6), (xx + bw / 2, -.17, zz + .03), .003); xx += bw + .006
def clock(x, z, r=.22, face='#fbfaf6', rim='#2b2e35'):
    cyl(r, .04, M(rim, .3, .6), (x, -.02, z), (90, 0, 0), v=48); cyl(r * .88, .01, M(face, .5), (x, -.045, z), (90, 0, 0), v=48)
    box(.012, .01, r * .55, M('#1d1f24', .4), (x, -.055, z), 0, (0, 30, 0)); box(.01, .01, r * .75, M('#1d1f24', .4), (x, -.056, z), 0, (0, -110, 0))
def chandelier(x, z):
    g = GOLD(); box(.02, .02, .5, g, (x, -.4, z), 0); torus(.42, .02, g, (x, -.4, z - .02), (0, 0, 0), (1, .35, 1))
    for k in range(8):
        a = k * math.pi / 4; px, py = x + math.cos(a) * .42, -.4 + math.sin(a) * .15
        cyl(.016, .1, M('#fbf6e6', .3), (px, py, z - .02), v=12); ell(.03, .03, .05, M('#fff1c9', .2, emit=14.), (px, py, z + .12))
    for k in range(10): ell(.02, .02, .05, M('#ffffff', .05, coat=1.), (x + math.cos(k * .63) * .3, -.4 + math.sin(k * .63) * .1, z - .14 - (k % 3) * .05))
def curtain(x, z0, z1, col='#7a1e22', side=1):
    m = M(col, .7, bump=.3, bscale=8.)
    for k in range(5): cyl(.07, z1 - z0, m, (x + side * k * .09, -.09, z0), v=16)
    box(.6, .06, .08, GOLD(), (x + side * .18, -.12, z0 + (z1 - z0) * .45), .01)
def slab(z, top_col, face_col, trim):
    """구역 사이 층 슬래브(위층 바닥 · 아래층 천장 몰딩)"""
    box(BW + .4, .5, .26, M(face_col, .5), (0, -.3, z - .13), .01); box(BW + .4, .55, .05, M(trim, .3, .85), (0, -.33, z + .1), .006)
    box(BW + .4, .52, .04, M(top_col, .4), (0, -.31, z + .14), .004); box(BW + .4, .45, .06, M(trim, .3, .85), (0, -.28, z - .19), .006)
def wall(z0, z1, mat): plane(BW + .4, z1 - z0, mat, (0, .04, (z0 + z1) / 2), (90, 0, 0))
def zone_office():
    z0, z1 = ZB[0], ZB[1]; wall(z0, z1, TEXREP('wall_office.png', 3.4, (z1 - z0) / 2.1, .75))
    wd = WOOD('#8a5634', '#6a4024', 3., vertical=True); box(BW + .4, .05, 1.0, wd, (0, .0, z0), .002); box(BW + .4, .08, .05, M('#4a2e1e', .4), (0, -.01, z0 + 1.0), .003)
    box(BW + .4, .06, .14, M('#4a2e1e', .5), (0, -.02, z0), .002)
    fr = M('#f4efe4', .4)
    for x in (-2.05, 2.05): win(x, 1.4, 1.55, 3.15, fr)
    frame_pic(0, 1.9, 1.05, .8, 'graph.png', M('#2b2e35', .4)); clock(0, 3.75)
    for x in (-1.0, 1.0): sconce(x, 3.25)
    cabinet(-3.15, 0, .6, 1.3); plant(3.15, 0, 1.05); IMG_PLANE('plaque_brand.png', 1.1, .22, (0, -.03, 4.35), (90, 0, 0), .4)
    frame_pic(-3.15, 2.0, .45, .6, 'cert_a.png', M('#c9a24a', .3, .8)); frame_pic(3.15, 2.0, .45, .6, 'badge.png', M('#2b2e35', .4))
def zone_manager():
    z0, z1 = ZB[1], ZB[2]; wall(z0, z1, TEXREP('wall_manager.png', 3.4, (z1 - z0) / 2.1, .55))
    for zz in (z0 + .55, z1 - .45): box(BW + .4, .04, .035, BRASS(), (0, -.01, zz), .004)
    fr = BRASS()
    for x in (-2.2, 2.2): win(x, 1.25, z0 + .75, z1 - .6, M('#1d2840', .4), mull=False)
    frame_pic(-.55, z0 + .8, .5, .66, 'cert_a.png', fr); frame_pic(.55, z0 + .8, .5, .66, 'cert_b.png', fr); IMG_PLANE('plaque_mgr.png', .9, .22, (0, -.03, z1 - .35), (90, 0, 0), .4)
    for x in (-3.2, 3.2): sconce(x, z0 + 1.45, '#ffe6b0', 6., '#c9a24a')
def zone_head():
    z0, z1 = ZB[2], ZB[3]; wall(z0, z1, TEXREP('wall_head.png', 3.4, (z1 - z0) / 2.1, .6))
    wd = WOOD('#4a2e1e', '#33200f', 3., vertical=True); box(BW + .4, .05, .9, wd, (0, .0, z0), .002); box(BW + .4, .08, .05, BRASS(), (0, -.01, z0 + .9), .003)
    for x in (-2.2, 2.2): win(x, 1.2, z0 + 1.05, z1 - .45, M('#3a2414', .4))
    bookshelf(-3.05, z0, .85, 1.95); bookshelf(3.05, z0, .85, 1.95)
    frame_pic(0, z0 + 1.05, .8, .6, 'abstract.png', M('#c9a24a', .3, .8)); IMG_PLANE('plaque_head.png', .8, .2, (0, -.03, z1 - .3), (90, 0, 0), .4)
def zone_exec():
    z0, z1 = ZB[3], ZB[4]; wall(z0, z1, MARBLE())
    for zz in (z0 + .08, z0 + .3, z1 - .3): box(BW + .4, .04, .03, M('#c3c8cf', .2, .95), (0, -.01, zz), .003)
    for x in (-2.25, 2.25): win(x, 1.3, z0 + .5, z1 - .5, M('#3a3d44', .25, .8), mull=False)
    frame_pic(0, z0 + .55, .95, .7, 'abstract.png', M('#1d1f24', .3)); IMG_PLANE('plaque_exec.png', .8, .2, (0, -.03, z1 - .38), (90, 0, 0), .4)
    for x in (-1.0, 1.0): sconce(x, z0 + 1.6, '#f4f8ff', 7., '#c3c8cf')
def zone_ceo():
    z0, z1 = ZB[4], ZB[5]; wall(z0, z1, TEXREP('wall_ceo.png', 3.4, (z1 - z0) / 2.1, .5))
    wd = WOOD('#3a2414', '#24160c', 3., vertical=True); box(BW + .4, .05, 1.1, wd, (0, .0, z0), .002); box(BW + .4, .09, .06, GOLD(), (0, -.01, z0 + 1.1), .003)
    for zz in (z1 - .5,): box(BW + .4, .12, .1, GOLD(), (0, -.04, zz), .006)
    for x in (-2.35, 2.35):
        win(x, 1.25, z0 + 1.35, z0 + 3.55, GOLD()); curtain(x - .78, z0 + 1.15, z0 + 3.85, side=1); curtain(x + .78, z0 + 1.15, z0 + 3.85, side=-1)
    chandelier(0, z1 - 1.0); IMG_PLANE('plaque_ceo.png', 1.0, .31, (0, -.03, z1 - .35), (90, 0, 0), .4, .25)
    frame_pic(-.0, z0 + 1.45, .7, .9, 'cert_c.png', GOLD(), '#1d1a1a')
    for x in (-1.2, 1.2): sconce(x, z0 + 2.8, '#fff1c9', 9., '#d8b25a')
    plant(3.25, z0, 1.1); plant(-3.25, z0, 1.1)
def build_bg():
    zone_office(); zone_manager(); zone_head(); zone_exec(); zone_ceo()
    slab(ZB[1], '#2b3a5c', '#5a4030', '#c9a24a'); slab(ZB[2], '#33200f', '#24314d', '#c9a24a'); slab(ZB[3], '#c3c8cf', '#2b2017', '#c3c8cf'); slab(ZB[4], '#1d1a1a', '#b8b4ad', '#d8b25a')
    sc = bpy.context.scene; bg = sc.world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*C('#e9dcc8'), 1); bg.inputs['Strength'].default_value = .35
    area((-2.5, -6, BH * .5), 900., 8., (1, .93, .84), (0, 0, BH * .5)); area((3, -5, BH * .25), 300., 6., (.9, .94, 1), (0, 0, BH * .3)); area((3, -5, BH * .8), 300., 6., (.95, .92, 1), (0, 0, BH * .8))
def render_bg(out, scale=1.5, name='bg_tower.png', spp=64):
    reset(spp); build_bg(); sc = bpy.context.scene
    co = ortho(sc, BH, (round(852 * scale), round(BANDS[-1] * scale)), (0, -20, BH / 2), (90, 0, 0))
    sc.render.filepath = os.path.join(out, name); bpy.ops.render.render(write_still=True)

# ================= 발판 · 장애물 · 문(게임 1칸 = 0.04 m) =================
U = .04; SPX = 6                     # 1칸 = 6 px 렌더
EL = 26.
def sprite_cam(sc, wu, hu, top_px, el=EL):
    """폭 wu칸 · 높이 hu칸 그림, 세계 (0,0,0)이 (가운데, top_px)에 오게"""
    res = (round(wu * SPX), round(hu * SPX)); e = rad(el); d = 4.
    co = ortho(sc, max(wu, hu * res[0] / res[1]) * U if res[0] >= res[1] else hu * U, res, (0, -d * math.cos(e), d * math.sin(e)), (90 - el, 0, 0))
    co.data.sensor_fit = 'HORIZONTAL' if res[0] >= res[1] else 'VERTICAL'; co.data.ortho_scale = wu * U if res[0] >= res[1] else hu * U
    def at(s): co.data.shift_y = s; bpy.context.view_layer.update(); return P(sc, co, (0, 0, 0))[1] - top_px
    s0, s1 = 0., .05; f0, f1 = at(s0), at(s1)
    for _ in range(8):
        if abs(f1 - f0) < 1e-9: break
        s0, s1, f0 = s1, s1 - f1 * (s1 - s0) / (f1 - f0), f1; f1 = at(s1)
        if abs(f1) < .05: break
    return co
def light_small(k=1.):
    area((-.6, -1.2, 1.2), 60. * k, 1.2); area((.8, -1., .5), 25. * k, 1.2, (.9, .94, 1)); area((0, .8, .9), 15. * k, 1.)
    sc = bpy.context.scene; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .45; sc.view_settings.look = 'None'
    # 금속 윗면이 비출 '방 천장'(카메라에는 안 보임)
    for loc, rot, col, e in (((0, 2.5, 1.6), (60, 0, 0), '#efe6d8', .45), ((0, -1.5, 3.), (0, 0, 0), '#f4efe8', .3)):
        o = plane(8, 4, M(col, .9, emit=e), loc, rot); o.visible_camera = False; o.visible_shadow = False
D = 3.4 * U    # 발판 깊이
TH = 4 * U
def bracket(x, mat, th=None):
    th = th or TH; box(.03, .02, .16, mat, (x, D / 2 - .01, -th - .14), .004); tube([(x, D / 2 - .02, -th - .12), (x, -D / 2 + .025, -th + .004)], .008, mat)
    box(.05, .04, .012, mat, (x, -D / 2 + .03, -th - .006), .003)
def plat_model(t, wu):
    w = wu * U; th = 4 * U       # 윗판 두께 4칸
    if t == 'P01':   # 원목 · 금속 받침
        wd = WOOD('#c98a4a', '#9a6233', 5., .45, .3); box(w, D, th, wd, (0, 0, -th), .01); box(w - .02, D - .02, .006, M('#7a4a2a', .6), (0, 0, -th - .006), .002)
        for s in (-1, 1): bracket(s * (w / 2 - .14), M('#3a3d44', .35, .7))
    elif t == 'P02':  # 스테인리스 · 황동 테
        box(w, D, th, M('#c9ccd2', .22, .95), (0, 0, -th), .008); box(w + .006, .012, .016, BRASS(), (0, -D / 2, -.014), .003); box(w + .006, .012, .012, BRASS(), (0, -D / 2, -th), .003)
        for s in (-1, 1): bracket(s * (w / 2 - .14), BRASS())
    elif t == 'P03':  # 금속 슬라이드(레일 · 화살표)
        box(w, D, th, M('#7d8794', .28, .9), (0, 0, -th), .008)
        for k in range(-3, 4): box(.045, .004, .022, M('#f2bb66', .3, emit=1.5), (k * w / 8, -D / 2 - .001, -th * .62), .002, (0, 45 if k % 2 else -45, 0))
        for s in (-1, 1): cyl(.024, .02, M('#2b2e35', .4, .6), (s * (w / 2 - .04), -D / 2, -th * .5), (90, 0, 0), v=20)
        box(w * .7, .02, .012, M('#3a3d44', .4, .7), (0, 0, -th - .02), .002)
    elif t == 'P04':  # 서류 카트(바퀴)
        box(w, D, th * .8, M('#5f7a9c', .4, .4), (0, 0, -th * .8), .01); box(w + .01, .014, .014, M('#2b2e35', .35, .7), (0, -D / 2, -.012), .003)
        box(w * .3, D * .7, .05, M('#fbfaf6', .8), (-w * .22, 0, 0), .003); box(w * .26, D * .7, .035, M('#f2e6c8', .8), (-w * .22 + .01, 0, .05), .003)
        IMG_PLANE('box_label.png', w * .18, .05, (w * .22, -D / 2 - .002, -th * .4), (90, 0, 0), .5)
        for s in (-1, 1): box(.012, .012, .1, M('#3a3d44', .3, .8), (s * (w / 2 - .06), 0, -th * .8 - .1), .003); cyl(.028, .025, M('#1d1f24', .5), (s * (w / 2 - .06), 0, -th * .8 - .13), (90, 0, 0), v=20)
    elif t == 'P05':  # 오래된 선반(금 · 휜 판 · 녹슨 받침)
        wd = WOOD('#9a7a58', '#6e5238', 6., .8, 0.); o = box(w, D, th * .85, wd, (0, 0, -th * .85), .006, (0, 1.2, 0))
        for k in (-.3, .1, .34): box(.006, .004, th * .7, M('#3a2a1c', .9), (k * w, -D / 2 - .001, -th * .8), 0, (0, 18, 0))
        bracket(-w / 2 + .14, M('#7a4a2a', .8, .4)); box(.025, .03, .1, M('#7a4a2a', .8, .4), (w / 2 - .16, D / 2 - .02, -.13), .004, (0, 14, 0))
    elif t == 'P06':  # 커피 얼룩 발판(밝은 판 + 갈색 얼룩)
        box(w, D, th, M('#cfd6dc', .3, .6, coat=.4), (0, 0, -th), .008); box(w + .006, .012, .014, M('#8a94a6', .3, .8), (0, -D / 2, -.012), .003)
        st = M('#5a3418', .06, coat=1.); ell(w * .26, D * .42, .003, st, (w * .08, 0, .0005)); ell(w * .09, D * .22, .003, st, (-w * .22, -D * .1, .0005))
        for k, (dx, ln) in enumerate(((.02, .07), (.1, .1), (.17, .05), (-.05, .04))): box(.022, .003, ln, st, (w * dx * 1.6, -D / 2 - .002, -ln), .002)
        cyl(.03, .07, M('#f4efe4', .4), (w * .32, .02, 0), v=24, r2=.036); torus(.02, .005, M('#f4efe4', .4), (w * .32 + .04, .02, .035), (90, 0, 0))
        for s in (-1, 1): bracket(s * (w / 2 - .14), M('#3a3d44', .35, .7))
    elif t == 'P07':  # 청록 체크포인트
        box(w, D, th, M('#1f8a8a', .3, coat=.6), (0, 0, -th), .01); box(w + .006, .012, .014, M('#e8fbff', .3, emit=1.2), (0, -D / 2, -.012), .003)
        box(.012, .012, .2, M('#c3c8cf', .3, .9), (-w / 2 + .1, 0, 0), .003); IMG_PLANE('plaque_cp.png', .3, .075, (-w / 2 + .1, -.012, .2), (90, 0, 0), .4, .3)
        for s in (-1, 1): bracket(s * (w / 2 - .14), M('#3a3d44', .35, .7))
    elif t == 'P08':  # 사장실 발판(검은 대리석 · 금 테 · 왕관 깃발)
        box(w, D, th * 1.1, MARBLE('#2b2e35', '#0f1012', 2.2, .15), (0, 0, -th * 1.1), .01); box(w + .012, .014, .018, GOLD(), (0, -D / 2, -.016), .003); box(w + .012, .014, .014, GOLD(), (0, -D / 2, -th * 1.1), .003)
        for s in (-1, 1): box(.03, .03, .16, GOLD(), (s * (w / 2 - .2), D / 2 - .02, -th * 1.1 - .16), .004)
        px = w / 2 - .1; cyl(.008, .78, GOLD(), (px, 0, 0), v=12); ell(.016, .016, .016, GOLD(), (px, 0, .79))
        fl = M('#b8402f', .6); plane(.3, .2, fl, (px - .155, -.002, .66), (90, 0, 0))
        cr = GOLD(); box(.12, .006, .03, cr, (px - .155, -.008, .6), .002)
        for k in (-1, 0, 1): ell(.012, .004, .03 if k else .04, cr, (px - .155 + k * .045, -.008, .64 + (.01 if not k else 0)))
    return 0.
def render_plats(out, only):
    meta = {}
    jobs = [(t, wu) for t in ('P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07') for wu in (32, 37, 42)] + [('P08', 64)]
    for t, wu in jobs:
        key = '%s_%d' % (t, wu)
        if only and t not in only and key not in only: continue
        reset(40); plat_model(t, wu); light_small(); sc = bpy.context.scene
        hu = 22 if t == 'P07' else 16; top = (hu - 13) * SPX if t == 'P07' else 4 * SPX
        if t == 'P08': hu = 30; top = 22 * SPX
        co = sprite_cam(sc, wu + 4, hu, top)
        meta[key] = {'top': P(sc, co, (0, 0, 0)), 'left': P(sc, co, (-wu * U / 2, 0, 0)), 'right': P(sc, co, (wu * U / 2, 0, 0)), 'res': [sc.render.resolution_x, sc.render.resolution_y]}
        sc.render.filepath = os.path.join(out, 'plat_' + key + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'plat_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)
# ---- 장애물 ----
def ob_paper():
    plane(7 * U, 4.6 * U, M('#fbfaf6', .8, img='pile_label.png'), (0, 0, 0), (90, 0, 0))
def ob_envelope():
    box(9 * U, .004, 5 * U, M('#c99a5e', .8), (0, .004, -2.5 * U), .001); IMG_PLANE('envelope.png', 9 * U, 5 * U, (0, -.0005, 0), (90, 0, 0), .7)
def ob_box():
    box(9 * U, 5 * U, 7 * U, M('#c99a5e', .8), (0, 0, 0), .006); IMG_PLANE('box_label.png', 7 * U, 4.2 * U, (0, -2.5 * U - .001, 3.4 * U), (90, 0, 0), .6)
    box(9.1 * U, .05 * U * 20, .4 * U, M('#c9b48a', .5, coat=.3), (0, 0, 6.9 * U), .002)
def ob_binder():
    box(6 * U, 1.6 * U, 8 * U, M('#2f7a4a', .4), (0, .8 * U, -4 * U), .006); IMG_PLANE('binder.png', 6 * U, 8 * U, (0, -.001, 0), (90, 0, 0), .4)
def ob_badge():
    box(5.3 * U, .008, 7.3 * U, M('#dfe5ee', .2, coat=.8), (0, .005, -3.65 * U), .003); IMG_PLANE('badge.png', 5 * U, 7 * U, (0, -.0002, 0), (90, 0, 0), .4)
    box(1.6 * U, .02, .8 * U, M('#c3c8cf', .3, .9), (0, 0, 3.4 * U), .003)
def ob_drawer():
    L = 28 * U; box(L, 5 * U, 6 * U, M('#8a94a6', .35, .5), (0, 0, 0), .008); box(.06, 5.4 * U, 6.6 * U, M('#7a8496', .3, .55), (L / 2, 0, -.3 * U), .008)
    box(.025, .02, 3 * U, M('#d8dde3', .2, .9), (L / 2 + .04, -.01, 1.8 * U), .004, (0, 0, 0)); IMG_PLANE('drawer_label.png', 5 * U, 1.6 * U, (L / 2 - .035, -2.71 * U, 4.2 * U), (90, 0, 90), .5)
    for k in range(3): box(L * .8, 4 * U, .25 * U, M('#fbfaf6', .8), (-L * .05, 0, 6 * U + k * .3 * U), .002)
def ob_pile():
    import random; rnd = random.Random(3)
    for k in range(7):
        box(7.6 * U, 5 * U, 1.1 * U, M(rnd.choice(['#fbfaf6', '#f4efe4', '#eaf0f6']), .8), (rnd.uniform(-.3, .3) * U, 0, k * 1.15 * U), .002, (0, 0, rnd.uniform(-6, 6)))
    IMG_PLANE('pile_label.png', 5.6 * U, 3.7 * U, (0, -3.3 * U, 4.2 * U), (90, 0, 0), .6); box(.6 * U, 5.4 * U, 9 * U, M('#c46a1e', .5), (2.6 * U, 0, 0), .002)
def ob_stain():
    ell(5 * U, 2.2 * U, .002, M('#4a2a12', .3, coat=.3), (0, 0, 0)); ell(1.2 * U, .8 * U, .002, M('#4a2a12', .3, coat=.3), (4.6 * U, -.4 * U, 0)); ell(.6 * U, .5 * U, .002, M('#4a2a12', .3, coat=.3), (-5.2 * U, .5 * U, 0))
OBS = {'O1': (ob_paper, 10, 8, .5, 0), 'O2': (ob_envelope, 12, 8, .5, 0), 'O3': (ob_stain, 14, 6, .5, 60), 'O4': (ob_box, 12, 11, 1., 0), 'O5': (ob_binder, 9, 11, .5, 0),
       'O6': (ob_badge, 8, 10, .5, 0), 'O7': (ob_drawer, 32, 11, .9, 0), 'O8': (ob_pile, 12, 13, 1., 0)}
def render_obs(out, only):
    meta = {}
    for k, (fn, wu, hu, ay, el) in OBS.items():
        if only and k not in only: continue
        reset(40); fn(); light_small(); sc = bpy.context.scene
        co = sprite_cam(sc, wu, hu, hu * SPX * ay, el if el else EL)
        meta[k] = {'anchor': P(sc, co, (0, 0, 0)), 'res': [sc.render.resolution_x, sc.render.resolution_y]}
        sc.render.filepath = os.path.join(out, 'obs_' + k + '.png'); bpy.ops.render.render(write_still=True)
    for st in ('closed', 'open'):
        if only and 'door' not in only and 'door_' + st not in only: continue
        reset(48); door(st == 'open'); light_small(1.2); sc = bpy.context.scene
        co = sprite_cam(sc, 30, 40, 38 * SPX); meta['door_' + st] = {'anchor': P(sc, co, (0, 0, 0)), 'res': [sc.render.resolution_x, sc.render.resolution_y]}
        sc.render.filepath = os.path.join(out, 'door_' + st + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'obs_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)
def door(open_):
    """사장실 문: 금 테 · 짙은 원목 두 짝 · 위 명패. 바닥 가운데 = (0,0,0), 문 폭 22칸 · 높이 30칸"""
    w, hh, d = 22 * U, 30 * U, .06; g = GOLD()
    box(w + .08, d + .02, .06, g, (0, .03, hh), .006)
    for s in (-1, 1): box(.05, d + .02, hh, g, (s * (w / 2 + .015), .03, 0), .006)
    plane(w, hh, M('#2a1a10', .9) if not open_ else M('#d9b98a', .6, emit=.35), (0, .3, hh / 2), (90, 0, 0))
    if open_:
        box(w * .6, .2, .3, WOOD('#5a3418', '#3a2010', 4.), (0, .18, 0), .006); box(w * .2, .1, .5, M('#1d1f24', .4), (0, .26, 0), .01)
        plane(w * .5, hh * .35, M('#2b3566', .3, emit=.8), (0, .29, hh * .7), (90, 0, 0)); area((0, -.4, hh * .8), 30., .5, (1, .9, .7), (0, .2, .3))
    leaf = WOOD('#5a3418', '#3a2010', 4., vertical=True)
    if not open_:
        for s in (-1, 1):
            box(w / 2 - .006, .04, hh - .01, leaf, (s * w / 4, .04, 0), .006)
            for zz in (.18, .62): box(w / 2 - .09, .01, hh * .3, M('#4a2a14', .5), (s * w / 4, .018, zz), .006)
            cyl(.012, .1, g, (s * .04, .0, hh * .48), (0, 0, 0), v=12)
    else:
        for s in (-1, 1): box(.04, w / 2 - .01, hh - .01, leaf, (s * (w / 2 - .01), -w / 4 + .03, 0), .006, (0, 0, 0))
        box(w * .9, .02, .02, M('#c8302a', .7), (0, -.25, 0), .002); plane(w * .7, .5, M('#9a1e22', .8), (0, -.2, .001))
    IMG_PLANE('plaque_ceo.png', w * .7, w * .22, (0, -.005, hh + .14), (90, 0, 0), .4, .3)
    box(w + .2, .09, .05, g, (0, .01, hh + .06), .006)

if __name__ == '__main__':
    if WHAT == 'preview': render_bg(OUT, .5, 'pv_bg.png', 12)
    if WHAT in ('bg', 'all'): render_bg(OUT)
    if WHAT in ('plats', 'all'): render_plats(OUT, ONLY)
    if WHAT in ('obs', 'all'): render_obs(OUT, ONLY)
