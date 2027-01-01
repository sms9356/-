# v14.0 조립: python apply.py <stack|hanoi|stroke|mole> [index 경로] — src/<g>.edits.py 의 (찾을 글, 바꿀 글)를 v13.9 블록에 적용하고
# /*@FX*/ 자리에 fx.js 와 xkit.js, /*@MOOD*/ 자리에 mood.js, /*@PROP*/ 자리에 prop3.js 를 끼운 결과(src/<g>.js)로 index.html 의 그 블록만 바꾼다. 여러 번 해도 같음
import io, os, sys
S = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/') + '/../src'; g = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else S + '/../../../index.html'
rd = lambda p: io.open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
o = rd(f'{S}/{g}_v139_before.js'); b = o; ns = {'BEFORE': o}; exec(compile(rd(S + '/_c.py') + rd(f'{S}/{g}.edits.py'), g, 'exec'), ns)
for i, (x, y) in enumerate(ns['E']): assert b.count(x) == 1, (g, i, b.count(x), x[:120]); b = b.replace(x, y)
b = b.replace('/*@FX*/', rd(S + '/fx.js').strip('\n').lstrip() + '\n' + rd(S + '/xkit.js').strip('\n')).replace('/*@MOOD*/', rd(S + '/mood.js').strip('\n')).replace('/*@PROP*/', rd(S + '/prop3.js').strip('\n')); prev = rd(f'{S}/{g}.js') if os.path.exists(f'{S}/{g}.js') else ''
raw = io.open(out, encoding='utf-8', newline='').read(); nl = '\r\n' if raw.count('\r\n') > 1000 else '\n'; s = raw.replace('\r\n', '\n')
for k in (o, prev, b):
    k = k.rstrip('\n')
    if k and s.count(k) == 1: s = s.replace(k, b.rstrip('\n')); break
else: raise SystemExit('블록을 찾지 못함: ' + g)
io.open(f'{S}/{g}.js', 'w', encoding='utf-8', newline='\n').write(b.rstrip('\n') + '\n')
io.open(out, 'w', encoding='utf-8', newline='').write(s.replace('\n', nl)); print('apply ok', g, len(o), '->', len(b))
