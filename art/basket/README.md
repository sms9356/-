# 종이공 골인(basket) v5.5 에셋

「종이공 골인」 리마스터에 쓴 원본과 게임용 그림입니다.

- 모두 이 저장소에서 직접 만들었습니다(Blender 5.3 · PIL · three.js 코드 모델).
- 실제 사람 사진이나 다른 게임의 그림은 쓰지 않았습니다.

## 화면 구성

게임 화면은 세 겹입니다. 셋 다 같은 카메라를 씁니다.

1. **배경**: Blender로 미리 렌더한 사무실 한 장(2D 캔버스)
2. **3D**: three.js 투명 캔버스. 휴지통 · 종이공 · 김사원 · 그림자
3. **HUD**: 골인 수 · 남은 시간 · 힘 게이지 · 초상화 · 말풍선

- 카메라: 위치 (0.9, 5, 6.4) → 목표 (0, 0.9, -8.5), FOV 48
- 축척: 게임 1칸 = 0.3 m

## 만든 방법

1. **텍스처(PIL)** `scripts/basket_tex.py` → `textures/`
   - 창밖 도시 4종: 석양 · 낮 · 밤 · 눈
   - 모니터 화면 4종, 회의 슬라이드, 달력, 실적 차트
   - 지력상사 명패 2종, 사내 포스터 2종
   - 원목 마루 3종(호두 · 짙은 원목 · 오크, 1.05 m에 7장)
   - `graph.png`는 초고속 승진(`art/climb/textures`)의 액자 그림을 그대로 썼습니다.
2. **Blender** `blender/basket_blender.py`
   - 실행: `blender -b --python basket_blender.py -- render <방 이름 ...> --spp 64 --scale 2 --glb`
   - 환경 변수 `BK_SAVE_BLEND=1`이면 `.blend`도 저장합니다.
   - 공통 도우미는 `blender/_helpers.py`입니다.
3. **빌드** `scripts/basket_build.py`
   - 렌더를 WebP(q82)로 줄여 `basket_assets.js`(데이터 URI)를 만듭니다. 게임용 사본은 `web/`에 있습니다.
   - 김사원 초상화 도트는 공식 시트 값(초고속 승진의 `CLIMB_PIX`)을 그대로 씁니다.

## 에셋 목록

| 종류 | 개수 | 파일 | 비고 |
|---|---|---|---|
| 사무실 배경 | 5 | `render/bk_bg_*.png` | 1704×1096. 석양의 지력상사 사무실 · 현대적인 오픈 오피스 · 야근 사무실 · 회사 회의실 · 겨울철 사무실 |
| 사무실 원본 | 5 | `blender/bk_office_*.blend` | 렌더 설정 포함 |
| 게임용 배경 | 5 | `web/bk_bg_*.webp` | 44~97 KB |
| 텍스처 | 19 | `textures/` | 위 1번 참고 |

### 코드로 만든 3D 모델(three.js)

이 부분은 파일이 아니라 게임 코드 안에서 만듭니다.

- **휴지통 10종**: 메시 2(검은색 철제 · 은색 스테인리스), 원형 플라스틱 · 철제 4, 사각 3(검은색 · 회색 재활용 수거함 · 지력상사 서류 폐기함), 원목 무늬 1
  - 부위 이름: `bin_mesh_wall`, `bin_top_rim`, `bin_inner_wall`, `bin_bottom`, `bin_base_ring`, `bin_shadow`
- **종이공 10종**: 복사용지 · 결재 서류 · 업무보고서 · 노란 메모지 · 포스트잇 · 파란 사내 문서 · 베이지 용지 · 회의자료 · 계산서 · 지력상사 사내 문서
  - 20면체를 잘게 나눠 노이즈로 구겼습니다. 종이마다 글씨 · 줄 · 도장 무늬가 다릅니다.
- **김사원(SD 3D)**: Root · Hips · Spine · Chest · Neck · Head · 어깨 · 위팔 · 아래팔 · 손 · 허벅지 · 종아리 · 발 · `HandSocket_R` 관절
  - 자세 14가지(대기 · 조준 · 힘 모으기 · 던지기 · 골인 · 실패 · 승리 등)를 코드 키프레임으로 섞습니다.

## 미리보기

- `contact_sheets/rooms.jpg`: 사무실 5종
- `contact_sheets/bins.jpg`: 휴지통 10종
- `contact_sheets/papers.jpg`: 종이공 10종
- `contact_sheets/kim_poses.jpg`: 김사원 자세 6가지

## 검증 자료

- `scripts/bk_node.js`: 휴지통 배치 · 미리보기 궤적 점검
- `scripts/bk_sim.js` → `data/bk_sim.json`: 봇 1,000판 모의 실험(일반 · 완화, 숙련 · 보통 · 초보 · 모바일 · 무작위, 30~144 fps)

## 한계

- 김사원은 SkinnedMesh · GLTF 애니메이션이 아니라 관절(Object3D) 묶음과 코드 키프레임입니다.
- 사무실 `.glb`(방마다 약 3~5.5 MB)는 Blender로 뽑았지만 게임에서 쓰지 않아 저장소에 넣지 않았습니다. `.blend`에서 다시 뽑을 수 있습니다.
