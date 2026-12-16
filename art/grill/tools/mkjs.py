# v51 파일들을 index에 넣을 한 덩어리(grill.js)로 — rebuild.sh에서 씀. 기존 2D 판은 grillSetup2D(WebGL 없을 때)로 보존
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
old = io.open('grill_old.js', encoding='utf-8').read().rstrip('\n').split('\n')
assert old[0].startswith("add({ id: 'grill'") and old[1].strip() == 'setup(root, c) {' and old[-1] == '  } });', (old[0][:40], old[1], old[-1])
body = old[2:-1]
fb = '/* 회식 고기 굽기 — v6.7까지의 2D 도트 판(WebGL을 못 쓸 때 그대로 씀) */\nfunction grillSetup2D(root, c) {\n' + '\n'.join(body) + '\n}\n'
FILES = ['grill_data.js', 'grill_css.js', 'grill_art.js']
b = ''.join(io.open(f, encoding='utf-8').read() + '\n' for f in FILES) + fb + io.open('grill_game.js', encoding='utf-8').read()
io.open('grill.js', 'w', encoding='utf-8').write(b); print('grill.js', len(b))
