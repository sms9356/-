# v55 파일들을 index에 넣을 한 덩어리(chat.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'))
FILES = ['chat_bank.js', 'chat_data.js', 'chat_art.js', 'chat_css.js']
STRIP = ["if (typeof module !== 'undefined') module.exports = CH_BANK;\n", "if (typeof module !== 'undefined') module.exports = CH_DATA;\n"]
def rd(f):
    s = io.open(f, encoding='utf-8').read()
    for x in STRIP: s = s.replace(x, '')
    return s
b = ''.join(rd(f).rstrip('\n') + '\n' for f in FILES) + io.open('chat_game.js', encoding='utf-8').read()
assert 'module.exports' not in b
io.open('chat.js', 'w', encoding='utf-8').write(b); print('chat.js', len(b))
