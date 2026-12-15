# 에어컨 온도 전쟁 (aircon) — v6.1 리마스터 원본

모든 그림은 코드로 그린 16비트풍 도트입니다. 이미지 생성 도구나 Blender는 쓰지 않았습니다.
논리 해상도는 426×274이고, 화면에서는 4배로 키워 보여 줍니다.

## src/ — index.html에 들어간 블록의 원본

| 파일 | 내용 |
|---|---|
| aircon_data.js | 규칙·수치(0.9배속, 18/30도 실패, 초록 23~25도, 35초, 유지 5~7초 가중치), 맵 5종의 환경 열, 시뮬레이션, 사람처럼 누르는 봇. node에서도 `require` 가능 |
| aircon_art.js | 팔레트, 소품 76종, 사무실 5종(A 기본 · B 회의실 · C 탕비실 · D 서버실 · E 창가), 환경 애니메이션 25종 이상 |
| aircon_fx.js | 에어컨 본체(상태 10종), 입자, 말풍선, 직원 반응 포즈·애니메이션 24종 |
| aircon_css.js | `.acw-` 스타일 |
| aircon_game.js | `add({ id:'aircon', … })` 본문: 입력, HUD, 효과음 18종과 환경음, 대사 63줄 |

빌드할 때 scratchpad의 `mkjs.py`가 이 다섯 파일을 하나로 묶습니다. `up50.py`가 그 결과로 index.html의 aircon 블록을 바꿉니다.

직원 그림은 공용 `SPOT.spotStaff` / `SPOT_PAINT.paint`를 읽기만 해서 씁니다(48×72). 공용 코드는 고치지 않았습니다.

## tools/

- `node t_aircon.js 1000` — 1000판 자동 검사: 맵·직원 분포, 유지 시간 가중치, 0.9배속, 30/60/144fps, 봇 승률
- `s3.mjs` / `s4.mjs` / `s5.mjs` — browser-automation용 스크립트. 각각 플레이·입력 검사, 연출 범위 검사, 소품·맵 시트를 만듭니다. 실행하려면 `window.__airconTest` 훅이 있는 페이지가 필요합니다.

## sheets/

- `aircon_maps_5.png` — 사무실 5종
- `aircon_props_76.png` — 소품 76종
- `aircon_staff_10x26.png` — 직원 10명 × 표정·포즈 26칸(2배)
