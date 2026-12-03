// 자동 생성: /home/claude/db/pystreak_gen — SQL 결과는 sqlite로 실제 실행해 검증함
export default {
  "id": "DB.1",
  "chapterId": "DB",
  "title": "중간고사 범위 — SQL 기초 핵심",
  "note": [
    {
      "title": "SQL 한눈에 + 판매 DB",
      "blocks": [
        {
          "type": "p",
          "text": "SQL은 관계 데이터베이스를 다루는 표준 질의어입니다. '어떻게 찾을지'는 쓰지 않고 '무엇을 원하는지'만 쓰면 DBMS가 알아서 처리하는 비절차적 언어입니다 (슬라이드 p.3)."
        },
        {
          "type": "table",
          "caption": "SQL의 세 분류",
          "headers": [
            "분류",
            "명령어",
            "하는 일"
          ],
          "rows": [
            [
              "DDL (데이터 정의어)",
              "CREATE · ALTER · DROP",
              "테이블(틀)을 만들고·고치고·지움"
            ],
            [
              "DML (데이터 조작어)",
              "SELECT · INSERT · UPDATE · DELETE",
              "데이터를 검색·삽입·수정·삭제"
            ],
            [
              "DCL (데이터 제어어)",
              "GRANT · REVOKE",
              "권한 부여·취소 (11장)"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "비유: DDL = 엑셀 시트의 열 제목과 규칙 만들기, DML = 그 시트에 행을 넣고·찾고·고치고·지우기"
        },
        {
          "type": "h",
          "text": "판매 데이터베이스 — 7장 예제와 문제가 전부 이 세 테이블"
        },
        {
          "caption": "고객 테이블",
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
          ],
          "type": "table"
        },
        {
          "caption": "제품 테이블",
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
          ],
          "type": "table"
        },
        {
          "caption": "주문 테이블",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량",
            "배송지",
            "주문일자"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10,
              "서울시 마포구",
              "2019-01-01"
            ],
            [
              "o02",
              "melon",
              "p01",
              5,
              "인천시 계양구",
              "2019-01-10"
            ],
            [
              "o03",
              "banana",
              "p06",
              45,
              "경기도 부천시",
              "2019-01-11"
            ],
            [
              "o04",
              "carrot",
              "p02",
              8,
              "부산시 금정구",
              "2019-02-01"
            ],
            [
              "o05",
              "melon",
              "p06",
              36,
              "경기도 용인시",
              "2019-02-20"
            ],
            [
              "o06",
              "banana",
              "p01",
              19,
              "충청북도 보은군",
              "2019-03-02"
            ],
            [
              "o07",
              "apple",
              "p03",
              22,
              "서울시 영등포구",
              "2019-03-15"
            ],
            [
              "o08",
              "pear",
              "p02",
              50,
              "강원도 춘천시",
              "2019-04-10"
            ],
            [
              "o09",
              "banana",
              "p04",
              15,
              "전라남도 목포시",
              "2019-04-11"
            ],
            [
              "o10",
              "carrot",
              "p03",
              20,
              "경기도 안양시",
              "2019-05-22"
            ]
          ],
          "type": "table"
        },
        {
          "type": "tip",
          "text": "주문.주문고객 → 고객.고객아이디, 주문.주문제품 → 제품.제품번호 (외래키). 이 연결이 기말고사 '조인'의 핵심입니다."
        },
        {
          "type": "h",
          "text": "문법 기본 규칙"
        },
        {
          "type": "list",
          "items": [
            "문장 끝에 세미콜론(;)",
            "키워드는 대소문자 구분 X (select = SELECT)",
            "문자·날짜 값은 작은따옴표: '한빛제과', '2019-03-15'",
            "숫자는 따옴표 없이: 수량 >= 15",
            "문법 설명의 [ ] = 생략 가능한 부분 (실제로 [ ]를 쓰지는 않음)"
          ]
        }
      ]
    },
    {
      "title": "CREATE TABLE",
      "blocks": [
        {
          "type": "p",
          "text": "테이블을 만들 때 정하는 다섯 가지: ① 속성과 타입 ② 기본키 ③ 대체키 ④ 외래키 ⑤ 제약조건 (p.10~11)."
        },
        {
          "type": "code",
          "code": "CREATE TABLE 테이블이름 (\n  속성이름 데이터타입 [NOT NULL] [DEFAULT 기본값],\n  [PRIMARY KEY (속성리스트)],\n  [UNIQUE (속성리스트)],\n  [FOREIGN KEY (속성리스트) REFERENCES 테이블이름(속성리스트)]\n     [ON DELETE 옵션] [ON UPDATE 옵션],\n  [CONSTRAINT 이름] [CHECK (조건)]\n);",
          "lang": "sql"
        },
        {
          "type": "tip",
          "text": "각 줄은 쉼표(,)로 구분, 마지막 줄 뒤에는 쉼표 없음. 괄호 닫고 세미콜론."
        },
        {
          "type": "table",
          "caption": "데이터 타입 (p.13)",
          "headers": [
            "타입",
            "의미"
          ],
          "rows": [
            [
              "INT / SMALLINT",
              "정수 / 작은 정수"
            ],
            [
              "CHAR(n)",
              "길이 n으로 고정된 문자열 ('p01'처럼 항상 같은 길이)"
            ],
            [
              "VARCHAR(n)",
              "최대 n까지 가변 길이 문자열 (이름, 주소)"
            ],
            [
              "NUMERIC(p,s) / DECIMAL(p,s)",
              "고정 소수점 실수 (전체 p자리, 소수 s자리)"
            ],
            [
              "FLOAT(n) / REAL",
              "부동 소수점 실수"
            ],
            [
              "DATE / TIME / DATETIME",
              "날짜 / 시간 / 날짜+시간"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "속성 옵션과 키 (p.12, p.14)",
          "headers": [
            "키워드",
            "의미"
          ],
          "rows": [
            [
              "NOT NULL",
              "반드시 값을 넣어야 함 (NULL 금지)"
            ],
            [
              "DEFAULT 값",
              "값을 안 넣으면 자동으로 들어갈 값"
            ],
            [
              "PRIMARY KEY",
              "기본키 — 중복 X, NULL X"
            ],
            [
              "UNIQUE",
              "대체키 — 중복 X, 하지만 NULL 허용"
            ]
          ]
        },
        {
          "type": "code",
          "code": "CREATE TABLE 고객 (\n    고객아이디  VARCHAR(20)  NOT NULL,\n    고객이름    VARCHAR(10)  NOT NULL,\n    나이        INT,\n    등급        VARCHAR(10)  NOT NULL,\n    직업        VARCHAR(20),\n    적립금      INT DEFAULT 0,\n    PRIMARY KEY(고객아이디)\n);",
          "lang": "sql"
        },
        {
          "type": "warn",
          "text": "NULL은 '아직 모르는 값 / 없는 값'을 뜻하는 특수 표시입니다. 0이나 빈 문자열과 다릅니다."
        }
      ]
    },
    {
      "title": "외래키 · CHECK",
      "blocks": [
        {
          "type": "p",
          "text": "외래키 = 다른 테이블의 기본키를 가리키는 속성. 주문.주문고객이 고객.고객아이디를 가리키면, 고객 테이블에 없는 아이디로는 주문을 넣을 수 없습니다 (참조 무결성)."
        },
        {
          "type": "code",
          "code": "CREATE TABLE 주문 (\n    주문번호  CHAR(3)  NOT NULL,\n    주문고객  VARCHAR(20),\n    주문제품  CHAR(3),\n    수량      INT,\n    배송지    VARCHAR(30),\n    주문일자  DATE,\n    PRIMARY KEY(주문번호),\n    FOREIGN KEY(주문고객) REFERENCES 고객(고객아이디),\n    FOREIGN KEY(주문제품) REFERENCES 제품(제품번호)\n);",
          "lang": "sql"
        },
        {
          "type": "tip",
          "text": "참조당하는 테이블(고객, 제품)이 먼저 만들어져 있어야 주문 테이블을 만들 수 있습니다."
        },
        {
          "type": "p",
          "text": "참조되는 쪽(부서)의 투플을 삭제·변경할 때, 그걸 가리키던 사원 투플을 어떻게 할지 고르는 옵션 (p.15~17):"
        },
        {
          "type": "table",
          "caption": "ON DELETE 옵션",
          "headers": [
            "옵션",
            "의미",
            "홍보부(부서번호 3)를 삭제하면"
          ],
          "rows": [
            [
              "NO ACTION",
              "삭제·변경을 못 하게 막음",
              "홍보부 삭제 자체가 거부됨"
            ],
            [
              "CASCADE",
              "관련 투플도 함께 삭제·변경",
              "홍보부 소속 정소화 사원도 삭제"
            ],
            [
              "SET NULL",
              "외래키 값을 NULL로",
              "정소화의 소속부서 = NULL"
            ],
            [
              "SET DEFAULT",
              "외래키 값을 기본값으로",
              "정소화의 소속부서 = 기본값"
            ]
          ]
        },
        {
          "type": "p",
          "text": "ON UPDATE도 같은 4가지입니다. ON UPDATE CASCADE면 부서번호가 바뀔 때 사원의 소속부서도 함께 바뀝니다."
        },
        {
          "type": "code",
          "code": "FOREIGN KEY(소속부서) REFERENCES 부서(부서번호)\n    ON DELETE CASCADE ON UPDATE CASCADE",
          "lang": "sql"
        },
        {
          "type": "h",
          "text": "CHECK와 CONSTRAINT (p.18)"
        },
        {
          "type": "code",
          "code": "CHECK (재고량 >= 0 AND 재고량 <= 10000)\nCONSTRAINT CHK_CPY CHECK (제조업체 = '한빛제과')\n-- 이름(CHK_CPY)을 붙여 두면 나중에 이 이름으로 삭제할 수 있음",
          "lang": "sql"
        }
      ]
    },
    {
      "title": "ALTER · DROP",
      "blocks": [
        {
          "type": "table",
          "caption": "ALTER TABLE (p.23~26)",
          "headers": [
            "하고 싶은 것",
            "문법"
          ],
          "rows": [
            [
              "속성 추가",
              "ALTER TABLE 테이블 ADD 속성 타입 [NOT NULL] [DEFAULT 값];"
            ],
            [
              "속성 삭제",
              "ALTER TABLE 테이블 DROP COLUMN 속성;"
            ],
            [
              "제약조건 추가",
              "ALTER TABLE 테이블 ADD CONSTRAINT 이름 제약조건;"
            ],
            [
              "제약조건 삭제",
              "ALTER TABLE 테이블 DROP CONSTRAINT 이름;"
            ]
          ]
        },
        {
          "type": "code",
          "code": "ALTER TABLE 고객 ADD 가입날짜 DATE;            -- 기존 투플의 가입날짜는 NULL\nALTER TABLE 고객 DROP COLUMN 가입날짜;\nALTER TABLE 고객 ADD CONSTRAINT CHK_AGE CHECK(나이 >= 20);\nALTER TABLE 고객 DROP CONSTRAINT CHK_AGE;",
          "lang": "sql"
        },
        {
          "type": "list",
          "items": [
            "속성을 추가하면 이미 있던 투플들의 그 속성 값은 NULL로 채워짐",
            "삭제할 속성과 관련된 제약조건이 있으면 속성이 삭제되지 않음 → 제약조건을 먼저 삭제",
            "속성 타입 변경도 CREATE가 아니라 ALTER TABLE로 함"
          ]
        },
        {
          "type": "h",
          "text": "DROP TABLE (p.27)"
        },
        {
          "type": "code",
          "code": "DROP TABLE 배송업체;",
          "lang": "sql"
        },
        {
          "type": "warn",
          "text": "다른 테이블이 이 테이블을 외래키로 참조하고 있으면 삭제되지 않습니다. 참조하는 쪽(예: 수강)을 먼저 지우고, 참조당하는 쪽(예: 학생)을 나중에 지웁니다."
        }
      ]
    },
    {
      "title": "SELECT 기본",
      "blocks": [
        {
          "type": "code",
          "code": "SELECT [ALL | DISTINCT] 보여줄 속성들\nFROM   테이블\n[WHERE 조건]\n[ORDER BY 정렬기준 [ASC | DESC]];",
          "lang": "sql"
        },
        {
          "type": "tip",
          "text": "SQL 쓰는 생각 순서: ① 무엇을 보여줄까? → SELECT  ② 어느 테이블? → FROM  ③ 어떤 행만? → WHERE  ④ 어떤 순서로? → ORDER BY"
        },
        {
          "type": "h",
          "text": "모든 속성: *"
        },
        {
          "type": "code",
          "code": "SELECT * FROM 고객;   -- 고객의 모든 속성",
          "lang": "sql"
        },
        {
          "type": "h",
          "text": "중복: ALL(기본) vs DISTINCT"
        },
        {
          "type": "code",
          "code": "SELECT DISTINCT 제조업체\nFROM 제품;",
          "lang": "sql"
        },
        {
          "caption": "실행 결과 — 7행이 3행으로 (DISTINCT 없으면 한빛제과가 3번 나옴)",
          "headers": [
            "제조업체"
          ],
          "rows": [
            [
              "대한식품"
            ],
            [
              "민국푸드"
            ],
            [
              "한빛제과"
            ]
          ],
          "type": "table"
        },
        {
          "type": "h",
          "text": "이름 바꿔 출력: AS / 계산해서 출력: 산술식"
        },
        {
          "type": "code",
          "code": "SELECT 제품명, 단가 + 500 AS \"조정 단가\"\nFROM 제품;",
          "lang": "sql"
        },
        {
          "caption": "실행 결과",
          "headers": [
            "제품명",
            "조정 단가"
          ],
          "rows": [
            [
              "그냥만두",
              5000
            ],
            [
              "매운쫄면",
              6000
            ],
            [
              "쿵떡파이",
              3100
            ],
            [
              "맛난초콜릿",
              3000
            ],
            [
              "얼큰라면",
              1700
            ],
            [
              "통통우동",
              2050
            ],
            [
              "달콤비스킷",
              2000
            ]
          ],
          "type": "table"
        },
        {
          "type": "warn",
          "text": "산술식은 결과 화면에서만 계산됩니다. 제품 테이블의 실제 단가는 그대로입니다 (실제로 바꾸려면 기말 범위의 UPDATE)."
        },
        {
          "type": "p",
          "text": "AS는 생략할 수 있고, 새 이름에 공백이 있으면 따옴표로 묶습니다."
        }
      ]
    },
    {
      "title": "WHERE · LIKE · NULL",
      "blocks": [
        {
          "type": "table",
          "caption": "WHERE 연산자 (p.43~48)",
          "headers": [
            "비교",
            "의미",
            "논리",
            "의미"
          ],
          "rows": [
            [
              "=",
              "같다",
              "AND",
              "모두 만족"
            ],
            [
              "<>",
              "다르다",
              "OR",
              "하나라도 만족"
            ],
            [
              "<, >",
              "작다, 크다",
              "NOT",
              "만족하지 않음"
            ],
            [
              "<=, >=",
              "작거나 같다, 크거나 같다",
              "",
              ""
            ]
          ]
        },
        {
          "type": "p",
          "text": "숫자뿐 아니라 문자('A' < 'C')와 날짜('2019-03-01' < '2019-03-15')도 비교할 수 있습니다."
        },
        {
          "type": "code",
          "code": "SELECT 주문제품, 수량, 주문일자\nFROM 주문\nWHERE 주문고객 = 'apple' AND 수량 >= 15;",
          "lang": "sql"
        },
        {
          "caption": "실행 결과",
          "headers": [
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "p03",
              22,
              "2019-03-15"
            ]
          ],
          "type": "table"
        },
        {
          "type": "h",
          "text": "LIKE — 부분 일치 (p.49~52)"
        },
        {
          "type": "table",
          "caption": "",
          "headers": [
            "패턴",
            "뜻"
          ],
          "rows": [
            [
              "'데이터%'",
              "'데이터'로 시작"
            ],
            [
              "'%데이터'",
              "'데이터'로 끝남"
            ],
            [
              "'%데이터%'",
              "'데이터'를 포함"
            ],
            [
              "'데이터___'",
              "'데이터'로 시작하는 6글자 (_ 하나 = 정확히 한 글자)"
            ],
            [
              "'__한%'",
              "세 번째 글자가 '한'"
            ]
          ]
        },
        {
          "type": "p",
          "text": "% = 0글자 이상 아무거나, _ = 딱 한 글자. LIKE는 문자열에만 씁니다."
        },
        {
          "type": "code",
          "code": "SELECT 고객이름, 나이, 등급, 적립금\nFROM 고객\nWHERE 고객이름 LIKE '김%';",
          "lang": "sql"
        },
        {
          "caption": "실행 결과",
          "headers": [
            "고객이름",
            "나이",
            "등급",
            "적립금"
          ],
          "rows": [
            [
              "김선우",
              25,
              "vip",
              2500
            ],
            [
              "김용욱",
              22,
              "silver",
              0
            ]
          ],
          "type": "table"
        },
        {
          "type": "h",
          "text": "NULL 검색 — IS NULL / IS NOT NULL (p.53~54)"
        },
        {
          "type": "code",
          "code": "SELECT 고객이름 FROM 고객 WHERE 나이 IS NULL;      -- 오형준\nSELECT 고객이름 FROM 고객 WHERE 나이 = NULL;       -- 0행!",
          "lang": "sql"
        },
        {
          "type": "warn",
          "text": "NULL과 크기를 비교(=, <> 등)하면 결과는 항상 거짓입니다. NULL은 반드시 IS NULL / IS NOT NULL로 찾습니다."
        }
      ]
    },
    {
      "title": "ORDER BY + 기말 연결",
      "blocks": [
        {
          "type": "p",
          "text": "ORDER BY 속성 ASC(오름차순, 기본값) / DESC(내림차순). 기준을 여러 개 쓰면, 앞 기준이 같을 때 다음 기준으로 정렬합니다 (p.55~57)."
        },
        {
          "type": "code",
          "code": "SELECT 주문고객, 주문제품, 수량, 주문일자\nFROM 주문\nWHERE 수량 >= 10\nORDER BY 주문제품 ASC, 수량 DESC;",
          "lang": "sql"
        },
        {
          "caption": "실행 결과 — p03 안에서는 22 → 20 → 10",
          "headers": [
            "주문고객",
            "주문제품",
            "수량",
            "주문일자"
          ],
          "rows": [
            [
              "banana",
              "p01",
              19,
              "2019-03-02"
            ],
            [
              "pear",
              "p02",
              50,
              "2019-04-10"
            ],
            [
              "apple",
              "p03",
              22,
              "2019-03-15"
            ],
            [
              "carrot",
              "p03",
              20,
              "2019-05-22"
            ],
            [
              "apple",
              "p03",
              10,
              "2019-01-01"
            ],
            [
              "banana",
              "p04",
              15,
              "2019-04-11"
            ],
            [
              "banana",
              "p06",
              45,
              "2019-01-11"
            ],
            [
              "melon",
              "p06",
              36,
              "2019-02-20"
            ]
          ],
          "type": "table"
        },
        {
          "type": "warn",
          "text": "NULL의 정렬 위치: 교재(슬라이드) 기준은 '오름차순에선 맨 마지막, 내림차순에선 맨 먼저'. MySQL은 반대로 NULL을 가장 작은 값으로 봅니다. 시험 답은 교재 기준으로."
        },
        {
          "type": "h",
          "text": "기말고사로 이어지는 다리"
        },
        {
          "type": "p",
          "text": "기말 범위는 지금 배운 SELECT 틀에 절과 기능을 더하는 것입니다. 전체 틀(작성 순서)을 먼저 외워 두세요."
        },
        {
          "type": "code",
          "code": "SELECT   속성, 집계함수(...)\nFROM     테이블1, 테이블2        -- 조인: 테이블 여러 개\nWHERE    조건 (조인 조건 포함)\nGROUP BY 그룹 기준 속성\nHAVING   그룹에 대한 조건\nORDER BY 정렬 기준;",
          "lang": "sql"
        },
        {
          "type": "table",
          "caption": "",
          "headers": [
            "기말에서 새로 나오는 것",
            "중간 범위에서 그대로 가져다 쓰는 것"
          ],
          "rows": [
            [
              "집계 함수 COUNT·SUM·AVG·MAX·MIN",
              "SELECT 속성 고르기, AS, DISTINCT"
            ],
            [
              "GROUP BY · HAVING",
              "WHERE의 비교·논리 연산"
            ],
            [
              "조인 (FROM에 테이블 여러 개)",
              "외래키 관계 (주문고객 → 고객아이디)"
            ],
            [
              "부속 질의 (WHERE 안의 SELECT)",
              "WHERE · LIKE · IS NULL"
            ],
            [
              "INSERT · UPDATE · DELETE",
              "WHERE로 대상 행 고르기"
            ],
            [
              "뷰 CREATE VIEW ... AS SELECT",
              "SELECT 문 전체"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "기말 문제도 결국 'SELECT → FROM → WHERE' 뼈대 위에 쌓입니다. 이 단원의 문제를 막힘없이 풀 수 있으면 기말 SQL을 시작할 준비가 된 것입니다."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "SQL 명령어와 분류의 짝이 잘못된 것은?",
      "choices": [
        "CREATE — DDL",
        "SELECT — DML",
        "ALTER — DML",
        "GRANT — DCL"
      ],
      "answer": "ALTER — DML",
      "explanation": "ALTER는 테이블의 '구조(틀)'를 바꾸는 명령이라 DDL입니다. 데이터(행)를 바꾸는 게 아니라 속성 추가·삭제, 제약조건 추가·삭제 같은 정의를 바꿉니다.\n나머지: CREATE는 틀을 만드는 DDL, SELECT는 데이터를 검색하는 DML, GRANT는 권한을 주는 DCL로 모두 맞습니다.",
      "concept": "DDL(정의) = CREATE · ALTER · DROP → 테이블이라는 틀을 다룸\nDML(조작) = SELECT · INSERT · UPDATE · DELETE → 틀 안의 데이터를 다룸\nDCL(제어) = GRANT · REVOKE → 권한을 다룸 (11장)\n헷갈릴 때: '틀을 건드리나, 내용을 건드리나'로 구분. (슬라이드 p.3~4)",
      "id": "DB.1-1",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "제품번호처럼 항상 'p01', 'p02'… 3글자로 길이가 고정된 값에 가장 알맞은 타입은?",
      "choices": [
        "VARCHAR(3)",
        "CHAR(3)",
        "INT",
        "DATE"
      ],
      "answer": "CHAR(3)",
      "explanation": "길이가 항상 똑같은 문자열은 고정 길이 문자열 CHAR(n)이 알맞습니다. 교재 판매 DB도 제품번호·주문번호를 CHAR(3)로 정의합니다.\nVARCHAR(3)도 저장은 되지만 '길이가 바뀔 수 있는' 값(이름, 주소)에 쓰는 타입입니다. 'p01'은 문자가 섞여 있어서 INT로는 저장할 수 없고, DATE는 날짜 전용입니다.",
      "concept": "CHAR(n) = 길이 n으로 고정 (모자라면 공백으로 채움)\nVARCHAR(n) = 최대 n까지 가변 길이\n숫자처럼 보여도 'p01'처럼 문자가 섞이거나 계산하지 않는 코드값이면 문자 타입. (p.13)",
      "id": "DB.1-2",
      "lang": "sql"
    },
    {
      "type": "fill",
      "code": "CREATE TABLE 고객 (\n    ...\n    적립금 INT ______ 0,\n    ...\n);",
      "prompt": "적립금을 입력하지 않으면 자동으로 0이 들어가게 하려면 빈칸에 무엇을 써야 할까?",
      "answer": "DEFAULT",
      "explanation": "'값을 안 넣었을 때 자동으로 들어갈 값'을 정하는 키워드가 DEFAULT입니다. 적립금 INT DEFAULT 0 이면 INSERT할 때 적립금을 빼먹어도 0이 들어갑니다.\nNOT NULL은 '반드시 넣어라'는 강제일 뿐 값을 채워 주지는 않습니다.",
      "concept": "속성 옵션 두 가지 (p.12)\n• NOT NULL — NULL 금지, 값을 꼭 넣어야 함\n• DEFAULT 값 — 안 넣으면 이 값이 자동으로 들어감\n문자 기본값은 따옴표: 담당자 VARCHAR(10) DEFAULT '방경아'",
      "id": "DB.1-3",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "PRIMARY KEY(기본키)와 UNIQUE(대체키)의 차이로 옳은 것은?",
      "choices": [
        "둘 다 중복과 NULL을 모두 허용한다",
        "PRIMARY KEY는 중복을 허용하고 UNIQUE는 허용하지 않는다",
        "UNIQUE는 NULL을 허용하지만 PRIMARY KEY는 허용하지 않는다",
        "UNIQUE는 한 테이블에 하나만 쓸 수 있다"
      ],
      "answer": "UNIQUE는 NULL을 허용하지만 PRIMARY KEY는 허용하지 않는다",
      "explanation": "둘 다 '중복 금지'는 같습니다. 차이는 NULL입니다. 기본키는 투플을 구별하는 기준이라 값이 없으면(NULL) 구별이 불가능하므로 NULL을 금지합니다. 대체키(UNIQUE)는 중복만 막고 NULL은 허용합니다.\n기본키는 테이블에 하나지만, UNIQUE는 여러 개 지정할 수 있습니다.",
      "concept": "PRIMARY KEY: 중복 X + NULL X (개체 무결성) — 테이블당 1개, 여러 속성 묶음도 가능: PRIMARY KEY(주문고객, 주문제품)\nUNIQUE: 중복 X, NULL O — 여러 개 가능\n(p.14)",
      "id": "DB.1-4",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "FOREIGN KEY(주문고객) ________ 고객(고객아이디)\n빈칸에 들어갈 키워드는?",
      "choices": [
        "REFERENCES",
        "PRIMARY KEY",
        "UNIQUE",
        "CHECK"
      ],
      "answer": "REFERENCES",
      "explanation": "외래키가 '어느 테이블의 어떤 속성을 가리키는지'는 REFERENCES 다음에 씁니다. 이 문장은 '주문 테이블의 주문고객은 고객 테이블의 고객아이디를 참조한다'는 뜻입니다.\n이렇게 정의하면 고객 테이블에 없는 아이디(예: 'kiwi')로 주문을 넣으려 할 때 거부됩니다.",
      "concept": "FOREIGN KEY(내 속성) REFERENCES 상대테이블(상대 기본키)\n• 참조되는 쪽은 보통 상대 테이블의 기본키\n• 참조당하는 테이블(고객)이 먼저 만들어져 있어야 함\n• 외래키가 지켜야 하는 규칙 = 참조 무결성 제약조건 (p.15)",
      "id": "DB.1-5",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "사원 테이블이 다음처럼 정의되어 있다. 부서 테이블에서 홍보부(부서번호 3)를 삭제하면?",
      "code": "FOREIGN KEY(소속부서) REFERENCES 부서(부서번호)\n    ON DELETE CASCADE",
      "choices": [
        "홍보부 삭제가 거부된다",
        "홍보부 소속 사원의 소속부서가 NULL이 된다",
        "홍보부 소속 사원 투플도 함께 삭제된다",
        "사원 테이블 전체가 삭제된다"
      ],
      "answer": "홍보부 소속 사원 투플도 함께 삭제된다",
      "explanation": "CASCADE는 '연쇄적으로'라는 뜻입니다. 참조되는 부서 투플이 삭제되면, 그 부서를 가리키던 사원 투플도 함께 삭제됩니다. 교재 예에서는 홍보부 소속 정소화 사원이 같이 사라집니다.\n'거부'는 NO ACTION, 'NULL로 변경'은 SET NULL의 동작입니다. 테이블 전체가 지워지는 옵션은 없습니다.",
      "concept": "참조되는 투플을 삭제할 때의 4가지 옵션 (p.15, p.17)\n• NO ACTION — 삭제 못 하게 막음\n• CASCADE — 참조하던 투플도 함께 삭제\n• SET NULL — 참조하던 투플의 외래키를 NULL로\n• SET DEFAULT — 외래키를 미리 정한 기본값으로\nON UPDATE도 같은 4가지 (CASCADE면 외래키 값도 같이 변경)",
      "id": "DB.1-6",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "부서를 삭제해도 사원은 남기고, 사원의 소속부서만 '모르는 값'으로 바꾸고 싶다. 어떤 옵션을 써야 할까?",
      "choices": [
        "ON DELETE NO ACTION",
        "ON DELETE CASCADE",
        "ON DELETE SET DEFAULT",
        "ON DELETE SET NULL"
      ],
      "answer": "ON DELETE SET NULL",
      "explanation": "'모르는 값 / 없는 값'을 나타내는 것이 NULL입니다. SET NULL이면 사원 투플은 그대로 두고 외래키(소속부서)만 NULL로 바꿉니다.\nSET DEFAULT는 NULL이 아니라 '미리 정해 둔 기본값'으로 바꾸고, CASCADE는 사원까지 삭제하고, NO ACTION은 부서 삭제를 막습니다.",
      "concept": "옵션 고르는 요령: 문제 문장의 결과를 보고 거꾸로 찾기\n• '삭제 불가' → NO ACTION\n• '같이 삭제/같이 변경' → CASCADE\n• 'NULL로' → SET NULL\n• '기본값으로' → SET DEFAULT\n(외래키 속성은 NOT NULL이면 SET NULL을 쓸 수 없다는 점도 함께 기억)",
      "id": "DB.1-7",
      "lang": "sql"
    },
    {
      "type": "tf",
      "prompt": "ON DELETE NO ACTION으로 정의하면, 사원이 참조하고 있는 부서 투플은 삭제할 수 없다.",
      "answer": true,
      "explanation": "NO ACTION은 '아무 조치도 하지 않는다 = 참조 무결성을 깨는 삭제는 허용하지 않는다'는 뜻입니다. 사원이 그 부서를 가리키고 있는 동안에는 부서 투플 삭제가 거부됩니다.",
      "concept": "참조 무결성: 외래키 값은 참조되는 테이블의 기본키 값 중 하나이거나 NULL이어야 함.\nNO ACTION은 이 규칙을 지키려고 '삭제 자체를 막는' 방식, CASCADE/SET NULL/SET DEFAULT는 '참조하던 쪽을 고쳐서' 지키는 방식. (p.15~17)",
      "id": "DB.1-8",
      "lang": "sql"
    },
    {
      "type": "fill",
      "code": "CREATE TABLE 제품 (\n    ...\n    ______ (재고량 >= 0 AND 재고량 <= 10000)\n);",
      "prompt": "재고량이 항상 0개 이상 10,000개 이하가 되도록 하는 제약조건 키워드는?",
      "answer": "CHECK",
      "explanation": "'항상 ~ 이상 ~ 이하여야 한다' 같은 값의 규칙은 CHECK 제약조건으로 지정합니다. 이 조건을 어기는 INSERT나 UPDATE(예: 재고량 = -5)는 거부됩니다.",
      "concept": "CHECK (조건) — 속성 값이 만족해야 하는 조건 (p.18)\nCONSTRAINT 이름 CHECK (조건) — 이름을 붙이면 나중에\nALTER TABLE 테이블 DROP CONSTRAINT 이름; 으로 삭제 가능\n예) CONSTRAINT CHK_CPY CHECK (제조업체 = '한빛제과')",
      "id": "DB.1-9",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "고객 테이블에 가입날짜 속성(DATE)을 추가하는 SQL문은?",
      "choices": [
        "UPDATE TABLE 고객 ADD 가입날짜 DATE;",
        "ALTER TABLE 고객 ADD 가입날짜 DATE;",
        "INSERT INTO 고객 (가입날짜) DATE;",
        "CREATE TABLE 고객 ADD 가입날짜 DATE;"
      ],
      "answer": "ALTER TABLE 고객 ADD 가입날짜 DATE;",
      "explanation": "이미 있는 테이블의 구조(속성)를 바꾸는 것은 ALTER TABLE입니다. 속성 추가는 ADD.\nUPDATE는 데이터 값을 고치는 DML, INSERT는 행을 넣는 DML이라 구조를 바꿀 수 없습니다. CREATE TABLE은 새 테이블을 만들 때만 씁니다.\n덧붙여, 추가 직후 기존 7명 고객의 가입날짜는 아직 값이 없으므로 NULL로 채워집니다.",
      "concept": "ALTER TABLE 4가지 (p.23~26)\n• ADD 속성 타입 — 속성 추가 (기존 투플의 값은 NULL)\n• DROP COLUMN 속성 — 속성 삭제 (관련 제약조건이 있으면 삭제 안 됨)\n• ADD CONSTRAINT 이름 제약조건 — 제약조건 추가\n• DROP CONSTRAINT 이름 — 제약조건 삭제\n속성 타입 변경도 ALTER TABLE로 함",
      "id": "DB.1-10",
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
      "prompt": "제약조건에 CONSTRAINT CHK_AGE처럼 이름을 붙이는 가장 큰 이유는?",
      "choices": [
        "검색 속도를 빠르게 하려고",
        "나중에 그 이름으로 제약조건을 삭제하려고",
        "이름이 없으면 CHECK가 동작하지 않아서",
        "외래키로 참조하려고"
      ],
      "answer": "나중에 그 이름으로 제약조건을 삭제하려고",
      "explanation": "ALTER TABLE 고객 DROP CONSTRAINT CHK_AGE; 처럼 제약조건을 지울 때는 이름으로 가리켜야 합니다. 그래서 나중에 바꾸거나 지울 가능성이 있는 제약조건에는 이름을 붙여 둡니다.\n이름이 없어도 CHECK는 정상 동작하며, 검색 속도나 외래키와는 관계가 없습니다.",
      "concept": "ALTER TABLE 고객 ADD CONSTRAINT CHK_AGE CHECK(나이 >= 20);  -- 이름 붙여 추가\nALTER TABLE 고객 DROP CONSTRAINT CHK_AGE;                    -- 이름으로 삭제\n(p.25~26)",
      "id": "DB.1-11",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "수강 테이블의 학번이 학생 테이블의 학번을 외래키로 참조한다. 두 테이블을 모두 지우려면?",
      "choices": [
        "DROP TABLE 학생; → DROP TABLE 수강;",
        "DROP TABLE 수강; → DROP TABLE 학생;",
        "순서는 상관없다",
        "DELETE FROM 학생; 한 번이면 둘 다 지워진다"
      ],
      "answer": "DROP TABLE 수강; → DROP TABLE 학생;",
      "explanation": "학생을 먼저 지우려 하면, 수강이 아직 학생을 참조하고 있으므로 참조 무결성 때문에 삭제가 거부됩니다. 참조하는 쪽(수강)을 먼저 지우면 학생을 가리키는 테이블이 없어지므로 학생도 지울 수 있습니다.\nDELETE는 행(데이터)만 지우는 DML이라 테이블 자체는 남습니다.",
      "concept": "DROP TABLE 테이블; (p.27)\n• 참조당하고 있는 테이블은 삭제 안 됨 → 참조하는 테이블(또는 그 외래키 제약조건)부터 삭제\n• 만들 때는 반대: 참조당하는 테이블(학생)을 먼저 CREATE\n• DROP TABLE = 테이블 자체 삭제 / DELETE = 행만 삭제(빈 테이블이 남음, 기말 범위)",
      "id": "DB.1-12",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "SELECT DISTINCT 제조업체\nFROM 제품;",
      "tables": [
        {
          "caption": "제품 테이블",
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
      "prompt": "실행 결과는 몇 행일까?",
      "choices": [
        "1행",
        "3행",
        "7행",
        "오류 발생"
      ],
      "answer": "3행",
      "explanation": "DISTINCT는 결과에서 중복된 행을 하나만 남깁니다. 제조업체 값은 대한식품·민국푸드·한빛제과 세 종류뿐이므로 7행이 3행이 됩니다.\nDISTINCT 없이 SELECT 제조업체 FROM 제품; 이면 기본값 ALL이 적용되어 7행(한빛제과 3번, 대한식품 2번, 민국푸드 2번)이 나옵니다.",
      "concept": "SELECT ALL 속성 — 중복 허용 (기본값, ALL은 생략)\nSELECT DISTINCT 속성 — 중복 제거\n기출 유형: 학생 130명의 학과를 검색하면 DISTINCT 없이 130행, DISTINCT면 학과 수만큼. (p.36~38)",
      "id": "DB.1-13",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "한빛제과 제품을 찾으려고 다음을 실행했더니 오류가 났다. 이유는?",
      "code": "SELECT 제품명, 단가\nFROM 제품\nWHERE 제조업체 = 한빛제과;",
      "choices": [
        "WHERE 대신 HAVING을 써야 해서",
        "문자 값 한빛제과를 작은따옴표로 감싸지 않아서",
        "= 대신 LIKE를 써야 해서",
        "SELECT에 제조업체를 쓰지 않아서"
      ],
      "answer": "문자 값 한빛제과를 작은따옴표로 감싸지 않아서",
      "explanation": "따옴표가 없으면 DBMS는 한빛제과를 '값'이 아니라 '속성(열) 이름'으로 해석합니다. 제품 테이블에 한빛제과라는 속성은 없으므로 오류가 납니다. 올바른 조건은 WHERE 제조업체 = '한빛제과' 입니다.\nWHERE에 쓰는 속성이 SELECT에 꼭 나올 필요는 없고, 정확히 같은 값을 찾을 때는 = 를 쓰면 됩니다.",
      "concept": "값 쓰는 규칙\n• 문자·날짜 → 작은따옴표: '한빛제과', '2019-03-15'\n• 숫자 → 따옴표 없이: 단가 >= 2000\n• 따옴표 안의 값은 대소문자를 구분 ('Apple' ≠ 'apple')\n• WHERE에 쓴 속성은 SELECT에 없어도 됨 (p.45)",
      "id": "DB.1-14",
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
      "code": "SELECT 주문제품, 수량\nFROM 주문\nWHERE 주문고객 = 'apple' AND 수량 >= 15;",
      "tables": [
        {
          "caption": "주문 테이블 (일부 속성)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10
            ],
            [
              "o02",
              "melon",
              "p01",
              5
            ],
            [
              "o03",
              "banana",
              "p06",
              45
            ],
            [
              "o04",
              "carrot",
              "p02",
              8
            ],
            [
              "o05",
              "melon",
              "p06",
              36
            ],
            [
              "o06",
              "banana",
              "p01",
              19
            ],
            [
              "o07",
              "apple",
              "p03",
              22
            ],
            [
              "o08",
              "pear",
              "p02",
              50
            ],
            [
              "o09",
              "banana",
              "p04",
              15
            ],
            [
              "o10",
              "carrot",
              "p03",
              20
            ]
          ]
        }
      ],
      "prompt": "실행 결과는?",
      "choices": [
        "p03 | 10\np03 | 22",
        "p03 | 22",
        "p03 | 22\np06 | 45\np06 | 36",
        "(결과 없음 — 0행)"
      ],
      "answer": "p03 | 22",
      "explanation": "AND는 두 조건을 '모두' 만족하는 행만 남깁니다.\n① 주문고객 = 'apple' → o01(수량 10), o07(수량 22)\n② 그중 수량 >= 15 → o07만 남음\n그래서 결과는 p03 | 22 한 행입니다. o01은 apple이지만 수량이 10이라 빠집니다.",
      "concept": "AND — 조건을 모두 만족 (교집합)\nOR — 하나라도 만족 (합집합)\nNOT — 만족하지 않는 것\n풀 때는 조건 하나씩 걸러서 행을 줄여 나가기. (p.46~47)",
      "id": "DB.1-15",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "SELECT 주문번호\nFROM 주문\nWHERE 주문고객 = 'apple' OR 수량 >= 15;",
      "tables": [
        {
          "caption": "주문 테이블 (일부 속성)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10
            ],
            [
              "o02",
              "melon",
              "p01",
              5
            ],
            [
              "o03",
              "banana",
              "p06",
              45
            ],
            [
              "o04",
              "carrot",
              "p02",
              8
            ],
            [
              "o05",
              "melon",
              "p06",
              36
            ],
            [
              "o06",
              "banana",
              "p01",
              19
            ],
            [
              "o07",
              "apple",
              "p03",
              22
            ],
            [
              "o08",
              "pear",
              "p02",
              50
            ],
            [
              "o09",
              "banana",
              "p04",
              15
            ],
            [
              "o10",
              "carrot",
              "p03",
              20
            ]
          ]
        }
      ],
      "prompt": "실행 결과는 몇 행일까?",
      "choices": [
        "1행",
        "2행",
        "8행",
        "10행"
      ],
      "answer": "8행",
      "explanation": "OR는 둘 중 하나만 만족해도 남깁니다.\n• apple의 주문: o01, o07\n• 수량 15 이상: o03(45), o05(36), o06(19), o07(22), o08(50), o09(15), o10(20)\n합치면 o01, o03, o05, o06, o07, o08, o09, o10 → 8행. o07은 양쪽에 다 해당하지만 한 번만 나옵니다.\n빠지는 건 apple도 아니고 수량도 15 미만인 o02(5), o04(8)뿐입니다. 수량 >= 15이므로 정확히 15인 o09도 포함됩니다.",
      "concept": "OR는 행을 '늘리는' 연산, AND는 '줄이는' 연산.\n>= 는 같은 값도 포함, > 는 같은 값 제외 — 경계값(15)이 들어가는지 항상 확인.",
      "id": "DB.1-16",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "고객아이디가 정확히 5글자인 고객을 찾는 조건은?",
      "choices": [
        "WHERE 고객아이디 LIKE '%%%%%'",
        "WHERE 고객아이디 LIKE '5%'",
        "WHERE 고객아이디 LIKE '_____'",
        "WHERE 고객아이디 = '_____'"
      ],
      "answer": "WHERE 고객아이디 LIKE '_____'",
      "explanation": "_ 한 개는 '정확히 한 글자'를 뜻하므로 _를 5개 쓰면 정확히 5글자입니다. 결과는 apple, melon, peach입니다.\n%는 '0글자 이상 아무거나'라서 몇 개를 써도 글자 수를 제한하지 못합니다. '5%'는 '5로 시작'이라는 뜻입니다. 그리고 _와 %는 LIKE와 함께 써야 의미가 있고, = 와 쓰면 밑줄 문자 자체를 찾습니다.",
      "concept": "LIKE 패턴 (p.49~52)\n• % — 0글자 이상 아무 문자\n• _ — 정확히 한 글자\n'김%' 김으로 시작 / '%라면' 라면으로 끝 / '%라면%' 포함 / '__한%' 세 번째 글자가 한\nLIKE는 문자열에만 사용",
      "id": "DB.1-17",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "SELECT 고객이름\nFROM 고객\nWHERE 고객이름 LIKE '김%';",
      "tables": [
        {
          "caption": "고객 테이블 (일부 속성)",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold"
            ],
            [
              "banana",
              "김선우",
              25,
              "vip"
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold"
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver"
            ],
            [
              "melon",
              "성원용",
              35,
              "gold"
            ],
            [
              "peach",
              "오형준",
              null,
              "silver"
            ],
            [
              "pear",
              "채광주",
              31,
              "silver"
            ]
          ]
        }
      ],
      "prompt": "실행 결과는?",
      "choices": [
        "김선우",
        "김선우\n김용욱",
        "김선우\n김용욱\n고명석",
        "(결과 없음 — 0행)"
      ],
      "answer": "김선우\n김용욱",
      "explanation": "'김%'는 '김으로 시작하고 뒤는 아무거나(0글자 이상)'입니다. 고객이름이 김으로 시작하는 사람은 김선우, 김용욱 두 명입니다.\n고명석은 김으로 시작하지 않으므로 빠집니다. 성이 김씨인 고객을 찾는 교재 예제(p.51)와 같은 패턴입니다.",
      "concept": "'~로 시작' = '값%' / '~로 끝' = '%값' / '~를 포함' = '%값%'\n%는 0글자도 포함하므로 고객이름이 '김' 한 글자여도 '김%'에 해당함.",
      "id": "DB.1-18",
      "lang": "sql"
    },
    {
      "type": "predict",
      "code": "SELECT 고객이름\nFROM 고객\nWHERE 나이 = NULL;",
      "tables": [
        {
          "caption": "고객 테이블 (일부 속성)",
          "headers": [
            "고객아이디",
            "고객이름",
            "나이",
            "등급"
          ],
          "rows": [
            [
              "apple",
              "정소화",
              20,
              "gold"
            ],
            [
              "banana",
              "김선우",
              25,
              "vip"
            ],
            [
              "carrot",
              "고명석",
              28,
              "gold"
            ],
            [
              "orange",
              "김용욱",
              22,
              "silver"
            ],
            [
              "melon",
              "성원용",
              35,
              "gold"
            ],
            [
              "peach",
              "오형준",
              null,
              "silver"
            ],
            [
              "pear",
              "채광주",
              31,
              "silver"
            ]
          ]
        }
      ],
      "prompt": "실행 결과는?",
      "choices": [
        "오형준",
        "정소화\n김선우\n고명석\n김용욱\n성원용\n채광주",
        "(결과 없음 — 0행)",
        "오류 발생"
      ],
      "answer": "(결과 없음 — 0행)",
      "explanation": "NULL은 '모르는 값'이라서 어떤 값과 = 로 비교해도 참이 될 수 없습니다(결과는 '알 수 없음'이고, WHERE는 참인 행만 남김). 그래서 오형준의 나이가 NULL인데도 한 행도 나오지 않습니다.\n오형준을 찾으려면 WHERE 나이 IS NULL 이라고 써야 합니다. 문법 오류는 아니라서 오류 메시지 없이 빈 결과가 나오는 게 함정입니다.",
      "concept": "NULL 검색은 반드시 IS NULL / IS NOT NULL (p.53~54)\n• 나이 = NULL, 나이 <> NULL → 항상 결과 없음\n• NULL과의 비교 결과는 참도 거짓도 아닌 '알 수 없음(UNKNOWN)'\n• 기말 대비: 집계 함수(COUNT(속성), SUM, AVG 등)도 NULL은 빼고 계산함",
      "id": "DB.1-19",
      "lang": "sql"
    },
    {
      "type": "fill",
      "code": "SELECT 고객아이디, 고객이름\nFROM 고객\nWHERE 나이 ________;",
      "prompt": "나이가 아직 입력되지 않은(NULL인) 고객을 찾도록 빈칸을 채우세요.",
      "answer": "IS NULL",
      "explanation": "NULL인지 확인하는 유일한 방법이 IS NULL입니다. 결과는 peach | 오형준 한 행입니다.\n반대로 '나이가 입력된' 고객은 IS NOT NULL로 찾습니다(p.54 예제: 오형준만 빠지고 6명).",
      "concept": "IS NULL — 값이 NULL인 행\nIS NOT NULL — 값이 NULL이 아닌 행\n= NULL은 문법상 오류는 아니지만 항상 0행 → 시험 함정으로 자주 나옴",
      "id": "DB.1-20",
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
      "code": "SELECT 고객이름, 직업\nFROM 고객\nWHERE 직업 __ '학생';",
      "prompt": "직업이 학생이 '아닌' 고객을 찾도록 빈칸에 비교 연산자를 쓰세요.",
      "answer": "<>",
      "acceptableAnswers": [
        "!="
      ],
      "explanation": "'다르다'는 교재 표기로 <> 입니다(MySQL은 != 도 허용). 결과는 학생인 정소화·김용욱을 뺀 5명입니다.\nWHERE NOT 직업 = '학생' 으로 써도 같은 결과입니다.",
      "concept": "비교 연산자: = 같다 / <> 다르다 / < > / <= >=\n논리 연산자 NOT으로 뒤집어도 같은 의미: NOT 직업 = '학생'\n(p.43)",
      "id": "DB.1-21",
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
      "type": "predict",
      "code": "SELECT 제품명, 단가 + 500 AS \"조정 단가\"\nFROM 제품\nWHERE 제품번호 = 'p05';",
      "tables": [
        {
          "caption": "제품 테이블",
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
      "prompt": "실행 결과는?",
      "choices": [
        "얼큰라면 | 1200",
        "얼큰라면 | 1700",
        "얼큰라면 | 2700",
        "오류 발생"
      ],
      "answer": "얼큰라면 | 1700",
      "explanation": "p05 얼큰라면의 단가는 1200이고, SELECT 절의 산술식 단가 + 500이 결과에만 계산되어 1700이 나옵니다. 결과 열 이름은 AS로 붙인 '조정 단가'입니다.\n새 이름에 공백이 있어서 큰따옴표로 감쌌습니다. 공백이 없으면 따옴표 없이 AS 가격 처럼 씁니다.",
      "concept": "SELECT 절에서 +, -, *, / 로 계산 가능 (p.42)\nAS 새이름 — 결과 열 이름만 바꿈 (AS 생략 가능, 공백 있으면 따옴표)\n산술식은 결과에만 반영 — 테이블의 실제 값은 바뀌지 않음",
      "id": "DB.1-22",
      "lang": "sql"
    },
    {
      "type": "tf",
      "prompt": "SELECT 제품명, 단가 + 500 FROM 제품; 을 실행하면 제품 테이블에 저장된 단가가 실제로 500원씩 올라간다.",
      "answer": false,
      "explanation": "SELECT는 '검색'만 하는 명령이라 테이블의 데이터를 절대 바꾸지 않습니다. 산술식 결과는 화면에 보여 줄 때만 계산됩니다.\n실제로 단가를 올리려면 기말 범위의 UPDATE 제품 SET 단가 = 단가 + 500; 을 써야 합니다.",
      "concept": "SELECT = 읽기 전용 (데이터 변경 X)\n데이터를 바꾸는 DML: INSERT(삽입) · UPDATE(수정) · DELETE(삭제) → 기말 범위 (p.90~103)\nUPDATE의 SET 단가 = 단가 + 500 처럼 산술식 쓰는 법은 지금 배운 것과 똑같음",
      "id": "DB.1-23",
      "lang": "sql"
    },
    {
      "type": "order",
      "prompt": "'수량이 10개 이상인 주문의 주문고객과 수량을, 수량이 많은 순서로' 검색하도록 줄을 순서대로 놓으세요.",
      "lines": [
        "SELECT 주문고객, 수량",
        "FROM 주문",
        "WHERE 수량 >= 10",
        "ORDER BY 수량 DESC;"
      ],
      "explanation": "절의 순서는 정해져 있습니다: SELECT(무엇을) → FROM(어디서) → WHERE(어떤 행) → ORDER BY(어떤 순서).\n'많은 순서' = 내림차순 = DESC. 세미콜론은 문장 맨 끝(ORDER BY 줄)에 한 번만 붙습니다.",
      "concept": "SELECT 문 작성 순서\nSELECT → FROM → WHERE → (GROUP BY → HAVING) → ORDER BY\n괄호 안은 기말 범위. 순서가 바뀌면 문법 오류.\n오름차순 ASC(기본값, 생략 가능) / 내림차순 DESC",
      "id": "DB.1-24",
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
      "type": "predict",
      "code": "SELECT 주문제품, 수량\nFROM 주문\nWHERE 수량 >= 20\nORDER BY 주문제품 ASC, 수량 DESC;",
      "tables": [
        {
          "caption": "주문 테이블 (일부 속성)",
          "headers": [
            "주문번호",
            "주문고객",
            "주문제품",
            "수량"
          ],
          "rows": [
            [
              "o01",
              "apple",
              "p03",
              10
            ],
            [
              "o02",
              "melon",
              "p01",
              5
            ],
            [
              "o03",
              "banana",
              "p06",
              45
            ],
            [
              "o04",
              "carrot",
              "p02",
              8
            ],
            [
              "o05",
              "melon",
              "p06",
              36
            ],
            [
              "o06",
              "banana",
              "p01",
              19
            ],
            [
              "o07",
              "apple",
              "p03",
              22
            ],
            [
              "o08",
              "pear",
              "p02",
              50
            ],
            [
              "o09",
              "banana",
              "p04",
              15
            ],
            [
              "o10",
              "carrot",
              "p03",
              20
            ]
          ]
        }
      ],
      "prompt": "실행 결과는?",
      "choices": [
        "p02 | 50\np06 | 45\np06 | 36\np03 | 22\np03 | 20",
        "p02 | 50\np03 | 20\np03 | 22\np06 | 36\np06 | 45",
        "p02 | 50\np03 | 22\np03 | 20\np06 | 45\np06 | 36",
        "p06 | 36\np06 | 45\np03 | 20\np03 | 22\np02 | 50"
      ],
      "answer": "p02 | 50\np03 | 22\np03 | 20\np06 | 45\np06 | 36",
      "explanation": "① WHERE 수량 >= 20 → o03(p06,45), o05(p06,36), o07(p03,22), o08(p02,50), o10(p03,20)\n② 첫 기준 주문제품 오름차순 → p02, p03, p03, p06, p06\n③ 주문제품이 같은 행끼리만 두 번째 기준 수량 내림차순 → p03은 22 → 20, p06은 45 → 36\n첫 번째 보기는 수량만으로 정렬한 것이고, 두 번째 보기는 수량을 오름차순으로 잘못 정렬한 것입니다.",
      "concept": "ORDER BY 기준1 ASC, 기준2 DESC (p.57)\n• 기준1로 먼저 정렬\n• 기준1 값이 같은 행끼리만 기준2로 정렬\n• 정렬 방향은 기준마다 따로 지정 (안 쓰면 ASC)",
      "id": "DB.1-25",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "교재(슬라이드) 기준으로 SELECT 고객이름, 나이 FROM 고객 ORDER BY 나이 DESC; 를 실행하면, 나이가 NULL인 오형준은 어디에 나올까?",
      "choices": [
        "맨 앞",
        "맨 뒤",
        "결과에서 빠진다",
        "나이 20과 22 사이"
      ],
      "answer": "맨 앞",
      "explanation": "교재 규칙은 'NULL은 오름차순에서 맨 마지막, 내림차순에서 맨 먼저'입니다. 그래서 DESC면 오형준이 맨 위에 나옵니다.\nORDER BY는 행을 걸러내지 않으므로 NULL인 행도 결과에 그대로 있습니다.\n주의: MySQL은 NULL을 가장 작은 값으로 취급해서 DESC면 맨 아래에 놓습니다. 시험은 교재 기준으로 답하세요.",
      "concept": "ORDER BY와 NULL (p.55~56)\n• 교재: ASC → NULL 맨 뒤 / DESC → NULL 맨 앞\n• MySQL: NULL = 가장 작은 값 → ASC 맨 앞 / DESC 맨 뒤\n• ORDER BY는 순서만 바꿀 뿐 행 수는 그대로",
      "id": "DB.1-26",
      "lang": "sql"
    },
    {
      "type": "mcq",
      "prompt": "(기말 대비) SELECT 문의 절을 쓰는 순서로 옳은 것은?",
      "choices": [
        "SELECT → WHERE → FROM → GROUP BY → ORDER BY → HAVING",
        "SELECT → FROM → GROUP BY → WHERE → HAVING → ORDER BY",
        "SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY",
        "FROM → SELECT → WHERE → ORDER BY → GROUP BY → HAVING"
      ],
      "answer": "SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY",
      "explanation": "중간 범위의 SELECT → FROM → WHERE → ORDER BY 사이에, 기말 범위의 GROUP BY와 HAVING이 WHERE 다음·ORDER BY 앞에 들어갑니다.\nWHERE는 '행'을 거르고(그룹 만들기 전), HAVING은 GROUP BY로 만든 '그룹'을 거릅니다(그룹 만든 후). 그래서 WHERE가 GROUP BY 앞, HAVING이 뒤에 옵니다. ORDER BY는 항상 맨 마지막입니다.",
      "concept": "기말 SQL의 전체 틀 (7장 p.58~)\nSELECT 속성, 집계함수\nFROM 테이블\nWHERE 행 조건\nGROUP BY 그룹 기준\nHAVING 그룹 조건\nORDER BY 정렬 기준;\nWHERE = 그룹 전 행 필터 / HAVING = 그룹 후 그룹 필터",
      "id": "DB.1-27",
      "lang": "sql"
    }
  ]
};
