# 「도장 타이밍」 소품 렌더 → 게임 도트 에셋
# 실행: python pixelize.py   (art/seal 폴더에서)
# render/seal_<n>_obj.png, render/seal_<n>_shadow.png (8배) → pixel/seal_<n>.png, pixel/seal_<n>_shadow.png (1배, 도트 1칸 = 1px)
# 1) 알파 가중 평균으로 축소(검은/흰 테두리 방지)  2) 알파 이진화  3) 소품별 제한 팔레트
# 4) 실루엣 바깥 1px 외곽선(이웃 색을 어둡게 — 검정 단색 대신)  5) 그림자는 2단계 농도의 따뜻한 어둠
# 결과를 base64로 묶은 pixel/seal_art.js 를 만든다 (index.html의 seal 블록에 들어가는 값).
import base64, io, json, os
import numpy as np
from PIL import Image

S = 8
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, DST = os.path.join(HERE, 'render'), os.path.join(HERE, 'pixel')
os.makedirs(DST, exist_ok=True)
INK = np.array([36, 28, 26], float)
RAMP = {'nameplate': [(0, .26, ['#2a1a12', '#3e281c', '#553726', '#6b4630']), (.26, 2, ['#7a5520', '#a07a2a', '#c99d3e', '#e0bd5e', '#f4dc94'])]}
BOOST = {'stamp': (1.3, 1.2, 1.05), 'inkpad': (1.15, 1.2, 1.1), 'nameplate': (1.05, 1.3, 1.32), 'pen': (1.0, 1.3, 1.1), 'tray_back': (1.0, 1.2, 1.12), 'tray_front': (1.0, 1.2, 1.12), 'sheet': (1.0, 1.05, 1.0)}
ASSETS = {  # name: colours in its palette, outline on/off
    'stamp': (12, True), 'inkpad': (16, True), 'nameplate': (12, True), 'pen': (7, True),
    'tray_back': (8, True), 'tray_front': (6, True), 'sheet': (5, False),
}

def shrink(path):
    a = np.asarray(Image.open(path).convert('RGBA'), float) / 255
    h, w = a.shape[0] // S, a.shape[1] // S
    a = a[:h * S, :w * S].reshape(h, S, w, S, 4)
    al = a[..., 3].mean(axis=(1, 3))
    rgb = (a[..., :3] * a[..., 3:4]).sum(axis=(1, 3)) / np.maximum((a[..., 3:4]).sum(axis=(1, 3)), 1e-6)
    return rgb * 255, al

def build(name, ncol, outline):
    rgb, al = shrink(os.path.join(SRC, f'seal_{name}_obj.png'))
    on = al >= .5
    # the palette comes from the opaque pixels only (transparent ones would pull it toward black)
    flat = rgb[on].clip(0, 255).astype('uint8')
    # small sprites lose their highlights in the average: give colour and contrast back before the palette is picked
    from PIL import ImageEnhance
    fi = Image.fromarray(flat.reshape(1, -1, 3), 'RGB')
    for E, v in ((ImageEnhance.Color, BOOST[name][0]), (ImageEnhance.Contrast, BOOST[name][1]), (ImageEnhance.Brightness, BOOST[name][2])): fi = E(fi).enhance(v)
    flat = np.asarray(fi).reshape(-1, 3)
    q = Image.fromarray(flat.reshape(1, -1, 3), 'RGB').quantize(colors=ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = np.zeros(al.shape + (4,), float); out[on, :3] = np.asarray(q, float).reshape(-1, 3); out[on, 3] = 255
    if name in RAMP:  # gradient map: each material band gets a hand-picked colour ramp by brightness
        L = out[..., :3] @ np.array([.299, .587, .114]) / 255
        for lo, hi, ramp in RAMP[name]:
            m = on & (L >= lo) & (L < hi)
            if not m.any(): continue
            t = (L[m] - L[m].min()) / max(1e-6, L[m].max() - L[m].min())
            idx = np.minimum((t * len(ramp)).astype(int), len(ramp) - 1)
            out[m, :3] = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramp], float)[idx]
    if outline:
        H, W = on.shape; edge = np.zeros_like(on); col = np.zeros(on.shape + (3,))
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            sh = np.zeros_like(on); sc = np.zeros(on.shape + (3,))
            ys, yd = (slice(max(0, -dy), H - max(0, dy)), slice(max(0, dy), H - max(0, -dy)))
            xs, xd = (slice(max(0, -dx), W - max(0, dx)), slice(max(0, dx), W - max(0, -dx)))
            sh[yd, xd] = on[ys, xs]; sc[yd, xd] = out[ys, xs, :3]
            new = sh & ~on & ~edge; col[new] = sc[new]; edge |= new
        out[edge, :3] = col[edge] * .35 + INK * .65; out[edge, 3] = 255
    Image.fromarray(out.astype('uint8'), 'RGBA').save(os.path.join(DST, f'seal_{name}.png'))
    # shadow pass: only where the object is not, two soft levels
    _, sal = shrink(os.path.join(SRC, f'seal_{name}_shadow.png'))
    lvl = np.where(sal > .45, 120, np.where(sal > .15, 64, 0)).astype(float)
    lvl[out[..., 3] > 0] = 0
    sh = np.zeros(al.shape + (4,), float); sh[..., 0], sh[..., 1], sh[..., 2] = 30, 18, 10; sh[..., 3] = lvl
    Image.fromarray(sh.astype('uint8'), 'RGBA').save(os.path.join(DST, f'seal_{name}_shadow.png'))
    return out.shape[1], out.shape[0]

art = {}
for n, (k, ol) in ASSETS.items():
    w, h = build(n, k, ol)
    for suf in ('', '_shadow'):
        b = open(os.path.join(DST, f'seal_{n}{suf}.png'), 'rb').read()
        art[n + suf] = 'data:image/png;base64,' + base64.b64encode(b).decode()
    print(n, w, h)
open(os.path.join(DST, 'seal_art.js'), 'w', encoding='utf-8').write('const SEAL_ART = ' + json.dumps(art, separators=(',', ':')) + ';\n')
print('bytes', sum(len(v) for v in art.values()))

# preview: every asset at x6 on the desk colour
tiles = [Image.open(os.path.join(DST, f'seal_{n}{s}.png')) for n in ASSETS for s in ('_shadow', '')]
pairs = [(tiles[i], tiles[i + 1]) for i in range(0, len(tiles), 2)]
W = sum(p[1].width for p in pairs) * 6 + 12 * len(pairs); H = max(p[1].height for p in pairs) * 6
pv = Image.new('RGBA', (W, H), (176, 128, 86, 255)); x = 0
for shd, im in pairs:
    for layer in (shd, im): pv.alpha_composite(layer.resize((im.width * 6, im.height * 6), Image.NEAREST), (x + 6, 0))
    x += im.width * 6 + 12
pv.save(os.path.join(DST, 'preview_x6.png'))
