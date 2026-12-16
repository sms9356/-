# v52 파일들을 index에 넣을 한 덩어리(photo.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['../src/photo_data.js', '../src/photo_css.js', '../src/photo_art.js']
b = ''.join(io.open(f, encoding='utf-8').read() + '\n' for f in FILES) + io.open('../src/photo_game.js', encoding='utf-8').read()
io.open('photo.js', 'w', encoding='utf-8').write(b); print('photo.js', len(b))
