# v12.2 조립: python patch.py <업무|all> [index.html 경로] — src/<업무>.edits.py 의 (찾을 글, 바꿀 글) 목록을 v12.1 블록(src/<업무>_v121_before.js)에 차례로 적용하고
# /*@FX*/ 자리에 fx.js 를 끼운 뒤(결과 src/<업무>.js) index.html 의 그 블록만 바꾼다. 찾을 글은 정확히 한 번 나와야 하고, 규칙 코드는 건드리지 않는다.
import io, os, re, sys, subprocess
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = os.path.join(A, 'src'); IDX = sys.argv[2] if len(sys.argv) > 2 else os.path.join(A, '..', '..', 'index.html')
rd = lambda p: io.open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
for gid in (['sign', 'aircon', 'darts', 'para'] if sys.argv[1] == 'all' else [sys.argv[1]]):
    b = rd(f'{S}/{gid}_v121_before.js'); ns = {}; exec(compile(rd(f'{S}/{gid}.edits.py'), gid, 'exec'), ns)
    for i, (o, n) in enumerate(ns['E']): assert b.count(o) == 1, (gid, i, b.count(o), o[:90]); b = b.replace(o, n)
    assert b.count('/*@FX*/') == 1; b = b.replace('/*@FX*/', rd(f'{S}/fx.js').strip('\n').lstrip()); io.open(f'{S}/{gid}.js', 'w', encoding='utf-8', newline='\n').write(b + '\n')
    r = subprocess.run(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');new Function('add',s);", f'{S}/{gid}.js'], capture_output=True, text=True, encoding='utf-8'); assert r.returncode == 0, r.stderr[:900]
    s = io.open(IDX, encoding='utf-8', newline='').read(); st = "add({ id: '%s'," % gid; assert s.count(st) == 1; a = s.index(st); e = re.compile(r'^  \} \}\);(?=\r?$)', re.M).search(s, a).end()
    s = s[:a] + b.replace('\n', '\r\n') + s[e:]; io.open(IDX, 'w', encoding='utf-8', newline='').write(s); print('patch ok', gid, e - a, '->', len(b))
