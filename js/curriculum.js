// 커리큘럼 메타데이터: 챕터 -> 소단원
// 챕터의 status: "ready" | "locked" — 소단원에 개별 status가 없을 때 쓰이는 기본값.
// 소단원에 status를 직접 쓰면 챕터 기본값을 덮어씀 — 챕터를 통째로 열지 않고
// 소단원 하나씩 채워나갈 때 사용 (예: locked 챕터 안에 ready 소단원 하나만 두기).
// hideId: true면 챕터 헤더에 "id." 접두어를 붙이지 않음 (번호 없는 특별 챕터용)
export const CURRICULUM = [
  {
    // 인공지능 수학 기말 대비: 11/02~12/02 실습 코드에서 바뀌는 줄과 계산식
    // 문제 원본: tools/ai_gen/u1.py → python3 tools/ai_gen/build.py 로 data/lessons/chAI-1.js 재생성
    id: "AI",
    hideId: true,
    title: "3-2 인공지능 수학 준비",
    icon: "🧮",
    status: "locked",
    units: [
      { id: "AI.1", title: "역전파 코드 변경 추적 — 바뀌는 줄·계산식 빈칸 채우기", status: "ready" },
    ],
  },
  {
    id: "DB",
    hideId: true,
    title: "3-2 데이터베이스 준비",
    icon: "🗄️",
    status: "locked",
    units: [
      { id: "DB.1", title: "중간고사 범위 — SQL 기초 핵심", status: "ready" },
      { id: "DB.2", title: "7장 SQL① — 집계·그룹·조인·부속 질의", status: "ready" },
      { id: "DB.3", title: "7장 SQL① — 데이터 삽입·수정·삭제", status: "ready" },
      { id: "DB.4", title: "7장 SQL② — 뷰", status: "ready" },
      { id: "DB.5", title: "9장 정규화", status: "ready" },
      { id: "DB.6", title: "10장 트랜잭션·회복·병행 제어", status: "ready" },
      { id: "DB.7", title: "11장 보안과 권한 관리", status: "ready" },
      { id: "DB.8", title: "몽고DB① — NoSQL과 몽고DB", status: "ready" },
      { id: "DB.9", title: "몽고DB② — 몽고DB 쉘", status: "ready" },
    ],
  },
  {
    // 머신러닝 기말: 교수님 출제 안내(12/7 녹음) 기준 6파트 + 안내 + 서술 총정리
    // 문제 원본: tools/mlf_gen/f*.py → python3 tools/mlf_gen/build.py 로 data/lessons/chMF-*.js 재생성
    id: "MF",
    hideId: true,
    title: "3-2 머신러닝 기말",
    icon: "📝",
    status: "locked",
    units: [
      { id: "MF.1", title: "시험 안내 — 운영·문제 형식·채점 규칙 (교수님 말씀)", status: "ready" },
      { id: "MF.2", title: "① LightGBM — 파라미터 빈칸·과적합 판단·XGBoost 비교", status: "ready" },
      { id: "MF.3", title: "② K-Means — KNN 비교·표준화·이너셔·실루엣·페르소나", status: "ready" },
      { id: "MF.4", title: "③ PCA — 주성분 의미·직교·fit_transform vs transform·표준화", status: "ready" },
      { id: "MF.5", title: "④ Q-learning — 벨만 방정식·학습률·할인율·탐험률·slippery", status: "ready" },
      { id: "MF.6", title: "⑤ 프로젝트① 자전거 + RandomForest — RMSLE·누수·log1p/expm1·시간대", status: "ready" },
      { id: "MF.7", title: "⑥ 프로젝트② 안전운전자 — ROC-AUC·Gini·임계값·혼동행렬·stratify", status: "ready" },
      { id: "MF.8", title: "서술 총정리 — 공통 개념 · 교수님 말씀 원문(교정본)", status: "ready" },
    ],
  },
  {
    // 시험 범위(9~14주차) 세부 공지 후 범위 밖 단원은 status: "locked"로 바꾸면 숨겨짐.
    // 문제 원본: tools/ml_gen/u*.py → python3 tools/ml_gen/build.py 로 data/lessons/chML-*.js 재생성
    id: "ML",
    hideId: true,
    title: "3-2 머신러닝 준비",
    icon: "🤖",
    status: "locked",
    units: [
      { id: "ML.1", title: "9주차 LightGBM① — 부스팅 원리·하이퍼파라미터", status: "ready" },
      { id: "ML.2", title: "9주차 LightGBM② — 이상거래 탐지 실습·평가·튜닝", status: "ready" },
      { id: "ML.3", title: "10주차 K-Means — 고객 소비패턴 군집화", status: "ready" },
      { id: "ML.4", title: "11주차 PCA — 주성분 분석(차원 축소)", status: "ready" },
      { id: "ML.5", title: "12주차 강화학습 — Q-learning (FrozenLake·Taxi)", status: "ready" },
      { id: "ML.6", title: "13주차 프로젝트① — 문제 정의·누수·EDA·피처 구성", status: "ready" },
      { id: "ML.7", title: "13주차 프로젝트② — 모델 비교·평가·개선 (+ casual 예측)", status: "ready" },
      { id: "ML.8", title: "특이한 전처리 모아보기 — 9~13주차 교차 정리", status: "ready" },
    ],
  },
  {
    id: 1,
    title: "Python 기초",
    icon: "🐍",
    status: "ready",
    units: [
      { id: "1.1", title: "변수와 자료형" },
      { id: "1.2", title: "문자열 다루기" },
      { id: "1.3", title: "리스트" },
      { id: "1.4", title: "튜플과 집합" },
      { id: "1.5", title: "딕셔너리" },
      { id: "1.6", title: "조건문과 반복문" },
      { id: "1.7", title: "List/Dict Comprehension" },
      { id: "1.8", title: "함수 정의와 매개변수" },
      { id: "1.9", title: "람다·제너레이터·데코레이터" },
    ],
  },
  {
    id: 2,
    title: "Python 심화",
    icon: "🧩",
    status: "ready",
    units: [
      { id: "2.1", title: "예외 처리" },
      { id: "2.2", title: "클래스 기초" },
      { id: "2.3", title: "상속과 프로퍼티" },
      { id: "2.4", title: "모듈과 패키지" },
      { id: "2.5", title: "파일과 경로 다루기" },
      { id: "2.6", title: "정규표현식" },
      { id: "2.7", title: "특수 메서드(던더)" },
    ],
  },
  {
    id: 3,
    title: "데이터 입출력",
    icon: "📂",
    status: "locked",
    units: [
      { id: "3.1", title: "CSV/JSON 다루기", status: "ready" },
      { id: "3.2", title: "웹 데이터 수집 (requests/API)" },
      { id: "3.3", title: "웹 스크래핑 기초" },
      { id: "3.4", title: "SQLite 데이터베이스 기초" },
    ],
  },
  {
    id: 4,
    title: "NumPy",
    icon: "🔢",
    status: "locked",
    units: [
      { id: "4.1", title: "배열 생성과 인덱싱" },
      { id: "4.2", title: "배열 연산과 브로드캐스팅" },
    ],
  },
  {
    id: 5,
    title: "Pandas 기초",
    icon: "🐼",
    status: "locked",
    units: [
      { id: "5.1", title: "Series와 DataFrame" },
      { id: "5.2", title: "데이터 선택과 필터링" },
      { id: "5.3", title: "결측치 처리" },
      { id: "5.4", title: "데이터 병합" },
      { id: "5.5", title: "그룹화와 집계" },
    ],
  },
  {
    id: 6,
    title: "데이터 전처리",
    icon: "🧪",
    status: "locked",
    units: [
      { id: "6.1", title: "자료형 변환과 구간분할" },
      { id: "6.2", title: "인코딩 (Label/One-Hot)" },
      { id: "6.3", title: "표준화와 정규화" },
      { id: "6.4", title: "데이터 시각화 기초" },
    ],
  },
  {
    id: 7,
    title: "머신러닝 - 회귀",
    icon: "📈",
    status: "locked",
    units: [
      { id: "7.1", title: "선형/다중/다항 회귀" },
      { id: "7.2", title: "로지스틱 회귀" },
      { id: "7.3", title: "경사하강법과 손실함수" },
      { id: "7.4", title: "릿지/라쏘 정규화" },
    ],
  },
  {
    id: 8,
    title: "머신러닝 - 분류",
    icon: "🌳",
    status: "locked",
    units: [
      { id: "8.1", title: "KNN" },
      { id: "8.2", title: "결정 트리" },
      { id: "8.3", title: "나이브 베이즈 / SVM" },
    ],
  },
  {
    id: 9,
    title: "앙상블 학습",
    icon: "🌲",
    status: "locked",
    units: [
      { id: "9.1", title: "보팅과 배깅" },
      { id: "9.2", title: "부스팅" },
      { id: "9.3", title: "스태킹" },
    ],
  },
  {
    id: 10,
    title: "비지도학습",
    icon: "🔮",
    status: "locked",
    units: [
      { id: "10.1", title: "K-Means/계층적 군집화" },
      { id: "10.2", title: "DBSCAN/GMM" },
    ],
  },
  {
    id: 11,
    title: "모델 평가와 튜닝",
    icon: "🎯",
    status: "locked",
    units: [
      { id: "11.1", title: "Train/Test Split, 교차검증" },
      { id: "11.2", title: "Grid Search" },
      { id: "11.3", title: "평가지표" },
    ],
  },
  {
    id: 12,
    title: "딥러닝 & 시계열",
    icon: "🧠",
    status: "locked",
    units: [
      { id: "12.1", title: "CNN 기초" },
      { id: "12.2", title: "LSTM 시계열 예측" },
    ],
  },
];

export function findUnit(unitId) {
  for (const ch of CURRICULUM) {
    const u = ch.units.find((x) => x.id === unitId);
    if (u) return { chapter: ch, unit: u };
  }
  return null;
}

// 소단원 자체 status가 있으면 그걸, 없으면 챕터의 기본 status를 따름.
export function isUnitReady(chapter, unit) {
  return (unit.status || chapter.status) === "ready";
}

// 챕터 헤더의 "준비 중" 배지는 그 챕터에 열린 소단원이 하나도 없을 때만 표시.
export function isChapterFullyLocked(chapter) {
  return !chapter.units.some((u) => isUnitReady(chapter, u));
}

export function allReadyUnitIds() {
  return CURRICULUM.flatMap((c) => c.units.filter((u) => isUnitReady(c, u)).map((u) => u.id));
}

export function allReadyUnits() {
  return CURRICULUM.flatMap((c) => c.units.filter((u) => isUnitReady(c, u)));
}
