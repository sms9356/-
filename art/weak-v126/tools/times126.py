# v12.6 사용자 요청("일부 게임들 시간을 3~5초씩 늘려줘요"): 시간 초과 = 실패인 짧은 업무만 제한 시간을 늘림. 판정 · 개수 · 속도는 그대로
# python times126.py <index.html>  (한 번만 적용됨: 이미 바뀌었으면 멈춤)
import io, re, sys
T = dict(shake=(10, 13), dinner=(10, 13), elevator=(10, 13), sprint=(11, 14), email=(12, 15), ladder=(13, 16), mailroom=(14, 18), taxi=(14, 17), cell=(15, 18), stroop=(15, 18), darts=(15, 18), card=(16, 19), bridge=(16, 20), chat=(16, 20), trace=(18, 22), typo=(20, 24), cubes=(20, 24), rubber=(20, 23), lights=(24, 29), math=(26, 31))
if __name__ == '__main__':
    p = sys.argv[1]; s = io.open(p, encoding='utf-8', newline='').read()
    for g, (a, b) in T.items():
        assert 3 <= b - a <= 5
        m = list(re.finditer(r"(?:add\(\{|G\.%s = \{) id: '%s', name:" % (g, g), s)); assert len(m) == 1, (g, len(m)); i = m[0].start(); e = s.index('\n', i); L = s[i:e]
        assert L.count(f'time: {a},') == 1, (g, L[:300]); s = s[:i] + L.replace(f'time: {a},', f'time: {b},') + s[e:]; print(g, a, '->', b)
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
