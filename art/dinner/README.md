# 갑작스러운 회식(dinner) v6.4 리마스터 — 작업 파일

게임 블록은 `index.html`의 `G.dinner`(앞에 얼굴 · 데이터 · 아트 · CSS가 붙음). 이 폴더는 그 원본과 검사 도구.

## src/
- `dinner_faces.js` — 직원 9명 얼굴(사용자 시트 원본 `art/ring/staff/staff_02~10.png`에서 크롭, WebP 데이터). 01 지피티 = 지부장이라 직원 칸에서 제외
- `dinner_data.js` — 규칙 · 일정 생성(Fisher–Yates) · 검증 · 기본 일정 · 판정 · 대사. node에서도 그대로 불러 검사
- `dinner_art.js` — 3D 배경(Three.js r128): 맵 5(A 회식위원회 업무 공간 · B 회의실 · C 탕비실 · D 지부장실 · E 노을 오픈 오피스), 소품 60(사무 15 · 전자 10 · 회식 10 · 탕비실 10 · 환경 15), 환경 움직임 14
- `dinner_css.js` — 화면 스타일(모두 `dn-` 접두사, 캐릭터 동작 18종 키프레임)
- `dinner_game.js` — 게임 블록(생성 연출 · 입력 · 판정 · 연출 · 소리 16 + 환경음 5 · 검사 훅)

## 이름 ↔ 얼굴
02 김병살 · 03 싱유 · 04 목츄리 · 05 라무 · 06 메루 · 07 김쿼카 · 08 한아련 · 09 이투 · 10 모나양. 지부장 카드는 기존 `BOSS_FACE`(표정 6: 평소 · 일정 확인 · 흡족 · 놀람 · 불만 · 한숨)

## tools/
- `portraits.py` — 얼굴 크롭 → `portraits/`(256 · 64 · 32px) + `src/dinner_faces.js` + 얼굴 시트
- `mkjs.py` — src 5개를 `dinner.js` 한 덩어리로(index에 넣는 블록)
- `t_dinner.js` — `node t_dinner.js` : 10,000판 15항목 자동 검사
- `d4.mjs` · `d5.mjs` — 브라우저 종합 점검 · 스크린샷(`browser-automation` 스킬 `--script`)
- `exetest32.mjs` — 빌드된 exe를 디버그 포트로 띄워 진짜 마우스 · 키 입력으로 점검

## sheets/
- `dinner_props.png` — 소품 60종
- `dinner_faces.png` — 직원 9명 얼굴(256 · 64 · 32)
