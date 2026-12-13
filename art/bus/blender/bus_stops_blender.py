# 퇴근 버스 — 버스정류장 10종(Blender · 버스와 같은 카메라: 옆모습 정투영 4° · 1 도트 = 1/17.5 m)
#   STOP_XX.png + meta_STOP_XX.json(땅 기준점 · 정류장 이름 칸 · 도착 안내 화면 칸 · 조명 위치)
#   표지판에는 글자 · 숫자를 굽지 않음(이름은 게임이 그림, 노선 번호는 아예 없음 — 정답 힌트 방지)
# 실행: blender -b --python bus_stops_blender.py -- <출력폴더> [STOP_01 ...]
import bpy, math, sys, os, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'v28'))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(ARGS[0]) if ARGS else os.path.join(HERE, 'render_stops'); ONLY = set(ARGS[1:]); sys.argv = [sys.argv[0]]
import mosq_blender as B
from mosq_blender import M, box, cyl, ell, tube, C
B.TEX = os.path.join(HERE, 'tex'); os.makedirs(OUT, exist_ok=True); rad = math.radians
PPM, S, ELEV = 17.5, 4, 4.0; SPP = int(os.environ.get('BUS_SPP', 32))

def EM(col, k=3.):
    m = bpy.data.materials.new('em'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*C(col), 1); e.inputs['Strength'].default_value = k
    nt.links.new(e.outputs[0], o.inputs['Surface']); return m
def IMG(name, emit=0., rough=.4): return M('#ffffff', rough, img=name, emit=emit)
def GL(col='#9fc0dc', a=.22): return M(col, .05, coat=.8, alpha=a)
def bx(x0, x1, y0, y1, z0, z1, mat, bev=0.):
    return box(x1 - x0, y1 - y0, z1 - z0, mat, ((x0 + x1) / 2, (y0 + y1) / 2, z0), bev)
def panel(x0, x1, z0, z1, y, mat, d=.03):
    """y 위치에 카메라를 향한 얇은 판(그림 붙임)"""
    o = bx(x0, x1, y - d, y, z0, z1, mat)
    # 그림이 앞면에 똑바로 붙게: 박스 UV 대신 앞면만 쓰므로 그대로 둠
    return o
def pole(x, h, col='#b9bec7', r=.045, y=0.): c = cyl(r, h, M(col, .3, .8), (x, y, 0)); return c

def sign_plate(x, z, tex, w=.62, h=.42, frame='#d9dde3', y=-.05):
    bx(x - w / 2 - .03, x + w / 2 + .03, y, y + .04, z - .03, z + h + .03, M(frame, .3, .7), .01)
    o = plane_img(x - w / 2, x + w / 2, z, z + h, y - .002, tex); return o
def plane_img(x0, x1, z0, z1, y, tex, emit=0.):
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.scale = (x1 - x0, z1 - z0, 1); o.rotation_euler = (rad(90), 0, 0); o.location = ((x0 + x1) / 2, y, (z0 + z1) / 2)
    o.data.materials.append(IMG(tex, emit)); return o

def bench(x0, x1, y=.35, wood=True, col='#9a6a42'):
    m = M(col, .55) if wood else M('#9aa3ad', .3, .8)
    for k in range(3): bx(x0, x1, y - .2 + k * .13, y - .1 + k * .13, .44, .48, m, .01)
    for k in range(2): bx(x0, x1, y + .18, y + .21, .6 + k * .14, .7 + k * .14, m, .01)
    for x in (x0 + .1, x1 - .1): bx(x - .03, x + .03, y - .2, y + .2, 0, .44, M('#3c3f46', .4, .6))

def shelter(x0, x1, h=2.45, frame='#5b6270', roof='glass', back='glass', light=True, depth=1.3, sides=True):
    fm = M(frame, .35, .6); y0, y1 = -.1, depth
    for x in (x0, x1): bx(x - .05, x + .05, y1 - .1, y1, 0, h, fm); bx(x - .05, x + .05, y0, y0 + .1, 0, h - .1, fm)
    if roof == 'glass': bx(x0 - .15, x1 + .15, y0 - .25, y1 + .1, h, h + .05, GL('#b8d4ea', .35)); bx(x0 - .15, x1 + .15, y0 - .25, y0 - .18, h - .05, h + .08, fm)
    elif roof == 'metal': bx(x0 - .2, x1 + .2, y0 - .3, y1 + .1, h, h + .12, M(frame, .4, .5), .02)
    elif roof == 'corr':
        for k in range(int((x1 - x0 + .4) / .12)): bx(x0 - .2 + k * .12, x0 - .14 + k * .12, y0 - .3, y1 + .1, h + (k % 2) * .03, h + .06 + (k % 2) * .03, M('#7a8a6a', .6, .4))
    if back == 'glass': bx(x0, x1, y1 - .08, y1 - .05, .25, h - .15, GL())
    elif back == 'ads': pass
    if sides: bx(x1 - .04, x1 + .04, .1, y1 - .1, .25, h - .15, GL('#a8c6e0', .2))
    if light: bx(x0 + .2, x1 - .2, y0 + .1, y0 + .25, h - .06, h - .02, EM('#fff2cc', 4.))
    return y0

def ads(x0, x1, z0, z1, y, tag):
    bx(x0 - .05, x1 + .05, y, y + .08, z0 - .05, z1 + .05, M('#3a3f4a', .4, .5)); plane_img(x0, x1, z0, z1, y - .002, 'ad_%s.png' % tag, 1.2)

def bis(x0, x1, z0, z1, y=-.02):
    bx(x0 - .05, x1 + .05, y, y + .1, z0 - .05, z1 + .05, M('#2b2f38', .35, .6), .01); bx(x0, x1, y - .01, y, z0, z1, M('#050608', .3))
    return (x0, z1, x1, z0)

STOPS = {}
def stop(id, name):
    def deco(fn): STOPS[id] = (fn, name); return fn
    return deco

@stop('STOP_01', '일반 파란색 버스정류장 표지판')
def _(m):
    pole(1.0, 2.9); sign_plate(1.0, 2.35, 'sign_blue.png'); m['name'] = (.66, 2.24, 1.34, 2.08); bx(.66, 1.34, -.07, -.03, 2.06, 2.26, M('#f5f6f8', .5))
    bx(.82, 1.18, -.08, 0, 1.1, 1.75, M('#d9dde3', .4, .5), .01); plane_img(.85, 1.15, 1.14, 1.71, -.085, 'route_0.png')
    bench(1.6, 2.6, .45, wood=False)
@stop('STOP_02', '유리 지붕형 정류장')
def _(m):
    shelter(.2, 4.0); bench(.8, 2.6, .7, wood=False); ads(2.95, 3.75, .5, 2.0, 1.1, 'a')
    pole(-.3, 2.9); sign_plate(-.3, 2.35, 'sign_blue.png'); m['name'] = (-.64, 2.24, .04, 2.08); bx(-.64, .04, -.07, -.03, 2.06, 2.26, M('#f5f6f8', .5)); m['lights'] = [(2.1, 2.42)]
@stop('STOP_03', '전광판형 스마트 정류장')
def _(m):
    shelter(.2, 4.4, 2.6, '#3d4452', 'metal'); bench(.6, 2.2, .7, wood=False); ads(3.4, 4.2, .5, 2.1, 1.15, 'b')
    m['bis'] = bis(.7, 2.9, 2.05, 2.4, .02); bx(1.75, 1.85, .0, .1, 2.45, 2.6, M('#3d4452', .4, .6))
    pole(-.3, 3.0, '#8a929e'); sign_plate(-.3, 2.45, 'sign_blue.png'); m['name'] = (-.64, 2.34, .04, 2.18); bx(-.64, .04, -.07, -.03, 2.16, 2.36, M('#f5f6f8', .5)); m['lights'] = [(2.3, 2.55)]
@stop('STOP_04', '구형 철제 정류장')
def _(m):
    shelter(.3, 3.4, 2.3, '#4f6b52', 'corr', back='none', light=False, sides=False)
    for k in range(6): bx(.3, 3.4, 1.08, 1.12, .35 + k * .3, .4 + k * .3, M('#4f6b52', .5, .5))
    bench(.8, 2.6, .7, wood=True, col='#7a5a3a'); pole(-.2, 2.7, '#6f7680'); sign_plate(-.2, 2.15, 'sign_blue.png', frame='#a4aab2')
    m['name'] = (-.54, 2.04, .14, 1.88); bx(-.54, .14, -.07, -.03, 1.86, 2.06, M('#eeeeea', .5)); bx(3.0, 3.06, -.2, -.14, 2.1, 2.3, EM('#ffd9a0', 2.)); m['lights'] = [(3.03, 2.2)]
@stop('STOP_05', '목재 벤치형 정류장')
def _(m):
    wd = M('#9a6a42', .55)
    for x in (.4, 3.0): bx(x - .07, x + .07, .9, 1.04, 0, 2.3, wd)
    bx(.1, 3.3, -.1, 1.2, 2.3, 2.4, M('#6e4a2e', .6), .02); bx(.1, 3.3, -.15, -.08, 2.22, 2.42, wd)
    bench(.7, 2.7, .6, wood=True); pole(-.3, 2.7); sign_plate(-.3, 2.15, 'sign_green.png'); m['name'] = (-.64, 2.04, .04, 1.88); bx(-.64, .04, -.07, -.03, 1.86, 2.06, M('#f5f6f8', .5))
    bx(1.6, 1.8, -.05, .05, 2.12, 2.22, EM('#ffdca0', 3.)); m['lights'] = [(1.7, 2.17)]
@stop('STOP_06', '회사 앞 정류장')
def _(m):
    shelter(.2, 4.2, 2.6, '#1f2c5e', 'metal'); bx(.05, 4.35, -.48, -.4, 2.55, 2.75, M('#d8b048', .3, .8))
    bench(.7, 2.5, .7, wood=False); ads(3.2, 4.0, .5, 2.1, 1.15, 'c'); m['brand'] = (.8, 2.73, 3.6, 2.57)
    pole(-.3, 3.0, '#d8b048'); sign_plate(-.3, 2.45, 'sign_navy.png', frame='#d8b048'); m['name'] = (-.64, 2.34, .04, 2.18); bx(-.64, .04, -.07, -.03, 2.16, 2.36, M('#f5f6f8', .5)); m['lights'] = [(2.2, 2.55)]
@stop('STOP_07', '도심 중앙차로형 정류장')
def _(m):
    fm = M('#6c7584', .35, .6)
    for x in (0., 2.5, 5.0): bx(x - .07, x + .07, .4, .54, 0, 3.0, fm)
    bx(-.4, 5.4, -.4, 1.5, 3.0, 3.18, M('#c3cad4', .3, .5), .03); bx(-.4, 5.4, -.45, -.38, 2.92, 3.2, M('#c83d33', .4))
    bx(.3, 4.7, -.05, .0, .45, 1.0, GL('#b0cce4', .3)); bx(.3, 4.7, -.06, -.02, .95, 1.0, fm)
    for x in [.3 + k * .55 for k in range(9)]: bx(x - .02, x + .02, -.06, -.02, 0, 1.0, fm)
    m['bis'] = bis(1.0, 4.0, 2.45, 2.8, .3); bx(2.45, 2.55, .3, .4, 2.85, 3.0, fm)
    bx(.6, 4.4, .38, .5, 2.9, 2.95, EM('#fff2cc', 4.)); m['lights'] = [(1.5, 2.93), (3.5, 2.93)]
    sign_plate(-.1, 2.3, 'sign_red.png', frame='#c3cad4', y=.35); m['name'] = (-.44, 2.19, .24, 2.03); bx(-.44, .24, .33, .37, 2.01, 2.21, M('#f5f6f8', .5))
@stop('STOP_08', '주택가 소형 정류장')
def _(m):
    pole(1.0, 2.6, '#9aa0a8'); sign_plate(1.0, 2.05, 'sign_green.png', w=.5, h=.34); m['name'] = (.73, 1.96, 1.27, 1.82); bx(.73, 1.27, -.07, -.03, 1.8, 1.98, M('#f5f6f8', .5))
    bench(1.5, 2.4, .45, wood=True, col='#b07a4a'); bx(2.7, 2.9, .3, .5, 0, .8, M('#3f6b4a', .6)); ell(.3, .3, .26, M('#2f5a3a', .7), (2.8, .4, .95))
@stop('STOP_09', '겨울철 밀폐형 정류장')
def _(m):
    fm = M('#e2e6ec', .35, .5)
    for x in (.2, 4.0): bx(x - .06, x + .06, -.1, 1.3, 0, 2.5, fm)
    bx(.0, 4.2, -.2, 1.4, 2.5, 2.7, fm, .03); bx(.0, 4.2, -.25, 1.4, 2.66, 2.76, M('#ffffff', .6))
    bx(.2, 4.0, -.1, -.05, .1, 2.45, GL('#c8e0f4', .2)); bx(.2, 4.0, 1.2, 1.25, .1, 2.45, GL('#b8d0e8', .25))
    for x in (1.4, 2.6): bx(x - .03, x + .03, -.12, -.06, .1, 2.45, fm)
    bx(2.65, 2.7, -.13, -.07, 1.0, 1.4, M('#9aa3ad', .3, .8)); bench(.6, 2.2, .7, wood=True, col='#a8774a')
    bx(.6, 3.6, .1, .3, 2.4, 2.45, EM('#ffd9a0', 5.)); m['lights'] = [(2.1, 2.42)]
    pole(4.6, 2.9); sign_plate(4.6, 2.35, 'sign_blue.png'); m['name'] = (4.26, 2.24, 4.94, 2.08); bx(4.26, 4.94, -.07, -.03, 2.06, 2.26, M('#f5f6f8', .5))
@stop('STOP_10', '지력상사 통근버스 정류장')
def _(m):
    pole(1.0, 3.0, '#1f2c5e', .06); bx(.55, 1.45, -.07, .0, 1.9, 2.8, M('#1f2c5e', .35, .4), .02); bx(.58, 1.42, -.08, -.07, 2.0, 2.7, M('#d8b048', .3, .8))
    bx(.62, 1.38, -.09, -.075, 2.04, 2.66, M('#1f2c5e', .35, .4)); m['brand'] = (.62, 2.66, 1.38, 2.04)
    bx(.75, 1.25, -.09, 0, 1.1, 1.75, M('#2b3a70', .4, .5), .01); m['bis'] = bis(.8, 1.2, 1.45, 1.7, -.1)
    bench(1.6, 2.8, .45, wood=False); bx(1.5, 2.9, .2, .3, 1.0, 2.5, GL('#b8cde6', .2)); bx(1.45, 2.95, .1, .4, 2.5, 2.58, M('#1f2c5e', .4, .4))
    m['name'] = (.62, 1.04, 1.38, .9); bx(.62, 1.38, -.08, -.02, .88, 1.06, M('#f0d27e', .4))

def lights(k=1.):
    sc = bpy.context.scene; w = sc.world; w.node_tree.nodes['Background'].inputs['Color'].default_value = (*C('#4a4670'), 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .55
    bpy.ops.object.light_add(type='AREA', location=(2, -4.5, 9)); a = bpy.context.object; a.data.energy = 1500 * k; a.data.size = 5; a.data.color = (1, .87, .7)
    a.rotation_euler = (Vector((2, 0, 1.2)) - a.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.light_add(type='AREA', location=(-3, -5, 4)); f = bpy.context.object; f.data.energy = 400 * k; f.data.size = 3; f.data.color = (1, .8, .6)
    f.rotation_euler = (Vector((2, 0, 1.2)) - f.location).to_track_quat('-Z', 'Y').to_euler()

def render(id):
    fn, name = STOPS[id]; sc = B.reset(SPP); m = {}; fn(m); lights(.85)
    bpy.ops.mesh.primitive_plane_add(size=12, location=(2, 1, 0)); f = bpy.context.object; f.is_shadow_catcher = True
    x0, x1, z1 = -1.2, 5.8, 3.5; e = rad(ELEV)
    w = int(math.ceil((x1 - x0) * PPM)) + 2; v0 = -.6 * math.sin(e); v1 = 1.5 * math.sin(e) + z1 * math.cos(e); h = int(math.ceil((v1 - v0) * PPM)) + 2
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h) / PPM; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    cx = x0 + (w / 2 - 1) / PPM; vz = v1 - (h / 2 - 1) / PPM
    co.location = (cx, -30 * math.cos(e), vz / math.cos(e) + 30 * math.sin(e)); co.rotation_euler = (rad(90 - ELEV), 0, 0); cam.clip_end = 80
    sc.render.resolution_x, sc.render.resolution_y = w * S, h * S; bpy.context.view_layer.update()
    P = lambda p: [round(v, 2) for v in ((lambda q: (q.x * sc.render.resolution_x / S, (1 - q.y) * sc.render.resolution_y / S))(world_to_camera_view(sc, co, Vector(p))))]
    meta = dict(id=id, name=name, w=w, h=h, anchor=P((0, 0, 0)))
    for k in ('name', 'bis', 'brand'):
        if k in m: a = P((m[k][0], -.1, m[k][1])); b = P((m[k][2], -.1, m[k][3])); meta[k] = [a[0], a[1], b[0] - a[0], b[1] - a[1]]
    meta['lights'] = [P((x, -.1, z)) for x, z in m.get('lights', [])]
    sc.render.filepath = os.path.join(OUT, id + '.png'); bpy.ops.render.render(write_still=True)
    json.dump(meta, open(os.path.join(OUT, 'meta_%s.json' % id), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

for id in STOPS:
    if ONLY and id not in ONLY: continue
    render(id); print('DONE', id, flush=True)
print('STOPS_DONE')
