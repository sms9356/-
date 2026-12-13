# 야근 모기 렌더 → 도트 스프라이트 (art/batch1/pixelize.py와 같은 공정)
# 1) 알파 가중 평균 축소  2) 알파 이진화  3) 제한 팔레트  4) 이웃 색을 어둡게 한 1px 외곽선  5) 그림자 2단계 농도
import os, json, sys
import numpy as np
from PIL import Image, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'render'); DST = os.path.join(HERE, 'pixel'); os.makedirs(DST, exist_ok=True)
INK = np.array([36, 28, 26], float)

def shrink(path, S):
    a = np.asarray(Image.open(path).convert('RGBA'), float) / 255
    h, w = a.shape[0] // S, a.shape[1] // S
    a = a[:h * S, :w * S].reshape(h, S, w, S, 4)
    al = a[..., 3].mean(axis=(1, 3))
    rgb = (a[..., :3] * a[..., 3:4]).sum(axis=(1, 3)) / np.maximum(a[..., 3:4].sum(axis=(1, 3)), 1e-6)
    return rgb * 255, al

def outline(out, on, k=.4):
    H, W = on.shape; edge = np.zeros_like(on); col = np.zeros(on.shape + (3,))
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        sh = np.zeros_like(on); scl = np.zeros(on.shape + (3,))
        ys, yd = (slice(max(0, -dy), H - max(0, dy)), slice(max(0, dy), H - max(0, -dy)))
        xs, xd = (slice(max(0, -dx), W - max(0, dx)), slice(max(0, dx), W - max(0, -dx)))
        sh[yd, xd] = on[ys, xs]; scl[yd, xd] = out[ys, xs, :3]
        new = sh & ~on & ~edge; col[new] = scl[new]; edge |= new
    out[edge, :3] = col[edge] * k + INK * (1 - k); out[edge, 3] = 255

def quant(rgb, on, ncol, boost=(1.12, 1.12, 1.03)):
    flat = rgb[on].clip(0, 255).astype('uint8'); fi = Image.fromarray(flat.reshape(1, -1, 3), 'RGB')
    for E, v in zip((ImageEnhance.Color, ImageEnhance.Contrast, ImageEnhance.Brightness), boost): fi = E(fi).enhance(v)
    q = fi.quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    return np.asarray(q, float).reshape(-1, 3)

def prop(tag, ncol=16):
    rgb, al = shrink(os.path.join(SRC, tag + '_obj.png'), 8)
    # 가장자리 1칸 여유(외곽선 자리)
    rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0))); al = np.pad(al, 1)
    on = al >= .5; out = np.zeros(al.shape + (4,), float)
    out[on, :3] = quant(rgb, on, ncol); out[on, 3] = 255; outline(out, on)
    sal = np.pad(shrink(os.path.join(SRC, tag + '_shadow.png'), 8)[1], 1)
    lvl = np.where(sal > .42, 110, np.where(sal > .14, 58, 0)).astype(float); lvl[out[..., 3] > 0] = 0
    sh = np.zeros(al.shape + (4,), float); sh[..., 0], sh[..., 1], sh[..., 2] = 34, 20, 12; sh[..., 3] = lvl
    o = Image.fromarray(out.astype('uint8'), 'RGBA'); s = Image.fromarray(sh.astype('uint8'), 'RGBA')
    # 그림자 + 본체 합친 한 장(게임은 한 장만 씀). 투명 여백 잘라내기
    comb = s.copy(); comb.alpha_composite(o)
    bb = comb.getbbox(); comb = comb.crop(bb); comb.save(os.path.join(DST, tag + '.png'))
    return bb

def bg(name, ncol=48):
    rgb, al = shrink(os.path.join(SRC, 'bg_' + name + '.png'), 4)
    on = al >= .5; out = np.zeros(al.shape + (4,), float)
    out[on, :3] = quant(rgb, on, ncol, (1.08, 1.06, 1.0)); out[on, 3] = 255
    Image.fromarray(out.astype('uint8'), 'RGBA').save(os.path.join(DST, 'bg_' + name + '.png'))

if __name__ == '__main__':
    meta = json.load(open(os.path.join(SRC, 'meta.json'))); out = {'props': {}, 'bgs': meta['bgs']}
    NC = {'laptop_work': 22, 'laptop_personal': 22, 'monitor': 22, 'cookies': 14, 'plant': 14, 'plant_f1': 14}
    for tag, m in meta['props'].items():
        if not os.path.exists(os.path.join(SRC, tag + '_obj.png')): continue
        bb = prop(tag, NC.get(tag, 16))
        # 좌표를 잘린 그림 기준으로(+1 여백 - 잘린 왼쪽·위)
        fx = lambda p: [round(p[0] + 1 - bb[0], 1), round(p[1] + 1 - bb[1], 1)]
        e = {'w': bb[2] - bb[0], 'h': bb[3] - bb[1], 'ax': fx(m['anchor'])[0], 'ay': fx(m['anchor'])[1]}
        for k, v in m.items():
            if isinstance(v, list) and v and isinstance(v[0], list): e[k] = [fx(p) for p in v]
        out['props'][tag] = e
    for n in meta['bgs']:
        if os.path.exists(os.path.join(SRC, 'bg_' + n + '.png')): bg(n)
    json.dump(out, open(os.path.join(DST, 'meta.json'), 'w'), indent=0)
    print('props', len(out['props']), 'bgs', len(out['bgs']))
