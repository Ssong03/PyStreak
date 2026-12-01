// 자동 생성: /home/claude/db/pystreak_gen — SQL 결과는 sqlite로 실제 실행해 검증함
export default {
  "id": "DB.6",
  "chapterId": "DB",
  "title": "10장 트랜잭션·회복·병행 제어",
  "note": [
    {
      "title": "트랜잭션 · ACID",
      "blocks": [
        {
          "type": "p",
          "text": "트랜잭션 = 하나의 작업을 수행하는 데 필요한 데이터베이스 연산(SQL 문)들의 모임. 특히 DB를 변경하는 INSERT·DELETE·UPDATE의 실행을 관리하는 논리적인 작업 단위이며, 장애 복구와 병행 제어의 단위입니다 (p.3)."
        },
        {
          "type": "code",
          "code": "-- 계좌이체 트랜잭션 (그림 10-1): 두 UPDATE가 모두 실행되어야 함\nUPDATE 계좌 SET 잔액 = 잔액 - 5000 WHERE 계좌번호 = 100;\nUPDATE 계좌 SET 잔액 = 잔액 + 5000 WHERE 계좌번호 = 200;",
          "lang": "sql"
        },
        {
          "type": "table",
          "caption": "ACID (p.6~16)",
          "headers": [
            "특성",
            "의미",
            "보장하는 기능"
          ],
          "rows": [
            [
              "원자성 Atomicity",
              "all-or-nothing: 연산이 모두 실행되거나 하나도 실행되지 않아야 함",
              "회복"
            ],
            [
              "일관성 Consistency",
              "트랜잭션 수행 후에도 DB가 일관된 상태 유지",
              "병행 제어"
            ],
            [
              "격리성 Isolation",
              "수행 중인 트랜잭션의 중간 결과에 다른 트랜잭션이 접근 불가",
              "병행 제어"
            ],
            [
              "지속성 Durability",
              "성공적으로 완료(commit)된 결과는 영구적",
              "회복"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "★ 원자성·지속성 → 회복 기능 / 일관성·격리성 → 병행 제어 기능"
        },
        {
          "type": "h",
          "text": "commit · rollback (p.17~19)"
        },
        {
          "type": "list",
          "items": [
            "commit: 트랜잭션이 성공적으로 완료되었음을 선언 → 결과가 DB에 반영",
            "rollback: 수행이 실패했음을 선언 → 실행한 연산을 모두 취소하고 수행 전 상태로",
            "기출: commit과 rollback으로 보장받는 특성 = 원자성"
          ]
        }
      ]
    },
    {
      "title": "트랜잭션 상태 · 장애",
      "blocks": [
        {
          "type": "table",
          "caption": "트랜잭션의 다섯 가지 상태 (그림 10-14)",
          "headers": [
            "상태",
            "의미"
          ],
          "rows": [
            [
              "활동(active)",
              "트랜잭션이 수행 중"
            ],
            [
              "부분 완료(partially committed)",
              "마지막 연산까지 실행했지만 commit 전"
            ],
            [
              "완료(committed)",
              "commit 완료 → 결과가 DB에 반영된 상태"
            ],
            [
              "실패(failed)",
              "장애로 수행이 중단 → DBMS가 롤백 시작"
            ],
            [
              "철회(aborted)",
              "rollback을 완료 → 수행 전 상태로 되돌리고 종료"
            ]
          ]
        },
        {
          "type": "p",
          "text": "흐름: 활동 → 부분 완료 → (commit) → 완료 / 활동·부분 완료 → 실패 → (rollback) → 철회"
        },
        {
          "type": "table",
          "caption": "장애 (p.23)",
          "headers": [
            "장애 유형",
            "의미"
          ],
          "rows": [
            [
              "트랜잭션 장애",
              "논리적 오류, 잘못된 입력, 자원 과다 사용 등으로 트랜잭션 수행 중 문제"
            ],
            [
              "시스템 장애",
              "하드웨어·운영체제 결함 등 컴퓨터 시스템의 문제"
            ],
            [
              "미디어 장애",
              "디스크 헤드 손상 등 저장 장치 결함으로 DB 일부·전체 손상"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "저장 장치 (p.24)",
          "headers": [
            "저장 장치",
            "의미"
          ],
          "rows": [
            [
              "휘발성",
              "장애 시 데이터 손실 (메인 메모리)"
            ],
            [
              "비휘발성",
              "장애에도 남음, 단 장치 자체 손상 시 손실 (디스크, 자기테이프)"
            ],
            [
              "안정 저장 장치",
              "비휘발성 장치에 복사본 여러 개 → 어떤 장애에도 손실 없음"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "데이터 이동 연산 (p.25~28)",
          "headers": [
            "연산",
            "방향"
          ],
          "rows": [
            [
              "input(X)",
              "디스크 → 메인 메모리"
            ],
            [
              "output(X)",
              "메인 메모리 → 디스크"
            ],
            [
              "read(X)",
              "메인 메모리 → 프로그램 변수"
            ],
            [
              "write(X)",
              "프로그램 변수 → 메인 메모리"
            ]
          ]
        }
      ]
    },
    {
      "title": "회복",
      "blocks": [
        {
          "type": "p",
          "text": "회복 = 장애가 발생했을 때 DB를 장애 발생 전의 일관된 상태로 복구 (DBMS의 회복 관리자가 담당). 원자성·지속성을 보장합니다 (p.30)."
        },
        {
          "type": "list",
          "items": [
            "덤프: DB 전체를 다른 저장 장치에 주기적으로 복사",
            "로그: 데이터 변경 이전 값과 이후 값을 별도 파일에 기록",
            "redo(재실행): 로그로 변경 연산을 다시 실행 → 장애 직전 상태로",
            "undo(취소): 로그로 변경 연산을 취소 → 원래 상태로"
          ]
        },
        {
          "type": "code",
          "code": "<T1, start>               -- 트랜잭션 시작\n<T1, X, 10000, 5000>      -- 변경: <T, 데이터, 이전 값, 이후 값>\n<T1, Y, 0, 5000>\n<T1, commit>              -- 정상 완료   (철회는 <T1, abort>)",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "로그 회복 기법 (p.36~43)",
          "headers": [
            "기법",
            "방식",
            "commit 전 장애",
            "commit 후 장애"
          ],
          "rows": [
            [
              "즉시 갱신",
              "변경할 때마다 로그를 먼저 기록하고 DB에 즉시 반영",
              "undo",
              "redo"
            ],
            [
              "지연 갱신",
              "변경 결과를 로그에만 기록, 부분 완료 후 DB에 한 번에 반영 (로그: <T, X, new>)",
              "로그 무시(버림)",
              "redo"
            ]
          ]
        },
        {
          "type": "p",
          "text": "즉시 갱신 예(그림 10-27): ① T1 commit 전 장애 → undo(T1) ② T1 완료 후 T2 수행 중 장애 → undo(T2), redo(T1)"
        },
        {
          "type": "p",
          "text": "지연 갱신 예(그림 10-29): ① T1 commit 전 장애 → 로그 무시 ② T1 완료 후 T2 수행 중 장애 → T2 로그 무시, redo(T1)"
        },
        {
          "type": "list",
          "items": [
            "검사 시점 회복: 일정 간격으로 <checkpoint L> 기록 → 장애 시 가장 최근 검사 시점 이후만 회복 (로그 전체를 보는 비효율 해결)",
            "미디어 회복: 디스크 장애 대비. 가장 최근 덤프로 복구 + 필요하면 redo"
          ]
        },
        {
          "type": "tip",
          "text": "교수님: 회복 기법은 골라 쓰는 게 아니라 모두 DBMS에 들어 있고 각자 역할이 다름"
        }
      ]
    },
    {
      "title": "병행 제어 문제",
      "blocks": [
        {
          "type": "p",
          "text": "병행 수행 = 여러 트랜잭션을 동시에 수행 (실제로는 번갈아 수행하는 인터리빙). 병행 제어 = 같은 데이터에 접근해도 정확한 결과가 나오도록 수행을 제어 (p.46)."
        },
        {
          "type": "table",
          "caption": "병행 수행 시 문제점 (p.47~55)",
          "headers": [
            "문제",
            "의미",
            "슬라이드 예 (X = 3000)"
          ],
          "rows": [
            [
              "갱신 분실",
              "한 트랜잭션의 변경을 다른 트랜잭션이 덮어써 무효화",
              "T1(+1000)의 결과를 T2(×0.5)가 덮어씀 → 1500 (순차면 2000)"
            ],
            [
              "모순성",
              "일관성 없는 상태의 데이터를 가져와 연산 → 모순된 결과",
              "T1이 X는 T2 전, Y는 T2 후 값 사용 → X=2000, Y=2500"
            ],
            [
              "연쇄 복귀",
              "rollback할 때, 그 데이터를 가져다 쓴 트랜잭션도 연쇄 rollback해야 하는데 이미 완료돼 불가",
              "T2가 T1이 바꾼 X를 쓰고 완료 후 T1 장애"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "★ 판단 기준: 순차(직렬) 실행 결과와 같으면 잘 제어된 것, 다르면 문제"
        },
        {
          "type": "table",
          "caption": "표 10-4 스케줄 유형 (p.56)",
          "headers": [
            "스케줄",
            "의미"
          ],
          "rows": [
            [
              "직렬 스케줄",
              "인터리빙 없이 트랜잭션별로 순차 실행 — 항상 정확, 병행 X"
            ],
            [
              "비직렬 스케줄",
              "인터리빙으로 병행 수행 — 문제 발생 여지"
            ],
            [
              "직렬 가능 스케줄",
              "직렬 스케줄과 같은 정확한 결과를 내는 비직렬 스케줄"
            ]
          ]
        }
      ]
    },
    {
      "title": "로킹 · 2PL · 교착",
      "blocks": [
        {
          "type": "list",
          "items": [
            "로킹: 먼저 접근한 트랜잭션이 끝낼 때까지 다른 트랜잭션이 그 데이터에 접근 못 하게 상호 배제",
            "lock = 독점권 요청 / unlock = 독점권 반환. 데이터를 쓰기 전 lock, 다 쓰면 unlock (의무)",
            "이미 lock된 데이터는 unlock될 때까지 기다림"
          ]
        },
        {
          "type": "table",
          "caption": "로킹 단위 (p.68)",
          "headers": [
            "로킹 단위",
            "병행성",
            "제어",
            "오버헤드"
          ],
          "rows": [
            [
              "커질수록 (DB 전체, 릴레이션)",
              "낮아짐",
              "쉬움",
              "적음"
            ],
            [
              "작아질수록 (투플, 속성)",
              "높아짐",
              "어려움",
              "많음"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "기출(2회 반복): '로킹 단위가 작아지면 오버헤드가 감소한다' → 틀림"
        },
        {
          "type": "h",
          "text": "2단계 로킹 규약 (2PLP, p.70)"
        },
        {
          "type": "table",
          "caption": "",
          "headers": [
            "단계",
            "할 수 있는 것"
          ],
          "rows": [
            [
              "확장 단계",
              "lock만 (unlock 불가)"
            ],
            [
              "축소 단계",
              "unlock만 (lock 불가)"
            ]
          ]
        },
        {
          "type": "p",
          "text": "첫 번째 unlock 전에 필요한 모든 lock을 실행해야 함 → 직렬 가능성 보장. 기본 로킹 규약만으로는 unlock 시점 때문에 직렬 가능성이 보장되지 않음 (p.69)."
        },
        {
          "type": "code",
          "code": "T1: lock(X) → read(X) → X=X+1000 → write(X) → lock(Y) → unlock(X)\n    → read(Y) → Y=Y+1000 → write(Y) → unlock(Y)       -- 2PL 준수 (그림 10-42)",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "교착 상태: 두 트랜잭션이 서로 상대가 독점(lock)한 데이터의 unlock을 기다리며 수행을 중단한 상태 → 예방하거나 빨리 탐지해 조치 (p.72)."
        },
        {
          "type": "tip",
          "text": "기출: 타임스탬프·다중 버전 기법은 수업에서 안 배움 — '이런 병행 제어 기법도 있다' 정도"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "트랜잭션에 대한 설명으로 옳지 않은 것은?",
      "choices": [
        "하나의 작업을 수행하는 데 필요한 SQL 문들의 모임이다",
        "논리적인 작업의 단위이다",
        "장애 복구와 병행 제어 작업의 단위로 사용된다",
        "SQL 문 하나는 반드시 트랜잭션 하나가 된다"
      ],
      "answer": "SQL 문 하나는 반드시 트랜잭션 하나가 된다",
      "explanation": "트랜잭션은 '하나의 작업(기능)'에 필요한 SQL들의 모임이라 여러 SQL로 구성될 수 있습니다. 계좌이체는 UPDATE 2개, 상품주문은 INSERT + UPDATE가 한 트랜잭션입니다(p.4~5).\n교수님: DBMS는 기능의 범위를 스스로 모르므로 클라이언트가 commit 등으로 범위를 알려 줍니다.",
      "concept": "트랜잭션 = 작업 수행에 필요한 SQL 문들의 모임, 논리적 작업 단위, 회복·병행 제어의 단위 (p.3)",
      "lang": "text",
      "id": "DB.6-7fc73c"
    },
    {
      "type": "mcq",
      "prompt": "[그림 10-1 재구성] 계좌이체 트랜잭션에서 성호 계좌의 UPDATE(−5000)만 실행되고 은경 계좌의 UPDATE(+5000) 직전에 시스템이 멈췄다. DBMS가 해야 할 일과 관련 특성은?",
      "code": "① UPDATE 계좌 SET 잔액 = 잔액 - 5000 WHERE 계좌번호 = 100;\n② UPDATE 계좌 SET 잔액 = 잔액 + 5000 WHERE 계좌번호 = 200;",
      "choices": [
        "②만 이어서 실행 — 지속성",
        "①을 취소해 이체 전 상태로 — 원자성",
        "그대로 둔다 — 격리성",
        "①을 한 번 더 실행 — 일관성"
      ],
      "answer": "①을 취소해 이체 전 상태로 — 원자성",
      "explanation": "트랜잭션은 all-or-nothing이어야 합니다. 일부만 실행된 상태로 두면 5,000원이 사라지므로, 시작부터 장애 전까지 실행한 연산(①)을 모두 취소해 이체 전의 깨끗한 상태로 되돌립니다. 이것이 원자성이고, 회복 기능이 보장합니다(p.7~9).",
      "concept": "원자성 = 모두 실행되거나 하나도 실행되지 않음 (all-or-nothing)\n장애 시 실행한 연산을 모두 취소 → 이를 위해 회복 기능 필요\n기출: '모두 반영되거나 전혀 반영되지 않아야 한다' = Atomicity",
      "lang": "text",
      "id": "DB.6-badac8"
    },
    {
      "type": "mcq",
      "prompt": "(기출) 트랜잭션들을 동시에 실행할 때, 한 트랜잭션이 실행 중이면 다른 트랜잭션의 연산이 끼어들 수 없음을 의미하는 특성은?",
      "choices": [
        "Atomicity",
        "Consistency",
        "Isolation",
        "Durability"
      ],
      "answer": "Isolation",
      "explanation": "격리성 = 수행 중인 트랜잭션이 완료될 때까지 그 중간 연산 결과에 다른 트랜잭션이 접근할 수 없음. 슬라이드 p.13 예처럼 이체 도중에 입금 트랜잭션이 끼어들어 중간 값(은경 0원)을 읽으면 결과가 틀어집니다.",
      "concept": "Isolation(격리성): 중간 결과에 다른 트랜잭션 접근 불가 → 병행 제어 기능이 보장 (p.12~14)",
      "lang": "text",
      "id": "DB.6-878b34"
    },
    {
      "type": "mcq",
      "prompt": "ACID 특성과 그것을 보장하는 DBMS 기능의 짝으로 옳은 것은?",
      "choices": [
        "원자성 — 병행 제어",
        "일관성 — 회복",
        "격리성 — 병행 제어",
        "지속성 — 병행 제어"
      ],
      "answer": "격리성 — 병행 제어",
      "explanation": "슬라이드 p.16 그림: 원자성·지속성은 회복 기능, 일관성·격리성은 병행 제어 기능이 보장합니다. 장애가 나도 all-or-nothing과 영구 저장을 지키는 것은 '되돌리고 다시 하는' 회복의 일이고, 여러 트랜잭션이 섞여도 일관되고 서로 끼어들지 않게 하는 것은 병행 제어의 일입니다.",
      "concept": "★ 원자성 → 회복 / 일관성 → 병행 제어 / 격리성 → 병행 제어 / 지속성 → 회복",
      "lang": "text",
      "id": "DB.6-37f47b"
    },
    {
      "type": "mcq",
      "prompt": "(기출) commit과 rollback 연산으로 보장받는 트랜잭션의 특성은?",
      "choices": [
        "원자성",
        "일관성",
        "격리성",
        "지속성"
      ],
      "answer": "원자성",
      "explanation": "commit(전부 반영)과 rollback(전부 취소)은 트랜잭션의 범위를 정해 '모두 반영 아니면 전부 취소'를 만드는 연산입니다 → 원자성. Python–MySQL 실습 코드에서 마지막에 commit, 예외 처리에서 rollback을 보냈던 것과 같습니다.",
      "concept": "commit: 성공 선언 → 결과 DB 반영 / rollback: 실패 선언 → 수행 전 상태로 (p.17~19)",
      "lang": "text",
      "id": "DB.6-9bfe28"
    },
    {
      "type": "tf",
      "prompt": "트랜잭션의 모든 연산을 실행했다면 commit을 하지 않아도 '완료(committed)' 상태이다.",
      "answer": false,
      "explanation": "마지막 연산까지 실행해도 commit 전에는 '부분 완료' 상태일 뿐입니다. commit 연산이 실행되어야 결과가 DB에 반영되고 '완료' 상태가 됩니다(교수님: 부분 완료는 아직 메모리에 로그 형태로만 있음).",
      "concept": "활동 → 부분 완료 →(commit)→ 완료 / → 실패 →(rollback)→ 철회 (다섯 가지 상태, p.20~22)",
      "lang": "text",
      "id": "DB.6-c5b803"
    },
    {
      "type": "order",
      "prompt": "[그림 10-14 재구성] 트랜잭션이 정상적으로 끝나는 경우의 상태 변화를 순서대로 놓으세요.",
      "lines": [
        "활동",
        "부분 완료",
        "commit",
        "완료"
      ],
      "explanation": "수행 중(활동) → 마지막 연산 실행(부분 완료) → commit 연산 → 완료. 실패하면 '실패 → rollback → 철회'로 갑니다.",
      "concept": "정상: 활동 → 부분 완료 → 완료 / 비정상: 활동(또는 부분 완료) → 실패 → 철회",
      "lang": "text",
      "id": "DB.6-f0d0bd"
    },
    {
      "type": "mcq",
      "prompt": "장애로 트랜잭션 수행이 중단된 뒤 rollback 연산을 완료하여, 트랜잭션 수행 전 상태로 되돌리고 종료된 상태는?",
      "choices": [
        "부분 완료",
        "완료",
        "실패",
        "철회"
      ],
      "answer": "철회",
      "explanation": "실패 상태에서 DBMS가 롤백을 시작하고, rollback을 마쳐 수행 전 상태로 되돌린 상태가 철회(aborted)입니다. 철회된 트랜잭션은 상황에 따라 다시 수행되거나 폐기됩니다(p.22).",
      "concept": "실패(failed): 장애로 중단, 롤백 시작 / 철회(aborted): rollback 완료",
      "lang": "text",
      "id": "DB.6-76d707"
    },
    {
      "type": "mcq",
      "prompt": "디스크 헤드 손상으로 데이터베이스 일부가 손상되었다. 어떤 장애이고, 주로 어떤 회복 기법으로 대비할까?",
      "choices": [
        "트랜잭션 장애 — 지연 갱신",
        "시스템 장애 — 검사 시점 회복",
        "미디어 장애 — 미디어 회복(덤프 + redo)",
        "미디어 장애 — undo만 수행"
      ],
      "answer": "미디어 장애 — 미디어 회복(덤프 + redo)",
      "explanation": "저장 장치(디스크) 결함으로 DB가 손상되는 것은 미디어 장애입니다. 로그·검사 시점 회복으로는 디스크 자체가 손상된 경우를 해결할 수 없으므로, 주기적으로 복사해 둔 덤프로 복구하고 필요하면 redo를 수행합니다(p.45).\n교수님: 복사본은 물리적으로 떨어진 곳에 둬야 함(데이터센터 화재 사례).",
      "concept": "장애 3종: 트랜잭션 장애 / 시스템 장애 / 미디어 장애 (p.23)\n미디어 회복 = 덤프 + 필요 시 redo",
      "lang": "text",
      "id": "DB.6-80daa7"
    },
    {
      "type": "mcq",
      "prompt": "메인 메모리에 있는 데이터를 디스크로 옮기는 연산은?",
      "choices": [
        "input(X)",
        "output(X)",
        "read(X)",
        "write(X)"
      ],
      "answer": "output(X)",
      "explanation": "디스크와 메모리 사이는 input(디스크 → 메모리)·output(메모리 → 디스크), 메모리와 프로그램 변수 사이는 read(메모리 → 변수)·write(변수 → 메모리)입니다. 디스크 I/O라는 말도 여기서 나옵니다.",
      "concept": "디스크 ⇄ 메모리: input / output\n메모리 ⇄ 변수: read / write (p.25)",
      "lang": "text",
      "id": "DB.6-82388f"
    },
    {
      "type": "mcq",
      "prompt": "비휘발성 저장 장치를 이용해 데이터 복사본을 여러 개 만들어, 어떤 장애가 발생해도 데이터가 손실되지 않게 하는 저장 장치는?",
      "choices": [
        "휘발성 저장 장치",
        "비휘발성 저장 장치",
        "안정 저장 장치",
        "캐시 메모리"
      ],
      "answer": "안정 저장 장치",
      "explanation": "디스크 한 대도 고장 나면 데이터가 날아갑니다. 비휘발성 장치에 복사본을 여러 개 두는 방식(RAID 등)이 안정 저장 장치입니다(p.24).",
      "concept": "휘발성(메인 메모리) / 비휘발성(디스크·테이프) / 안정 저장 장치(복사본 여러 개)",
      "lang": "text",
      "id": "DB.6-6d3137"
    },
    {
      "type": "mcq",
      "prompt": "(기출) 장애로 손상된 데이터베이스를 손상되기 이전의 정상적인 상태로 복구하는 작업은?",
      "choices": [
        "Recovery",
        "Commit",
        "Restart",
        "Locking"
      ],
      "answer": "Recovery",
      "explanation": "회복(Recovery) = 장애가 발생했을 때 DB를 장애 발생 전의 일관된 상태로 복구하는 것. DBMS의 회복 관리자가 장애를 탐지하고 회복을 수행합니다.",
      "concept": "회복 = 장애 발생 전의 일관된 상태로 복구, 회복 관리자 담당 (p.30)\n준비: 덤프(전체 복사) + 로그(변경 전후 값)",
      "lang": "text",
      "id": "DB.6-7760c4"
    },
    {
      "type": "mcq",
      "prompt": "로그를 이용해 지금까지 실행된 변경 연산을 취소하여 데이터베이스를 원래 상태로 복구하는 회복 연산은?",
      "choices": [
        "redo",
        "undo",
        "dump",
        "checkpoint"
      ],
      "answer": "undo",
      "explanation": "undo(취소) = 실행된 변경 연산을 거꾸로 되돌림. redo(재실행) = 변경 연산을 다시 실행해 장애 직전 상태로 만듦. 덤프는 복사본, checkpoint는 검사 시점입니다.",
      "concept": "redo(재실행): 로그로 변경을 다시 실행 → 장애 직전 상태\nundo(취소): 로그로 변경을 취소 → 원래 상태 (그림 10-21)",
      "lang": "text",
      "id": "DB.6-56be65"
    },
    {
      "type": "predict",
      "code": "1: <T1, start>\n2: <T1, A, 5000, 4000>\n3: <T1, B, 0, 1000>\n4: <T1, commit>\n5: <T2, start>\n6: <T2, C, 3000, 1000>\n   ← 여기서 장애 발생",
      "prompt": "[그림 10-27 재구성] 즉시 갱신 회복 기법을 쓸 때, 장애 후 수행할 회복 연산은?",
      "choices": [
        "undo(T1)",
        "redo(T1)",
        "undo(T2), redo(T1)",
        "redo(T2)"
      ],
      "answer": "undo(T2), redo(T1)",
      "explanation": "로그를 트랜잭션별로 봅니다.\n• T1: <T1, start>와 <T1, commit>이 모두 있음 → commit 후 장애 → redo(T1)\n• T2: <T2, start>만 있고 commit이 없음 → commit 전 장애 → 즉시 갱신은 이미 DB에 C를 반영했으므로 undo(T2)\n그래서 undo(T2), redo(T1).",
      "concept": "즉시 갱신: 변경 즉시 DB 반영(로그 먼저 기록)\n• start O, commit X → undo\n• start O, commit O → redo (p.38)",
      "lang": "text",
      "id": "DB.6-e91939"
    },
    {
      "type": "predict",
      "code": "1: <T1, start>\n2: <T1, A, 4000>\n3: <T1, B, 1000>\n4: <T1, commit>\n5: <T2, start>\n6: <T2, C, 1000>\n   ← 여기서 장애 발생",
      "prompt": "[그림 10-29 재구성] 지연 갱신 회복 기법을 쓸 때, 장애 후 할 일은?",
      "choices": [
        "undo(T2), redo(T1)",
        "T2의 로그는 무시하고 redo(T1)",
        "undo(T1), undo(T2)",
        "아무것도 안 함"
      ],
      "answer": "T2의 로그는 무시하고 redo(T1)",
      "explanation": "지연 갱신은 commit 전에는 변경 결과를 로그에만 적고 DB에는 반영하지 않습니다. 그래서 commit 못 한 T2는 DB에 흔적이 없으니 로그만 버리면 되고(undo 불필요), commit한 T1은 redo합니다.\n로그 레코드 형식도 <T, X, 이후 값>만 기록합니다(이전 값이 필요 없음).",
      "concept": "지연 갱신: 로그에만 기록 → 부분 완료 후 DB에 한 번에 반영\n• commit 전 장애 → 로그 무시 / commit 후 장애 → redo\n• undo 필요 없음, redo만 사용 (p.41~43)",
      "lang": "text",
      "id": "DB.6-83d6a1"
    },
    {
      "type": "mcq",
      "prompt": "(기출) 데이터베이스 로그(log)를 필요로 하는 회복 기법은?",
      "choices": [
        "즉시 갱신 기법",
        "그림자 페이징 기법",
        "체크포인트만 쓰는 기법",
        "덤프만 쓰는 기법"
      ],
      "answer": "즉시 갱신 기법",
      "explanation": "즉시 갱신은 변경할 때마다 DB에 바로 반영하므로, 장애 시 되돌리려면(undo) 변경 이전 값이 적힌 로그가 꼭 필요합니다. 교수님이 기출 풀이에서 정답으로 짚은 내용입니다. (그림자 페이징은 수업에서 다루지 않은 기법으로, 로그 없이 복사본 페이지로 회복하는 방식)",
      "concept": "즉시 갱신: 로그 레코드를 먼저 기록한 다음 DB에 반영 → 로그로 undo/redo (p.36)",
      "lang": "text",
      "id": "DB.6-3581e5"
    },
    {
      "type": "mcq",
      "prompt": "검사 시점(checkpoint) 회복 기법에 대한 설명으로 옳은 것은?",
      "choices": [
        "장애 시 로그 전체를 처음부터 모두 회복한다",
        "가장 최근 검사 시점 이후의 트랜잭션만 대상으로 회복한다",
        "로그를 전혀 사용하지 않는다",
        "디스크 장애 대비가 주목적이다"
      ],
      "answer": "가장 최근 검사 시점 이후의 트랜잭션만 대상으로 회복한다",
      "explanation": "로그 회복은 로그 전체를 봐야 해서 오래 운영할수록 비효율적입니다. 일정 간격으로 <checkpoint L>을 기록해 두면, 장애 시 가장 최근 검사 시점 이후만 회복하면 되므로 불필요한 회복 작업이 줄어듭니다. 디스크 장애 대비는 미디어 회복입니다.",
      "concept": "<checkpoint L>: L = 현재 실행 중인 트랜잭션 리스트\n회복 작업 자체는 즉시/지연 갱신 기법으로 수행 (p.44)",
      "lang": "text",
      "id": "DB.6-9dd08e"
    },
    {
      "type": "predict",
      "code": "X = 3000\nT1: read(X);  X = X + 1000;\n        T2: read(X);  X = X * 0.5;\nT1: write(X);\n        T2: write(X);",
      "prompt": "[그림 10-30 재구성] 위 순서(인터리빙)로 실행했을 때 최종 X 값과 발생한 문제는?",
      "choices": [
        "2000 — 문제 없음",
        "4000 — 갱신 분실",
        "1500 — 갱신 분실",
        "1500 — 연쇄 복귀"
      ],
      "answer": "1500 — 갱신 분실",
      "explanation": "T1과 T2가 모두 X = 3000을 읽었습니다. T1이 4000을 쓴 뒤 T2가 자기가 계산한 1500(3000 × 0.5)을 덮어써서 최종 1500. T1의 변경이 무효화되었으므로 갱신 분실입니다.\n순차 실행(T1 → T2)이면 (3000 + 1000) × 0.5 = 2000이어야 합니다(그림 10-31).",
      "concept": "갱신 분실: 한 트랜잭션의 변경을 다른 트랜잭션이 덮어써 무효화 (p.47~49)\n판단: 순차 실행 결과와 다르면 병행 제어 실패",
      "lang": "text",
      "id": "DB.6-09a89b"
    },
    {
      "type": "mcq",
      "prompt": "[그림 10-32 재구성] T1이 X는 T2 실행 전 값으로, Y는 T2 실행 후 값으로 가져와 연산해서 X = 2000, Y = 2500이라는 모순된 결과가 나왔다(순차 실행이면 2000, 2000). 이 문제와 원인은?",
      "choices": [
        "갱신 분실 — 원자성 미보장",
        "모순성 — 격리성 미보장",
        "연쇄 복귀 — 지속성 미보장",
        "교착 상태 — 로킹 미사용"
      ],
      "answer": "모순성 — 격리성 미보장",
      "explanation": "일관성 없는(한 트랜잭션이 아직 진행 중인) 상태의 데이터를 가져와 연산해서 모순된 결과가 나온 것이 모순성입니다. 교수님 설명: 중간에 끼어들어 잘못된 시점의 데이터를 가져간 것이라, 원인은 격리성(Isolation)이 보장되지 않은 것입니다.",
      "concept": "모순성(Inconsistency): 일관성 없는 상태의 DB에서 데이터를 가져와 연산 → 모순된 결과 (p.50~52)",
      "lang": "text",
      "id": "DB.6-4c3b2c"
    },
    {
      "type": "mcq",
      "prompt": "[그림 10-34 재구성] T2가 T1이 변경한 X를 가져가 연산하고 이미 완료했는데, 그 뒤 T1에 장애가 나서 rollback해야 한다. 이때의 문제는?",
      "choices": [
        "갱신 분실",
        "모순성",
        "연쇄 복귀",
        "교착 상태"
      ],
      "answer": "연쇄 복귀",
      "explanation": "T1이 rollback되면 T1이 바꾼 X를 사용한 T2도 연쇄적으로 rollback되어야 하는데, T2는 이미 완료(commit)되어 rollback할 수 없습니다. 이것이 연쇄 복귀 문제입니다. 순차 실행(그림 10-35)이었다면 T1만 rollback하면 끝납니다.",
      "concept": "연쇄 복귀(Cascading Rollback): rollback 시 그 데이터를 쓴 다른 트랜잭션도 연쇄 rollback해야 하는 문제 (p.53~55)",
      "lang": "text",
      "id": "DB.6-15878d"
    },
    {
      "type": "mcq",
      "prompt": "인터리빙 방식으로 병행 수행하면서도 직렬 스케줄과 같은 정확한 결과를 내는 스케줄은?",
      "choices": [
        "직렬 스케줄",
        "비직렬 스케줄",
        "직렬 가능 스케줄",
        "순차 스케줄"
      ],
      "answer": "직렬 가능 스케줄",
      "explanation": "직렬 스케줄은 정확하지만 병행 수행이 아니고, 비직렬 스케줄은 병행 수행이지만 문제가 생길 수 있습니다. 둘의 장점을 합친 '정확한 결과를 내는 비직렬 스케줄'이 직렬 가능 스케줄이며, 병행 제어의 목표입니다(표 10-4).",
      "concept": "직렬 / 비직렬 / 직렬 가능(= 비직렬 + 직렬과 같은 결과)\n직렬 가능성을 보장하는 대표 병행 제어 기법 = 로킹 (p.56~65)",
      "lang": "text",
      "id": "DB.6-b2c321"
    },
    {
      "type": "mcq",
      "prompt": "(기출) 로킹 기법에 대한 설명으로 옳지 않은 것은?",
      "choices": [
        "로킹 단위가 크면 병행성 수준이 낮아진다",
        "로킹 단위가 작아지면 로킹 오버헤드가 감소한다",
        "로킹은 DB 전체, 릴레이션, 투플, 속성 등 다양한 단위로 가능하다",
        "이미 lock된 데이터는 unlock될 때까지 기다려야 한다"
      ],
      "answer": "로킹 단위가 작아지면 로킹 오버헤드가 감소한다",
      "explanation": "로킹 단위가 작아지면(투플·속성) 관리해야 할 lock이 많아져 오버헤드가 '증가'합니다. 대신 병행성은 높아집니다. 이 보기는 기출에서 2회 반복된 함정입니다.",
      "concept": "단위 ↑ → 병행성 ↓, 제어 쉬움, 오버헤드 ↓\n단위 ↓ → 병행성 ↑, 제어 어려움, 오버헤드 ↑ (p.68)",
      "lang": "text",
      "id": "DB.6-6809c4"
    },
    {
      "type": "mcq",
      "prompt": "2단계 로킹 규약(2PLP)에 대한 설명으로 옳은 것은?",
      "choices": [
        "확장 단계에서는 unlock만 할 수 있다",
        "첫 번째 unlock 연산 전에 필요한 모든 lock 연산을 실행해야 한다",
        "lock과 unlock을 자유롭게 번갈아 할 수 있다",
        "2PL을 지키면 교착 상태도 절대 생기지 않는다"
      ],
      "answer": "첫 번째 unlock 연산 전에 필요한 모든 lock 연산을 실행해야 한다",
      "explanation": "확장 단계에서는 lock만, unlock을 한 번이라도 하면 축소 단계로 들어가 unlock만 가능합니다. 그래서 필요한 lock은 첫 unlock 전에 모두 해 둬야 합니다. 이 규약으로 직렬 가능성이 보장되지만, 교착 상태는 2PL로도 해결되지 않습니다.",
      "concept": "확장 단계 = lock만 / 축소 단계 = unlock만 (그림 10-41)\n교수님: '락을 할 거면 일단 다 하고 그다음에 언락'",
      "lang": "text",
      "id": "DB.6-1b4234"
    },
    {
      "type": "mcq",
      "prompt": "다음 중 2단계 로킹 규약을 지키지 않은 트랜잭션은?",
      "choices": [
        "lock(X) → lock(Y) → unlock(X) → unlock(Y)",
        "lock(X) → unlock(X) → lock(Y) → unlock(Y)",
        "lock(Y) → lock(X) → unlock(Y) → unlock(X)",
        "lock(X) → lock(Y) → unlock(Y) → unlock(X)"
      ],
      "answer": "lock(X) → unlock(X) → lock(Y) → unlock(Y)",
      "explanation": "unlock(X)를 하는 순간 축소 단계에 들어가므로 그 뒤의 lock(Y)는 규약 위반입니다. 나머지는 모두 lock을 전부 한 뒤에 unlock만 하므로 2PL을 지킵니다(unlock 순서는 상관없음).",
      "concept": "2PL 검사법: 첫 unlock 이후에 lock이 하나라도 있으면 위반",
      "lang": "text",
      "id": "DB.6-b0059d"
    },
    {
      "type": "mcq",
      "prompt": "두 트랜잭션이 서로 상대가 독점(lock)하고 있는 데이터의 unlock을 기다리며 둘 다 수행을 멈춘 상태는?",
      "choices": [
        "연쇄 복귀",
        "갱신 분실",
        "교착 상태",
        "철회 상태"
      ],
      "answer": "교착 상태",
      "explanation": "T1은 T2가 잠근 Y를, T2는 T1이 잠근 X를 기다리면 둘 다 영원히 진행하지 못합니다. 이것이 교착 상태(Deadlock)로, 예방하거나 빨리 탐지해 조치해야 합니다. 교수님: 운영체제 등 동시성을 제공하는 모든 시스템의 문제, 교차로에서 서로 양보를 기다리는 상황.",
      "concept": "교착 상태(Deadlock): 서로 상대의 unlock을 기다리며 수행 중단 → 예방 또는 빠른 탐지·조치 (p.72)",
      "lang": "text",
      "id": "DB.6-764afe"
    },
    {
      "prompt": "[그림 10-1 실습] 성호(계좌번호 100) 계좌에서 은경(계좌번호 200) 계좌로 5,000원을 이체하는 계좌이체 트랜잭션을 작성하고, 마지막에 트랜잭션이 성공적으로 완료되었음을 선언하자.",
      "answer": "UPDATE 계좌\nSET 잔액 = 잔액 - 5000\nWHERE 계좌번호 = 100;\nUPDATE 계좌\nSET 잔액 = 잔액 + 5000\nWHERE 계좌번호 = 200;\nCOMMIT;",
      "setup": "빈",
      "setupExtra": "CREATE TABLE 계좌 (계좌번호 INT PRIMARY KEY, 예금주 VARCHAR(10), 잔액 INT);\nINSERT INTO 계좌 VALUES (100, '성호', 10000);\nINSERT INTO 계좌 VALUES (200, '은경', 0);",
      "verify": "SELECT * FROM 계좌",
      "tables": [
        {
          "caption": "계좌 (실습용 — 슬라이드 그림 10-1 상황)",
          "headers": [
            "계좌번호",
            "예금주",
            "잔액"
          ],
          "rows": [
            [
              100,
              "성호",
              10000
            ],
            [
              200,
              "은경",
              0
            ]
          ]
        }
      ],
      "mustInclude": [
        "COMMIT"
      ],
      "distractors": [
        "ROLLBACK;",
        "INSERT INTO"
      ],
      "explanation": "계좌이체 = UPDATE 두 개(성호 −5000, 은경 +5000)가 한 트랜잭션입니다. 둘 다 실행된 뒤 COMMIT으로 성공을 선언해야 결과가 DB에 영구 반영됩니다(교수님: Workbench는 자동 commit, Python에서는 commit을 직접 보내야 함).\n슬라이드처럼 두 UPDATE의 처리 순서는 바뀌어도 됩니다. 실행 후 성호 5,000 / 은경 5,000이면 정답입니다.\n(실행기 참고: START TRANSACTION을 앞에 써도 됩니다)",
      "concept": "트랜잭션 = 하나의 작업에 필요한 SQL 묶음 → 모두 실행 후 COMMIT\n중간 실패 시 ROLLBACK → 원자성",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "UPDATE",
        "계좌",
        "SET",
        "잔액",
        "=",
        "잔액",
        "-",
        "5000",
        "WHERE",
        "계좌번호",
        "=",
        "100;",
        "UPDATE",
        "계좌",
        "SET",
        "잔액",
        "=",
        "잔액",
        "+",
        "5000",
        "WHERE",
        "계좌번호",
        "=",
        "200;",
        "COMMIT;"
      ],
      "id": "DB.6-5fe68b"
    },
    {
      "prompt": "[원자성 실습] 계좌이체 도중 성호 계좌에서 5,000원을 뺀 직후 문제가 생겼다. 성호 계좌의 UPDATE를 실행한 뒤, 트랜잭션 수행이 실패했음을 선언해 이체 전 상태로 되돌리자.",
      "answer": "UPDATE 계좌\nSET 잔액 = 잔액 - 5000\nWHERE 계좌번호 = 100;\nROLLBACK;",
      "setup": "빈",
      "setupExtra": "CREATE TABLE 계좌 (계좌번호 INT PRIMARY KEY, 예금주 VARCHAR(10), 잔액 INT);\nINSERT INTO 계좌 VALUES (100, '성호', 10000);\nINSERT INTO 계좌 VALUES (200, '은경', 0);",
      "verify": "SELECT * FROM 계좌",
      "tables": [
        {
          "caption": "계좌 (실습용 — 슬라이드 그림 10-1 상황)",
          "headers": [
            "계좌번호",
            "예금주",
            "잔액"
          ],
          "rows": [
            [
              100,
              "성호",
              10000
            ],
            [
              200,
              "은경",
              0
            ]
          ]
        }
      ],
      "mustInclude": [
        "ROLLBACK"
      ],
      "distractors": [
        "COMMIT;",
        "DELETE"
      ],
      "explanation": "ROLLBACK은 트랜잭션이 지금까지 실행한 연산을 모두 취소하고 수행 전의 일관된 상태로 되돌립니다. 그래서 실행 후 계좌를 확인하면 성호 10,000 / 은경 0 그대로입니다 — 5,000원이 공중분해되지 않음(원자성).\nCOMMIT을 쓰면 성호 5,000 / 은경 0으로 굳어 버려 틀립니다.",
      "concept": "rollback: 실패 선언 → 실행한 연산 결과 취소 → 수행 전 상태 (p.19)\n원자성 보장 = all-or-nothing",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "UPDATE",
        "계좌",
        "SET",
        "잔액",
        "=",
        "잔액",
        "-",
        "5000",
        "WHERE",
        "계좌번호",
        "=",
        "100;",
        "ROLLBACK;"
      ],
      "id": "DB.6-23a882"
    },
    {
      "prompt": "[그림 10-2 실습] 상품주문 트랜잭션을 작성하자. ① 새 주문(주문번호 o11, 주문고객 apple, 주문제품 p01, 주문수량 10, 주문날짜 2019-10-10)을 주문 테이블에 삽입하고 ② p01 제품의 재고량을 10 줄인 뒤 ③ 성공을 선언한다.\n(주문 테이블 속성: 주문번호, 주문고객, 주문제품, 주문수량, 주문날짜)",
      "answer": "INSERT INTO 주문(주문번호, 주문고객, 주문제품, 주문수량, 주문날짜)\nVALUES ('o11', 'apple', 'p01', 10, '2019-10-10');\nUPDATE 제품\nSET 재고량 = 재고량 - 10\nWHERE 제품번호 = 'p01';\nCOMMIT;",
      "setup": "빈",
      "setupExtra": "CREATE TABLE 주문 (주문번호 CHAR(3), 주문고객 VARCHAR(20), 주문제품 CHAR(3), 주문수량 INT, 주문날짜 DATE);\nCREATE TABLE 제품 (제품번호 CHAR(3) PRIMARY KEY, 재고량 INT);\nINSERT INTO 제품 VALUES ('p01', 100);",
      "tables": [
        {
          "caption": "제품 (실습용 — 그림 10-2 상황, 주문 테이블은 비어 있음)",
          "headers": [
            "제품번호",
            "재고량"
          ],
          "rows": [
            [
              "p01",
              100
            ]
          ]
        }
      ],
      "mustInclude": [
        "COMMIT"
      ],
      "verify": "SELECT (SELECT COUNT(*) FROM 주문 WHERE 주문번호 = 'o11' AND 주문수량 = 10) AS 새주문, (SELECT 재고량 FROM 제품 WHERE 제품번호 = 'p01') AS 재고량",
      "distractors": [
        "DELETE FROM",
        "+"
      ],
      "explanation": "상품주문은 INSERT(주문 추가)와 UPDATE(재고 차감)가 한 트랜잭션입니다. 둘 중 하나만 반영되면 재고 관리가 어긋나므로 둘 다 실행한 뒤 COMMIT합니다. 실행 후 새 주문 1건, 재고량 90이면 정답입니다.\nDB.3에서 배운 INSERT·UPDATE 문법이 그대로 쓰입니다.",
      "concept": "트랜잭션 예 (2): INSERT + UPDATE 모두 정상 실행되어야 함, 처리 순서는 중요하지 않음 (p.5)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "주문",
        "(",
        "주문번호,",
        "주문고객,",
        "주문제품,",
        "주문수량,",
        "주문날짜",
        ")",
        "VALUES",
        "(",
        "'o11',",
        "'apple',",
        "'p01',",
        "10,",
        "'2019-10-10'",
        ");",
        "UPDATE",
        "제품",
        "SET",
        "재고량",
        "=",
        "재고량",
        "-",
        "10",
        "WHERE",
        "제품번호",
        "=",
        "'p01';",
        "COMMIT;"
      ],
      "id": "DB.6-ae9afa"
    },
    {
      "prompt": "[그림 10-24 실습] 계좌이체 트랜잭션 T1(X: 10000 → 5000, Y: 0 → 5000)이 정상 완료될 때 즉시 갱신 기법의 로그 파일에 기록되는 로그 레코드 4개를 순서대로 작성하자.\n형식: <T1, start> / <T1, 데이터, 이전 값, 이후 값> / <T1, commit>",
      "lang": "text",
      "ignoreCase": true,
      "check": "text",
      "answer": "<T1, start>\n<T1, X, 10000, 5000>\n<T1, Y, 0, 5000>\n<T1, commit>",
      "blocks": [
        "<T1, start>",
        "<T1, X, 10000, 5000>",
        "<T1, Y, 0, 5000>",
        "<T1, commit>"
      ],
      "distractors": [
        "<T1, abort>",
        "<T1, X, 5000>",
        "<T1, read(X)>"
      ],
      "explanation": "① 시작 <T1, start> ② X 변경 <T1, X, 10000, 5000> ③ Y 변경 <T1, Y, 0, 5000> ④ 정상 완료 <T1, commit>.\n즉시 갱신은 undo도 해야 하므로 변경 레코드에 이전 값과 이후 값을 모두 적습니다. read 연산은 데이터를 바꾸지 않아 회복과 무관하므로 로그에 기록하지 않습니다(교수님).",
      "concept": "로그 레코드 종류 (p.33)\n<T, start> 시작 / <T, X, old, new> 변경 / <T, commit> 완료 / <T, abort> 철회\n지연 갱신은 <T, X, new>만 (undo가 없으니 이전 값 불필요)",
      "type": "code",
      "id": "DB.6-46a7e2"
    },
    {
      "prompt": "[그림 10-29 실습] A = 5000, B = 0일 때 A계좌에서 B계좌로 1,000원을 이체하는 T1이 정상 완료되었다. 지연 갱신 기법의 로그 레코드 4개를 순서대로 작성하자.\n형식: <T1, start> / <T1, 데이터, 이후 값> / <T1, commit>",
      "lang": "text",
      "ignoreCase": true,
      "check": "text",
      "answer": "<T1, start>\n<T1, A, 4000>\n<T1, B, 1000>\n<T1, commit>",
      "blocks": [
        "<T1, start>",
        "<T1, A, 4000>",
        "<T1, B, 1000>",
        "<T1, commit>"
      ],
      "distractors": [
        "<T1, A, 5000, 4000>",
        "<T1, B, 0, 1000>",
        "<T1, abort>"
      ],
      "explanation": "지연 갱신은 commit 전 장애 시 로그만 버리면 되고 undo가 없으므로, 변경 레코드에 이후 값만 기록합니다: <T1, A, 4000>, <T1, B, 1000>. 이전 값까지 적은 형식(<T1, A, 5000, 4000>)은 즉시 갱신의 로그입니다.",
      "concept": "지연 갱신: undo 불필요, redo만 → 로그 레코드 <T, X, new_value> (p.41)",
      "type": "code",
      "id": "DB.6-ae432a"
    }
  ]
};
