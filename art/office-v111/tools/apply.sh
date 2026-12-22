# 원고 → 조립 → index.html 교체: bash art/office-v111/tools/apply.sh [업무…]
S=art/office-v111/src; declare -A P=([snake]=snb [vacuum]=vcb [boxes]=bxb [cross]=crb); for g in ${@:-snake vacuum boxes cross}; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.src.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
