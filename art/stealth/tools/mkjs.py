# v48 파일들을 index에 넣을 한 덩어리(stealth.js)로 — rebuild.sh에서 씀
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES=['stealth_data.js','stealth_art.js','stealth_css.js','stealth_game.js']
def body():
    b=''.join(open(f,encoding='utf-8').read()+'\n' for f in FILES)
    b=b.replace("  if (typeof module !== 'undefined') module.exports = api;\n","")
    assert 'module.exports' not in b
    return b
if __name__=='__main__':
    b=body(); open('stealth.js','w',encoding='utf-8').write(b); print('stealth.js', len(b))
