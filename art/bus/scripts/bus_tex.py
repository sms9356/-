# 퇴근 버스 — 차체 도색(옆면 투영 텍스처) 15종 · 정류장 표지판 그림 · 노선도 그림 (시스템 파이썬 + PIL)
#   차체 텍스처: 1 m = 100 px, 가로 u = x / L, 세로 v = z / (H + .1). Blender가 월드 좌표로 투영해서 씀
import os, sys, random
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bus_models as BM
TEX = os.path.join(HERE, 'tex'); os.makedirs(TEX, exist_ok=True)
K = 100

def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
def shade(c, f): r, g, b = hx(c); return tuple(max(0, min(255, int(v * f))) for v in (r, g, b))

def livery(m):
    L, H = m['L'], m['H']; HT = H + .1; w, h = int(L * K), int(HT * K); p = m['paint']
    im = Image.new('RGB', (w, h), hx(p['base'])); d = ImageDraw.Draw(im)
    X = lambda x: int(round(x * K)); Z = lambda z: int(round(h - z * K))
    def rect(x0, z0, x1, z1, col): d.rectangle([X(x0), Z(z1), X(x1) - 1, Z(z0) - 1], fill=col)
    z0, z1 = m['win']; gc = m['gc']
    rect(0, -1, L, .52 if m['kind'] != 'retro' else .5, p['skirt'])
    for s in p.get('shapes', []):
        if s[0] == 'rect': rect(*s[1], s[2])
        elif s[0] == 'poly': d.polygon([(X(x), Z(z)) for x, z in s[1]], fill=s[2])
        elif s[0] == 'circ': cx, cz, r = s[1]; d.ellipse([X(cx - r), Z(cz + r), X(cx + r), Z(cz - r)], fill=s[2])
    # 창문 띠(검은 유리 테) · 앞유리 감싸기 · 지붕 테
    if m['kind'] != 'retro':
        rect(0, z0 - .08, L, z1 + .1, p['band'])
        rect(0, z0 - .2, m['doors'][0]['x0'] + .02, H - .12, p['band'])      # 앞유리가 옆으로 돌아오는 부분
        rect(L - .22, z0 - .08, L, H - .2, p['band'])
    else:
        rect(0, z0 - .06, L, z0 - .02, shade(p['base'], .8)); rect(0, z1 + .02, L, z1 + .06, shade(p['base'], .8))
        rect(0, z0 - .1, m['doors'][0]['x0'] + .02, H - .1, '#1a1d22')
    rect(0, H - .1, L, HT + 1, p['roof'])
    if m['kind'] == 'coach': rect(.3, H - .16, L, H - .1, shade(p['roof'], .82))
    # 패널 이음선 · 리벳(구형) · 아래 그늘
    lc = shade(p['base'], .78)
    for x in [m['fa'] + m['r'] + .55, (m['doors'][-1]['x1'] + m['ra']) / 2, m['ra'] + m['r'] + .5, L - .9]:
        if any(dd['x0'] - .1 < x < dd['x1'] + .1 for dd in m['doors']): continue
        d.line([(X(x), Z(z0 - .1)), (X(x), Z(gc + .02))], fill=lc, width=1)
    if m['kind'] == 'retro':
        for x in range(int(L * 5)):
            xx = x * .2 + .1
            if not any(dd['x0'] - .05 < xx < dd['x1'] + .05 for dd in m['doors']): d.point((X(xx), Z(1.08)), fill=shade(p['base'], .7))
    for k in range(6): d.line([(0, Z(gc + .01 * k)), (w, Z(gc + .01 * k))], fill=shade(p['skirt'], .6 + k * .07))
    # 위쪽 광택(차체 윗부분이 조금 밝게)
    hl = Image.new('RGB', (w, h), (255, 255, 255)); msk = Image.new('L', (w, h), 0); md = ImageDraw.Draw(msk)
    md.rectangle([0, Z(H - .12), w, Z(H - .32)], fill=26); im.paste(hl, (0, 0), msk)
    im.save(os.path.join(TEX, 'livery_%s.png' % m['id']))
    return im

def sign_icon(tag, bg='#2f5fc8', fg='#ffffff'):
    """정류장 표지판: 파란 판 + 흰 버스 그림(글자 없음)"""
    s = 8; w, h = 32 * s, 22 * s; im = Image.new('RGB', (w, h), hx(bg)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([2 * s, 2 * s, w - 2 * s, h - 2 * s], radius=2 * s, outline=fg, width=s)
    d.rounded_rectangle([8 * s, 6 * s, 24 * s, 15 * s], radius=2 * s, fill=fg)
    for x in (10, 14.5, 19): d.rectangle([int(x * s), 7 * s, int((x + 3.5) * s), 10 * s], fill=hx(bg))
    d.ellipse([10 * s, 14 * s, 13 * s, 17 * s], fill=fg); d.ellipse([19 * s, 14 * s, 22 * s, 17 * s], fill=fg)
    d.ellipse([10.8 * s, 14.8 * s, 12.2 * s, 16.2 * s], fill=hx(bg)); d.ellipse([19.8 * s, 14.8 * s, 21.2 * s, 16.2 * s], fill=hx(bg))
    im.save(os.path.join(TEX, 'sign_%s.png' % tag))

def route_map(tag, seed):
    """노선 안내도: 선과 점만(숫자·글자 없음 — 정답 힌트가 되지 않게)"""
    rr = random.Random(seed); w, h = 240, 320; im = Image.new('RGB', (w, h), (240, 242, 236)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, 34], fill=(46, 82, 170))
    for k, col in enumerate([(220, 70, 60), (60, 160, 90), (50, 110, 210), (240, 180, 40)]):
        y = 60 + k * 62; pts = [(20, y)]
        for i in range(5): pts.append((20 + (i + 1) * 40, y + rr.randint(-16, 16)))
        d.line(pts, fill=col, width=7)
        for x, yy in pts: d.ellipse([x - 6, yy - 6, x + 6, yy + 6], fill=(255, 255, 255), outline=col, width=3)
    for i in range(6): d.rectangle([20, 300 - i * 0, 220, 304], fill=(190, 194, 190))
    im.save(os.path.join(TEX, 'route_%s.png' % tag))

def ad_panel(tag, top, bot, accent):
    """광고판(글자 없이 색 · 도형만)"""
    w, h = 200, 300; im = Image.new('RGB', (w, h), hx(top)); d = ImageDraw.Draw(im)
    for y in range(h): d.line([(0, y), (w, y)], fill=tuple(int(a + (b - a) * y / h) for a, b in zip(hx(top), hx(bot))))
    d.ellipse([40, 60, 160, 180], fill=hx(accent)); d.rectangle([30, 220, 170, 236], fill=(255, 255, 255)); d.rectangle([30, 248, 130, 258], fill=(255, 255, 255))
    im.save(os.path.join(TEX, 'ad_%s.png' % tag))

if __name__ == '__main__':
    for m in BM.MODELS: livery(m)
    sign_icon('blue'); sign_icon('green', '#2f8f4e'); sign_icon('navy', '#1f2c5e', '#f0d27e'); sign_icon('red', '#c8402f')
    for k in range(4): route_map(str(k), k + 7)
    ad_panel('a', '#ffcf6a', '#ff8a5a', '#fff3d0'); ad_panel('b', '#6ac3ff', '#3a6fe0', '#e8f6ff'); ad_panel('c', '#a7e07a', '#3fa35a', '#f4ffe0'); ad_panel('d', '#f39ad0', '#9b6be0', '#fff0fa')
    print('ok', len(os.listdir(TEX)))
