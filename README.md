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

## 진행상황 저장

모든 진행상황(XP, 스트릭, 완료 기록, 오답 노트)은 이 기기의 브라우저 localStorage에만 저장됩니다.
서버나 계정이 없으므로 기기를 바꾸면 진행상황이 이어지지 않습니다. (통계 화면의 "진행상황 초기화"로 언제든 리셋 가능)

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

새 파일을 추가해도 `service-worker.js`는 수정할 필요 없음 (방문 시 자동으로 캐시에 쌓임).

## 현재 진행 상태

- ✅ Chapter 1~2 (Python 기초/심화, 16개 소단원): 문제 완성
- 🔒 Chapter 3~12 (데이터 입출력 ~ 딥러닝): 스킬트리 골격만 있고 문제는 추후 추가 예정
