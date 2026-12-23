# 3D 업무 원고 조립: <id>.main.js + 조각(three.part · old2d · old3d) → <id>.src.js
import io, sys, os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'); g = sys.argv[1]; rd = lambda n: io.open(os.path.join(S, n), encoding='utf-8').read().rstrip('\n'); t = rd(g + '.main.js')
for k, n in (('/*@3D*/', 'three.part.js'), ('/*@OLD3D*/', g + '.old3d.part.js'), ('/*@OLD2D*/', g + '.old2d.part.js')):
    if k in t: assert t.count(k) == 1; t = t.replace(k, rd(n))
io.open(os.path.join(S, g + '.src.js'), 'w', encoding='utf-8', newline='\n').write(t + '\n')
