# 규칙 확인: 이전 블록에서 사라지거나 바뀐 줄만 보여 줌. python diffrule.py <g>
import difflib, io, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.stdout.reconfigure(encoding='utf-8')
for g in sys.argv[1:]:
    a, b = [io.open(f'{D}/../src/{g}{x}.js', encoding='utf-8').read().split('\n') for x in ('_v124_before', '')]
    d = [l for l in difflib.unified_diff(a, b, lineterm='', n=0) if l.startswith('-') and not l.startswith('---')]; print('==', g, len(d)); [print(l[:260]) for l in d]
