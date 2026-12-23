# v11.2 index.html 에서 옛 블록을 꺼내 보관하고(3D 그림 줄은 새 원고에 다시 씀), 옛 덮어쓰기 블록을 지움. 한 번만 실행: python extract.py <v11.2 index.html>
import io, sys, re, os
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = os.path.join(B, 'src'); P = os.path.join(B, '..', '..', 'index.html')
raw = io.open(sys.argv[1], encoding='utf-8', newline='').read(); s = raw.replace('\r\n', '\n')
def cut(a, b, incl=True):
    assert s.count(a) >= 1, a; i = s.index(a); j = s.index(b, i); return i, j + (len(b) if incl else 0)
w = lambda n, t: io.open(os.path.join(S, n), 'w', encoding='utf-8', newline='\n').write(t.rstrip('\n') + '\n')
# 옛 블록
st0 = cut("G.stack = { id: 'stack'", "\n  } };"); ru0 = cut("G.runner = { id: 'runner'", "\n  } };")
st3 = cut("G.stack.setup2D = G.stack.setup;", "\n};\n"); ru3 = cut("G.runner.setup2D = G.runner.setup;", "\n};\n"); kit = cut("let RUNNER_KIT = null;", "\n};\n")
ha = cut("add({ id: 'hanoi',", "\n  } });"); wi = cut("/* 「랜선 추적」 v3.4", "add({ id: 'wire',", False); wb = cut("add({ id: 'wire',", "\n  } });")
T = lambda r: s[r[0]:r[1]]
w('stack_v112_before.js', T(st0) + '\n\n' + T(st3)); w('runner_v112_before.js', T(kit) + '\n' + T(ru0) + '\n\n' + T(ru3)); w('hanoi_v112_before.js', T(ha)); w('wire_v112_before.js', T(wi) + T(wb))
# 새 원고에 넣을 조각
o = T(st0); body = o[o.index('  setup(root, c) {'):o.rindex('\n  } };')]; w('stack.old2d.part.js', body.replace('  setup(root, c) {', '  setup2D(root, c) {', 1) + '\n  },')
o = T(st3); a = o.index('  const woodT = K3.tex(512'); b = o.index('  /* ---- play ---- */'); p = o[a:b]; assert p.count('M(0xe9dcc3), 0, 6, -2.7') == 1; w('stack.old3d.part.js', p.replace('M(0xe9dcc3), 0, 6, -2.7', 'M(LT.wall), 0, 6, -2.7'))
o = T(ha); a = o.index('    room3(k, { z: -7 });'); b = o.index('    const pegs = [[0], [1, 2], []]'); p = o[a:b]
for x, y in [("room3(k, { z: -7 });", "room3(k, { z: -7, wall: LT.wall });"), ("['인사', '총무', '영업'][i]", "['인사', '총무', '영업', '개발'][i]"), ("x: PX[0] };", "x: PX[0], nx: 0, mv: null };")]: assert p.count(x) == 1, x; p = p.replace(x, y)
w('hanoi.old3d.part.js', p)
# index.html: 덮어쓰기 블록과 안 쓰는 달리기 그림 묶음 삭제, 랜선 계획 함수 고침
out = s
for r in (st3, ru3, kit): out = out.replace(T(r), '', 1)
n0 = out.count('runnerKit'); 
for x, y in [("function wirePlan(n, relax) {", "function wirePlan(n, relax, me) {"), ("const N = Math.min(8, 4 + n - (relax ? 1 : 0));", "const N = Math.min(8, 5 + n - (relax ? 2 : 0));"), ("own = shuffle(WIRE_OWN.slice()).slice(0, N); own[mine] = '김사원';", "own = shuffle(WIRE_OWN.filter(x => x !== me)).slice(0, N); own[mine] = me || '김사원';")]: assert out.count(x) == 1, x; out = out.replace(x, y)
if '\r\n' in raw: out = out.replace('\n', '\r\n')
io.open(P, 'w', encoding='utf-8', newline='').write(out); print('ok', len(raw), len(out), 'runnerKit', n0)
