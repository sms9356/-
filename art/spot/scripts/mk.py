# spot.js = 배경 에셋 + 데이터(SPOT 네임스페이스로 감쌈: 공통 전역과 이름 충돌 방지) + 도트 화가 + CSS + 게임
import io, re
d = io.open('spot_data.js', encoding='utf-8').read()
d = d[:d.index("if (typeof module !== 'undefined')")].rstrip()
exp = re.search(r"module\.exports = \{([^}]*)\}", io.open('spot_data.js', encoding='utf-8').read()).group(1)
p = io.open('spot_paint.js', encoding='utf-8').read(); p = p[:p.index("if (typeof module !== 'undefined')")].rstrip()
out = io.open('spot_assets.js', encoding='utf-8').read().rstrip() + '\n' \
    + '/* 인물 찾기 데이터 — 공통 전역과 섞이지 않게 SPOT 하나로 묶음 */\nconst SPOT = (() => {\n' + d + '\nreturn {' + exp + '};\n})();\n' \
    + p + '\n' + io.open('spot_css.js', encoding='utf-8').read().rstrip() + '\n' + io.open('spot_game.js', encoding='utf-8').read().rstrip() + '\n'
io.open('spot.js', 'w', encoding='utf-8').write(out); print('spot.js', len(out))
