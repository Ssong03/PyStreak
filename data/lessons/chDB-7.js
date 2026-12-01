// 자동 생성: /home/claude/db/pystreak_gen — SQL 결과는 sqlite로 실제 실행해 검증함
export default {
  "id": "DB.7",
  "chapterId": "DB",
  "title": "11장 보안과 권한 관리",
  "note": [
    {
      "title": "보안 · 접근 제어",
      "blocks": [
        {
          "type": "p",
          "text": "데이터베이스 보안의 목표: 조직에서 허가한 사용자만 데이터베이스에 접근할 수 있도록 하는 것 (p.3)."
        },
        {
          "type": "table",
          "caption": "보안 유형 (p.4)",
          "headers": [
            "보안 유형",
            "내용"
          ],
          "rows": [
            [
              "물리적 환경에 대한 보안",
              "자연재해 등 물리적 손실에 대비"
            ],
            [
              "권한 관리를 통한 보안",
              "접근이 허락된 사용자가 부여된 권한 내에서만 사용 — 이 장에서 다루는 것 (DBA 담당)"
            ],
            [
              "운영 관리를 통한 보안",
              "권한 내에서 사용하는 동안 무결성이 유지되도록 제약조건 정의·통제"
            ]
          ]
        },
        {
          "type": "list",
          "items": [
            "접근 제어: 계정이 발급된 사용자가 로그인에 성공했을 때, 허가된 범위 내에서만 접근 허용",
            "모든 객체는 그 객체를 생성한 사용자(소유자)가 권한을 가짐. DBA는 모든 권한",
            "객체 소유자는 SQL로 다른 사용자에게 권한을 부여·취소 가능"
          ]
        },
        {
          "type": "warn",
          "text": "기출: DCL의 기능이 아닌 것 = 논리적·물리적 데이터 구조 정의(DDL의 일). 보안·무결성·병행 제어는 DCL 기능 / DCL 명령어가 아닌 것 = SELECT (COMMIT·ROLLBACK·GRANT·REVOKE는 DCL)"
        },
        {
          "type": "code",
          "code": "CREATE USER 사용자명 IDENTIFIED BY 비밀번호;   -- 사용자 생성 (DBA)\nDROP USER 사용자명;                              -- 사용자 삭제",
          "lang": "sql"
        }
      ]
    },
    {
      "title": "GRANT",
      "blocks": [
        {
          "type": "code",
          "code": "GRANT 권한 ON 객체 TO 사용자 [WITH GRANT OPTION];",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "권한: INSERT, DELETE, UPDATE, SELECT, REFERENCES — 여러 개를 쉼표로",
            "테이블의 일부 속성에 대한 권한도 가능: UPDATE(등급, 적립금) — 속성은 권한 옆 괄호에",
            "PUBLIC: 모든 사용자에게 부여",
            "WITH GRANT OPTION: 부여받은 권한을 다른 사용자에게 다시 부여할 수 있음"
          ]
        },
        {
          "type": "code",
          "code": "GRANT SELECT ON 고객 TO Hong;                      -- 예제 11-1\nGRANT INSERT, DELETE ON 고객 TO PUBLIC;            -- 예제 11-2\nGRANT UPDATE(등급, 적립금) ON 고객 TO Park;         -- 예제 11-3\nGRANT SELECT ON 고객 TO Lee WITH GRANT OPTION;     -- 예제 11-4",
          "lang": "sql"
        },
        {
          "type": "h",
          "text": "시스템 권한 (p.14)"
        },
        {
          "type": "p",
          "text": "CREATE TABLE, CREATE VIEW 등 DB 관리와 관련된 작업 권한. DBA가 부여하며 특정 객체에 대한 권한이 아니므로 ON 객체를 쓰지 않습니다."
        },
        {
          "type": "code",
          "code": "GRANT CREATE TABLE TO Song;     -- 예제 11-5\nGRANT CREATE VIEW TO Shin;      -- 예제 11-6",
          "lang": "sql"
        }
      ]
    },
    {
      "title": "REVOKE · 권한 목록",
      "blocks": [
        {
          "type": "code",
          "code": "REVOKE 권한 ON 객체 FROM 사용자 CASCADE | RESTRICT;",
          "lang": "sql"
        },
        {
          "type": "table",
          "caption": "권한 취소 (p.15~17)",
          "headers": [
            "옵션",
            "의미 (Kim → Hong(WITH GRANT OPTION) → Park 상황)"
          ],
          "rows": [
            [
              "CASCADE",
              "Hong의 권한을 취소하면서 Hong이 Park에게 준 권한도 연쇄적으로 취소"
            ],
            [
              "RESTRICT",
              "Hong이 다른 사용자에게 권한을 준 적이 있으면 취소하지 않음(명령 거부)"
            ]
          ]
        },
        {
          "type": "code",
          "code": "REVOKE SELECT ON 고객 FROM Hong CASCADE;     -- 예제 11-7\nREVOKE SELECT ON 고객 FROM Hong RESTRICT;    -- 예제 11-8\nREVOKE CREATE TABLE FROM Hong;               -- 예제 11-9 (시스템 권한: ON 생략)",
          "lang": "sql"
        },
        {
          "type": "table",
          "caption": "표 11-1 예제 11-1~11-4 실행 후 권한 목록 (p.19)",
          "headers": [
            "사용자",
            "고객 테이블에 대한 권한"
          ],
          "rows": [
            [
              "Kim",
              "소유자"
            ],
            [
              "Hong",
              "INSERT / DELETE / SELECT"
            ],
            [
              "Park",
              "INSERT / DELETE / UPDATE(등급, 적립금)"
            ],
            [
              "Lee",
              "INSERT / DELETE / SELECT(WITH GRANT OPTION)"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "교수님 출제 방식: GRANT/REVOKE 명령을 여러 개 나열 → 실행 후 사용자별 최종 권한 목록을 쓰게 함 (기출로도 나오는 유형). PUBLIC으로 준 권한은 모든 사용자 목록에 들어감에 주의"
        }
      ]
    },
    {
      "title": "역할(Role)",
      "blocks": [
        {
          "type": "p",
          "text": "역할 = 여러 권한을 그룹으로 묶어 놓은 것. 권한(과일)을 담는 바구니처럼 한 번에 부여·회수·수정합니다. 역할의 권한을 바꾸면 그 역할을 받은 모든 사용자에게 그대로 반영됩니다 (p.20~22)."
        },
        {
          "type": "table",
          "caption": "역할 관련 SQL (p.23~28)",
          "headers": [
            "작업",
            "SQL",
            "담당"
          ],
          "rows": [
            [
              "역할 생성",
              "CREATE ROLE 롤이름;",
              "DBA"
            ],
            [
              "역할에 권한 추가",
              "GRANT 권한 ON 객체 TO 롤이름;",
              "객체 소유자"
            ],
            [
              "사용자에게 역할 부여",
              "GRANT 롤이름 TO 사용자;",
              "DBA"
            ],
            [
              "역할 취소",
              "REVOKE 롤이름 FROM 사용자;",
              "DBA"
            ],
            [
              "역할 제거",
              "DROP ROLE 롤이름;",
              "DBA"
            ]
          ]
        },
        {
          "type": "code",
          "code": "CREATE ROLE role_1;                                -- 예제 11-10\nGRANT SELECT, INSERT, DELETE ON 고객 TO role_1;    -- 예제 11-11\nGRANT role_1 TO Hong;                              -- 예제 11-12\nREVOKE role_1 FROM Hong;                           -- 예제 11-13\nDROP ROLE role_1;                                  -- 예제 11-14",
          "lang": "sql"
        },
        {
          "type": "tip",
          "text": "역할 없이 3명에게 권한 3개씩 → 9번, 역할을 만들어 두면 사용자에게 역할만 3번 (p.21, 26). DROP ROLE → 그 역할을 받은 모든 사용자의 권한이 취소"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "(기출) DCL(데이터 제어어)의 기능으로 옳지 않은 것은?",
      "choices": [
        "데이터 보안",
        "논리적·물리적 데이터 구조 정의",
        "무결성 유지",
        "병행 수행 제어"
      ],
      "answer": "논리적·물리적 데이터 구조 정의",
      "explanation": "데이터 구조를 정의하는 것은 DDL(CREATE·ALTER·DROP)의 기능입니다. DCL은 보안(권한), 무결성, 회복, 병행 제어를 담당합니다. 교수님: 병행 제어도 DCL 기능이라는 점을 기억하라고 하심.",
      "concept": "DDL = 구조 정의 / DML = 데이터 조작 / DCL = 보안·무결성·회복·병행 제어 (GRANT, REVOKE, COMMIT, ROLLBACK)",
      "lang": "sql",
      "id": "DB.7-349fa4"
    },
    {
      "type": "mcq",
      "prompt": "(기출) DCL 명령어가 아닌 것은?",
      "choices": [
        "COMMIT",
        "ROLLBACK",
        "GRANT",
        "SELECT"
      ],
      "answer": "SELECT",
      "explanation": "SELECT는 데이터를 검색하는 DML입니다. GRANT·REVOKE(권한)와 COMMIT·ROLLBACK(트랜잭션 제어)은 DCL로 분류됩니다(기출 기준).",
      "concept": "DCL: GRANT · REVOKE · COMMIT · ROLLBACK\nDML: SELECT · INSERT · UPDATE · DELETE",
      "lang": "sql",
      "id": "DB.7-11d198"
    },
    {
      "type": "mcq",
      "prompt": "이번 장에서 다루는, 접근이 허락된 사용자가 부여된 권한 내에서만 데이터베이스를 사용하도록 하는 보안은?",
      "choices": [
        "물리적 환경에 대한 보안",
        "권한 관리를 통한 보안",
        "운영 관리를 통한 보안",
        "네트워크 방화벽 보안"
      ],
      "answer": "권한 관리를 통한 보안",
      "explanation": "DBA가 사용자를 만들고 적절한 권한을 부여·취소하는 것이 권한 관리를 통한 보안(기술적 보안)이며, DB에 고유한 보안입니다. 물리적 보안은 자연재해 대비, 운영 관리 보안은 권한 내 사용 중 무결성을 지키는 제약조건 통제입니다.",
      "concept": "보안 유형 3가지 (p.4): 물리적 환경 / 권한 관리 / 운영 관리\n산업에서는 물리적·기술적·관리적 보안이라고도 부름",
      "lang": "sql",
      "id": "DB.7-021cda"
    },
    {
      "type": "tf",
      "prompt": "로그인에 성공한 사용자는 데이터베이스의 모든 테이블을 검색할 수 있다.",
      "answer": false,
      "explanation": "로그인(인증)은 첫 관문일 뿐입니다. 로그인한 뒤에도 권한이 있는 객체만 사용할 수 있습니다(접근 제어). 슬라이드 p.7: 사용자1은 테이블1은 쓸 수 있지만 권한 없는 테이블2는 거절됩니다.",
      "concept": "인증(누구인가) → 접근 제어(권한이 있는가) 두 단계 (p.5~7)\n모든 객체의 권한은 소유자에게, DBA는 전체 권한",
      "lang": "sql",
      "id": "DB.7-35ff69"
    },
    {
      "type": "fill",
      "code": "GRANT INSERT, DELETE ON 고객 TO ______;",
      "prompt": "[예제 11-2 재구성] 고객 테이블의 삽입·삭제 권한을 '모든 사용자'에게 부여하려면 빈칸에?",
      "answer": "PUBLIC",
      "explanation": "사용자 이름 대신 PUBLIC을 쓰면 데이터베이스의 모든 사용자에게 같은 권한이 부여됩니다. 그래서 표 11-1의 Hong·Park·Lee 모두에게 INSERT / DELETE가 들어 있습니다.",
      "concept": "TO 사용자 / TO PUBLIC(모든 사용자) / TO 롤이름(역할)",
      "lang": "sql",
      "id": "DB.7-80abd8"
    },
    {
      "type": "mcq",
      "prompt": "[예제 11-3 재구성] 고객 테이블의 등급과 적립금 속성에 대한 수정 권한만 Park에게 부여하는 올바른 SQL은?",
      "choices": [
        "GRANT UPDATE ON 고객(등급, 적립금) TO Park;",
        "GRANT UPDATE(등급, 적립금) ON 고객 TO Park;",
        "GRANT UPDATE ON 고객 TO Park(등급, 적립금);",
        "GRANT 등급, 적립금 UPDATE ON 고객 TO Park;"
      ],
      "answer": "GRANT UPDATE(등급, 적립금) ON 고객 TO Park;",
      "explanation": "일부 속성에 대한 권한은 테이블 옆이 아니라 '권한 옆 괄호'에 속성을 씁니다: UPDATE(등급, 적립금). 교수님이 직접 짚은 포인트입니다.",
      "concept": "GRANT 권한(속성들) ON 테이블 TO 사용자; — 속성 단위 권한 (p.10, 13)",
      "lang": "sql",
      "id": "DB.7-a44fad"
    },
    {
      "type": "mcq",
      "prompt": "[예제 11-4 재구성] GRANT SELECT ON 고객 TO Lee WITH GRANT OPTION; 을 실행했을 때 Lee가 할 수 있는 것은?",
      "choices": [
        "고객 테이블을 삭제할 수 있다",
        "고객 테이블을 검색하고, 그 검색 권한을 다른 사용자에게 부여할 수 있다",
        "고객 테이블에 삽입할 수 있다",
        "다른 사용자의 권한을 모두 취소할 수 있다"
      ],
      "answer": "고객 테이블을 검색하고, 그 검색 권한을 다른 사용자에게 부여할 수 있다",
      "explanation": "WITH GRANT OPTION은 '받은 권한을 다른 사용자에게 다시 부여할 수 있는 권한'까지 주는 옵션입니다. Lee는 SELECT를 쓸 수 있고 Park·Hong 등에게 SELECT를 줄 수 있지만, 받지 않은 권한(삭제·삽입 등)은 생기지 않습니다.",
      "concept": "WITH GRANT OPTION: 부여받은 권한을 다른 사용자에게 부여 가능 → 그래서 REVOKE에 CASCADE/RESTRICT가 필요 (p.11)",
      "lang": "sql",
      "id": "DB.7-8d0888"
    },
    {
      "type": "mcq",
      "prompt": "[예제 11-5 재구성] 테이블을 생성할 수 있는 시스템 권한을 Song에게 부여하는 SQL은?",
      "choices": [
        "GRANT CREATE TABLE ON 고객 TO Song;",
        "GRANT CREATE TABLE TO Song;",
        "GRANT TABLE TO Song;",
        "CREATE TABLE GRANT Song;"
      ],
      "answer": "GRANT CREATE TABLE TO Song;",
      "explanation": "시스템 권한(CREATE TABLE, CREATE VIEW 등)은 특정 객체에 대한 권한이 아니므로 ON 객체를 쓰지 않습니다. 같은 GRANT 명령이라도 뒤에 오는 구성 요소에 따라 시스템 권한/객체 권한 부여로 해석됩니다.",
      "concept": "객체 권한: GRANT 권한 ON 객체 TO 사용자\n시스템 권한: GRANT 시스템권한 TO 사용자 (ON 없음, DBA가 부여) (p.14)",
      "lang": "sql",
      "id": "DB.7-a608c1"
    },
    {
      "type": "mcq",
      "prompt": "(기출) 사용자 X1에게 부서 테이블에 대한 검색 권한을 회수하는 SQL은?",
      "choices": [
        "DELETE SELECT ON 부서 TO X1;",
        "REMOVE SELECT ON 부서 FROM X1;",
        "REVOKE SELECT ON 부서 FROM X1;",
        "GRANT SELECT ON 부서 TO X1;"
      ],
      "answer": "REVOKE SELECT ON 부서 FROM X1;",
      "explanation": "권한 취소는 REVOKE 권한 ON 객체 FROM 사용자. GRANT가 TO인 것과 달리 REVOKE는 FROM입니다(사용자'에게서' 회수).",
      "concept": "GRANT … TO 사용자 / REVOKE … FROM 사용자 (p.15)",
      "lang": "sql",
      "id": "DB.7-a7b542"
    },
    {
      "type": "mcq",
      "prompt": "[그림 11-5 재구성] Kim이 Hong에게 고객 SELECT 권한을 WITH GRANT OPTION으로 주었고, Hong은 Park에게 SELECT를 주었다. Kim이 REVOKE SELECT ON 고객 FROM Hong CASCADE; 를 실행하면?",
      "choices": [
        "Hong의 권한만 취소되고 Park은 유지",
        "Hong과 Park의 SELECT 권한이 모두 취소",
        "명령이 거부되어 아무것도 바뀌지 않음",
        "Park의 권한만 취소"
      ],
      "answer": "Hong과 Park의 SELECT 권한이 모두 취소",
      "explanation": "CASCADE는 연쇄 취소입니다. Hong의 권한을 취소하면서 Hong이 다른 사용자(Park)에게 준 권한까지 함께 취소합니다(예제 11-7).",
      "concept": "CASCADE: 다른 사용자에게 준 권한까지 연쇄 취소 / RESTRICT: 다른 사용자에게 준 적이 있으면 취소 불가 (p.15~17)",
      "lang": "sql",
      "id": "DB.7-521f82"
    },
    {
      "type": "mcq",
      "prompt": "[예제 11-8 재구성] 위와 같은 상황(Hong이 Park에게 SELECT를 준 상태)에서 REVOKE SELECT ON 고객 FROM Hong RESTRICT; 를 실행하면?",
      "choices": [
        "Hong의 권한만 취소된다",
        "Hong과 Park의 권한이 모두 취소된다",
        "Hong이 다른 사용자에게 권한을 준 적이 있으므로 취소되지 않는다",
        "Park의 권한만 취소된다"
      ],
      "answer": "Hong이 다른 사용자에게 권한을 준 적이 있으므로 취소되지 않는다",
      "explanation": "RESTRICT는 '제한적 취소'로, Hong이 다른 사용자에게 권한을 부여한 적이 없을 때만 취소합니다. Hong이 이미 Park에게 줬으므로 명령이 무력화됩니다. 교수님: Hong만 미울 뿐 Park이 피해 보는 건 원치 않을 때 조심스럽게 쓰는 옵션.",
      "concept": "RESTRICT = 연쇄 피해가 생기면 아예 취소하지 않음",
      "lang": "sql",
      "id": "DB.7-ede8d0"
    },
    {
      "type": "predict",
      "code": "GRANT SELECT ON 고객 TO Hong;\nGRANT INSERT, DELETE ON 고객 TO PUBLIC;\nGRANT UPDATE(등급, 적립금) ON 고객 TO Park;\nGRANT SELECT ON 고객 TO Lee WITH GRANT OPTION;",
      "prompt": "[표 11-1 재구성] 위 명령(예제 11-1~11-4)을 실행한 뒤 Park이 고객 테이블에 대해 가진 권한은?",
      "choices": [
        "UPDATE(등급, 적립금)",
        "INSERT / DELETE / UPDATE(등급, 적립금)",
        "INSERT / DELETE / SELECT",
        "SELECT / UPDATE(등급, 적립금)"
      ],
      "answer": "INSERT / DELETE / UPDATE(등급, 적립금)",
      "explanation": "Park에게 직접 준 것은 UPDATE(등급, 적립금)뿐이지만, 두 번째 명령이 PUBLIC(모든 사용자)에게 INSERT, DELETE를 줬으므로 Park도 갖습니다. 함정은 PUBLIC을 빼먹는 것입니다. SELECT는 Hong·Lee에게만 줬습니다.",
      "concept": "권한 목록 문제 풀이법: 사용자별 칸을 만들고 명령을 위에서부터 하나씩 반영\nPUBLIC은 모든 사용자 칸에 추가, WITH GRANT OPTION은 표시해 두기",
      "lang": "sql",
      "id": "DB.7-2572ac"
    },
    {
      "type": "predict",
      "code": "GRANT SELECT, UPDATE ON 주문 TO Kang WITH GRANT OPTION;   -- 소유자 Kim이 실행\nGRANT SELECT ON 주문 TO Yoon;                          -- Kang이 실행\nGRANT INSERT ON 주문 TO PUBLIC;                        -- 소유자 Kim이 실행\nREVOKE SELECT ON 주문 FROM Kang CASCADE;               -- 소유자 Kim이 실행",
      "prompt": "(응용 — 교수님 출제 방식) 위 명령을 순서대로 실행한 뒤 Yoon이 주문 테이블에 대해 가진 권한은?",
      "choices": [
        "SELECT / INSERT",
        "INSERT",
        "SELECT",
        "권한 없음"
      ],
      "answer": "INSERT",
      "explanation": "① Kang: SELECT, UPDATE (WITH GRANT OPTION) ② Kang이 Yoon에게 SELECT 전달 ③ 모든 사용자에게 INSERT → Yoon: SELECT, INSERT ④ Kang의 SELECT를 CASCADE로 취소 → Kang이 Yoon에게 준 SELECT도 연쇄 취소.\n최종 Yoon = INSERT (PUBLIC으로 받은 것은 Kang과 무관하니 그대로). 참고로 Kang은 UPDATE와 INSERT가 남습니다.",
      "concept": "권한 목록 작성: 명령을 순서대로 반영 + CASCADE면 '그 사람이 남에게 준 권한'까지 추적해서 지우기\n(교재 예제가 아닌 응용 문제)",
      "lang": "sql",
      "id": "DB.7-b8d4ed"
    },
    {
      "type": "mcq",
      "prompt": "역할(role)을 사용하는 이유로 가장 알맞은 것은?",
      "choices": [
        "사용자의 비밀번호를 암호화하려고",
        "여러 권한을 묶어 사용자들에게 한 번에 부여·회수·수정하려고",
        "테이블을 더 빨리 검색하려고",
        "시스템 권한을 없애려고"
      ],
      "answer": "여러 권한을 묶어 사용자들에게 한 번에 부여·회수·수정하려고",
      "explanation": "권한이 여러 개이고 사용자도 많으면 '권한 수 × 사용자 수'만큼 명령해야 합니다(3 × 3 = 9번). 역할에 권한을 미리 담아 두면 사용자에게는 역할만 주면 되고(3번), 역할의 권한을 고치면 받은 모든 사용자에게 반영됩니다.",
      "concept": "역할 = 권한을 담는 바구니 (p.20~22)\n역할 권한 변경 → 그 역할을 받은 모든 사용자에게 일괄 반영",
      "lang": "sql",
      "id": "DB.7-111b3f"
    },
    {
      "type": "mcq",
      "prompt": "[예제 11-11 재구성] 역할 role_1에 고객 테이블의 검색·삽입·삭제 권한을 넣는 작업의 담당자와 SQL은?",
      "choices": [
        "DBA — GRANT role_1 TO SELECT, INSERT, DELETE;",
        "객체 소유자 — GRANT SELECT, INSERT, DELETE ON 고객 TO role_1;",
        "DBA — CREATE ROLE role_1 SELECT, INSERT, DELETE;",
        "객체 소유자 — GRANT role_1 ON 고객 TO SELECT, INSERT, DELETE;"
      ],
      "answer": "객체 소유자 — GRANT SELECT, INSERT, DELETE ON 고객 TO role_1;",
      "explanation": "역할에 권한을 넣을 때는 역할을 '사용자처럼' 보고 기존 GRANT를 씁니다: GRANT 권한 ON 객체 TO 롤이름. 객체에 대한 권한이므로 담당은 객체 소유자입니다(역할 생성·부여·취소·제거는 DBA).",
      "concept": "CREATE ROLE(DBA) → GRANT 권한 ON 객체 TO 롤(소유자) → GRANT 롤 TO 사용자(DBA)",
      "lang": "sql",
      "id": "DB.7-001600"
    },
    {
      "type": "tf",
      "prompt": "DROP ROLE role_1; 을 실행하면 role_1 역할을 부여받았던 모든 사용자에게서 그 역할에 속한 권한이 취소된다.",
      "answer": true,
      "explanation": "역할을 제거하면 그 역할을 부여받은 모든 사용자에 대해 역할에 속해 있던 권한이 모두 취소됩니다(p.28). 바구니를 통째로 버리는 것과 같습니다.",
      "concept": "REVOKE 롤 FROM 사용자 → 한 사용자에게서 역할 취소\nDROP ROLE 롤 → 역할 자체 제거, 받은 사용자 전원의 권한 취소",
      "lang": "sql",
      "id": "DB.7-78a08e"
    },
    {
      "type": "order",
      "prompt": "[예제 11-10~11-12 재구성] 역할을 이용해 Hong에게 고객 테이블의 검색·삽입·삭제 권한을 주는 순서대로 놓으세요.",
      "lines": [
        "CREATE ROLE role_1;",
        "GRANT SELECT, INSERT, DELETE ON 고객 TO role_1;",
        "GRANT role_1 TO Hong;"
      ],
      "explanation": "① 역할(바구니) 만들기 → ② 역할에 권한 담기 → ③ 사용자에게 역할 주기. 역할이 없거나 비어 있으면 줄 것이 없으므로 이 순서가 자연스럽습니다.",
      "concept": "역할 생성(DBA) → 권한 추가(소유자) → 역할 부여(DBA) (p.23~25)",
      "lang": "sql",
      "id": "DB.7-8ecbb5"
    },
    {
      "prompt": "[p.9 실습] 비밀번호가 1234인 사용자 Hong을 생성하는 명령문을 작성해보자. (비밀번호는 작은따옴표로)",
      "answer": "CREATE USER Hong IDENTIFIED BY '1234';",
      "blocks": [
        "CREATE USER",
        "Hong",
        "IDENTIFIED BY",
        "'1234';"
      ],
      "distractors": [
        "GRANT",
        "TO"
      ],
      "explanation": "CREATE USER 사용자명 IDENTIFIED BY 비밀번호; — 사용자 계정을 만드는 시스템 명령으로 DBA급만 실행할 수 있습니다(그래서 교수님 실습 서버에서는 학생이 사용자 생성을 못 했음). 삭제는 DROP USER Hong;",
      "concept": "CREATE USER 사용자명 IDENTIFIED BY 비밀번호; / DROP USER 사용자명; (p.9)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "id": "DB.7-b65385"
    },
    {
      "prompt": "[예제 11-1] 고객 테이블에 대한 검색 권한을 사용자 Hong에게 부여해보자.",
      "answer": "GRANT SELECT ON 고객 TO Hong;",
      "distractors": [
        "FROM",
        "REVOKE"
      ],
      "explanation": "GRANT 권한 ON 객체 TO 사용자; 의 가장 기본 형태입니다. 검색 = SELECT.",
      "concept": "GRANT 권한 ON 객체 TO 사용자 [WITH GRANT OPTION]; (p.10)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "SELECT",
        "ON",
        "고객",
        "TO",
        "Hong;"
      ],
      "id": "DB.7-2cf69f"
    },
    {
      "prompt": "[예제 11-2] 고객 테이블에 대한 삽입과 삭제 권한을 모든 사용자에게 부여해보자.",
      "answer": "GRANT INSERT, DELETE ON 고객 TO PUBLIC;",
      "acceptableAnswers": [
        "GRANT DELETE, INSERT ON 고객 TO PUBLIC;"
      ],
      "distractors": [
        "ALL",
        "UPDATE,"
      ],
      "explanation": "권한 여러 개는 쉼표로 나열하고(순서 무관), 모든 사용자는 PUBLIC입니다.",
      "concept": "권한 리스트: INSERT, DELETE / 모든 사용자: PUBLIC (p.11~12)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "INSERT,",
        "DELETE",
        "ON",
        "고객",
        "TO",
        "PUBLIC;"
      ],
      "id": "DB.7-d00f48"
    },
    {
      "prompt": "[예제 11-3] 고객 테이블을 구성하는 속성 중 등급과 적립금 속성에 대한 수정 권한을 사용자 Park에게 부여해보자.",
      "answer": "GRANT UPDATE(등급, 적립금) ON 고객 TO Park;",
      "acceptableAnswers": [
        "GRANT UPDATE(적립금, 등급) ON 고객 TO Park;"
      ],
      "blocks": [
        "GRANT",
        "UPDATE(등급, 적립금)",
        "ON",
        "고객",
        "TO",
        "Park;"
      ],
      "distractors": [
        "(등급, 적립금)",
        "SELECT"
      ],
      "explanation": "속성 단위 권한은 권한 바로 옆 괄호에 속성을 씁니다: UPDATE(등급, 적립금). 테이블 이름 옆에 쓰는 것이 아닙니다.",
      "concept": "GRANT 권한(속성들) ON 테이블 TO 사용자; (p.13)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "id": "DB.7-269d28"
    },
    {
      "prompt": "[예제 11-4] 고객 테이블에 대한 검색 권한을 WITH GRANT OPTION을 포함하여 사용자 Lee에게 부여해보자.",
      "answer": "GRANT SELECT ON 고객 TO Lee WITH GRANT OPTION;",
      "distractors": [
        "CASCADE;",
        "PUBLIC"
      ],
      "explanation": "WITH GRANT OPTION은 문장 맨 끝에 붙입니다. 이제 Lee는 받은 SELECT 권한을 다른 사용자에게 다시 줄 수 있습니다.",
      "concept": "WITH GRANT OPTION: 부여받은 권한을 다른 사용자에게 다시 부여 가능 (p.11, 13)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "SELECT",
        "ON",
        "고객",
        "TO",
        "Lee",
        "WITH GRANT OPTION;"
      ],
      "id": "DB.7-6b20f7"
    },
    {
      "prompt": "[예제 11-5] 테이블을 생성할 수 있는 시스템 권한을 사용자 Song에게 부여해보자.",
      "answer": "GRANT CREATE TABLE TO Song;",
      "distractors": [
        "ON",
        "고객"
      ],
      "explanation": "시스템 권한은 특정 객체에 대한 권한이 아니므로 ON 객체가 없습니다. DBA가 부여합니다.",
      "concept": "GRANT 시스템권한 TO 사용자; — CREATE TABLE, CREATE VIEW 등 (p.14)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "CREATE TABLE",
        "TO",
        "Song;"
      ],
      "id": "DB.7-b858ba"
    },
    {
      "prompt": "[예제 11-6] 뷰를 생성할 수 있는 시스템 권한을 사용자 Shin에게 부여해보자.",
      "answer": "GRANT CREATE VIEW TO Shin;",
      "distractors": [
        "ON",
        "CREATE TABLE"
      ],
      "explanation": "뷰 생성 권한도 DDL 관련 시스템 권한 → GRANT CREATE VIEW TO Shin; (ON 없음).",
      "concept": "시스템 권한 = DB 관리 관련 작업 권한, 객체 지정 불필요 (p.14)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "CREATE VIEW",
        "TO",
        "Shin;"
      ],
      "id": "DB.7-2739ba"
    },
    {
      "prompt": "[예제 11-7] (그림 11-5 상황) Kim이 Hong에게 부여한 고객 테이블에 대한 검색 권한을 취소하면서, Hong이 다른 사용자에게 부여한 고객 테이블 검색 권한도 함께 취소하도록 해보자.",
      "answer": "REVOKE SELECT ON 고객 FROM Hong CASCADE;",
      "distractors": [
        "RESTRICT;",
        "TO"
      ],
      "explanation": "'다른 사용자에게 부여한 권한도 함께' = 연쇄 취소 = CASCADE. REVOKE는 TO가 아니라 FROM입니다.",
      "concept": "REVOKE 권한 ON 객체 FROM 사용자 CASCADE; (p.15~17)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "REVOKE",
        "SELECT",
        "ON",
        "고객",
        "FROM",
        "Hong",
        "CASCADE;"
      ],
      "id": "DB.7-936c86"
    },
    {
      "prompt": "[예제 11-8] (그림 11-5 상황) Hong이 다른 사용자에게 권한을 부여한 적이 없는 경우에만, Kim이 Hong에게 부여한 고객 테이블에 대한 검색 권한을 취소하는 명령문을 작성해보자.",
      "answer": "REVOKE SELECT ON 고객 FROM Hong RESTRICT;",
      "distractors": [
        "CASCADE;",
        "TO"
      ],
      "explanation": "'다른 사용자에게 부여한 적이 없는 경우에만' = 제한적 취소 = RESTRICT. 이미 다른 사용자에게 줬다면 명령이 거부됩니다.",
      "concept": "REVOKE … RESTRICT; — 연쇄 취소가 필요하면 취소하지 않음 (p.15~17)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "REVOKE",
        "SELECT",
        "ON",
        "고객",
        "FROM",
        "Hong",
        "RESTRICT;"
      ],
      "id": "DB.7-761824"
    },
    {
      "prompt": "[예제 11-9] 사용자 Hong에게 부여한 테이블 생성 권한을 취소해보자.",
      "answer": "REVOKE CREATE TABLE FROM Hong;",
      "distractors": [
        "ON",
        "TO"
      ],
      "explanation": "시스템 권한 취소도 REVOKE이고, 특정 객체에 대한 권한이 아니므로 ON 객체를 생략합니다.",
      "concept": "REVOKE 시스템권한 FROM 사용자; (p.18)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "REVOKE",
        "CREATE TABLE",
        "FROM",
        "Hong;"
      ],
      "id": "DB.7-dd3cc4"
    },
    {
      "prompt": "[예제 11-10] role_1이라는 이름의 역할을 생성해보자.",
      "answer": "CREATE ROLE role_1;",
      "distractors": [
        "GRANT",
        "DROP ROLE"
      ],
      "explanation": "역할 생성은 CREATE ROLE 롤이름; 이고 DBA가 담당합니다.",
      "concept": "CREATE ROLE 롤이름; (p.23)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "CREATE ROLE",
        "role_1;"
      ],
      "id": "DB.7-572423"
    },
    {
      "prompt": "[예제 11-11] 고객 테이블에 대한 검색·삽입·삭제 권한을 role_1 역할에 넣어보자.",
      "answer": "GRANT SELECT, INSERT, DELETE ON 고객 TO role_1;",
      "acceptableAnswers": [
        "GRANT SELECT, INSERT, DELETE ON 고객 TO role_1;",
        "GRANT SELECT, DELETE, INSERT ON 고객 TO role_1;",
        "GRANT INSERT, SELECT, DELETE ON 고객 TO role_1;",
        "GRANT INSERT, DELETE, SELECT ON 고객 TO role_1;",
        "GRANT DELETE, SELECT, INSERT ON 고객 TO role_1;",
        "GRANT DELETE, INSERT, SELECT ON 고객 TO role_1;"
      ],
      "distractors": [
        "FROM",
        "UPDATE,"
      ],
      "explanation": "역할을 사용자처럼 취급해 기존 GRANT를 씁니다: GRANT 권한들 ON 객체 TO 롤이름. 객체 소유자가 담당합니다.",
      "concept": "GRANT 권한 ON 객체 TO 롤이름; (p.24)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "SELECT,",
        "INSERT,",
        "DELETE",
        "ON",
        "고객",
        "TO",
        "role_1;"
      ],
      "id": "DB.7-26c37f"
    },
    {
      "prompt": "[예제 11-12] 고객 테이블에 대한 검색·삽입·삭제 권한을 포함하고 있는 role_1 역할을 사용자 Hong에게 부여해보자.",
      "answer": "GRANT role_1 TO Hong;",
      "distractors": [
        "ON",
        "고객"
      ],
      "explanation": "이번엔 역할을 '권한처럼' 씁니다: GRANT 롤이름 TO 사용자 (ON 객체 없음). 역할 안의 권한이 한꺼번에 Hong에게 적용됩니다. DBA 담당.",
      "concept": "GRANT 롤이름 TO 사용자; (p.25)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "GRANT",
        "role_1",
        "TO",
        "Hong;"
      ],
      "id": "DB.7-0a56ec"
    },
    {
      "prompt": "[예제 11-13] 사용자 Hong에게 부여한 role_1 역할을 취소해보자.",
      "answer": "REVOKE role_1 FROM Hong;",
      "distractors": [
        "TO",
        "DROP ROLE"
      ],
      "explanation": "역할 취소도 기존 REVOKE를 씁니다: REVOKE 롤이름 FROM 사용자. Hong에게서만 역할이 빠지고 역할 자체는 남습니다.",
      "concept": "REVOKE 롤이름 FROM 사용자; (p.27)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "REVOKE",
        "role_1",
        "FROM",
        "Hong;"
      ],
      "id": "DB.7-dbf90a"
    },
    {
      "prompt": "[예제 11-14] role_1 역할을 제거해보자.",
      "answer": "DROP ROLE role_1;",
      "distractors": [
        "REVOKE",
        "DELETE"
      ],
      "explanation": "DROP ROLE 롤이름; — 역할 자체를 없애므로 role_1을 받은 모든 사용자의 해당 권한이 취소됩니다.",
      "concept": "DROP ROLE 롤이름; (p.28)",
      "check": "text",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "DROP ROLE",
        "role_1;"
      ],
      "id": "DB.7-88f70f"
    }
  ]
};
