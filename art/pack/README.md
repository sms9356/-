# 퇴근 준비(pack) 리마스터 에셋 — v4.3 (2026-12-13)

내 물건은 가방에, 회사 물건은 서랍에. 제한 시간 60초(`PACK_CONFIG.TIME_LIMIT`, 난이도·캐주얼 배율은 공통 규칙대로 곱해짐), 연출 시계 1.0배속.

게임 속 회사는 **지력상사**. 시안을 배경으로 덮어씌우지 않고, 레이어를 나눠 실제 에셋으로 조립한다.

## 게임에 실제로 들어간 것

| 레이어 | 만드는 곳 | 비고 |
|---|---|---|
| 책상·고정 장식(스탠드·화분·클립보드·메모지·머그·펜꽂이) | **Blender 5.3 사전 렌더** 1장(1278×822 → WebP) | `blender/scene_blender.py desk` |
| 가방 5프레임(덮개 0°→96°) + 앞면 5장 | Blender 사전 렌더 | 가죽 몸체·안감·지퍼·앞주머니·황동 잠금·손잡이. 덮개는 경첩 empty에 부모 연결 |
| 서랍 5프레임(트레이 0→1.0 미끄러짐) + 앞면 5장 | Blender 사전 렌더 | 금속 캐비닛·잠금장치·레일·칸막이·지력상사 라벨 |
| 소품 100종 + 접촉 그림자 100장 | Blender 사전 렌더(물체 448px, 그림자는 따로 224px) → 최대 144px WebP | `blender/items_blender.py`. 개인 50 · 회사 50 |
| 소품 인쇄 텍스처 42장 | PIL(맑은 고딕)로 그림 | `textures/`. 카드·서류·화면·책 표지·로고 등 |
| 이름표·HUD·명패·성공 도장·✓ 효과 | 코드(DOM/CSS, `pk-` 접두사) | 한글은 실제 글꼴 |

- 앞면 레이어 = 각 프레임에서 입구선(lip) 위를 투명하게 지운 이미지. 넣은 물건이 이 레이어 **뒤로** 내려가 가방·서랍 안으로 들어가는 것처럼 보인다.
- 그림자 받이(shadow catcher)가 남긴 옅은 바닥 음영은 `build_pack_assets.py`에서 걷어내고(가장자리 감쇠), 소품 그림자는 최대 농도 165/255로 제한.
- 모든 이미지는 게임 HTML 안에 base64 WebP로 내장(약 0.7MB). 외부 파일 참조 없음.

## 폴더

- `blender/` — `items_blender.py`(소품 100종 모델링·재질·렌더), `scene_blender.py`(책상·가방·서랍), `tex_gen.py`(인쇄 텍스처), `build_pack_assets.py`(렌더 → WebP·`pack_assets.js`), `sheet.py`(대조표). `pack_bag.blend`, `pack_drawer.blend`
  - 실행: `blender -b --python items_blender.py -- <출력폴더> [P001 C050 …]`, `blender -b --python scene_blender.py -- <출력폴더> scene bag drawer desk`
- `render/item/`, `render/shadow/` — Blender 원본 렌더(투명 배경). `render/scene/` — 책상·가방·서랍 프레임 원본과 `scene_meta.json`(무대 좌표의 상자·입구선·입구 영역). `contact_*.png` — 100종 대조표
- `web/` — 게임에 실제로 넣은 WebP(소품·그림자·책상·프레임·앞면)
- `textures/` — 소품 인쇄 텍스처
- `data/pack-items.json`(100종: id·이름·목적지·분류·수납 방식·크기·연출·소리), `data/pack-config.json`(`PACK_CONFIG`, 수납 방식 표)
- `references/` — 사용자 시안(`mockup.png`, `company_items_50.png`, `personal_items_50.png`)과 예전 화면(`old_game_v42.png`). 참고용, 게임에 쓰지 않음

## 수납 방식(kind) — 연출·소리

| kind | 수 | 연출 | 소리 |
|---|---|---|---|
| card | 9 | 미끄러져 납작하게 | 카드 스침 |
| key | 4 | 회전하며 떨어짐 | 금속 짤랑 |
| laptop | 3 | 기울여 세워 넣기(무거움) | 가죽 |
| doc | 11 | 납작하게 눕혀 넣기 | 종이 |
| book | 5 | 툭 떨어짐(무거움) | 둔탁 |
| soft | 13 | 눌리며 들어감 | 천 |
| small | 20 | 작게 주머니 쪽으로 | 플라스틱 |
| device | 9 | 떨어짐 | 플라스틱 |
| upright | 7 | 세운 채 들어감 | 금속 |
| long | 10 | 돌려서 눕힘 | 미끄럼 |
| heavy | 9 | 무겁게 떨어짐 | 쿵 |

## 만들지 않은 것 · 한계

- GLB 런타임 모델 없음: 게임은 사전 렌더 2D 이미지(2.5D)를 쓴다. 회전 시점이 바뀌지 않는다.
- 소품 100종을 한 파일에 담은 `.blend`는 저장되지 않음(일괄 렌더가 마지막 저장 전에 중단). 스크립트로 언제든 다시 만들 수 있다.
- 효과음 파일 없음: 카드·열쇠·가죽·종이·천·금속·가방 여닫이·서랍 레일 소리를 Web Audio로 합성(공통 음량·음소거 설정 사용).
- AI 이미지 생성 없음(도구 없음).
- 공통 3D 책상(three.js, `D3MODE.pack = 'top'`)은 공통 코드라 건드리지 않았다. pack 전용 CSS로 화면에서만 숨기며, GPU에서는 계속 그려진다.
