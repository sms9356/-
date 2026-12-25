# 규칙 코드가 그대로인지: 이전 블록에서 지워진 줄만 뽑아 봄(효과 층은 덧붙이기만 했어야 함)
import difflib, io, os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
for g in ['sign', 'aircon', 'darts', 'para']:
    a, b = [io.open(f'{S}/{g}{x}.js', encoding='utf-8').read().split('\n') for x in ('_v121_before', '')]
    d = [l for l in difflib.unified_diff(a, b, lineterm='', n=0) if l.startswith('-') and not l.startswith('---')]; print('==', g, len(d)); [print(l[:170]) for l in d]
