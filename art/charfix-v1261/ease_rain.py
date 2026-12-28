# v12.7 사용자 요청("우산 의전 조금 낮추고"): 보통만. 우산이 덮는 폭 9 → COV, 젖는 속도 48 → WET (완화는 그대로). python ease_rain.py <index.html> [COV WET]
import io, sys
p = sys.argv[1]; COV = sys.argv[2] if len(sys.argv) > 2 else '10.5'; WET = sys.argv[3] if len(sys.argv) > 3 else '40'
s = io.open(p, encoding='utf-8', newline='').read(); a = s.index("add({ id: 'rain',"); e = s.index("  } });", a); b = s[a:e]
def r(x, y):
    global b; assert b.count(x) == 1, (b.count(x), x); b = b.replace(x, y)
r("const cov = () => Math.abs(ux + wind * SHIFT - (bx + 4)) <= 9;", "const COV = c.relax ? 9 : %s, cov = () => Math.abs(ux + wind * SHIFT - (bx + 4)) <= COV;" % COV)
r("(c.relax ? 34 : 48) * dt", "(c.relax ? 34 : %s) * dt" % WET)
assert b.count('<= 9') == 3; b = b.replace('<= 9', '<= COV')
r("(좌우 1.6m까지)'", "(좌우 ' + (COV * 30 / 172).toFixed(1) + 'm까지)'")
io.open(p, 'w', encoding='utf-8', newline='').write(s[:a] + b + s[e:]); print('ease ok', COV, WET)
