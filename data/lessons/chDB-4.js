// 자동 생성: /home/claude/db/pystreak_gen — SQL 결과는 sqlite로 실제 실행해 검증함
export default {
  "id": "DB.4",
  "chapterId": "DB",
  "title": "7장 SQL② — 뷰",
  "note": [
    {
      "title": "뷰란",
      "blocks": [
        {
          "type": "p",
          "text": "뷰(View)는 기본 테이블을 기반으로 만들어진 가상 테이블입니다. 데이터를 실제로 저장하지 않고 논리적으로만 존재하지만, 일반 테이블과 똑같은 방법으로 사용합니다 (p.3)."
        },
        {
          "type": "table",
          "caption": "",
          "headers": [
            "항목",
            "내용"
          ],
          "rows": [
            [
              "기본 테이블",
              "뷰를 만드는 데 기반이 되는 실제(물리적) 테이블"
            ],
            [
              "저장",
              "저장 공간을 차지하지 않음 (가상)"
            ],
            [
              "사용법",
              "일반 테이블과 같음 — 사용자는 뷰인지 모를 수 있음"
            ],
            [
              "뷰 위에 뷰",
              "다른 뷰를 기반으로 새 뷰도 가능"
            ],
            [
              "연산",
              "뷰에 대한 연산은 실제로 기본 테이블에 수행됨"
            ],
            [
              "검색 vs 변경",
              "검색(SELECT)은 자유, 삽입·수정·삭제는 제한적"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "p.4 '뷰의 창 역할': 같은 풍경(기본 테이블)도 어떤 창문(뷰)으로 보느냐에 따라 보이는 모습이 다름 → 3단계 구조의 외부 스키마를 정의하는 도구"
        }
      ]
    },
    {
      "title": "CREATE VIEW",
      "blocks": [
        {
          "type": "code",
          "code": "CREATE VIEW 뷰_이름[(속성_리스트)]\nAS SELECT 문\n[WITH CHECK OPTION];",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "속성 리스트를 생략하면 SELECT 절에 나열된 속성 이름을 그대로 사용",
            "AS 다음의 SELECT 문이 뷰의 정의 — ORDER BY는 사용 불가",
            "WITH CHECK OPTION: 뷰를 통해 삽입·수정할 때 SELECT 문의 조건을 만족해야만 적용"
          ]
        },
        {
          "type": "code",
          "code": "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이)\nAS SELECT 고객아이디, 고객이름, 나이\n   FROM 고객\n   WHERE 등급 = 'vip'\nWITH CHECK OPTION;                      -- 예제 7-55",
          "lang": "sql"
        },
        {
          "caption": "SELECT * FROM 우수고객; 결과",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이"
          ],
          "rows": [
            [
              "banana",
              "김선우",
              25
            ]
          ],
          "type": "table"
        },
        {
          "type": "p",
          "text": "우수고객 뷰가 생긴 뒤에는 vip가 아닌 고객 데이터를 이 뷰로 삽입하거나, 뷰의 조건을 위반하는 수정은 실행이 거부됩니다 (p.6)."
        },
        {
          "type": "warn",
          "text": "교수님은 WITH CHECK OPTION이 삽입·수정에 적용되고 '삭제는 해당 사항 없다'고 하셨는데, 슬라이드 p.6은 '수정 및 삭제 연산을 시도하면 실행을 거부'라고 적혀 있음 → 시험은 슬라이드 문장 기준이 안전"
        },
        {
          "type": "code",
          "code": "CREATE VIEW 업체별제품수(제조업체, 제품수)\nAS SELECT 제조업체, COUNT(*)\n   FROM 제품\n   GROUP BY 제조업체\nWITH CHECK OPTION;                      -- 예제 7-56",
          "lang": "sql"
        },
        {
          "type": "tip",
          "text": "제품수는 기본 테이블에 원래 있던 속성이 아니라 집계 함수로 새로 계산한 것이므로 뷰에서 새 이름을 정의 (p.8)"
        }
      ]
    },
    {
      "title": "뷰 활용 · 변경 제한",
      "blocks": [
        {
          "type": "code",
          "code": "SELECT * FROM 우수고객 WHERE 나이 >= 25;   -- 예제 7-57 (내부적으로는 기본 테이블에 대한 SELECT로 변환)",
          "lang": "sql"
        },
        {
          "type": "h",
          "text": "변경 불가능한 뷰의 특징 (p.10) ★"
        },
        {
          "type": "table",
          "caption": "",
          "headers": [
            "특징",
            "왜 안 되나"
          ],
          "rows": [
            [
              "기본 테이블의 기본키를 구성하는 속성이 없는 뷰",
              "삽입하면 기본키에 NULL → 개체 무결성 위반"
            ],
            [
              "집계 함수로 새로 계산된 내용을 포함한 뷰",
              "대표값 하나라 어느 행을 바꿀지 정할 수 없음"
            ],
            [
              "DISTINCT를 포함한 뷰",
              "합쳐진 값을 지우면 여러 행이 한꺼번에 영향"
            ],
            [
              "GROUP BY 절을 포함한 뷰",
              "그룹으로 합쳐진 대표값"
            ],
            [
              "여러 테이블을 조인한 뷰",
              "변경이 불가능한 경우가 많음"
            ]
          ]
        },
        {
          "type": "code",
          "code": "CREATE VIEW 제품1 AS SELECT 제품번호, 재고량, 제조업체 FROM 제품 WITH CHECK OPTION;  -- 기본키 O\nCREATE VIEW 제품2 AS SELECT 제품명, 재고량, 제조업체 FROM 제품 WITH CHECK OPTION;    -- 기본키 X",
          "lang": "sql"
        },
        {
          "type": "code",
          "code": "INSERT INTO 제품1 VALUES ('p08', 1000, '신선식품');    -- 예제 7-58 → 성공\nINSERT INTO 제품2 VALUES ('시원냉면', 1000, '신선식품');  -- 실패 (제품번호 = NULL)",
          "lang": "sql"
        },
        {
          "type": "p",
          "text": "제품1에 대한 삽입은 실제로 제품 테이블에 수행됩니다. 뷰에 없는 제품명·단가는 NULL로 들어갑니다 (p.14)."
        }
      ]
    },
    {
      "title": "장점 · DROP VIEW",
      "blocks": [
        {
          "type": "table",
          "caption": "",
          "headers": [
            "뷰의 장점 (p.16)",
            "설명"
          ],
          "rows": [
            [
              "질의문을 좀 더 쉽게 작성",
              "GROUP BY·집계·조인을 뷰로 미리 만들면 SELECT, FROM만으로 검색"
            ],
            [
              "데이터의 보안이 높아짐",
              "자신에게 제공된 뷰를 통해서만 데이터에 접근하도록 권한 설정 가능"
            ],
            [
              "데이터를 좀 더 편리하게 관리",
              "제공된 뷰와 관련 없는 내용은 신경 쓸 필요 없음"
            ]
          ]
        },
        {
          "type": "code",
          "code": "DROP VIEW 뷰_이름;\nDROP VIEW 우수고객;                     -- 예제 7-59",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "뷰를 삭제해도 기본 테이블은 영향을 받지 않음",
            "삭제할 뷰를 참조하는 제약조건이 있으면 뷰 삭제가 수행되지 않음 → 관련 제약조건을 먼저 삭제"
          ]
        },
        {
          "type": "warn",
          "text": "기출(3회 반복): '뷰에 대한 삽입·갱신·삭제 연산 시 제약사항이 없다' → 틀린 문장. 기출: 뷰의 장점이 아닌 것 = '뷰 자체로 인덱스를 가진다'"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "(기출) 뷰에 대한 설명으로 옳지 않은 것은?",
      "choices": [
        "뷰는 기본 테이블을 기반으로 만든 가상 테이블이다",
        "뷰를 기반으로 또 다른 뷰를 만들 수 있다",
        "뷰에 대한 삽입·갱신·삭제 연산 시 제약사항이 따르지 않는다",
        "뷰는 일반 테이블과 같은 방법으로 검색할 수 있다"
      ],
      "answer": "뷰에 대한 삽입·갱신·삭제 연산 시 제약사항이 따르지 않는다",
      "explanation": "교수님 설명: 반대로 쓴 문장입니다. 뷰를 읽는(SELECT) 것은 아무 제약이 없지만, 삽입·갱신·삭제는 제약이 따릅니다. 뷰에 대한 변경은 실제로 기본 테이블에 수행되므로, 일부 속성만 보이는 뷰를 고치면 모순(기본키 NULL 등)이 생길 수 있기 때문입니다.\n이 문장은 기출에서 3회 반복 출제되었습니다.",
      "concept": "뷰: 가상 테이블, 저장 공간 X, 뷰 위에 뷰 가능\n검색 = 자유 / 삽입·수정·삭제 = 제한적 (p.3, p.10)",
      "id": "DB.4-80d49a",
      "lang": "sql"
    },
    {
      "type": "tf",
      "prompt": "뷰는 기본 테이블의 데이터를 복사해서 별도의 저장 공간에 보관한다.",
      "answer": false,
      "explanation": "뷰는 데이터를 실제로 저장하지 않고 논리적으로만 존재하는 가상 테이블입니다. 뷰를 검색하면 그때 기본 테이블에서 내용을 가져와 보여 줍니다. 그래서 기본 테이블이 바뀌면 뷰에도 자동으로 반영됩니다.",
      "concept": "뷰 = 저장된 SELECT 문(정의)만 있음, 데이터는 기본 테이블에\n기본 테이블 변경 → 뷰 결과도 바뀜",
      "id": "DB.4-a8e45e",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "CREATE VIEW 문의 AS 다음 SELECT 문에서 사용할 수 없는 것은?",
      "choices": [
        "WHERE",
        "GROUP BY",
        "ORDER BY",
        "COUNT(*)"
      ],
      "answer": "ORDER BY",
      "explanation": "슬라이드 p.5: 'SELECT 문은 생성하려는 뷰의 정의를 표현하며 ORDER BY는 사용 불가'. 교수님 설명으로는 투플의 무순서성 때문에 뷰를 만들 때 정렬은 의미가 없어서 문법으로 막아 둔 것입니다. 정렬이 필요하면 뷰를 검색할 때 ORDER BY를 붙이면 됩니다.\nWHERE, GROUP BY, 집계 함수는 예제 7-55, 7-56에서 실제로 사용합니다.",
      "concept": "ORDER BY 사용 불가 두 곳: ① 하위 질의문 ② 뷰 정의(AS SELECT)\n둘 다 '결과를 다른 곳에서 쓰는' SELECT라 정렬이 의미 없음",
      "id": "DB.4-819a8c",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "[예제 7-55 재구성] WITH CHECK OPTION으로 만든 우수고객 뷰(등급 = 'vip')에 대해 실행이 거부되는 것은?",
      "code": "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이)\nAS SELECT 고객아이디, 고객이름, 나이\n   FROM 고객\n   WHERE 등급 = 'vip'\nWITH CHECK OPTION;",
      "choices": [
        "SELECT * FROM 우수고객;",
        "SELECT 고객이름 FROM 우수고객 WHERE 나이 >= 25;",
        "vip가 아닌 고객 데이터를 우수고객 뷰를 통해 삽입",
        "기본 테이블(고객)에 silver 고객을 직접 삽입"
      ],
      "answer": "vip가 아닌 고객 데이터를 우수고객 뷰를 통해 삽입",
      "explanation": "WITH CHECK OPTION은 뷰를 통해 삽입·수정할 때도 뷰 정의의 조건(등급 = 'vip')을 지키게 합니다. 그래서 vip가 아닌 고객을 우수고객 뷰로 넣으면 거부됩니다(p.6).\n뷰 검색(SELECT)은 제약이 없고, 기본 테이블 고객에 직접 넣는 것은 뷰와 관계없으므로 정상 실행됩니다.",
      "concept": "WITH CHECK OPTION = 뷰 조건을 위반하는 삽입·수정(슬라이드: 수정·삭제)을 거부\n뷰를 통한 변경에만 적용, 기본 테이블 직접 조작엔 영향 없음",
      "id": "DB.4-fd9df3",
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
      "prompt": "[p.7 재구성] 다음 두 SQL에 대한 설명으로 옳은 것은?",
      "code": "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이)\nAS SELECT 고객아이디, 고객이름, 나이 FROM 고객 WHERE 등급 = 'vip'\nWITH CHECK OPTION;\n\nCREATE VIEW 우수고객\nAS SELECT 고객아이디, 고객이름, 나이 FROM 고객 WHERE 등급 = 'vip'\nWITH CHECK OPTION;",
      "choices": [
        "두 번째는 속성 리스트가 없어서 오류가 난다",
        "두 SQL은 같은 뷰를 만든다",
        "두 번째 뷰는 모든 속성을 가진다",
        "첫 번째만 WITH CHECK OPTION이 적용된다"
      ],
      "answer": "두 SQL은 같은 뷰를 만든다",
      "explanation": "뷰의 속성 리스트를 생략하면 AS SELECT 절의 속성 이름(고객아이디, 고객이름, 나이)을 그대로 씁니다. 여기서는 둘이 같으므로 두 SQL은 같은 역할을 합니다(교수님: 기억하고 넘어가라).\n속성 리스트가 꼭 필요한 경우는 COUNT(*) 같은 계산식에 이름을 붙여야 할 때입니다(예제 7-56).",
      "concept": "CREATE VIEW 뷰이름[(속성_리스트)] — 생략 시 SELECT 절 속성 이름 사용 (p.5, 7)",
      "id": "DB.4-d01418",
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
      "prompt": "[예제 7-56 재구성] 업체별제품수 뷰를 만들 때 뷰 이름 뒤에 (제조업체, 제품수)를 써 준 이유는?",
      "code": "CREATE VIEW 업체별제품수(제조업체, 제품수)\nAS SELECT 제조업체, COUNT(*)\n   FROM 제품\n   GROUP BY 제조업체\nWITH CHECK OPTION;",
      "choices": [
        "GROUP BY를 쓰려면 속성 리스트가 반드시 필요해서",
        "COUNT(*)는 기본 테이블에 없던, 집계로 새로 계산한 값이라 이름을 정해 주려고",
        "WITH CHECK OPTION을 쓰려면 필요해서",
        "제조업체가 기본키라서"
      ],
      "answer": "COUNT(*)는 기본 테이블에 없던, 집계로 새로 계산한 값이라 이름을 정해 주려고",
      "explanation": "슬라이드 p.8: '제품수 속성은 기본 테이블인 제품 테이블에 원래 있던 속성이 아니라 집계 함수를 통해 새로 계산된 것이므로 View에서 새로운 이름을 정의함'. 이름을 안 주면 뷰 속성 이름이 COUNT(*)처럼 지저분하게 나옵니다.",
      "concept": "계산식·집계식을 뷰 속성으로 쓸 때는 뷰 속성 리스트로 이름 지정\n(또는 SELECT에서 AS로 이름을 붙여도 같은 효과)",
      "id": "DB.4-9663ae",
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
      "code": "SELECT * FROM 업체별제품수;",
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
      "prompt": "[예제 7-56 재구성] 업체별제품수 뷰를 검색한 결과는? (제조업체 | 제품수)",
      "choices": [
        "대한식품 | 2\n민국푸드 | 2\n한빛제과 | 3",
        "대한식품 | 4500\n민국푸드 | 5500\n한빛제과 | 2600",
        "한빛제과 | 3",
        "7"
      ],
      "answer": "대한식품 | 2\n민국푸드 | 2\n한빛제과 | 3",
      "explanation": "뷰를 검색하면 정의된 SELECT(제조업체별 COUNT(*))가 기본 테이블에서 실행된 결과가 나옵니다 → 대한식품 2, 민국푸드 2, 한빛제과 3.\n복잡한 GROUP BY 질의를 뷰로 한 번 정의해 두면 SELECT * FROM 업체별제품수 처럼 가장 단순한 SELECT로 쓸 수 있습니다.",
      "concept": "뷰 검색 = 뷰 정의의 SELECT가 기본 테이블에서 실행됨\n뷰의 장점 ① 질의문을 좀 더 쉽게 작성 (p.16)",
      "id": "DB.4-c9c8f6",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "다음 중 변경(삽입·수정·삭제)이 가능한 뷰는?",
      "choices": [
        "SELECT 등급, AVG(적립금) FROM 고객 GROUP BY 등급 으로 만든 뷰",
        "SELECT DISTINCT 직업 FROM 고객 으로 만든 뷰",
        "SELECT 고객아이디, 고객이름, 등급 FROM 고객 으로 만든 뷰",
        "SELECT 고객이름, 나이 FROM 고객 으로 만든 뷰"
      ],
      "answer": "SELECT 고객아이디, 고객이름, 등급 FROM 고객 으로 만든 뷰",
      "explanation": "변경 불가능한 뷰의 특징(p.10)을 하나씩 대입합니다.\n① GROUP BY + 집계 함수 → 불가\n② DISTINCT → 불가\n④ 기본키(고객아이디)가 없음 → 삽입 시 기본키 NULL → 불가\n③은 기본키를 포함하고 집계·DISTINCT·GROUP BY·조인이 없으므로 변경 가능한 뷰입니다.",
      "concept": "변경 불가능한 뷰 = ① 기본키 없음 ② 집계 함수 ③ DISTINCT ④ GROUP BY ⑤ 조인(대부분)\n이 특징이 없으면 변경 가능 — '불가능한 쪽'을 외우기 (교수님)",
      "id": "DB.4-adb3d1",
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
      "prompt": "[p.15 재구성] 제품2 뷰(제품명, 재고량, 제조업체)에 INSERT INTO 제품2 VALUES ('시원냉면', 1000, '신선식품'); 가 실패하는 이유는?",
      "choices": [
        "제품2에 WITH CHECK OPTION이 있어서",
        "제품2가 기본 테이블의 기본키(제품번호)를 포함하지 않아 제품번호에 NULL이 들어가게 되어서",
        "뷰에는 원래 INSERT를 할 수 없어서",
        "신선식품이라는 제조업체가 없어서"
      ],
      "answer": "제품2가 기본 테이블의 기본키(제품번호)를 포함하지 않아 제품번호에 NULL이 들어가게 되어서",
      "explanation": "뷰에 대한 삽입은 실제로 기본 테이블(제품)에 수행됩니다. 제품2에는 제품번호가 없으므로 새 투플의 제품번호가 NULL이 되는데, 기본키는 NULL을 허용하지 않아(개체 무결성) 실패합니다.\n반면 기본키를 포함한 제품1에는 같은 방식의 삽입이 성공합니다(예제 7-58). 그러니 '뷰에는 INSERT 불가'는 틀린 말입니다.",
      "concept": "기본키를 구성하는 속성이 포함되어 있지 않은 뷰 → 변경 불가 (p.10, 15)\n개체 무결성: 기본키는 NULL 불가",
      "id": "DB.4-917dea",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "INSERT INTO 제품1 VALUES ('p08', 1000, '신선식품');\n\nSELECT * FROM 제품 WHERE 제품번호 = 'p08';",
      "prompt": "[예제 7-58 재구성] 제품1 뷰(제품번호, 재고량, 제조업체)에 삽입한 뒤 기본 테이블 제품을 검색했다. 결과는?\n(제품번호 | 제품명 | 재고량 | 단가 | 제조업체)",
      "choices": [
        "(결과 없음 — 0행)",
        "p08 | NULL | 1000 | NULL | 신선식품",
        "p08 | 0 | 1000 | 0 | 신선식품",
        "오류 발생"
      ],
      "answer": "p08 | NULL | 1000 | NULL | 신선식품",
      "explanation": "제품1 뷰에 대한 삽입 연산은 실제로 기본 테이블인 제품 테이블에 수행됩니다(p.14). 그래서 제품 테이블을 검색하면 p08이 보입니다.\n뷰에 없던 제품명·단가는 값을 받지 못했으므로 NULL입니다(0이 아님).",
      "concept": "뷰에 대한 삽입·수정·삭제는 기본 테이블에 수행됨 → 결과적으로 기본 테이블이 변경 (p.10)\n뷰에 없는 속성 = NULL (DEFAULT가 있으면 기본값)",
      "id": "DB.4-68f1b5",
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
      "type": "mcq",
      "prompt": "(기출) 뷰의 장점이 아닌 것은?",
      "choices": [
        "질의문을 좀 더 쉽게 작성할 수 있다",
        "데이터의 보안이 높아진다",
        "뷰 자체로 인덱스를 가진다",
        "데이터를 좀 더 편리하게 관리할 수 있다"
      ],
      "answer": "뷰 자체로 인덱스를 가진다",
      "explanation": "뷰는 데이터를 저장하지 않는 가상 테이블이라 자체 인덱스를 가지지 않습니다. 교수님이 기출로 짚은 정답입니다.\n나머지 셋은 슬라이드 p.16의 뷰의 장점 세 가지 그대로입니다. 보안은 '뷰를 통해서만 접근하도록 권한 설정' → 속성 단위까지 세밀하게 숨길 수 있다는 뜻입니다.",
      "concept": "뷰의 장점 3가지 (p.16)\n① 질의문을 쉽게 작성 ② 보안이 높아짐 ③ 편리한 데이터 관리\n× 인덱스 보유, × 저장 공간 절약 목적 아님",
      "id": "DB.4-8f314f",
      "lang": "sql"
    },
    {
      "type": "tf",
      "prompt": "DROP VIEW 우수고객; 을 실행하면 우수고객 뷰의 기본 테이블인 고객 테이블의 vip 고객들도 함께 삭제된다.",
      "answer": false,
      "explanation": "뷰를 삭제해도 기본 테이블은 영향을 받지 않습니다(p.17). 뷰는 '보는 창'일 뿐이라 창을 없애도 풍경(기본 테이블의 데이터)은 그대로입니다.",
      "concept": "DROP VIEW 뷰_이름; (p.17~18)\n• 기본 테이블 영향 없음\n• 뷰를 참조하는 제약조건이 있으면 삭제 안 됨 → 제약조건 먼저 삭제",
      "id": "DB.4-96957c",
      "lang": "sql"
    },
    {
      "type": "order",
      "prompt": "[예제 7-55 재구성] 우수고객 뷰를 만드는 SQL이 되도록 줄을 순서대로 놓으세요.",
      "lines": [
        "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이)",
        "AS SELECT 고객아이디, 고객이름, 나이",
        "FROM 고객",
        "WHERE 등급 = 'vip'",
        "WITH CHECK OPTION;"
      ],
      "explanation": "CREATE VIEW 이름(속성들) → AS SELECT … FROM … WHERE … (뷰의 정의) → 맨 끝에 WITH CHECK OPTION. WITH CHECK OPTION은 SELECT 문 '뒤'에 붙는 뷰 옵션입니다.",
      "concept": "CREATE VIEW 뷰_이름[(속성_리스트)]\nAS SELECT 문\n[WITH CHECK OPTION]; (p.5)",
      "id": "DB.4-c6e850",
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
      "code": "________ 우수고객;",
      "prompt": "[예제 7-59 재구성] 우수고객 뷰를 삭제하는 SQL이 되도록 빈칸을 채우세요.",
      "answer": "DROP VIEW",
      "explanation": "테이블 삭제가 DROP TABLE이듯 뷰 삭제는 DROP VIEW 뷰이름; 입니다. DELETE는 행을 지우는 DML이라 뷰 자체를 없애지 못합니다.",
      "concept": "CREATE VIEW ↔ DROP VIEW / CREATE TABLE ↔ DROP TABLE",
      "id": "DB.4-6aa1b6",
      "lang": "sql"
    },
    {
      "prompt": "[예제 7-55] 고객 테이블에서 등급이 vip인 고객의 고객아이디, 고객이름, 나이로 구성된 뷰를 우수고객이라는 이름으로 생성해보자. (WITH CHECK OPTION 포함)",
      "answer": "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이)\nAS SELECT 고객아이디, 고객이름, 나이\nFROM 고객\nWHERE 등급 = 'vip'\nWITH CHECK OPTION;",
      "verify": "SELECT * FROM 우수고객",
      "checkColumns": true,
      "mustInclude": [
        "WITH CHECK OPTION"
      ],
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
        "ORDER BY",
        "TABLE"
      ],
      "explanation": "CREATE VIEW 우수고객(속성들) AS SELECT … 로 뷰를 정의합니다. WHERE 등급 = 'vip'로 vip 행이 '가로로' 골라지고, SELECT의 세 속성이 '세로로' 골라져 뷰 내용이 됩니다.\n마지막 WITH CHECK OPTION으로 이후 이 뷰를 통한 vip 아닌 고객의 삽입·수정을 막습니다. 뷰 이름 뒤 속성 리스트는 생략해도 같은 결과입니다(p.7).\n(채점: 만든 뷰를 SELECT * FROM 우수고객 으로 검색해 비교. 이 앱의 실행기(SQLite)는 WITH CHECK OPTION을 지원하지 않아 구문 포함 여부만 따로 확인)",
      "concept": "CREATE VIEW 뷰_이름[(속성_리스트)] AS SELECT 문 [WITH CHECK OPTION];\nAS SELECT 안에 ORDER BY 불가 (p.5~6)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "CREATE VIEW",
        "우수고객",
        "(",
        "고객아이디,",
        "고객이름,",
        "나이",
        ")",
        "AS",
        "SELECT",
        "고객아이디,",
        "고객이름,",
        "나이",
        "FROM",
        "고객",
        "WHERE",
        "등급",
        "=",
        "'vip'",
        "WITH CHECK OPTION;"
      ],
      "id": "DB.4-f399bf"
    },
    {
      "prompt": "[예제 7-56] 제품 테이블에서 제조업체별 제품수로 구성된 뷰를 업체별제품수라는 이름으로 생성해보자. (뷰의 속성 이름: 제조업체, 제품수 / WITH CHECK OPTION 포함)",
      "answer": "CREATE VIEW 업체별제품수(제조업체, 제품수)\nAS SELECT 제조업체, COUNT(*)\nFROM 제품\nGROUP BY 제조업체\nWITH CHECK OPTION;",
      "verify": "SELECT * FROM 업체별제품수",
      "checkColumns": true,
      "mustInclude": [
        "WITH CHECK OPTION"
      ],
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
        "HAVING",
        "SUM(*)"
      ],
      "explanation": "AS SELECT 부분은 DB.2에서 배운 GROUP BY + COUNT(*) 질의 그대로입니다. COUNT(*)는 새로 계산된 값이라 뷰 이름 뒤 (제조업체, 제품수)로 이름을 정해 줍니다. 이 문제는 열 이름까지 비교하므로 제품수 이름이 없으면 틀립니다.\n이 뷰는 GROUP BY와 집계 함수를 포함하므로 '변경 불가능한 뷰'입니다.",
      "concept": "집계식은 뷰 속성 리스트로 이름 지정 (p.8)\nGROUP BY·집계 포함 뷰 → 검색만 가능, 변경 불가",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "CREATE VIEW",
        "업체별제품수",
        "(",
        "제조업체,",
        "제품수",
        ")",
        "AS",
        "SELECT",
        "제조업체,",
        "COUNT(*)",
        "FROM",
        "제품",
        "GROUP BY",
        "제조업체",
        "WITH CHECK OPTION;"
      ],
      "id": "DB.4-95a1f9"
    },
    {
      "prompt": "[예제 7-57] 우수고객 뷰에서 나이가 25세 이상인 고객에 대한 모든 내용을 검색해보자.\n(우수고객 뷰는 이미 만들어져 있음)",
      "answer": "SELECT *\nFROM 우수고객\nWHERE 나이 >= 25;",
      "setupExtra": "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이) AS SELECT 고객아이디, 고객이름, 나이 FROM 고객 WHERE 등급 = 'vip';",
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
        "고객",
        ">"
      ],
      "explanation": "뷰는 일반 테이블과 같은 방법으로 검색합니다 → FROM 우수고객. 우수고객(vip)은 김선우(25) 한 명이고 25 '이상'이므로 결과에 나옵니다.\n이 SELECT는 내부적으로 기본 테이블에 대한 SELECT(고객 테이블에서 등급 = 'vip' AND 나이 >= 25)로 변환되어 수행됩니다(p.9).",
      "concept": "뷰 검색 = 일반 테이블 검색과 똑같음 (p.9)\n뷰 SELECT → 기본 테이블에 대한 SELECT로 변환되어 수행",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "SELECT",
        "*",
        "FROM",
        "우수고객",
        "WHERE",
        "나이",
        ">=",
        "25;"
      ],
      "id": "DB.4-051a2d"
    },
    {
      "prompt": "[p.11] 제품 테이블의 제품번호, 재고량, 제조업체로 구성된 뷰를 제품1이라는 이름으로 생성해보자. (WITH CHECK OPTION 포함)",
      "answer": "CREATE VIEW 제품1\nAS SELECT 제품번호, 재고량, 제조업체\nFROM 제품\nWITH CHECK OPTION;",
      "verify": "SELECT * FROM 제품1",
      "mustInclude": [
        "WITH CHECK OPTION"
      ],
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
        "제품명,",
        "WHERE"
      ],
      "explanation": "조건 없이 세 속성만 고른 뷰입니다. 뷰 속성 리스트를 생략했으므로 SELECT의 속성 이름이 그대로 뷰 속성이 됩니다.\n이 뷰는 기본키(제품번호)를 포함하므로 변경 가능한 뷰 → 다음 예제 7-58의 삽입이 성공합니다.",
      "concept": "기본키를 포함한 뷰 → 삽입 가능 (숨겨진 속성은 NULL로 채워짐)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "CREATE VIEW",
        "제품1",
        "AS",
        "SELECT",
        "제품번호,",
        "재고량,",
        "제조업체",
        "FROM",
        "제품",
        "WITH CHECK OPTION;"
      ],
      "id": "DB.4-05626e"
    },
    {
      "prompt": "[예제 7-58] 제품번호가 p08, 재고량이 1,000, 제조업체가 신선식품인 새로운 제품의 정보를 제품1 뷰에 삽입해보자.\n(제품1 뷰 = 제품번호, 재고량, 제조업체)",
      "answer": "INSERT INTO 제품1\nVALUES ('p08', 1000, '신선식품');",
      "setupExtra": "CREATE VIEW 제품1 AS SELECT 제품번호, 재고량, 제조업체 FROM 제품;\nCREATE TRIGGER 제품1_삽입 INSTEAD OF INSERT ON 제품1 BEGIN INSERT INTO 제품(제품번호, 재고량, 제조업체) VALUES (NEW.제품번호, NEW.재고량, NEW.제조업체); END;",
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
        "제품",
        "SET"
      ],
      "explanation": "뷰에도 일반 테이블처럼 INSERT INTO 뷰이름 VALUES (…)를 씁니다. 제품1의 속성 순서(제품번호, 재고량, 제조업체)대로 값을 넣습니다.\n삽입은 실제로 기본 테이블 제품에 수행되므로, 채점은 제품 테이블을 검색해 p08이 (제품명 NULL, 단가 NULL로) 들어갔는지 확인합니다.\n(이 앱의 SQLite 실행기는 뷰 삽입을 기본 테이블로 넘겨 주는 장치를 미리 만들어 두었습니다 — 교재 DBMS의 동작과 같은 결과)",
      "concept": "제품1 뷰에 대한 삽입 연산은 실제로 기본 테이블인 제품 테이블에 수행된다 (p.14)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "INSERT INTO",
        "제품1",
        "VALUES",
        "(",
        "'p08',",
        "1000,",
        "'신선식품'",
        ");"
      ],
      "id": "DB.4-d34164"
    },
    {
      "prompt": "[예제 7-59] 우수고객 뷰를 삭제해보자. (우수고객 뷰는 이미 만들어져 있음)",
      "answer": "DROP VIEW 우수고객;",
      "setupExtra": "CREATE VIEW 우수고객(고객아이디, 고객이름, 나이) AS SELECT 고객아이디, 고객이름, 나이 FROM 고객 WHERE 등급 = 'vip';",
      "verify": "SELECT name FROM sqlite_master WHERE type = 'view'",
      "distractors": [
        "DELETE",
        "TABLE"
      ],
      "explanation": "DROP VIEW 뷰이름; 으로 뷰를 지웁니다. 기본 테이블 고객은 그대로 남습니다.\n(채점: 실행 후 남아 있는 뷰 목록이 비어 있는지 확인)",
      "concept": "DROP VIEW 뷰_이름; — 기본 테이블 영향 없음, 뷰를 참조하는 제약조건이 있으면 먼저 삭제 (p.17~18)",
      "type": "code",
      "lang": "sql",
      "blocks": [
        "DROP VIEW",
        "우수고객;"
      ],
      "id": "DB.4-2d972f"
    }
  ]
};
