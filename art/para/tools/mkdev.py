# 개발용: 지금 index의 para 블록(옛 우산 낙하 또는 새 v7.3 묶음)을 para.js로 바꿔 dev.html로
import io, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s = io.open('C:/Users/sms93/bujang-toegun/index.html', encoding='utf-8', newline='').read()
new = io.open('para.js', encoding='utf-8').read().rstrip('\n')
if '/* 낙하산 퇴근 작전 v7.3 — 데이터' in s:
    a = s.index('/* 낙하산 퇴근 작전 v7.3 — 데이터')
else:
    a = s.index("add({ id: 'para',")
b = s.index("  } });", s.index("add({ id: 'para',", a)) + 7
assert b - a < 200000, b - a
s = s[:a] + new + s[b:]
s = s.replace('const SPOT_PAINT = (() => {', 'window.__SPP = () => ({ SPOT_PAINT, SPOT });\nconst SPOT_PAINT = (() => {', 1)
io.open('dev.html', 'w', encoding='utf-8', newline='').write(s); print('dev.html', len(s))
