# 결재 순서(order) v5.2 — Blender 원본(사전 렌더 → 게임은 그림만 씀, 실시간 3D 없음)
#   docs   : 서류 50종 — document_root(paper_base · paper_stack · paper_clip · paper_shadow), 위에서 살짝 기운 직교 카메라 512×640
#            종이 네 모서리의 화면 좌표를 doc_meta.json에 저장(게임이 '결재 번호' 칸 위치를 계산)
#   stamps : 도장 10종 — stamp_root(handle · body · rubber), 비스듬한 정면 384×512, 고무면 가운데 좌표 저장(그림자는 게임이 그림)
#   tray   : 결재 완료 서류함 — tray_root(body · front · documents 자리), 몸체(body)와 앞턱(front)을 따로, 안쪽 바닥 좌표 저장
#   bgs    : 배경 5종(852×548) — 책상·소품 25종을 나눠 배치
# 실행: blender -b --python order_blender.py -- <출력 폴더> <docs|stamps|tray|bgs|all> [이름 ...]
import os, math, json, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_helpers.py'), encoding='utf-8').read())
from mathutils import Vector

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; return m, nt, nt.nodes['Principled BSDF']
def IMG_PLANE(img, w, h, loc, rot=(90, 0, 0), rough=.5, emit=0.):
    return plane(w, h, M('#ffffff', rough, img=img, emit=emit), loc, rot)
def group(name, objs, loc=(0, 0, 0), rz=0.):
    e = bpy.data.objects.new(name, None); link(e)
    for o in objs:
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, rad(rz)); return e
def collect(fn, *a, **k):
    before = set(bpy.data.objects); fn(*a, **k); return [o for o in bpy.data.objects if o not in before]
def ortho(sc, scale, res, loc, rot):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale; cam.sensor_fit = 'AUTO'
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; co.location = loc; co.rotation_euler = [rad(a) for a in rot]; cam.clip_end = 60
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100; bpy.context.view_layer.update(); return co
def P(sc, co, p):
    v = world_to_camera_view(sc, co, Vector(p)); return [round(v.x * sc.render.resolution_x, 2), round((1 - v.y) * sc.render.resolution_y, 2)]
def catcher(size=2., z=0.):
    o = plane(size, size, M('#ffffff', .9), (0, 0, z)); o.is_shadow_catcher = True; o.name = 'paper_shadow'; return o
def key_light(k=1., loc=(-.6, -.5, 1.2), size=.6, e=30., col=(1, .96, .9)):
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = e * k; a.data.size = size; a.data.color = col
    a.rotation_euler = (Vector((0, 0, 0)) - a.location).to_track_quat('-Z', 'Y').to_euler(); return a

# ================= 서류 50종 =================
SRC = open(os.path.join(HERE, 'order_data.js'), encoding='utf-8').read()
ROWS = re.findall(r"\['(D\d{3})', '([^']+)', '(\w+)'\]", SRC)
PW, PH, TH = .21, .2625, .0012        # 종이 가로·세로(m)와 한 장 두께(보이도록 실제보다 두껍게)
CLIPS = ['silver_clip', 'binder_clip', 'gold_clip', 'plastic_clip', 'staple']
def sheet(m, loc, rz, th=TH, name='paper_base'):
    o = box(PW, PH, th, m, loc, .0004, (0, 0, rz)); o.name = name; return o
def paper_clip(kind):
    x0, y0, z = -PW / 2 + .045, PH / 2, 3 * TH + .0006
    if kind in ('silver_clip', 'gold_clip'):
        mt = M('#c9ccd2', .22, .95) if kind == 'silver_clip' else M('#d8b25a', .22, .95); r = .0011
        pts = [(x0 - .006, y0 - .032, z), (x0 - .006, y0 + .012, z), (x0 + .006, y0 + .012, z), (x0 + .006, y0 - .042, z), (x0 - .0015, y0 - .042, z), (x0 - .0015, y0 - .004, z + .0005)]
        o = tube(pts, r, mt); o.name = 'paper_clip'; return [o]
    if kind == 'binder_clip':
        bk, mt = M('#1d1f24', .35, .2, coat=.5), M('#c3c8cf', .22, .95); cx = -.075
        a = box(.03, .014, .006, bk, (cx, y0 + .001, z - .002), .0015); a.name = 'paper_clip'
        b = tube([(cx - .012, y0 - .002, z + .004), (cx - .012, y0 + .02, z + .004), (cx + .012, y0 + .02, z + .004), (cx + .012, y0 - .002, z + .004)], .0009, mt)
        return [a, b]
    if kind == 'plastic_clip':
        a = box(.012, .03, .005, M('#d8382f', .3, coat=.6), (PW / 2 - .008, y0 - .006, z - .001), .002, (0, 0, 8)); a.name = 'paper_clip'; return [a]
    mt = M('#b9bec6', .25, .9); out = []
    for k in range(2):
        s = box(.012, .0016, .0008, mt, (-PW / 2 + .02 + k * .006, PH / 2 - .016 - k * .006, z - .0005), .0002, (0, 0, 45)); s.name = 'paper_clip'; out.append(s)
    return out
def build_doc(i, did):
    top = M('#ffffff', .75, img='paper_%s.png' % did)
    under = [M('#f1efe8', .8), M('#e9e6dc', .8)]
    a = sheet(under[1], (.005, -.006, 0), rad(-2.0), name='paper_stack'); b = sheet(under[0], (-.004, -.003, TH), rad(1.4), name='paper_stack')
    t = sheet(M('#fbfaf6', .8), (0, 0, 2 * TH), 0)
    # 윗면에만 서류 그림을 붙임(옆면은 종이색)
    face = plane(PW, PH, top, (0, 0, 3 * TH + .00005)); face.name = 'paper_face'
    clip = paper_clip(CLIPS[(i * 3) % 5])
    root = group('document_root', [a, b, t, face] + clip); return root
CAM_DOC = dict(scale=.3056, res=(512, 640), loc=(0, -.2, 1.1), rot=(10.3, 0, 0))
def render_docs(out, only):
    meta = {}
    for i, (did, name, cat) in enumerate(ROWS):
        if only and did not in only: continue
        reset(20); sc = bpy.context.scene; build_doc(i, did); catcher(1.)
        key_light(1., (-.35, -.25, .9), .5, 11.); key_light(.5, (.5, .2, .8), .8, 6., (.9, .94, 1))
        sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .45; sc.view_settings.look = 'None'
        L = CAM_DOC; co = ortho(sc, L['scale'], L['res'], L['loc'], L['rot'])
        z = 3 * TH + .00005; meta = {'tl': P(sc, co, (-PW / 2, PH / 2, z)), 'tr': P(sc, co, (PW / 2, PH / 2, z)), 'bl': P(sc, co, (-PW / 2, -PH / 2, z)), 'br': P(sc, co, (PW / 2, -PH / 2, z))}
        sc.render.filepath = os.path.join(out, did + '.png'); bpy.ops.render.render(write_still=True)
    json.dump(meta, open(os.path.join(out, 'doc_meta.json'), 'w'), indent=1)

# ================= 도장 10종 =================
SR = re.findall(r"\['([^']+)', '(round|square|ring)', '([^']+)', '(\w+)'\]", SRC)
def RUBBER(): return M('#5a1a1e', .7)
def stamp_model(k):
    out = []
    def add(o, nm): o.name = nm; out.append(o); return o
    ink = add(cyl(.0145, .003, RUBBER(), (0, 0, 0), v=48), 'stamp_rubber')
    if k == 0:   # 전통 원목 원형
        w = WOOD('#c98a4a', '#a8683a', 6., .4, .3); add(cyl(.016, .012, w, (0, 0, .003), v=48), 'stamp_body')
        add(lathe([(0, .015), (.011, .015), (.009, .03), (.0065, .05), (.0095, .062), (.0105, .068), (.008, .074), (0, .076)], w), 'stamp_handle')
    elif k == 1:   # 검정 원형
        bk = M('#1d1f24', .3, coat=.6); add(cyl(.016, .012, bk, (0, 0, .003), v=48), 'stamp_body')
        add(lathe([(0, .015), (.0095, .015), (.007, .035), (.006, .05), (.011, .063), (.0105, .07), (0, .073)], bk), 'stamp_handle')
    elif k in (2, 9):   # 자동 스탬프(붉은 / 프리미엄 검정·금)
        c1, c2 = ('#c8302a', '#3a3d44') if k == 2 else ('#1d1f24', '#d8b25a'); m1, m2 = M(c1, .3, coat=.6), M(c2, .3, .8 if k == 9 else 0, coat=.4)
        add(box(.036, .036, .006, m2, (0, 0, .003), .002), 'stamp_body')
        for s in (-1, 1): add(box(.006, .03, .04, m2, (s * .016, 0, .009), .0015), 'stamp_body')
        add(box(.03, .03, .03, m1, (0, 0, .045), .004), 'stamp_handle'); add(box(.034, .034, .006, m2, (0, 0, .075), .003), 'stamp_handle')
        ink.scale = (1.15, 1.15, 1)
    elif k == 3:   # 사각 승인
        w = WOOD('#d9a66c', '#b07a46', 6., .4, .3); add(box(.032, .032, .014, w, (0, 0, .003), .002), 'stamp_body')
        add(lathe([(0, .017), (.008, .017), (.006, .035), (.0055, .05), (.009, .062), (.008, .069), (0, .071)], w), 'stamp_handle'); ink.scale = (1.05, 1.05, 1)
    elif k == 4:   # 황동 손잡이
        w = WOOD('#8a5634', '#6a4024', 6., .4, .3); br = M('#c9a24a', .28, .9); add(cyl(.016, .016, w, (0, 0, .003), v=48), 'stamp_body')
        add(lathe([(0, .019), (.005, .019), (.0045, .045), (.0085, .055), (.0095, .064), (.006, .072), (0, .073)], br), 'stamp_handle')
    elif k == 5:   # 고급 검정 원목(금띠)
        eb = WOOD('#2a1e1a', '#1a1210', 6., .25, .7); gd = M('#d8b25a', .22, .95); add(cyl(.016, .014, eb, (0, 0, .003), v=48), 'stamp_body')
        add(cyl(.0165, .003, gd, (0, 0, .015), v=48), 'stamp_body')
        add(lathe([(0, .018), (.011, .018), (.008, .04), (.0072, .055), (.0105, .068), (.0095, .075), (0, .077)], eb), 'stamp_handle')
    elif k == 6:   # 은색 금속(사각 받침)
        cr = M('#d0d4da', .18, .95); add(box(.032, .032, .01, cr, (0, 0, .003), .002), 'stamp_body')
        add(lathe([(0, .013), (.007, .013), (.004, .04), (.004, .055), (.0085, .062), (.0085, .068), (0, .07)], cr), 'stamp_handle'); ink.scale = (1.05, 1.05, 1)
    elif k == 7:   # 지력상사 부서 도장(남색 플라스틱 · 이름띠)
        nv = M('#1f3a7a', .3, coat=.6); add(cyl(.016, .014, nv, (0, 0, .003), v=48), 'stamp_body')
        add(cyl(.0163, .005, M('#ffffff', .5), (0, 0, .008), v=48), 'stamp_body')
        add(lathe([(0, .017), (.0095, .017), (.0075, .04), (.0065, .052), (.0105, .064), (.01, .07), (0, .072)], nv), 'stamp_handle')
    else:          # k == 8 지부장 전용(사각 자단 · 금 뚜껑)
        rw = WOOD('#6a2a1e', '#4a1a12', 6., .3, .6); gd = M('#d8b25a', .22, .95); add(box(.034, .034, .02, rw, (0, 0, .003), .002), 'stamp_body')
        add(box(.026, .026, .038, rw, (0, 0, .023), .003), 'stamp_handle'); add(box(.028, .028, .006, gd, (0, 0, .061), .002), 'stamp_handle')
        add(ell(.007, .007, .005, gd, (0, 0, .069)), 'stamp_handle'); ink.scale = (1.1, 1.1, 1)
    if SR[k][1] == 'square' and k not in (2, 9):
        ink.select_set(False); bpy.data.objects.remove(ink); out.remove(ink); add(box(.03, .03, .003, RUBBER(), (0, 0, 0), .001), 'stamp_rubber')
    return group('stamp_root', out)
def render_stamps(out, only):
    meta = {}
    for k in range(10):
        nm = 'S%02d' % (k + 1)
        if only and nm not in only: continue
        reset(48); sc = bpy.context.scene; stamp_model(k)
        key_light(1., (-.25, -.3, .35), .3, 4.5); key_light(.6, (.3, -.1, .25), .3, 3., (.9, .94, 1)); key_light(.5, (0, .3, .3), .3, 3.)
        sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .45; sc.view_settings.look = 'None'
        co = ortho(sc, .12, (384, 512), (0, -1, .038 + 1 * math.tan(rad(22))), (68, 0, 0))
        meta[nm] = {'rubber': P(sc, co, (0, 0, 0)), 'top': P(sc, co, (0, 0, .078)), 'left': P(sc, co, (-.0145, 0, 0)), 'right': P(sc, co, (.0145, 0, 0))}
        sc.render.filepath = os.path.join(out, 'stamp_' + nm + '.png'); bpy.ops.render.render(write_still=True)
    mp = os.path.join(out, 'stamp_meta.json'); old = json.load(open(mp)) if os.path.exists(mp) else {}; old.update(meta); json.dump(old, open(mp, 'w'), indent=1)

# ================= 결재 완료 서류함 =================
TW, TD = .26, .3
def tray_model():
    wd = WOOD('#b07a46', '#8a5634', 5., .4, .35); dk = WOOD('#8a5634', '#6a4024', 5., .45, .2)
    body = [box(TW, TD, .008, dk, (0, 0, 0), .002), box(TW, .01, .09, wd, (0, TD / 2 - .005, 0), .002)]
    for s in (-1, 1): body.append(box(.01, TD, .06, wd, (s * (TW / 2 - .005), 0, 0), .002))
    for o in body: o.name = 'tray_body'
    front = [box(TW, .012, .034, wd, (0, -TD / 2 + .006, 0), .002)]
    lab = IMG_PLANE('tray_label.png', .09, .0225, (0, -TD / 2 - .0006, .017), (90, 0, 0), .5); front.append(lab)
    for o in front: o.name = 'tray_front'
    return body, front
def render_tray(out, only):
    reset(64); sc = bpy.context.scene; body, front = tray_model(); group('tray_root', body + front); catcher(2.)
    key_light(1., (-.4, -.5, .7), .6, 12.); key_light(.5, (.5, -.3, .5), .6, 6., (.9, .94, 1))
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .8
    co = ortho(sc, .40, (512, 384), (0, -1.1, .045 + 1.1 * math.tan(rad(38))), (52, 0, 0))
    meta = {'floor': [P(sc, co, (x, y, .008)) for x, y in ((-TW / 2 + .01, TD / 2 - .01), (TW / 2 - .01, TD / 2 - .01), (TW / 2 - .01, -TD / 2 + .012), (-TW / 2 + .01, -TD / 2 + .012))],
            'lip': P(sc, co, (0, -TD / 2, .034))}
    meta['lipTop'] = P(sc, co, (0, -TD / 2 + .012, .034)); meta['lipTopL'] = P(sc, co, (-TW / 2, -TD / 2 + .012, .034))
    sc.view_settings.look = 'None'
    for layer in ('full', 'body'):   # 앞턱(front)은 빌드에서 full 그림의 앞턱 줄 아래만 잘라 씀
        for o in sc.objects:
            if o.type == 'MESH': o.visible_camera = layer == 'full' or not o.name.startswith('tray_front')
        sc.render.filepath = os.path.join(out, 'tray_' + layer + '.png'); bpy.ops.render.render(write_still=True)
    json.dump(meta, open(os.path.join(out, 'tray_meta.json'), 'w'), indent=1)

# ================= 배경 5종(책상 + 소품 25종) =================
PPM, CAM_EL = 300., 9.
def game_cam(sc):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 852 / PPM; cam.sensor_fit = 'HORIZONTAL'
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; e = rad(CAM_EL)
    co.location = (0, -10 * math.cos(e), 1.05 + 10 * math.sin(e)); co.rotation_euler = (rad(90 - CAM_EL), 0, 0); cam.clip_end = 60
    sc.render.resolution_x, sc.render.resolution_y = 852, 548; sc.render.resolution_percentage = 100
    for _ in range(3):
        bpy.context.view_layer.update(); px_, py_ = P(sc, co, (0, -.32, .74)); cam.shift_y += (500 - py_) / 852
    bpy.context.view_layer.update(); return co
DESK_Z = .74
# ---- 소품(바닥 가운데 기준, 책상 위) ----
def p_wood_stamp(x, y): stamp_model(0).location = (x, y, DESK_Z + .003)                     # 1 원목 도장
def p_auto_stamp(x, y): stamp_model(2).location = (x, y, DESK_Z + .003)                      # 2 자동 스탬프
def p_inkpad(x, y):                                                                         # 3 인주
    cyl(.04, .018, M('#1d1f24', .3, coat=.5), (x, y, DESK_Z)); cyl(.033, .004, M('#b01a26', .8), (x, y, DESK_Z + .016))
def p_clips(x, y):                                                                          # 4 클립(접시)
    cyl(.035, .008, M('#e8e2d6', .4), (x, y, DESK_Z))
    for k in range(4): tube([(x - .01 + k * .006, y - .008, DESK_Z + .01), (x - .01 + k * .006, y + .012, DESK_Z + .011), (x - .004 + k * .006, y + .012, DESK_Z + .011)], .0012, M('#c9ccd2', .22, .95))
def p_stapler(x, y):                                                                        # 5 스테이플러
    box(.13, .035, .012, M('#1d1f24', .4), (x, y, DESK_Z), .004); box(.12, .03, .022, M('#c8302a', .3, coat=.5), (x + .004, y, DESK_Z + .014), .008, (0, -4, 0))
def p_binder(x, y, col='#2f4a8a', rz=0):                                                    # 6 결재 서류철 · 7 파일철
    box(.06, .24, .3, M(col, .45), (x, y, DESK_Z), .004, (0, 0, rz)); box(.03, .003, .08, M('#ffffff', .5), (x, y - .121, DESK_Z + .17), .001)
def p_cabinet(x, y):                                                                        # 8 서류 보관함(3단)
    box(.46, .5, .74, M('#9aa3ad', .35, .6), (x, y, 0), .006)
    for k in range(3): box(.4, .01, .2, M('#b8bec6', .3, .6), (x, y - .255, .04 + k * .235), .004); box(.12, .02, .02, M('#3a3d44', .3, .8), (x, y - .265, .17 + k * .235), .004)
def p_laptop(x, y):                                                                         # 10 노트북
    box(.34, .23, .014, M('#c3c8cf', .3, .8), (x, y, DESK_Z), .004)
    o = IMG_PLANE('laptop.png', .31, .2, (x, y + .12, DESK_Z + .11), (100, 0, 0), .3, 1.2); box(.34, .01, .22, M('#c3c8cf', .3, .8), (x, y + .125, DESK_Z + .005), .004, (10, 0, 0))
def p_calc(x, y):                                                                           # 11 계산기
    box(.09, .14, .016, M('#2b2e35', .4), (x, y, DESK_Z), .006, (6, 0, 0)); box(.07, .03, .002, M('#a8c0a0', .2, emit=.3), (x, y + .04, DESK_Z + .018), .001, (6, 0, 0))
def p_phone(x, y): box(.075, .15, .009, M('#1d1f24', .2, coat=.8), (x, y, DESK_Z), .006)     # 12 업무폰
def p_pens(x, y):                                                                           # 13 볼펜 · 14 만년필 · 15 형광펜(펜꽂이)
    cyl(.035, .1, M('#3a3d44', .4), (x, y, DESK_Z))
    for k, (c, rx, ry) in enumerate([('#1f4fa0', 8, 4), ('#1d1f24', -6, 8), ('#f6e03a', 4, -9), ('#e05a9a', -9, -4)]):
        cyl(.0045, .15, M(c, .3, coat=.5), (x, y, DESK_Z + .01), (rx, ry, 0), v=12)
def p_calendar(x, y):                                                                       # 16 탁상 달력
    IMG_PLANE('calendar.png', .1, .1, (x, y, DESK_Z + .05), (78, 0, 0), .6); box(.1, .02, .01, M('#3a3d44', .4), (x, y, DESK_Z), .002)
def p_idcard(x, y): IMG_PLANE('idcard.png', .054, .085, (x, y, DESK_Z + .002), (0, 0, 25), .4)  # 17 사원증
def p_mug(x, y):                                                                            # 18 지력상사 머그컵
    cyl(.04, .1, M('#f4f3ef', .3, coat=.6), (x, y, DESK_Z)); IMG_PLANE('mug_logo.png', .06, .019, (x, y - .0405, DESK_Z + .05), (90, 0, 0), .3)
    torus(.022, .006, M('#f4f3ef', .3, coat=.6), (x + .045, y, DESK_Z + .05), (90, 0, 0))
def p_lamp(x, y, on=True):                                                                  # 19 스탠드
    cyl(.07, .015, M('#2b2e35', .4, .5), (x, y, DESK_Z)); tube([(x, y, DESK_Z + .01), (x + .02, y, DESK_Z + .3), (x + .14, y, DESK_Z + .38)], .007, M('#2b2e35', .4, .5))
    cyl(.07, .08, M('#2f5a3a', .35, .4), (x + .16, y, DESK_Z + .31), v=40, r2=.03)
    if on:
        ell(.03, .03, .015, M('#fff2c8', .2, emit=10.), (x + .16, y, DESK_Z + .31))
        bpy.ops.object.light_add(type='SPOT', location=(x + .16, y, DESK_Z + .3)); l = bpy.context.object; l.data.energy = 25; l.data.spot_size = rad(80); l.data.color = (1, .85, .62); l.rotation_euler = (0, 0, 0)
def p_nameplate(x, y):                                                                      # 20 명패
    box(.24, .05, .012, WOOD('#6a4024', '#4a2a18', 5.), (x, y, DESK_Z), .003); IMG_PLANE('nameplate.png', .22, .055, (x, y, DESK_Z + .04), (75, 0, 0), .3)
def p_postit(x, y, z, col='#fbe08a', rz=0): box(.076, .004, .076, M(col, .7), (x, y, z), .0006, (0, 0, rz))   # 21 포스트잇(벽·모니터)
def p_board(x, z):                                                                          # 22 압정 · 게시판
    box(.62, .03, .42, WOOD('#c9a57e', '#b08a60', 8.), (x, .87, z), .004); IMG_PLANE('notice.png', .24, .16, (x - .12, .852, z + .24), (90, 0, 0), .5)
    for k, c in enumerate(('#fbe08a', '#9fd4ff', '#f6a3bf')): p_postit(x + .12 + (k % 2) * .1, .85, z + .1 + k * .1, c)
    for dx, dz, c in ((-.2, .38, '#d8382f'), (-.04, .38, '#2f7a4a'), (.13, .36, '#1f4fa0'), (.22, .26, '#e8a33d')): ell(.008, .008, .008, M(c, .3, coat=.6), (x + dx, .846, z + dz))
def p_docbox(x, y, z=0, col='#c9a57e'):                                                     # 23 문서 상자
    box(.32, .26, .2, M(col, .7), (x, y, z), .004); box(.33, .27, .025, M(col, .7), (x, y, z + .19), .004); box(.12, .004, .05, M('#ffffff', .5), (x, y - .131, z + .09), .001)
def p_doctray(x, y):                                                                        # 24 서류 트레이(2단, 철망)
    mt = M('#3a3d44', .35, .7)
    for k in range(2):
        box(.26, .32, .004, mt, (x, y, DESK_Z + .01 + k * .07), .001); box(.26, .004, .035, mt, (x, y - .16, DESK_Z + .01 + k * .07), .001)
        box(.24, .3, .004, M('#fbfaf6', .8), (x, y, DESK_Z + .016 + k * .07), .0005)
    for sx in (-1, 1):
        for sy in (-1, 1): box(.006, .006, .15, mt, (x + sx * .125, y + sy * .155, DESK_Z), .001)
def p_clock(x, z):                                                                          # 25 탁상시계(벽시계 겸용)
    cyl(.13, .03, M('#2b2e35', .4), (x, .875, z), (90, 0, 0), v=48); IMG_PLANE('clock.png', .23, .23, (x, .858, z), (90, 0, 0), .3)
def desk(top, front, x0=-1.6, x1=1.6):
    box(x1 - x0, .8, .03, top, ((x0 + x1) / 2, .08, DESK_Z - .03), .004); box(x1 - x0 - .04, .03, DESK_Z - .03, front, ((x0 + x1) / 2, -.3, 0), .003)
def room(wall, floor, wall_y=.9, base=None):
    plane(12, 6, floor, (0, 1.5, 0), (0, 0, 0)); plane(12, 4, wall, (0, wall_y, 2), (90, 0, 0))
    if base: box(12, .02, .12, base, (0, wall_y - .01, 0), .002)
def window(x0, x1, z0, z1, city, y=.9, frame_c='#f4f3ef', glow=1.):
    w, hh = x1 - x0, z1 - z0; plane(w, hh, M('#ffffff', .5, img=city, emit=glow), ((x0 + x1) / 2, y - .01, (z0 + z1) / 2), (90, 0, 0)); fm = M(frame_c, .4)
    for zz in (z0, z1): box(w + .06, .05, .04, fm, ((x0 + x1) / 2, y - .03, zz - .02), .004)
    for xx in (x0, x1, (x0 + x1) / 2): box(.035, .05, hh, fm, (xx, y - .03, z0), .004)
def shelf(x, z, w=.7, col='#8a5634'):
    box(w, .22, .025, WOOD(col, '#6a4024', 4.), (x, .78, z), .003)
def plant(x, y, z=0, s=1.):
    cyl(.1 * s, .2 * s, M('#e8e2d6', .5), (x, y, z), v=32, r2=.08 * s)
    for k in range(9):
        a = k * 2.4; ell(.035 * s, .015 * s, .16 * s, M('#3d7a3d' if k % 2 else '#4f9a46', .55), (x + math.cos(a) * .05 * s, y + math.sin(a) * .05 * s, z + .3 * s), (math.cos(a) * 25, math.sin(a) * 25, 0))
def light(world, wstr, k=1., warm=(1, .9, .78), loc=(0, -3, 2.6)):
    sc = bpy.context.scene; bgn = sc.world.node_tree.nodes['Background']; bgn.inputs['Color'].default_value = (*C(world), 1); bgn.inputs['Strength'].default_value = wstr
    bpy.ops.object.light_add(type='AREA', location=loc); a = bpy.context.object; a.data.energy = 300 * k; a.data.size = 4; a.data.color = warm
    a.rotation_euler = (Vector((0, .6, .9)) - a.location).to_track_quat('-Z', 'Y').to_euler()
def binders(x, z, cols):
    for k, c in enumerate(cols): box(.05, .2, .26 - (k % 2) * .03, M(c, .45), (x + k * .056, .78, z + .025), .003)

BGS = {}
def bg(name):
    def deco(fn): BGS[name] = fn; return fn
    return deco
@bg('dusk')        # 저녁 사무실(시안): 노을 창 · 원목 책상 · 게시판
def _():
    room(M('#e9dccb', .7), WOOD('#6a4a34', '#553a28', 2.), base=M('#6a4a34', .5)); window(.55, 1.45, 1.15, 2.05, 'city_dusk.png', glow=1.5)
    desk(WOOD('#c98a4a', '#a8683a', 2.5), WOOD('#8a5634', '#6a4024', 2.5)); p_board(-1.05, 1.25); p_clock(-.1, 1.9)
    p_inkpad(-1.32, -.12); p_wood_stamp(-1.2, -.05); p_mug(1.3, .05); p_pens(1.4, .3); p_postit(1.0, .87, 1.4)
    shelf(-1.05, 1.0); binders(-1.32, 1.0, ['#2f4a8a', '#2f7a4a', '#c46a1e', '#6a3f9a', '#5f6772'])
    light('#3a2a40', .35, .6, (1, .78, .55))
@bg('boss')        # 지부장 사무실: 진한 원목 · 명패 · 책장 · 창
def _():
    room(WOOD('#7a4a2a', '#5a3a22', 3., vertical=True), M('#5a2a2a', .8), base=M('#3e2a20', .5)); window(.5, 1.45, 1.1, 2.05, 'city_day.png', frame_c='#3e2a20', glow=1.2)
    desk(WOOD('#4a2a18', '#3a2010', 2.5, .3, .6), WOOD('#3a2010', '#2a160a', 2.5)); shelf(-1.05, 1.0, .8, '#4a2a18'); shelf(-1.05, 1.45, .8, '#4a2a18')
    binders(-1.4, 1.0, ['#5a2a2a', '#3a3d44', '#5a2a2a', '#c9a24a', '#3a3d44', '#5a2a2a']); p_docbox(-.9, .78, 1.475, '#b08a60')
    p_nameplate(1.15, -.15); p_auto_stamp(1.38, .05); p_lamp(-1.45, .2); p_idcard(-1.15, -.18); p_clock(-.1, 1.9); plant(1.6, .6, 0, 1.6)
    light('#f0e6d8', .25, .55, (1, .92, .8))
@bg('staff')       # 일반 사무실: 밝은 낮 · 칸막이 · 서류 보관함 · 노트북
def _():
    room(M('#e6e9ee', .7), M('#9aa3ad', .8), base=M('#6d7684', .4)); window(-.4, .6, 1.15, 2.05, 'city_day.png', glow=1.3)
    for x in (-1.4, 1.4): box(.03, .5, .5, M('#7a8aa0', .8), (x * .78, .5, DESK_Z), .006)
    desk(M('#e8e2d6', .4, coat=.3), M('#c3c8cf', .4)); p_cabinet(1.25, .62); p_docbox(1.2, .62, .74)
    p_laptop(-1.25, .2); p_calc(1.12, -.1); p_phone(1.36, -.12); p_stapler(-1.4, -.18); p_clips(-1.05, -.15); p_clock(1.2, 1.85)
    for k, c in enumerate(('#fbe08a', '#9fd4ff')): p_postit(-.95 + k * .1, .87, 1.4 - k * .06, c)
    light('#dfe9f5', .25, .45, (1, .97, .92))
@bg('night')       # 야근 사무실: 어두움 · 스탠드 불빛 · 야경
def _():
    room(M('#3a4256', .7), M('#2a2e38', .8), base=M('#1d1f24', .4)); window(-1.5, -.5, 1.1, 2.05, 'city_night.png', frame_c='#2b2e35', glow=1.6); window(.5, 1.5, 1.1, 2.05, 'city_night.png', frame_c='#2b2e35', glow=1.6)
    desk(WOOD('#6a4a34', '#553a28', 2.5), WOOD('#4a3424', '#3a2618', 2.5)); p_lamp(1.05, .2); p_doctray(-1.2, .2); p_mug(1.4, -.1); p_calendar(-1.45, -.1)
    p_pens(-.95, -.05); p_inkpad(1.25, -.2)
    light('#141a2a', .3, .25, (.8, .86, 1))
@bg('winter')      # 겨울 사무실: 눈 오는 창 · 따뜻한 원목 · 문서 상자
def _():
    room(TILE('#efe6d8', '#ddd0bc', 6.), WOOD('#8a5634', '#6a4024', 2.), base=M('#6a4024', .5)); box(12, .03, 1.0, WOOD('#a87040', '#8a5634', 3., vertical=True), (0, .88, 0), .003)
    window(.5, 1.45, 1.15, 2.05, 'city_winter.png', glow=1.4); window(-1.5, -.6, 1.15, 2.05, 'city_winter.png', glow=1.4)
    desk(WOOD('#d9a66c', '#b07a46', 2.5), WOOD('#8a5634', '#6a4024', 2.5)); p_docbox(1.25, .3, DESK_Z, '#d0a070'); p_docbox(1.25, .3, DESK_Z + .21, '#c09060')
    p_wood_stamp(-1.2, -.1); p_inkpad(-1.38, -.15); p_mug(-1.0, .15); p_calendar(1.38, -.15); plant(-.9, .55, DESK_Z, .8)
    light('#3a4a6a', .3, .6, (1, .85, .7))
def render_bgs(out, only):
    for nm, fn in BGS.items():
        if only and nm not in only: continue
        reset(64); fn(); sc = bpy.context.scene; sc.render.film_transparent = False; game_cam(sc)
        sc.render.filepath = os.path.join(out, 'bg_' + nm + '.png'); bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    if WHAT in ('docs', 'all'): render_docs(OUT, ONLY)
    if WHAT in ('stamps', 'all'): render_stamps(OUT, ONLY)
    if WHAT in ('tray', 'all'): render_tray(OUT, ONLY)
    if WHAT in ('bgs', 'all'): render_bgs(OUT, ONLY)
