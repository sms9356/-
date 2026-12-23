# 원고 → 조립 → index.html 교체: bash art/weak-v114/tools/apply.sh photo …
S=art/weak-v114/src; export PYTHONIOENCODING=utf-8; declare -A P=([photo]=wsp [mole]=wmk [stroke]=osl [key]=ckb)
for g in "$@"; do python - $g <<'P'
import sys; g=sys.argv[1]; S='art/weak-v114/src/'; r=lambda p: open(S+p,encoding='utf-8').read()
s=r(g+'.main.js').replace('/*@BLINK*/\n', r('blink.part.js')); open(S+g+'.src.js','w',encoding='utf-8',newline='\n').write(s)
P
python build/tools/kit_block.py $g ${P[$g]} $S/$g.src.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
