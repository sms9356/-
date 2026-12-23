# 원고 → 조립 → index.html 교체: bash art/weak-v118/tools/apply.sh [업무…] (저장소 맨 위 폴더에서)
S=art/weak-v118/src; declare -A P=([fish]=fhk [slice]=slk [sneak]=sek [count]=cnk); export PYTHONIOENCODING=utf-8; for g in ${@:-fish slice sneak count}; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.main.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
