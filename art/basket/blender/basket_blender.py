# 종이공 골인(basket) v5.5 — Blender 원본: 사무실 배경 5종(게임 카메라와 같은 시점으로 사전 렌더)
#   게임 1칸 = 0.3 m. 게임 좌표(x, y위, z앞쪽이 -) → Blender(x, -z, y) × 0.3
#   카메라: 게임 (0.9, 5.0, 6.4) → (0, 0.9, -8.5) 바라봄, 세로 화각 48° — basket_data.js BASKET_VIEW와 같은 값
#   투척 공간(게임 x -4.6~4.6, z -4~-13)에는 가구를 두지 않음(게임의 휴지통·종이공이 그 위에 그려짐)
# 실행: blender -b --python basket_blender.py -- <출력 폴더> [이름 ...] [--spp N] [--scale S] [--glb]
import os, math, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector, Matrix
S = .3
CAM_POS, CAM_TGT, FOV = (0.9, 5.0, 6.4), (0.0, 0.9, -8.5), 48.
def G(x, y, z): return (x * S, -z * S, y * S)
SPP = int(ARGS[ARGS.index('--spp') + 1]) if '--spp' in ARGS else 96
SCALE = float(ARGS[ARGS.index('--scale') + 1]) if '--scale' in ARGS else 2.
GLB = '--glb' in ARGS
ONLY = set(a for a in ARGS[1:] if not a.startswith('--') and not a.replace('.', '').isdigit())
RW, RD, RH = 3.3, 5.6, 2.75          # 방 반폭 · 뒷벽 거리 · 천장(m)

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def IMG(img, rough=.5, emit=0., ext='REPEAT'):
    k = ('img', img, rough, emit)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('img'); b.inputs['Roughness'].default_value = rough
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); t.extension = ext
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    _mc[k] = m; return m
def SKY(img, strength):
    m = bpy.data.materials.new('sky'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img))
    e.inputs['Strength'].default_value = strength; nt.links.new(t.outputs['Color'], e.inputs['Color']); nt.links.new(e.outputs[0], o.inputs['Surface']); return m
def PLANKS(c1, c2, seam='#2a1a10', rough=.32, coat=.35, pw=.18, pl=1.2):
    """마루: 널 이음매(Brick) × 나뭇결(Noise)"""
    m, nt, b = node_mat('planks'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    tc = nt.nodes.new('ShaderNodeTexCoord'); br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = .37; br.offset_frequency = 1
    br.inputs['Scale'].default_value = 1.; br.inputs['Brick Width'].default_value = pl; br.inputs['Row Height'].default_value = pw; br.inputs['Mortar Size'].default_value = .004
    br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (.8, .8, .8, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1); br.inputs['Bias'].default_value = 0
    mp = nt.nodes.new('ShaderNodeMapping')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.5; nz.inputs['Detail'].default_value = 8; nz.inputs['Distortion'].default_value = .4
    mp2 = nt.nodes.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (18., 1.2, 1.)
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*C(c2), 1); cr.color_ramp.elements[1].color = (*C(c1), 1); cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .68
    mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.
    sm = nt.nodes.new('ShaderNodeMix'); sm.data_type = 'RGBA'; sm.inputs['B'].default_value = (*C(seam), 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], mp2.inputs['Vector']); nt.links.new(mp2.outputs['Vector'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], mul.inputs['A']); nt.links.new(br.outputs['Color'], mul.inputs['B'])
    nt.links.new(br.outputs['Fac'], sm.inputs['Factor']); nt.links.new(mul.outputs['Result'], sm.inputs['A'])
    # Brick Fac = 1 이음매 → 이음매 색
    nt.links.new(sm.outputs['Result'], b.inputs['Base Color']); return m
def CARPET(c1, c2, sc=6.):
    m, nt, b = node_mat('carpet'); b.inputs['Roughness'].default_value = .95
    tc = nt.nodes.new('ShaderNodeNewGeometry'); ck = nt.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = sc
    ck.inputs['Color1'].default_value = (*C(c1), 1); ck.inputs['Color2'].default_value = (*C(c2), 1)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 400.; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25
    nt.links.new(tc.outputs['Position'], ck.inputs['Vector']); nt.links.new(ck.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tc.outputs['Position'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m
def area(loc, e, size=2., col=(1, .96, .9), tgt=(0, 0, 0)):
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = e; a.data.size = size; a.data.color = col
    a.rotation_euler = (Vector(tgt) - a.location).to_track_quat('-Z', 'Y').to_euler(); return a

def FLOOR(img, rough=.42, coat=.15, tile=1.05):
    k = ('floor', img, rough, coat)
    if k in _mc: return _mc[k]
    m, nt, b = node_mat('floor'); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .18
    tc = nt.nodes.new('ShaderNodeNewGeometry'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / tile, 1 / tile, 1)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); t.interpolation = 'Cubic'
    nt.links.new(tc.outputs['Position'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    _mc[k] = m; return m
def GLASS(): return M('#dfe9f2', .04, alpha=.12)

def place(fn, dx=0., dy=0., dz=0., rotz=0.):
    """도우미(뒷벽 y=0 기준, -y를 바라봄)로 만든 물체를 옮기고 돌림"""
    before = set(bpy.data.objects); fn(); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update()
    R = Matrix.Rotation(rad(rotz), 4, 'Z'); T = Matrix.Translation((dx, dy, dz))
    for o in new:
        if o.parent is None: o.matrix_world = T @ R @ o.matrix_world
    return new

# ---------------- 가구(climb_blender.py에서 가져온 벽 소품) ----------------
def sconce(x, z, col='#fff2c8', e=6., metal='#2b2e35'):
    box(.1, .05, .18, M(metal, .35, .7), (x, -.02, z), .01); ell(.075, .045, .085, M(col, .2, emit=e), (x, -.07, z + .14))
def plant(x, z, s=1.):
    cyl(.15 * s, .36 * s, M('#e8e2d6', .5), (x, -.25, z), v=32, r2=.12 * s)
    for k in range(12):
        a = k * 2.4; ell(.05 * s, .02 * s, .3 * s, M('#3d7a3d' if k % 2 else '#4f9a46', .55), (x + math.cos(a) * .08 * s, -.25 + math.sin(a) * .05 * s, z + .62 * s), (math.cos(a) * 26, math.sin(a) * 30, 0))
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

# ---------------- 가구 ----------------
def monitor(x, y, z, img, w=.56, face=-90., stand='#2b2e35'):
    """z = 책상 윗면. face = 화면이 바라보는 방향(도, -90 = 카메라 쪽 -y)"""
    def f():
        box(.22, .16, .015, M(stand, .35, .6), (0, 0, 0), .004); box(.04, .03, .22, M(stand, .35, .6), (0, .03, 0), .004)
        box(w, .025, w * .6, M('#1d1f24', .3), (0, -.005, .12), .006)
        plane(w - .03, w * .6 - .03, IMG(img, .3, .75), (0, -.019, .12 + w * .3), (90, 0, 0))
    place(f, x, y, z, face + 90)
def keyboard(x, y, z, rot=0.):
    def f(): box(.42, .14, .018, M('#e9e7e2', .45), (0, 0, 0), .006); box(.08, .11, .02, M('#e9e7e2', .45), (.32, 0, 0), .01)
    place(f, x, y, z, rot)
def mug(x, y, z, col='#f2bb66'):
    cyl(.04, .095, M(col, .25, coat=.5), (x, y, z), v=24); torus(.028, .008, M(col, .25), (x + .045, y, z + .05), (90, 0, 0))
    cyl(.034, .002, M('#3a2414', .15), (x, y, z + .088), v=20)
def penholder(x, y, z):
    cyl(.035, .1, M('#3a3d44', .4, .5), (x, y, z), v=20)
    for k, c in enumerate(['#2f6ab8', '#b8402f', '#241c1a', '#f2bb66']):
        a = k * 1.6; box(.008, .008, .15, M(c, .4), (x + math.cos(a) * .015, y + math.sin(a) * .015, z + .02), 0, (math.cos(a) * 8, math.sin(a) * 8, 0))
def binders(x, y, z, n=5, rot=0.):
    def f():
        for i in range(n):
            col = ['#2f4a8a', '#b8402f', '#3d755d', '#f2bb66', '#3a3d44', '#e9e7e2'][i % 6]
            box(.05, .26, .31, M(col, .5), (i * .055, 0, 0), .004, (0, -4 + (i % 2) * 3, 0)); box(.035, .005, .07, M('#fbfaf6', .6), (i * .055, -.131, .2), 0)
    place(f, x, y, z, rot)
def pedestal(x, y, col='#8a94a6'):
    box(.4, .5, .58, M(col, .35, .5), (x, y, 0), .01)
    for i in range(3): box(.36, .01, .16, M(col, .3, .55), (x, y - .253, .05 + i * .18), .004); box(.12, .02, .02, M('#d8dde3', .2, .9), (x, y - .262, .17 + i * .18), .003)
    for sx in (-.15, .15):
        for sy in (-.2, .2): ell(.022, .022, .022, M('#1d1f24', .4), (x + sx, y + sy, .022))
def desk(x, y, w=1.4, d=.7, top='#b98a5e', leg='#2b2e35', wood=True, rot=0.):
    """책상: x·y = 윗면 가운데(바닥 기준). 앞 = -y(카메라 쪽)"""
    def f():
        tm = WOOD(top, '#7a5236', 2.2) if wood else M(top, .3, coat=.4)
        box(w, d, .035, tm, (0, 0, .705), .006)
        for sx in (-1, 1): box(.05, d - .08, .7, M(leg, .35, .6), (sx * (w / 2 - .06), 0, 0), .006)
        box(w - .14, .02, .3, M(leg, .4, .5), (0, d / 2 - .06, .38), .004)
    place(f, x, y, 0, rot)
def chair(x, y, rot=0., col='#2b2e35', seat='#3a3d44'):
    def f():
        for k in range(5):
            a = rad(k * 72); box(.3, .035, .03, M('#1d1f24', .35, .6), (math.cos(a) * .15, math.sin(a) * .15, .05), .006, (0, 0, k * 72))
            ell(.025, .025, .025, M('#1d1f24', .4), (math.cos(a) * .29, math.sin(a) * .29, .025))
        cyl(.025, .32, M('#c3c8cf', .25, .9), (0, 0, .07), v=16)
        rrect(.48, .46, .08, .06, M(seat, .7, bump=.15, bscale=60.), (0, 0, .4))
        rrect(.46, .07, .52, .07, M(seat, .7, bump=.15, bscale=60.), (0, .23, .52)); box(.04, .04, .2, M(col, .4, .5), (0, .22, .42), .006)
        for sx in (-1, 1): box(.035, .2, .03, M(col, .4), (sx * .25, 0, .64), .006); box(.025, .025, .16, M(col, .4), (sx * .25, .02, .48), .004)
    place(f, x, y, 0, rot)
def workstation(x, y, side, scr, mood=None, lamp=False, top='#b98a5e', leg='#2b2e35', wood=True, extras=()):
    """옆줄 책상 한 칸: 모니터가 카메라 쪽, 의자는 뒤쪽(벽 쪽)"""
    desk(x, y, top=top, leg=leg, wood=wood); monitor(x + side * .12, y + .12, .74, scr)
    keyboard(x + side * .1, y - .14, .74); box(.06, .1, .02, M('#e9e7e2', .4), (x + side * .42, y - .14, .74), .008)
    mug(x - side * .45, y - .1, .74, '#f2bb66'); penholder(x - side * .55, y + .15, .74); binders(x - side * .38, y + .16, .74, 4)
    pedestal(x - side * .4, y + .02); chair(x + side * .05, y + .6, 180)
    if lamp:
        box(.12, .12, .02, M('#2b2e35', .4, .5), (x + side * .5, y + .15, .74), .004); tube([(x + side * .5, y + .15, .76), (x + side * .5, y + .12, 1.08), (x + side * .38, y + .02, 1.16)], .012, M('#2b2e35', .4, .5))
        cyl(.07, .1, M('#2b2e35', .4, .5), (x + side * .36, y + 0, 1.1), (30, 0, 0), v=20, r2=.03); ell(.04, .04, .02, M('#fff1c9', .2, emit=30.), (x + side * .36, y - .02, 1.06))
        bpy.ops.object.light_add(type='POINT', location=(x + side * .36, y - .05, 1.02)); l = bpy.context.object; l.data.energy = 16; l.data.color = (1, .82, .55); l.data.shadow_soft_size = .1
    for e in extras: e(x, y, side)

def win_back(x, w, z0, z1, frame, blinds=0.):
    """뒷벽 창: 벽은 구멍 대신 앞에 창틀만, 유리 뒤 하늘판"""
    for zz in (z0, z1): box(w + .1, .1, .07, frame, (x, RD - .03, zz - .035), .006)
    for xx in (x - w / 2, x + w / 2): box(.07, .1, z1 - z0, frame, (xx, RD - .03, z0), .006)
    box(.045, .08, z1 - z0, frame, (x, RD - .02, z0), .004)
    box(w + .24, .2, .05, frame, (x, RD - .1, z0 - .09), .006)
    if blinds:
        n = int((z1 - z0) * blinds / .05)
        for i in range(n): box(w - .02, .035, .006, M('#eceae4', .5), (x, RD - .07, z1 - .04 - i * .05), 0, (18, 0, 0))
        box(w + .02, .06, .05, M('#d8d4cc', .4), (x, RD - .07, z1 - .02), .004)
def room(floor, wall, wains=None, wains_h=1.0, ceil='#efe9e0', side_wall=None):
    plane(2 * RW + 2, RD + 4, floor, (0, (RD - 4) / 2, 0))
    plane(2 * RW, RD + 4, M(ceil, .9), (0, (RD - 4) / 2, RH), (180, 0, 0))
    for s in (-1, 1): plane(RD + 4, RH, side_wall or wall, (s * RW, (RD - 4) / 2, RH / 2), (90, 0, -s * 90))
    if wains:
        for s in (-1, 1):
            box(.04, RD + 4, wains_h, wains, (s * (RW - .02), (RD - 4) / 2, 0), .004)
            box(.06, RD + 4, .04, M('#3a2414', .4), (s * (RW - .03), (RD - 4) / 2, wains_h), .004)
    for s in (-1, 1): box(.03, RD + 4, .1, M('#3a2a20', .5), (s * (RW - .015), (RD - 4) / 2, 0), .003)
def back_wall(mat, holes, wains=None, wains_h=1.0):
    """뒷벽: 창 구멍(holes = [(x, w, z0, z1)])을 비운 판 여러 장"""
    xs = sorted(holes); x0 = -RW
    def wp(xa, xb, za, zb):
        if xb - xa > .001 and zb - za > .001: plane(xb - xa, zb - za, mat, ((xa + xb) / 2, RD, (za + zb) / 2), (90, 0, 0))
    for (x, w, z0, z1) in xs:
        wp(x0, x - w / 2, 0, RH); wp(x - w / 2, x + w / 2, 0, z0); wp(x - w / 2, x + w / 2, z1, RH); x0 = x + w / 2
    wp(x0, RW, 0, RH)
    if wains:
        if all(z0 > wains_h for (_, _, z0, _) in xs): box(2 * RW, .04, wains_h, wains, (0, RD - .02, 0), .004)
        else:
            x0 = -RW
            for (x, w, z0, z1) in xs: box(x - w / 2 - x0, .04, wains_h, wains, ((x0 + x - w / 2) / 2, RD - .02, 0), .004); x0 = x + w / 2
            box(RW - x0, .04, wains_h, wains, ((x0 + RW) / 2, RD - .02, 0), .004)
        box(2 * RW, .06, .04, M('#3a2414', .4), (0, RD - .03, wains_h), .004)
    box(2 * RW, .03, .1, M('#3a2a20', .5), (0, RD - .015, 0), .003)
def sky_plane(img, strength, z0=-.3, z1=4.2): plane(2 * RW + 6, z1 - z0, SKY(img, strength), (0, RD + 2.2, (z0 + z1) / 2), (90, 0, 0))
def ceiling_panels(e=6., col='#fff6e6', rows=(0.4, 2.2, 4.0)):
    for y in rows:
        for x in (-1.5, 1.5): box(1.1, .55, .02, M(col, .2, emit=e), (x, y, RH - .021), .004)
def pendant(x, y, z, col='#fff1c9', e=25.):
    box(.008, .008, RH - z, M('#1d1f24', .4), (x, y, z), 0); cyl(.16, .14, M('#2b2e35', .35, .7), (x, y, z - .1), v=32, r2=.04)
    ell(.06, .06, .03, M(col, .2, emit=e), (x, y, z - .1))
def plant_at(x, y, s=1.): place(lambda: plant(0, 0, s), x, y + .25, 0)
def shelf_at(x, y, w=.9, h=2.0, rotz=0.): place(lambda: bookshelf(0, 0, w, h), x, y, 0, rotz)
def frame_back(x, z, w, h, img, fr): place(lambda: (box(w + .08, .04, h + .08, fr, (0, -.02, z - .04), .008), plane(w, h, IMG(img, .5), (0, -.042, z + h / 2), (90, 0, 0))), x, RD, 0)
def clock_back(x, z): place(lambda: clock(0, z, .2), x, RD, 0)
def sconce_back(x, z, col='#fff2c8', e=8.): place(lambda: sconce(0, z, col, e), x, RD, 0)
def plaque_back(x, z, img, w=1.1, h=.22): plane(w, h, IMG(img, .35), (x, RD - .035, z), (90, 0, 0)); box(w + .06, .03, h + .06, M('#2b2e35', .3, .6), (x, RD - .015, z - h / 2 - .03), .004)
def frame_side(side, y, z, w, h, img, fr):
    def f(): box(w + .08, .04, h + .08, fr, (0, -.02, z - .04), .008); plane(w, h, IMG(img, .5), (0, -.042, z + h / 2), (90, 0, 0))
    place(f, side * RW, y, 0, -side * 90 if side < 0 else 90)
def heater(x, y):
    rrect(.5, .22, .62, .04, M('#e9e7e2', .3, coat=.3), (x, y, .06))
    for i in range(8): box(.4, .01, .012, M('#3a3d44', .4), (x, y - .115, .2 + i * .045), 0)
    box(.36, .012, .08, M('#ff6a2a', .3, emit=6.), (x, y - .114, .12), 0)
    for sx in (-.2, .2): box(.06, .26, .06, M('#2b2e35', .4), (x + sx, y, 0), .006)
def lights_world(col, strength):
    bg = bpy.context.scene.world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*C(col), 1); bg.inputs['Strength'].default_value = strength

ROOMS = {}
def roomdef(name):
    def deco(fn): ROOMS[name] = fn; return fn
    return deco

@roomdef('dusk')
def _():
    """BG01 석양의 지력상사 사무실 — 따뜻한 원목 바닥 · 주황/보라 석양 · 좌우 책상"""
    wall = M('#eadcc4', .85, bump=.05, bscale=80.); wains = WOOD('#9a6038', '#7a4626', 2.5, vertical=True)
    room(FLOOR('floor_walnut.png'), wall, wains, 1.0)
    holes = [(-1.85, 1.3, .95, 2.35), (0, 1.3, .95, 2.35), (1.85, 1.3, .95, 2.35)]
    back_wall(wall, holes, wains, .9); sky_plane('bk_city_dusk.png', 1.5)
    fr = M('#3a2414', .4)
    for x, w, z0, z1 in holes: win_back(x, w, z0, z1, fr, blinds=.28)
    plaque_back(0, 2.52, 'bk_plaque.png', 1.0, .2); clock_back(-2.8, 2.15); sconce_back(-.92, 1.85, '#ffd9a0', 10.); sconce_back(.92, 1.85, '#ffd9a0', 10.)
    shelf_at(2.75, RD - .02, .8, 1.9); plant_at(-2.85, RD - .55, 1.05)
    for y, sc in ((.35, 'scr_sheet.png'), (1.75, 'scr_mail.png'), (3.15, 'scr_chart.png')):
        workstation(-2.55, y, 1, sc); workstation(2.55, y + .35, -1, 'scr_sheet2.png' if y > 1 else 'scr_chart.png')
    frame_side(-1, 4.3, 1.35, .9, .6, 'chart.png', M('#2b2e35', .4)); frame_side(1, 1.1, 1.4, .7, .5, 'graph.png', M('#3a2414', .4))
    plant_at(-2.95, -.75, .9)
    ceiling_panels(1.2, '#fff1dc')
    lights_world('#6a4a70', .35)
    area((0, RD + 1.6, 1.7), 650., 3.5, (1, .62, .36), (0, 0, .2))         # 창으로 드는 석양
    area((0, -1.5, 2.5), 260., 5., (.95, .85, 1), (0, 3, .5))              # 보라빛 채움
    area((0, 2.6, RH - .05), 120., 3., (1, .9, .78), (0, 2.6, 0))           # 천장 조명
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); bpy.context.collection.objects.link(sun); sun.data.energy = 2.2; sun.data.color = (1, .6, .32); sun.data.angle = rad(3)
    sun.rotation_euler = (Vector((0, 0, 0)) - Vector((-.6, 4., 1.1))).to_track_quat('-Z', 'Y').to_euler()

@roomdef('open')
def _():
    """BG02 현대적인 오픈 오피스 — 통유리 · 밝은 회색 바닥 · 흰 책상 · 펜던트 조명"""
    wall = M('#f1f1ee', .8)
    room(M('#b9bcc0', .22, coat=.5, bump=.03, bscale=40.), wall, ceil='#f6f6f4')
    holes = [(-2.25, 2.0, .05, 2.6), (0, 2.0, .05, 2.6), (2.25, 2.0, .05, 2.6)]
    back_wall(wall, holes); sky_plane('bk_city_day.png', 1.1, -1., 4.6)
    fr = M('#2b2e35', .3, .6)
    for x, w, z0, z1 in holes:
        for zz in (z0, z1): box(w + .06, .08, .05, fr, (x, RD - .02, zz - .025), .004)
        for xx in (x - w / 2, x + w / 2): box(.05, .08, z1 - z0, fr, (xx, RD - .02, z0), .004)
        box(w, .06, .035, fr, (x, RD - .02, 1.05), .003)
    for y, sc in ((.35, 'scr_chart.png'), (1.75, 'scr_sheet.png'), (3.15, 'scr_mail.png')):
        workstation(-2.55, y, 1, sc, top='#f4f3ef', leg='#c3c8cf', wood=False); workstation(2.55, y + .35, -1, 'scr_sheet2.png', top='#f4f3ef', leg='#c3c8cf', wood=False)
    for y in (.6, 2.3, 4.0):
        for x in (-1.6, 1.6): pendant(x, y, 2.05, '#f4f8ff', 8.)
    plant_at(-2.9, 4.6, 1.2); plant_at(2.9, 4.6, 1.1); plant_at(2.95, -.7, .9)
    frame_side(-1, 4.5, 1.3, .9, .6, 'chart.png', M('#c3c8cf', .3, .8))
    plaque_back(0, 2.48, 'bk_plaque_light.png', 1.2, .18)
    ceiling_panels(.6, '#f4f8ff')
    lights_world('#dfe8f2', .22)
    area((0, RD + 1.6, 1.6), 160., 5., (.92, .96, 1), (0, 0, .4)); area((0, 1.5, RH - .1), 45., 4., (1, .98, .95), (0, 1.5, 0))
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); bpy.context.collection.objects.link(sun); sun.data.energy = 1.1; sun.data.color = (1, .97, .92); sun.data.angle = rad(2)
    sun.rotation_euler = (Vector((0, 0, 0)) - Vector((1.4, 3., 2.4))).to_track_quat('-Z', 'Y').to_euler()

@roomdef('night')
def _():
    """BG03 야근 사무실 — 창밖 야경 · 책상 스탠드 · 어두운 남색 · 따뜻한 실내 조명"""
    wall = M('#9aa3b8', .85, bump=.05, bscale=80.); wains = WOOD('#4a3020', '#33200f', 2.5, vertical=True)
    room(FLOOR('floor_dark.png', .35, .25), wall, wains, 1.0, ceil='#5a6070')
    holes = [(-1.85, 1.3, .95, 2.35), (0, 1.3, .95, 2.35), (1.85, 1.3, .95, 2.35)]
    back_wall(wall, holes, wains, .9); sky_plane('bk_city_night.png', 1.6)
    fr = M('#2b2e35', .4)
    for x, w, z0, z1 in holes: win_back(x, w, z0, z1, fr, blinds=.18)
    plaque_back(0, 2.52, 'bk_plaque.png', 1.0, .2); clock_back(2.8, 2.15); sconce_back(-.92, 1.85, '#ffc27a', 14.); sconce_back(.92, 1.85, '#ffc27a', 14.)
    shelf_at(-2.75, RD - .02, .8, 1.9); plant_at(2.85, RD - .55, 1.0)
    for y, sc in ((.35, 'scr_sheet.png'), (1.75, 'scr_mail.png'), (3.15, 'scr_chart.png')):
        workstation(-2.55, y, 1, sc, lamp=True); workstation(2.55, y + .35, -1, 'scr_sheet2.png', lamp=(y < 3))
    frame_side(1, 1.1, 1.4, .7, .5, 'graph.png', M('#2b2e35', .4))
    lights_world('#1a2040', .25)
    area((0, RD + 1.2, 1.8), 80., 4., (.55, .65, 1), (0, 0, .4)); area((0, 1.8, RH - .1), 45., 2.5, (1, .82, .6), (0, 1.8, 0))

@roomdef('meeting')
def _():
    """BG04 회사 회의실 — 원목 회의 테이블(왼쪽) · 발표 화면 · 회의용 의자 · 넓은 투척 공간"""
    wall = M('#e4ddd2', .85); wains = WOOD('#6a4024', '#4a2a16', 2.5, vertical=True)
    room(CARPET('#5a6478', '#555f73', 2.), wall, wains, 1.2, side_wall=wall)
    back_wall(wains, [], None)
    box(2.2, .06, 1.3, M('#1d1f24', .3), (0, RD - .03, 1.05), .006); plane(2.08, 1.17, IMG('slide.png', .3, 2.6), (0, RD - .065, 1.05 + .65), (90, 0, 0))
    box(.5, .2, .06, M('#2b2e35', .4, .5), (0, RD - .1, 2.5), .004)
    for x in (-2.2, 2.2): sconce_back(x, 1.9, '#ffe6b0', 10.)
    plaque_back(-2.2, 1.45, 'bk_plaque.png', .8, .16); clock_back(2.2, 1.35)
    tm = WOOD('#6a4024', '#4a2a16', 2.)
    box(1.2, 3.6, .06, tm, (-2.45, 2.4, .72), .02); box(.9, 3.2, .7, M('#3a2414', .5), (-2.45, 2.4, .02), .01)
    for y in (1.0, 1.9, 2.8, 3.7): chair(-1.72, y, 90, '#2b2e35', '#3a3d44'); chair(-3.1, y, -90, '#2b2e35', '#3a3d44')
    for y in (1.3, 2.4, 3.4):
        box(.24, .32, .01, M('#fbfaf6', .7), (-2.45, y, .78), .002); mug(-2.2, y + .12, .78, '#e9e7e2')
    box(.5, 3.2, .8, WOOD('#6a4024', '#4a2a16', 2.), (2.9, 2.6, 0), .01)
    for y in (1.4, 2.4, 3.4): plant_at(2.9, y - .25, .6) if y == 2.4 else binders(2.75, y, .8, 5, 90)
    plant_at(-2.95, RD - .55, 1.05); plant_at(2.95, RD - .55, 1.05)
    for y in (.8, 2.6, 4.4): pendant(0, y, 2.15, '#ffe6c0', 20.)
    lights_world('#d8cfc0', .35)
    area((0, 2.4, RH - .05), 260., 3., (1, .92, .8), (0, 2.4, 0)); area((0, RD - .3, 1.6), 60., 2., (.85, .9, 1), (0, 0, .8))

@roomdef('winter')
def _():
    """BG05 겨울철 사무실 — 눈 내리는 도시 · 따뜻한 실내 조명 · 겨울 소품(난로 · 달력 · 포인세티아 · 목도리)"""
    wall = M('#f0e2cc', .85, bump=.05, bscale=80.); wains = WOOD('#a8784a', '#86592f', 2.5, vertical=True)
    room(FLOOR('floor_oak.png'), wall, wains, 1.0)
    holes = [(-1.85, 1.3, .95, 2.35), (0, 1.3, .95, 2.35), (1.85, 1.3, .95, 2.35)]
    back_wall(wall, holes, wains, .9); sky_plane('bk_city_snow.png', 1.2)
    fr = M('#f4efe4', .4)
    for x, w, z0, z1 in holes:
        win_back(x, w, z0, z1, fr)
        for k in range(12): ell(.02, .02, .02, M(['#ffd27a', '#ff8a6a', '#9adf8a'][k % 3], .2, emit=20.), (x - w / 2 + .05 + k * (w - .1) / 11, RD - .08, z1 + .02 - abs(math.sin(k * .55)) * .06))
    plaque_back(0, 2.52, 'bk_plaque.png', 1.0, .2); sconce_back(-.92, 1.85, '#ffd9a0', 12.); sconce_back(.92, 1.85, '#ffd9a0', 12.)
    frame_back(-2.75, 1.3, .38, .45, 'calendar.png', M('#3a2414', .4))
    for y, sc in ((.35, 'scr_mail.png'), (1.75, 'scr_sheet.png'), (3.15, 'scr_chart.png')):
        workstation(-2.55, y, 1, sc); workstation(2.55, y + .35, -1, 'scr_sheet2.png')
    heater(2.75, 4.95)
    # 포인세티아(빨간 잎 화분)
    cyl(.15, .3, M('#c9a24a', .3, .7), (-2.9, 4.95, 0), v=32, r2=.12)
    for k in range(14): a = k * 2.4; ell(.07, .03, .12, M('#c8302a' if k % 3 else '#3d7a3d', .55), (-2.9 + math.cos(a) * .1, 4.95 + math.sin(a) * .08, .42), (math.cos(a) * 50, math.sin(a) * 50, 0))
    # 의자에 걸친 목도리
    tube([(2.6, .95, .98), (2.62, .99, 1.04), (2.6, 1.03, .9), (2.62, 1.05, .7)], .035, M('#b8402f', .8, bump=.2, bscale=40.))
    frame_side(-1, 4.4, 1.35, .6, .8, 'bk_poster_win.png', M('#3a2414', .4))
    ceiling_panels(.8, '#fff1dc')
    lights_world('#c8d0e0', .25)
    area((0, RD + 1.4, 1.7), 120., 4., (.85, .9, 1), (0, 0, .3)); area((0, 1.8, RH - .1), 70., 3., (1, .86, .66), (0, 1.8, 0)); area((0, -1.5, 2.3), 90., 4., (1, .9, .8), (0, 3, .5))

def camera_game(sc, scale):
    cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = rad(FOV); cam.clip_start = .05; cam.clip_end = 60
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    p, t = Vector(G(*CAM_POS)), Vector(G(*CAM_TGT)); co.location = p; co.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = round(852 * scale), round(548 * scale); sc.render.resolution_percentage = 100
    bpy.context.view_layer.update(); return co

def render(out, name):
    reset(SPP); sc = bpy.context.scene; sc.render.film_transparent = False; sc.view_settings.look = 'Medium High Contrast'
    sc.render.image_settings.color_mode = 'RGB'; sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 3; sc.cycles.transparent_max_bounces = 4
    ROOMS[name](); camera_game(sc, SCALE)
    sc.render.filepath = os.path.join(out, 'bk_bg_%s.png' % name); bpy.ops.render.render(write_still=True)
    if GLB:
        try: bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'bk_office_%s.glb' % name), export_format='GLB', export_lights=False, export_cameras=True, export_apply=True)
        except Exception as e: print('glb fail', name, e)
    if os.environ.get('BK_SAVE_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, 'bk_office_%s.blend' % name))

for n in ROOMS:
    if ONLY and n not in ONLY: continue
    render(OUT, n); print('done', n)
