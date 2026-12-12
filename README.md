# 부장님, 퇴근하겠습니다

금요일 오후 5시 46분. 6시 전에 업무 14개를 끝내고 부장님을 넘어 퇴근하세요. 하나라도 틀리면 1번 업무부터 다시 시작합니다.

- 미니게임 100종(도트·픽셀·2D·3D) 중 매판 14개: 1번은 쉬운 업무, 14번은 최종 보스 지부장, 그 사이 12개는 무작위
- 돌발 상황 10종(커피·전화·황금 결재·실수 면제권·업무 교체·급한 결재·정전·단톡방 알림 폭주·회식 면제 찬스·나 때는 말이야), 한아련 비서의 선물, 칼퇴 콤보
- 사내 메신저(직원들의 실시간 잡담), 마지막 지부장전은 기회 3번
- 구간마다 다른 BGM(타이틀·초반·중반·후반·보스·선물·야근·연습·엔딩), 음량 조절, 퇴근 성공 기록 랭킹
- 마우스·키보드, 휴대폰은 가로 화면 + 화면 패드, 16:9

## 빌드

```
npm install
npm run web   # dist/web — 웹 배포용
npm run exe   # dist/BujangToegun-win32-x64 — Windows 실행 파일
```

`main` 브랜치에 푸시하면 GitHub Pages로 자동 배포됩니다.

## 전체 랭킹 연결

퇴근에 성공하면 엔딩 화면에서 이름을 적고 랭킹에 올립니다. 기본은 그 기기에만 저장되고, `index.html`의 `RANK_URL`에 Firebase Realtime Database 주소(`https://<프로젝트>-default-rtdb.<지역>.firebasedatabase.app`)를 넣으면 모든 플레이어가 같은 랭킹을 실시간으로 봅니다(새 기록이 바로 반영되고, 지금 접속 중인 인원도 표시). 닉네임은 설정이나 엔딩 화면에서 정합니다. 데이터베이스 규칙은 아래처럼 둡니다(읽기 공개, 기록은 추가만 허용).

```json
{
  "rules": {
    "scores": {
      ".read": true,
      ".indexOn": ["score"],
      "$id": {
        ".write": "!data.exists() && newData.exists()",
        ".validate": "newData.hasChildren(['name','score','ms','grade','at']) && newData.child('name').isString() && newData.child('name').val().length <= 8 && newData.child('score').isNumber() && newData.child('score').val() >= 0 && newData.child('score').val() <= 30000 && newData.child('ms').isNumber() && newData.child('grade').isString() && newData.child('grade').val().length <= 1 && newData.child('at').isNumber()"
      }
    },
    "live": {
      ".read": true,
      ".indexOn": ["t"],
      "$id": {
        ".write": true,
        ".validate": "newData.hasChildren(['t']) && newData.child('t').isNumber()"
      }
    }
  }
}
```

© Joseph Game Studio
