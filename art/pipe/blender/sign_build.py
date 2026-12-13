# 결재냐 반려냐 — 렌더 → 도트(426×274) · 하늘 · 아이콘 · 서명/도장 → sign_assets.js
import os, sys, json, io, base64, random
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'v28'))
from pixelize_mosq import shrink, outline, quant
PIX = os.path.join(HERE, 'pixel'); WEB = os.path.join(HERE, 'web'); DATA = os.path.join(HERE, 'data')
for d in (PIX, WEB, DATA): os.makedirs(d, exist_ok=True)
AW, AH = 426, 274
SC = {'dusk': 'r1', 'night': 'r2', 'day': 'r3'}

def obj_layer(path, ncol, S=4, line=True):
    rgb, al = shrink(path, S); on = al >= .5; out = np.zeros(al.shape + (4,), float)
    out[on, :3] = quant(rgb, on, ncol); out[on, 3] = 255
    if line: outline(out, on, .45)
    return out
def shadow_layer(path, S=4, col=(30, 18, 10), other=None):
    # 그림자 받이는 방 자체가 가린 주변광까지 담음 → 두 그림자 패스에 공통인 부분(최솟값)을 바탕으로 보고 나눠서 물체 그림자만 남김
    al = shrink(path, S)[1]
    if other is not None:
        base = np.minimum(al, shrink(other, S)[1]); al = np.clip(1 - (1 - al) / np.maximum(1 - base, .05), 0, 1)
    lvl = np.where(al > .4, 105, np.where(al > .13, 55, 0)).astype(float)
    sh = np.zeros(al.shape + (4,), float); sh[..., 0], sh[..., 1], sh[..., 2] = col; sh[..., 3] = lvl; return sh
def img(a): return Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')

def sky(name, rr):
    im = Image.new('RGBA', (AW, AH), (0, 0, 0, 255)); d = ImageDraw.Draw(im); lights = []
    bands = {'dusk': ['#2b2152', '#3f2a63', '#5e3571', '#8a4572', '#c35c68', '#ec8a5c', '#f8b766'],
             'night': ['#0b1024', '#0f1631', '#14203f', '#1a2a4c', '#22345a', '#2b3f66', '#33496e'],
             'day': ['#6fb2ec', '#7cbcf0', '#8ac5f2', '#99cff4', '#a9d8f6', '#bce2f7', '#d2ecf8']}[name]
    h = 150 // len(bands)
    for i, c in enumerate(bands): d.rectangle([0, i * h, AW, (i + 1) * h + 1], fill=c)
    d.rectangle([0, len(bands) * h, AW, AH], fill=bands[-1])
    if name == 'night':
        for _ in range(60): x, y = rr.randrange(AW), rr.randrange(90); d.point((x, y), fill='#e8ecff' if rr.random() < .5 else '#9fb0e0')
        d.ellipse([330, 20, 344, 34], fill='#f3eccb'); d.ellipse([335, 18, 349, 32], fill=bands[1])
    if name == 'dusk': d.ellipse([290, 92, 330, 132], fill='#ffd27a')
    if name == 'day':
        for cx, cy in ((80, 40), (250, 26), (370, 52)):
            for k in range(5): d.ellipse([cx - 22 + k * 9, cy - 6 - (k % 2) * 4, cx + k * 9, cy + 8], fill='#ffffff')
    # 빌딩 2줄(먼 쪽 · 가까운 쪽) + 불 켜진 창
    far = {'dusk': '#4a2f5e', 'night': '#151d36', 'day': '#9fb8d0'}[name]; near = {'dusk': '#2f2140', 'night': '#0d1326', 'day': '#7e96b0'}[name]
    win = {'dusk': ['#ffd27a', '#ffb05a'], 'night': ['#ffd98a', '#9fd0ff', '#ffe9b0'], 'day': ['#cfe6f7', '#b5d3ea']}[name]
    for layer, col, base, hmin, hmax, wr in ((0, far, 150, 20, 60, (14, 30)), (1, near, 170, 30, 90, (18, 40))):
        x = -rr.randint(0, 10)
        while x < AW:
            w = rr.randint(*wr); top = base - rr.randint(hmin, hmax); d.rectangle([x, top, x + w, AH], fill=col)
            if layer == 1 or name != 'day':
                for yy in range(top + 4, AH - 4, 6):
                    for xx in range(x + 3, x + w - 2, 5):
                        if rr.random() < (.42 if name == 'night' else .3):
                            c = rr.choice(win); d.rectangle([xx, yy, xx + 1, yy + 2], fill=c)
                            if name != 'day' and rr.random() < .25: lights.append([xx, yy, c])
            x += w + rr.randint(1, 6)
    return im, lights[:40]

def b64(im, path):
    im.save(path, 'WEBP', lossless=True, quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(open(path, 'rb').read()).decode()

if __name__ == '__main__':
    rr = random.Random(46); A = {'scenes': {}, 'icons': {}, 'sig': {}, 'seal': {}, 'approve': [], 'reject': []}; meta = {}
    NC = {'dusk': (48, 28, 26), 'night': (48, 26, 24), 'day': (48, 28, 26)}
    for n, r in SC.items():
        R = os.path.join(HERE, r); m = json.load(open(os.path.join(R, 'meta.json')))[n]; nb, nm, nf = NC[n]
        bg = obj_layer(os.path.join(R, n + '_bg.png'), nb, line=False)
        mon = img(shadow_layer(os.path.join(R, n + '_mon_shadow.png'), other=os.path.join(R, n + '_front_shadow.png'))); mon.alpha_composite(img(obj_layer(os.path.join(R, n + '_mon_obj.png'), nm)))
        fr = img(shadow_layer(os.path.join(R, n + '_front_shadow.png'), other=os.path.join(R, n + '_mon_shadow.png'))); fr.alpha_composite(img(obj_layer(os.path.join(R, n + '_front_obj.png'), nf)))
        sk, lights = sky(n, rr)
        layers = {'sky': sk, 'bg': img(bg), 'mon': mon, 'front': fr}
        for k, im in layers.items(): im.save(os.path.join(PIX, '%s_%s.png' % (n, k)))
        ent = {}
        for k, im in layers.items():
            bb = im.getbbox() if k in ('mon', 'front') else (0, 0, AW, AH); c = im.crop(bb)
            ent[k] = {'u': b64(c, os.path.join(WEB, '%s_%s.webp' % (n, k))), 'x': bb[0], 'y': bb[1]}
        A['scenes'][n] = ent; meta[n] = {**m, 'lights': lights}
        prev = sk.copy(); [prev.alpha_composite(layers[k]) for k in ('bg', 'mon', 'front')]
        prev.resize((AW * 2, AH * 2), Image.NEAREST).save(os.path.join(HERE, 'prev_scene_%s.png' % n))
    # 결재 도장 손잡이(움직이는 도구)
    t = img(obj_layer(os.path.join(HERE, 'r1', 'tool_obj.png'), 14, S=12)); t = t.crop(t.getbbox()); t.save(os.path.join(PIX, 'tool.png'))
    A['tool'] = {'u': b64(t, os.path.join(WEB, 'tool.webp')), 'w': t.width, 'h': t.height}
    for f in sorted(os.listdir(os.path.join(HERE, 'icons'))):
        A['icons'][f[:-4]] = b64(Image.open(os.path.join(HERE, 'icons', f)), os.path.join(WEB, 'icon_' + f[:-4] + '.webp'))
    mk = json.load(open(os.path.join(HERE, 'marks', 'marks.json'), encoding='utf-8'))
    M = lambda f: b64(Image.open(os.path.join(HERE, 'marks', f)), os.path.join(WEB, f[:-4] + '.webp'))
    for nm, lst in mk['signatures'].items(): A['sig'][nm] = [{'u': M(s['file']), 'w': s['w'], 'h': s['h']} for s in lst]
    for nm, lst in mk['seals'].items(): A['seal'][nm] = [{'u': M(s['file']), 'w': s['w'], 'h': s['h'], 'k': s['kind']} for s in lst]
    for key in ('approve', 'reject'): A[key] = [{'u': M(s['file']), 'w': s['w'], 'h': s['h'], 't': s['text']} for s in mk[key]]
    A['audit'] = {'u': M('audit.png'), 'w': mk['audit']['w'], 'h': mk['audit']['h']}
    js = '/* 결재냐 반려냐 전용 그림(Blender 렌더 도트화 · 코드 도트 아이콘 · 가상 서명/도장) */\nconst SIGN_IMG = ' + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + ';\nconst SIGN_SCENES = ' + json.dumps(meta, ensure_ascii=False) + ';\n'
    open(os.path.join(HERE, 'sign_assets.js'), 'w', encoding='utf-8').write(js)
    json.dump(meta, open(os.path.join(DATA, 'sign-scenes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(mk, open(os.path.join(DATA, 'sign-marks.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('assets', round(len(js) / 1024), 'KB')
