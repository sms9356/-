# 원고 → 조립 → index.html 교체: bash art/weak-v116/tools/apply.sh [업무…] (저장소 맨 위 폴더에서)
S=art/weak-v116/src; declare -A P=([shutdown]=odf [cubes]=ivk [clock]=ktk [maze]=mzk); export PYTHONIOENCODING=utf-8; for g in ${@:-shutdown cubes clock maze}; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.main.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
