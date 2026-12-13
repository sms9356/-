# 퇴근 버스(bus) — 버스 15종 치수 · 문 · 도색(Blender와 시스템 파이썬이 함께 읽음 · 외부 모듈 없음)
#   좌표: x = 버스 앞(0)에서 뒤로(m), z = 땅에서 위로(m), 폭 W = 2.5 m. 화면에서는 앞이 왼쪽.
#   전광판(LED) 자리는 모든 차가 같은 크기(2.86 × 0.97 m = 50 × 17 도트) — 번호 가독성 통일
PPM = 17.5          # 도트 1칸 = 1/17.5 m
W = 2.5
LED_W, LED_H = 50 / PPM, 17 / PPM

def _m(id, name, L, H, fa, ra, doors, front='modern', roof='ac', gc=.30, floor='low', r=.5, led='#ffae2e', wheel='steel', electric=False, kind='city', paint=None):
    z0 = round(H * .4, 3); z1 = round(H - .38, 3)
    m = dict(id=id, name=name, L=L, H=H, fa=fa, ra=ra, doors=[dict(x0=a, x1=b, type=t) for a, b, t in doors], front=front, roof=roof, gc=gc, floor=floor, r=r,
             led=led, wheel=wheel, electric=electric, kind=kind, win=(z0, z1), paint=paint or {})
    fd = m['doors'][0]; m['led_box'] = (round(fd['x1'] + .15, 3), round(z1 - .05 - LED_H, 3), round(fd['x1'] + .15 + LED_W, 3), round(z1 - .05, 3))
    return m

# paint: base(차체) · roof(지붕 띠) · band(창문 띠) · skirt(아랫단) · 그 밖의 무늬(rect / poly, 좌표는 m)
MODELS = [
    _m('BUS_01', '파란색 간선버스', 11.0, 3.2, 2.55, 8.45, [(.22, 1.32, 'plug'), (4.45, 5.65, 'plug')],
       paint=dict(base='#2c62d8', roof='#e8edf4', band='#14161d', skirt='#1c2a57', shapes=[('poly', [(6.15, .5), (6.75, .5), (7.75, 1.16), (7.15, 1.16)], '#e9f1ff'), ('poly', [(6.95, .5), (7.2, .5), (8.0, 1.0), (7.75, 1.0)], '#9fc2ff'), ('rect', (0, 1.08, 11, 1.13), '#7fa8f5')])),
    _m('BUS_02', '초록색 지선버스', 10.5, 3.2, 2.5, 8.0, [(.22, 1.30, 'plug'), (4.45, 5.6, 'plug')],
       paint=dict(base='#36a44c', roof='#eef3ea', band='#14181a', skirt='#1f5a2c', shapes=[('rect', (0, .5, 10.5, .82), '#8fd36b'), ('rect', (0, 1.08, 10.5, 1.13), '#dff5d0')])),
    _m('BUS_03', '빨간색 광역버스', 12.0, 3.5, 2.6, 9.3, [(.25, 1.2, 'fold')], front='coach', roof='coach', gc=.38, floor='high', r=.52, led='#ffd23f', kind='coach',
       paint=dict(base='#d23b30', roof='#f2f2f0', band='#121317', skirt='#5a5f68', shapes=[('rect', (0, 1.3, 12, 1.42), '#f6f4ee'), ('rect', (0, 1.42, 12, 1.46), '#2a2c33')] + [('rect', (x, .48, x + 1.6, .52), '#a32c24') for x in (3.6, 5.5, 7.4)])),
    _m('BUS_04', '노란색 순환버스', 10.2, 3.2, 2.45, 7.9, [(.22, 1.30, 'plug'), (4.45, 5.6, 'plug')],
       paint=dict(base='#f3bd2b', roof='#fff6de', band='#16161a', skirt='#3b3a44', shapes=[('rect', (0, .5, 10.2, .7), '#3b3a44'), ('poly', [(5.9, .7), (6.4, .7), (6.9, 1.1), (6.4, 1.1)], '#fff2c2')])),
    _m('BUS_05', '흰색·파란색 시내버스', 11.0, 3.2, 2.55, 8.45, [(.22, 1.32, 'plug'), (4.45, 5.65, 'plug')], front='retro',
       paint=dict(base='#f1f3f6', roof='#f7f8fa', band='#181b24', skirt='#2552b3', shapes=[('rect', (0, .55, 11, .78), '#2552b3'), ('rect', (0, .9, 11, 1.0), '#2552b3'), ('rect', (0, 1.12, 11, 1.16), '#8fb0ea')])),
    _m('BUS_06', '전기 저상버스', 11.0, 3.3, 2.6, 8.4, [(.22, 1.32, 'plug'), (4.45, 5.85, 'plug')], front='rounded', roof='battery', led='#eef3ff', electric=True,
       paint=dict(base='#15a19c', roof='#f2f7f7', band='#0f1416', skirt='#0d5c59', shapes=[('rect', (0, 1.02, 11, 1.18), '#eef8f7'), ('poly', [(6.2, .45), (7.6, .45), (7.6, .62), (6.6, .62)], '#9be7df')])),
    _m('BUS_07', '수소 시내버스', 11.0, 3.4, 2.6, 8.4, [(.22, 1.32, 'plug'), (4.45, 5.75, 'plug')], front='rounded', roof='h2', led='#eef3ff', electric=True,
       paint=dict(base='#f3f7f6', roof='#f7faf9', band='#101518', skirt='#2a8f7c', shapes=[('poly', [(5.9, .45), (8.2, .45), (10.9, 1.15), (8.6, 1.15)], '#5fd3b9'), ('poly', [(6.5, .45), (7.0, .45), (9.6, 1.15), (9.1, 1.15)], '#2fa996')])),
    _m('BUS_08', '일반 저상버스', 11.0, 3.2, 2.55, 8.45, [(.2, 1.4, 'plug'), (4.55, 6.0, 'plug')],
       paint=dict(base='#2a3f93', roof='#e9ecf4', band='#12141b', skirt='#161f48', shapes=[('rect', (0, 1.05, 11, 1.12), '#f2c84b'), ('rect', (6.3, .55, 7.5, .62), '#8ea2e6')])),
    _m('BUS_09', '구형 고상버스', 10.8, 3.15, 2.5, 8.2, [(.25, 1.2, 'fold'), (4.6, 5.5, 'fold')], front='retro', roof='none', gc=.42, floor='high', r=.52, wheel='black', kind='retro',
       paint=dict(base='#efe5c6', roof='#f3ebd2', band='#efe5c6', skirt='#2e7b4c', shapes=[('rect', (0, .5, 10.8, .9), '#2e7b4c'), ('rect', (0, .98, 10.8, 1.06), '#2e7b4c'), ('rect', (0, 2.92, 10.8, 2.98), '#2e7b4c')])),
    _m('BUS_10', '신형 도시형 버스', 11.2, 3.25, 2.6, 8.6, [(.22, 1.32, 'plug'), (4.45, 5.7, 'plug')], front='rounded', led='#eef3ff', wheel='alloy',
       paint=dict(base='#c7ccd5', roof='#eef0f4', band='#101217', skirt='#2a6fe0', shapes=[('rect', (0, .45, 11.2, .78), '#2a6fe0'), ('poly', [(6.0, .78), (9.0, .78), (9.4, 1.12), (6.4, 1.12)], '#4d8cf0')])),
    _m('BUS_11', '소형 마을버스', 7.0, 2.95, 1.75, 5.6, [(.2, 1.05, 'fold'), (4.2, 5.0, 'fold')], front='mini', roof='ac', gc=.32, r=.42, kind='mini',
       paint=dict(base='#44a648', roof='#f1f6ee', band='#14181a', skirt='#26632b', shapes=[('rect', (0, .9, 7, 1.0), '#f7f3c8')])),
    _m('BUS_12', '중형 마을버스', 8.8, 3.05, 2.0, 6.8, [(.2, 1.1, 'fold'), (4.3, 5.2, 'plug')], front='mini', roof='ac', r=.46, kind='mini',
       paint=dict(base='#8ccf4f', roof='#f5f9ef', band='#14181a', skirt='#3d7a25', shapes=[('rect', (0, .52, 8.8, .66), '#3d7a25'), ('poly', [(5.5, .66), (6.0, .66), (6.4, 1.06), (5.9, 1.06)], '#e8f7cf')])),
    _m('BUS_13', '공항 리무진형 버스', 12.0, 3.55, 2.65, 9.4, [(.25, 1.15, 'single')], front='coach', roof='coach', gc=.40, floor='high', r=.53, led='#eef3ff', wheel='alloy', kind='coach',
       paint=dict(base='#f5f4ef', roof='#f7f6f2', band='#121317', skirt='#b8b5ab', shapes=[('rect', (0, 1.32, 12, 1.4), '#c9a34a'), ('rect', (0, 1.44, 12, 1.47), '#8f7230')] + [('rect', (x, .5, x + 1.7, 1.2), '#e9e7df') for x in (3.4, 5.4, 7.2)])),
    _m('BUS_14', '심야 시내버스', 11.0, 3.2, 2.55, 8.45, [(.22, 1.32, 'plug'), (4.45, 5.65, 'plug')], led='#ffd23f',
       paint=dict(base='#1d2558', roof='#2a3370', band='#0c0e16', skirt='#121638', shapes=[('rect', (0, 1.05, 11, 1.12), '#ff8a2a'), ('rect', (0, .6, 11, .64), '#ffb366'), ('circ', (7.0, .85, .22), '#ffe38a'), ('circ', (7.09, .9, .2), '#1d2558')])),
    _m('BUS_15', '지력상사 통근버스', 11.5, 3.45, 2.6, 8.9, [(.25, 1.15, 'single')], front='coach', roof='coach', gc=.38, floor='high', r=.52, led='#ffb43a', wheel='alloy', kind='coach',
       paint=dict(base='#1f2c5e', roof='#26346e', band='#0f121b', skirt='#151d40', shapes=[('rect', (0, 1.28, 11.5, 1.4), '#d8b048'), ('rect', (0, 1.43, 11.5, 1.46), '#f0d27e'), ('rect', (0, .55, 11.5, .6), '#d8b048'), ('circ', (8.0, .92, .26), '#d8b048'), ('circ', (8.0, .92, .19), '#1f2c5e'), ('rect', (7.93, .78, 8.07, 1.06), '#d8b048')])),
]
BY_ID = {m['id']: m for m in MODELS}

def windows(m):
    """창문 자리(m): 문과 전광판을 피해서 1.1~1.5 m 크기로 나눔. [(x0, z0, x1, z1)]"""
    z0, z1 = m['win']; L = m['L']; out = []
    lx0, lz0, lx1, lz1 = m['led_box']
    cuts = sorted([(d['x0'] - .08, d['x1'] + .08) for d in m['doors']] + [(lx1 + .02, lx1 + .1)])
    x = m['doors'][0]['x1'] + .08; end = L - .3
    segs = []; cur = x
    for a, b in cuts[1:]:
        if a > cur: segs.append((cur, a))
        cur = max(cur, b)
    if end > cur: segs.append((cur, end))
    for a, b in segs:
        n = max(1, round((b - a) / 1.35)); w = (b - a) / n
        for k in range(n):
            xa, xb = a + k * w + .05, a + (k + 1) * w - .05
            if xb - xa < .35: continue
            top = z1
            if xa < lx1 and xb > lx0: top = lz0 - .06       # 전광판 아래 낮은 창
            out.append((round(xa, 3), z0, round(xb, 3), round(top, 3)))
    return out
