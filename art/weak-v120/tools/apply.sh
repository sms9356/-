# 원고 → 조립 → index.html 교체: bash art/weak-v120/tools/apply.sh [업무…] (저장소 맨 위 폴더에서)
S=art/weak-v120/src; declare -A P=([pour]=puk [vend]=vdk [chat]=jmk [climb]=cbk); export PYTHONIOENCODING=utf-8; for g in ${@:-pour vend chat climb}; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.main.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
