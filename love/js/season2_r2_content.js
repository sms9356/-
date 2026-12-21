/* LOVE R2 original in-game story; no claims about real performers. */
(function(root){"use strict";const C={
  "version": "s2-v2-r2",
  "title": "내 마음, 결재 바랍니다 2 - 수습 딱지를 떼고",
  "fictional": true,
  "routes": [
    {
      "id": "gpt",
      "name": "지피티",
      "relationship": "workplace",
      "title": "지부장님, 다시 성장하겠습니다",
      "theme": "남자 지부장과 남자 정규직 사원. 연애가 아닌 신뢰, 직업적 멘토링, 업무상 존중과 동료애.",
      "placeKeys": [
        "chief",
        "park",
        "meeting",
        "office",
        "rooftop"
      ],
      "props": "업무 평가표, 러닝 워치, 프로젝트 보드, 정규직 명함, 도시 전경",
      "endings": {
        "together": {
          "title": "신뢰받는 정규직 사원",
          "text": "지부장은 프로젝트 결과에 승인 도장을 찍는다. 주인공은 신뢰받는 정규직 사원으로 다음 프로젝트의 책임을 맡는다."
        },
        "steady": {
          "title": "든든한 선배와 후배",
          "text": "지부장과 선후배 사원으로서 정기적인 업무 피드백을 이어 간다. 존중과 신뢰가 팀의 성장으로 연결된다."
        },
        "pace": {
          "title": "나만의 업무 기준",
          "text": "지부장의 조언을 참고해 주인공은 자신만의 업무 기준과 성장 계획을 세운다. 각자의 역할에 충실한 동료로 일한다."
        }
      },
      "characterId": "gpt",
      "legacy": true
    },
    {
      "id": "meru",
      "name": "메루",
      "relationship": "romance",
      "title": "사수에서 나란한 동료로",
      "theme": "신입을 돌보던 사수에서 독립적 동료와 연인으로. 도움을 주고받으며 성장을 인정.",
      "placeKeys": [
        "office",
        "cafe",
        "meeting",
        "park",
        "rooftop"
      ],
      "props": "빨간 리본, 노트의 별 스티커, 두 개의 펜, 저녁 사진",
      "endings": {
        "together": {
          "title": "둘이 만든 새 미션",
          "text": "별 스티커 두 개가 한 페이지에 붙는다. 사수와 후배가 아닌 동등한 동료이자 연인으로 새 미션을 정한다."
        },
        "steady": {
          "title": "나란히 쓰는 노트",
          "text": "메루는 노트 한 장을 비워 둔다. 그 빈칸에 다음 기분 좋은 만남이 들어갈 예정이다."
        },
        "pace": {
          "title": "빈칸까지 사랑하는 사이",
          "text": "모든 미션을 완료하지 않아도 괜찮다. 서로 쉬어 갈 날을 남기고 필요할 때 연락한다."
        }
      },
      "characterId": "meru",
      "legacy": true
    },
    {
      "id": "singyu",
      "name": "싱유",
      "relationship": "romance",
      "title": "서로의 박자를 맞추는 시간",
      "theme": "재무의 정확함과 음악의 자유. 일정, 정산, 감정을 구별하고 조율.",
      "placeKeys": [
        "office",
        "bar",
        "cafe",
        "river",
        "rooftop"
      ],
      "props": "악보, 두 컵, 피아노 건반, 야경",
      "endings": {
        "together": {
          "title": "둘이 만드는 화음",
          "text": "피아노의 마지막 음이 울린다. 서로 다른 음악 목록이 하나의 6월 플레이리스트가 된다."
        },
        "steady": {
          "title": "정확하지 않아도 좋은 박자",
          "text": "듀엣을 서둘러 완성하지 않아도 같은 곡을 들으며 하루를 마무리한다."
        },
        "pace": {
          "title": "각자의 멜로디",
          "text": "각자 고른 곡이 이어진다. 상대의 박자를 강요하지 않고 천천히 다음 마디를 기다린다."
        }
      },
      "characterId": "singyu",
      "legacy": true
    },
    {
      "id": "byeong",
      "name": "김병살",
      "relationship": "romance",
      "title": "직구보다 중요한 한마디",
      "theme": "승부욕과 직설, 솔직한 사과, 응원. 경쟁과 관계를 분리.",
      "placeKeys": [
        "office",
        "park",
        "copy",
        "river",
        "rooftop"
      ],
      "props": "응원 타월, 도전 게임 화면, 캔 음료, 야경",
      "endings": {
        "together": {
          "title": "편하게 던지는 진심",
          "text": "병살이 응원 타월을 펼친다. 서로의 승부가 아니라 서로의 선택을 응원하는 두 사람이 된다."
        },
        "steady": {
          "title": "새로운 응원 구호",
          "text": "경기와 마감이 끝난 뒤에도 편의점 앞에서 농담을 나눈다. 다음 약속은 가벼운 한마디로 정한다."
        },
        "pace": {
          "title": "승부를 쉬는 저녁",
          "text": "높은 점수도 완벽한 승부도 필요 없다. 병살은 바쁜 서로를 인정하며 편한 날을 기다린다."
        }
      },
      "characterId": "byeong",
      "legacy": true
    },
    {
      "id": "itwo",
      "name": "이투",
      "relationship": "romance",
      "title": "상담이 아닌 대화",
      "theme": "듣는 역할에서 자신의 감정도 표현하는 동등한 관계. 추리와 차, 신뢰.",
      "placeKeys": [
        "meeting",
        "cafe",
        "office",
        "park",
        "rooftop"
      ],
      "props": "차 두 잔, 추리 카드, 노트, 오후 햇살",
      "endings": {
        "together": {
          "title": "서로의 말을 듣는 집",
          "text": "두 사람은 각자의 마음을 한 문장씩 전한다. 누구도 상담 대상이 아닌, 서로 듣고 말하는 연인으로 남는다."
        },
        "steady": {
          "title": "차분한 질문과 답",
          "text": "차 두 잔 사이에 대화와 침묵이 번갈아 흐른다. 필요할 때 묻고, 편할 때 이야기한다."
        },
        "pace": {
          "title": "자신만의 속도로",
          "text": "말을 꺼낼 준비가 될 때까지 기다린다. 두 사람은 각자의 마음과 시간을 존중한다."
        }
      },
      "characterId": "itwo",
      "legacy": true
    },
    {
      "id": "quokka",
      "name": "김쿼카",
      "relationship": "romance",
      "title": "로그아웃해도 이어지는 관계",
      "theme": "협동·게임의 몰입과 현실 일정 조율. 고양이 귀 헤드셋과 기존 외형 유지.",
      "placeKeys": [
        "server",
        "cafe",
        "office",
        "park",
        "rooftop"
      ],
      "props": "태블릿, 헤드셋, 간식, 게임 완료 화면",
      "endings": {
        "together": {
          "title": "우리만의 세이브 포인트",
          "text": "오프라인 사진 한 장이 새로운 세이브 포인트가 된다. 다음 달도 협동과 각자의 시간을 함께 계획한다."
        },
        "steady": {
          "title": "오프라인 파티",
          "text": "게임에서 로그아웃해도 연락은 끊기지 않는다. 편한 순간에 짧은 안부를 나눈다."
        },
        "pace": {
          "title": "다음 접속은 천천히",
          "text": "오늘은 서로의 접속 시간이 다르다. 무리하지 않고 다음 만남을 남겨 둔다."
        }
      },
      "characterId": "quokka",
      "legacy": true
    },
    {
      "id": "ramu",
      "name": "라무",
      "relationship": "romance",
      "title": "함께 나눈다는 것",
      "theme": "맛과 음악, 배려. 모든 것을 맞추는 것 대신 개인 취향과 책임을 존중.",
      "placeKeys": [
        "office",
        "cafe",
        "meeting",
        "park",
        "rooftop"
      ],
      "props": "곰돌이 텀블러, 가게 지도, 접시, 음료",
      "endings": {
        "together": {
          "title": "둘만의 맛집 지도",
          "text": "맛집 지도에 서로 고른 표시가 하나씩 늘어난다. 함께 웃는 두 사람의 식사와 취향이 6월에도 이어진다."
        },
        "steady": {
          "title": "다른 맛, 같은 마음",
          "text": "반씩 나눌 때도 각자 먹을 때도 편안하다. 작은 약속을 가볍게 이어 간다."
        },
        "pace": {
          "title": "천천히 나누는 일상",
          "text": "서로 피곤한 날에는 집으로 간다. 좋아하는 간식을 각자 챙기며 다음 편한 시간을 기다린다."
        }
      },
      "characterId": "ramu",
      "legacy": true
    },
    {
      "id": "mok",
      "name": "목츄리",
      "relationship": "romance",
      "title": "진행표가 비어 있는 날",
      "theme": "성인 운영 담당의 활기와 긴장 완화. 무대의 진행과 일상에서 진솔한 말.",
      "placeKeys": [
        "meeting",
        "hall",
        "office",
        "cafe",
        "rooftop"
      ],
      "props": "마이크, 큐시트, 행사 소품, 사원증",
      "endings": {
        "together": {
          "title": "무대 밖에서 이어지는 이야기",
          "text": "빈 큐시트에 서로 하고 싶은 일만 적는다. 마이크를 내려놓고 진심으로 웃는 두 사람이 나란히 걸어간다."
        },
        "steady": {
          "title": "우리만의 큐",
          "text": "행사가 끝난 오후, 커피 한 잔과 짧은 대화가 가장 편한 장면이 된다."
        },
        "pace": {
          "title": "조용해도 좋은 날",
          "text": "완벽하게 맞춘 일정은 없어도 좋다. 서로 가능한 날을 찾을 때까지 여유를 남긴다."
        }
      },
      "characterId": "mok",
      "legacy": true
    },
    {
      "id": "aryeon",
      "name": "한아련",
      "relationship": "romance",
      "title": "완성하지 않아도 좋은 그림",
      "theme": "디자인 완벽주의, 솔직한 표현, 창작과 쉼. 타인의 평가보다 자기 선택.",
      "placeKeys": [
        "studio",
        "park",
        "office",
        "gallery",
        "rooftop"
      ],
      "props": "스케치북, 펜, 색 견본, 미완성 그림",
      "endings": {
        "together": {
          "title": "우리의 그림은 계속",
          "text": "작은 선이 서로 다른 그림에 들어간다. 완성보다 함께 그리는 과정이 중요한 새 페이지를 펼친다."
        },
        "steady": {
          "title": "빈 페이지의 여유",
          "text": "스케치북의 빈 여백을 남긴다. 말없이 앉아 있어도 편한 사이가 된다."
        },
        "pace": {
          "title": "서로 다른 선",
          "text": "각자 그리는 그림을 존중한다. 빈 페이지를 억지로 채우지 않고 다음 만남을 기다린다."
        }
      },
      "characterId": "aryeon",
      "legacy": true
    },
    {
      "id": "mona",
      "name": "모나양",
      "relationship": "romance",
      "title": "메모보다 직접 전한 마음",
      "theme": "차분한 총무 담당의 독립성과 유머. 식물과 작은 일상, 대화 주도.",
      "placeKeys": [
        "pantry",
        "flower",
        "office",
        "cafe",
        "rooftop"
      ],
      "props": "작은 화분, 사원증 케이스, 포스트잇, 새잎",
      "endings": {
        "together": {
          "title": "새싹처럼 자라난 우리",
          "text": "새잎을 바라보며 모나양이 먼저 다음 약속을 제안한다. 서로의 속도로 자라는 관계를 이어 간다."
        },
        "steady": {
          "title": "목소리로 전한 하루",
          "text": "포스트잇보다 직접 전한 짧은 안부가 일상이 된다. 천천히 더 많은 이야기를 나눈다."
        },
        "pace": {
          "title": "각자의 화분",
          "text": "각자의 화분은 각자 돌본다. 관계도 급히 자라게 하지 않고 편한 날을 기다린다."
        }
      },
      "characterId": "mona",
      "legacy": true
    },
    {
      "id": "normal",
      "name": "정규직 성장",
      "relationship": "team",
      "title": "나의 자리, 우리 팀",
      "theme": "정규직 엔딩 후 연애가 필수가 아닌 독립 성장 루트. 팀과 우정, 자기 돌봄.",
      "placeKeys": [
        "office",
        "meeting",
        "pantry",
        "hall",
        "rooftop"
      ],
      "props": "정규직 명함, 프로젝트 보드, 점심 테이블, 단체 사진",
      "endings": {
        "together": {
          "title": "나의 이름으로 결재",
          "text": "내 이름으로 결재된 프로젝트 파일. 팀의 도움을 기억하며 주도적으로 다음 업무를 맡을 준비를 한다."
        },
        "steady": {
          "title": "함께 만든 한 달",
          "text": "화려한 성과보다 믿을 만한 동료가 남았다. 6월에도 함께 배우고 일하는 하루가 이어진다."
        },
        "pace": {
          "title": "다음 목표는 내 속도로",
          "text": "바쁜 한 달을 돌아보며 더 오래 지속할 수 있는 생활 계획을 정한다. 정규직으로서의 길은 계속된다."
        }
      },
      "characterId": "normal",
      "legacy": true
    },
    {
      "id": "byeong__friendship",
      "characterId": "byeong",
      "relationship": "friendship",
      "title": "승부보다 웃음",
      "name": "김병살",
      "theme": "친구",
      "placeKeys": [
        "pantry",
        "park",
        "office",
        "hall"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "다음 판도 친구로",
          "text": "편의점 앞에서 오늘의 승부를 웃으며 되짚는다. 바쁜 날엔 서로의 시간을 존중하는 친구가 되었다."
        }
      }
    },
    {
      "id": "byeong__workplace",
      "characterId": "byeong",
      "relationship": "workplace",
      "title": "마감은 팀플레이",
      "name": "김병살",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "office"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "마감의 믿을 만한 파트너",
          "text": "마감표의 마지막 칸이 채워진다. 서로의 업무 역량을 인정하는 동료가 되었다."
        }
      }
    },
    {
      "id": "singyu__friendship",
      "characterId": "singyu",
      "relationship": "friendship",
      "title": "같은 박자의 친구",
      "name": "싱유",
      "theme": "친구",
      "placeKeys": [
        "cafe",
        "hall",
        "rooftop",
        "office"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "좋아하는 곡을 나누는 사이",
          "text": "싱유와 가벼운 음악 이야기를 나눈 뒤 각자의 하루로 돌아간다. 함께 듣는 순간이 우정의 기억이 된다."
        }
      }
    },
    {
      "id": "singyu__workplace",
      "characterId": "singyu",
      "relationship": "workplace",
      "title": "발표의 박자",
      "name": "싱유",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "office",
        "hall"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "발표를 완성한 동료",
          "text": "발표가 무사히 끝난다. 혼자 돋보이기보다 서로의 역량을 살리는 업무 관계가 남는다."
        }
      }
    },
    {
      "id": "mok__friendship",
      "characterId": "mok",
      "relationship": "friendship",
      "title": "마이크 밖의 친구",
      "name": "목츄리",
      "theme": "친구",
      "placeKeys": [
        "pantry",
        "office",
        "cafe",
        "hall"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "퇴근 후에도 가벼운 웃음",
          "text": "모임이 끝나고 각자 집으로 향한다. 부담 없이 안부를 묻고 장난을 주고받는 친구가 된다."
        }
      }
    },
    {
      "id": "mok__workplace",
      "characterId": "mok",
      "relationship": "workplace",
      "title": "기획안의 빈칸",
      "name": "목츄리",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "hall",
        "office"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "신뢰하는 기획 파트너",
          "text": "서로의 의견이 반영된 기획안이 공유된다. 다음 프로젝트에서도 일하는 동료로 믿고 협력한다."
        }
      }
    },
    {
      "id": "ramu__friendship",
      "characterId": "ramu",
      "relationship": "friendship",
      "title": "함께 먹는 점심",
      "name": "라무",
      "theme": "친구",
      "placeKeys": [
        "pantry",
        "cafe",
        "office"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "편안한 점심 친구",
          "text": "다음 점심 메뉴를 단체 채팅에 남긴다. 취향과 일정이 달라도 편한 친구 관계가 이어진다."
        }
      }
    },
    {
      "id": "ramu__workplace",
      "characterId": "ramu",
      "relationship": "workplace",
      "title": "아이디어를 현실로",
      "name": "라무",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "office",
        "hall"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "함께 완성한 제안서",
          "text": "회의에서 나온 아이디어가 실행 가능한 계획으로 정리된다. 협력에 대한 신뢰가 생긴다."
        }
      }
    },
    {
      "id": "meru__friendship",
      "characterId": "meru",
      "relationship": "friendship",
      "title": "작은 미션의 친구",
      "name": "메루",
      "theme": "친구",
      "placeKeys": [
        "office",
        "hall",
        "rooftop",
        "cafe",
        "pantry"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "우리만의 단체 미션",
          "text": "스티커가 붙은 미션 목록을 정리한다. 함께 웃고 힘들 때 쉬어 갈 수 있는 친구로 남는다."
        }
      }
    },
    {
      "id": "meru__workplace",
      "characterId": "meru",
      "relationship": "workplace",
      "title": "자료 미션 완료",
      "name": "메루",
      "theme": "직장관계",
      "placeKeys": [
        "office",
        "copy",
        "meeting"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "꼼꼼한 업무 콤비",
          "text": "검토표의 누락 칸이 모두 정리된다. 서로 보완하는 업무 동료로 성장한다."
        }
      }
    },
    {
      "id": "quokka__friendship",
      "characterId": "quokka",
      "relationship": "friendship",
      "title": "오프라인 협동 친구",
      "name": "김쿼카",
      "theme": "친구",
      "placeKeys": [
        "pantry",
        "office",
        "cafe",
        "hall",
        "park"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "다음 세이브 포인트",
          "text": "게임이 끝나자 서로 편한 시간에 다음 모임을 약속한다. 일상에서도 편히 이야기하는 친구가 되었다."
        }
      }
    },
    {
      "id": "quokka__workplace",
      "characterId": "quokka",
      "relationship": "workplace",
      "title": "협동 프로젝트",
      "name": "김쿼카",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "server",
        "office"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "승리를 나눈 팀원",
          "text": "긴급 업무를 안정적으로 처리한 팀에 감사가 전해진다. 서로의 역할을 믿는 동료가 되었다."
        }
      }
    },
    {
      "id": "aryeon__friendship",
      "characterId": "aryeon",
      "relationship": "friendship",
      "title": "취향의 여백",
      "name": "한아련",
      "theme": "친구",
      "placeKeys": [
        "studio",
        "park",
        "cafe",
        "gallery"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "나란한 스케치북",
          "text": "서로의 그림과 취향을 비교하지 않고 편하게 나눈다. 말이 없어도 어색하지 않은 친구가 되었다."
        }
      }
    },
    {
      "id": "aryeon__workplace",
      "characterId": "aryeon",
      "relationship": "workplace",
      "title": "보고서의 선과 여백",
      "name": "한아련",
      "theme": "직장관계",
      "placeKeys": [
        "studio",
        "office",
        "meeting"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "피드백이 편한 동료",
          "text": "서로의 피드백이 반영된 보고서가 완성된다. 의견을 안전하게 나눌 수 있는 업무 관계가 남는다."
        }
      }
    },
    {
      "id": "itwo__friendship",
      "characterId": "itwo",
      "relationship": "friendship",
      "title": "편하게 듣는 친구",
      "name": "이투",
      "theme": "친구",
      "placeKeys": [
        "cafe",
        "gallery",
        "rooftop",
        "park"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "서로의 시간을 존중하는 우정",
          "text": "차 두 잔이 비워진 뒤 각자 필요한 시간을 보낸다. 이야기하고 싶을 때 부담 없이 찾는 친구가 된다."
        }
      }
    },
    {
      "id": "itwo__workplace",
      "characterId": "itwo",
      "relationship": "workplace",
      "title": "경청으로 맞춘 계획",
      "name": "이투",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "office",
        "hall"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "의견을 나누는 동료",
          "text": "회의에서 팀원 모두의 의견이 차례로 반영되었다. 서로를 존중하고 명확하게 협업하는 사이가 되었다."
        }
      }
    },
    {
      "id": "mona__friendship",
      "characterId": "mona",
      "relationship": "friendship",
      "title": "천천히 자라나는 우정",
      "name": "모나양",
      "theme": "친구",
      "placeKeys": [
        "office",
        "cafe",
        "pantry",
        "rooftop"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "편한 속도로 이어지는 친구",
          "text": "화분의 작은 새잎을 함께 보고 웃는다. 서로의 속도를 존중하는 일상의 친구가 되었다."
        }
      }
    },
    {
      "id": "mona__workplace",
      "characterId": "mona",
      "relationship": "workplace",
      "title": "행사를 가꾸는 손",
      "name": "모나양",
      "theme": "직장관계",
      "placeKeys": [
        "meeting",
        "hall",
        "office"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "행사를 완성한 동료",
          "text": "행사장을 정리하며 성과와 배운 점을 기록한다. 책임감과 배려를 함께 지닌 동료가 되었다."
        }
      }
    },
    {
      "id": "gpt__friendship",
      "characterId": "gpt",
      "relationship": "friendship",
      "title": "함께 달리는 선후배",
      "name": "지피티",
      "theme": "친구",
      "placeKeys": [
        "chief",
        "park",
        "cafe"
      ],
      "props": "기존 인물 원본/배경 재사용, 관계별 신규 CG는 승인 후 제작",
      "legacy": false,
      "endings": {
        "main": {
          "title": "완주를 응원하는 선후배",
          "text": "러닝 모임을 마치고 팀원들과 헤어진다. 지부장과 주인공은 직장 밖에서도 서로를 존중하는 선후배 친구가 되었다."
        }
      }
    }
  ],
  "scenes": [
    {
      "id": "s2_common_01",
      "day": 1,
      "title": "새 사원증의 첫날",
      "place": "lobby",
      "intro": "사원증에서 수습이라는 글자가 사라졌다. 로비의 풍경은 같지만 발걸음이 달라졌다.",
      "speaker": "gpt",
      "expression": "proud",
      "line": "정규직 발령 축하합니다. 이번 달부터는 본인의 판단과 일정에 책임을 지되, 혼자 다 짊어질 필요는 없습니다.",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "새 목표를 정리해 보겠습니다.",
          "reply": "좋습니다. 혼자 결정하기 어려운 부분은 공유하십시오.",
          "memory": "스스로 세운 첫 목표",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "먼저 동료들과 일정을 맞추겠습니다.",
          "reply": "합리적입니다. 서로의 업무 범위를 확인하고 시작하죠.",
          "memory": "동료와 맞춘 첫 일정",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_common_05",
      "day": 5,
      "title": "첫 담당 프로젝트",
      "place": "meeting",
      "intro": "5월 사내 캠페인 기획안의 담당자 칸에 내 이름이 적혔다.",
      "speaker": "meru",
      "expression": "focus",
      "line": "후배님, 이제 제가 대신 결재해 줄 수는 없어요. 대신 같이 초안을 검토하는 건 언제든 좋아요.",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "초안을 먼저 작성하겠습니다.",
          "reply": "좋아요! 검토할 시간도 남겨 둬요.",
          "memory": "독립적인 초안",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "역할을 나누고 기획을 시작할게요.",
          "reply": "좋아요, 이번엔 팀플이네요. 각자 맡은 부분을 확인해요.",
          "memory": "책임을 나눈 기획",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_common_10",
      "day": 10,
      "title": "첫 실수의 오후",
      "place": "office",
      "intro": "숫자 하나가 다른 견적서가 회의실에 전달됐다. 수정본을 준비할 시간이 많지 않다.",
      "speaker": "singyu",
      "expression": "focus",
      "line": "원인을 정리해요. 숨기는 것보다 지금 바로 공유하는 게 좋겠어요. 실수는 수정할 수 있으니까요.",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "오류를 바로 보고하고 수정하겠습니다.",
          "reply": "좋아요. 확인 기록도 남겨요.",
          "memory": "빠른 오류 공유",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "검토 절차와 대안을 함께 마련하겠습니다.",
          "reply": "그게 다음에도 도움이 되겠네요.",
          "memory": "함께 만든 재검토 절차",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_common_14",
      "day": 14,
      "title": "중간 점검, 낮과 밤",
      "place": "meeting",
      "intro": "프로젝트 중간 회의가 길어졌다. 동료들의 표정에 피로가 역력하다.",
      "speaker": "itwo",
      "expression": "think",
      "line": "일정과 컨디션은 둘 다 중요해요. 오늘은 어디까지 할 수 있는지 말해 주세요.",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "중요한 일부터 끝내고 퇴근하겠습니다.",
          "reply": "현실적인 목표네요. 나머지는 다시 나눠요.",
          "memory": "우선순위를 조정함",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "팀 상황을 확인하고 내일 분담하겠습니다.",
          "reply": "좋아요. 서로 감당할 수 있게 정리하죠.",
          "memory": "피로와 일정을 함께 조율",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_common_20",
      "day": 20,
      "title": "지력상사 협업의 날",
      "place": "hall",
      "intro": "각 부서가 작은 전시 부스를 만들었다. 한 팀의 결과물이 다른 팀의 아이디어와 연결된다.",
      "speaker": "mok",
      "expression": "joy",
      "line": "자, 오늘은 부서 자랑 타임! 하지만 우리가 한 일만 말하면 재미없잖아요. 도움받은 것도 소개해요!",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "내 작업 과정과 결과를 발표한다.",
          "reply": "좋아요! 직접 고민한 지점도 알려 주세요.",
          "memory": "담당자로서 발표",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "함께한 동료의 기여를 소개한다.",
          "reply": "이런 게 진짜 협업 발표죠!",
          "memory": "서로의 기여를 기억",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_common_25",
      "day": 25,
      "title": "최종 리허설",
      "place": "studio",
      "intro": "마감 전 마지막 시안. 체크리스트에는 꼭 고쳐야 할 것과 나중에 해도 될 것이 섞여 있다.",
      "speaker": "aryeon",
      "expression": "think",
      "line": "오늘 전부 갈아엎으면 오히려 망해. 기준부터 정하자.",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "치명적인 오류부터 정리한다.",
          "reply": "응. 그 정도면 제때 끝낼 수 있겠다.",
          "memory": "완성도를 위한 우선순위",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "남은 업무를 다음 단계로 분리한다.",
          "reply": "좋아. 지금 필요한 건 명확한 구분이야.",
          "memory": "지속 가능한 마감",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_common_31",
      "day": 31,
      "title": "5월의 마지막 결재",
      "place": "rooftop",
      "intro": "프로젝트가 끝났다. 옥상에서 바람을 맞으며 한 달 전의 나를 떠올렸다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "이번 달은 정답을 맞힌 날보다 스스로 판단한 날이 더 많았겠군요. 수고했습니다. 다음 달 계획은 무엇입니까?",
      "route": "common",
      "kind": "common",
      "choices": [
        {
          "label": "배운 것을 토대로 다음 일을 준비하겠습니다.",
          "reply": "좋습니다. 계획에도 쉴 시간을 남겨 두십시오.",
          "memory": "다음 장을 위한 계획",
          "effect": {
            "work": 3,
            "balance": 1
          }
        },
        {
          "label": "함께한 사람들과 오늘을 기념하고 싶습니다.",
          "reply": "그것도 좋겠습니다. 마감은 끝났으니까요.",
          "memory": "마감 후 함께한 시간",
          "effect": {
            "work": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt_03",
      "day": 3,
      "title": "새 사원증과 첫 면담",
      "place": "chief",
      "intro": "수습 표시가 사라진 사원증을 달고 지부장실에 들어갔다. 책상 위에는 첫 담당 업무 계획표가 놓여 있다.",
      "speaker": "gpt",
      "expression": "proud",
      "line": "정규직 전환을 축하합니다, {name} 씨. 이제는 스스로 판단하는 일도 늘겠군요. 필요한 조언은 언제든 요청하십시오.",
      "route": "gpt",
      "kind": "route",
      "choices": [
        {
          "label": "이번 달 업무 목표를 정리합니다.",
          "reply": "좋습니다. 구체적인 결과와 기한을 정해 보죠.",
          "memory": "첫 정규직 업무 목표",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "팀과 협업하는 방식을 먼저 확인합니다.",
          "reply": "좋은 판단입니다. 책임과 권한을 명확히 합시다.",
          "memory": "업무 분담의 원칙",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt_08",
      "day": 8,
      "title": "러닝 동호회의 페이스",
      "place": "park",
      "intro": "퇴근 후 사내 러닝 동호회가 공원에 모였다. 지부장은 참가자마다 속도가 다른 것을 확인했다.",
      "speaker": "gpt",
      "expression": "happy",
      "line": "기록은 각자의 몫입니다. 동호회 활동은 평가와 무관하니 원하는 페이스로 참여하십시오.",
      "route": "gpt",
      "kind": "route",
      "choices": [
        {
          "label": "무리하지 않고 자신의 속도로 달립니다.",
          "reply": "잘했습니다. 꾸준함이 기록보다 중요할 때도 있습니다.",
          "memory": "자기 페이스의 발견",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "다른 동료와 함께 걷습니다.",
          "reply": "좋습니다. 안전하고 즐겁게 참여하는 게 목적이죠.",
          "memory": "팀과 함께한 운동",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt_15",
      "day": 15,
      "title": "보고서에서 의견이 갈린 날",
      "place": "meeting",
      "intro": "프로젝트 중간 보고에서 내 의견과 지부장의 의견이 달랐다. 회의가 끝난 뒤 그는 수정 근거를 함께 검토했다.",
      "speaker": "gpt",
      "expression": "think",
      "line": "상사의 말이라고 무조건 따를 필요는 없습니다. 근거가 있으면 반대 의견도 말하십시오. 아까 제 설명이 부족했다면 정리하겠습니다.",
      "route": "gpt",
      "kind": "route",
      "choices": [
        {
          "label": "자료를 다시 검토하고 의견을 제시합니다.",
          "reply": "좋습니다. 합리적인 근거라면 제 판단도 바꾸겠습니다.",
          "memory": "근거를 갖춘 독립적 판단",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "팀원들의 의견을 종합해 대안을 제안합니다.",
          "reply": "그 방법도 좋군요. 다음 회의에서 공유해 봅시다.",
          "memory": "협업을 통한 대안",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt_22",
      "day": 22,
      "title": "후배에게 맡기는 첫 프로젝트",
      "place": "office",
      "intro": "지부장님은 회의 자료의 담당자 칸에 내 이름을 적고 다음 주 일정표를 건넸다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "이번에는 {name} 씨가 소규모 프로젝트를 주도해 보십시오. 의사결정을 존중하되 필요한 지원은 요청하면 됩니다.",
      "route": "gpt",
      "kind": "route",
      "choices": [
        {
          "label": "진행 계획과 검토 시점을 정합니다.",
          "reply": "승인합니다. 과정을 기록하면 다음 업무에도 도움이 될 겁니다.",
          "memory": "독립적인 프로젝트 책임",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "동료와 역할을 나눈 뒤 계획을 세웁니다.",
          "reply": "좋습니다. 리더의 첫 역할은 혼자 다 하는 게 아닙니다.",
          "memory": "팀을 이끄는 협업",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt_29",
      "day": 29,
      "title": "다음 세대의 선배",
      "place": "rooftop",
      "intro": "프로젝트 마감 뒤 옥상에서 팀원들과 결과를 정리했다. 지부장님이 내게 새 업무 체크리스트를 건넸다.",
      "speaker": "gpt",
      "expression": "proud",
      "line": "수습 때보다 많이 성장했군요. 앞으로는 새로 들어올 사원에게도 본인이 배운 것을 전해 주십시오. 기대하겠습니다.",
      "route": "gpt",
      "kind": "route",
      "choices": [
        {
          "label": "더 책임감 있는 사원이 되겠습니다.",
          "reply": "좋습니다. 성과뿐 아니라 팀원의 성장도 함께 생각하십시오.",
          "memory": "차세대 멘토의 시작",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "동료들과 함께 일하는 기준을 지켜 가겠습니다.",
          "reply": "그게 조직의 신뢰를 쌓는 방법입니다. 수고했습니다.",
          "memory": "신뢰받는 동료의 기준",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru_03",
      "day": 3,
      "title": "사수 모드 조금 내려놓기",
      "place": "office",
      "intro": "메루가 내 자리에서 업무 체크표를 치우고 작은 별 스티커 하나를 건넸다.",
      "speaker": "meru",
      "expression": "wink",
      "line": "이제 후배님 혼자서도 척척 하잖아요! 저도 사수 모드 좀 내려놔도 되겠죠?",
      "route": "meru",
      "kind": "route",
      "choices": [
        {
          "label": "동료로서 피드백을 부탁한다.",
          "reply": "좋아요. 저도 후배님 의견 들을래요!",
          "memory": "서로의 피드백",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "점심은 일 얘기 없이 먹는다.",
          "reply": "완전 찬성! 오늘은 제가 질문 안 할게요.",
          "memory": "업무 없는 점심",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru_08",
      "day": 8,
      "title": "협동 미션 두 번째 판",
      "place": "cafe",
      "intro": "메루는 협동 카드 게임에서 한 번 실패하자 오히려 크게 웃었다.",
      "speaker": "meru",
      "expression": "joy",
      "line": "뭐야, 이거 완전 꼬였어요! 다시 할래요, 아니면 다른 미션으로 갈까요?",
      "route": "meru",
      "kind": "route",
      "choices": [
        {
          "label": "한 번 더 함께 도전해요.",
          "reply": "좋아! 이번엔 역할 바꿔 볼까요?",
          "memory": "다시 도전한 미션",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "다른 게임도 해 봐요.",
          "reply": "콜! 기획 변동도 즐기는 거죠.",
          "memory": "새로운 게임",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru_15",
      "day": 15,
      "title": "도움과 간섭 사이",
      "place": "meeting",
      "intro": "메루가 내 기획안에 손을 대려다 펜을 내려놓았다.",
      "speaker": "meru",
      "expression": "think",
      "line": "제가 습관적으로 도와주려고 했죠. 이제는 먼저 물어봐야겠어요. 미안해요.",
      "route": "meru",
      "kind": "route",
      "choices": [
        {
          "label": "필요할 때 도움을 요청하겠다고 말한다.",
          "reply": "좋아요. 기다리는 연습할게요.",
          "memory": "도움 요청의 기준",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 초안을 보여주고 의견만 말한다.",
          "reply": "그럼 이번엔 동료끼리 리뷰예요!",
          "memory": "동등하게 교환한 의견",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru_22",
      "day": 22,
      "title": "별 스티커의 주말",
      "place": "park",
      "intro": "피크닉 노트에는 하고 싶은 일 두 가지가 나란히 적혀 있었다.",
      "speaker": "meru",
      "expression": "happy",
      "line": "저는 사진 한 장! 후배님도 하나 골라요. 둘 다 좋은 거면 해요.",
      "route": "meru",
      "kind": "route",
      "choices": [
        {
          "label": "사진을 찍고 사진첩을 함께 골라요.",
          "reply": "좋다! 이번 건 우리 추억으로만 남겨요.",
          "memory": "함께 고른 사진",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 좋아하는 산책 코스를 걸어요.",
          "reply": "그럼 중간엔 제가 양보하고 다음엔 후배님 코스!",
          "memory": "번갈아 고른 길",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru_29",
      "day": 29,
      "title": "후배님 말고 어떤 이름",
      "place": "rooftop",
      "intro": "메루가 노트 마지막 장의 빈칸을 가리켰다.",
      "speaker": "meru",
      "expression": "flustered",
      "line": "다음 달에도 우리 같이 웃을 수 있겠죠? 업무 말고, 사적인 자리에서요.",
      "route": "meru",
      "kind": "route",
      "choices": [
        {
          "label": "편한 호칭부터 서로 정해요.",
          "reply": "좋아요. 두 사람만의 표현이면 좋겠어요.",
          "memory": "새로운 호칭",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "지금처럼 천천히 만나자고 한다.",
          "reply": "응. 지금도 충분히 좋으니까요.",
          "memory": "서두르지 않는 약속",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu_03",
      "day": 3,
      "title": "정산 밖의 축하",
      "place": "office",
      "intro": "정규직 급여 안내서를 확인하던 싱유가 계산기를 내려놓았다.",
      "speaker": "singyu",
      "expression": "happy",
      "line": "이제 수습 때랑 급여 기준이 다르네요. 축하해요. 오늘은 제가 좋아하는 음악 하나 추천해도 돼요?",
      "route": "singyu",
      "kind": "route",
      "choices": [
        {
          "label": "같이 한 곡 들어요.",
          "reply": "좋아요. 제일 좋아하는 부분부터요.",
          "memory": "정규직 첫 추천곡",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "퇴근 뒤에 각자 들어 보고 이야기해요.",
          "reply": "그것도 좋네요. 감상이 서로 다를 것 같아서요.",
          "memory": "따로 들은 같은 곡",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu_08",
      "day": 8,
      "title": "두 번째 악보",
      "place": "bar",
      "intro": "재즈 바의 피아노 앞에서 싱유가 얇은 악보를 펼쳤다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "지난번보다 쉬운 곡이에요. 틀려도 멈추지 않는 게 더 중요할 때가 있거든요.",
      "route": "singyu",
      "kind": "route",
      "choices": [
        {
          "label": "한 소절 함께 연습해요.",
          "reply": "좋아요. 천천히 맞춰 봐요.",
          "memory": "함께 연습한 마디",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "연주를 듣고 감상을 나눈다.",
          "reply": "좋아요. 무슨 장면이 떠오르는지 궁금해요.",
          "memory": "음악을 감상한 시간",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu_15",
      "day": 15,
      "title": "마감과 약속",
      "place": "cafe",
      "intro": "결산 일정이 바뀌어 저녁 약속을 미뤄야 했다. 싱유가 자리를 정리하며 연락했다.",
      "speaker": "singyu",
      "expression": "think",
      "line": "오늘 약속을 미뤄도 될까요? 일정을 잘못 계산했어요. 미안해요.",
      "route": "singyu",
      "kind": "route",
      "choices": [
        {
          "label": "다른 날 가능한 시간을 같이 고른다.",
          "reply": "고마워요. 이번엔 무리 없는 날로 정할게요.",
          "memory": "일정을 다시 조율",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 쉬고 다음 주 이야기하자고 한다.",
          "reply": "편하네요. 급하게 대답하지 않아도 돼서요.",
          "memory": "서로 쉼을 배려",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu_22",
      "day": 22,
      "title": "숫자로 표현 못 하는 밤",
      "place": "river",
      "intro": "강물 위로 음악처럼 불빛이 흘렀다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "같은 풍경을 보고도 느낌이 다를 수 있잖아요. 오늘 기분은 어떤 곡 같아요?",
      "route": "singyu",
      "kind": "route",
      "choices": [
        {
          "label": "서로 생각나는 곡을 추천해요.",
          "reply": "좋아요. 다음엔 재생목록을 같이 만들어요.",
          "memory": "다른 곡, 같은 풍경",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "아무 음악 없이 걸어요.",
          "reply": "그것도 좋네요. 가끔 정적도 음악이니까요.",
          "memory": "조용한 강변",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu_29",
      "day": 29,
      "title": "우리의 플레이리스트",
      "place": "rooftop",
      "intro": "싱유가 5월에 함께 들은 곡 목록을 보여 줬다.",
      "speaker": "singyu",
      "expression": "flustered",
      "line": "완벽한 순서는 아니지만, 우리 기억은 전부 들어 있네요. 다음 달도 채워 볼까요?",
      "route": "singyu",
      "kind": "route",
      "choices": [
        {
          "label": "곡을 하나씩 추가하며 이어가요.",
          "reply": "좋아요. 서로 좋아하는 곡도 존중하고요.",
          "memory": "함께 만드는 목록",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "목록을 그대로 두고 새 시작을 준비해요.",
          "reply": "좋네요. 다음 달은 다음 달대로 기억하죠.",
          "memory": "새로운 음악의 시작",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong_03",
      "day": 3,
      "title": "첫 정규직 카피",
      "place": "office",
      "intro": "병살이 내가 쓴 홍보 문구를 읽고 펜으로 짧게 표시했다.",
      "speaker": "byeong",
      "expression": "proud",
      "line": "오, 괜찮은데? 이제 수습 핑계 못 댄다. 근데 모르면 그냥 물어봐.",
      "route": "byeong",
      "kind": "route",
      "choices": [
        {
          "label": "솔직하게 개선 의견을 부탁한다.",
          "reply": "좋지. 잘된 건 잘됐다고도 말할게.",
          "memory": "서로 솔직한 피드백",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "같이 점심 먹고 기념하자.",
          "reply": "오케이! 일 끝났으니 일 얘기는 그만.",
          "memory": "첫날 점심 축하",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong_08",
      "day": 8,
      "title": "경기 없는 응원",
      "place": "park",
      "intro": "응원 타월을 펼치던 병살이 휴대폰을 내려놓고 웃었다.",
      "speaker": "byeong",
      "expression": "joy",
      "line": "오늘 응원 팀 경기는 없는데, 어때? 그냥 동네 한 바퀴 돌까?",
      "route": "byeong",
      "kind": "route",
      "choices": [
        {
          "label": "편의점 간식 사서 걸어요.",
          "reply": "좋네. 오늘은 기록도 점수도 없고.",
          "memory": "경기 없는 산책",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "추천곡 들으며 쉬어요.",
          "reply": "콜. 서로 하나씩만 추천하자.",
          "memory": "함께 들은 추천곡",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong_15",
      "day": 15,
      "title": "직구의 거리",
      "place": "copy",
      "intro": "업무 중 농담 하나가 생각보다 날카롭게 들렸다. 병살이 복사실에서 말을 멈췄다.",
      "speaker": "byeong",
      "expression": "think",
      "line": "아까 말 너무 세게 했지. 장난이었는데 미안. 네가 불편하면 그건 그만해야지.",
      "route": "byeong",
      "kind": "route",
      "choices": [
        {
          "label": "불편했던 지점을 말한다.",
          "reply": "응. 알겠어. 다음엔 선을 지킬게.",
          "memory": "솔직하게 전한 경계",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "잠깐 시간을 두고 나중에 이야기한다.",
          "reply": "그래. 정리되면 얘기해 줘. 기다릴게.",
          "memory": "감정을 정리할 시간",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong_22",
      "day": 22,
      "title": "응원할 사람",
      "place": "river",
      "intro": "병살은 붉은 노을을 보다가 작은 타월을 가방에 넣었다.",
      "speaker": "byeong",
      "expression": "happy",
      "line": "맨날 누가 이겼는지만 보다가, 요즘은 네가 잘 됐으면 좋겠더라.",
      "route": "byeong",
      "kind": "route",
      "choices": [
        {
          "label": "서로 응원할 목표를 적어요.",
          "reply": "좋아. 지켜보고 응원하자. 강요는 없이.",
          "memory": "서로 응원한 목표",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "오늘은 목표 얘기 말고 즐겨요.",
          "reply": "오케이, 그게 더 신날지도.",
          "memory": "승부를 잊은 하루",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong_29",
      "day": 29,
      "title": "한 마디로 충분해",
      "place": "rooftop",
      "intro": "병살이 손가락으로 난간을 두드리다가 돌아봤다.",
      "speaker": "byeong",
      "expression": "flustered",
      "line": "뭐, 돌려 말하면 나답지 않잖아. 다음 달에도 네 옆에서 웃고 싶어.",
      "route": "byeong",
      "kind": "route",
      "choices": [
        {
          "label": "우리 각자 할 일도 하면서 만나자.",
          "reply": "당연하지. 그게 오래 보기 좋잖아.",
          "memory": "나란히 성장하기",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "다음 달 첫날도 같이 퇴근할래?",
          "reply": "좋지. 일정 맞으면 바로 콜.",
          "memory": "다음 퇴근 약속",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo_03",
      "day": 3,
      "title": "면담 종료 후",
      "place": "meeting",
      "intro": "인사팀의 수습 면담표가 정규직 문서로 바뀌었다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "정규직 축하해요. 이제는 면담 대상이 아니라 동료죠. 저도 편하게 제 얘기 해도 될까요?",
      "route": "itwo",
      "kind": "route",
      "choices": [
        {
          "label": "서로 한 가지씩 이야기해요.",
          "reply": "좋아요. 제 말도 들어 주실 거죠?",
          "memory": "서로 이야기한 첫날",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "오늘은 축하만 나눠요.",
          "reply": "좋아요. 천천히 친해져도 충분하니까요.",
          "memory": "가벼운 축하",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo_08",
      "day": 8,
      "title": "답을 뒤집지 않는 추리",
      "place": "cafe",
      "intro": "이투가 두 장의 추리 카드를 올리고 답을 가려 두었다.",
      "speaker": "itwo",
      "expression": "wink",
      "line": "단서 하나로는 답을 못 정하죠. 오늘은 서로 생각을 말하고 정답은 나중에 봐요.",
      "route": "itwo",
      "kind": "route",
      "choices": [
        {
          "label": "단서를 함께 정리한다.",
          "reply": "좋아요. 다른 의견도 재미있어요.",
          "memory": "함께 풀어 본 추리",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "정답보다 이야기를 즐긴다.",
          "reply": "그 편이 더 오래 기억될 수도 있죠.",
          "memory": "답 없는 즐거움",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo_15",
      "day": 15,
      "title": "질문이 많았던 날",
      "place": "office",
      "intro": "이투는 내가 피곤해 보인다며 말을 꺼내다가 잠시 멈췄다.",
      "speaker": "itwo",
      "expression": "worry",
      "line": "제가 너무 자주 괜찮냐고 묻지는 않았나요? 오늘은 말하고 싶지 않으면 안 해도 돼요.",
      "route": "itwo",
      "kind": "route",
      "choices": [
        {
          "label": "원하는 방식으로 응원해 달라고 부탁한다.",
          "reply": "알겠어요. 알려 줘서 고마워요.",
          "memory": "필요한 응원을 표현",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "조금 혼자 쉬고 싶다고 말한다.",
          "reply": "그럴 수 있죠. 편해지면 연락 주세요.",
          "memory": "혼자 쉬는 시간",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo_22",
      "day": 22,
      "title": "내 얘기도 들어 줄래요",
      "place": "park",
      "intro": "조용한 공원 벤치. 이투가 찻잔 대신 보온병을 들고 앉았다.",
      "speaker": "itwo",
      "expression": "think",
      "line": "늘 질문하는 쪽이었는데, 오늘은 제가 조금 힘들었던 얘기를 해도 될까요?",
      "route": "itwo",
      "kind": "route",
      "choices": [
        {
          "label": "해결하려 하지 않고 듣는다.",
          "reply": "그냥 들어 주니까 한결 편하네요.",
          "memory": "서로 마음을 들음",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "어떤 도움이 필요한지 먼저 묻는다.",
          "reply": "고마워요. 오늘은 옆에 있는 것만으로 충분해요.",
          "memory": "필요한 도움을 확인",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo_29",
      "day": 29,
      "title": "대화의 균형",
      "place": "rooftop",
      "intro": "일몰이 끝나갈 즈음, 이투가 조용히 웃었다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "우리 서로가 상대의 상담사가 될 필요는 없겠죠. 그냥 함께 걷는 사람이면 좋겠어요.",
      "route": "itwo",
      "kind": "route",
      "choices": [
        {
          "label": "서로에게 솔직하게 질문하고 답해요.",
          "reply": "좋아요. 말할 수 없는 것도 존중하고요.",
          "memory": "서로 존중하는 대화",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "필요할 때 기대고 평소엔 각자 살아요.",
          "reply": "그런 관계라면 편안하겠어요.",
          "memory": "독립과 배려",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka_03",
      "day": 3,
      "title": "튜토리얼 클리어",
      "place": "server",
      "intro": "쿼카가 사내 계정 권한 변경 안내를 보며 화면을 가리켰다.",
      "speaker": "quokka",
      "expression": "happy",
      "line": "정규직 권한 해금! 이제 튜토리얼 끝났네요. 모르면 팀플, 혼자 해 보고 싶으면 솔플이에요.",
      "route": "quokka",
      "kind": "route",
      "choices": [
        {
          "label": "필요할 때 질문할게요.",
          "reply": "좋아요! 도와주는 것도 팀플이에요.",
          "memory": "협업 요청의 약속",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "매뉴얼을 함께 정리해요.",
          "reply": "오, 좋은데요? 다음 신입한테도 도움 되겠어요.",
          "memory": "함께 만든 매뉴얼",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka_08",
      "day": 8,
      "title": "협동 게임의 두 번째 시즌",
      "place": "cafe",
      "intro": "두 사람의 태블릿에 협동 미션이 표시됐다. 점수보다 실패 횟수에 웃음이 났다.",
      "speaker": "quokka",
      "expression": "joy",
      "line": "헉, 또 실패! 이번엔 서로 콜 맞춰 봐요. 재도전하거나 간식 타임도 가능!",
      "route": "quokka",
      "kind": "route",
      "choices": [
        {
          "label": "역할을 바꿔 다시 한다.",
          "reply": "콜! 제가 뒤에서 맞춰 볼게요.",
          "memory": "역할을 바꾼 팀플",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "오늘은 간식 먹고 종료한다.",
          "reply": "좋아요! 로그아웃도 중요한 미션이에요.",
          "memory": "함께 로그아웃",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka_15",
      "day": 15,
      "title": "접속 시간의 차이",
      "place": "office",
      "intro": "약속한 게임 시간이 지나도록 서로 일이 끝나지 않았다. 쿼카가 메시지를 보냈다.",
      "speaker": "quokka",
      "expression": "think",
      "line": "오늘 접속 어려울 것 같아요. 서로 시간 맞추려고 무리하지는 말아요.",
      "route": "quokka",
      "kind": "route",
      "choices": [
        {
          "label": "달력에 편한 날을 하나 정한다.",
          "reply": "좋아요. 일정 바뀌면 먼저 말하기!",
          "memory": "현실 일정을 맞춤",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "동시에 접속하지 않아도 괜찮다고 한다.",
          "reply": "앗, 그러네요. 꼭 같은 시간에 할 필요 없죠.",
          "memory": "서로 독립적인 시간",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka_22",
      "day": 22,
      "title": "현실 보상 타임",
      "place": "park",
      "intro": "쿼카는 게임에서 받은 보상 대신 편의점에서 간식을 골랐다.",
      "speaker": "quokka",
      "expression": "happy",
      "line": "오늘 보상은 이거! 근데 우리 게임 안 해도 꽤 잘 놀죠?",
      "route": "quokka",
      "kind": "route",
      "choices": [
        {
          "label": "함께 간식과 풍경을 즐긴다.",
          "reply": "진짜 좋은 오프라인 이벤트인데요?",
          "memory": "오프라인 간식 데이트",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 고른 사진 한 장을 보여 준다.",
          "reply": "스크린샷 말고 현실 저장! 맘에 들어요.",
          "memory": "서로 고른 사진",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka_29",
      "day": 29,
      "title": "세이브 포인트",
      "place": "rooftop",
      "intro": "쿼카가 화면의 저장 버튼을 누르고 주머니에 휴대폰을 넣었다.",
      "speaker": "quokka",
      "expression": "flustered",
      "line": "다음 달도 같이 하고 싶어요. 게임이랑 상관없이요. 우리 시간도 계속 저장할까요?",
      "route": "quokka",
      "kind": "route",
      "choices": [
        {
          "label": "같이 새로운 미션을 계획해요.",
          "reply": "좋아요! 단, 각자 쉬는 날도 꼭 넣어요.",
          "memory": "새 미션의 약속",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "알림 없이 편할 때 연락해요.",
          "reply": "편하게 오래 가는 게 더 중요하죠.",
          "memory": "편한 연락 약속",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu_03",
      "day": 3,
      "title": "축하 간식의 선택",
      "place": "office",
      "intro": "라무가 기획팀 책상 위에 사원증을 축하하는 간식 두 개를 올렸다.",
      "speaker": "ramu",
      "expression": "happy",
      "line": "축하해요! 오늘은 서로 좋아하는 간식 하나씩 골라요. 취향 다르면 더 재밌잖아요.",
      "route": "ramu",
      "kind": "route",
      "choices": [
        {
          "label": "각자 좋아하는 걸 고른다.",
          "reply": "좋아요! 다음엔 제가 그 맛도 먹어 볼게요.",
          "memory": "서로의 간식 취향",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "반씩 맛보고 골라요.",
          "reply": "좋죠! 안 맞는 맛은 억지로 먹지 말아요.",
          "memory": "반씩 맛본 간식",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu_08",
      "day": 8,
      "title": "맛집 지도의 두 번째 점",
      "place": "cafe",
      "intro": "라무가 작은 지도에 가 보지 못한 가게를 표시했다.",
      "speaker": "ramu",
      "expression": "wink",
      "line": "이 집 궁금했어요! 오늘은 제가 추천하고 다음엔 {name} 씨 차례 할래요?",
      "route": "ramu",
      "kind": "route",
      "choices": [
        {
          "label": "번갈아 추천 장소를 정해요.",
          "reply": "좋아요. 제가 모르는 곳도 가 보고 싶네요.",
          "memory": "번갈아 정한 장소",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "일단 가까운 곳에서 편하게 먹어요.",
          "reply": "그것도 좋아요. 여유 있게 먹는 게 좋죠!",
          "memory": "편안한 식사",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu_15",
      "day": 15,
      "title": "웃고 넘기지 못한 오후",
      "place": "meeting",
      "intro": "외근이 연달아 밀려 라무의 표정에서 웃음기가 잠시 사라졌다.",
      "speaker": "ramu",
      "expression": "think",
      "line": "제가 분위기 맞추려고 괜찮다고만 했나 봐요. 사실 오늘은 좀 피곤해요.",
      "route": "ramu",
      "kind": "route",
      "choices": [
        {
          "label": "오늘은 쉬고 다른 날 만나자.",
          "reply": "고마워요. 무리해서 웃지 않아도 되네요.",
          "memory": "피곤함을 존중",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "조용히 차 한 잔만 함께 마셔요.",
          "reply": "그렇게 해 주면 편할 것 같아요.",
          "memory": "부담 없는 동행",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu_22",
      "day": 22,
      "title": "같은 노래, 다른 맛",
      "place": "park",
      "intro": "공원에서 라무가 간식을 나누며 추천곡을 흥얼거렸다.",
      "speaker": "ramu",
      "expression": "happy",
      "line": "이 곡 듣다 보니 기분이 좋아졌어요. 우리 각자 좋아하는 것도 하나씩 알려 줘요.",
      "route": "ramu",
      "kind": "route",
      "choices": [
        {
          "label": "추천곡과 간식을 하나씩 교환한다.",
          "reply": "좋아요! 서로의 취향을 배우는 시간이에요.",
          "memory": "취향 교환",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "눈앞 풍경만 즐기자.",
          "reply": "네! 오늘은 그냥 편하게 있는 것도 좋죠.",
          "memory": "함께 본 풍경",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu_29",
      "day": 29,
      "title": "나눌 수 있는 만큼",
      "place": "rooftop",
      "intro": "라무는 텀블러 뚜껑을 닫으며 눈을 마주쳤다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "다음 달에도 함께하고 싶어요. 하지만 서로 바꾸지 않아도 되는 부분은 그대로 두고요.",
      "route": "ramu",
      "kind": "route",
      "choices": [
        {
          "label": "서로 취향을 존중하며 만나요.",
          "reply": "좋아요. 달라도 같이 웃을 수 있죠.",
          "memory": "서로 다른 취향",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "함께할 시간을 조금씩 늘려요.",
          "reply": "우리 편한 속도로요. 약속!",
          "memory": "천천히 늘리는 만남",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok_03",
      "day": 3,
      "title": "정규직 환영식 큐",
      "place": "meeting",
      "intro": "목추리 씨는 행사 큐시트에 새 정규직 환영 글을 작게 적었다.",
      "speaker": "mok",
      "expression": "joy",
      "line": "오늘의 주인공 등장! 축하드려요. 근데 환영 멘트는 딱 여기까지, 이제 평소대로 같이 일해요!",
      "route": "mok",
      "kind": "route",
      "choices": [
        {
          "label": "업무 소품 정리를 돕는다.",
          "reply": "좋아요. 각자 할 일 확인하고 시작해요!",
          "memory": "행사 준비를 나눔",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "고마움을 전하고 각자 자리로 간다.",
          "reply": "좋죠! 오늘은 각자 좋은 하루 보내기!",
          "memory": "축하를 기억",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok_08",
      "day": 8,
      "title": "리허설의 한 소절",
      "place": "hall",
      "intro": "빈 행사장에서 마이크 테스트가 끝났다. 목추리가 큐시트를 내려놓았다.",
      "speaker": "mok",
      "expression": "happy",
      "line": "오늘 음향이 딱 맞았어요! 잠깐 좋아하는 곡 이야기해도 돼요?",
      "route": "mok",
      "kind": "route",
      "choices": [
        {
          "label": "서로 추천곡을 골라요.",
          "reply": "좋아요, 나중에 한 곡씩 들어 봐요!",
          "memory": "리허설 뒤 추천곡",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "조용히 쉬면서 이야기해요.",
          "reply": "그것도 좋네요. 오늘은 마이크 꺼도 돼요.",
          "memory": "진행을 내려놓음",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok_15",
      "day": 15,
      "title": "미뤄진 리허설",
      "place": "office",
      "intro": "업체 일정이 바뀌며 약속 시간도 달라졌다. 목추리는 한숨을 돌렸다.",
      "speaker": "mok",
      "expression": "focus",
      "line": "죄송해요, 제가 일정을 너무 빽빽하게 잡았죠. 다시 시간을 맞출 수 있을까요?",
      "route": "mok",
      "kind": "route",
      "choices": [
        {
          "label": "가능한 날짜를 하나씩 제안한다.",
          "reply": "좋아요! 겹치는 날만 골라요.",
          "memory": "일정을 다시 맞춤",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "같이 못 만나도 다음 기회를 기다린다.",
          "reply": "고마워요. 진짜 필요한 건 무리 안 하는 거죠.",
          "memory": "다음 기회를 존중",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok_22",
      "day": 22,
      "title": "포토존 밖의 카페",
      "place": "cafe",
      "intro": "행사장은 정리됐고 카페에는 작은 조명이 켜져 있었다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "오늘은 어디가 포토존인지 안 정해도 되죠? 그냥 대화하고 싶어요.",
      "route": "mok",
      "kind": "route",
      "choices": [
        {
          "label": "사진 없이 대화한다.",
          "reply": "좋아요. 이 시간은 우리 기억에만 남겨요.",
          "memory": "기록 없는 카페",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 동의하면 사진 한 장 남긴다.",
          "reply": "좋죠! 찍기 전에 먼저 확인하기.",
          "memory": "동의를 구한 사진",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok_29",
      "day": 29,
      "title": "다음 큐는 우리 둘",
      "place": "rooftop",
      "intro": "마지막 행사 큐시트가 접혀 가방에 들어갔다.",
      "speaker": "mok",
      "expression": "happy",
      "line": "지금은 다음 멘트가 정해져 있지 않아요. 그래도 우리 다음 달에도 만나면 좋겠어요.",
      "route": "mok",
      "kind": "route",
      "choices": [
        {
          "label": "편하게 만나면서 계획해요.",
          "reply": "좋아요! 빈칸이 있어도 좋은 일정표네요.",
          "memory": "여유 있는 다음 계획",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 일정부터 확인하며 약속해요.",
          "reply": "네. 둘 다 되는 날에만 즐겁게 만나기!",
          "memory": "서로 맞춘 일정",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon_03",
      "day": 3,
      "title": "새로 붙인 명함",
      "place": "studio",
      "intro": "아련이 정규직 명함의 자간을 확인하더니 조그맣게 웃었다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "이제 네 명함에 수습 표시 없네. 나쁘지 않아. 축하해.",
      "route": "aryeon",
      "kind": "route",
      "choices": [
        {
          "label": "다음 시안도 조언을 부탁한다.",
          "reply": "응. 네 의견 먼저 듣고 볼게.",
          "memory": "동료로서 디자인 조언",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "점심 먹으며 축하한다.",
          "reply": "좋아. 일 얘기는 잠깐 접자.",
          "memory": "명함을 축하",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon_08",
      "day": 8,
      "title": "같은 풍경의 다른 색",
      "place": "park",
      "intro": "스케치북 두 장이 벤치 위에 펼쳐졌다. 같은 나무를 보고도 색은 조금 달랐다.",
      "speaker": "aryeon",
      "expression": "think",
      "line": "왜 이렇게 그렸어? 아, 평가하는 거 아니고 진짜 궁금해서.",
      "route": "aryeon",
      "kind": "route",
      "choices": [
        {
          "label": "각자 색을 고른 이유를 말한다.",
          "reply": "좋네. 같은 걸 다르게 보는 게 재미있어.",
          "memory": "서로 다른 색",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "완성하지 않고 책을 덮는다.",
          "reply": "응. 오늘은 낙서니까.",
          "memory": "미완성 스케치",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon_15",
      "day": 15,
      "title": "완벽함의 부담",
      "place": "office",
      "intro": "마감 직전 아련의 수정 요청이 반복됐다. 저녁이 되어 그가 잠깐 멈췄다.",
      "speaker": "aryeon",
      "expression": "worry",
      "line": "아까 내가 기준을 너무 높게 잡았어. 네가 못한 게 아니야. 미안.",
      "route": "aryeon",
      "kind": "route",
      "choices": [
        {
          "label": "함께 완료 기준을 명확히 정한다.",
          "reply": "그래. 꼭 필요한 것만 고르자.",
          "memory": "공동 완료 기준",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "오늘은 멈추고 내일 수정하자고 한다.",
          "reply": "응. 잠깐 쉬면 더 잘 보일 거야.",
          "memory": "좋은 작업을 위한 쉼",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon_22",
      "day": 22,
      "title": "갤러리의 빈 벽",
      "place": "gallery",
      "intro": "전시장의 한쪽 벽은 아무 작품도 걸려 있지 않았다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "난 저 빈 벽도 좋아. 모든 공간이 뭔가로 채워져야 하는 건 아니잖아.",
      "route": "aryeon",
      "kind": "route",
      "choices": [
        {
          "label": "각자 좋았던 작품을 이야기한다.",
          "reply": "좋아. 취향이 다르면 더 재밌고.",
          "memory": "서로 본 작품",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "빈 벽 앞에서 잠깐 조용히 서 있다.",
          "reply": "응. 이런 시간도 좋아.",
          "memory": "여백을 즐김",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon_29",
      "day": 29,
      "title": "스케치북 마지막 장",
      "place": "rooftop",
      "intro": "아련이 5월의 낙서를 넘기다 빈 종이를 가리켰다.",
      "speaker": "aryeon",
      "expression": "flustered",
      "line": "다음 페이지는 아직 안 그렸어. 굳이 완벽하게 만들 필요 없겠지. 같이 채워 볼래?",
      "route": "aryeon",
      "kind": "route",
      "choices": [
        {
          "label": "각자 그리고 싶은 것부터 그리자.",
          "reply": "응. 서로 그림에 간섭 안 하기.",
          "memory": "각자의 선",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "오늘은 빈칸으로 두고 다음에 보자.",
          "reply": "좋아. 천천히 채우자.",
          "memory": "남겨 둔 빈칸",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona_03",
      "day": 3,
      "title": "사원증 케이스 새 색",
      "place": "pantry",
      "intro": "모나양이 정규직 사원증 케이스 두 색을 가져와 내 앞에 놓았다.",
      "speaker": "mona",
      "expression": "happy",
      "line": "축하드려요. 이제 케이스도 새로 골라 보세요. 원하시는 색으로요.",
      "route": "mona",
      "kind": "route",
      "choices": [
        {
          "label": "색을 고르고 고맙다고 말한다.",
          "reply": "좋아요! 직접 고른 게 가장 좋죠.",
          "memory": "새 사원증 케이스",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "원래 케이스를 계속 쓰고 싶다고 말한다.",
          "reply": "그것도 괜찮아요. 편한 게 제일이니까요.",
          "memory": "익숙한 물건 존중",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona_08",
      "day": 8,
      "title": "잎 두 장의 속도",
      "place": "flower",
      "intro": "작은 화분을 든 모나양이 잎의 색을 살펴봤다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "이 화분은 천천히 자라는데요, 느려도 괜찮아요. 매일 다르게 보이거든요.",
      "route": "mona",
      "kind": "route",
      "choices": [
        {
          "label": "각자 돌볼 식물을 하나 고른다.",
          "reply": "좋아요! 우리 각자 잘 돌봐요.",
          "memory": "서로 돌보는 화분",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "그냥 구경하며 이야기한다.",
          "reply": "네. 데려가지 않아도 좋은 시간이네요.",
          "memory": "꽃집에서 나눈 대화",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona_15",
      "day": 15,
      "title": "말하지 못한 부탁",
      "place": "office",
      "intro": "비품 정리가 끝났지만 모나양은 부탁하려던 말을 잠깐 삼켰다.",
      "speaker": "mona",
      "expression": "think",
      "line": "저, 오늘은 혼자 다 하지 말고 도움을 요청하고 싶어요. 포스트잇 말고 직접요.",
      "route": "mona",
      "kind": "route",
      "choices": [
        {
          "label": "무엇을 도울지 먼저 확인한다.",
          "reply": "고마워요. 이 부분만 같이 해 주시면 돼요.",
          "memory": "직접 요청한 도움",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "가능한 시간과 일을 나눈다.",
          "reply": "좋아요. 서로 무리하지 않게요.",
          "memory": "현실적인 분담",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona_22",
      "day": 22,
      "title": "메모 없는 오후",
      "place": "cafe",
      "intro": "모나양이 메모지를 접어 가방에 넣었다. 조금 밝게 웃었다.",
      "speaker": "mona",
      "expression": "happy",
      "line": "오늘은 그냥 제가 먼저 이야기할게요. 다음엔 가 보고 싶은 곳이 있어요.",
      "route": "mona",
      "kind": "route",
      "choices": [
        {
          "label": "추천 장소를 함께 찾아요.",
          "reply": "좋아요! 다음엔 제가 먼저 약속을 정해 볼게요.",
          "memory": "직접 정한 약속",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "오늘은 이 카페에서 여유 있게 쉬어요.",
          "reply": "그것도 좋아요. 지금이 편하네요.",
          "memory": "여유 있게 마신 차",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona_29",
      "day": 29,
      "title": "새잎처럼 이어지는 하루",
      "place": "rooftop",
      "intro": "모나양은 새잎이 난 화분 사진을 보여 줬다.",
      "speaker": "mona",
      "expression": "flustered",
      "line": "다음 달에도 당신과 이야기하고 싶어요. 이번엔 제가 먼저 연락해도 될까요?",
      "route": "mona",
      "kind": "route",
      "choices": [
        {
          "label": "물론, 서로 편할 때 연락해요.",
          "reply": "네. 답을 기다리는 것도 괜찮아요.",
          "memory": "편한 연락",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 시간을 지키며 만나요.",
          "reply": "좋아요. 천천히 자라는 것도 좋잖아요.",
          "memory": "각자의 성장",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_normal_03",
      "day": 3,
      "title": "혼자서 세운 목표",
      "place": "office",
      "intro": "책상에 새 사원증을 두었다. 메루가 업무 노트를 들고 다가왔다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "정규직이 됐으니까 이제 스스로 목표를 세울 차례! 그래도 같이 검토는 해 드릴게요.",
      "route": "normal",
      "kind": "route",
      "choices": [
        {
          "label": "이번 달 업무 목표를 적는다.",
          "reply": "좋아요! 작은 목표부터 시작해요.",
          "memory": "첫 독립 업무 목표",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "쉬는 시간도 일정에 넣는다.",
          "reply": "그것도 목표죠. 오래 일하려면요!",
          "memory": "휴식이 포함된 계획",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_normal_08",
      "day": 8,
      "title": "부서별 점심 지도",
      "place": "meeting",
      "intro": "동료들이 각 부서 근처의 맛집을 적어 둔 지도를 공유했다.",
      "speaker": "ramu",
      "expression": "happy",
      "line": "각자 추천을 한 개씩 골라요. 꼭 모두 함께 먹어야 하는 것도 아니고요!",
      "route": "normal",
      "kind": "route",
      "choices": [
        {
          "label": "번갈아 점심을 함께 먹는다.",
          "reply": "좋아요. 각자 일정 되는 날에요.",
          "memory": "팀별 점심 약속",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "혼자 쉬는 점심도 남겨 둔다.",
          "reply": "당연하죠. 편한 날에 함께해요!",
          "memory": "자기 시간을 지킴",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_normal_15",
      "day": 15,
      "title": "책임을 나누는 용기",
      "place": "pantry",
      "intro": "프로젝트가 예상보다 길어지자 총무팀 선반 앞에서 모나양과 마주쳤다.",
      "speaker": "mona",
      "expression": "think",
      "line": "혼자 다 맡으려고 하지 마세요. 맡길 일과 직접 해야 할 일을 나눠 볼까요?",
      "route": "normal",
      "kind": "route",
      "choices": [
        {
          "label": "팀에 일정 조정을 요청한다.",
          "reply": "좋아요. 먼저 필요한 부분만 말해요.",
          "memory": "업무 도움을 요청",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "우선순위를 다시 정한다.",
          "reply": "그렇게 하면 부담이 줄겠네요.",
          "memory": "일의 우선순위",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_normal_22",
      "day": 22,
      "title": "사내 동호회 작은 행사",
      "place": "hall",
      "intro": "동호회 행사장에 다양한 동료들이 모였다. 운영팀이 작은 게임을 준비했다.",
      "speaker": "mok",
      "expression": "joy",
      "line": "오늘은 결과보다 참여! 하고 싶은 것 하나씩 골라요!",
      "route": "normal",
      "kind": "route",
      "choices": [
        {
          "label": "동료들과 팀 활동을 한다.",
          "reply": "좋아요! 서로 다른 강점으로 해 봐요.",
          "memory": "팀 활동 참여",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "행사를 구경하고 응원한다.",
          "reply": "그것도 참여죠! 편하게 즐겨요.",
          "memory": "응원하며 함께한 행사",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_normal_29",
      "day": 29,
      "title": "다음 달의 나",
      "place": "rooftop",
      "intro": "내가 주도한 프로젝트의 마지막 파일을 보며 지피티가 조용히 다가왔다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "정규직은 한 달의 결과가 끝이 아닙니다. 자신의 기준을 세워 가는 과정이지요.",
      "route": "normal",
      "kind": "route",
      "choices": [
        {
          "label": "다음 프로젝트를 위한 계획을 세운다.",
          "reply": "좋습니다. 필요한 협업도 잊지 마십시오.",
          "memory": "다음 업무 목표",
          "effect": {
            "trust": 3,
            "balance": 1
          }
        },
        {
          "label": "회복과 일상의 균형을 먼저 정한다.",
          "reply": "현명한 판단입니다. 꾸준함이 중요하니까요.",
          "memory": "지속 가능한 생활",
          "effect": {
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__friendship_03",
      "day": 3,
      "route": "byeong__friendship",
      "kind": "route",
      "title": "점심 내기",
      "place": "pantry",
      "intro": "점심 메뉴를 두고 동료들이 고민한다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "오늘 메뉴 맞히면 내가 이긴 거다!",
      "choices": [
        {
          "label": "같이 메뉴를 맞혀 본다",
          "reply": "좋아, 부담 없이 함께 해 보자.",
          "memory": "점심 내기 · 같이 메뉴를 맞혀 본다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "모두의 메뉴를 들어 본다",
          "reply": "그래. 각자 편한 방식으로 즐기자.",
          "memory": "점심 내기 · 모두의 메뉴를 들어 본다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__friendship_08",
      "day": 8,
      "route": "byeong__friendship",
      "kind": "route",
      "title": "퇴근 후 스코어",
      "place": "park",
      "intro": "산책 중 작은 운동 코너를 발견한다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "한 판만? 무리하면 바로 끝내자.",
      "choices": [
        {
          "label": "가볍게 참가한다",
          "reply": "좋아. 천천히 재미있게 해 보자.",
          "memory": "퇴근 후 스코어 · 가볍게 참가한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "응원과 기록을 맡는다",
          "reply": "응, 참여 방식은 자유니까.",
          "memory": "퇴근 후 스코어 · 응원과 기록을 맡는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__friendship_15",
      "day": 15,
      "route": "byeong__friendship",
      "kind": "route",
      "title": "농담의 선",
      "place": "office",
      "intro": "장난이 길어져 잠깐 어색해진다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "아, 내가 너무 놀렸나? 미안.",
      "choices": [
        {
          "label": "괜찮지만 선은 알려 준다",
          "reply": "말해 줘서 고마워. 서로 배려하자.",
          "memory": "농담의 선 · 괜찮지만 선은 알려 준다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "잠깐 쉬고 다시 얘기한다",
          "reply": "알겠어. 무리하지 말고 다음에 보자.",
          "memory": "농담의 선 · 잠깐 쉬고 다시 얘기한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__friendship_22",
      "day": 22,
      "route": "byeong__friendship",
      "kind": "route",
      "title": "친구의 응원",
      "place": "hall",
      "intro": "동료들의 친선 행사가 열린다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "결과보다 재밌는 게 중요하지!",
      "choices": [
        {
          "label": "함께 팀을 응원한다",
          "reply": "함께해서 좋았어. 다 같이 마무리하자.",
          "memory": "친구의 응원 · 함께 팀을 응원한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "진행을 도와준다",
          "reply": "고마워. 모두가 편하면 좋지.",
          "memory": "친구의 응원 · 진행을 도와준다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__friendship_29",
      "day": 29,
      "route": "byeong__friendship",
      "kind": "route",
      "title": "다음 판 약속",
      "place": "pantry",
      "intro": "정리된 점심 테이블에서 이야기를 나눈다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "다음에도 친구로 편하게 보자.",
      "choices": [
        {
          "label": "다음 단체 모임을 제안한다",
          "reply": "좋아. 친구로 편하게 또 보자.",
          "memory": "다음 판 약속 · 다음 단체 모임을 제안한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "바쁠 땐 각자 쉬자고 한다",
          "reply": "그럼 편할 때 연락하자.",
          "memory": "다음 판 약속 · 바쁠 땐 각자 쉬자고 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__workplace_03",
      "day": 3,
      "route": "byeong__workplace",
      "kind": "route",
      "title": "일정표 점검",
      "place": "meeting",
      "intro": "마감 날짜와 담당자가 겹친다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "누가 뭘 맡는지부터 정하자.",
      "choices": [
        {
          "label": "우선순위를 정리한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "일정표 점검 · 우선순위를 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "담당자별 시간을 확인한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "일정표 점검 · 담당자별 시간을 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__workplace_08",
      "day": 8,
      "route": "byeong__workplace",
      "kind": "route",
      "title": "업무 속도 맞추기",
      "place": "office",
      "intro": "자료 요청이 한꺼번에 들어온다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "급한 것부터 한 개씩 해 보자.",
      "choices": [
        {
          "label": "마감이 빠른 자료를 맡는다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "업무 속도 맞추기 · 마감이 빠른 자료를 맡는다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "자료 목록을 공유한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "업무 속도 맞추기 · 자료 목록을 공유한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__workplace_15",
      "day": 15,
      "route": "byeong__workplace",
      "kind": "route",
      "title": "엇갈린 기준",
      "place": "meeting",
      "intro": "검수 기준에 의견 차이가 생긴다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "우리 감으로 하지 말고 근거 확인하자.",
      "choices": [
        {
          "label": "실제 예시를 보여 준다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "엇갈린 기준 · 실제 예시를 보여 준다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "검수표를 함께 수정한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "엇갈린 기준 · 검수표를 함께 수정한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__workplace_22",
      "day": 22,
      "route": "byeong__workplace",
      "kind": "route",
      "title": "마감 직전",
      "place": "office",
      "intro": "서류 하나가 누락된 것을 발견한다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "마감 전에 잡아서 다행이네.",
      "choices": [
        {
          "label": "누락분을 보완한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "마감 직전 · 누락분을 보완한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "검수 과정을 기록한다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "마감 직전 · 검수 과정을 기록한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_byeong__workplace_29",
      "day": 29,
      "route": "byeong__workplace",
      "kind": "route",
      "title": "성과의 주인",
      "place": "meeting",
      "intro": "팀 성과가 정리된 보고서를 읽는다.",
      "speaker": "byeong",
      "expression": "smile",
      "line": "이건 우리 팀이 만든 결과야.",
      "choices": [
        {
          "label": "팀원 기여도를 정리한다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "성과의 주인 · 팀원 기여도를 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "다음 일정 개선안을 공유한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "성과의 주인 · 다음 일정 개선안을 공유한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__friendship_03",
      "day": 3,
      "route": "singyu__friendship",
      "kind": "route",
      "title": "오늘의 재생목록",
      "place": "cafe",
      "intro": "카페에 잔잔한 음악이 흐른다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "이 곡 들어 봤어요? 기분 좋네요.",
      "choices": [
        {
          "label": "좋아하는 한 곡을 소개한다",
          "reply": "좋아요. 각자 편한 만큼 함께해요.",
          "memory": "오늘의 재생목록 · 좋아하는 한 곡을 소개한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 다른 취향을 듣는다",
          "reply": "그렇게 해요. 참여는 부담 없이요.",
          "memory": "오늘의 재생목록 · 서로 다른 취향을 듣는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__friendship_08",
      "day": 8,
      "route": "singyu__friendship",
      "kind": "route",
      "title": "동호회 체험",
      "place": "hall",
      "intro": "사내 취미 모임에 들른다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "잘해야 하는 건 아니잖아요.",
      "choices": [
        {
          "label": "함께 체험한다",
          "reply": "좋네요. 천천히 재미있게 해요.",
          "memory": "동호회 체험 · 함께 체험한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "구경하며 응원한다",
          "reply": "네, 각자 편한 방식으로요.",
          "memory": "동호회 체험 · 구경하며 응원한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__friendship_15",
      "day": 15,
      "route": "singyu__friendship",
      "kind": "route",
      "title": "조용한 날",
      "place": "rooftop",
      "intro": "싱유가 조금 지친 표정이다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "오늘은 말보다 음악이 낫겠어요.",
      "choices": [
        {
          "label": "조용히 옆에 앉는다",
          "reply": "말해 줘서 고마워요. 서로 시간을 존중해요.",
          "memory": "조용한 날 · 조용히 옆에 앉는다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "혼자 쉴 시간을 준다",
          "reply": "그럼 다음에 편할 때 이야기해요.",
          "memory": "조용한 날 · 혼자 쉴 시간을 준다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__friendship_22",
      "day": 22,
      "route": "singyu__friendship",
      "kind": "route",
      "title": "팀 플레이리스트",
      "place": "office",
      "intro": "동료들이 공유 목록을 만든다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "각자 하나씩 골라 볼까요?",
      "choices": [
        {
          "label": "다른 동료도 초대한다",
          "reply": "함께해서 좋았어요. 다 같이 마무리해요.",
          "memory": "팀 플레이리스트 · 다른 동료도 초대한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "분위기에 맞는 곡을 추천한다",
          "reply": "고마워요. 모두 함께 즐기면 좋겠어요.",
          "memory": "팀 플레이리스트 · 분위기에 맞는 곡을 추천한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__friendship_29",
      "day": 29,
      "route": "singyu__friendship",
      "kind": "route",
      "title": "다음 취미 모임",
      "place": "cafe",
      "intro": "취미 모임 일정표가 올라왔다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "친구끼리 편한 날에 봐요.",
      "choices": [
        {
          "label": "다음 모임을 확인한다",
          "reply": "좋아요. 친구끼리 편하게 또 봐요.",
          "memory": "다음 취미 모임 · 다음 모임을 확인한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 가능한 날만 정한다",
          "reply": "네, 편한 때 안부를 나눠요.",
          "memory": "다음 취미 모임 · 서로 가능한 날만 정한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__workplace_03",
      "day": 3,
      "route": "singyu__workplace",
      "kind": "route",
      "title": "첫 발표 준비",
      "place": "meeting",
      "intro": "대본과 자료를 나눈다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "우선 핵심부터 맞추면 좋겠어요.",
      "choices": [
        {
          "label": "자료 흐름을 정리한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "첫 발표 준비 · 자료 흐름을 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "발표 시간을 확인한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "첫 발표 준비 · 발표 시간을 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__workplace_08",
      "day": 8,
      "route": "singyu__workplace",
      "kind": "route",
      "title": "말의 속도",
      "place": "office",
      "intro": "리허설 중 설명이 길어졌다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "여기 조금 줄이면 잘 들릴 것 같아요.",
      "choices": [
        {
          "label": "핵심 문장을 줄인다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "말의 속도 · 핵심 문장을 줄인다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "질문 목록을 정리한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "말의 속도 · 질문 목록을 정리한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__workplace_15",
      "day": 15,
      "route": "singyu__workplace",
      "kind": "route",
      "title": "의견 조율",
      "place": "meeting",
      "intro": "슬라이드 순서가 서로 다르다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "각자 이유를 말해 봐요.",
      "choices": [
        {
          "label": "사용자 관점을 제안한다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "의견 조율 · 사용자 관점을 제안한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "두 안을 함께 비교한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "의견 조율 · 두 안을 함께 비교한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__workplace_22",
      "day": 22,
      "route": "singyu__workplace",
      "kind": "route",
      "title": "최종 리허설",
      "place": "hall",
      "intro": "발표 전 장비를 점검한다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "마이크랑 자료부터 확인할게요.",
      "choices": [
        {
          "label": "발표 순서를 체크한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "최종 리허설 · 발표 순서를 체크한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "장비 테스트를 돕는다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "최종 리허설 · 장비 테스트를 돕는다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_singyu__workplace_29",
      "day": 29,
      "route": "singyu__workplace",
      "kind": "route",
      "title": "회고의 기록",
      "place": "office",
      "intro": "발표 피드백이 도착한다.",
      "speaker": "singyu",
      "expression": "smile",
      "line": "다음엔 더 간결하게 할 수 있겠네요.",
      "choices": [
        {
          "label": "개선점을 기록한다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "회고의 기록 · 개선점을 기록한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "서로 맡은 부분을 인정한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "회고의 기록 · 서로 맡은 부분을 인정한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__friendship_03",
      "day": 3,
      "route": "mok__friendship",
      "kind": "route",
      "title": "점심 시간의 한마디",
      "place": "pantry",
      "intro": "탕비실에서 잠깐 마주친다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "오늘 회의 진짜 길었지? 잠깐 쉬자.",
      "choices": [
        {
          "label": "같이 간식을 먹는다",
          "reply": "좋아, 부담 없이 함께 해 보자.",
          "memory": "점심 시간의 한마디 · 같이 간식을 먹는다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "다른 동료도 부른다",
          "reply": "그래. 각자 편한 방식으로 즐기자.",
          "memory": "점심 시간의 한마디 · 다른 동료도 부른다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__friendship_08",
      "day": 8,
      "route": "mok__friendship",
      "kind": "route",
      "title": "게임 한 판",
      "place": "office",
      "intro": "퇴근 뒤 동료들의 게임 모임이 열린다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "한 판만! 진짜 한 판이야.",
      "choices": [
        {
          "label": "팀 게임에 참여한다",
          "reply": "좋아. 천천히 재미있게 해 보자.",
          "memory": "게임 한 판 · 팀 게임에 참여한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "구경하며 응원한다",
          "reply": "응, 참여 방식은 자유니까.",
          "memory": "게임 한 판 · 구경하며 응원한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__friendship_15",
      "day": 15,
      "route": "mok__friendship",
      "kind": "route",
      "title": "연락의 속도",
      "place": "cafe",
      "intro": "단체 채팅의 답장이 늦어졌다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "답 늦어도 괜찮아. 다들 일하잖아.",
      "choices": [
        {
          "label": "편할 때 보자고 한다",
          "reply": "말해 줘서 고마워. 서로 배려하자.",
          "memory": "연락의 속도 · 편할 때 보자고 한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "모임 공지만 정리한다",
          "reply": "알겠어. 무리하지 말고 다음에 보자.",
          "memory": "연락의 속도 · 모임 공지만 정리한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__friendship_22",
      "day": 22,
      "route": "mok__friendship",
      "kind": "route",
      "title": "장난과 배려",
      "place": "hall",
      "intro": "사내 행사 리허설 뒤 모두 피곤하다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "웃긴 건 좋은데, 무리는 하지 말자.",
      "choices": [
        {
          "label": "분위기를 가볍게 만든다",
          "reply": "함께해서 좋았어. 다 같이 마무리하자.",
          "memory": "장난과 배려 · 분위기를 가볍게 만든다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "정리하고 함께 쉰다",
          "reply": "고마워. 모두가 편하면 좋지.",
          "memory": "장난과 배려 · 정리하고 함께 쉰다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__friendship_29",
      "day": 29,
      "route": "mok__friendship",
      "kind": "route",
      "title": "가벼운 약속",
      "place": "cafe",
      "intro": "다음 단체 모임을 논의한다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "친구니까 부담 없이 또 보자.",
      "choices": [
        {
          "label": "단체 만남을 제안한다",
          "reply": "좋아. 친구로 편하게 또 보자.",
          "memory": "가벼운 약속 · 단체 만남을 제안한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 일정에 맞추기로 한다",
          "reply": "그럼 편할 때 연락하자.",
          "memory": "가벼운 약속 · 각자 일정에 맞추기로 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__workplace_03",
      "day": 3,
      "route": "mok__workplace",
      "kind": "route",
      "title": "큐시트 확인",
      "place": "meeting",
      "intro": "새 행사 기획안의 진행 순서를 읽는다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "여기 동선, 조금 복잡하지 않아?",
      "choices": [
        {
          "label": "동선을 간단히 정리한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "큐시트 확인 · 동선을 간단히 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "참여자 의견을 수집한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "큐시트 확인 · 참여자 의견을 수집한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__workplace_08",
      "day": 8,
      "route": "mok__workplace",
      "kind": "route",
      "title": "현장 테스트",
      "place": "hall",
      "intro": "리허설에서 안내 문구가 어색하게 들린다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "실제로 들으면 또 다르네.",
      "choices": [
        {
          "label": "안내 문구를 다듬는다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "현장 테스트 · 안내 문구를 다듬는다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "동선을 직접 확인한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "현장 테스트 · 동선을 직접 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__workplace_15",
      "day": 15,
      "route": "mok__workplace",
      "kind": "route",
      "title": "방향이 다른 아이디어",
      "place": "meeting",
      "intro": "두 가지 콘셉트에 의견이 갈린다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "서로 왜 좋은지부터 말해 보자.",
      "choices": [
        {
          "label": "근거와 장점을 정리한다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "방향이 다른 아이디어 · 근거와 장점을 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "작은 테스트를 제안한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "방향이 다른 아이디어 · 작은 테스트를 제안한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__workplace_22",
      "day": 22,
      "route": "mok__workplace",
      "kind": "route",
      "title": "행사 당일",
      "place": "hall",
      "intro": "진행표의 순서가 한 차례 변경된다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "괜찮아. 먼저 공유하고 대응하자.",
      "choices": [
        {
          "label": "변경 내용을 전달한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "행사 당일 · 변경 내용을 전달한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "대안 동선을 준비한다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "행사 당일 · 대안 동선을 준비한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mok__workplace_29",
      "day": 29,
      "route": "mok__workplace",
      "kind": "route",
      "title": "최종 회고",
      "place": "office",
      "intro": "행사가 끝나고 체크리스트를 정리한다.",
      "speaker": "mok",
      "expression": "smile",
      "line": "오늘 협업 좋았어. 다음엔 더 잘할 수 있겠다.",
      "choices": [
        {
          "label": "기여 내용을 정리한다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "최종 회고 · 기여 내용을 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "다음 프로젝트 개선점을 남긴다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "최종 회고 · 다음 프로젝트 개선점을 남긴다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__friendship_03",
      "day": 3,
      "route": "ramu__friendship",
      "kind": "route",
      "title": "메뉴 지도",
      "place": "pantry",
      "intro": "동료들이 점심 가게를 정한다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "각자 먹고 싶은 거 얘기하자!",
      "choices": [
        {
          "label": "새 식당을 같이 찾아본다",
          "reply": "좋아, 부담 없이 함께 해 보자.",
          "memory": "메뉴 지도 · 새 식당을 같이 찾아본다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "모두의 취향을 확인한다",
          "reply": "그래. 각자 편한 방식으로 즐기자.",
          "memory": "메뉴 지도 · 모두의 취향을 확인한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__friendship_08",
      "day": 8,
      "route": "ramu__friendship",
      "kind": "route",
      "title": "맛집 모임",
      "place": "cafe",
      "intro": "퇴근 후 동료 몇 명이 메뉴를 고른다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "오늘은 각자 먹고 싶은 걸 먹자.",
      "choices": [
        {
          "label": "메뉴 추천을 나눈다",
          "reply": "좋아. 천천히 재미있게 해 보자.",
          "memory": "맛집 모임 · 메뉴 추천을 나눈다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "친구들의 이야기를 듣는다",
          "reply": "응, 참여 방식은 자유니까.",
          "memory": "맛집 모임 · 친구들의 이야기를 듣는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__friendship_15",
      "day": 15,
      "route": "ramu__friendship",
      "kind": "route",
      "title": "취향은 다르니까",
      "place": "pantry",
      "intro": "추천한 메뉴가 주인공 취향과 다르다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "아, 그럴 수도 있지. 다음엔 다른 거 먹자.",
      "choices": [
        {
          "label": "솔직하게 취향을 말한다",
          "reply": "말해 줘서 고마워. 서로 배려하자.",
          "memory": "취향은 다르니까 · 솔직하게 취향을 말한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "다른 메뉴를 함께 고른다",
          "reply": "알겠어. 무리하지 말고 다음에 보자.",
          "memory": "취향은 다르니까 · 다른 메뉴를 함께 고른다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__friendship_22",
      "day": 22,
      "route": "ramu__friendship",
      "kind": "route",
      "title": "간식 교환",
      "place": "office",
      "intro": "사내 간식 모임이 열린다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "이거 맛있던데 하나씩 먹어 봐!",
      "choices": [
        {
          "label": "간식을 나눠 먹는다",
          "reply": "함께해서 좋았어. 다 같이 마무리하자.",
          "memory": "간식 교환 · 간식을 나눠 먹는다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "알레르기나 취향을 확인한다",
          "reply": "고마워. 모두가 편하면 좋지.",
          "memory": "간식 교환 · 알레르기나 취향을 확인한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__friendship_29",
      "day": 29,
      "route": "ramu__friendship",
      "kind": "route",
      "title": "다음 점심시간",
      "place": "cafe",
      "intro": "다음 달 식당 목록을 본다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "편한 날 점심 같이 먹자, 친구야.",
      "choices": [
        {
          "label": "단체 약속을 제안한다",
          "reply": "좋아. 친구로 편하게 또 보자.",
          "memory": "다음 점심시간 · 단체 약속을 제안한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "바쁜 날은 각자 먹기로 한다",
          "reply": "그럼 편할 때 연락하자.",
          "memory": "다음 점심시간 · 바쁜 날은 각자 먹기로 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__workplace_03",
      "day": 3,
      "route": "ramu__workplace",
      "kind": "route",
      "title": "브레인스토밍",
      "place": "meeting",
      "intro": "신규 사내 행사 아이디어를 나눈다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "일단 많이 내고 하나씩 골라 보자.",
      "choices": [
        {
          "label": "아이디어를 정리한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "브레인스토밍 · 아이디어를 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "실행 조건을 확인한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "브레인스토밍 · 실행 조건을 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__workplace_08",
      "day": 8,
      "route": "ramu__workplace",
      "kind": "route",
      "title": "예산 확인",
      "place": "office",
      "intro": "자료를 검토하다 비용 차이를 발견한다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "좋은데 예산도 맞아야겠지?",
      "choices": [
        {
          "label": "필수 비용을 분류한다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "예산 확인 · 필수 비용을 분류한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "대체 방안을 찾는다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "예산 확인 · 대체 방안을 찾는다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__workplace_15",
      "day": 15,
      "route": "ramu__workplace",
      "kind": "route",
      "title": "선택과 집중",
      "place": "meeting",
      "intro": "팀원이 제안한 여러 안이 경쟁한다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "우리가 꼭 하고 싶은 게 뭘까?",
      "choices": [
        {
          "label": "우선순위를 제시한다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "선택과 집중 · 우선순위를 제시한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "팀 의견을 표로 정리한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "선택과 집중 · 팀 의견을 표로 정리한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__workplace_22",
      "day": 22,
      "route": "ramu__workplace",
      "kind": "route",
      "title": "시범 운영",
      "place": "hall",
      "intro": "작은 규모로 행사를 시험한다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "실제로 해 보니까 알겠네!",
      "choices": [
        {
          "label": "참여자 의견을 모은다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "시범 운영 · 참여자 의견을 모은다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "동선과 시간을 기록한다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "시범 운영 · 동선과 시간을 기록한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_ramu__workplace_29",
      "day": 29,
      "route": "ramu__workplace",
      "kind": "route",
      "title": "제안 승인",
      "place": "meeting",
      "intro": "수정한 제안서를 검토한다.",
      "speaker": "ramu",
      "expression": "smile",
      "line": "다음에는 더 빠르게 준비할 수 있겠다.",
      "choices": [
        {
          "label": "최종본을 공유한다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "제안 승인 · 최종본을 공유한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "개선 과정을 문서화한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "제안 승인 · 개선 과정을 문서화한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__friendship_03",
      "day": 3,
      "route": "meru__friendship",
      "kind": "route",
      "title": "오늘의 작은 미션",
      "place": "office",
      "intro": "메루가 동료들과 가벼운 목표를 제안한다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "오늘 커피 한 잔 마시고 기분 전환 미션!",
      "choices": [
        {
          "label": "다 같이 참여한다",
          "reply": "좋아요. 각자 편한 만큼 함께해요.",
          "memory": "오늘의 작은 미션 · 다 같이 참여한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "부담 없이 구경한다",
          "reply": "그렇게 해요. 참여는 부담 없이요.",
          "memory": "오늘의 작은 미션 · 부담 없이 구경한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__friendship_08",
      "day": 8,
      "route": "meru__friendship",
      "kind": "route",
      "title": "취미 스탬프",
      "place": "hall",
      "intro": "동호회 행사에 여러 체험 부스가 있다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "하나씩 찍어 볼까요?",
      "choices": [
        {
          "label": "같이 체험한다",
          "reply": "좋네요. 천천히 재미있게 해요.",
          "memory": "취미 스탬프 · 같이 체험한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 좋아하는 부스를 고른다",
          "reply": "네, 각자 편한 방식으로요.",
          "memory": "취미 스탬프 · 각자 좋아하는 부스를 고른다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__friendship_15",
      "day": 15,
      "route": "meru__friendship",
      "kind": "route",
      "title": "미션 쉬는 날",
      "place": "rooftop",
      "intro": "모두 업무가 많아 취미 약속이 밀렸다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "오늘은 쉬는 게 미션이에요.",
      "choices": [
        {
          "label": "다음 모임을 천천히 정한다",
          "reply": "말해 줘서 고마워요. 서로 시간을 존중해요.",
          "memory": "미션 쉬는 날 · 다음 모임을 천천히 정한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 회복 시간을 갖는다",
          "reply": "그럼 다음에 편할 때 이야기해요.",
          "memory": "미션 쉬는 날 · 서로 회복 시간을 갖는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__friendship_22",
      "day": 22,
      "route": "meru__friendship",
      "kind": "route",
      "title": "친구 스티커",
      "place": "cafe",
      "intro": "한 달간의 즐거운 순간들을 기록한다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "이건 다 같이 웃었던 날 스티커!",
      "choices": [
        {
          "label": "단체 추억을 정리한다",
          "reply": "함께해서 좋았어요. 다 같이 마무리해요.",
          "memory": "친구 스티커 · 단체 추억을 정리한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "친구들 의견을 듣는다",
          "reply": "고마워요. 모두 함께 즐기면 좋겠어요.",
          "memory": "친구 스티커 · 친구들 의견을 듣는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__friendship_29",
      "day": 29,
      "route": "meru__friendship",
      "kind": "route",
      "title": "다음 미션",
      "place": "pantry",
      "intro": "새로운 미션 목록을 비워 둔다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "다음 달에도 편하게 같이 놀아요.",
      "choices": [
        {
          "label": "단체 모임을 계획한다",
          "reply": "좋아요. 친구끼리 편하게 또 봐요.",
          "memory": "다음 미션 · 단체 모임을 계획한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 일정에 맞추기로 한다",
          "reply": "네, 편한 때 안부를 나눠요.",
          "memory": "다음 미션 · 각자 일정에 맞추기로 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__workplace_03",
      "day": 3,
      "route": "meru__workplace",
      "kind": "route",
      "title": "분류표 만들기",
      "place": "office",
      "intro": "새 업무 자료가 정리되지 않았다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "항목부터 나눠 볼까요?",
      "choices": [
        {
          "label": "폴더 분류를 제안한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "분류표 만들기 · 폴더 분류를 제안한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "자료 목록을 만든다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "분류표 만들기 · 자료 목록을 만든다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__workplace_08",
      "day": 8,
      "route": "meru__workplace",
      "kind": "route",
      "title": "검수 미션",
      "place": "copy",
      "intro": "같은 문서가 다른 버전으로 남아 있다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "최종본 표시를 붙이면 좋겠어요.",
      "choices": [
        {
          "label": "버전 규칙을 정리한다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "검수 미션 · 버전 규칙을 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "중복본을 목록화한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "검수 미션 · 중복본을 목록화한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__workplace_15",
      "day": 15,
      "route": "meru__workplace",
      "kind": "route",
      "title": "검토 기준",
      "place": "meeting",
      "intro": "팀의 정리 기준이 다르다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "공통 기준 하나로 맞춰 볼까요?",
      "choices": [
        {
          "label": "규칙 초안을 만든다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "검토 기준 · 규칙 초안을 만든다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "실제 예시를 함께 점검한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "검토 기준 · 실제 예시를 함께 점검한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__workplace_22",
      "day": 22,
      "route": "meru__workplace",
      "kind": "route",
      "title": "자료 전달",
      "place": "office",
      "intro": "정리한 자료를 다른 팀에 공유한다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "찾기 쉽다고 하면 성공이에요.",
      "choices": [
        {
          "label": "파일 구조를 설명한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "자료 전달 · 파일 구조를 설명한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "요청사항을 기록한다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "자료 전달 · 요청사항을 기록한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_meru__workplace_29",
      "day": 29,
      "route": "meru__workplace",
      "kind": "route",
      "title": "미션 클리어",
      "place": "meeting",
      "intro": "최종 승인 자료가 도착한다.",
      "speaker": "meru",
      "expression": "smile",
      "line": "기록 남겨 두면 다음엔 더 쉽겠죠?",
      "choices": [
        {
          "label": "인수인계 문서를 만든다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "미션 클리어 · 인수인계 문서를 만든다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "팀의 개선점을 정리한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "미션 클리어 · 팀의 개선점을 정리한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__friendship_03",
      "day": 3,
      "route": "quokka__friendship",
      "kind": "route",
      "title": "점심의 퀘스트",
      "place": "pantry",
      "intro": "점심을 고르며 게임 이야기가 나온다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "오늘 퀘스트는 맛있는 점심이야!",
      "choices": [
        {
          "label": "같이 메뉴를 고른다",
          "reply": "좋아, 부담 없이 함께 해 보자.",
          "memory": "점심의 퀘스트 · 같이 메뉴를 고른다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "친구들을 초대한다",
          "reply": "그래. 각자 편한 방식으로 즐기자.",
          "memory": "점심의 퀘스트 · 친구들을 초대한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__friendship_08",
      "day": 8,
      "route": "quokka__friendship",
      "kind": "route",
      "title": "협동 플레이",
      "place": "office",
      "intro": "동료들과 퇴근 후 게임을 시작한다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "각자 잘하는 역할 맡으면 되지!",
      "choices": [
        {
          "label": "함께 팀을 맞춘다",
          "reply": "좋아. 천천히 재미있게 해 보자.",
          "memory": "협동 플레이 · 함께 팀을 맞춘다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "구경하고 응원한다",
          "reply": "응, 참여 방식은 자유니까.",
          "memory": "협동 플레이 · 구경하고 응원한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__friendship_15",
      "day": 15,
      "route": "quokka__friendship",
      "kind": "route",
      "title": "컨디션 체크",
      "place": "cafe",
      "intro": "모임에서 한 사람이 지친 기색이다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "오늘은 로그아웃해도 괜찮아.",
      "choices": [
        {
          "label": "짧게 마무리한다",
          "reply": "말해 줘서 고마워. 서로 배려하자.",
          "memory": "컨디션 체크 · 짧게 마무리한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "다음 기회를 정한다",
          "reply": "알겠어. 무리하지 말고 다음에 보자.",
          "memory": "컨디션 체크 · 다음 기회를 정한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__friendship_22",
      "day": 22,
      "route": "quokka__friendship",
      "kind": "route",
      "title": "보드게임 모임",
      "place": "hall",
      "intro": "팀을 나누어 가벼운 게임을 즐긴다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "승리도 좋지만 재미가 먼저야.",
      "choices": [
        {
          "label": "팀원에게 규칙을 설명한다",
          "reply": "함께해서 좋았어. 다 같이 마무리하자.",
          "memory": "보드게임 모임 · 팀원에게 규칙을 설명한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "모두 참여하도록 돕는다",
          "reply": "고마워. 모두가 편하면 좋지.",
          "memory": "보드게임 모임 · 모두 참여하도록 돕는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__friendship_29",
      "day": 29,
      "route": "quokka__friendship",
      "kind": "route",
      "title": "친구 목록",
      "place": "park",
      "intro": "산책하며 한 달의 모임을 떠올린다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "다음 접속은 편한 날에!",
      "choices": [
        {
          "label": "친구들과 일정 공유한다",
          "reply": "좋아. 친구로 편하게 또 보자.",
          "memory": "친구 목록 · 친구들과 일정 공유한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 쉬는 날을 존중한다",
          "reply": "그럼 편할 때 연락하자.",
          "memory": "친구 목록 · 서로 쉬는 날을 존중한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__workplace_03",
      "day": 3,
      "route": "quokka__workplace",
      "kind": "route",
      "title": "업무 역할 분배",
      "place": "meeting",
      "intro": "긴급 요청을 누가 처리할지 정한다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "탱커 따로 딜러 따로, 역할부터 정하자.",
      "choices": [
        {
          "label": "담당을 명확히 정한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "업무 역할 분배 · 담당을 명확히 정한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "전체 요청 목록을 공유한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "업무 역할 분배 · 전체 요청 목록을 공유한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__workplace_08",
      "day": 8,
      "route": "quokka__workplace",
      "kind": "route",
      "title": "공유 폴더 이슈",
      "place": "server",
      "intro": "필요한 파일의 위치를 찾기 어렵다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "미니맵에 표시하듯 정리하면 되겠다.",
      "choices": [
        {
          "label": "경로를 문서화한다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "공유 폴더 이슈 · 경로를 문서화한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "접근 권한을 확인한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "공유 폴더 이슈 · 접근 권한을 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__workplace_15",
      "day": 15,
      "route": "quokka__workplace",
      "kind": "route",
      "title": "실수 복기",
      "place": "office",
      "intro": "빠르게 작업하다 누락이 생겼다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "평가보다 재발 방지가 먼저지.",
      "choices": [
        {
          "label": "원인을 기록한다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "실수 복기 · 원인을 기록한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "검수 절차를 제안한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "실수 복기 · 검수 절차를 제안한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__workplace_22",
      "day": 22,
      "route": "quokka__workplace",
      "kind": "route",
      "title": "긴급 대응",
      "place": "meeting",
      "intro": "갑작스러운 추가 업무가 들어왔다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "우선순위부터 다시 맞추자.",
      "choices": [
        {
          "label": "업무량을 재분배한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "긴급 대응 · 업무량을 재분배한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "완료 상황을 공유한다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "긴급 대응 · 완료 상황을 공유한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_quokka__workplace_29",
      "day": 29,
      "route": "quokka__workplace",
      "kind": "route",
      "title": "팀 클리어",
      "place": "office",
      "intro": "모든 요청 처리 기록이 정리된다.",
      "speaker": "quokka",
      "expression": "smile",
      "line": "개인 MVP보다 팀 클리어가 좋아.",
      "choices": [
        {
          "label": "팀 기여를 정리한다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "팀 클리어 · 팀 기여를 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "다음 대응 매뉴얼을 공유한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "팀 클리어 · 다음 대응 매뉴얼을 공유한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__friendship_03",
      "day": 3,
      "route": "aryeon__friendship",
      "kind": "route",
      "title": "책상 위 스케치",
      "place": "studio",
      "intro": "퇴근 전 짧게 그린 낙서를 본다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "그림은 꼭 잘 그릴 필요 없어요.",
      "choices": [
        {
          "label": "낙서를 함께 그린다",
          "reply": "좋아요. 각자 편한 만큼 함께해요.",
          "memory": "책상 위 스케치 · 낙서를 함께 그린다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "좋아하는 색을 이야기한다",
          "reply": "그렇게 해요. 참여는 부담 없이요.",
          "memory": "책상 위 스케치 · 좋아하는 색을 이야기한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__friendship_08",
      "day": 8,
      "route": "aryeon__friendship",
      "kind": "route",
      "title": "사진 산책",
      "place": "park",
      "intro": "동료들과 산책하며 풍경을 찍는다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "각자 마음에 드는 걸 찍어요.",
      "choices": [
        {
          "label": "풍경 사진을 공유한다",
          "reply": "좋네요. 천천히 재미있게 해요.",
          "memory": "사진 산책 · 풍경 사진을 공유한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "조용히 산책한다",
          "reply": "네, 각자 편한 방식으로요.",
          "memory": "사진 산책 · 조용히 산책한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__friendship_15",
      "day": 15,
      "route": "aryeon__friendship",
      "kind": "route",
      "title": "서로 다른 취향",
      "place": "cafe",
      "intro": "좋아하는 그림 스타일이 서로 다르다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "다른 것도 그 사람답잖아요.",
      "choices": [
        {
          "label": "서로의 설명을 듣는다",
          "reply": "말해 줘서 고마워요. 서로 시간을 존중해요.",
          "memory": "서로 다른 취향 · 서로의 설명을 듣는다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 다른 작품을 소개한다",
          "reply": "그럼 다음에 편할 때 이야기해요.",
          "memory": "서로 다른 취향 · 각자 다른 작품을 소개한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__friendship_22",
      "day": 22,
      "route": "aryeon__friendship",
      "kind": "route",
      "title": "작은 전시 구경",
      "place": "gallery",
      "intro": "단체 취미 모임에서 작품을 본다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "이 그림은 여백이 재밌네요.",
      "choices": [
        {
          "label": "작품에 대한 감상을 나눈다",
          "reply": "함께해서 좋았어요. 다 같이 마무리해요.",
          "memory": "작은 전시 구경 · 작품에 대한 감상을 나눈다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "동료들의 관점을 듣는다",
          "reply": "고마워요. 모두 함께 즐기면 좋겠어요.",
          "memory": "작은 전시 구경 · 동료들의 관점을 듣는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__friendship_29",
      "day": 29,
      "route": "aryeon__friendship",
      "kind": "route",
      "title": "빈 페이지",
      "place": "studio",
      "intro": "각자 다음에 그릴 것을 생각한다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "다음엔 또 편하게 같이 해요.",
      "choices": [
        {
          "label": "친구 모임을 제안한다",
          "reply": "좋아요. 친구끼리 편하게 또 봐요.",
          "memory": "빈 페이지 · 친구 모임을 제안한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로의 개인 시간을 존중한다",
          "reply": "네, 편한 때 안부를 나눠요.",
          "memory": "빈 페이지 · 서로의 개인 시간을 존중한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__workplace_03",
      "day": 3,
      "route": "aryeon__workplace",
      "kind": "route",
      "title": "문서 시안",
      "place": "studio",
      "intro": "보고서 디자인을 처음 확인한다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "이 부분은 조금 더 읽기 쉬우면 좋겠어요.",
      "choices": [
        {
          "label": "핵심 정보 구조를 조정한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "문서 시안 · 핵심 정보 구조를 조정한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "제목과 여백을 점검한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "문서 시안 · 제목과 여백을 점검한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__workplace_08",
      "day": 8,
      "route": "aryeon__workplace",
      "kind": "route",
      "title": "도표 가독성",
      "place": "office",
      "intro": "표가 작아 내용을 읽기 어렵다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "예쁘기보다 읽히는 게 먼저죠.",
      "choices": [
        {
          "label": "표 크기를 조정한다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "도표 가독성 · 표 크기를 조정한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "불필요한 장식을 줄인다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "도표 가독성 · 불필요한 장식을 줄인다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__workplace_15",
      "day": 15,
      "route": "aryeon__workplace",
      "kind": "route",
      "title": "피드백의 방식",
      "place": "meeting",
      "intro": "서로 선호하는 레이아웃이 다르다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "먼저 목적에 맞는지 비교해요.",
      "choices": [
        {
          "label": "사용 상황을 기준으로 설명한다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "피드백의 방식 · 사용 상황을 기준으로 설명한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "두 안을 테스트한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "피드백의 방식 · 두 안을 테스트한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__workplace_22",
      "day": 22,
      "route": "aryeon__workplace",
      "kind": "route",
      "title": "최종 검토",
      "place": "studio",
      "intro": "출력한 보고서를 직접 살핀다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "페이지마다 확인하면 좋겠어요.",
      "choices": [
        {
          "label": "인쇄 가독성을 확인한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "최종 검토 · 인쇄 가독성을 확인한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "오탈자와 수치를 점검한다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "최종 검토 · 오탈자와 수치를 점검한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_aryeon__workplace_29",
      "day": 29,
      "route": "aryeon__workplace",
      "kind": "route",
      "title": "완료본 회고",
      "place": "meeting",
      "intro": "승인된 문서를 공유한다.",
      "speaker": "aryeon",
      "expression": "smile",
      "line": "서로 의견을 잘 받아준 덕분이에요.",
      "choices": [
        {
          "label": "개선 기준을 기록한다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "완료본 회고 · 개선 기준을 기록한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "팀원의 기여를 인정한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "완료본 회고 · 팀원의 기여를 인정한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__friendship_03",
      "day": 3,
      "route": "itwo__friendship",
      "kind": "route",
      "title": "짧은 안부",
      "place": "cafe",
      "intro": "이투와 쉬는 시간에 마주친다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "오늘은 어땠어요? 말하고 싶으면요.",
      "choices": [
        {
          "label": "내 하루를 간단히 나눈다",
          "reply": "좋아요. 각자 편한 만큼 함께해요.",
          "memory": "짧은 안부 · 내 하루를 간단히 나눈다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "이투의 이야기를 먼저 듣는다",
          "reply": "그렇게 해요. 참여는 부담 없이요.",
          "memory": "짧은 안부 · 이투의 이야기를 먼저 듣는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__friendship_08",
      "day": 8,
      "route": "itwo__friendship",
      "kind": "route",
      "title": "전시 관람 모임",
      "place": "gallery",
      "intro": "동료들과 퇴근 후 전시를 본다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "같이 봐도 감상은 다르겠죠.",
      "choices": [
        {
          "label": "느낌을 가볍게 나눈다",
          "reply": "좋네요. 천천히 재미있게 해요.",
          "memory": "전시 관람 모임 · 느낌을 가볍게 나눈다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 관람 속도를 존중한다",
          "reply": "네, 각자 편한 방식으로요.",
          "memory": "전시 관람 모임 · 각자 관람 속도를 존중한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__friendship_15",
      "day": 15,
      "route": "itwo__friendship",
      "kind": "route",
      "title": "혼자 있는 시간",
      "place": "rooftop",
      "intro": "이투가 오늘은 혼자 쉬고 싶다고 한다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "오늘은 조금 조용히 있고 싶어요.",
      "choices": [
        {
          "label": "쉬라고 응원한다",
          "reply": "말해 줘서 고마워요. 서로 시간을 존중해요.",
          "memory": "혼자 있는 시간 · 쉬라고 응원한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "다음에 편한 때 이야기한다",
          "reply": "그럼 다음에 편할 때 이야기해요.",
          "memory": "혼자 있는 시간 · 다음에 편한 때 이야기한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__friendship_22",
      "day": 22,
      "route": "itwo__friendship",
      "kind": "route",
      "title": "친구의 응원",
      "place": "cafe",
      "intro": "주인공이 바쁜 업무를 마쳤다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "고생했어요. 오늘은 잘 쉬어요.",
      "choices": [
        {
          "label": "고맙다고 인사한다",
          "reply": "함께해서 좋았어요. 다 같이 마무리해요.",
          "memory": "친구의 응원 · 고맙다고 인사한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로 쉬는 방법을 이야기한다",
          "reply": "고마워요. 모두 함께 즐기면 좋겠어요.",
          "memory": "친구의 응원 · 서로 쉬는 방법을 이야기한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__friendship_29",
      "day": 29,
      "route": "itwo__friendship",
      "kind": "route",
      "title": "편한 거리",
      "place": "park",
      "intro": "단체 모임이 끝난 뒤 짧게 대화한다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "친구라고 매일 연락할 필요는 없죠.",
      "choices": [
        {
          "label": "편한 때 안부를 나누기로 한다",
          "reply": "좋아요. 친구끼리 편하게 또 봐요.",
          "memory": "편한 거리 · 편한 때 안부를 나누기로 한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 생활을 존중하기로 한다",
          "reply": "네, 편한 때 안부를 나눠요.",
          "memory": "편한 거리 · 각자 생활을 존중하기로 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__workplace_03",
      "day": 3,
      "route": "itwo__workplace",
      "kind": "route",
      "title": "첫 회의 기록",
      "place": "meeting",
      "intro": "새 프로젝트에서 의견을 수집한다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "우선 모두 한 번씩 말해 보면 어떨까요?",
      "choices": [
        {
          "label": "의견을 빠짐없이 기록한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "첫 회의 기록 · 의견을 빠짐없이 기록한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "회의 순서를 정한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "첫 회의 기록 · 회의 순서를 정한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__workplace_08",
      "day": 8,
      "route": "itwo__workplace",
      "kind": "route",
      "title": "모호한 요청",
      "place": "office",
      "intro": "요청 내용이 여러 뜻으로 해석된다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "확인 질문을 하는 게 좋겠어요.",
      "choices": [
        {
          "label": "요구사항을 다시 확인한다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "모호한 요청 · 요구사항을 다시 확인한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "공통 이해를 문서화한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "모호한 요청 · 공통 이해를 문서화한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__workplace_15",
      "day": 15,
      "route": "itwo__workplace",
      "kind": "route",
      "title": "서로 다른 우선순위",
      "place": "meeting",
      "intro": "팀마다 중요하게 보는 기준이 다르다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "누구의 문제인지보다 해결 방법을 보죠.",
      "choices": [
        {
          "label": "우선순위 표를 만든다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "서로 다른 우선순위 · 우선순위 표를 만든다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "공통 목표를 제안한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "서로 다른 우선순위 · 공통 목표를 제안한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__workplace_22",
      "day": 22,
      "route": "itwo__workplace",
      "kind": "route",
      "title": "리허설 피드백",
      "place": "hall",
      "intro": "첫 프로젝트 시범 발표가 끝났다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "좋았던 점과 고칠 점을 따로 말해요.",
      "choices": [
        {
          "label": "구체적 피드백을 정리한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "리허설 피드백 · 구체적 피드백을 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "실행 계획을 세운다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "리허설 피드백 · 실행 계획을 세운다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_itwo__workplace_29",
      "day": 29,
      "route": "itwo__workplace",
      "kind": "route",
      "title": "회고 면담",
      "place": "meeting",
      "intro": "팀이 한 달의 협업을 돌아본다.",
      "speaker": "itwo",
      "expression": "smile",
      "line": "다음에도 의견은 편하게 말해 주세요.",
      "choices": [
        {
          "label": "협업 규칙을 남긴다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "회고 면담 · 협업 규칙을 남긴다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "동료들의 노력을 인정한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "회고 면담 · 동료들의 노력을 인정한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__friendship_03",
      "day": 3,
      "route": "mona__friendship",
      "kind": "route",
      "title": "책상 위 새잎",
      "place": "office",
      "intro": "모나양이 작은 화분을 살핀다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "어제보다 잎이 조금 커졌어요.",
      "choices": [
        {
          "label": "함께 새잎을 본다",
          "reply": "좋아요. 각자 편한 만큼 함께해요.",
          "memory": "책상 위 새잎 · 함께 새잎을 본다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "좋아하는 작은 취미를 나눈다",
          "reply": "그렇게 해요. 참여는 부담 없이요.",
          "memory": "책상 위 새잎 · 좋아하는 작은 취미를 나눈다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__friendship_08",
      "day": 8,
      "route": "mona__friendship",
      "kind": "route",
      "title": "영화 이야기",
      "place": "cafe",
      "intro": "동료들과 영화 추천을 나눈다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "저는 잔잔한 이야기도 좋아해요.",
      "choices": [
        {
          "label": "친구에게 작품을 추천한다",
          "reply": "좋네요. 천천히 재미있게 해요.",
          "memory": "영화 이야기 · 친구에게 작품을 추천한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "서로의 감상을 들어 본다",
          "reply": "네, 각자 편한 방식으로요.",
          "memory": "영화 이야기 · 서로의 감상을 들어 본다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__friendship_15",
      "day": 15,
      "route": "mona__friendship",
      "kind": "route",
      "title": "바쁜 날의 문자",
      "place": "pantry",
      "intro": "모나양이 답장이 늦었다고 말한다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "바쁜데 기다리게 했을까 봐요.",
      "choices": [
        {
          "label": "답장 부담 없다고 말한다",
          "reply": "말해 줘서 고마워요. 서로 시간을 존중해요.",
          "memory": "바쁜 날의 문자 · 답장 부담 없다고 말한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자 일정을 존중한다",
          "reply": "그럼 다음에 편할 때 이야기해요.",
          "memory": "바쁜 날의 문자 · 각자 일정을 존중한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__friendship_22",
      "day": 22,
      "route": "mona__friendship",
      "kind": "route",
      "title": "작은 초록 모임",
      "place": "rooftop",
      "intro": "동료들이 화분을 돌보는 모임을 연다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "잘 못 키워도 배우면 되죠.",
      "choices": [
        {
          "label": "동료들과 물주기를 배운다",
          "reply": "함께해서 좋았어요. 다 같이 마무리해요.",
          "memory": "작은 초록 모임 · 동료들과 물주기를 배운다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "식물 이야기를 나눈다",
          "reply": "고마워요. 모두 함께 즐기면 좋겠어요.",
          "memory": "작은 초록 모임 · 식물 이야기를 나눈다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__friendship_29",
      "day": 29,
      "route": "mona__friendship",
      "kind": "route",
      "title": "다음 달의 새싹",
      "place": "office",
      "intro": "화분 위치를 정리하며 한 달을 마무리한다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "친구 사이도 이렇게 천천히 자라면 좋겠어요.",
      "choices": [
        {
          "label": "단체 취미 모임을 제안한다",
          "reply": "좋아요. 친구끼리 편하게 또 봐요.",
          "memory": "다음 달의 새싹 · 단체 취미 모임을 제안한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "편한 날에 안부를 나누기로 한다",
          "reply": "네, 편한 때 안부를 나눠요.",
          "memory": "다음 달의 새싹 · 편한 날에 안부를 나누기로 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__workplace_03",
      "day": 3,
      "route": "mona__workplace",
      "kind": "route",
      "title": "행사 준비표",
      "place": "meeting",
      "intro": "신규 직원 환영회 준비를 시작한다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "작은 것부터 차근차근 확인할까요?",
      "choices": [
        {
          "label": "업무 목록을 정리한다",
          "reply": "좋습니다. 담당과 기준을 정리해 공유합시다.",
          "memory": "행사 준비표 · 업무 목록을 정리한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "마감 시간을 확인한다",
          "reply": "좋아요. 확인한 내용을 함께 기록해요.",
          "memory": "행사 준비표 · 마감 시간을 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__workplace_08",
      "day": 8,
      "route": "mona__workplace",
      "kind": "route",
      "title": "물품 점검",
      "place": "hall",
      "intro": "행사용 물품 개수가 맞지 않는다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "누락이 있는지 다시 세어 볼게요.",
      "choices": [
        {
          "label": "목록과 실물을 비교한다",
          "reply": "그렇게 진행하면 훨씬 명확하겠네요.",
          "memory": "물품 점검 · 목록과 실물을 비교한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "추가 요청을 정리한다",
          "reply": "필요한 부분은 서로 확인합시다.",
          "memory": "물품 점검 · 추가 요청을 정리한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__workplace_15",
      "day": 15,
      "route": "mona__workplace",
      "kind": "route",
      "title": "부담 나누기",
      "place": "office",
      "intro": "한 담당자에게 일이 몰렸다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "역할을 조금 나누면 좋겠어요.",
      "choices": [
        {
          "label": "업무 재배치를 제안한다",
          "reply": "근거를 함께 살펴보고 결정하죠.",
          "memory": "부담 나누기 · 업무 재배치를 제안한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "팀 전체 상황을 확인한다",
          "reply": "의견을 정리한 뒤 합의하면 좋겠습니다.",
          "memory": "부담 나누기 · 팀 전체 상황을 확인한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__workplace_22",
      "day": 22,
      "route": "mona__workplace",
      "kind": "route",
      "title": "행사 운영",
      "place": "hall",
      "intro": "행사 중 진행 시간이 바뀌었다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "괜찮아요, 변경된 순서를 알려 드려요.",
      "choices": [
        {
          "label": "안내를 담당한다",
          "reply": "수고했어요. 변경 사항을 팀에 공유해요.",
          "memory": "행사 운영 · 안내를 담당한다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "다른 팀과 시간을 맞춘다",
          "reply": "좋습니다. 지원이 필요한 부분을 확인합시다.",
          "memory": "행사 운영 · 다른 팀과 시간을 맞춘다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_mona__workplace_29",
      "day": 29,
      "route": "mona__workplace",
      "kind": "route",
      "title": "성장 기록",
      "place": "meeting",
      "intro": "환영회 결과를 정리한다.",
      "speaker": "mona",
      "expression": "smile",
      "line": "다음엔 이번 기록을 참고하면 되겠죠.",
      "choices": [
        {
          "label": "인수인계 내용을 남긴다",
          "reply": "다음 업무에도 도움이 될 기록이네요.",
          "memory": "성장 기록 · 인수인계 내용을 남긴다",
          "effect": {
            "work": 3,
            "trust": 2,
            "balance": 0
          }
        },
        {
          "label": "팀의 기여를 기록한다",
          "reply": "함께 일한 결과를 잊지 말고 정리해요.",
          "memory": "성장 기록 · 팀의 기여를 기록한다",
          "effect": {
            "work": 1,
            "trust": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt__friendship_03",
      "day": 3,
      "route": "gpt__friendship",
      "kind": "route",
      "title": "첫 동호회 안내",
      "place": "chief",
      "intro": "지부장이 사내 러닝 모임을 알려 준다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "업무와 무관하게 참여하셔도 좋습니다. 물론 선택은 본인 몫이고요.",
      "choices": [
        {
          "label": "모임 일정을 알아본다",
          "reply": "좋습니다. 본인이 편한 만큼 참여하십시오.",
          "memory": "첫 동호회 안내 · 모임 일정을 알아본다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "일단 구경하겠다고 한다",
          "reply": "그렇게 하죠. 각자의 선택을 존중합니다.",
          "memory": "첫 동호회 안내 · 일단 구경하겠다고 한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt__friendship_08",
      "day": 8,
      "route": "gpt__friendship",
      "kind": "route",
      "title": "함께 완주하기",
      "place": "park",
      "intro": "동료들과 부담 없는 달리기를 시작한다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "기록보다 안전하게 완주하는 것이 중요합니다.",
      "choices": [
        {
          "label": "내 페이스로 달린다",
          "reply": "좋습니다. 본인이 편한 만큼 참여하십시오.",
          "memory": "함께 완주하기 · 내 페이스로 달린다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "걷기와 달리기를 조절한다",
          "reply": "그렇게 하죠. 각자의 선택을 존중합니다.",
          "memory": "함께 완주하기 · 걷기와 달리기를 조절한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt__friendship_15",
      "day": 15,
      "route": "gpt__friendship",
      "kind": "route",
      "title": "직장 밖 경계",
      "place": "cafe",
      "intro": "동호회 뒤 회사 이야기가 나온다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "오늘은 업무 평가와 관계없는 자리입니다. 편하게 쉬십시오.",
      "choices": [
        {
          "label": "취미 이야기로 바꾼다",
          "reply": "좋습니다. 본인이 편한 만큼 참여하십시오.",
          "memory": "직장 밖 경계 · 취미 이야기로 바꾼다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "동료들 이야기를 듣는다",
          "reply": "그렇게 하죠. 각자의 선택을 존중합니다.",
          "memory": "직장 밖 경계 · 동료들 이야기를 듣는다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt__friendship_22",
      "day": 22,
      "route": "gpt__friendship",
      "kind": "route",
      "title": "후배의 응원",
      "place": "park",
      "intro": "새로 참가한 동료가 긴장해 있다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "처음엔 누구나 그렇습니다. 각자 속도대로 갑시다.",
      "choices": [
        {
          "label": "새 참가자를 응원한다",
          "reply": "좋습니다. 본인이 편한 만큼 참여하십시오.",
          "memory": "후배의 응원 · 새 참가자를 응원한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "안전하게 동선을 안내한다",
          "reply": "그렇게 하죠. 각자의 선택을 존중합니다.",
          "memory": "후배의 응원 · 안전하게 동선을 안내한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    },
    {
      "id": "s2_gpt__friendship_29",
      "day": 29,
      "route": "gpt__friendship",
      "kind": "route",
      "title": "다음 모임",
      "place": "park",
      "intro": "모임을 마치고 모두 다음 날짜를 확인한다.",
      "speaker": "gpt",
      "expression": "smile",
      "line": "다음에도 여유 있을 때 참여하시죠. 고생하셨습니다.",
      "choices": [
        {
          "label": "단체 일정 공유에 참여한다",
          "reply": "좋습니다. 본인이 편한 만큼 참여하십시오.",
          "memory": "다음 모임 · 단체 일정 공유에 참여한다",
          "effect": {
            "friendship": 3,
            "balance": 1
          }
        },
        {
          "label": "각자의 휴식 시간을 존중한다",
          "reply": "그렇게 하죠. 각자의 선택을 존중합니다.",
          "memory": "다음 모임 · 각자의 휴식 시간을 존중한다",
          "effect": {
            "friendship": 2,
            "balance": 2
          }
        }
      ]
    }
  ],
  "relationLabels": {
    "romance": "연애",
    "friendship": "친구",
    "workplace": "직장관계",
    "team": "자기 성장"
  },
  "femaleIds": [
    "meru",
    "singyu",
    "byeong",
    "itwo",
    "quokka",
    "ramu",
    "mok",
    "aryeon",
    "mona"
  ],
  "names": {
    "gpt": "지피티",
    "meru": "메루",
    "singyu": "싱유",
    "byeong": "김병살",
    "itwo": "이투",
    "quokka": "김쿼카",
    "ramu": "라무",
    "mok": "목츄리",
    "aryeon": "한아련",
    "mona": "모나양",
    "normal": "정규직 성장"
  }
};
if(typeof module==="object"&&module.exports)module.exports=C;else root.LoveSeason2R2Content=C;})(typeof globalThis!=="undefined"?globalThis:this);
