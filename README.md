# PyStreak

매일 조금씩, 파이썬·판다스·머신러닝 문법을 복습하는 나만의 듀오링고 스타일 학습 앱.
빌드 도구 없이 순수 HTML/CSS/JS로 만든 PWA (안드로이드에 "앱처럼" 설치 가능).

## 로컬에서 실행해보기

```bash
cd PyStreak
python -m http.server 8000
```

브라우저에서 http://localhost:8000 접속. (파일을 그냥 더블클릭해서 열면 모듈 로딩이 막히므로 반드시 서버로 열어야 함)

## 안드로이드에 설치하기 (GitHub Pages 배포 후)

1. 이 저장소를 GitHub에 push
2. 저장소 Settings → Pages → Branch를 `main` (루트 `/`)으로 설정 → Save
3. 몇 분 뒤 `https://<사용자아이디>.github.io/<저장소이름>/` 접속 가능
4. 안드로이드 크롬에서 위 주소로 접속 → 메뉴(⋮) → "홈 화면에 추가" (또는 자동으로 뜨는 설치 배너)
5. 홈 화면 아이콘으로 실행하면 주소창 없이 앱처럼 열림. 첫 접속 이후에는 오프라인에서도 동작.

## 진행상황 저장 (계정, Firebase)

이름 + 생년월일로 로그인하며, 진행상황(XP, 스트릭, 완료 기록, 오답 노트)은 Firebase Firestore에
저장됩니다. 같은 이름으로 다른 기기에서 로그인하면 기록이 그대로 이어집니다.
(⚠️ 비밀번호는 없습니다 - 앱 코드가 공개되어 있고 이름을 아는 사람은 그 계정의 기록을 보거나 바꿀 수
있습니다. 개인/소규모 용도로 의도적으로 단순화한 설계입니다.)

기기 로컬에는 "지금 로그인된 계정이 누구인지"만 저장되고(`localStorage`의 `pystreak_uid`), 실제
데이터는 전부 Firestore에 있습니다. 통계 화면의 "다른 계정으로 전환"으로 로그아웃(이 기기의 로그인
정보만 지움, 클라우드 데이터는 안전)할 수 있고, "진행상황 초기화"는 그 계정의 클라우드 기록 자체를
지웁니다.

### Firebase 프로젝트 설정하는 법 (최초 1회)

1. https://console.firebase.google.com 접속, Google 계정으로 로그인
2. "프로젝트 추가" → 이름 입력(예: PyStreak) → Google Analytics는 꺼도 무방 → 프로젝트 생성
3. 왼쪽 메뉴에서 **Firestore Database** → "데이터베이스 만들기" → 프로덕션 모드 → 리전은 아무거나(가까운 걸로, 예: `asia-northeast3`) 선택
4. Firestore의 **규칙(Rules)** 탭으로 이동해 아래 내용을 붙여넣고 게시(Publish):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read: if true;
         allow create: if request.resource.data.name is string
                       && request.resource.data.birthdate is string;
         allow update: if resource.data.name == request.resource.data.name
                       && resource.data.birthdate == request.resource.data.birthdate;
         allow delete: if false;
       }
     }
   }
   ```
5. 프로젝트 개요(⚙️ 톱니바퀴 → 프로젝트 설정) → 아래로 스크롤 → "내 앱" → 웹 아이콘(`</>`)으로 앱 등록 (이름 아무거나) → Firebase Hosting은 체크 안 해도 됨
6. 등록하면 `firebaseConfig` 객체(apiKey, projectId 등)가 나타남 → `js/firebaseConfig.js`의
   `PASTE_...` 자리에 그대로 채워넣기
7. git commit & push하면 GitHub Pages에 반영됨

## 콘텐츠 구조 (새 챕터/소단원 추가하는 법)

- `js/curriculum.js`: 챕터/소단원 목록. `status: "locked"`인 챕터는 스킬트리에 "준비 중"으로만 보이고 문제가 없음.
  새 소단원을 열려면 여기 항목을 추가/status를 `"ready"`로 바꾸면 됨.
- `data/lessons/ch{챕터}-{소단원}.js`: 실제 문제 데이터. 예: `ch3-1.js`는 3.1 소단원.
  각 파일은 아래 형태의 객체를 `export default`:

  ```js
  export default {
    id: "3.1", chapterId: 3, title: "CSV/JSON 다루기",
    questions: [
      {
        id: "3.1-1",
        type: "predict", // mcq | predict | fill | order | tf
        code: "...",      // 선택: 코드 스니펫 (order 타입은 code 대신 lines 사용)
        prompt: "...",
        choices: [...],    // mcq/predict/tf 타입에 필요
        answer: "...",     // 정답
        explanation: "...", // 오답/정답 후 보여줄 해설
      },
    ],
  };
  ```

  - `order` 타입은 `choices`/`answer` 대신 `lines: [정답 순서의 코드 줄들]`을 씀 (엔진이 자동으로 섞어서 보여줌)
  - `fill` 타입은 `acceptableAnswers: [...]`로 정답을 여러 개 허용할 수 있음
  - `output: "..."`(선택): 코드 아래에 '▶ 실행 결과' 블록으로 표시 (결과 해석 문제용)
  - `essay` 타입: 서술형. `answer`(모범 답안) + `keywords: ["A|B", ...]`(키워드 칩, `|`는 둘 중 하나) → 학습자가 모범 답안과 비교해 스스로 채점
  - `code` 타입 + `lang: "python"`, `check: "text"`: 파이썬 한 줄 직접 입력. 띄어쓰기·따옴표·키워드 인자 순서가 달라도 정답 처리

### 3-2 머신러닝 준비 (ML 챕터) 문제 수정하기

- 원본은 `tools/ml_gen/u1.py ~ u8.py`(단원별 노트·문제), 공통 함수는 `tools/ml_gen/common.py`
- 수정 후 `python3 tools/ml_gen/build.py` → `data/lessons/chML-1.js ~ chML-8.js` 재생성 (문제 id는 내용 해시라 해설·정답만 고치면 id 유지)
- 시험 범위 밖 단원은 `js/curriculum.js`에서 해당 단원 `status`를 `"locked"`로 바꾸면 숨겨짐

### 3-2 머신러닝 기말 (MF 챕터) 문제 수정하기

- 교수님 기말 출제 안내(12/7 녹음) 기준: MF.1 시험 안내 → MF.2~MF.7 여섯 파트(LightGBM·K-Means·PCA·Q-learning·자전거·안전운전자) → MF.8 서술 총정리·녹음 교정본
- 원본은 `tools/mlf_gen/f1.py ~ f8.py`(단원별 노트·문제), 공통 함수는 `tools/ml_gen/common.py`를 그대로 사용
- 보강 노트·문제(부스팅 갱신식·g/Gain·ROC-AUC·components_ 등)는 `tools/mlf_gen/plus.py`에 단원별로 모아 두고, 빌드 때 각 단원 뒤에 이어 붙임
- 수정 후 `python3 tools/mlf_gen/build.py` → `data/lessons/chMF-1.js ~ chMF-8.js` 재생성

### 3-2 인공지능 수학 준비 (AI 챕터) 문제 수정하기

- 원본은 `tools/ai_gen/notes.py`(노트) · `tools/ai_gen/qs.py`(문제), 수정 후 `python3 tools/ai_gen/build.py` → `data/lessons/chAI-1.js` 재생성
- 노트·문제·해설 텍스트에서 `$...$`(인라인) · `$$...$$`(가운데) 로 쓴 수식은 빌드 시 `\( \)` · `\[ \]` 로 바뀌고, 앱에서 KaTeX(`vendor/katex`, `js/math.js`)가 그려 줌.
  KaTeX는 화면에 수식 표기가 있을 때만 불러오므로 다른 챕터에는 영향이 없음
- 노트 블록 추가 타입: `math`(가운데 수식) · `key`(검은 강조 박스) · `diff`(BEFORE/AFTER 코드) · `cm`(코드 + 아래 대응 수식).
  코드 줄 앞의 `>>` 는 그 줄을 노란색으로 강조 (직전 챕터에서 바뀐 줄)

새 파일을 추가해도 `service-worker.js`는 수정할 필요 없음 (방문 시 자동으로 캐시에 쌓임).

## 현재 진행 상태

- ✅ Chapter 1~2 (Python 기초/심화, 16개 소단원): 문제 완성
- 🔒 Chapter 3~12 (데이터 입출력 ~ 딥러닝): 스킬트리 골격만 있고 문제는 추후 추가 예정
