# BLENDER_PRODUCTION_GUIDE

확인된 환경: Blender 5.3 (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`), 배경 모드(`-b`)·Cycles CPU로 실행. Python Pillow·numpy.

## 실행
```
cd art/seal   && blender -b -P blender/seal_props.py   -- <절대경로>/art/seal/render   && python pixelize.py
cd art/batch1 && blender -b -P blender/batch1_props.py -- <절대경로>/art/batch1/render && python pixelize.py
```
결과: `render/*_obj.png`(물체만), `render/*_shadow.png`(그림자만, 물체는 holdout), `pixel/*.png`(도트), `pixel/*_art.js|json`(index.html에 넣는 data URI), `pixel/preview_x6.png`, `blender/*.blend`(원본 장면).

## 규칙
- 1 Blender 단위 = 게임 도트 1칸. 렌더는 8배(`SCALE = 8`), 정투영 카메라. `frame(기울기, 중심, 폭, 높이)` — 기울기 0 = 바로 위, 35 = 책상 소품, 70 = 거의 옆(머그컵).
- 조명: 태양광 1개, 방향 `(1.0, -0.55, -1.5)` = 화면 왼쪽 위에서. 환경광 `#9a8670` 0.55. 모든 배치가 같은 값을 써서 업무가 달라도 빛 방향이 같다.
- 바닥은 shadow catcher(투명 배경 + 그림자만).
- 이름: `<배치접두>_<소품>`(`seal_`, `b1_`). 그룹은 오브젝트 사용자 속성 `group`으로 묶어 샷마다 켜고 끈다. 회전 프레임은 부모 Empty(`vac_pivot`)만 돌린다.
- 회전 시트: 게임 각도 a(화면 y 아래) = Blender `-a`(Z축). 16방향 = 22.5°.
- 폴리곤: 원기둥 32~64분할, 베벨 0.1~0.6(작은 도트로 줄이므로 UV 텍스처 대신 재질색+노이즈만 사용).

## 도트 후처리(pixelize.py)
1. 8×8 알파 가중 평균 축소(테두리 검은/흰 번짐 방지) 2. 알파 0.5 이진화 3. 불투명 픽셀만으로 Median-cut 팔레트(6~16색, 프레임 시트는 이어 붙여 한 팔레트) 4. 재질별 그라디언트 맵(`RAMP`: 명패 황동, 머그 아이보리/빨강, 청소기) 5. 실루엣 바깥 1px 외곽선(이웃 색 35% + `#241C1A` 65%) 6. 그림자 2단계(알파 120/64, 색 `#1e120a`), 물체 자리는 비움.

## 2차 배치 메모 (2026-12-12)
- 2차 배치에서는 Blender를 쓰지 않았다. 3D 업무(`hanoi`, `runner`)는 게임에 이미 있는 three.js r128 안에서 메시 + 작은 캔버스 텍스처로 만들었다(외부 모델·GLB 없음, 빌드에 파일 추가 없음).
- 3D 공정 시험 대상은 처음 계획한 `stack`이 실제로는 DOM 업무라 `hanoi`로 바꿨다.
- 원칙: 판정용 값(위치·크기·충돌식)은 건드리지 않고 보이는 메시만 바꾼다. 저해상도 모드(`g3(root, c, true)`)에서는 텍스처를 Nearest 필터로 두어 도트 느낌을 유지한다.
