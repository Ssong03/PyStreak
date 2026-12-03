// 자동 생성: /home/claude/db/pystreak_gen — SQL 결과는 sqlite로 실제 실행해 검증함
export default {
  "id": "DB.3",
  "chapterId": "DB",
  "title": "7장 SQL① — 데이터 삽입·수정·삭제",
  "note": [
    {
      "title": "INSERT",
      "blocks": [
        {
          "type": "p",
          "text": "데이터 조작 명령 INSERT·SELECT·UPDATE·DELETE는 실무에서 CRUD(Create·Read·Update·Delete)라고 부릅니다. INSERT는 테이블에 새 투플(행)을 넣습니다."
        },
        {
          "type": "code",
          "code": "INSERT\nINTO   테이블_이름[(속성_리스트)]\nVALUES (속성값_리스트);",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "INTO 절의 속성 이름과 VALUES 절의 값은 순서대로 일대일 대응",
            "속성 리스트를 생략하면 테이블을 정의할 때(CREATE TABLE) 지정한 속성 순서대로 값이 들어감 (p.90, 92)",
            "속성 리스트에 없는 속성은 NULL (DEFAULT가 정해져 있으면 기본값)"
          ]
        },
        {
          "type": "code",
          "code": "INSERT INTO 고객(고객아이디, 고객이름, 나이, 등급, 직업, 적립금)\nVALUES ('strawberry', '최유경', 30, 'vip', '공무원', 100);   -- 예제 7-47\n\nINSERT INTO 고객\nVALUES ('strawberry', '최유경', 30, 'vip', '공무원', 100);   -- 속성 리스트 생략 (p.92)",
          "lang": "sql"
        },
        {
          "type": "h",
          "text": "일부 속성만 넣기 (예제 7-48, p.93~94)"
        },
        {
          "type": "code",
          "code": "INSERT INTO 고객(고객아이디, 고객이름, 나이, 등급, 적립금)\nVALUES ('tomato', '정은심', 36, 'gold', 4000);          -- 직업은 NULL\n\nINSERT INTO 고객\nVALUES ('tomato', '정은심', 36, 'gold', NULL, 4000);    -- 같은 결과: 직업 자리에 NULL을 명시",
          "lang": "sql"
        },
        {
          "type": "warn",
          "text": "빠진 속성이 NOT NULL이면 오류. 필수 값은 INSERT에 꼭 넣어야 함"
        },
        {
          "type": "h",
          "text": "부속 질의문을 이용한 삽입 (p.95)"
        },
        {
          "type": "code",
          "code": "INSERT\nINTO   한빛제품(제품명, 재고량, 단가)\nSELECT 제품명, 재고량, 단가\nFROM   제품\nWHERE  제조업체 = '한빛제과';",
          "lang": "sql"
        },
        {
          "type": "p",
          "text": "VALUES 자리에 SELECT 문을 쓰면, 다른 테이블에서 검색한 여러 행을 한 번에 넣습니다. INSERT의 속성 리스트와 SELECT의 속성 리스트 순서가 맞아야 합니다."
        }
      ]
    },
    {
      "title": "UPDATE",
      "blocks": [
        {
          "type": "code",
          "code": "UPDATE 테이블_이름\nSET    속성_이름1 = 값1, 속성_이름2 = 값2, ...\n[WHERE 조건];",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "SET 다음에 속성 값을 어떻게 수정할지 지정 (여러 개는 쉼표로)",
            "WHERE 조건을 만족하는 투플만 수정",
            "WHERE를 생략하면 테이블의 모든 투플을 수정"
          ]
        },
        {
          "type": "code",
          "code": "UPDATE 제품\nSET    제품명 = '통큰파이'\nWHERE  제품번호 = 'p03';          -- 예제 7-49\n\nUPDATE 제품\nSET    단가 = 단가 * 1.1;          -- 예제 7-50 (WHERE 없음 = 전체)",
          "lang": "sql"
        },
        {
          "type": "h",
          "text": "부속 질의문을 이용한 UPDATE (예제 7-51)"
        },
        {
          "type": "code",
          "code": "UPDATE 주문\nSET    수량 = 5\nWHERE  주문고객 IN (SELECT 고객아이디\n                    FROM 고객\n                    WHERE 고객이름 = '정소화');",
          "lang": "sql"
        },
        {
          "type": "tip",
          "text": "교수님: UPDATE의 SET은 꼭 외우기 — 기출(빈칸에 SET)을 풀면서 '기말에도 무난한 SQL이 포함될 수 있다'고 하심"
        },
        {
          "type": "warn",
          "text": "UPDATE·DELETE는 SELECT와 달리 DB에 영구 반영됩니다. 결과를 보려면 SELECT를 따로 실행해야 함"
        }
      ]
    },
    {
      "title": "DELETE",
      "blocks": [
        {
          "type": "code",
          "code": "DELETE\nFROM   테이블_이름\n[WHERE 조건];",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "WHERE 조건을 만족하는 투플만 삭제",
            "WHERE를 생략하면 모든 투플을 삭제 → 빈 테이블이 남음",
            "삭제 단위는 항상 행. 속성 값 하나만 지우려면 UPDATE ... SET 속성 = NULL"
          ]
        },
        {
          "type": "code",
          "code": "DELETE FROM 주문\nWHERE 주문일자 = '2019-05-22';             -- 예제 7-52\n\nDELETE FROM 주문\nWHERE 주문고객 IN (SELECT 고객아이디\n                   FROM 고객\n                   WHERE 고객이름 = '정소화');   -- 예제 7-53\n\nDELETE FROM 주문;                           -- 예제 7-54",
          "lang": "sql"
        },
        {
          "type": "table",
          "caption": "p.103 — 기출 정답 포인트",
          "headers": [
            "",
            "DELETE FROM 주문;",
            "DROP TABLE 주문;"
          ],
          "rows": [
            [
              "분류",
              "DML",
              "DDL"
            ],
            [
              "지우는 것",
              "모든 행(내용)",
              "테이블 자체(구조 + 내용)"
            ],
            [
              "실행 후",
              "빈 테이블이 남음",
              "테이블이 없어짐"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "WHERE 절이 들어가는 곳(SELECT·UPDATE·DELETE)에는 모두 부속 질의문을 쓸 수 있다고 이해하면 됨 (교수님)"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "CRUD와 SQL 명령어의 짝으로 옳지 않은 것은?",
      "choices": [
        "Create — INSERT",
        "Read — SELECT",
        "Update — ALTER",
        "Delete — DELETE"
      ],
      "answer": "Update — ALTER",
      "explanation": "CRUD의 Update(데이터 수정)는 UPDATE 문입니다. ALTER는 테이블 '구조'를 바꾸는 DDL이라 데이터 값을 고치지 않습니다.\n나머지: 생성 INSERT, 조회 SELECT, 삭제 DELETE — 모두 DML입니다.",
      "concept": "CRUD = Create(INSERT) · Read(SELECT) · Update(UPDATE) · Delete(DELETE) — 모두 DML (p.90 설명)\nDDL(CREATE·ALTER·DROP)은 구조, DML은 내용",
      "id": "DB.3-030ff8",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "INSERT INTO 고객(고객아이디, 고객이름, 등급)\nVALUES ('kiwi', '이키위', 'silver');\n\nSELECT 나이, 직업, 적립금 FROM 고객 WHERE 고객아이디 = 'kiwi';",
      "prompt": "고객 테이블은 '적립금 INT DEFAULT 0'으로 정의되어 있다. SELECT 결과는? (나이 | 직업 | 적립금)",
      "choices": [
        "NULL | NULL | NULL",
        "NULL | NULL | 0",
        "0 | NULL | 0",
        "오류 발생"
      ],
      "answer": "NULL | NULL | 0",
      "explanation": "속성 리스트에 없는 속성은 기본적으로 NULL이 들어갑니다 → 나이 NULL, 직업 NULL.\n하지만 적립금은 CREATE TABLE에서 DEFAULT 0으로 정의했기 때문에 값을 안 넣으면 NULL이 아니라 기본값 0이 들어갑니다.\n고객이름·등급은 NOT NULL인데 넣었으므로 오류도 없습니다.",
      "concept": "INSERT에서 빠진 속성 → DEFAULT가 있으면 기본값, 없으면 NULL\nNOT NULL인데 빠지면 오류\n(중간 범위 CREATE TABLE의 DEFAULT와 연결)",
      "id": "DB.3-526a93",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "type": "fill",
      "code": "UPDATE 제품\n(   ) 단가 = 3000\nWHERE 제품번호 = 'p04';",
      "prompt": "(기출) 괄호 안에 들어갈 키워드는?",
      "answer": "SET",
      "explanation": "UPDATE 테이블 SET 속성 = 값 WHERE 조건. SET 다음에 '어떤 속성을 어떻게 바꿀지'가 옵니다. 교수님이 기출을 풀며 '이건 외우면 좋겠다, 기말고사에도 무난한 SQL이 포함될 수 있다'고 하신 부분입니다.",
      "concept": "UPDATE 테이블_이름\nSET 속성1 = 값1, 속성2 = 값2\n[WHERE 조건]; (p.96)\nINSERT는 VALUES, UPDATE는 SET",
      "id": "DB.3-71bc0c",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "type": "tf",
      "prompt": "UPDATE 문에서 WHERE 절을 생략하면 아무 투플도 수정되지 않는다.",
      "answer": false,
      "explanation": "반대입니다. WHERE를 생략하면 '조건 없이 전부'가 되어 테이블의 모든 투플이 수정됩니다(예제 7-50 단가 10% 인상처럼). DELETE도 마찬가지로 WHERE가 없으면 모든 투플이 삭제됩니다.",
      "concept": "UPDATE·DELETE의 WHERE 생략 = 모든 투플 대상 (p.96, 100)\n실무에서 가장 위험한 실수 중 하나",
      "id": "DB.3-116166",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "(기출) DELETE 명령에 대한 설명으로 틀린 것은?",
      "choices": [
        "테이블의 행을 삭제할 때 사용한다",
        "WHERE 조건이 없는 DELETE는 DROP TABLE과 같은 결과를 낸다",
        "WHERE 절에 부속 질의문을 사용할 수 있다",
        "DML에 속하는 명령이다"
      ],
      "answer": "WHERE 조건이 없는 DELETE는 DROP TABLE과 같은 결과를 낸다",
      "explanation": "교수님 설명: WHERE 조건이 없는 DELETE는 투플만 다 삭제되고 테이블(껍데기)은 남습니다. DROP TABLE은 내용과 껍데기가 같이 사라져 테이블 자체가 없어집니다. 그래서 결과가 다릅니다.",
      "concept": "DELETE FROM 테이블; (DML) → 빈 테이블 남음\nDROP TABLE 테이블; (DDL) → 테이블 자체 삭제\n(녹음 C 기출 풀이, p.103)",
      "id": "DB.3-8ae1be",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "고객 peach의 직업 값만 지우고(NULL로) 고객 정보는 남기고 싶다. 알맞은 SQL은?",
      "choices": [
        "DELETE 직업 FROM 고객 WHERE 고객아이디 = 'peach';",
        "DELETE FROM 고객 WHERE 고객아이디 = 'peach';",
        "UPDATE 고객 SET 직업 = NULL WHERE 고객아이디 = 'peach';",
        "ALTER TABLE 고객 DROP COLUMN 직업;"
      ],
      "answer": "UPDATE 고객 SET 직업 = NULL WHERE 고객아이디 = 'peach';",
      "explanation": "DELETE는 항상 '행 전체'를 지우므로 속성 하나만 지울 수 없습니다(DELETE FROM … 은 peach 고객 자체가 사라짐). 값 하나를 비우는 것은 '수정'이므로 UPDATE … SET 직업 = NULL.\nALTER TABLE … DROP COLUMN은 모든 고객의 직업 속성(열) 자체를 없애는 DDL입니다.",
      "concept": "행 삭제 = DELETE / 값 수정(비우기 포함) = UPDATE / 열 삭제 = ALTER TABLE DROP COLUMN\n(교수님: 속성값 하나를 NULL로 바꾸는 건 DELETE가 아니라 UPDATE)",
      "id": "DB.3-326551",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "type": "fill",
      "code": "INSERT INTO 고객(고객아이디, 고객이름, 나이, 등급, 직업, 적립금)\n________ ('strawberry', '최유경', 30, 'vip', '공무원', 100);",
      "prompt": "[예제 7-47 재구성] 빈칸에 들어갈 키워드는?",
      "answer": "VALUES",
      "explanation": "INSERT INTO 테이블(속성 리스트) 다음에 VALUES (값 리스트)가 옵니다. 값은 속성 리스트와 같은 순서로 일대일 대응합니다.",
      "concept": "INSERT INTO … VALUES … / UPDATE … SET … / DELETE FROM … — 세 문장의 짝 키워드를 묶어서 외우기",
      "id": "DB.3-298a99",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "[p.92 재구성] INSERT INTO 고객 VALUES (…); 처럼 속성 리스트를 생략하면 값은 어떤 순서로 들어갈까?",
      "choices": [
        "알파벳(가나다) 순서",
        "테이블을 정의할 때(CREATE TABLE) 지정한 속성 순서",
        "기본키부터 거꾸로",
        "DBMS가 알아서 맞는 자리에"
      ],
      "answer": "테이블을 정의할 때(CREATE TABLE) 지정한 속성 순서",
      "explanation": "속성 리스트를 생략하면 '모든 속성에, 정의된 순서대로' 넣겠다는 뜻입니다. 고객은 고객아이디, 고객이름, 나이, 등급, 직업, 적립금 순서로 정의되어 있으므로 VALUES도 그 순서여야 합니다. DBMS는 값의 의미를 보고 자리를 찾아 주지 않습니다.",
      "concept": "속성 리스트를 생략하면 테이블을 정의할 때 지정한 속성의 순서대로 값이 삽입됨 (p.90)",
      "id": "DB.3-f7f953",
      "lang": "sql"
    },
    {
      "type": "order",
      "prompt": "[p.95 재구성] 한빛제과 제품의 제품명·재고량·단가를 한빛제품 테이블에 삽입하도록 줄을 순서대로 놓으세요.",
      "lines": [
        "INSERT",
        "INTO 한빛제품(제품명, 재고량, 단가)",
        "SELECT 제품명, 재고량, 단가",
        "FROM 제품",
        "WHERE 제조업체 = '한빛제과';"
      ],
      "explanation": "INSERT INTO 대상 테이블(속성들) 다음에 VALUES 대신 SELECT 문이 통째로 옵니다. SELECT → FROM → WHERE 순서로 '어디서 무엇을 가져올지'를 씁니다.",
      "concept": "INSERT INTO 테이블(속성_리스트)\nSELECT 문;  — 부속 질의문을 이용한 삽입 (p.95)",
      "id": "DB.3-340fc6",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "UPDATE 제품\nSET 단가 = 단가 * 1.1;\n\nSELECT 단가 FROM 제품 WHERE 제품번호 = 'p05';",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "prompt": "[예제 7-50 재구성] 얼큰라면(p05, 원래 단가 1200)의 수정 후 단가는?",
      "choices": [
        "1200",
        "1210",
        "1320",
        "1320.1"
      ],
      "answer": "1320",
      "explanation": "오른쪽의 단가는 '수정 전 값'입니다. 1200 × 1.1 = 1320. WHERE가 없으니 7개 제품 모두 각자의 단가 × 1.1로 바뀝니다.\n1210은 단가 + 10, 1200은 수정이 안 된 경우입니다.",
      "concept": "SET 속성 = 속성 * 1.1 — 각 행의 현재 값으로 계산해서 덮어씀 (p.98)",
      "id": "DB.3-0f3e4b",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "다음 SQL을 실행하면 몇 개의 투플이 수정될까?",
      "code": "UPDATE 제품\nSET 단가 = 단가 * 1.1\nWHERE 제조업체 = '한빛제과';",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "choices": [
        "1개",
        "3개",
        "7개",
        "0개"
      ],
      "answer": "3개",
      "explanation": "WHERE 조건을 만족하는 투플만 수정됩니다. 한빛제과 제품은 p03 쿵떡파이, p04 맛난초콜릿, p07 달콤비스킷 3개입니다. WHERE가 없었다면 7개 전부입니다.",
      "concept": "UPDATE 대상 = WHERE를 만족하는 행 (SELECT의 WHERE와 똑같이 읽으면 됨)",
      "id": "DB.3-04b0a7",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "UPDATE 주문\nSET 수량 = 5\nWHERE 주문고객 IN (SELECT 고객아이디\n                   FROM 고객\n                   WHERE 고객이름 = '정소화');\n\nSELECT 주문번호, 수량 FROM 주문 WHERE 주문고객 = 'apple';",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        },
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "prompt": "[예제 7-51 재구성] 마지막 SELECT의 결과는?",
      "choices": [
        "o01 | 10\no07 | 22",
        "o01 | 5\no07 | 5",
        "o01 | 5\no07 | 22",
        "(결과 없음 — 0행)"
      ],
      "answer": "o01 | 5\no07 | 5",
      "explanation": "하위 질의문: 정소화의 고객아이디 = apple. 주 질의문: 주문고객이 apple인 주문(o01, o07)의 수량을 모두 5로 바꿉니다. 그래서 두 행 모두 5가 됩니다.\n원래 값(10, 22)이 그대로인 보기는 UPDATE가 반영되지 않은 경우입니다. UPDATE는 DB에 영구 반영됩니다.",
      "concept": "부속 질의문을 이용한 UPDATE (p.99)\nWHERE 주문고객 IN (…) → 해당하는 모든 행이 수정됨",
      "id": "DB.3-489310",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "DELETE FROM 주문\nWHERE 주문고객 IN (SELECT 고객아이디\n                   FROM 고객\n                   WHERE 고객이름 = '정소화');\n\nSELECT COUNT(*) FROM 주문;",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        },
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "prompt": "[예제 7-53 재구성] 원래 주문은 10건이다. 마지막 SELECT의 결과는?",
      "choices": [
        "10",
        "9",
        "8",
        "0"
      ],
      "answer": "8",
      "explanation": "정소화(apple)의 주문은 o01, o07 두 건 → 삭제 후 10 − 2 = 8건.\nDELETE는 조건을 만족하는 행을 모두 지웁니다(한 건만 지우는 게 아님).",
      "concept": "DELETE 대상 = WHERE를 만족하는 모든 행 (p.102)",
      "id": "DB.3-3fd079",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "DELETE FROM 주문;\n\nSELECT * FROM 주문;",
      "prompt": "[예제 7-54 재구성] 두 번째 SELECT를 실행하면?",
      "choices": [
        "주문 테이블이 존재하지 않는다는 오류",
        "속성 이름만 있고 행은 0개인 빈 결과",
        "원래 10건이 그대로 나온다",
        "NULL로 채워진 10행"
      ],
      "answer": "속성 이름만 있고 행은 0개인 빈 결과",
      "explanation": "WHERE 없는 DELETE는 모든 투플만 지우고 테이블 구조는 남깁니다. 그래서 SELECT는 정상 실행되고, 열 이름만 있는 빈 결과가 나옵니다(슬라이드 p.103 결과 테이블 그림).\n'테이블이 존재하지 않는다'는 오류는 DROP TABLE 주문 뒤에 SELECT했을 때 납니다.",
      "concept": "DELETE FROM 주문; → 빈 테이블이 남음, DROP TABLE과는 다름 (p.103)",
      "id": "DB.3-24699f",
      "tables": [
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "type": "order",
      "prompt": "[예제 7-49 재구성] 'p03 제품의 제품명을 통큰파이로 수정'하도록 줄을 순서대로 놓으세요.",
      "lines": [
        "UPDATE 제품",
        "SET 제품명 = '통큰파이'",
        "WHERE 제품번호 = 'p03';"
      ],
      "explanation": "UPDATE(어느 테이블) → SET(어떻게 바꿀지) → WHERE(어느 행). SELECT와 달리 FROM이 없고, 테이블 이름은 UPDATE 바로 뒤에 씁니다.",
      "concept": "UPDATE 테이블 SET 속성 = 값 [WHERE 조건]; (p.96)",
      "id": "DB.3-bf0b87",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "lang": "sql"
    },
    {
      "prompt": "[예제 7-47] 판매 데이터베이스의 고객 테이블에 고객아이디가 strawberry, 고객이름이 최유경, 나이가 30세, 등급이 vip, 직업이 공무원, 적립금이 100원인 새로운 고객의 정보를 삽입해보자.",
      "answer": "INSERT INTO 고객(고객아이디, 고객이름, 나이, 등급, 직업, 적립금)\nVALUES ('strawberry', '최유경', 30, 'vip', '공무원', 100);",
      "verify": "SELECT * FROM 고객",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "distractors": [
        "SET",
        "INTO"
      ],
      "explanation": "INSERT INTO 테이블(속성 리스트) VALUES (값 리스트). 속성과 값은 같은 순서로 일대일 대응해야 합니다.\n문자 값(strawberry, 최유경, vip, 공무원)은 작은따옴표, 숫자(30, 100)는 따옴표 없이 씁니다. 실행 후 고객 테이블이 8행이 되면 정답입니다.\n모든 속성에 값을 넣으므로 속성 리스트를 생략한 INSERT INTO 고객 VALUES (...)도 같은 결과라 정답 처리됩니다.",
      "concept": "INSERT INTO 테이블(속성1, 속성2, …) VALUES (값1, 값2, …);\n속성 순서는 자유 — 단, VALUES도 같은 순서로 (p.90~91)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "고객",
        "(",
        "고객아이디,",
        "고객이름,",
        "나이,",
        "등급,",
        "직업,",
        "적립금",
        ")",
        "VALUES",
        "(",
        "'strawberry',",
        "'최유경',",
        "30,",
        "'vip',",
        "'공무원',",
        "100",
        ");"
      ],
      "id": "DB.3-7ed03a"
    },
    {
      "prompt": "[p.92] 예제 7-47과 같은 고객(strawberry, 최유경, 30, vip, 공무원, 100)을 이번에는 속성 리스트를 생략하고 삽입해보자.",
      "answer": "INSERT INTO 고객\nVALUES ('strawberry', '최유경', 30, 'vip', '공무원', 100);",
      "verify": "SELECT * FROM 고객",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "distractors": [
        "(고객아이디,",
        "SET"
      ],
      "explanation": "속성 리스트를 생략하면 '모든 속성에 값을 넣겠다'는 뜻이고, 값은 CREATE TABLE에서 정의한 속성 순서(고객아이디, 고객이름, 나이, 등급, 직업, 적립금)대로 들어갑니다.\n그래서 VALUES의 순서를 테이블 정의와 정확히 맞춰야 합니다. 순서를 바꾸면 다른 속성에 엉뚱한 값이 들어갑니다.",
      "concept": "속성 리스트 생략 → 테이블 정의 순서대로 모든 속성에 대입 (p.90, 92)\n값의 개수도 속성 개수와 같아야 함",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "고객",
        "VALUES",
        "(",
        "'strawberry',",
        "'최유경',",
        "30,",
        "'vip',",
        "'공무원',",
        "100",
        ");"
      ],
      "id": "DB.3-2ea3e7"
    },
    {
      "prompt": "[예제 7-48] 판매 데이터베이스의 고객 테이블에 고객아이디가 tomato, 고객이름이 정은심, 나이가 36세, 등급이 gold, 적립금은 4,000원이고, 직업은 아직 모르는 새로운 고객의 정보를 삽입해보자.",
      "answer": "INSERT INTO 고객(고객아이디, 고객이름, 나이, 등급, 적립금)\nVALUES ('tomato', '정은심', 36, 'gold', 4000);",
      "verify": "SELECT * FROM 고객",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "distractors": [
        "직업,",
        "'NULL'"
      ],
      "explanation": "직업을 모르므로 속성 리스트에서 직업을 빼고 나머지 5개만 씁니다. 리스트에 없는 직업에는 NULL이 들어갑니다.\n직업 자리에 NULL을 명시한 INSERT INTO 고객 VALUES ('tomato', '정은심', 36, 'gold', NULL, 4000)도 같은 결과라 정답입니다(p.94).\n주의: 'NULL'처럼 따옴표로 감싸면 NULL이 아니라 'NULL'이라는 4글자 문자열이 들어갑니다.",
      "concept": "속성 리스트에서 빠진 속성 → NULL (p.93)\nNOT NULL 속성은 빼면 오류\nNULL은 따옴표 없이 NULL",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "고객",
        "(",
        "고객아이디,",
        "고객이름,",
        "나이,",
        "등급,",
        "적립금",
        ")",
        "VALUES",
        "(",
        "'tomato',",
        "'정은심',",
        "36,",
        "'gold',",
        "4000",
        ");"
      ],
      "id": "DB.3-f46276"
    },
    {
      "prompt": "[p.94] 예제 7-48의 고객(tomato, 정은심, 36, gold, 직업 모름, 4000)을 속성 리스트를 생략하고 삽입해보자.",
      "answer": "INSERT INTO 고객\nVALUES ('tomato', '정은심', 36, 'gold', NULL, 4000);",
      "verify": "SELECT * FROM 고객",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        }
      ],
      "mustInclude": [
        "NULL"
      ],
      "distractors": [
        "'NULL'",
        "''"
      ],
      "explanation": "속성 리스트를 생략하면 값 6개를 테이블 정의 순서대로 모두 써야 합니다. 직업은 5번째 자리이므로 거기에 NULL을 써서 자릿수를 채웁니다(교수님: 'NULL로 자릿수를 채운다').\n빈 문자열 ''이나 'NULL'은 NULL이 아닌 '값'이라 틀립니다.",
      "concept": "리스트 생략 시 빈 값은 NULL로 자리 채우기\nNULL ≠ '' ≠ 'NULL'",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "고객",
        "VALUES",
        "(",
        "'tomato',",
        "'정은심',",
        "36,",
        "'gold',",
        "NULL,",
        "4000",
        ");"
      ],
      "id": "DB.3-fdf91e"
    },
    {
      "prompt": "[p.95] 한빛제과에서 제조한 제품의 제품명, 재고량, 단가를 제품 테이블에서 검색하여 한빛제품 테이블에 삽입해보자.\n(한빛제품 테이블은 제품명, 재고량, 단가 속성으로 이미 만들어져 있음)",
      "answer": "INSERT INTO 한빛제품(제품명, 재고량, 단가)\nSELECT 제품명, 재고량, 단가\nFROM 제품\nWHERE 제조업체 = '한빛제과';",
      "setupExtra": "CREATE TABLE 한빛제품 (제품명 VARCHAR(20), 재고량 INT, 단가 INT);",
      "verify": "SELECT * FROM 한빛제품",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "distractors": [
        "VALUES",
        "(SELECT"
      ],
      "explanation": "VALUES (…) 대신 SELECT 문을 쓰면, 검색 결과의 모든 행이 한 번에 삽입됩니다. 한빛제과 제품 3개(쿵떡파이, 맛난초콜릿, 달콤비스킷)가 한빛제품 테이블에 들어갑니다.\nINSERT의 속성 리스트(제품명, 재고량, 단가)와 SELECT의 속성 리스트 순서가 같아야 제자리에 들어갑니다. 이때 SELECT는 괄호로 감싸지 않습니다.",
      "concept": "부속 질의문을 이용한 삽입 (p.95)\nINSERT INTO 테이블(속성_리스트)\nSELECT 문;\nVALUES는 쓰지 않음, 여러 행을 한 번에 삽입",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "한빛제품",
        "(",
        "제품명,",
        "재고량,",
        "단가",
        ")",
        "SELECT",
        "제품명,",
        "재고량,",
        "단가",
        "FROM",
        "제품",
        "WHERE",
        "제조업체",
        "=",
        "'한빛제과';"
      ],
      "id": "DB.3-a49207"
    },
    {
      "prompt": "[예제 7-49] 제품 테이블에서 제품번호가 p03인 제품의 제품명을 통큰파이로 수정해보자.",
      "answer": "UPDATE 제품\nSET 제품명 = '통큰파이'\nWHERE 제품번호 = 'p03';",
      "verify": "SELECT * FROM 제품",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "distractors": [
        "INTO",
        "VALUES"
      ],
      "explanation": "수정할 테이블 → UPDATE 제품, 어떻게 → SET 제품명 = '통큰파이', 어느 행 → WHERE 제품번호 = 'p03'.\nWHERE를 빼먹으면 7개 제품의 이름이 전부 통큰파이가 됩니다. p03(쿵떡파이)만 바뀌면 정답입니다.",
      "concept": "WHERE 절의 조건을 만족하는 투플만 수정, WHERE 생략 시 모든 투플 수정 (p.96~97)\nUPDATE 결과는 DB에 영구 반영",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "UPDATE",
        "제품",
        "SET",
        "제품명",
        "=",
        "'통큰파이'",
        "WHERE",
        "제품번호",
        "=",
        "'p03';"
      ],
      "id": "DB.3-011541"
    },
    {
      "prompt": "[예제 7-50] 제품 테이블에 있는 모든 제품의 단가를 10% 인상해보자.",
      "answer": "UPDATE 제품\nSET 단가 = 단가 * 1.1;",
      "verify": "SELECT * FROM 제품",
      "tables": [
        {
          "caption": "제품",
          "headers": [
            "제품번호",
            "제품명",
            "재고량",
            "단가",
            "제조업체"
          ],
          "rows": [
            [
              "p01",
              "그냥만두",
              5000,
              4500,
              "대한식품"
            ],
            [
              "p02",
              "매운쫄면",
              2500,
              5500,
              "민국푸드"
            ],
            [
              "p03",
              "쿵떡파이",
              3600,
              2600,
              "한빛제과"
            ],
            [
              "p04",
              "맛난초콜릿",
              1250,
              2500,
              "한빛제과"
            ],
            [
              "p05",
              "얼큰라면",
              2200,
              1200,
              "대한식품"
            ],
            [
              "p06",
              "통통우동",
              1000,
              1550,
              "민국푸드"
            ],
            [
              "p07",
              "달콤비스킷",
              1650,
              1500,
              "한빛제과"
            ]
          ]
        }
      ],
      "distractors": [
        "WHERE",
        "+"
      ],
      "explanation": "'모든 제품' → WHERE 없이 전체 수정. 10% 인상 = 원래 단가 × 1.1이므로 SET 단가 = 단가 * 1.1.\n오른쪽의 단가는 '수정 전 값'을 뜻합니다. 그래서 4500 → 4950, 5500 → 6050처럼 각 행이 자기 값 기준으로 바뀝니다.\n단가 + 10은 10원 인상이라 틀립니다.",
      "concept": "SET 속성 = 산술식 — 현재 값을 이용해 계산 가능 (p.98)\n(중간 범위: SELECT의 산술식은 결과에만, UPDATE는 실제 데이터 변경)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "UPDATE",
        "제품",
        "SET",
        "단가",
        "=",
        "단가",
        "*",
        "1.1;"
      ],
      "id": "DB.3-abbc4d"
    },
    {
      "prompt": "[예제 7-51] 판매 데이터베이스에서 정소화 고객이 주문한 제품의 주문수량을 5개로 수정해보자. (부속 질의문 사용)",
      "answer": "UPDATE 주문\nSET 수량 = 5\nWHERE 주문고객 IN (SELECT 고객아이디\nFROM 고객\nWHERE 고객이름 = '정소화');",
      "verify": "SELECT * FROM 주문",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        },
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "mustInclude": [
        "(SELECT"
      ],
      "distractors": [
        "=",
        "주문제품"
      ],
      "explanation": "주문 테이블에는 고객 '이름'이 없고 '아이디'만 있습니다. 그래서 ① 하위: 정소화의 고객아이디 → apple ② 주: 주문고객이 그 값인 주문의 수량을 5로.\n교수님 설명처럼 정소화는 여러 번 주문할 수 있는 고객 기준의 조건이라 IN을 썼습니다(이 데이터에선 고객이름이 하나라 = 도 동작함). 결과: o01, o07의 수량이 5로 바뀜.",
      "concept": "WHERE에 부속 질의문을 쓰는 방법은 SELECT와 똑같음 (p.99)\n단일 행이면 =, 여러 행일 수 있으면 IN",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "UPDATE",
        "주문",
        "SET",
        "수량",
        "=",
        "5",
        "WHERE",
        "주문고객",
        "IN",
        "(",
        "SELECT",
        "고객아이디",
        "FROM",
        "고객",
        "WHERE",
        "고객이름",
        "=",
        "'정소화'",
        ");"
      ],
      "id": "DB.3-f260b3"
    },
    {
      "prompt": "[예제 7-52] 주문 테이블에서 주문일자가 2019년 5월 22일인 주문내역을 삭제해보자.",
      "answer": "DELETE FROM 주문\nWHERE 주문일자 = '2019-05-22';",
      "verify": "SELECT * FROM 주문",
      "tables": [
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "distractors": [
        "DROP",
        "SET"
      ],
      "explanation": "DELETE FROM 테이블 WHERE 조건. 날짜도 문자처럼 작은따옴표로 감쌉니다. 2019-05-22 주문은 o10(carrot) 하나 → 실행 후 주문이 9행이 되면 정답입니다.\nDELETE는 행 단위로 지우므로 SELECT처럼 속성을 고르지 않습니다(DELETE 주문일자 FROM … 같은 형태는 없음).",
      "concept": "DELETE FROM 테이블_이름 [WHERE 조건]; (p.100~101)\n삭제 단위는 항상 행. DELETE 결과는 SELECT로 따로 확인",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "DELETE FROM",
        "주문",
        "WHERE",
        "주문일자",
        "=",
        "'2019-05-22';"
      ],
      "id": "DB.3-3e263d"
    },
    {
      "prompt": "[예제 7-53] 판매 데이터베이스에서 정소화 고객이 주문한 내역을 주문 테이블에서 삭제해보자. (부속 질의문 사용)",
      "answer": "DELETE FROM 주문\nWHERE 주문고객 IN (SELECT 고객아이디\nFROM 고객\nWHERE 고객이름 = '정소화');",
      "verify": "SELECT * FROM 주문",
      "tables": [
        {
          "caption": "고객",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급",
            "직업",
            "적립금"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold",
              "학생",
              1000
            ],
            [
              "banana",
              "김선우",
              25,
              "vip",
              "간호사",
              2500
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold",
              "교사",
              4500
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver",
              "학생",
              0
            ],
            [
              "melon",
              "성원용",
              35,
              "gold",
              "회사원",
              5000
            ],
            [
              "peach",
              "오형준",
              null,
              "silver",
              "의사",
              300
            ],
            [
              "pear",
              "채광주",
              31,
              "silver",
              "회사원",
              500
            ]
          ]
        },
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "mustInclude": [
        "(SELECT"
      ],
      "distractors": [
        "=",
        "DROP"
      ],
      "explanation": "예제 7-51과 같은 구조입니다. 주문 테이블엔 이름이 없으므로 하위 질의문으로 정소화의 아이디(apple)를 구하고, 주문고객이 그 값인 행을 지웁니다 → o01, o07 삭제, 8행 남음.\nWHERE 주문고객 = '정소화'는 아이디와 이름을 비교하는 것이라 아무것도 지워지지 않습니다.",
      "concept": "부속 질의문을 이용한 DELETE (p.102)\n'WHERE가 들어가는 곳은 다 부속 질의문 사용 가능'",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "DELETE FROM",
        "주문",
        "WHERE",
        "주문고객",
        "IN",
        "(",
        "SELECT",
        "고객아이디",
        "FROM",
        "고객",
        "WHERE",
        "고객이름",
        "=",
        "'정소화'",
        ");"
      ],
      "id": "DB.3-2c5d9c"
    },
    {
      "prompt": "[예제 7-54] 판매 데이터베이스의 주문 테이블에 존재하는 모든 투플을 삭제해보자.",
      "answer": "DELETE FROM 주문;",
      "verify": "SELECT * FROM 주문",
      "tables": [
        {
          "caption": "주문 (배송지 생략)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ]
          ]
        }
      ],
      "distractors": [
        "DROP TABLE",
        "WHERE",
        "*"
      ],
      "explanation": "모든 투플 → WHERE 없이 DELETE FROM 주문. 실행 후 주문 테이블은 '빈 테이블'로 남습니다(구조와 제약조건은 그대로).\nDROP TABLE 주문은 테이블 자체를 없애므로 다른 명령입니다. DELETE * FROM 주문처럼 *를 쓰지 않습니다.",
      "concept": "WHERE 없는 DELETE → 빈 테이블이 남음, DROP TABLE과는 다름 (p.103)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "DELETE FROM",
        "주문;"
      ],
      "id": "DB.3-08a93a"
    }
  ]
};
