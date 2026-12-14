# 퇴근길 전화(ring) v5.7 — Blender 원본
#   desk  : 퇴근 직전 사무실 책상(원근 카메라 · 심도). bg = 전체, fg = 책상과 책상 위 소품만(직원이 책상 뒤에 서 있게 겹치는 층)
#   phone : 스마트폰(메탈 프레임 · 얇은 베젤 · 전면 카메라 · 측면 버튼). 화면 자리는 투명으로 뚫어 게임이 UI를 그림
#   icons : 발신자 아이콘(같은 카메라 · 조명 · 그림자)
# 실행: blender -b --python ring_blender.py -- <출력 폴더> [desk|phone|icons|all] [--spp N]
import os, math, sys, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector, Matrix
SPP = int(ARGS[ARGS.index('--spp') + 1]) if '--spp' in ARGS else 48
SAVE = os.environ.get('RG_SAVE_BLEND')

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def IMGM(img, rough=.5, coat=0., emit=0., uvscale=None):
    m, nt, b = node_mat('img'); b.inputs['Roughness'].default_value = rough
    if coat: b.inputs['Coat Weight'].default_value = coat
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img)); t.interpolation = 'Cubic'
    if uvscale:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (*uvscale, 1)
        nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if emit: nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m
def SKY(img, strength):
    m = bpy.data.materials.new('sky'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, img))
    e.inputs['Strength'].default_value = strength; nt.links.new(t.outputs['Color'], e.inputs['Color']); nt.links.new(e.outputs[0], o.inputs['Surface']); return m
def area(loc, e, size=2., col=(1, .96, .9), tgt=(0, 0, 0), gloss=False):
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = e; a.data.size = size; a.data.color = col; a.visible_camera = False; a.visible_glossy = gloss
    a.rotation_euler = (Vector(tgt) - a.location).to_track_quat('-Z', 'Y').to_euler(); return a
def point(loc, e, col=(1, .85, .6), r=.05):
    bpy.ops.object.light_add(type='POINT', location=loc); l = bpy.context.object; l.data.energy = e; l.data.color = col; l.data.shadow_soft_size = r; l.visible_camera = False; l.visible_glossy = False; return l
def group(fn):
    before = set(bpy.data.objects); fn(); return [o for o in bpy.data.objects if o not in before]
def move(objs, dx=0., dy=0., dz=0., rotz=0., s=1.):
    bpy.context.view_layer.update(); R = Matrix.Rotation(rad(rotz), 4, 'Z'); T = Matrix.Translation((dx, dy, dz)); S = Matrix.Scale(s, 4)
    for o in objs:
        if o.parent is None: o.matrix_world = T @ R @ S @ o.matrix_world
    return objs
def uvplane(w, h, m, loc, rot=(0, 0, 0)):
    o = prim('plane', m, loc, rot, size=1); o.scale = (w, h, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return o

def cyl_uv(o):
    """원기둥 옆면 UV를 직접: u = 둘레(-y 방향이 .5), v = 높이 0~1. 위 · 아래 면은 바탕색 한 점"""
    me = o.data; uv = me.uv_layers.active.data; zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs)
    for p in me.polygons:
        side = abs(p.normal.z) < .5; us = []
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            if side: u = (math.atan2(co.x, -co.y) / (2 * math.pi) + .5) % 1.; us.append(u); uv[li].uv = (u, (co.z - z0) / (z1 - z0))
            else: uv[li].uv = (.08, .5)
        if side and max(us) - min(us) > .5:
            for li in p.loop_indices:
                if uv[li].uv[0] < .5: uv[li].uv = (uv[li].uv[0] + 1, uv[li].uv[1])
# ======================= 책상 장면 =======================
DESK_Z = .75
def desk_scene():
    sc = reset(SPP); sc.render.film_transparent = False
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#2a2a3a'), 1); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .25
    back = []
    # 바닥 · 뒷벽(창 둘레) · 징두리
    back.append(plane(8, 6, M('#5a4a40', .6), (0, 1, 0)))
    wallm = M('#e8dccb', .75); WY = 1.55; X0, X1, Z0, Z1 = -1.75, 1.75, 1.02, 2.55
    for (x, w_, z, h_) in ((-3.0, 2.5, 0, 3.4), (3.0, 2.5, 0, 3.4), (0, 3.5, 0, Z0), (0, 3.5, Z1, 3.4 - Z1)):
        back.append(box(w_, .06, h_, wallm, (x, WY, z), 0))
    back.append(box(7.5, .08, .9, WOOD('#6e4a30', '#4e3220', 2.5, .5, .2), (0, WY - .05, 0), .004))   # 징두리 판
    fr = M('#2b2e35', .4, .3)
    back.append(box(3.6, .1, .06, fr, (0, WY - .02, Z0 - .03), .004)); back.append(box(3.6, .1, .06, fr, (0, WY - .02, Z1 - .03), .004))
    for x in (X0, -.58, .58, X1): back.append(box(.06, .1, Z1 - Z0, fr, (x, WY - .02, Z0), .004))
    back.append(box(3.7, .22, .04, M('#f2ece0', .5), (0, WY - .12, Z0 - .06), .004))   # 창턱
    sky = uvplane(8.4, 3.6, SKY('bk_city_dusk.png', 1.6), (0, 4.5, 2.0), (90, 0, 0)); back.append(sky)
    # 블라인드(반쯤 올림)
    bl = M('#f4f1ea', .5)
    for k in range(9): back.append(box(3.5, .02, .018, bl, (0, WY - .06, Z1 - .08 - k * .055), .002, (12, 0, 0)))
    back.append(box(3.55, .05, .05, M('#d8d2c4', .5), (0, WY - .06, Z1 - .58), .004))
    # 벽 액자 · 시계(창 오른쪽 벽)
    back.append(box(.5, .03, .36, M('#2b2e35', .4), (2.35, WY - .04, 1.5), .004)); back.append(uvplane(.44, .3, IMGM('rg_folder.png', .6), (2.35, WY - .06, 1.68), (90, 0, 0)))
    # 책상
    desk = []
    desk.append(box(3.0, 1.0, .05, WOOD('#93633e', '#6a4227', 1.6, .38, .3), (0, 0, DESK_Z - .05), .006))
    desk.append(box(3.0, .03, .5, WOOD('#5a3a24', '#3e2818', 2.5, .5), (0, .48, DESK_Z - .55), .002))
    # --- 왼쪽 소품: 화분 · 머그 · 메모지 · 볼펜
    def plant():
        cyl(.11, .2, M('#efe9de', .4, coat=.3), (0, 0, DESK_Z), v=40, r2=.085); cyl(.095, .01, M('#3a2a20', .9), (0, 0, DESK_Z + .19), v=32)
        import random; r = random.Random(4)
        for k in range(18):
            a = k * 2.399; tilt = r.uniform(15, 55); L = r.uniform(.17, .26)
            o = ell(.035, .01, L, M(['#3d7a3d', '#4f9a46', '#5aa64e'][k % 3], .5), (0, 0, 0))
            o.location = (math.sin(rad(tilt)) * L * .9 * math.cos(a), math.sin(rad(tilt)) * L * .9 * math.sin(a), DESK_Z + .2 + math.cos(rad(tilt)) * L * .9)
            o.rotation_euler = (0, rad(tilt), a)
    desk += move(group(plant), -.98, .3)
    def mug():
        o = cyl(.048, .105, IMGM('rg_mug.png', .3, coat=.4), (0, 0, DESK_Z), v=48); cyl_uv(o); cyl(.042, .004, M('#4a2c1a', .2), (0, 0, DESK_Z + .095), v=32)
        torus(.03, .008, M('#f6f2ea', .3, coat=.4), (.05, 0, DESK_Z + .055), (90, 0, 0))
        o.rotation_euler = (0, 0, rad(24))   # 로고(u=.5, -y 방향)가 카메라 쪽
    desk += move(group(mug), -.66, -.06)
    desk.append(uvplane(.11, .11, IMGM('rg_note_y.png', .8), (-.56, -.3, DESK_Z + .001), (0, 0, 8)))
    desk.append(uvplane(.1, .1, IMGM('rg_note_p.png', .8), (-.43, -.38, DESK_Z + .002), (0, 0, -12)))
    def pen():
        o = cyl(.006, .15, M('#1f2a40', .3, coat=.5), (0, 0, 0), (0, 90, 0), v=16); o.location = (0, 0, DESK_Z + .006)
        c = cyl(.0062, .03, M('#c3c8cf', .25, .9), (0, 0, 0), (0, 90, 0), v=16); c.location = (.075, 0, DESK_Z + .006)
    desk += move(group(pen), -.3, -.2, 0, 28)
    # --- 오른쪽 소품: 펜꽂이 · 서류 · 스탠드 조명
    def holder():
        cyl(.045, .11, M('#2b2e35', .35, .6), (0, 0, DESK_Z), v=40)
        for k, (dx, dy, col) in enumerate(((-.015, .01, '#1f2a40'), (.012, -.008, '#b8402f'), (.0, .018, '#2f7a4a'), (.02, .015, '#f2c230'))):
            o = cyl(.005, .17, M(col, .3, coat=.4), (0, 0, 0), v=12); o.location = (dx, dy, DESK_Z + .1); o.rotation_euler = (rad(dy * 400), rad(dx * 500), 0)
        box(.012, .004, .06, M('#c3c8cf', .3, .9), (-.01, -.02, DESK_Z + .1), .001, (0, 20, 0))
    desk += move(group(holder), .4, .06)
    def docs():
        for k in range(5): box(.21, .3, .006, M('#fbfaf6' if k % 2 else '#f2efe6', .8), (k * .004, k * .003, DESK_Z + k * .007), .001, (0, 0, k * 2.5))
        uvplane(.205, .29, IMGM('rg_doc.png', .8), (.016, .012, DESK_Z + .0365), (0, 0, 10))
        box(.22, .31, .012, IMGM('rg_folder.png', .5), (.12, .06, DESK_Z), .002, (0, 0, -8))
    desk += move(group(docs), .58, -.3, 0, -14)
    def lamp():
        cyl(.08, .02, M('#2b2e35', .35, .6), (0, 0, DESK_Z), v=40)
        tube([(0, 0, DESK_Z + .02), (-.04, .02, DESK_Z + .32), (-.2, .02, DESK_Z + .46)], .009, M('#2b2e35', .3, .7))
        sh = cyl(.075, .1, M('#2b2e35', .3, .6), (0, 0, 0), (0, 0, 0), v=40, r2=.035); sh.location = (-.24, .02, DESK_Z + .4); sh.rotation_euler = (0, rad(-30), 0)
        ell(.03, .03, .03, M('#fff2c8', .2, emit=12.), (-.25, .02, DESK_Z + .385))
    desk += move(group(lamp), 1.22, .36)
    point((.97, .38, DESK_Z + .36), 45, (1, .78, .5), .05)
    # 조명: 창(저녁 하늘) · 천장 앞쪽 따뜻한 빛 · 보조
    area((0, 3.2, 2.0), 90, 3.5, (.75, .8, 1.0), (0, 0, .7))
    area((-.6, -1.4, 2.6), 160, 2.2, (1, .86, .7), (0, .2, .7))
    area((1.8, -.6, 1.6), 40, 1.5, (1, .9, .8), (0, .2, .8))
    # 카메라(원근 · 심도)
    cam = bpy.data.cameras.new('cam'); cam.lens = 30; cam.dof.use_dof = True; cam.dof.aperture_fstop = 2.2
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = (0, -1.62, 1.3); tgt = Vector((0, .5, .98)); co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
    cam.dof.focus_distance = (Vector((0, -.1, .85)) - co.location).length
    sc.render.resolution_x, sc.render.resolution_y = 1704, 1096; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    meta = {'lamp': [round(v / 2, 1) for v in proj(sc, co, (.97, .38, DESK_Z + .37))], 'mug': [round(v / 2, 1) for v in proj(sc, co, (-.66, -.06, DESK_Z + .11))],
            'win': [[round(v / 2, 1) for v in proj(sc, co, (X0, WY, Z1))], [round(v / 2, 1) for v in proj(sc, co, (X1, WY, Z0))]],
            'deskBack': [[x, round(proj(sc, co, (x, .5, DESK_Z))[1] / 2, 1)] for x in (-1.2, 0, .6, 1.2)], 'deskFront': round(proj(sc, co, (0, -.5, DESK_Z))[1] / 2, 1)}
    sc.render.filepath = os.path.join(OUT, 'rg_bg.png'); bpy.ops.render.render(write_still=True)
    if SAVE: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'rg_desk.blend'))
    # 앞층: 벽 · 창 · 바닥은 카메라에만 안 보이게(빛 · 반사는 그대로)
    for o in back: o.visible_camera = False
    sc.render.film_transparent = True; sc.render.filepath = os.path.join(OUT, 'rg_fg.png'); bpy.ops.render.render(write_still=True)
    json.dump(meta, open(os.path.join(OUT, 'rg_desk.json'), 'w'), indent=1); print('desk', meta)

# ======================= 스마트폰 =======================
PW, PH, PT = .072, .150, .0085
def phone_scene():
    sc = reset(SPP); sc.render.film_transparent = True
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#b8c4d8'), 1); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
    frame = M('#a7b5c6', .22, .95); dark = M('#05070c', .12, coat=1.)
    body = rrect(PW, PH, PT, .0105, frame, (0, 0, 0), seg=10); body.modifiers['b'].width = .0016; body.modifiers['b'].segments = 4
    rrect(PW - .0016, PH - .0016, .0012, .0098, M('#8794a6', .3, .9), (0, 0, PT - .0004), seg=10)       # 프레임 안쪽 단
    rrect(PW - .0026, PH - .0026, .0010, .0092, dark, (0, 0, PT + .0006), seg=10)                         # 앞유리 + 베젤
    scr = rrect(PW - .0062, PH - .0062, .0004, .0074, HOLD(), (0, 0, PT + .0015), seg=10); scr.modifiers.clear()   # 화면 자리(투명)
    cyl(.0021, .0005, M('#020305', .1, coat=1.), (0, PH / 2 - .0085, PT + .0019), v=32)                   # 전면 카메라
    cyl(.0011, .0003, M('#1a2a4a', .05, coat=1.), (.0004, PH / 2 - .0081, PT + .0024), v=16)
    for (x, y, L) in ((PW / 2 + .0005, .030, .020), (-PW / 2 - .0005, .040, .012), (-PW / 2 - .0005, .022, .012)):
        box(.0016, L, PT * .5, M('#98a6b8', .2, .95), (x, y, PT * .25), .0006)                          # 측면 버튼
    # 조명: 위 왼쪽 넓은 빛(프레임 하이라이트) · 오른쪽 띠 빛 · 아래 반사
    area((-.15, .2, .35), 6, .25, (1, .97, .92), (0, 0, 0), True); area((.25, -.05, .12), 4, .05, (.85, .9, 1), (0, 0, 0), True); area((0, -.3, .2), 2, .3, (1, .9, .8), (0, 0, 0), True)
    area((-.3, -.02, .06), 1.6, .02, (1, 1, 1), (0, 0, 0), True)
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = .156; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = (0, 0, .5); co.rotation_euler = (0, 0, 0); sc.render.resolution_x, sc.render.resolution_y = 520, 1000; sc.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    sw, sh = PW - .0062, PH - .0062
    a = proj(sc, co, (-sw / 2, sh / 2, PT)); b = proj(sc, co, (sw / 2, -sh / 2, PT)); fa = proj(sc, co, (-PW / 2, PH / 2, 0)); fb = proj(sc, co, (PW / 2, -PH / 2, 0)); cm = proj(sc, co, (0, PH / 2 - .0085, PT))
    meta = {'size': [520, 1000], 'screen': [round(a[0], 1), round(a[1], 1), round(b[0] - a[0], 1), round(b[1] - a[1], 1)], 'frame': [round(fa[0], 1), round(fa[1], 1), round(fb[0] - fa[0], 1), round(fb[1] - fa[1], 1)],
            'radius': round(.0074 / .156 * 1000, 1), 'camera': [round(cm[0], 1), round(cm[1], 1)]}
    sc.render.filepath = os.path.join(OUT, 'rg_phone.png'); bpy.ops.render.render(write_still=True)
    if SAVE: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'rg_phone.blend'))
    json.dump(meta, open(os.path.join(OUT, 'rg_phone.json'), 'w'), indent=1); print('phone', meta)

# ======================= 발신자 아이콘 =======================
def I_profile(col, kind):
    def f():
        hair = M('#3a2a22', .5)
        ell(.28, .28, .3, M('#f3d2b8', .5), (0, 0, .95)); ell(.3, .3, .16, hair, (0, .02, 1.12))
        if kind == 'mom': ell(.31, .26, .3, hair, (0, .08, .95)); ell(.09, .09, .09, hair, (0, .2, 1.2))
        if kind == 'dad':
            for x in (-.11, .11): torus(.075, .012, M('#2b2e35', .3, .5), (x, -.27, .95), (90, 0, 0))
            box(.08, .02, .015, M('#2b2e35', .3, .5), (0, -.275, .945), 0)
        if kind == 'friend':
            ell(.31, .31, .17, M('#2f6fd0', .45), (0, .0, 1.13)); box(.3, .22, .03, M('#2f6fd0', .45), (0, -.3, 1.08), .01)
        o = ell(.5, .4, .42, M(col, .45, coat=.3), (0, 0, .3)); cyl(.62, .05, M('#f4f2ee', .4, coat=.3), (0, 0, -.12), v=64)
    return f
def I_box():
    box(1.0, .8, .7, M('#c99a5e', .7, bump=.15, bscale=80), (0, 0, 0), .02); box(1.02, .2, .02, M('#e8d6a8', .4, coat=.4), (0, 0, .7), .005)
    box(.36, .02, .24, M('#fbfaf6', .7), (.2, -.41, .25), .003); box(.2, .021, .03, M('#2b2e35', .5), (.2, -.415, .38), .001)
def I_chicken():
    meat = M('#c8782e', .45, coat=.35, bump=.35, bscale=18.); bone = M('#f6f0e2', .4)
    def leg():
        ell(.34, .3, .26, meat, (0, 0, 0)); ell(.24, .22, .2, meat, (.22, 0, .02))
        cyl(.065, .5, bone, (0, 0, 0), (0, 90, 0), v=24).location = (.55, 0, .03)
        ell(.08, .08, .08, bone, (.8, .05, .05)); ell(.08, .08, .08, bone, (.8, -.05, .01))
    g = group(leg); bpy.context.view_layer.update(); T = Matrix.Translation((-.25, 0, .35)) @ Matrix.Rotation(rad(-24), 4, 'Y')
    for o in g: o.matrix_world = T @ o.matrix_world
    cyl(.62, .05, M('#f4f2ee', .4, coat=.3), (0, 0, -.05), v=64)
def I_forkknife():
    m = M('#d6dbe2', .2, .95)
    def fork():
        box(.09, .04, .75, m, (0, 0, -.1), .01); box(.26, .05, .12, m, (0, 0, .62), .01)
        for k in range(4): box(.04, .04, .32, m, (-.1 + k * .066, 0, .72), .008)
    def knife():
        box(.09, .04, .7, M('#2b2e35', .4), (0, 0, -.1), .015); box(.16, .03, .7, m, (.03, 0, .58), .01)
    def tilt(objs, dx, a):
        bpy.context.view_layer.update(); T = Matrix.Translation((dx, 0, .1)) @ Matrix.Rotation(rad(a), 4, 'Y')
        for o in objs: o.matrix_world = T @ o.matrix_world
    tilt(group(fork), -.2, 14); tilt(group(knife), .2, -14)
    cyl(.62, .05, M('#f4f2ee', .4, coat=.3), (0, .25, -.42), v=64)
def I_car():
    rrect(1.2, .62, .3, .12, M('#3a7ad0', .3, coat=.8), (0, 0, .14)); rrect(.7, .56, .22, .1, M('#3a7ad0', .3, coat=.8), (-.05, 0, .42))
    rrect(.6, .58, .14, .06, M('#1d2a3a', .05, coat=1.), (-.05, 0, .46))
    for x in (-.36, .38):
        for y in (-.32, .32): cyl(.14, .1, M('#1d1f24', .6), (x, y, .14), (90, 0, 0), v=32); cyl(.07, .102, M('#c3c8cf', .3, .9), (x, y, .14), (90, 0, 0), v=24)
    ell(.05, .03, .04, M('#fff6c8', .2, emit=6.), (.6, -.2, .3)); ell(.05, .03, .04, M('#fff6c8', .2, emit=6.), (.6, .2, .3))
    box(.18, .04, .26, M('#f2c230', .4, coat=.4), (-.05, 0, .66), .02)   # 대리운전 표지(지붕)
def I_washer():
    box(.9, .8, 1.0, M('#f4f3ef', .3, coat=.5), (0, 0, 0), .05); box(.9, .02, .16, M('#d8dde4', .4), (0, -.41, .8), .005)
    cyl(.07, .03, M('#2f6fd0', .3), (.25, -.42, .88), (90, 0, 0), v=24)
    torus(.29, .05, M('#c3c8cf', .25, .9), (0, -.42, .4), (90, 0, 0)); cyl(.27, .02, M('#7cc4f0', .05, coat=1., alpha=.9), (0, -.4, .4), (90, 0, 0), v=48)
    ell(.2, .02, .1, M('#f0f4f8', .4), (0, -.38, .3))
def I_bag():
    box(.8, .4, .85, M('#e86a8a', .55), (0, 0, 0), .01)
    for x in (-.18, .18): torus(.16, .025, M('#e86a8a', .5), (x, 0, .86), (90, 0, 0), (1, 1, 1.3))
    box(.26, .02, .16, M('#f2c230', .4), (.22, -.21, .45), .01, (0, 20, 0)); cyl(.02, .025, M('#2b2e35', .5), (.15, -.23, .5), (90, 0, 0), v=12)
def I_dumbbell():
    cyl(.05, 1.3, M('#c3c8cf', .25, .9), (0, 0, .34), (0, 90, 0), v=24)
    for x in (-.5, -.38, .38, .5): cyl(.3 if abs(x) < .45 else .24, .11, M('#2b2e35', .35, .3), (x, 0, .34), (0, 90, 0), v=40)
    for x in (-.31, .31): cyl(.08, .04, M('#c3c8cf', .25, .9), (x, 0, .34), (0, 90, 0), v=24)
def I_building(night=False):
    glass = M('#3a6ab8' if not night else '#22325a', .1, .3, coat=1.)
    box(.6, .6, 1.4, glass, (0, 0, 0), .01); box(.45, .5, .9, glass, (-.5, .05, 0), .01); box(.4, .45, .7, glass, (.48, .05, 0), .01)
    win = M('#ffe08a', .3, emit=(3. if night else .6))
    for (cx, w_, h_, ny) in ((0, .6, 1.4, 9), (-.5, .45, .9, 6), (.48, .4, .7, 4)):
        for r in range(ny):
            for k in range(3):
                if night and (r * 3 + k) % 3 == 0: continue
                box(w_ / 5, .01, .06, win, (cx - w_ / 3 + k * w_ / 3, -.31 if cx == 0 else -.26, .1 + r * .14), 0)
    box(.62, .62, .05, M('#f2bb66', .3, .7), (0, 0, 1.4), .005)
    if night:
        o = cyl(.2, .05, M('#fff2b0', .3, emit=2.), (.55, -.1, 1.35), (90, 0, 0), v=40); c = cyl(.17, .06, M('#22325a', .3), (.63, -.12, 1.4), (90, 0, 0), v=40)
        md = o.modifiers.new('bo', 'BOOLEAN'); md.object = c; md.operation = 'DIFFERENCE'; c.hide_render = True
def I_coin():
    g = M('#e8b84a', .25, .95)
    for k in range(4): cyl(.32, .08, g, (-.15, 0, k * .085), v=48)
    for k in range(2): cyl(.32, .08, g, (.38, -.1, k * .085), v=48)
    o = cyl(.34, .07, g, (.1, -.25, .34), (70, 0, 10), v=48)
    box(.8, .4, .02, M('#6aa86a', .6), (.05, .3, 0), .005, (0, 0, 10))
def I_insurance():
    box(.75, .05, 1.0, M('#fbfaf6', .7), (0, 0, 0), .01, (0, 0, 0))
    for k in range(4): box(.5, .01, .04, M('#b9bec8', .6), (-.05, -.03, .7 - k * .12), 0)
    import bmesh as bm_
    me = bpy.data.meshes.new('sh'); b = bm_.new(); pts = [(0, .3), (.22, .22), (.22, .02), (0, -.22), (-.22, .02), (-.22, .22)]
    vs = [b.verts.new((x, 0, z)) for x, z in pts]; f = b.faces.new(vs); ext = bm_.ops.extrude_face_region(b, geom=[f])
    for v in [g for g in ext['geom'] if isinstance(g, bm_.types.BMVert)]: v.co.y -= .08
    bm_.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); o = link(bpy.data.objects.new('sh', me)); o.data.materials.append(M('#2f8a4a', .35, coat=.6)); o.location = (.22, -.06, .25)
    box(.1, .02, .035, M('#fbfaf6', .4), (.185, -.15, .2175), 0, (0, 45, 0)); box(.18, .02, .035, M('#fbfaf6', .4), (.28, -.15, .2575), 0, (0, -51, 0))
def I_megaphone():
    o = cyl(.42, .9, M('#d0342c', .35, coat=.5), (0, 0, 0), (0, 90, 0), v=48, r2=.14); o.location = (-.1, 0, .5)
    cyl(.43, .06, M('#f4f2ee', .4), (0, 0, 0), (0, 90, 0), v=48).location = (.34, 0, .5)
    cyl(.15, .2, M('#2b2e35', .4), (0, 0, 0), (0, 90, 0), v=32).location = (-.62, 0, .5)
    box(.1, .12, .35, M('#2b2e35', .4), (-.3, 0, .05), .02)
    for k in range(3): torus(.12 + k * .12, .015, M('#f2c230', .3, emit=1.), (.55 + k * .1, 0, .5), (0, 90, 0), (1, 1, 1))
def I_poll():
    box(.8, .06, 1.05, M('#8a5634', .5), (0, 0, 0), .02); box(.7, .02, .9, M('#fbfaf6', .7), (0, -.04, .06), .003)
    box(.3, .05, .1, M('#c3c8cf', .3, .9), (0, -.02, .98), .01)
    for k, h_ in enumerate((.18, .32, .24, .42)): box(.1, .03, h_, M(['#2f6fd0', '#f2c230', '#2f8a4a', '#d0342c'][k], .4), (-.22 + k * .15, -.06, .2), .004)
    box(.4, .02, .03, M('#b9bec8', .6), (0, -.06, .8), 0); box(.3, .02, .03, M('#b9bec8', .6), (-.05, -.06, .72), 0)
ICONS = {'mom': I_profile('#e7a0a8', 'mom'), 'dad': I_profile('#8fb3d9', 'dad'), 'friend': I_profile('#9fc5a8', 'friend'), 'box': I_box, 'food': I_chicken, 'car': I_car, 'washer': I_washer,
         'bag': I_bag, 'gym': I_dumbbell, 'company': I_building, 'night': lambda: I_building(True), 'loan': I_coin, 'insure': I_insurance, 'megaphone': I_megaphone, 'poll': I_poll}
def icons_scene(names):
    meta = {}
    for n in names:
        sc = reset(SPP); sc.render.film_transparent = True
        sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#c8d4e8'), 1); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .55
        objs = group(ICONS[n])
        bpy.context.view_layer.update()
        lo = Vector((1e9, 1e9, 1e9)); hi = -lo
        for o in objs:
            if o.type != 'MESH' or o.hide_render: continue
            for c in o.bound_box: w = o.matrix_world @ Vector(c); lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
        ctr = (lo + hi) / 2; size = max(hi - lo)
        move(objs, -ctr.x, -ctr.y, -lo.z); s = 1.5 / size
        for o in objs:
            if o.parent is None: o.matrix_world = Matrix.Scale(s, 4) @ o.matrix_world
        g = plane(6, 6, M('#ffffff', 1.), (0, 0, 0)); g.is_shadow_catcher = True
        area((-2.2, -2.6, 3.4), 220, 2.5, (1, .96, .9), (0, 0, .5)); area((2.6, 1.8, 2.2), 120, 2., (.8, .88, 1), (0, 0, .5)); area((0, -3, .4), 40, 3, (1, .95, .9), (0, 0, .6))
        cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 2.45; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
        e, az = rad(24), rad(-28); d = 8; tgt = Vector((0, 0, .62))
        co.location = tgt + Vector((math.sin(az) * d * math.cos(e), -math.cos(az) * d * math.cos(e), d * math.sin(e))); co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.resolution_x = sc.render.resolution_y = 256; sc.render.resolution_percentage = 100
        sc.render.filepath = os.path.join(OUT, 'rg_ic_%s.png' % n); bpy.ops.render.render(write_still=True)
        if SAVE and n == names[-1]: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'rg_icons_last.blend'))
        meta[n] = 'rg_ic_%s.png' % n
    print('icons', len(meta))

if WHAT in ('desk', 'all'): desk_scene()
if WHAT in ('phone', 'all'): phone_scene()
if WHAT in ('icons', 'all'): icons_scene([n for n in ICONS if n in ONLY] or list(ICONS))
