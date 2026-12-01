// 자동 생성: /home/claude/db/pystreak_gen — SQL 결과는 sqlite로 실제 실행해 검증함
export default {
  "id": "DB.9",
  "chapterId": "DB",
  "title": "몽고DB② — 몽고DB 쉘",
  "note": [
    {
      "title": "쉘 기본",
      "blocks": [
        {
          "type": "warn",
          "text": "교수님: '기본 사용법이나 데이터 유형은 나올 수 있습니다' / 쉘 응용 사용법(접속 옵션·스크립트·.mongoshrc.js·프롬프트)과 Compass 사용법은 시험에 안 나옴"
        },
        {
          "type": "list",
          "items": [
            "몽고DB 쉘은 몽고DB와 상호작용하는 자바스크립트 해석기 — 빌드 없이 한 줄씩 실행",
            "예전 명령은 mongo, 지금 버전은 mongosh",
            "세미콜론으로 명령 구분 — 한 줄에 여러 명령이면 필요, 하나면 생략 가능",
            "표준 자바스크립트 라이브러리 사용 가능, 함수를 정의해 명령처럼 호출 (쉘을 끄면 사라짐)"
          ]
        },
        {
          "type": "code",
          "code": "> x = 200; x / 5\n40\n> Math.sin(Math.PI / 2)\n1\n> \"Hello, World!\".replace(\"World\", \"MongoDB\")\nHello, MongoDB!\n> function factorial(n) {\n... if (n <= 1) return 1;\n... return n * factorial(n - 1);\n... }\n> factorial(5)\n120",
          "lang": "js"
        },
        {
          "type": "tip",
          "text": "슬라이드 p.5는 replace(\"world\", …)로 소문자 w를 써서 결과가 'Hello, World!' 그대로 — 자바스크립트도 대소문자를 구분하기 때문"
        },
        {
          "type": "h",
          "text": "DB 선택 (p.6)"
        },
        {
          "type": "code",
          "code": "> db              // 현재 선택된 DB → 처음엔 test\n> use video       // video DB 선택 (switched to db video)\n> show dbs        // 서버의 모든 DB 목록 (데이터가 없는 DB는 안 나옴)",
          "lang": "js"
        }
      ]
    },
    {
      "title": "CRUD 기본",
      "blocks": [
        {
          "type": "code",
          "code": "> movie = {\"title\" : \"Star Wars: Episode 4 - A New Hope\",\n...          \"director\" : \"George Lucas\",\n...          \"year\" : 1977}            // 변수에 도큐먼트 담기 (아직 메모리에만)\n> db.movies.insertOne(movie)             // movies 컬렉션에 저장 (컬렉션 자동 생성)\n{ acknowledged: true, insertedId: ObjectId(\"61a5...\") }",
          "lang": "js"
        },
        {
          "type": "list",
          "items": [
            "db.컬렉션이름 — 컬렉션은 이름만 쓰면 자동 생성",
            "결과도 도큐먼트: acknowledged: true(잘 처리됨), insertedId(자동 생성된 _id 값)",
            "_id: 도큐먼트 식별자(기본키 역할), 값을 안 주면 ObjectId가 자동으로 들어감"
          ]
        },
        {
          "type": "code",
          "code": "> db.movies.find()        // 모든 도큐먼트 (결과는 리스트) — 예전엔 .pretty()로 정렬\n> db.movies.findOne()     // 첫 번째 도큐먼트 하나",
          "lang": "js"
        },
        {
          "type": "code",
          "code": "> db.movies.updateOne({title : \"Star Wars: Episode 4 - A New Hope\"},\n...                     {$set : {reviews : []}})\n{ acknowledged: true, matchedCount: 1, modifiedCount: 1 }",
          "lang": "js"
        },
        {
          "type": "p",
          "text": "updateOne(필터, 수정): ① 수정할 도큐먼트를 찾는 필터 도큐먼트 ② 어떻게 바꿀지 — $set은 필드 값을 지정(없던 필드면 추가)."
        },
        {
          "type": "code",
          "code": "> db.movies.deleteOne({title : \"Star Wars: Episode 4 - A New Hope\"})\n{ acknowledged: true, deletedCount: 1 }",
          "lang": "js"
        },
        {
          "type": "tip",
          "text": "함수 이름이 insertOne · findOne · updateOne · deleteOne으로 일관됨. 검색·수정·삭제 조건으로 넘기는 도큐먼트를 필터 도큐먼트라고 부름"
        },
        {
          "type": "warn",
          "text": "교수님은 없던 필드가 추가되는 것을 'upsert'라고 표현하셨지만, 교재의 upsert는 '조건에 맞는 도큐먼트가 없으면 새로 생성'하는 옵션 → 시험은 교재 정의로"
        }
      ]
    },
    {
      "title": "데이터형",
      "blocks": [
        {
          "type": "p",
          "text": "JSON은 null, 불리언, 숫자, 문자열, 배열, 객체만 지원하지만, 몽고DB(BSON)는 날짜형, 함수, 정규 표현식 등을 추가로 지원합니다 (p.12)."
        },
        {
          "type": "table",
          "caption": "몽고DB 데이터형 (p.12~14)",
          "headers": [
            "데이터형",
            "예",
            "설명"
          ],
          "rows": [
            [
              "null",
              "{\"x\" : null}",
              "값이 없음(존재하지 않는 필드 표현)"
            ],
            [
              "불리언",
              "{\"x\" : true}",
              "true / false (소문자)"
            ],
            [
              "숫자",
              "{\"x\" : 3.14}",
              "64비트 부동소수점 기반"
            ],
            [
              "문자열",
              "{\"x\" : \"foobar\"}",
              "UTF-8 문자열"
            ],
            [
              "정규 표현식",
              "{\"x\" : /foobar/i}",
              "문자열 패턴 자체를 저장"
            ],
            [
              "내장 도큐먼트",
              "{\"x\" : {\"foo\" : \"bar\"}}",
              "도큐먼트 안의 도큐먼트"
            ],
            [
              "날짜",
              "{\"x\" : new Date()}",
              "자바스크립트 Date 객체"
            ],
            [
              "배열",
              "{\"x\" : [\"a\", \"b\", \"c\"]}",
              "값의 목록"
            ],
            [
              "객체 ID",
              "{\"x\" : ObjectId()}",
              "도큐먼트 식별자 (_id)"
            ],
            [
              "코드",
              "{\"x\" : function() { /* … */ }}",
              "자바스크립트 코드 저장"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "문제 구성: 앞부분은 개념·결과 예측, 뒷부분은 슬라이드의 쉘 명령을 직접 입력해 보는 실습입니다."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "몽고DB 쉘에 대한 설명으로 옳지 않은 것은?",
      "choices": [
        "자바스크립트 해석기라서 표준 자바스크립트 코드를 실행할 수 있다",
        "최근 버전의 쉘 실행 명령은 mongosh이다",
        "쉘에서 정의한 함수는 쉘을 종료해도 서버에 영구 저장된다",
        "한 줄에 여러 명령을 쓸 때는 세미콜론으로 구분한다"
      ],
      "answer": "쉘에서 정의한 함수는 쉘을 종료해도 서버에 영구 저장된다",
      "explanation": "쉘에서 정의한 함수(factorial 등)는 임시로 쓰는 것이라 쉘을 끄면 사라집니다(교수님). 쉘은 완전한 자바스크립트 해석기이고, 명령은 예전 mongo에서 지금 mongosh로 바뀌었으며, 세미콜론은 한 줄에 여러 명령일 때 필요합니다.",
      "concept": "몽고DB 쉘 = 자바스크립트 해석기 (p.4~5)\nmongo → mongosh / 세미콜론으로 명령 구분",
      "lang": "js",
      "id": "DB.9-1c6e42"
    },
    {
      "type": "predict",
      "code": "> x = 200; x / 5",
      "prompt": "[p.4 재구성] 출력 결과는?",
      "choices": [
        "200",
        "40",
        "x / 5",
        "오류 발생"
      ],
      "answer": "40",
      "explanation": "세미콜론으로 두 명령을 한 줄에 썼습니다. x에 200을 대입한 뒤 x / 5를 계산해 40을 출력합니다. 쉘이 자바스크립트를 그대로 해석한다는 것을 보여 주는 예입니다.",
      "concept": "쉘은 자바스크립트 문법 그대로 — 변수 대입, 산술 연산 가능",
      "lang": "js",
      "id": "DB.9-371218"
    },
    {
      "type": "predict",
      "code": "> \"Hello, World!\".replace(\"world\", \"MongoDB\")",
      "prompt": "[p.5 재구성] 출력 결과는? (찾는 문자열의 w가 소문자)",
      "choices": [
        "Hello, MongoDB!",
        "Hello, World!",
        "MongoDB, World!",
        "오류 발생"
      ],
      "answer": "Hello, World!",
      "explanation": "자바스크립트 문자열의 replace는 대소문자를 구분합니다. 원본에는 'World'(대문자 W)만 있고 'world'는 없으므로 바뀌지 않고 'Hello, World!'가 그대로 나옵니다 — 슬라이드 p.5의 실제 출력과 같습니다.\nreplace(\"World\", \"MongoDB\")였다면 'Hello, MongoDB!'.",
      "concept": "몽고DB(그리고 자바스크립트)는 대소문자를 구분 — 도큐먼트의 키 count ≠ Count와 같은 원리",
      "lang": "js",
      "id": "DB.9-47c508"
    },
    {
      "type": "predict",
      "code": "> function factorial(n) {\n... if (n <= 1) return 1;\n... return n * factorial(n - 1);\n... }\n> factorial(5);",
      "prompt": "[p.5 재구성] 출력 결과는?",
      "choices": [
        "5",
        "15",
        "120",
        "오류 발생"
      ],
      "answer": "120",
      "explanation": "factorial(5) = 5 × 4 × 3 × 2 × 1 = 120. 쉘에서 함수를 정의해 명령어처럼 호출할 수 있습니다. 괄호가 덜 닫히면 쉘이 줄을 이어 받으며 앞에 ... 를 표시합니다.",
      "concept": "쉘에서 함수 정의 → 명령처럼 사용 (쉘 종료 시 사라짐)",
      "lang": "js",
      "id": "DB.9-b6470d"
    },
    {
      "type": "mcq",
      "prompt": "[p.6 재구성] 쉘을 처음 실행하고 db를 입력했을 때 출력되는 것과 그 의미는?",
      "choices": [
        "admin — 관리자 DB가 선택됨",
        "test — 기본으로 test DB가 선택되어 있음(아직 실제로 생성된 것은 아님)",
        "video — 마지막으로 쓴 DB",
        "아무것도 출력되지 않음"
      ],
      "answer": "test — 기본으로 test DB가 선택되어 있음(아직 실제로 생성된 것은 아님)",
      "explanation": "db는 현재 선택된 DB를 보여 주며 처음엔 test입니다. 하지만 데이터를 삽입하기 전에는 실제로 생성되지 않아 show dbs에 나오지 않습니다(교수님). use video로 다른 DB를 선택할 수 있습니다.",
      "concept": "db: 현재 DB 확인 / use DB이름: DB 선택 / show dbs: DB 목록",
      "lang": "js",
      "id": "DB.9-d50683"
    },
    {
      "type": "mcq",
      "prompt": "[p.8 재구성] db.movies.insertOne(movie) 실행 결과에 대한 설명으로 옳지 않은 것은?",
      "code": "{ acknowledged: true, insertedId: ObjectId(\"61a51613065f36387bf557b8\") }",
      "choices": [
        "acknowledged: true는 삽입이 잘 처리되었다는 뜻이다",
        "insertedId는 자동으로 만들어진 _id 값이다",
        "movies 컬렉션을 미리 만들어 두지 않았다면 오류가 난다",
        "결과 자체도 도큐먼트 형태로 반환된다"
      ],
      "answer": "movies 컬렉션을 미리 만들어 두지 않았다면 오류가 난다",
      "explanation": "몽고DB는 db.컬렉션이름으로 이름만 쓰면 컬렉션이 자동 생성되어 바로 저장됩니다. 도큐먼트에 _id를 넣지 않았으므로 ObjectId가 자동 생성되어 insertedId로 알려 줍니다. 교수님: 몽고DB는 모든 것을 도큐먼트로 다룸(결과값도).",
      "concept": "insertOne(도큐먼트) → { acknowledged, insertedId }\n_id 없으면 ObjectId 자동 생성, 컬렉션 자동 생성",
      "lang": "js",
      "id": "DB.9-566993"
    },
    {
      "type": "mcq",
      "prompt": "[p.8~9 재구성] find()와 findOne()의 차이로 옳은 것은?",
      "choices": [
        "find()는 첫 번째 하나만, findOne()은 모두 반환",
        "find()는 컬렉션의 모든(조건에 맞는) 도큐먼트, findOne()은 첫 번째 하나만 반환",
        "find()는 삭제, findOne()은 검색",
        "둘은 완전히 같다"
      ],
      "answer": "find()는 컬렉션의 모든(조건에 맞는) 도큐먼트, findOne()은 첫 번째 하나만 반환",
      "explanation": "find()는 모든 도큐먼트를 리스트로 돌려줍니다 — 대용량이면 위험해서 보통 조건(필터 도큐먼트)을 넣어 부분 검색합니다. findOne()은 찾은 것 중 첫 번째 하나만 보여 줘서 간단히 확인할 때 씁니다.",
      "concept": "find() — 여러 개(리스트) / findOne() — 하나\n예전 버전의 .pretty()는 보기 좋게 정렬 (지금은 자동)",
      "lang": "js",
      "id": "DB.9-9b7d40"
    },
    {
      "type": "mcq",
      "prompt": "[p.10 재구성] db.movies.updateOne({title : \"Star Wars: Episode 4 - A New Hope\"}, {$set : {reviews : []}}) 에서 두 매개변수의 역할로 옳은 것은?",
      "choices": [
        "① 새로 넣을 도큐먼트 ② 삭제 조건",
        "① 수정할 도큐먼트를 찾는 필터 ② 어떻게 수정할지 ($set으로 reviews를 빈 배열로)",
        "① 컬렉션 이름 ② 필드 이름",
        "① 정렬 기준 ② 출력할 필드"
      ],
      "answer": "① 수정할 도큐먼트를 찾는 필터 ② 어떻게 수정할지 ($set으로 reviews를 빈 배열로)",
      "explanation": "updateOne은 매개변수가 2개입니다: 첫째는 수정 대상을 찾는 필터 도큐먼트(title이 같은 것), 둘째는 수정 내용입니다. $set은 필드 값을 지정하는 연산자이고, [ ]는 빈 배열입니다. reviews 필드가 원래 없었지만 오류 없이 추가됩니다(관계형이면 오류).\nSQL로 치면 UPDATE movies SET reviews = … WHERE title = … 과 비슷합니다.",
      "concept": "updateOne(필터, {$set : {필드 : 값}}) — 필터 = WHERE, $set = SET 역할\n결과: matchedCount, modifiedCount",
      "lang": "js",
      "id": "DB.9-d0870d"
    },
    {
      "type": "mcq",
      "prompt": "[p.11 재구성] deleteOne에 넘기는 매개변수는?",
      "choices": [
        "삭제할 컬렉션 이름",
        "삭제할 도큐먼트를 찾는 필터 도큐먼트",
        "삭제할 필드 이름 목록",
        "아무것도 넘기지 않는다"
      ],
      "answer": "삭제할 도큐먼트를 찾는 필터 도큐먼트",
      "explanation": "deleteOne(필터)·deleteMany(필터)는 매개변수 1개 = 삭제 조건 도큐먼트입니다. 결과 deletedCount: 1이면 하나가 삭제된 것이고, find()로 확인하면 아무것도 없습니다.",
      "concept": "deleteOne(필터) / deleteMany(필터) → { acknowledged, deletedCount }",
      "lang": "js",
      "id": "DB.9-5526b6"
    },
    {
      "type": "mcq",
      "prompt": "[p.12 재구성] JSON에는 없지만 몽고DB가 추가로 지원하는 데이터형이 아닌 것은?",
      "choices": [
        "날짜형",
        "정규 표현식",
        "함수(코드)",
        "불리언"
      ],
      "answer": "불리언",
      "explanation": "불리언(true/false)은 JSON도 원래 지원합니다. JSON의 기본형은 null, 불리언, 숫자, 문자열, 배열, 객체이고, 몽고DB는 여기에 날짜형, 함수, 정규 표현식 등을 추가로 지원합니다(p.12).",
      "concept": "JSON: null · 불리언 · 숫자 · 문자열 · 배열 · 객체\n몽고DB 추가: 날짜 · 정규 표현식 · 코드(함수) · ObjectId 등",
      "lang": "js",
      "id": "DB.9-bd5ad6"
    },
    {
      "type": "mcq",
      "prompt": "[p.12~14 재구성] 데이터형과 예의 짝으로 옳지 않은 것은?",
      "choices": [
        "정규 표현식 — {\"x\" : /foobar/i}",
        "내장 도큐먼트 — {\"x\" : {\"foo\" : \"bar\"}}",
        "날짜 — {\"x\" : new Date()}",
        "배열 — {\"x\" : \"a, b, c\"}"
      ],
      "answer": "배열 — {\"x\" : \"a, b, c\"}",
      "explanation": "\"a, b, c\"는 쉼표가 들어 있는 문자열 하나입니다. 배열은 대괄호로 {\"x\" : [\"a\", \"b\", \"c\"]} 처럼 씁니다. (9장 1NF에서 한 칸에 여러 값을 넣으면 안 된다고 배운 것과 비교해 보세요 — 몽고DB는 배열형으로 정식 지원)",
      "concept": "배열: [ ] / 내장 도큐먼트: { } 안의 { } / 정규 표현식: /패턴/옵션 / 날짜: new Date()",
      "lang": "js",
      "id": "DB.9-313f4a"
    },
    {
      "type": "tf",
      "prompt": "몽고DB의 불리언 값은 True / False처럼 첫 글자를 대문자로 쓴다.",
      "answer": false,
      "explanation": "몽고DB(자바스크립트)의 불리언은 소문자 true / false입니다(교수님 강조). 파이썬의 True / False와 헷갈리지 않도록 주의하세요.",
      "concept": "불리언: true / false (소문자), null도 소문자",
      "lang": "js",
      "id": "DB.9-f6109e"
    },
    {
      "type": "mcq",
      "prompt": "[p.12 재구성] 몽고DB의 숫자 데이터는 기본적으로 어떤 형식을 기반으로 할까?",
      "choices": [
        "32비트 정수",
        "64비트 부동소수점",
        "고정 소수점 DECIMAL",
        "문자열"
      ],
      "answer": "64비트 부동소수점",
      "explanation": "슬라이드 p.12: 숫자 데이터는 64비트 부동소수점 수를 기반으로 사용합니다. 예) {\"x\" : 3.14}, {\"x\" : 3}.",
      "concept": "숫자 = 64비트 부동소수점 기반",
      "lang": "js",
      "id": "DB.9-ff099c"
    },
    {
      "prompt": "[p.6 실습] 현재 선택된 데이터베이스를 확인하는 명령을 입력하자.",
      "answer": "db",
      "blocks": [
        "db"
      ],
      "distractors": [
        "show dbs",
        "use"
      ],
      "explanation": "db만 입력하면 현재 선택된 DB 이름이 출력됩니다(처음엔 test).",
      "concept": "db — 현재 DB 확인",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-411338"
    },
    {
      "prompt": "[p.6 실습] video 데이터베이스를 선택(사용)하는 명령을 입력하자.",
      "answer": "use video",
      "blocks": [
        "use",
        "video"
      ],
      "distractors": [
        "db",
        "show"
      ],
      "explanation": "use DB이름 으로 DB를 선택합니다. 출력: switched to db video. 선택만으로는 DB가 생성되지 않고, 데이터를 넣을 때 생성됩니다.",
      "concept": "use DB이름 — DB 선택 (쉘 보조 명령)",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-b64807"
    },
    {
      "prompt": "[p.6 실습] 서버에 있는 모든 데이터베이스 목록을 출력하는 명령을 입력하자.",
      "answer": "show dbs",
      "blocks": [
        "show",
        "dbs"
      ],
      "distractors": [
        "db",
        "collections"
      ],
      "explanation": "show dbs는 서버의 모든 DB를 보여 줍니다. 아직 데이터가 없는 DB(test 등)는 목록에 나오지 않습니다. 컬렉션 목록은 show collections.",
      "concept": "show dbs — DB 목록 / show collections — 컬렉션 목록",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-248f92"
    },
    {
      "prompt": "[p.7 실습] title이 \"Star Wars: Episode 4 - A New Hope\", director가 \"George Lucas\", year가 1977인 도큐먼트를 movie 변수에 담자.",
      "answer": "movie = {\"title\" : \"Star Wars: Episode 4 - A New Hope\", \"director\" : \"George Lucas\", \"year\" : 1977}",
      "blocks": [
        "movie",
        "=",
        "{",
        "\"title\" :",
        "\"Star Wars: Episode 4 - A New Hope\",",
        "\"director\" :",
        "\"George Lucas\",",
        "\"year\" :",
        "1977",
        "}"
      ],
      "distractors": [
        "\"1977\"",
        "[",
        "db.movies"
      ],
      "explanation": "도큐먼트는 { } 안에 키 : 값 쌍을 쉼표로 구분해 씁니다(마지막 쌍 뒤에는 쉼표 없음). year는 숫자이므로 따옴표 없이 1977 — \"1977\"로 쓰면 문자열이 되어 다른 데이터형입니다(몽고DB는 데이터형 구분).\n이 단계에서는 변수에 담아 메모리에만 있고, 아직 DB에 저장되지 않았습니다.\n(슬라이드 p.7의 'Start Wars'는 오타로 보여 여기서는 'Star Wars'로 통일)",
      "concept": "도큐먼트 = {키 : 값, 키 : 값} — 키는 문자열(따옴표 생략 가능), 숫자는 따옴표 X",
      "lang": "js",
      "check": "text",
      "acceptableAnswers": [
        "movie = {title : \"Star Wars: Episode 4 - A New Hope\", director : \"George Lucas\", year : 1977}"
      ],
      "type": "code",
      "id": "DB.9-1d013f"
    },
    {
      "prompt": "[p.8 실습] movie 변수에 담긴 도큐먼트를 movies 컬렉션에 하나 삽입하자.",
      "answer": "db.movies.insertOne(movie)",
      "blocks": [
        "db.movies",
        ".insertOne(",
        "movie",
        ")"
      ],
      "distractors": [
        ".find(",
        ".insert(",
        "video"
      ],
      "explanation": "db.컬렉션이름.insertOne(도큐먼트). movies 컬렉션이 없으면 자동으로 만들어지고, _id(ObjectId)도 자동 생성됩니다. 결과 { acknowledged: true, insertedId: ObjectId(...) }.",
      "concept": "db.컬렉션.insertOne(도큐먼트) — 하나 삽입 (여러 개는 insertMany)",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-3a7500"
    },
    {
      "prompt": "[p.8 실습] movies 컬렉션의 모든 도큐먼트를 검색하자.",
      "answer": "db.movies.find()",
      "blocks": [
        "db.movies",
        ".find(",
        ")"
      ],
      "distractors": [
        ".findOne(",
        "movie"
      ],
      "explanation": "find()는 조건 없이 호출하면 모든 도큐먼트를 리스트로 반환합니다. 예전 버전에서는 .pretty()를 붙여 보기 좋게 정렬했습니다.",
      "concept": "db.컬렉션.find() — 전체 검색 / find(필터) — 조건 검색",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-11ae25"
    },
    {
      "prompt": "[p.9 실습] movies 컬렉션에서 도큐먼트 하나(첫 번째)만 검색하자.",
      "answer": "db.movies.findOne()",
      "blocks": [
        "db.movies",
        ".findOne(",
        ")"
      ],
      "distractors": [
        ".find(",
        ".deleteOne("
      ],
      "explanation": "findOne()은 찾은 도큐먼트 중 첫 번째 하나만 반환합니다. 데이터가 들어갔는지 간단히 확인할 때 씁니다.",
      "concept": "db.컬렉션.findOne() — 하나만 검색",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-e74d4b"
    },
    {
      "prompt": "[p.10 실습] title이 \"Star Wars: Episode 4 - A New Hope\"인 도큐먼트를 찾아 reviews 필드를 빈 배열로 설정하자. ($set 사용)",
      "answer": "db.movies.updateOne({title : \"Star Wars: Episode 4 - A New Hope\"}, {$set : {reviews : []}})",
      "blocks": [
        "db.movies",
        ".updateOne(",
        "{title :",
        "\"Star Wars: Episode 4 - A New Hope\"",
        "},",
        "{$set :",
        "{reviews :",
        "[]",
        "}}",
        ")"
      ],
      "distractors": [
        "{}",
        "$get :",
        ".insertOne("
      ],
      "explanation": "updateOne(필터, 수정 내용): ① {title : \"…\"} 로 대상 찾기 ② {$set : {reviews : []}} 로 reviews 필드 값을 빈 배열로 지정. reviews가 원래 없던 필드여도 오류 없이 추가됩니다.\n괄호 짝에 주의: $set의 값이 또 도큐먼트라 }} 로 두 번 닫습니다. 키에 따옴표를 붙여도({\"title\" : …}) 정답입니다.",
      "concept": "updateOne(필터, {$set : {필드 : 값}}) — SQL의 UPDATE … SET … WHERE … 에 대응",
      "lang": "js",
      "check": "text",
      "acceptableAnswers": [
        "db.movies.updateOne({\"title\" : \"Star Wars: Episode 4 - A New Hope\"}, {\"$set\" : {\"reviews\" : []}})"
      ],
      "type": "code",
      "id": "DB.9-dc3d97"
    },
    {
      "prompt": "[p.11 실습] title이 \"Star Wars: Episode 4 - A New Hope\"인 도큐먼트 하나를 movies 컬렉션에서 삭제하자.",
      "answer": "db.movies.deleteOne({title : \"Star Wars: Episode 4 - A New Hope\"})",
      "blocks": [
        "db.movies",
        ".deleteOne(",
        "{title :",
        "\"Star Wars: Episode 4 - A New Hope\"",
        "}",
        ")"
      ],
      "distractors": [
        ".remove(",
        "{$set :",
        ".drop("
      ],
      "explanation": "deleteOne(필터) — 필터에 맞는 첫 번째 도큐먼트 하나를 삭제합니다. 결과 { acknowledged: true, deletedCount: 1 }. 조건에 맞는 것을 모두 지우려면 deleteMany.",
      "concept": "deleteOne(필터) / deleteMany(필터) — SQL의 DELETE FROM … WHERE … 에 대응",
      "lang": "js",
      "check": "text",
      "acceptableAnswers": [
        "db.movies.deleteOne({\"title\" : \"Star Wars: Episode 4 - A New Hope\"})"
      ],
      "type": "code",
      "id": "DB.9-7ec553"
    },
    {
      "prompt": "[p.5 실습] 쉘에서 n의 팩토리얼을 구하는 함수 factorial을 정의하자. (n이 1 이하이면 1을 반환, 아니면 n * factorial(n - 1)을 반환)",
      "answer": "function factorial(n) { if (n <= 1) return 1; return n * factorial(n - 1); }",
      "blocks": [
        "function",
        "factorial(n)",
        "{",
        "if",
        "(n <= 1)",
        "return",
        "1;",
        "return",
        "n * factorial(n - 1);",
        "}"
      ],
      "distractors": [
        "def",
        "(n >= 1)"
      ],
      "explanation": "쉘은 자바스크립트 해석기이므로 자바스크립트 함수 문법(function 이름(매개변수) { … })을 그대로 씁니다. 파이썬의 def가 아닙니다. 정의한 뒤 factorial(5)를 호출하면 120. 쉘을 끄면 이 함수는 사라집니다.",
      "concept": "쉘에서 함수 정의 → 명령처럼 호출 (p.5)",
      "lang": "js",
      "check": "text",
      "type": "code",
      "id": "DB.9-bcc24d"
    }
  ]
};
