# 지력상사 인물 찾기(spot) v5.6 — Blender 원본: 배경 8종(엘리베이터 로비 · 일반 사무실 · 구내식당 · 탕비실 · 지하 주차장 · 건물 앞 광장 · 워크숍 행사장 · 크리스마스 행사)
#   카메라: 정투영, 38° 내려다봄, 가로 14 m = 1704 px(게임 852 px의 2배, 도트 426칸의 4배)
#   사람이 걷는 바닥(게임 x -6.8~3.5 m, 깊이 -6 ~ 뒷가구 앞) 위에는 가구를 두지 않음 — 게임이 사람을 배경 위에 그리기 때문
#   오른쪽 x > 3.7 m는 인상착의 카드 뒤(장식용)
# 실행: blender -b --python spot_blender.py -- <출력 폴더> <방 이름 ...> [--spp N]
import os, math, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector, Matrix
ELEV = 38.
RW, RD, RH = 12., 4.0, 5.2              # 바닥 반폭 · 뒷벽 깊이 · 벽 높이(m)
VW, RES = 14., (1704, 1096)
TGT = (0., .81, 0.)
SPP = int(ARGS[ARGS.index('--spp') + 1]) if '--spp' in ARGS else 28
NAMES = [a for a in ARGS[1:] if not a.startswith('--') and not a.isdigit()]
WALK_X = (-6.8, 3.5); WALK_FRONT = -6.0

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def posvec(nt, axes, scale=1.):
    """월드 좌표(Geometry Position)에서 두 축을 골라 2D 텍스처 좌표로"""
    g = nt.nodes.new('ShaderNodeNewGeometry'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cb = nt.nodes.new('ShaderNodeCombineXYZ')
    nt.links.new(g.outputs['Position'], sp.inputs[0])
    for i, a in enumerate(axes): nt.links.new(sp.outputs['xyz'.index(a)], cb.inputs[i])
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale, scale, 1); nt.links.new(cb.outputs[0], mp.inputs['Vector']); return mp.outputs['Vector']
def PTILE(c1, mortar, w=.3, h=.3, axes='xz', rough=.3, coat=.3, c2=None):
    m, nt, b = node_mat('ptile'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = .5 if h < w else 0.; br.inputs['Scale'].default_value = 1.
    br.inputs['Brick Width'].default_value = w; br.inputs['Row Height'].default_value = h; br.inputs['Mortar Size'].default_value = .006
    br.inputs['Color1'].default_value = (*C(c1), 1); br.inputs['Color2'].default_value = (*C(c2 or c1), 1); br.inputs['Mortar'].default_value = (*C(mortar), 1); br.inputs['Bias'].default_value = 0
    nt.links.new(posvec(nt, axes), br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color']); return m
def PIMG(img, tile, axes='xy', rough=.5, coat=0.):
    m, nt, b = node_mat('pimg'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); t.interpolation = 'Cubic'
    nt.links.new(posvec(nt, axes, 1 / tile), t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color']); return m
def PLANKS(c1, c2, seam='#2a1a10', rough=.32, coat=.35, pw=.16, pl=1.2):
    m, nt, b = node_mat('planks'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    v = posvec(nt, 'xy'); br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = .37; br.offset_frequency = 1
    br.inputs['Scale'].default_value = 1.; br.inputs['Brick Width'].default_value = pl; br.inputs['Row Height'].default_value = pw; br.inputs['Mortar Size'].default_value = .005
    br.inputs['Color1'].default_value = (*C(c1), 1); br.inputs['Color2'].default_value = (*C(c2), 1); br.inputs['Mortar'].default_value = (*C(seam), 1); br.inputs['Bias'].default_value = 0
    nt.links.new(v, br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color']); return m
def IMG(img, rough=.5, emit=0.):
    m, nt, b = node_mat('img'); b.inputs['Roughness'].default_value = rough
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m
def SKY(img, strength):
    m = bpy.data.materials.new('sky'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img))
    e.inputs['Strength'].default_value = strength; nt.links.new(t.outputs['Color'], e.inputs['Color']); nt.links.new(e.outputs[0], o.inputs['Surface']); return m
def area(loc, e, size=2., col=(1, .96, .9), tgt=(0, 0, 0)):
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = e; a.data.size = size; a.data.color = col; a.visible_camera = False; a.visible_glossy = False
    a.rotation_euler = (Vector(tgt) - a.location).to_track_quat('-Z', 'Y').to_euler(); return a
def point(loc, e, col=(1, .85, .6), r=.1):
    bpy.ops.object.light_add(type='POINT', location=loc); l = bpy.context.object; l.data.energy = e; l.data.color = col; l.data.shadow_soft_size = r; l.visible_camera = False; l.visible_glossy = False; return l
def place(fn, dx=0., dy=0., dz=0., rotz=0.):
    before = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    R = Matrix.Rotation(rad(rotz), 4, 'Z'); T = Matrix.Translation((dx, dy, dz))
    for o in new:
        if o.parent is None: o.matrix_world = T @ R @ o.matrix_world
    return new

# ---------------- 방 틀 ----------------
def shell(floor, wall, holes=(), wains=None, wains_h=1.0, base='#3a2a20'):
    plane(2 * RW, RD + 12, floor, (0, RD - (RD + 12) / 2, 0))
    xs = sorted(holes); x0 = -RW
    def wp(xa, xb, za, zb):
        if xb - xa > .001 and zb - za > .001: plane(xb - xa, zb - za, wall, ((xa + xb) / 2, RD, (za + zb) / 2), (90, 0, 0))
    for (x, w, z0, z1) in xs: wp(x0, x - w / 2, 0, RH); wp(x - w / 2, x + w / 2, 0, z0); wp(x - w / 2, x + w / 2, z1, RH); x0 = x + w / 2
    wp(x0, RW, 0, RH)
    if wains:
        x0 = -RW
        for (x, w, z0, z1) in xs:
            if z0 < wains_h: box(x - w / 2 - x0, .04, wains_h, wains, ((x0 + x - w / 2) / 2, RD - .02, 0), .004); x0 = x + w / 2
        box(RW - x0, .04, wains_h, wains, ((x0 + RW) / 2, RD - .02, 0), .004)
        box(2 * RW, .06, .04, M('#3a2414', .4), (0, RD - .03, wains_h), .004)
    box(2 * RW, .03, .1, M(base, .5), (0, RD - .015, 0), .003)
def window(x, w, z0, z1, frame, sky, strength=1.2, blinds=0., mull=2):
    for zz in (z0, z1): box(w + .1, .1, .07, frame, (x, RD - .03, zz - .035), .006)
    for k in range(mull + 1): xx = x - w / 2 + w * k / mull; box(.07, .1, z1 - z0, frame, (xx, RD - .03, z0), .006)
    box(w + .24, .22, .05, frame, (x, RD - .1, z0 - .09), .006)
    plane(w + 1.5, z1 - z0 + 1.5, SKY(sky, strength), (x, RD + 1.6, (z0 + z1) / 2), (90, 0, 0))
    if blinds:
        n = int((z1 - z0) * blinds / .06)
        for i in range(n): box(w - .02, .035, .008, M('#eceae4', .5), (x, RD - .07, z1 - .05 - i * .06), 0, (18, 0, 0))
def on_wall(fn, x, z=0.): return place(fn, x, RD, z)
def sconce(x, z, col='#fff2c8', e=8.):
    box(.12, .06, .2, M('#2b2e35', .35, .7), (x, RD - .03, z), .01); ell(.09, .055, .1, M(col, .2, emit=e), (x, RD - .09, z + .16))
def plant(x, y, s=1., pot='#e8e2d6', leaf=('#3d7a3d', '#4f9a46', '#5aa64e')):
    cyl(.2 * s, .5 * s, M(pot, .5), (x, y, 0), v=32, r2=.16 * s); cyl(.17 * s, .02, M('#3a2a20', .9), (x, y, .48 * s), v=24)
    rnd = __import__('random').Random(int(x * 100 + y))
    for k in range(22):
        a = k * 2.399; tilt = rnd.uniform(18, 62) if k > 3 else rnd.uniform(0, 15); L = rnd.uniform(.32, .48) * s
        def lf(L=L, tilt=tilt, c=leaf[k % len(leaf)]):
            o = ell(.075 * s, .02 * s, L, M(c, .55), (0, 0, L * .9), (0, 0, 0)); o.rotation_euler = (0, rad(tilt), 0)
            o.location = (math.sin(rad(tilt)) * L * .9, 0, math.cos(rad(tilt)) * L * .9)
        place(lf, x, y, .48 * s, math.degrees(a))
def clock(x, z, r=.24):
    def f():
        cyl(r, .04, M('#2b2e35', .3, .6), (0, -.02, z), (90, 0, 0), v=48); cyl(r * .88, .01, M('#fbfaf6', .5), (0, -.045, z), (90, 0, 0), v=48)
        for k in range(12): a = rad(k * 30); box(.012, .008, .03, M('#2b2e35', .4), (math.sin(a) * r * .75, -.05, z + math.cos(a) * r * .75 - .015), 0, (0, -k * 30, 0))
    on_wall(f, x)
def frame_pic(x, z, w, h, img, fr='#3a2414'): on_wall(lambda: (box(w + .08, .04, h + .08, M(fr, .4), (0, -.02, z - .04), .008), plane(w, h, IMG(img, .5), (0, -.042, z + h / 2), (90, 0, 0))), x)
def board(x, z, w, h, img, emit=0.): plane(w, h, IMG(img, .45, emit), (x, RD - .03, z + h / 2), (90, 0, 0))
def vending(x, y, img, body):
    box(.95, .8, 1.9, M(body, .35, .2, coat=.3), (x, y, 0), .02); plane(.86, 1.66, IMG(img, .3, .35), (x, y - .405, .98), (90, 0, 0))
def sofa(x, y, w=2.0, col='#3d5a7a'):
    fab = M(col, .85, bump=.1, bscale=80.)
    rrect(w, .85, .42, .08, fab, (x, y, .05)); rrect(w, .25, .55, .08, fab, (x, y + .3, .42))
    for s in (-1, 1): rrect(.22, .85, .62, .08, fab, (x + s * (w / 2 - .11), y, .05))
    for s in (-1, 1): rrect(w / 2 - .25, .6, .14, .06, M(col, .8), (x + s * (w / 4 - .05), y - .05, .47))
def desk_ws(x, y, scr, top='#b98a5e'):
    """책상(뒷벽 쪽) — 모니터가 카메라를 봄, 의자는 벽 쪽"""
    tm = WOOD(top, '#7a5236', 2.2)
    box(1.5, .75, .04, tm, (x, y, .72), .006)
    for sx in (-1, 1): box(.05, .67, .72, M('#2b2e35', .35, .6), (x + sx * .69, y, 0), .006)
    box(1.36, .02, .32, M('#2b2e35', .4, .5), (x, y - .33, .38), .004)
    box(.24, .18, .015, M('#2b2e35', .35, .6), (x, y + .12, .76), .004); box(.04, .03, .24, M('#2b2e35', .35, .6), (x, y + .15, .76), .004)
    box(.62, .025, .38, M('#1d1f24', .3), (x, y + .1, .88), .006); plane(.58, .34, IMG(scr, .3, .8), (x, y + .086, 1.07), (90, 0, 0))
    box(.44, .15, .018, M('#e9e7e2', .45), (x - .05, y - .15, .76), .006)
    cyl(.045, .1, M('#f2bb66', .25, coat=.5), (x + .5, y - .12, .76), v=24)
    for i in range(4): box(.05, .26, .32, M(['#2f4a8a', '#b8402f', '#3d755d', '#f2bb66'][i], .5), (x - .6 + i * .055, y + .15, .76), .004)
def cabinet(x, y, w=.5, h=1.3, col='#8a94a6'):
    box(w, .6, h, M(col, .35, .5), (x, y, 0), .01); n = int(h / .42)
    for i in range(n): box(w - .04, .01, h / n - .04, M(col, .3, .55), (x, y - .302, .02 + i * h / n), .004); box(.14, .02, .025, M('#d8dde3', .2, .9), (x, y - .312, h / n * (i + .6)), .003)
def table_round(x, y, r=.55, col='#f4efe4'):
    cyl(r, .04, M(col, .35), (x, y, .72), v=40); cyl(.05, .72, M('#2b2e35', .35, .6), (x, y, 0), v=16); cyl(.3, .03, M('#2b2e35', .35, .6), (x, y, 0), v=24)
def chair_simple(x, y, col='#c46a1e', rot=0.):
    def f():
        box(.42, .42, .05, M(col, .5), (0, 0, .44), .02); box(.42, .05, .45, M(col, .5), (0, .2, .47), .02)
        for sx in (-.18, .18):
            for sy in (-.18, .18): cyl(.018, .44, M('#2b2e35', .35, .6), (sx, sy, 0), v=10)
    place(f, x, y, 0, rot)
def elevator(x, ex):
    """엘리베이터: 문 2짝(닫힘) + 청동 틀 + 층수 표시판 + 호출 버튼"""
    br = M('#6b5236', .3, .8); st = M('#b9bec6', .22, .95, bump=.05, bscale=400.)
    box(1.5, .14, .12, br, (x, RD - .06, 2.2), .01)
    for s in (-1, 1): box(.18, .14, 2.32, br, (x + s * .66, RD - .06, 0), .01)
    for s in (-1, 1): box(.56, .04, 2.18, st, (x + s * .285, RD - .03, .02), .004)
    box(.012, .02, 2.18, M('#3a3d44', .4, .5), (x, RD - .055, .02), 0)
    plane(.62, .24, IMG('sp_led.png', .4, .25), (x, RD - .04, 2.48), (90, 0, 0)); box(.7, .03, .3, br, (x, RD - .005, 2.35), .006)
    ex['elev'].append([P(x - .57, RD - .05, 2.2), P(x + .57, RD - .05, .02)]); ex['led'].append([P(x - .3, RD - .03, 2.6), P(x + .3, RD - .03, 2.36)])
def callpanel(x, z=1.05):
    box(.14, .03, .28, M('#6b5236', .3, .8), (x, RD - .015, z), .006)
    for k in (0, 1): cyl(.03, .02, M('#fff2c8', .2, emit=4.), (x, RD - .035, z + .08 + k * .12), (90, 0, 0), v=16)
def tree_xmas(x, y, ex):
    cyl(.12, .4, M('#5a3a22', .7), (x, y, 0), v=16); cyl(.4, .35, M('#8a1f22', .5), (x, y, 0), v=24, r2=.45)
    rnd = __import__('random').Random(4)
    for i, (r, z, h) in enumerate(((1.2, .4, 1.3), (.95, 1.2, 1.1), (.7, 1.9, .95), (.45, 2.55, .7))):
        cyl(r, h, M('#2f6b3a' if i % 2 else '#28603a', .7, bump=.3, bscale=40.), (x, y, z), v=32, r2=.02)
        for k in range(10 - i * 2):
            a = rnd.uniform(0, 6.28); rr = r * rnd.uniform(.35, .75); zz = z + h * (1 - rr / r) * .9
            col = rnd.choice(['#d33c3c', '#f2d27a', '#2f5fb0', '#f4efe4'])
            ell(.07, .07, .07, M(col, .2, .6, coat=.8), (x + math.cos(a) * rr, y + math.sin(a) * rr - .05, zz))
            if k % 2 == 0: ex['lights'].append(P(x + math.cos(a) * rr * .9, y - rr * .6, zz + .1))
    ell(.14, .04, .14, M('#ffd76a', .2, emit=12.), (x, y - .05, 3.32)); ex['star'] = P(x, y - .05, 3.32)
def gift(x, y, w, d, h, img):
    box(w, d, h, IMG(img, .45), (x, y, 0), .01); box(w + .01, .05, h + .01, M('#f2d27a', .3, .4), (x, y, 0), .002); box(.05, d + .01, h + .01, M('#f2d27a', .3, .4), (x, y, 0), .002)
    torus(.08, .02, M('#f2d27a', .3, .4), (x, y, h + .03), (90, 0, 30)); torus(.08, .02, M('#f2d27a', .3, .4), (x, y, h + .03), (90, 0, -30))
def wreath(x, z):
    torus(.32, .09, M('#2f6b3a', .7, bump=.4, bscale=60.), (x, RD - .1, z), (90, 0, 0))
    for k in range(8): a = k * .785; ell(.035, .035, .035, M('#d33c3c', .2, coat=.8), (x + math.cos(a) * .32, RD - .2, z + math.sin(a) * .32))
    box(.18, .04, .1, M('#c8352e', .4), (x, RD - .2, z - .36), .02)
def car(x, y, col, ex, face=1):
    body = M(col, .18, .55, coat=1.)
    def f():
        rrect(4.3, 1.75, .65, .12, body, (0, 0, .3)); rrect(2.3, 1.55, .5, .2, body, (-.2, 0, .95))
        rrect(2.15, 1.57, .38, .16, M('#1c2430', .05, .3, coat=1.), (-.2, 0, 1.0))
        for sx in (-1.35, 1.35):
            for sy in (-.8, .8): cyl(.33, .24, M('#1d1f24', .6), (sx, sy, .33), (90, 0, 0), v=28); cyl(.2, .25, M('#c3c8cf', .25, .9), (sx, sy, .33), (90, 0, 0), v=20)
        for sy in (-.55, .55): box(.05, .3, .12, M('#fff6d8', .2, emit=6.), (2.15, sy, .72), .01); box(.05, .3, .12, M('#c8352e', .3, emit=3.), (-2.15, sy, .72), .01)
    place(f, x, y, 0, 0 if face > 0 else 180)
    ex['carlights'].append([P(x + 2.17 * face, y - .55, .78), P(x - 2.17 * face, y - .55, .78)])
def pillar(x, y, img):
    box(.7, .7, RH, M('#a7aaae', .8), (x, y, 0), .01)
    for k in range(6): box(.72, .72, .15, M('#f2c230' if k % 2 == 0 else '#1d1f24', .6), (x, y, .15 * k), .004)
    plane(.5, .5, IMG(img, .5), (x, y - .356, 1.7), (90, 0, 0))
def door_glass(x, ex, w=1.5, h=2.2, frame='#2b2e35'):
    fr = M(frame, .35, .6)
    for s in (-1, 1): box(.08, .14, h, fr, (x + s * w / 2, RD - .06, 0), .006)
    box(w + .16, .14, .1, fr, (x, RD - .06, h), .006); box(.05, .1, h, fr, (x, RD - .05, 0), .004)
    plane(w, h, M('#9fb6c8', .08, .2, coat=.8, emit=.15), (x, RD - .01, h / 2), (90, 0, 0))
    for s in (-1, 1): box(.03, .05, .5, M('#c3c8cf', .2, .9), (x + s * .12, RD - .09, .85), .004)
    ex['door'] = [P(x - w / 2, RD - .05, h), P(x + w / 2, RD - .05, 0)]
def tree_planter(x, y, cols=('#4f8a3a', '#6aa04a', '#3d7a3d')):
    box(1.2, 1.2, .55, M('#8d8579', .8), (x, y, 0), .03); box(1.05, 1.05, .02, M('#3a2a20', .9), (x, y, .55), 0)
    cyl(.1, 2.6, M('#5a4230', .8), (x, y, .55), v=14)
    rnd = __import__('random').Random(int(x * 10))
    for k in range(9): ell(rnd.uniform(.5, .75), rnd.uniform(.4, .6), rnd.uniform(.45, .65), M(cols[k % 3], .7, bump=.4, bscale=30.), (x + rnd.uniform(-.6, .6), y + rnd.uniform(-.3, .3), 3.0 + rnd.uniform(-.35, .55)))
def bench(x, y, w=1.8):
    for k in range(4): box(w, .1, .04, WOOD('#a8743e', '#7a5236', 3.), (x, y - .2 + k * .12, .45), .006)
    for k in range(2): box(w, .04, .1, WOOD('#a8743e', '#7a5236', 3.), (x, y + .27, .6 + k * .16), .006)
    for s in (-1, 1): box(.06, .5, .45, M('#2b2e35', .35, .6), (x + s * (w / 2 - .15), y, 0), .006)
def lamp_post(x, y, ex, h=3.6):
    cyl(.06, h, M('#2b2e35', .35, .6), (x, y, 0), v=14); box(.5, .12, .05, M('#2b2e35', .35, .6), (x - .2, y, h), .006)
    ell(.16, .16, .12, M('#fff1c9', .2, emit=18.), (x - .4, y, h - .06)); ex['lights'].append(P(x - .4, y, h - .06))

# ---------------- 투영 ----------------
SC = None; CAM = None
def P(x, y, z):
    v = world_to_camera_view(SC, CAM, Vector((x, y, z))); return [round(v.x * RES[0] / 2, 1), round((1 - v.y) * RES[1] / 2, 1)]

ROOMS = {}
def roomdef(name):
    def deco(fn): ROOMS[name] = fn; return fn
    return deco

@roomdef('lobby')
def _(ex):
    shell(PIMG('floor_walnut.png', 1.05, rough=.4, coat=.25), PTILE('#f1e8d6', '#d9ccb2', .3, .3), [(-5.4, 2.6, .55, 2.7), (3.6, 2.4, .55, 2.7)], WOOD('#7a5236', '#5a3a22', 3., vertical=True), .5)
    window(-5.4, 2.6, .55, 2.7, M('#3a2a20', .4, .3), 'bk_city_dusk.png', 1.4, mull=3); window(3.6, 2.4, .55, 2.7, M('#3a2a20', .4, .3), 'bk_city_dusk.png', 1.4, mull=2)
    ex['win'] = [[P(-6.7, RD, 2.7), P(-4.1, RD, .55)]]
    elevator(-2.45, ex); elevator(.65, ex); callpanel(-.9)
    board(-.9, 1.5, 1.3, .3, 'sp_sign_lobby.png')
    vending(-6.6, RD - .45, 'sp_vend_red.png', '#c8352e'); plant(-3.9, RD - .35, 1.5); plant(1.95, RD - .35, 1.4)
    sconce(-3.9, 2.0); sconce(1.95, 2.0); sofa(5.6, RD - .55, 2.2, '#8a3a44'); plant(7.2, RD - .4, 1.4)
    ex['landmarks'] = [['왼쪽 엘리베이터', -2.45], ['오른쪽 엘리베이터', .65], ['창가', -5.4], ['자판기', -6.6], ['화분', 1.95]]
    area((-2, -3, 6), 620, 9, (1, .86, .7), (-1, 3, 0)); area((4, -2, 4), 300, 5, (1, .7, .5), (0, 3, 0)); return 3.25

@roomdef('office')
def _(ex):
    shell(PTILE('#9aa3ad', '#7f8892', .6, .6, 'xy', .5, .1, '#a4adb7'), M('#eef0ee', .8), [(-3.2, 7.0, 1.1, 2.75)], M('#d9d6cf', .6), 1.1)
    window(-3.2, 7.0, 1.1, 2.75, M('#e9e7e2', .4, .2), 'bk_city_day.png', 1.1, blinds=.45, mull=4)
    for i, (x, s) in enumerate(((-5.8, 'scr_sheet.png'), (-4.1, 'scr_mail.png'), (-2.4, 'scr_chart.png'), (-.7, 'scr_sheet2.png'))):
        desk_ws(x, RD - .62, s); chair_simple(x, RD - .1, '#3a3d44')
    cabinet(.8, RD - .32); cabinet(1.35, RD - .32); board(2.7, .9, 1.6, .95, 'sp_whiteboard.png'); box(1.7, .06, .05, M('#c3c8cf', .3, .8), (2.7, RD - .05, .86), .005)
    clock(1.1, 2.0); ex['clock'] = P(1.1, RD - .05, 2.0) + [round(.24 * 852 / VW, 1)]
    board(-3.2, 2.85, 2.2, .45, 'sp_sign_office.png')
    door_glass(5.0, ex); plant(6.5, RD - .35, 1.4); plant(-6.9, RD - .35, 1.3)
    ex['landmarks'] = [['창가 책상', -4.1], ['서류함', 1.1], ['화이트보드', 2.7], ['왼쪽 책상', -6.0]]
    area((-2, -3, 6), 600, 9, (1, .97, .92), (-1, 3, 0)); area((3, -2, 4), 260, 5, (.9, .95, 1), (0, 3, 0)); return 2.9

@roomdef('cafeteria')
def _(ex):
    shell(PTILE('#d6cfbf', '#b6ad99', .5, .5, 'xy', .35, .2), PTILE('#dfe9dc', '#b9c9b4', .2, .2), [(3.8, 2.6, .9, 2.6)], PTILE('#5f8a6a', '#4a6f54', .2, .1), 1.0)
    window(3.8, 2.6, .9, 2.6, M('#e9e7e2', .4, .2), 'bk_city_day.png', 1.1, mull=2)
    st = M('#c3c8cf', .25, .85)
    box(5.4, .8, .9, M('#5f8a6a', .4), (-3.9, RD - .45, 0), .01); box(5.5, .85, .05, st, (-3.9, RD - .45, .9), .005)
    for k in range(7):
        x = -6.3 + k * .78; box(.62, .5, .08, st, (x, RD - .45, .88), .004)
        box(.56, .44, .02, M(['#c4472e', '#e8c46a', '#f4efe4', '#6a8a3a', '#a8582e', '#f2e2b0', '#3a5a2a'][k], .5), (x, RD - .45, .95), 0)
        ex.setdefault('steam', []).append(P(x, RD - .45, 1.05))
    for s in (-1, 1): box(.04, .04, .45, st, (-3.9 + s * 2.7, RD - .85, .95), .002)
    plane(5.4, .4, M('#dfe9f2', .04, alpha=.18), (-3.9, RD - .85, 1.3), (70, 0, 0))
    board(-3.9, 1.35, 1.6, 1.05, 'sp_menu.png'); board(-1.2, 2.1, 1.6, .35, 'sp_sign_cafe.png')
    for k in range(9): box(.48, .36, .025, M(['#d9a24a', '#3d755d', '#c46a1e'][k % 3], .4), (.25, RD - .3, .3 + k * .1), .006)
    box(.6, .45, .05, st, (.25, RD - .3, .25), .004)
    box(.5, .45, 1.4, M('#f4f6f8', .3), (1.3, RD - .3, 0), .02); cyl(.13, .35, M('#9fc6e6', .1, alpha=.5), (1.3, RD - .3, 1.4), v=24)
    for k in range(3): table_round(5.2 + k * 1.2 - (k == 1) * .2, RD - 1.1 - (k % 2) * 1.8, .55); chair_simple(5.2 + k * 1.2, RD - .45 - (k % 2) * 1.8, '#c46a1e')
    ex['landmarks'] = [['배식대', -3.9], ['식판 보관함', .25], ['정수기', 1.3], ['메뉴판 앞', -3.9]]
    area((-2, -3, 6), 380, 14, (1, .97, .9), (-1, 3, 0)); area((4, -2, 4), 150, 6, (1, .95, .9), (0, 3, 0)); return 3.1

@roomdef('breakroom')
def _(ex):
    shell(PIMG('floor_oak.png', 1.05, rough=.45, coat=.2), PTILE('#efe2cc', '#d8c7a8', 1.2, .15, 'xz', .7, 0., '#e9dbc2'), [(2.8, 2.2, 1.0, 2.6)], WOOD('#8a5634', '#6a4024', 3., vertical=True), 1.0)
    window(2.8, 2.2, 1.0, 2.6, M('#e9e7e2', .4, .2), 'bk_city_dusk.png', 1.2, blinds=.3, mull=2)
    vending(-6.5, RD - .45, 'sp_vend_red.png', '#c8352e'); vending(-5.4, RD - .45, 'sp_vend_blue.png', '#2f5fb0')
    wd = WOOD('#e9dcc4', '#d8c8aa', 3.)
    box(3.6, .65, .88, wd, (-2.6, RD - .35, 0), .01); box(3.7, .7, .05, M('#3a3d44', .3, .3), (-2.6, RD - .35, .88), .004)
    for k in range(4): box(.85, .01, .8, wd, (-3.95 + k * .9, RD - .68, .04), .004)
    box(3.6, .38, .7, wd, (-2.6, RD - .2, 1.6), .01)
    box(.45, .4, .55, M('#1d1f24', .3, .4), (-3.6, RD - .35, .93), .01); box(.3, .1, .18, M('#c3c8cf', .2, .9), (-3.6, RD - .52, 1.2), .004)
    box(.12, .04, .04, M('#7fd0ff', .2, emit=5.), (-3.6, RD - .56, 1.38), .002); cyl(.05, .1, M('#fbfaf6', .3), (-3.6, RD - .5, .95), v=20)
    ex['steam'] = [P(-3.6, RD - .5, 1.08)]; ex['coffee'] = P(-3.6, RD - .56, 1.38)
    box(.7, .45, .15, M('#c3c8cf', .2, .9), (-2.2, RD - .38, .8), .004)
    for k in range(5): cyl(.04, .1, M(['#f2bb66', '#fbfaf6', '#b8402f', '#2f5fb0', '#fbfaf6'][k], .3, coat=.5), (-1.3 + k * .11, RD - .3, .93), v=16)
    box(.8, .7, 1.85, M('#dfe3e8', .3, .6, coat=.4), (.15, RD - .4, 0), .02); box(.02, .03, .6, M('#9aa3ad', .2, .9), (-.15, RD - .76, .9), .003)
    box(.4, .38, 1.05, M('#f4f6f8', .3), (1.0, RD - .3, 0), .02); cyl(.15, .4, M('#9fc6e6', .1, alpha=.5), (1.0, RD - .3, 1.05), v=24)
    plant(4.5, RD - .35, 1.3); sofa(5.9, RD - .6, 2.0, '#6a8a5a'); table_round(5.9, RD - 1.6, .45, '#e9dcc4')
    clock(-.9, 2.35); ex['clock'] = P(-.9, RD - .05, 2.35) + [round(.24 * 852 / VW, 1)]; board(-2.6, 2.45, 1.2, .29, 'sp_sign_break.png')
    ex['landmarks'] = [['자판기', -6.0], ['커피머신', -3.6], ['냉장고', .15], ['정수기', 1.0]]
    area((-2, -3, 6), 600, 9, (1, .9, .78), (-1, 3, 0)); area((4, -2, 4), 260, 5, (1, .85, .7), (0, 3, 0)); return 3.1

@roomdef('parking')
def _(ex):
    shell(PIMG('sp_parking_floor.png', 8.), M('#a7aaae', .85, bump=.2, bscale=20.), [], None)
    box(2 * RW, .04, 1.0, M('#1f6f4a', .7), (0, RD - .02, 0), .004)
    plane(2 * RW, .12, M('#f4efe4', .7), (0, 1.72, .003)); plane(2 * RW, .12, M('#f4efe4', .7), (0, -6.4, .003))
    for k in range(-7, 8): plane(.12, 2.0, M('#f4efe4', .7), (k * 2.8 - 1.2, 2.8, .004))
    for k in range(6): plane(1.5, .25, M('#f2c230', .6), (3.0, 1.4 - k * .55, .004))
    car(-4.8, 2.85, '#c8352e', ex, 1); car(-.3, 2.85, '#e9ecef', ex, -1); car(6.2, 2.85, '#2f5fb0', ex, 1)
    pillar(-2.55, RD - .4, 'sp_pillar_a.png'); pillar(1.95, RD - .4, 'sp_pillar_b.png')
    door_glass(3.1, ex, 1.6, 2.2); board(3.1, 2.4, 1.6, .35, 'sp_door_b1.png'); board(4.4, 2.1, .6, .24, 'sp_exit.png', 2.)
    board(-5.6, 2.6, 2.6, .55, 'sp_sign_parking.png')
    for x in (-5., -1., 3.):
        box(1.6, .2, .06, M('#fbfdff', .2, emit=14.), (x, 2.0, 3.6), .004)
    ex['tubes'] = [P(x, 2.0, 3.6) for x in (-5., -1., 3.)]
    ex['landmarks'] = [['빨간 차', -4.8], ['흰색 차', -.3], ['A 기둥', -2.55], ['B 기둥', 1.95], ['출입구', 3.1]]
    sc = bpy.context.scene; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .25
    area((-2, -3, 5), 520, 9, (.92, .97, 1), (-1, 3, 0)); area((3, 1, 3.4), 160, 3, (.85, 1, .9), (3, 4, 1)); return 1.6

@roomdef('plaza')
def _(ex):
    shell(PIMG('sp_paving.png', 2.), M('#2b3a4f', .1, .6, coat=1.), [], None, base='#5a5f66')
    for k in range(-12, 13): box(.08, .12, RH, M('#c3c8cf', .3, .8), (k * 1.2, RD - .06, 0), .004)
    for z in (1.0, 2.6, 4.2): box(2 * RW, .14, .1, M('#c3c8cf', .3, .8), (0, RD - .07, z), .004)
    for k in range(-12, 13):
        if k % 3: plane(1.1, 1.5, M('#ffe3b0', .5, emit=.6), (k * 1.2 + .6, RD + .3, 3.4), (90, 0, 0))
    box(2 * RW, .3, .35, M('#8d8579', .7), (0, RD - .15, 0), .01)
    door_glass(-1.2, ex, 2.4, 2.4, '#c3c8cf'); board(-1.2, 2.55, 2.6, .55, 'sp_sign_lobby.png')
    for x in (-5.4, 2.4, 6.6): tree_planter(x, RD - .9)
    bench(-3.4, RD - .6); bench(.95, RD - .6, 1.4); lamp_post(-6.9, RD - .5, ex); lamp_post(4.3, RD - .5, ex)
    ex['landmarks'] = [['정문', -1.2], ['왼쪽 나무', -5.4], ['오른쪽 나무', 2.4], ['벤치', -3.4]]
    sc = bpy.context.scene; w = sc.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = (*C('#f2c79a'), 1); w.inputs['Strength'].default_value = .7
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 3.4; s.data.color = (1, .78, .55); s.rotation_euler = (rad(55), 0, rad(-35)); s.data.angle = rad(3)
    area((0, -4, 6), 500, 10, (.85, .9, 1), (0, 3, 0)); return 2.75

@roomdef('workshop')
def _(ex):
    shell(PIMG('sp_carpet.png', 1.6, rough=.95), M('#2a3350', .9, bump=.1, bscale=60.), [], WOOD('#7a5236', '#5a3a22', 3., vertical=True), .8)
    box(6.2, 1.25, .45, WOOD('#6a4024', '#5a3a22', 3.), (-1.6, RD - .62, 0), .01); box(6.2, .02, .45, M('#8a1f22', .8), (-1.6, RD - 1.25, 0), 0)
    for k in range(24): box(.13, .03, .43, M('#a8282c' if k % 2 else '#8a1f22', .8), (-4.6 + k * .26, RD - 1.27, .01), .004)
    board(-1.6, 1.15, 5.0, 1.0, 'sp_banner_ws.png')
    box(.6, .45, 1.05, WOOD('#8a5634', '#6a4024', 3.), (-1.6, RD - .55, .45), .01); box(.62, .47, .05, M('#2b2e35', .4), (-1.6, RD - .55, 1.5), .004)
    for x in (-4.9, 1.7): box(.45, .4, .75, M('#1d1f24', .5), (x, RD - .45, .45), .01); cyl(.13, .02, M('#3a3d44', .4), (x, RD - .66, .85), (90, 0, 0), v=24)
    def stand():
        plane(.62, .9, IMG('sp_stand_ws.png', .5), (0, 0, .7), (78, 0, 0)); box(.04, .04, 1.2, M('#2b2e35', .4), (-.3, .1, 0), 0); box(.04, .04, 1.2, M('#2b2e35', .4), (.3, .1, 0), 0)
    place(stand, -6.3, RD - .7, 0)
    for k in range(3): table_round(5.0 + k * 1.1, RD - 1.0 - (k % 2) * 2, .6, '#f4efe4'); cyl(.06, .2, M('#f2bb66', .3), (5.0 + k * 1.1, RD - 1.0 - (k % 2) * 2, .76), v=16)
    ex['balloons'] = [P(-6.6, RD - .2, 2.2), P(2.7, RD - .2, 2.1), P(6.0, RD - .3, 2.3)]
    ex['spot'] = [P(-3.5, RD - .6, .45), P(.3, RD - .6, .45)]
    ex['landmarks'] = [['무대 앞', -1.6], ['행사 안내판', -6.3], ['오른쪽 스피커', 1.7], ['왼쪽 스피커', -4.9]]
    sc = bpy.context.scene; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .3
    area((-1.6, 1, 4.5), 500, 4, (1, .9, .75), (-1.6, 4, 1)); area((-2, -4, 6), 650, 10, (1, .95, .9), (-1, 3, 0)); return 2.65

@roomdef('christmas')
def _(ex):
    shell(PIMG('floor_dark.png', 1.05, rough=.6, coat=.06), PTILE('#f4ead8', '#e2d4b8', .6, .6), [(-1.5, 3.0, .9, 2.6)], WOOD('#2f5a3a', '#244a30', 3., vertical=True), .9)
    window(-1.5, 3.0, .9, 2.6, M('#f4efe4', .4, .2), 'bk_city_snow.png', 1.1, mull=3); ex['snow'] = [P(-3.0, RD, 2.6), P(0., RD, .9)]
    tree_xmas(-5.5, RD - 1.0, ex)
    for (x, y, w, d, h, img) in ((-4.6, RD - .7, .5, .45, .4, 'sp_gift_r.png'), (-6.4, RD - .5, .6, .5, .35, 'sp_gift_g.png'), (-4.25, RD - .35, .35, .35, .55, 'sp_gift_b.png'), (-6.7, RD - 1.0, .4, .4, .3, 'sp_gift_b.png')):
        gift(x, y, w, d, h, img)
    wreath(-3.6, 1.8); wreath(.7, 1.8); board(2.4, 1.1, 2.4, .48, 'sp_banner_xmas.png')
    def stand():
        plane(.62, .9, IMG('sp_stand_xmas.png', .5), (0, 0, .7), (78, 0, 0)); box(.04, .04, 1.2, M('#2b2e35', .4), (-.3, .1, 0), 0); box(.04, .04, 1.2, M('#2b2e35', .4), (.3, .1, 0), 0)
    place(stand, 1.2, RD - .6, 0)
    ex['lights'] = ex.get('lights', [])
    for k in range(40):
        x = -7 + k * .36; z = 2.75 - .16 * math.sin((k % 8) / 8 * math.pi)
        col = ['#ffd76a', '#ff6a5a', '#7fd0ff', '#9aff8a'][k % 4]; ell(.035, .035, .05, M(col, .2, emit=10.), (x, RD - .05, z)); ex['lights'].append(P(x, RD - .05, z))
    plant(4.4, RD - .35, 1.3, '#8a1f22', ('#2f6b3a', '#c8352e')); sofa(6.0, RD - .55, 2.0, '#8a1f22')
    ex['landmarks'] = [['트리 옆', -5.5], ['창가', -1.5], ['현수막 앞', 2.4], ['선물 상자', -4.6]]
    area((-2, -3, 6), 580, 9, (1, .88, .72), (-1, 3, 0)); point((-5.5, RD - 2, 2), 120, (1, .7, .4), .5); return 2.95

def render(out, name):
    global SC, CAM
    SC = reset(SPP); sc = SC; sc.render.film_transparent = False
    w = sc.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = (*C('#e8e2d8'), 1); w.inputs['Strength'].default_value = .32
    CAM = camera(sc, VW, RES, TGT)
    ex = {'elev': [], 'led': [], 'lights': [], 'carlights': []}
    back = ROOMS[name](ex)
    walk = {'x0': P(WALK_X[0], back, 0)[0], 'x1': P(WALK_X[1], back, 0)[0], 'y0': P(0, back, 0)[1], 'y1': P(0, WALK_FRONT, 0)[1]}
    ex['landmarks'] = [[n, P(x, back - .4, 0)[0]] for n, x in ex['landmarks']]
    meta = {'walk': walk, 'px_per_m': round(852 / VW, 3), **{k: v for k, v in ex.items() if v}}
    sc.render.filepath = os.path.join(out, 'sp_bg_%s.png' % name); bpy.ops.render.render(write_still=True)
    if os.environ.get('SP_SAVE_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, 'sp_bg_%s.blend' % name), compress=True)
    json.dump(meta, open(os.path.join(out, 'sp_bg_%s.json' % name), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('done', name, walk)

for n in (NAMES or list(ROOMS)): render(OUT, n)
