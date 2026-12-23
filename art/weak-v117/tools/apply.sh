# 원고 → 조립 → index.html 교체: bash art/weak-v117/tools/apply.sh [업무…] (저장소 맨 위 폴더에서)
S=art/weak-v117/src; declare -A P=([rope]=rpk [tray]=tyk [basket]=bsk [chase]=chk); export PYTHONIOENCODING=utf-8; for g in ${@:-rope tray basket chase}; do python build/tools/kit_block.py $g ${P[$g]} $S/$g.main.js $S/$g.js && python build/tools/swap_block.py $g $S/$g.js || echo "FAIL $g"; done
