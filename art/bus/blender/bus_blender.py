# 퇴근 버스(bus) — Blender 원본: 시내버스 15종(옆모습 정투영 · 4° 내려다봄)
#   차 한 대 = 레이어 4장(같은 틀 · 같은 좌표):
#     body   : 차체 껍데기(창 · 문 구멍 뚫림, 창은 반투명 유리) · 전광판 판 · 범퍼 · 거울 · 등 렌즈 · 지붕 장비
#     inside : 차 안(바닥 · 좌석 · 손잡이 · 기둥 · 계단 · 천장 조명 · 반대편 창 · 바퀴집) — 게임이 승객 · 캐릭터를 이 위에 그림
#     doors  : 출입문 문짝만(게임이 접거나 밀어서 염)
#     wheel  : 바퀴 하나(게임이 이동 거리만큼 돌려 그림)
#   meta_bus_XX.json: 바퀴 중심 · 문짝 칸 · 전광판 칸 · 등 위치 · 창 칸 · 카드 단말기 위치(도트 좌표)
# 실행: blender -b --python bus_blender.py -- <출력폴더> [BUS_01 ...]
import bpy, bmesh, math, sys, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'v28'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(HERE, 'render'); ONLY = set(ARGS[1:])
sys.argv = [sys.argv[0]]
import mosq_blender as B
from mosq_blender import M, HOLD, box, cyl, ell, tube, prim, smooth, C, link
import bus_models as BM
B.TEX = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True); rad = math.radians
PPM, W, S, ELEV = BM.PPM, BM.W, 4, 4.0
SPP = int(os.environ.get('BUS_SPP', 32)); LK = float(os.environ.get('BUS_LK', 1)); SAVE_BLEND = os.environ.get('BUS_SAVE_BLEND')
YN = -W / 2                                   # 카메라 쪽 옆면

def AGLASS(col, a=.34, rough=.06): return M(col, rough, coat=.8, alpha=a)
def EM(col, k=3.):
    m = bpy.data.materials.new('em'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*C(col), 1); e.inputs['Strength'].default_value = k
    nt.links.new(e.outputs[0], o.inputs['Surface']); return m

def LIVERY(m):
    mat = bpy.data.materials.new('liv'); mat.use_nodes = True; nt = mat.node_tree; b = nt.nodes['Principled BSDF']
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sep.inputs[0])
    dx = nt.nodes.new('ShaderNodeMath'); dx.operation = 'DIVIDE'; dx.inputs[1].default_value = m['L']; nt.links.new(sep.outputs['X'], dx.inputs[0])
    dz = nt.nodes.new('ShaderNodeMath'); dz.operation = 'DIVIDE'; dz.inputs[1].default_value = m['H'] + .1; nt.links.new(sep.outputs['Z'], dz.inputs[0])
    cb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(dx.outputs[0], cb.inputs['X']); nt.links.new(dz.outputs[0], cb.inputs['Y'])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(B.TEX, 'livery_%s.png' % m['id'])); t.extension = 'EXTEND'
    nt.links.new(cb.outputs[0], t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .38; b.inputs['Coat Weight'].default_value = .3; return mat

def prism(pts, y0, y1, mat, name='p'):
    """옆모습 다각형(x, z)을 y0 → y1로 밀어낸 덩어리"""
    bm = bmesh.new(); vs = [bm.verts.new((x, y0, z)) for x, z in pts]; f = bm.faces.new(vs)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in ex['geom'] if isinstance(g, bmesh.types.BMVert)]: v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me))
    if mat: o.data.materials.append(mat)
    return o
def bx(x0, x1, y0, y1, z0, z1, mat, bev=0., name='b'):
    o = box(x1 - x0, y1 - y0, z1 - z0, mat, ((x0 + x1) / 2, (y0 + y1) / 2, z0), bev); o.name = name; return o

def profile(m):
    L, H, g = m['L'], m['H'], m['gc']; f = m['front']
    if f == 'modern':  return [(0, g), (L, g), (L, H - .12), (L - .12, H), (.32, H), (.12, H - .08), (.03, H - .35), (0, H - .9)]
    if f == 'rounded': return [(0, g), (L, g), (L, H - .16), (L - .16, H), (.55, H), (.28, H - .05), (.1, H - .22), (.02, H - .6), (0, H - 1.2)]
    if f == 'retro':   return [(0, g), (L, g), (L, H - .07), (L - .07, H), (.1, H), (.01, H - .1), (0, H - .5)]
    if f == 'coach':   return [(0, g), (L, g), (L, H - .22), (L - .22, H), (.62, H), (.32, H - .1), (.1, H - .55), (.02, H - 1.3), (0, 1.25)]
    if f == 'mini':    return [(0, g), (L, g), (L, H - .1), (L - .1, H), (.42, H), (.2, H - .1), (.06, H - .5), (0, H - 1.0)]
    raise KeyError(f)

def door_bottom(m): return m['gc'] - .05
def floor_z(m): return m['gc'] + .06 if m['floor'] == 'low' else m['gc'] + .62

def build(m):
    """차 한 대를 만들고 레이어별 물체 목록을 돌려줌"""
    L, H, g, r = m['L'], m['H'], m['gc'], m['r']; z0, z1 = m['win']; P = m['paint']
    G = {'body': [], 'inside': [], 'doors': [], 'wheel': [], 'cut': []}
    rubber = M('#17181c', .75); dark = M('#25272d', .45); chrome = M('#c9ced6', .25, .9); black = M('#0d0e11', .35, coat=.4)
    # --- 자르개(창 · 문 · 바퀴 구멍) ---
    cutc = bpy.data.collections.new('cut'); bpy.context.scene.collection.children.link(cutc)
    def cutter(o): bpy.context.collection.objects.unlink(o); cutc.objects.link(o); o.hide_render = True; o.display_type = 'WIRE'; G['cut'].append(o); return o
    gas = M('#141519', .7)
    for (xa, za, xb, zb) in BM.windows(m): cutter(bx(xa, xb, YN - .4, YN + .3, za, zb, gas, name='cw'))
    for d in m['doors']: cutter(bx(d['x0'], d['x1'], YN - .4, YN + .3, door_bottom(m) - .3, z1 + .02, gas, name='cd'))
    for ax in (m['fa'], m['ra']):
        a = cyl(r + .08, 1.0, gas, (ax, YN + .1, r), (90, 0, 0), v=48); a.location = (ax, YN + .1, r); cutter(a)
        cutter(bx(ax - r - .08, ax + r + .08, YN - .4, YN + .6, -.5, r, gas, name='ca'))
    # --- 차체 껍데기 ---
    liv = LIVERY(m); inner = M('#bfb6a4', .8)
    sh = prism(profile(m), YN, -YN, liv, 'shell'); sh.data.materials.append(inner)
    bv = sh.modifiers.new('bv', 'BEVEL'); bv.width = .07; bv.segments = 3; bv.limit_method = 'ANGLE'
    so = sh.modifiers.new('so', 'SOLIDIFY'); so.thickness = .06; so.offset = -1; so.material_offset = 1; so.use_even_offset = True
    bo = sh.modifiers.new('bo', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.operand_type = 'COLLECTION'; bo.collection = cutc; bo.solver = 'EXACT'
    try: bo.material_mode = 'TRANSFER'
    except Exception: pass
    smooth(sh); G['body'].append(sh)
    # 창 유리 · 전광판 판 · 범퍼 · 거울 · 등
    for (xa, za, xb, zb) in BM.windows(m): G['body'].append(bx(xa - .01, xb + .01, YN + .015, YN + .03, za - .01, zb + .01, AGLASS('#7d9cc2', .3), name='glass'))
    lx0, lz0, lx1, lz1 = m['led_box']
    G['body'] += [bx(lx0 - .05, lx1 + .05, YN - .012, YN + .01, lz0 - .05, lz1 + .05, M('#3a3d45', .35, .6), name='ledframe'),
                  bx(lx0, lx1, YN - .02, YN + .0, lz0, lz1, M('#060607', .55), name='led')]
    G['body'] += [bx(-.07, .38, YN - .02, -YN + .02, g - .04, g + .36, dark, .03, 'bumper'), bx(L - .38, L + .07, YN - .02, -YN + .02, g - .04, g + .34, dark, .03, 'bumper')]
    G['body'].append(bx(-.08, -.04, YN - .02, YN + .5, g + .02, g + .06, chrome, name='step'))
    # 토끼 귀 거울
    mz = H - .32 if m['front'] != 'coach' else H - .45
    G['body'].append(tube([(.12, YN + .05, mz), (-.28, YN - .04, mz + .12), (-.42, YN - .05, mz - .08)], .022, black))
    G['body'].append(ell(.07, .05, .2, black, (-.44, YN - .06, mz - .3)))
    G['body'].append(ell(.055, .02, .16, M('#9fb9d8', .1, .8), (-.44, YN - .1, mz - .3)))
    # 전조등 · 후미등 · 방향지시등 · 옆 표시등
    hz = g + .26
    G['body'] += [bx(-.05, .12, YN + .06, YN + .55, hz, hz + .16, EM('#fff3cf', 4.), .01, 'head'), bx(-.04, .1, YN + .06, YN + .3, hz + .2, hz + .3, EM('#ffb02e', .8), .01, 'indf'),
                  bx(L - .1, L + .04, YN + .05, YN + .3, .78, 1.5, M('#8b1d1d', .25, coat=.8, emit=.4), .01, 'tail'), bx(L - .1, L + .04, YN + .05, YN + .3, 1.54, 1.7, EM('#ff9a1e', .6), .01, 'indr')]
    for x in [m['fa'] + r + .35, m['ra'] - r - .35, L - .5] + ([3.6] if L > 9 else []):
        if not any(d['x0'] - .1 < x < d['x1'] + .1 for d in m['doors']): G['body'].append(bx(x - .05, x + .05, YN - .015, YN + .01, g + .07, g + .12, EM('#ffa62a', 1.2), name='marker'))
    # 지붕 장비
    rf = m['roof']
    if rf == 'ac': G['body'] += [bx(L * .42, L * .74, -.8, .8, H - .02, H + .24, M('#dfe3e8', .35), .06, 'ac'), bx(L * .45, L * .71, -.6, .6, H + .22, H + .26, M('#b9bfc7', .4), .02, 'ac2')]
    elif rf == 'battery': G['body'] += [bx(1.6, L - 1.4, -1.0, 1.0, H - .02, H + .3, M('#e4e8ec', .3), .08, 'bat'), bx(1.8, L - 1.6, -.8, .8, H + .28, H + .31, M('#b5bcc4', .4), .02, 'bat2')]
    elif rf == 'h2':
        G['body'].append(bx(.9, 5.6, -1.05, 1.05, H - .02, H + .4, M('#e7eceb', .3), .14, 'h2'))
        for y in (-.5, .5): c = cyl(.17, 4.4, M('#c8d0d0', .3, .7), (3.25, y, H + .22), (0, 90, 0), v=24); c.location = (3.25, y, H + .22); G['body'].append(c)
        G['body'].append(bx(L * .62, L * .86, -.7, .7, H - .02, H + .2, M('#dfe3e8', .35), .05, 'ac'))
    elif rf == 'coach': G['body'] += [bx(1.2, L - .6, -1.0, 1.0, H - .02, H + .1, M(P['roof'], .3, coat=.4), .05, 'fair')]
    else:
        for x in (2.2, 5.0, 7.8): G['body'].append(bx(x, x + .7, -.4, .4, H - .02, H + .12, M('#c7c2b0', .5), .03, 'vent'))
    # --- 문짝 ---
    leaves = []
    for di, d in enumerate(m['doors']):
        n = 1 if d['type'] == 'single' else 2; wd = (d['x1'] - d['x0']) / n
        for k in range(n):
            xa, xb = d['x0'] + k * wd + .01, d['x0'] + (k + 1) * wd - .01; za, zb = door_bottom(m) + .07, z1 + .0
            fr = M('#1a1c22', .4, coat=.4) if m['kind'] != 'coach' else liv
            parts = [bx(xa, xb, YN + .01, YN + .04, za, za + .1, fr, name='lf'), bx(xa, xb, YN + .01, YN + .04, zb - .07, zb, fr, name='lf'),
                     bx(xa, xa + .06, YN + .01, YN + .04, za, zb, fr, name='lf'), bx(xb - .06, xb, YN + .01, YN + .04, za, zb, fr, name='lf'),
                     bx(xa + .06, xb - .06, YN + .02, YN + .03, za + .1, zb - .07, M('#5d7c9e', .12, coat=.35, alpha=.36), name='lglass')]
            if m['floor'] == 'high' or d['type'] == 'fold': parts.append(bx(xa, xb, YN + .01, YN + .045, za + .9, za + .97, fr, name='lf'))
            parts.append(bx((xa + xb) / 2 - .015 if n == 1 else (xb - .09 if k == 0 else xa + .06), (xa + xb) / 2 + .015 if n == 1 else (xb - .06 if k == 0 else xa + .09), YN - .01, YN + .01, za + .8, za + 1.3, chrome, name='lh'))
            G['doors'] += parts; leaves.append(dict(door=di, k=k, n=n, x0=xa, x1=xb, z0=za, z1=zb, type=d['type']))
    # --- 차 안 ---
    fz = floor_z(m); cz = H - .2
    G['inside'].append(bx(.15, L - .2, YN + .06, -YN - .06, fz - .06, fz, M('#5b5f66', .8), name='floor'))
    G['inside'].append(bx(.15, L - .2, -YN - .1, -YN - .06, fz, cz, inner, name='farwall'))
    for (xa, za, xb, zb) in BM.windows(m): G['inside'].append(bx(xa, xb, -YN - .12, -YN - .1, za + .05, zb, M('#1f2840', .2, coat=.6), name='farwin'))
    G['inside'].append(bx(.15, L - .2, YN + .06, -YN - .06, cz, cz + .04, M('#ece8de', .6), name='ceil'))
    for y in (YN + .55, -YN - .55): G['inside'].append(bx(.6, L - .6, y - .08, y + .08, cz - .03, cz, EM('#fff1d4', 2.5), name='lamp'))
    if m['floor'] == 'high':
        for d in m['doors']:
            for s in range(3):
                zt = door_bottom(m) + .05 + (fz - door_bottom(m)) * (s + 1) / 3
                G['inside'].append(bx(d['x0'], d['x1'], YN + .06 + s * .22, YN + .3 + s * .22, door_bottom(m), zt, M('#6a6e75', .75), name='stair'))
                G['inside'].append(bx(d['x0'], d['x1'], YN + .06 + s * .22, YN + .1 + s * .22, zt - .02, zt, M('#e3b23c', .5), name='nose'))
    seatc = '#2f55a8' if m['kind'] not in ('coach', 'retro') else ('#7a2f2f' if m['kind'] == 'retro' else '#3a3e4c')
    if m['id'] == 'BUS_15': seatc = '#24346e'
    x = m['doors'][0]['x1'] + .45
    while x < L - .5:
        if not any(d['x0'] - .3 < x < d['x1'] + .2 for d in m['doors']):
            for y in (YN + .45, -YN - .6):
                G['inside'].append(bx(x - .22, x + .22, y - .2, y + .2, fz + .42, fz + .5, M(seatc, .8), .03, 'seat'))
                G['inside'].append(bx(x + .14, x + .24, y - .2, y + .2, fz + .45, fz + (1.15 if m['kind'] == 'coach' else .98), M(seatc, .8), .03, 'back'))
        x += .82
    yel = M('#f2b630', .35, .3)
    for d in m['doors']:
        for xx in (d['x0'] + .05, d['x1'] - .05):
            c = cyl(.025, cz - fz, yel, (xx, YN + .3, fz)); G['inside'].append(c)
    G['inside'].append(tube([(.6, YN + .5, cz - .22), (L - .6, YN + .5, cz - .22)], .022, chrome))
    xx = .9
    while xx < L - .8:
        G['inside'].append(tube([(xx, YN + .5, cz - .22), (xx, YN + .5, cz - .45)], .01, M('#d9dde2', .5))); G['inside'].append(ell(.05, .015, .06, M('#f2f2f2', .4), (xx, YN + .5, cz - .5)))
        xx += .55
    # 카드 단말기(앞문 안쪽)
    d0 = m['doors'][0]; card = (d0['x1'] - .14, YN + .32, fz + 1.0)
    G['inside'].append(bx(card[0] - .07, card[0] + .07, YN + .28, YN + .4, card[2] - .15, card[2] + .1, M('#2c2f36', .45), .01, 'card'))
    G['inside'].append(bx(card[0] - .05, card[0] + .05, YN + .27, YN + .28, card[2] - .02, card[2] + .07, EM('#58ff8a', 1.4), name='cardscr'))
    # 운전석(앞쪽 반대편) · 계기판
    G['inside'].append(bx(.15, .55, -YN - .9, -YN - .2, fz + .2, fz + 1.05, M('#26282e', .5), .04, 'dash'))
    G['inside'].append(bx(.7, 1.1, -YN - .8, -YN - .3, fz + .4, fz + 1.3, M('#30333a', .7), .04, 'dseat'))
    # 바퀴집(바퀴 뒤 어두운 안쪽)
    for ax in (m['fa'], m['ra']):
        c = cyl(r + .09, .5, M('#0c0c0f', .9), (ax, YN + .45, r), (90, 0, 0), v=40); c.location = (ax, YN + .45, r); G['inside'].append(c)
    # --- 바퀴 ---
    G['wheel'] += wheel(m, m['fa'])
    return G, leaves, card

def wheel(m, ax):
    r = m['r']; st = m['wheel']; out = []; yc = YN + .2; yo = YN + .04
    rub = M('#1a1b1f', .8); out.append(cyl(r, .3, rub, (ax, yc, r), (90, 0, 0), v=64)); out[-1].location = (ax, yc, r)
    t = B.torus(r * .9, r * .1, M('#232429', .7), (ax, yo + .02, r), (90, 0, 0)); out.append(t)
    rimc = {'steel': '#c9ced4', 'alloy': '#d7dbe0', 'black': '#26282d', 'white': '#eeeeea'}[st]
    rim = cyl(r * .66, .04, M(rimc, .3, .7 if st != 'black' else .2), (ax, yo, r), (90, 0, 0), v=48); rim.location = (ax, yo, r); out.append(rim)
    hub = cyl(r * .27, .06, M('#9aa0a8' if st != 'black' else '#d8d8d2', .3, .8), (ax, yo - .02, r), (90, 0, 0), v=32); hub.location = (ax, yo - .02, r); out.append(hub)
    nb = 8 if st != 'alloy' else 5
    for k in range(nb):
        a = 2 * math.pi * k / nb
        if st == 'alloy':
            s = box(.07, .02, r * .42, M('#5a5f68', .4, .6), (0, 0, 0)); s.location = (ax + math.cos(a) * r * .38, yo - .025, r + math.sin(a) * r * .38); s.rotation_euler = (0, math.pi / 2 - a, 0)
            # 바큇살 사이 구멍(어둡게)
            hole = ell(r * .12, .01, r * .07, M('#15161a', .8), (ax + math.cos(a + math.pi / nb) * r * .46, yo - .025, r + math.sin(a + math.pi / nb) * r * .46), (0, -math.degrees(a + math.pi / nb) + 90, 0))
            out += [s, hole]
        else:
            hole = ell(r * .07, .012, r * .1, M('#16171b', .8), (ax + math.cos(a) * r * .47, yo - .025, r + math.sin(a) * r * .47), (0, -math.degrees(a) + 90, 0)); out.append(hole)
            nut = cyl(r * .035, .03, M('#e6e8eb', .3, .9), (ax + math.cos(a + .39) * r * .18, yo - .05, r + math.sin(a + .39) * r * .18), (90, 0, 0), v=8)
            nut.location = (ax + math.cos(a + .39) * r * .18, yo - .05, r + math.sin(a + .39) * r * .18); out.append(nut)
    out.append(cyl(r * .1, .04, M('#3a3d44', .3, .8), (ax, yo - .07, r), (90, 0, 0), v=16)); out[-1].location = (ax, yo - .07, r)
    return out

def lights_night(m):
    sc = bpy.context.scene; w = sc.world; w.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#4a4670'), 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .55
    bpy.ops.object.light_add(type='AREA', location=(m['L'] * .35, -4.5, 9)); a = bpy.context.object; a.data.energy = LK * 2400; a.data.size = 6; a.data.color = (1, .87, .7)
    a.rotation_euler = (Vector((m['L'] * .45, 0, 1.2)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(-3, -5, 4)); f = bpy.context.object; f.data.energy = LK * 500; f.data.size = 3; f.data.color = (1, .8, .6)
    f.rotation_euler = (Vector((2, 0, 1.2)) - f.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='SUN'); s = bpy.context.object; s.data.energy = 1.1; s.data.angle = rad(8); s.data.color = (.7, .72, 1)
    s.rotation_euler = (Vector((0, 0, 0)) - Vector((.6, -.5, 1.8))).to_track_quat('-Z', 'Y').to_euler()
    for k in range(4):
        bpy.ops.object.light_add(type='POINT', location=(1 + k * (m['L'] - 2) / 3, 0, m['H'] - .5)); p = bpy.context.object; p.data.energy = 55; p.data.shadow_soft_size = .4; p.data.color = (1, .93, .8)

def camera(sc, x0, x1, v0, v1):
    """x0~x1(m) · 투영 세로 v0~v1(m)를 담는 정투영 카메라. 1 도트 = 1/PPM m, 렌더는 S배"""
    w = int(math.ceil((x1 - x0) * PPM)) + 2; h = int(math.ceil((v1 - v0) * PPM)) + 2
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h) / PPM
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    e = rad(ELEV); d = 30; cx = x0 + (w / 2 - 1) / PPM; vz = v1 - (h / 2 - 1) / PPM
    co.location = (cx, -d * math.cos(e), vz / math.cos(e) + d * math.sin(e)); co.rotation_euler = (rad(90 - ELEV), 0, 0)
    cam.clip_end = 80; sc.render.resolution_x, sc.render.resolution_y = w * S, h * S; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update(); return co, w, h
def vproj(y, z): e = rad(ELEV); return y * math.sin(e) + z * math.cos(e)
def proj(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x * sc.render.resolution_x / S, 2), round((1 - v.y) * sc.render.resolution_y / S, 2)]

def show(G, keys):
    for k, objs in G.items():
        if k == 'cut': continue
        for o in objs: o.hide_render = k not in keys

def render_bus(m):
    sc = B.reset(SPP); sc.cycles.film_transparent_glass = True
    G, leaves, card = build(m); lights_night(m)
    top = m['H'] + (.45 if m['roof'] == 'h2' else .35)
    co, w, h = camera(sc, -.62, m['L'] + .14, vproj(YN, -.02), vproj(-YN, top))
    P = lambda p: proj(sc, co, p)
    meta = dict(id=m['id'], name=m['name'], w=w, h=h, L=m['L'], electric=m['electric'], kind=m['kind'],
                front=P((0, YN, m['gc']))[0], ground=P((0, YN + .2, 0))[1], body_bottom=P((0, YN, m['gc']))[1],
                wheels=[P((ax, YN, m['r'])) for ax in (m['fa'], m['ra'])], wr=round(m['r'] * PPM, 2),
                led=dict(zip(('x', 'y'), P((m['led_box'][0], YN, m['led_box'][3])))), led_color=m['led'],
                head=P((-.05, YN + .3, m['gc'] + .34)), indf=P((-.04, YN + .2, m['gc'] + .51)), tail=[P((m['L'] + .04, YN + .15, 1.5)), P((m['L'] + .04, YN + .15, .78))],
                indr=P((m['L'] + .04, YN + .15, 1.62)), markers=[], card=P(card), floor=P((0, YN, floor_z(m)))[1],
                windows=[P((xa, YN, zb)) + P((xb, YN, za)) for (xa, za, xb, zb) in BM.windows(m)],
                doors=[P((d['x0'], YN, m['win'][1])) + P((d['x1'], YN, door_bottom(m))) for d in m['doors']],
                leaves=[dict(door=l['door'], k=l['k'], n=l['n'], type=l['type'], r=P((l['x0'], YN, l['z1'])) + P((l['x1'], YN, l['z0']))) for l in leaves],
                driver=P((.9, -YN - .5, floor_z(m) + 1.45)), roof=P((m['L'] / 2, YN, m['H']))[1])
    meta['led']['w'] = round(BM.LED_W * PPM, 2); meta['led']['h'] = round(BM.LED_H * PPM, 2)
    if SAVE_BLEND: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, m['id'] + '.blend'))
    for tag, keys in (('body', {'body'}), ('inside', {'inside'}), ('doors', {'doors'})):
        show(G, keys)
        sh = bpy.data.objects['shell']; sh.data.materials[1] = HOLD() if tag == 'body' else M('#bfb6a4', .8)
        sh.hide_render = tag == 'doors'
        sc.render.filepath = os.path.join(OUT, '%s_%s.png' % (m['id'], tag)); bpy.ops.render.render(write_still=True)
    # 바퀴: 따로 정사각 틀
    show(G, {'wheel'}); bpy.data.objects['shell'].hide_render = True
    r = m['r']; n = int(math.ceil(2 * r * PPM)) + 4; ax = m['fa']
    sc.collection.objects.unlink(co)
    cam = bpy.data.cameras.new('wc'); cam.type = 'ORTHO'; cam.ortho_scale = n / PPM; wc = bpy.data.objects.new('wc', cam); sc.collection.objects.link(wc); sc.camera = wc
    e = rad(ELEV); vz = vproj(YN, r); wc.location = (ax, -30 * math.cos(e), vz / math.cos(e) + 30 * math.sin(e)); wc.rotation_euler = (rad(90 - ELEV), 0, 0); cam.clip_end = 80
    sc.render.resolution_x = sc.render.resolution_y = n * S; bpy.context.view_layer.update()
    meta['wheel_img'] = dict(n=n, c=proj(sc, wc, (ax, YN, r)), period=72 if m['wheel'] == 'alloy' else 45)
    sc.render.filepath = os.path.join(OUT, '%s_wheel.png' % m['id']); bpy.ops.render.render(write_still=True)
    json.dump(meta, open(os.path.join(OUT, 'meta_%s.json' % m['id']), 'w'), ensure_ascii=False, indent=1)

for m in BM.MODELS:
    if ONLY and m['id'] not in ONLY: continue
    render_bus(m); print('DONE', m['id'], flush=True)
print('BUS_DONE')
