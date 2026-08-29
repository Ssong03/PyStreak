// 로컬 진행상황 저장 (localStorage). 서버 없음 - 이 기기에만 저장됨.
const KEY = "pystreak_state_v1";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function defaultState() {
  return {
    xp: 0,
    todayXP: 0,
    dailyGoal: 20,
    streak: 0,
    lastActiveDate: null, // "YYYY-MM-DD"
    completedUnits: {}, // unitId -> { bestScore: 0-100, lastDone: dateStr, times: n }
    reviewQueue: [], // [{ unitId, questionId }]
    activityLog: {}, // dateStr -> xpEarnedThatDay (스트릭 캘린더용)
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch (e) {
    return defaultState();
  }
}

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    // localStorage 사용 불가 (프라이빗 모드 등) - 무시하고 메모리에서만 유지
  }
}

let state = load();

export function getState() {
  return state;
}

// 자정이 지나면 오늘 XP를 리셋하고, 어제 활동이 없었으면 스트릭을 끊는다.
export function ensureDayRollover() {
  const today = todayStr();
  if (state.lastActiveDate === today) return; // 오늘 이미 활동함

  if (state.lastActiveDate) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(yesterday.getDate()).padStart(2, "0")}`;
    if (state.lastActiveDate !== yStr) {
      state.streak = 0; // 하루 이상 건너뛰었으면 스트릭 초기화
    }
  }
  state.todayXP = 0;
  save(state);
}

export function recordAnswer(unitId, questionId, correct) {
  const gained = correct ? 10 : 2;
  state.xp += gained;
  state.todayXP += gained;

  const today = todayStr();
  if (state.lastActiveDate !== today) {
    state.streak += 1;
    state.lastActiveDate = today;
  }
  state.activityLog[today] = (state.activityLog[today] || 0) + gained;

  const key = `${unitId}::${questionId}`;
  const idx = state.reviewQueue.findIndex((q) => q.key === key);
  if (!correct) {
    if (idx === -1) state.reviewQueue.push({ key, unitId, questionId });
  } else if (idx !== -1) {
    state.reviewQueue.splice(idx, 1);
  }

  save(state);
  return gained;
}

export function completeUnit(unitId, scorePercent) {
  const prev = state.completedUnits[unitId];
  state.completedUnits[unitId] = {
    bestScore: Math.max(prev?.bestScore ?? 0, scorePercent),
    lastDone: todayStr(),
    times: (prev?.times ?? 0) + 1,
  };
  save(state);
}

export function isUnitCompleted(unitId) {
  return Boolean(state.completedUnits[unitId]);
}

export function resetAll() {
  state = defaultState();
  save(state);
}

export function getReviewQueue() {
  return state.reviewQueue;
}
