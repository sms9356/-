# 원고 → 조립 → index.html 교체: bash art/weak-v115/tools/apply.sh mole stroke key  (저장소 맨 위 폴더에서)
S=art/weak-v115/src; export PYTHONIOENCODING=utf-8; declare -A P=([mole]=wmk [stroke]=osl [key]=ckb)
for g in "$@"; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.main.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
