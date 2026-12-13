# 정수기 배관 — Blender 렌더 → 도트(×4 축소 · 제한 팔레트 · 반투명 단계) · 하늘 · 물길 마스크 → pipe_assets.js
#   그림자 받이(shadow catcher) 픽셀은 색이 0(검정)이고 알파만 있음 → 물체와 그림자를 나눠 처리
import os, sys, json, base64, random
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'v28')); sys.path.insert(0, os.path.join(HERE, '..', 'v29'))
from pixelize_mosq import outline, quant
from sign_build import sky
R = os.path.join(HERE, 'render'); PIX = os.path.join(HERE, 'pixel'); WEB = os.path.join(HERE, 'web'); DATA = os.path.join(HERE, 'data'); SHEET = os.path.join(HERE, 'contact_sheets')
for d in (PIX, WEB, DATA, SHEET): os.makedirs(d, exist_ok=True)
AW, AH, S = 426, 274, 4
MATS = ['steel', 'copper', 'acrylic', 'pvc', 'industrial']; SHAPES = ['h', 'v', 'ur', 'rd', 'dl', 'lu']

def load(name): return np.asarray(Image.open(os.path.join(R, name)).convert('RGBA'), float) / 255
def shrink_a(a, S=S):
    h, w = a.shape[0] // S, a.shape[1] // S; a = a[:h * S, :w * S].reshape(h, S, w, S, 4)
    al = a[..., 3].mean(axis=(1, 3)); rgb = (a[..., :3] * a[..., 3:4]).sum(axis=(1, 3)) / np.maximum(a[..., 3:4].sum(axis=(1, 3)), 1e-6)
    return rgb * 255, al
def split(a):
    """그림자 받이(검정 · 반투명)와 물체를 나눔"""
    shm = (a[..., :3].max(-1) < 6 / 255) & (a[..., 3] < 1)
    ob = a.copy(); ob[shm] = 0; sh = np.zeros_like(a); sh[..., 3] = np.where(shm, a[..., 3], 0); return ob, sh
LV = np.array([0, .3, .55, .8, 1.])
def alpha_levels(al):
    q = LV[np.abs(al[..., None] - LV).argmin(-1)]; q[al < .12] = 0; q[al >= .88] = 1; return q
def shadow_px(al, col=(24, 22, 30)):
    lvl = np.where(al > .42, 100, np.where(al > .14, 52, 0)).astype(float)
    o = np.zeros(al.shape + (4,)); o[..., :3] = col; o[..., 3] = lvl; return o
def soft(names, ncol, line=False, solid=False):
    """여러 그림을 한 팔레트로. 반환: RGBA 배열 목록"""
    parts = []
    for n in names:
        ob, sh = split(load(n)); rgb, al = shrink_a(ob); sal = shrink_a(sh)[1]; parts.append((rgb, al, sal))
    hs = max(p[0].shape[0] for p in parts); W = sum(p[0].shape[1] for p in parts)
    big = np.zeros((hs, W, 3)); on = np.zeros((hs, W), bool); x = 0
    for rgb, al, _ in parts:
        hh, ww = al.shape; big[:hh, x:x + ww] = rgb; on[:hh, x:x + ww] = al >= .12; x += ww
    qc = np.zeros((hs, W, 3)); qc[on] = quant(big, on, ncol)
    outs = []; x = 0
    for rgb, al, sal in parts:
        hh, ww = al.shape; o = np.zeros((hh, ww, 4)); o[..., :3] = qc[:hh, x:x + ww]; x += ww
        o[..., 3] = (np.where(al >= .5, 1, 0) if solid else alpha_levels(al)) * 255
        if line: outline(o, o[..., 3] >= 128, .45)
        base = Image.fromarray(shadow_px(sal).astype('uint8'), 'RGBA'); base.alpha_composite(Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA'))
        outs.append(base)
    return outs
def mask(name):
    al = shrink_a(load(name))[1]; o = np.zeros(al.shape + (4,), 'uint8'); o[al >= .5] = 255; return Image.fromarray(o, 'RGBA')
def b64(im, tag):
    p = os.path.join(WEB, tag + '.webp'); im.save(p, 'WEBP', lossless=True, quality=100, method=6)
    im.save(os.path.join(PIX, tag + '.png'))
    return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def sheet(ims, cols, tag, scale=3, bg=(52, 58, 66)):
    cw = max(i.width for i in ims) + 4; ch = max(i.height for i in ims) + 4; rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGBA', (cw * cols, ch * rows), bg + (255,))
    for k, im in enumerate(ims): sh.alpha_composite(im, ((k % cols) * cw + 2, (k // cols) * ch + 2))
    sh.resize((sh.width * scale, sh.height * scale), Image.NEAREST).save(os.path.join(SHEET, tag + '.png'))

if __name__ == '__main__':
    meta = {}
    for f in os.listdir(R):
        if f.startswith('meta_') and f.endswith('.json'): meta.update(json.load(open(os.path.join(R, f))))
    A = {'tiles': {}, 'inlet': {'w': meta['inlet']['w'], 'h': meta['inlet']['h']}, 'outlet': {k: meta['outlet'][k] for k in ('w', 'h', 'row_y', 'nozzle')}, 'disp': [], 'cups': [], 'bg': {}}
    tsheet = []
    for mt in MATS:
        names = ['pipe_%s_%s_obj.png' % (mt, s) for s in SHAPES] + ['inlet_%s_obj.png' % mt, 'outlet_%s_obj.png' % mt]
        ims = soft(names, 40)
        A['tiles'][mt] = {s: {'u': b64(ims[k], 'pipe_%s_%s' % (mt, s)), 'm': b64(mask('pipe_%s_%s_mask.png' % (mt, s)), 'pipe_%s_%s_mask' % (mt, s))} for k, s in enumerate(SHAPES)}
        A['inlet'][mt] = {'u': b64(ims[6], 'inlet_' + mt), 'm': b64(mask('inlet_%s_mask.png' % mt), 'inlet_%s_mask' % mt)}
        A['outlet'][mt] = {'u': b64(ims[7], 'outlet_' + mt), 'm': b64(mask('outlet_%s_mask.png' % mt), 'outlet_%s_mask' % mt)}
        tsheet += ims
    sheet(tsheet, 8, 'pipes_5_materials')
    ims = soft(['board_obj.png', 'pipe_cap_obj.png'], 40)
    A['board'] = b64(ims[0], 'board'); A['cap'] = b64(ims[1], 'cap')
    ext = soft(['ext_%s_obj.png' % k for k in ('tee', 'cross', 'capend', 'valve')], 32)
    for k, im in zip(('tee', 'cross', 'capend', 'valve'), ext): im.save(os.path.join(PIX, 'ext_%s.png' % k))     # 확장용(게임에서는 안 씀)
    sh = soft(['shelf_obj.png'], 20, line=True)[0]; A['shelf'] = {'u': b64(sh, 'shelf'), 'top': meta['shelf']['top']}
    dims = soft(['disp%d_obj.png' % k for k in range(5)], 48, line=True)
    for k, im in enumerate(dims):
        m = meta['disp%d' % k]; A['disp'].append({'u': b64(im, 'disp%d' % k), 'm': b64(mask('disp%d_mask.png' % k), 'disp%d_mask' % k), 'nozzle': m['nozzle'], 'floor': m['floor']})
    sheet(dims, 5, 'dispensers_5', 2)
    cims = soft(['cup%d_obj.png' % k for k in range(10)], 40, line=True)
    for k, im in enumerate(cims):
        m = meta['cup%d' % k]; A['cups'].append({'u': b64(im, 'cup%d' % k), 'm': b64(mask('cup%d_mask.png' % k), 'cup%d_mask' % k), 'base': m['base'], 'top': m['top'], 'bottom': m['bottom'], 'clear': m['clear']})
    sheet(cims, 5, 'cups_10', 4)
    rr = random.Random(47); scenes = {}
    for name in ('office', 'night', 'cafeteria', 'meeting', 'maint'):
        sk_name = meta['bg_' + name]['sky']
        bg = soft(['bg_%s_bg.png' % name], 48, solid=True)[0]
        fr = soft(['bg_%s_front.png' % name], 32, line=True)[0]
        sk, lights = sky(sk_name, rr)
        A['bg'][name] = {'sky': b64(sk, 'bg_%s_sky' % name), 'bg': b64(bg, 'bg_%s_bg' % name), 'front': b64(fr, 'bg_%s_front' % name), 'lights': lights}
        scenes[name] = {'sky': sk_name, 'desk_y': meta['bg_' + name]['desk_y'], 'lights': len(lights)}
        pv = sk.copy(); pv.alpha_composite(bg); pv.alpha_composite(fr); pv.resize((AW * 2, AH * 2), Image.NEAREST).save(os.path.join(SHEET, 'scene_%s.png' % name))
    js = '/* 정수기 배관 전용 그림(Blender 렌더 도트화 · 재질 5 · 정수기 5 · 컵 10 · 배경 5) */\nconst PIPE_IMG = ' + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(HERE, 'pipe_assets.js'), 'w', encoding='utf-8').write(js)
    json.dump({'scenes': scenes, 'inlet': A['inlet']['w'], 'outlet': {k: A['outlet'][k] for k in ('w', 'h', 'row_y', 'nozzle')},
               'disp': [{k: d[k] for k in ('nozzle', 'floor')} for d in A['disp']], 'cups': [{k: c[k] for k in ('base', 'top', 'bottom', 'clear')} for c in A['cups']]},
              open(os.path.join(DATA, 'pipe-assets-meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('assets', round(len(js) / 1024), 'KB')
