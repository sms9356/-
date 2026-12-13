# 퇴근 버스 — Blender 렌더(×4) → 도트(제한 팔레트 · 반투명 단계 · 바깥 외곽선) → bus_assets.js
#   버스 15종: body · inside · doors(본체와 같은 팔레트) · wheel(8장 회전 띠)  /  정류장 10종  /  배경 5종(bus_bg.py)
import os, sys, json, base64
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'v28')); sys.path.insert(0, HERE)
from pixelize_mosq import quant
import bus_models as BM
R = os.path.join(HERE, 'render'); RS = os.path.join(HERE, 'render_stops'); BG = os.path.join(HERE, 'bgs')
PIX = os.path.join(HERE, 'pixel'); WEB = os.path.join(HERE, 'web'); DATA = os.path.join(HERE, 'data'); SHEET = os.path.join(HERE, 'contact_sheets')
for d in (PIX, WEB, DATA, SHEET): os.makedirs(d, exist_ok=True)
S = 4; INK = np.array([22, 18, 34.])
LV = np.array([0, .3, .55, .8, 1.])

def load(p): return np.asarray(Image.open(p).convert('RGBA'), float) / 255
def shrink(a, S=S):
    h, w = a.shape[0] // S, a.shape[1] // S; a = a[:h * S, :w * S].reshape(h, S, w, S, 4)
    al = a[..., 3].mean(axis=(1, 3)); rgb = (a[..., :3] * a[..., 3:4]).sum(axis=(1, 3)) / np.maximum(a[..., 3:4].sum(axis=(1, 3)), 1e-6)
    return rgb * 255, al
def levels(al): q = LV[np.abs(al[..., None] - LV).argmin(-1)]; q[al < .12] = 0; q[al >= .9] = 1; return q
def outer_line(o, k=.38):
    """바깥 테두리만(창 · 문 구멍 안쪽은 건드리지 않음) 1칸 어두운 선"""
    on = o[..., 3] >= 128; H, W = on.shape
    m = Image.fromarray(np.where(on, 255, 0).astype('uint8'), 'L'); ImageDraw.floodfill(m, (0, 0), 128); outside = np.asarray(m) == 128
    edge = np.zeros_like(on); col = np.zeros((H, W, 3))
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        sh = np.zeros_like(on); sc = np.zeros((H, W, 3))
        ys = slice(max(0, -dy), H - max(0, dy)); yd = slice(max(0, dy), H - max(0, -dy)); xs = slice(max(0, -dx), W - max(0, dx)); xd = slice(max(0, dx), W - max(0, -dx))
        sh[yd, xd] = on[ys, xs]; sc[yd, xd] = o[ys, xs, :3]; new = sh & outside & ~edge; col[new] = sc[new]; edge |= new
    o[edge, :3] = col[edge] * k + INK * (1 - k); o[edge, 3] = 255
def pal(parts, ncol, boost=(1.1, 1.08, 1.04)):
    """parts: [(rgb, al)] → 한 팔레트로 양자화한 RGBA 배열 목록"""
    hs = max(p[0].shape[0] for p in parts); W = sum(p[0].shape[1] for p in parts); big = np.zeros((hs, W, 3)); on = np.zeros((hs, W), bool); x = 0
    for rgb, al in parts: hh, ww = al.shape; big[:hh, x:x + ww] = rgb; on[:hh, x:x + ww] = al >= .12; x += ww
    qc = np.zeros((hs, W, 3)); qc[on] = quant(big, on, ncol, boost); outs = []; x = 0
    for rgb, al in parts:
        hh, ww = al.shape; o = np.zeros((hh, ww, 4)); o[..., :3] = qc[:hh, x:x + ww]; o[..., 3] = levels(al) * 255; x += ww; outs.append(o)
    return outs
def pad1(o): return np.pad(o, ((1, 1), (1, 1), (0, 0)))
def img(o): return Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA')
def b64(im, tag):
    p = os.path.join(WEB, tag + '.webp'); im.save(p, 'WEBP', lossless=True, quality=100, method=6); im.save(os.path.join(PIX, tag + '.png'))
    return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def shift(v, d=1):
    if isinstance(v, list): return [shift(x, d) for x in v]
    if isinstance(v, dict): return {k: (shift(x, d) if k not in ('w', 'h', 'n', 'period', 'wr', 'L') else x) for k, x in v.items()}
    return round(v + d, 2) if isinstance(v, (int, float)) and not isinstance(v, bool) else v

def bus(mid):
    m = json.load(open(os.path.join(R, 'meta_%s.json' % mid), encoding='utf-8'))
    b = shrink(load(os.path.join(R, mid + '_body.png'))); d = shrink(load(os.path.join(R, mid + '_doors.png'))); i = shrink(load(os.path.join(R, mid + '_inside.png')))
    ob, od = pal([b, d], 56); oi = pal([i], 40, (1.05, 1.04, 1.02))[0]
    ob, od, oi = pad1(ob), pad1(od), pad1(oi); outer_line(ob)
    # 바퀴: 고해상도에서 돌린 뒤 줄임(8장 · 대칭 주기만큼)
    wi = Image.open(os.path.join(R, mid + '_wheel.png')).convert('RGBA'); n = m['wheel_img']['n']; c = m['wheel_img']['c']; per = m['wheel_img']['period']
    frames = [shrink(np.asarray(wi.rotate(per * k / 8, resample=Image.BICUBIC, center=(c[0] * S, c[1] * S)), float) / 255) for k in range(8)]
    fq = pal(frames, 18)
    strip = np.zeros((n, n * 8, 4))
    for k, f in enumerate(fq): strip[:, k * n:(k + 1) * n] = f
    meta = {k: v for k, v in m.items() if k not in ('w', 'h')}; meta = {k: (shift(v) if k not in ('id', 'name', 'electric', 'kind', 'led_color', 'wheel_img', 'L', 'wr') else v) for k, v in meta.items()}
    meta['led']['w'], meta['led']['h'] = m['led']['w'], m['led']['h']; meta['w'], meta['h'] = m['w'] + 2, m['h'] + 2
    ims = dict(body=img(ob), inside=img(oi), doors=img(od), wheel=img(strip))
    return meta, ims

def stop(sid):
    m = json.load(open(os.path.join(RS, 'meta_%s.json' % sid), encoding='utf-8'))
    a = load(os.path.join(RS, sid + '.png'))
    shm = (a[..., :3].max(-1) < 6 / 255) & (a[..., 3] < 1); ob = a.copy(); ob[shm] = 0; sh = np.zeros_like(a); sh[..., 3] = np.where(shm, a[..., 3], 0)
    rgb, al = shrink(ob); sal = shrink(sh)[1]
    o = pal([(rgb, al)], 40)[0]; o = pad1(o); sal = np.pad(sal, 1); outer_line(o, .45)
    shp = np.zeros(sal.shape + (4,)); shp[..., :3] = (18, 14, 30); shp[..., 3] = np.where(sal > .4, 96, np.where(sal > .14, 48, 0))
    base = img(shp); base.alpha_composite(img(o)); bb = base.getbbox(); base = base.crop(bb)
    dx, dy = 1 - bb[0], 1 - bb[1]
    meta = dict(id=m['id'], name=m['name'], w=base.width, h=base.height, anchor=[round(m['anchor'][0] + dx, 2), round(m['anchor'][1] + dy, 2)])
    for k in ('name', 'bis', 'brand'):
        if k in m: meta[k] = [round(m[k][0] + dx, 2), round(m[k][1] + dy, 2), m[k][2], m[k][3]]
    meta['lights'] = [[round(x + dx, 2), round(y + dy, 2)] for x, y in m['lights']]
    return meta, base

def sheet(ims, cols, tag, scale=2, bg=(52, 40, 92)):
    cw = max(i.width for i in ims) + 4; ch = max(i.height for i in ims) + 4; rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGBA', (cw * cols, ch * rows), bg + (255,))
    for k, im in enumerate(ims): sh.alpha_composite(im, ((k % cols) * cw + 2, (k // cols) * ch + 2))
    sh.resize((sh.width * scale, sh.height * scale), Image.NEAREST).save(os.path.join(SHEET, tag + '.png'))

if __name__ == '__main__':
    A = {'bus': {}, 'stop': {}, 'bg': {}}; META = {'bus': {}, 'stop': {}, 'bg': json.load(open(os.path.join(BG, 'bg_meta.json'), encoding='utf-8'))}
    comp = []; wheels = []
    for mm in BM.MODELS:
        meta, ims = bus(mm['id']); META['bus'][mm['id']] = meta
        A['bus'][mm['id']] = {k: b64(v, '%s_%s' % (mm['id'], k)) for k, v in ims.items()}
        c = Image.new('RGBA', ims['body'].size, (0, 0, 0, 0)); c.alpha_composite(ims['inside'])
        n = meta['wheel_img']['n']; w0 = ims['wheel'].crop((0, 0, n, n))
        for wx, wy in meta['wheels']: c.alpha_composite(w0, (int(round(wx - meta['wheel_img']['c'][0])), int(round(wy - meta['wheel_img']['c'][1]))))
        c.alpha_composite(ims['body']); c.alpha_composite(ims['doors']); comp.append(c); wheels.append(ims['wheel'])
    sheet(comp, 3, 'buses_15'); sheet(wheels, 3, 'wheels_15', 3)
    sims = []
    for k in range(1, 11):
        sid = 'STOP_%02d' % k; meta, im = stop(sid); META['stop'][sid] = meta; A['stop'][sid] = b64(im, sid); sims.append(im)
    sheet(sims, 5, 'stops_10', 3)
    bgs = []
    for b in META['bg']:
        im = Image.open(os.path.join(BG, 'scene_%s.png' % b)).convert('RGBA'); A['bg'][b] = b64(im, 'scene_' + b); bgs.append(im)
    sheet(bgs, 2, 'backgrounds_5')
    js = '/* 퇴근 버스 전용 그림(Blender 버스 15종 · 정류장 10종 렌더 도트화 + 도트 야경 5종) */\nconst BUS_IMG = ' + json.dumps(A, separators=(',', ':')) + ';\nconst BUS_META = ' + json.dumps(META, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(HERE, 'bus_assets.js'), 'w', encoding='utf-8').write(js)
    json.dump(META, open(os.path.join(DATA, 'bus-assets-meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sz = {k: sum(len(x) for v in A[k].values() for x in (v.values() if isinstance(v, dict) else [v])) for k in A}
    print('assets KB', len(js) // 1024, {k: v // 1024 for k, v in sz.items()})
