# v13.2 조립: python apply.py <wifi|cell|printer|triage> [index 경로] — src/<g>.edits.py 의 (찾을 글, 바꿀 글)를 v13.1 블록(src/<g>_v131_before.js)에 적용하고
# /*@FX*/ 자리에 fx.js 를 끼운 결과(src/<g>.js)로 index.html 의 그 블록만 바꾼다. 여러 번 해도 같음
import io, os, re, sys, subprocess
D = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/') + '/../src'; g = sys.argv[1]; S = D; out = sys.argv[2] if len(sys.argv) > 2 else D + '/../../../index.html'
rd = lambda p: io.open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
b = rd(f'{S}/{g}_v131_before.js'); ns = {}; exec(compile(rd(f'{S}/{g}.edits.py'), g, 'exec'), ns)
for i, (o, n) in enumerate(ns['E']): assert b.count(o) == 1, (g, '번째', i, '나온 횟수', b.count(o), o[:120]); b = b.replace(o, n)
assert b.count('/*@FX*/') == 1, '/*@FX*/ 는 정확히 한 번'; b = b.replace('/*@FX*/', rd(f'{D}/fx.js').strip('\n').lstrip())
io.open(f'{S}/{g}.js', 'w', encoding='utf-8', newline='\n').write(b.rstrip('\n') + '\n')
r = subprocess.run(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');new Function('add','G',s);", f'{S}/{g}.js'], capture_output=True, text=True, encoding='utf-8'); assert r.returncode == 0, r.stderr[:1200]
s = io.open(out, encoding='utf-8', newline='').read()
st = "G.%s = { id: '%s'," % (g, g) if g in ('printer', 'triage') else "add({ id: '%s'," % g; pe = r'^  \} \};(?=\r?$)' if g in ('printer', 'triage') else r'^  \} \}\);(?=\r?$)'
assert s.count(st) == 1; a = s.index(st); e = re.compile(pe, re.M).search(s, a).end()
assert b.startswith(st) and re.search(pe, b.rstrip('\n').split('\n')[-1], re.M) and len(re.findall(pe, b, re.M)) == 1, '블록의 첫 줄 · 끝 줄 모양이 달라졌음'
s = s[:a] + b.rstrip('\n').replace('\n', '\r\n') + s[e:]; io.open(out, 'w', encoding='utf-8', newline='').write(s); print('apply ok', g, e - a, '->', len(b))
