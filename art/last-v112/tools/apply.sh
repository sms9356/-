# 원고 → 조립 → index.html 교체: bash art/last-v112/tools/apply.sh [업무…]
S=art/last-v112/src; declare -A P=([shell]=shb [seal]=slb [catch]=ccb); for g in ${@:-shell seal catch}; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.src.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
