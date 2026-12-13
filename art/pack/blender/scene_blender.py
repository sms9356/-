# 퇴근 준비(pack) 책상·내 가방·회사 서랍 — 아이템과 같은 카메라(정투영, 50도 내려다봄)로 렌더
# 실행: blender -b --python scene_blender.py -- <출력 폴더> [desk|bag|drawer ...]
import bpy, math, sys, os, json
from mathutils import Vector, Matrix
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
ARGS = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(ARGS[0]); PARTS = set(ARGS[1:]) or {'desk', 'bag', 'drawer'}
os.makedirs(OUT, exist_ok=True)
import items_blender as IB
from items_blender import C, M, rrect, box, soft, cyl, sph, tor, tube, ring, poly, rad, LEATHER, FABRIC, STEEL, P

SW, SH, SCALE = 852, 548, 1.5         # 게임 무대(논리 픽셀)와 렌더 배율
K = 76.07                              # 1 단위(10cm) = 76.07 논리 픽셀 → 화면 폭 11.2 단위
ORTHO = SW / K
BAG = (-2.97, -3.83)                   # 가방 몸통 중심(x, y)
DRW = (2.81, -3.47)                    # 서랍장 중심
FRAMES = 5

def to_stage(p):
    """월드 좌표 → 무대 논리 픽셀 (카메라: X축 40도 회전 정투영, 원점이 화면 중앙)"""
    v = p[1] * math.sin(rad(50)) + p[2] * math.cos(rad(50))
    return (SW / 2 + p[0] * K, SH / 2 - v * K)

def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; IB.NEW.clear(); IB._mc.clear()
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True; sc.cycles.samples = 48
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.resolution_x, sc.render.resolution_y = int(SW * SCALE), int(SH * SCALE); sc.render.resolution_percentage = 100
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (.86, .85, .82, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .32
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = ORTHO
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = (0, -20 * math.cos(rad(50)), 20 * math.sin(rad(50))); co.rotation_euler = (rad(40), 0, 0)
    # 조명: 아이템 렌더와 같은 방향(화면 왼쪽 위 따뜻한 주광 + 오른쪽 앞 보조광 + 뒤 테두리광)
    def area(loc, power, size, col, tgt=(0, 0, 0)):
        bpy.ops.object.light_add(type='AREA', location=loc); L = bpy.context.object; L.data.energy = power; L.data.size = size; L.data.color = col
        L.rotation_euler = (Vector(tgt) - L.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 2.6; s.data.angle = rad(9); s.data.color = (1, .94, .84)
    s.rotation_euler = (-Vector((-3.4, 2.2, 5.2))).to_track_quat('Z', 'Y').to_euler(); s.rotation_euler = Vector((-3.4, 2.2, 5.2)).to_track_quat('Z', 'Y').to_euler()
    area((6, -7, 5), 900, 10, (.86, .9, 1))
    area((0, 9, 7), 500, 10, (1, 1, 1))
    return sc, co

def wood():
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .42; b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .25
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.12, 1.6, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; wv.inputs['Scale'].default_value = .9; wv.inputs['Distortion'].default_value = 5; wv.inputs['Detail'].default_value = 4; wv.inputs['Detail Scale'].default_value = 1.4
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; nz.inputs['Detail'].default_value = 8; nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = .7; nt.links.new(wv.outputs['Fac'], mx.inputs[0]); nt.links.new(nz.outputs['Fac'], mx.inputs[2])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = .35; e[0].color = (*C('#a8703f'), 1); e[1].position = 1.05; e[1].color = (*C('#d6a46b'), 1)
    el = e.new(.7); el.color = (*C('#c38a52'), 1)
    nt.links.new(mx.outputs['Value'], cr.inputs['Fac'])
    # 판재 이음매(가로줄 2.4 단위마다)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    dv = nt.nodes.new('ShaderNodeMath'); dv.operation = 'DIVIDE'; dv.inputs[1].default_value = 2.4; nt.links.new(sep.outputs['Y'], dv.inputs[0])
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'; nt.links.new(dv.outputs[0], fr.inputs[0])
    seam = nt.nodes.new('ShaderNodeValToRGB'); s0 = seam.color_ramp.elements; s0[0].position = .0; s0[0].color = (.45, .38, .32, 1); s0[1].position = .012; s0[1].color = (1, 1, 1, 1)
    nt.links.new(fr.outputs[0], seam.inputs['Fac'])
    mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    nt.links.new(cr.outputs['Color'], mul.inputs['A']); nt.links.new(seam.outputs['Color'], mul.inputs['B']); nt.links.new(mul.outputs['Result'], b.inputs['Base Color'])
    sc_ = nt.nodes.new('ShaderNodeTexNoise'); sc_.inputs['Scale'].default_value = 90; sc_.inputs['Detail'].default_value = 2
    nt.links.new(tc.outputs['Object'], sc_.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; nt.links.new(wv.outputs['Fac'], ad.inputs[0]); nt.links.new(sc_.outputs['Fac'], ad.inputs[1])
    nt.links.new(ad.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def border(sc, x0, y0, x1, y1):
    """무대 좌표 영역만 렌더(잘라서 저장) — 결과 이미지의 위치는 그대로 무대 좌표와 맞음"""
    sc.render.use_border = True; sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x = x0 / SW, x1 / SW
    sc.render.border_min_y, sc.render.border_max_y = 1 - y1 / SH, 1 - y0 / SH

def render(sc, name):
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)

meta = {}
mp = os.path.join(OUT, 'scene_meta.json')
if os.path.exists(mp): meta = json.load(open(mp))

# ======================= 책상(배경) =======================
if 'desk' in PARTS:
    sc, co = scene(); sc.render.film_transparent = False
    bpy.ops.mesh.primitive_plane_add(size=1); d = bpy.context.object; d.scale = (16, 14, 1); d.data.materials.append(wood())
    # 뒤쪽 칸막이(사무실 배경 한 줄)
    box(16, .3, 3, FABRIC('#7d8796'), (0, 5.2, 1.5)); box(16, .34, .12, M(C('#c9ccd1'), .35, .6), (0, 5.2, 3.0))
    # 왼쪽 위: 탁상 스탠드(받침·기둥) — 화면 모서리에 걸쳐 일부만 보임
    cyl(.62, .14, M(C('#2b2d33'), .3, coat=.4), (-5.25, 3.05, .07), bev=.04); cyl(.09, 2.2, STEEL(), (-5.25, 3.05, 1.2))
    tube([(-5.25, 3.05, 2.3), (-4.6, 2.9, 3.1), (-4.0, 2.7, 3.3)], .07, STEEL())
    cyl(.5, .6, M(C('#2b2d33'), .3, coat=.4), (-3.85, 2.65, 3.15), (25, 0, -20), r2=.18)
    # 오른쪽 위: 작은 화분
    cyl(.62, .8, M(C('#c06a46'), .6), (5.35, 3.15, .4), bev=.04, r2=.5); cyl(.56, .05, M(C('#3d2a1e'), .95), (5.35, 3.15, .8))
    for i in range(9):
        a = i * 2.399; r_ = .15 + .07 * i
        sph(.42, M(C('#3f8a4e' if i % 2 else '#56a35f'), .55, sss=.1), (5.35 + math.cos(a) * r_, 3.15 + math.sin(a) * r_ * .8, 1.05 + .05 * (i % 3)), (1, .5, .18), (0, 0, math.degrees(a)))
    # 왼쪽 가장자리: 서류철 두 권(반쯤 화면 밖)
    rrect(2.4, 3.2, .16, .06, M(C('#3c6fbd'), .5), (-6.3, .4, 0), (0, 0, 8), bev=.02); rrect(2.4, 3.2, .16, .06, M(C('#e8b54a'), .5), (-6.0, .2, .16), (0, 0, -4), bev=.02)
    rrect(2.2, 3.0, .06, .02, P('doc_minutes', .85), (-5.95, .25, .32), (0, 0, -4))
    # 오른쪽 가장자리: 메모지 · 머그잔(반쯤 화면 밖)
    for i in range(6): rrect(1.4, 1.4, .03, .02, M(C('#f7d96a'), .7), (6.0, .1, i * .03), (0, 0, 14))
    cyl(.55, 1.0, M(C('#e9e4da'), .2, coat=.5), (6.05, -1.75, .5), bev=.04); cyl(.48, .03, M(C('#3a2416'), .1, coat=.6), (6.05, -1.75, .92))
    # 가방과 서랍 사이: 펜꽂이
    cyl(.42, 1.1, M(C('#3a3f48'), .4, .5), (-.05, -2.4, .55), bev=.03); cyl(.36, .02, M(C('#111111'), .9), (-.05, -2.4, 1.1))
    for i, (col, dx, dy) in enumerate([('#22356b', -.15, .05), ('#d42e2e', .12, .1), ('#f2c230', .02, -.12), ('#1b1b1b', .18, -.08)]):
        cyl(.05, 1.4, M(C(col), .35), (-.05 + dx, -2.4 + dy, 1.4), (dy * 40, -dx * 40, 0))
    border(sc, 0, 0, SW, SH); sc.render.use_border = False; sc.cycles.samples = 64
    render(sc, 'desk')

# ======================= 내 가방 =======================
def build_bag():
    bx, by = BAG; W_, Dd, H_ = 4.2, 1.3, 2.6
    lea = LEATHER('#8a4c27'); lea2 = LEATHER('#74401f'); lin = FABRIC('#5e4838'); pocket = FABRIC('#7d6550'); brass = M(C('#c9a04e'), .28, 1.)
    stitch = M(C('#e7cf9f'), .6)
    body = soft(W_, Dd, H_, lea, (bx, by, H_ / 2), r=.16)
    # 속 공간: 위에서 파낸 구멍(안감 재질)
    cut = rrect(W_ - .3, Dd - .3, 3, .12, lin, (bx, by, H_ - .7)); cut.hide_render = True; cut.hide_viewport = False
    md = body.modifiers.new('hole', 'BOOLEAN'); md.object = cut; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; md.material_mode = 'TRANSFER'
    rrect(W_ - .36, .06, 1.3, .03, pocket, (bx, by + Dd / 2 - .2, H_ - 1.6))          # 안쪽 포켓
    for s in (-1, 1): box(W_ - .3, .05, .04, STEEL(), (bx, by + s * (Dd / 2 - .17), H_ - .02))   # 입구 금속 지퍼
    box(.12, .08, .16, brass, (bx + 1.2, by - Dd / 2 + .15, H_ - .1))
    # 앞주머니 + 박음질 + 잠금 받침
    fp = rrect(W_ - .7, 1.05, .07, .1, lea2, (0, 0, 0), bev=.025); fp.data.transform(Matrix.Rotation(rad(90), 4, 'X')); fp.location = (bx, by - Dd / 2 + .02, .8)
    for z in (.33, 1.22): tube([(bx - W_ / 2 + .45, by - Dd / 2 - .06, z), (bx + W_ / 2 - .45, by - Dd / 2 - .06, z)], .012, stitch)
    rc = rrect(.5, .34, .08, .06, brass, bev=.02); rc.data.transform(Matrix.Rotation(rad(90), 4, 'X')); rc.location = (bx, by - Dd / 2 - .04, 1.1)
    # 옆 주름(거셋)과 테두리 파이핑
    for s in (-1, 1): box(.1, Dd * .7, H_ - .3, lea2, (bx + s * (W_ / 2 - .02), by, H_ / 2), bev=.04)
    rim = M(C('#4e2a16'), .45)
    tube([(bx - W_ / 2 + .1, by - Dd / 2 + .06, H_ - .02), (bx + W_ / 2 - .1, by - Dd / 2 + .06, H_ - .02)], .035, rim)
    tube([(bx - W_ / 2 + .1, by + Dd / 2 - .06, H_ - .02), (bx + W_ / 2 - .1, by + Dd / 2 - .06, H_ - .02)], .035, rim)
    tube([(bx - W_ / 2 + .12, by - Dd / 2 - .01, .06), (bx + W_ / 2 - .12, by - Dd / 2 - .01, .06)], .04, rim)
    # 덮개(뒤쪽 위 모서리 경첩) = 윗판 + 앞으로 내려오는 판 + 손잡이 + 버클 + 박음질
    hinge = bpy.data.objects.new('bag_flap', None); bpy.context.collection.objects.link(hinge); hinge.location = (bx, by + Dd / 2 - .05, H_ + .04)
    parts = []
    parts.append(rrect(W_ + .08, Dd + .02, .08, .14, lea2, (bx, by - .01, H_), bev=.03))
    parts.append(rrect(W_ + .08, .08, 1.15, .14, lea2, (bx, by - Dd / 2 - .06, H_ - 1.1), bev=.03))
    parts.append(rrect(.36, .1, .7, .05, lea, (bx, by - Dd / 2 - .12, H_ - 1.15), bev=.02))
    parts.append(rrect(.44, .06, .3, .05, brass, (bx, by - Dd / 2 - .17, H_ - 1.15), bev=.02))
    parts.append(box(.08, .07, .18, M(C('#5b3a14'), .3, 1.), (bx, by - Dd / 2 - .21, H_ - 1.0)))
    parts.append(tube([(bx - .9, by + .1, H_ + .08), (bx - .75, by + .1, H_ + .75), (bx + .75, by + .1, H_ + .75), (bx + .9, by + .1, H_ + .08)], .08, lea))
    for s in (-1, 1): parts.append(ring(.12, .07, .05, brass, (bx + s * .9, by + .1, H_ + .08)))
    for y in (by - Dd / 2 + .1, by + Dd / 2 - .12):
        parts.append(tube([(bx - W_ / 2 + .12, y, H_ + .085), (bx + W_ / 2 - .12, y, H_ + .085)], .012, stitch))
    parts.append(tube([(bx - W_ / 2 + .1, by - Dd / 2 - .11, H_ - 1.0), (bx + W_ / 2 - .1, by - Dd / 2 - .11, H_ - 1.0)], .012, stitch))
    bpy.context.view_layer.update()
    for o in parts: o.parent = hinge; o.matrix_parent_inverse = Matrix.Translation(hinge.location).inverted()
    return hinge, body, cut

def build_drawer():
    dx, dy = DRW; W_, Dd, H_ = 4.3, 2.2, 1.9
    metal = M(C('#5c626b'), .38, .55, bump=.02, bscale=300); dark = M(C('#22252a'), .6); steel = STEEL(); inner = M(C('#3c4048'), .55, .3)
    # 본체(위 서랍 칸은 비어 있음)
    body = rrect(W_, Dd, H_, .08, metal, (dx, dy, 0), bev=.05)
    gap = box(W_ - .3, Dd + .2, .9, dark, (dx, dy - .05, 1.42)); gap.hide_render = True
    md = body.modifiers.new('slot', 'BOOLEAN'); md.object = gap; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    box(W_ - .3, Dd - .2, .02, dark, (dx, dy + .1, .98)); box(.04, Dd - .2, .88, dark, (dx - W_ / 2 + .17, dy + .1, 1.42)); box(.04, Dd - .2, .88, dark, (dx + W_ / 2 - .17, dy + .1, 1.42))
    # 아래 서랍(고정 장식)
    lo = rrect(W_ - .3, .78, .06, .05, metal, bev=.02); lo.data.transform(Matrix.Rotation(rad(90), 4, 'X')); lo.location = (dx, dy - Dd / 2 + .02, .12 + .39)
    box(1.2, .14, .1, steel, (dx, dy - Dd / 2 - .08, .55), bev=.03)
    # 잠금장치
    cyl(.09, .06, steel, (dx + W_ / 2 - .4, dy - Dd / 2 - .02, 1.75), (90, 0, 0)); box(.025, .07, .08, M(C('#111111'), .5), (dx + W_ / 2 - .4, dy - Dd / 2 - .06, 1.75))
    # 위 서랍(앞으로 미끄러짐): 바닥·옆벽·뒤벽·앞판·손잡이·명찰·레일·서류 칸막이
    tray = bpy.data.objects.new('drawer_sliding_tray', None); bpy.context.collection.objects.link(tray); tray.location = (dx, dy, 0)
    T, ps = [], []
    tw, td, th, tz = W_ - .4, Dd - .25, .72, 1.02
    ps.append(box(tw, td, .04, inner, (dx, dy + .05, tz)))
    for s in (-1, 1): ps.append(box(.04, td, th, inner, (dx + s * tw / 2, dy + .05, tz + th / 2)))
    ps.append(box(tw, .04, th, inner, (dx, dy + .05 + td / 2, tz + th / 2)))
    ps.append(rrect(W_ - .32, .86, .1, .05, metal, bev=.03))
    ps[-1].data.transform(Matrix.Rotation(rad(90), 4, 'X')); ps[-1].location = (dx, dy - td / 2 + .05 - .04, tz + .41)
    ps.append(box(1.4, .16, .12, steel, (dx + .4, dy - td / 2 - .12, tz + .42), bev=.04))
    ps.append(rrect(.9, .32, .04, .03, steel))
    ps[-1].data.transform(Matrix.Rotation(rad(90), 4, 'X')); ps[-1].location = (dx - 1.35, dy - td / 2 - .05, tz + .42)
    ps.append(rrect(.8, .2, .03, .02, P('logo_strip_w', .5)))
    ps[-1].rotation_euler = (rad(90), 0, 0); ps[-1].location = (dx - 1.35, dy - td / 2 - .08, tz + .42)
    for s in (-1, 1): ps.append(box(.06, td, .06, steel, (dx + s * (tw / 2 + .06), dy + .05, tz + .4)))
    for i, col in enumerate(['#3c6fbd', '#e8b54a', '#c0503c']):
        yy = dy + .45 + i * .22
        ps.append(box(tw - .2, .03, .55, M(C('#d9c9a4'), .85), (dx, yy, tz + .3)))
        ps.append(box(.5, .04, .16, M(C(col), .5), (dx - 1.2 + i * 1.1, yy, tz + .64)))
    bpy.context.view_layer.update()
    for o in ps: o.parent = tray; o.matrix_parent_inverse = Matrix.Translation(tray.location).inverted()
    return tray, body

def catcher():
    bpy.ops.mesh.primitive_plane_add(size=30); fl = bpy.context.object; fl.is_shadow_catcher = True; return fl

def crop_box(pts, pad=14):
    xs = [to_stage(p)[0] for p in pts]; ys = [to_stage(p)[1] for p in pts]
    return [max(0, min(xs) - pad), max(0, min(ys) - pad), min(SW, max(xs) + pad), min(SH, max(ys) + pad)]

if 'bag' in PARTS:
    sc, co = scene(); sc.render.film_transparent = True; catcher(); hinge, body, cut = build_bag()
    bx, by = BAG
    box_ = crop_box([(bx - 2.3, by - .9, 0), (bx + 2.3, by - .9, 0), (bx - 2.3, by + .7, 4.2), (bx + 2.3, by + .7, 4.2), (bx - 2.3, by - 1.4, 4.4), (bx + 2.6, by - 1.5, 0)], 10)
    box_ = [round(v) for v in box_]; border(sc, *box_)
    for f in range(FRAMES):
        t = f / (FRAMES - 1); e = 1 - (1 - t) ** 2
        hinge.rotation_euler = (rad(-96 * e), 0, 0); render(sc, 'bag_%d' % f)
    lip = to_stage((bx, by - 1.3 / 2 + .15, 2.6))[1]
    meta['bag'] = {'box': box_, 'lip': round(lip, 1), 'open': [round(v, 1) for v in (to_stage((bx - 1.9, 0, 0))[0], to_stage((bx, by + .5, 2.6))[1], to_stage((bx + 1.9, 0, 0))[0], lip)]}
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'pack_bag.blend'))

if 'drawer' in PARTS:
    sc, co = scene(); sc.render.film_transparent = True; catcher(); tray, body = build_drawer()
    dx, dy = DRW; SLIDE = 1.0
    box_ = crop_box([(dx - 2.3, dy - 1.2 - SLIDE - .3, 0), (dx + 2.3, dy - 1.2 - SLIDE - .3, 0), (dx - 2.3, dy + 1.2, 2.0), (dx + 2.3, dy + 1.2, 2.0)], 10)
    box_ = [round(v) for v in box_]; box_[3] = SH; border(sc, *box_)
    for f in range(FRAMES):
        t = f / (FRAMES - 1); e = 1 - (1 - t) ** 2
        tray.location = (dx, dy - SLIDE * e, 0); render(sc, 'drawer_%d' % f)
    td = 2.2 - .25
    front_top = to_stage((dx, dy - SLIDE - td / 2 + .01, 1.02 + .84))[1]
    meta['drawer'] = {'box': box_, 'lip': round(front_top, 1), 'open': [round(v, 1) for v in (to_stage((dx - 1.9, 0, 0))[0], to_stage((dx, dy - 1.1, 1.9))[1], to_stage((dx + 1.9, 0, 0))[0], front_top)]}
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'pack_drawer.blend'))

json.dump(meta, open(mp, 'w'), indent=1)
print('SCENE_DONE', json.dumps(meta))
