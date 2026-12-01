// 진행상황 저장: Firestore(계정별 클라우드 저장, 기기 간 동기화).
// 로그인 세션(uid)만 로컬에 남기고, 실제 진행 데이터는 항상 Firestore가 기준.
import { db } from "./firebaseConfig.js";
import {
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

// 일일 목표 XP. 소단원 하나가 문제 10~12개(정답 시 +10XP)이므로, 한 소단원을
// 거의 다 풀어야 채워지는 값으로 잡는다 (문제 2개만 풀고 끝나는 걸 방지).
export const DAILY_GOAL = 100;

function defaultState() {
  return {
    xp: 0,
    todayXP: 0,
    streak: 0,
    lastActiveDate: null, // "YYYY-MM-DD"
    completedUnits: {}, // unitId -> { bestScore: 0-100, lastDone: dateStr, times: n }
    reviewQueue: [], // 오답노트: [{ key, unitId, questionId, wrongCount, lastWrong }]
    lessonProgress: {}, // unitId -> { phase, idx, curId, correct, xp, retry: [qid], total } | null (이어 풀기)
    activityLog: {}, // dateStr -> xpEarnedThatDay (스트릭 캘린더용)
  };
}

let state = defaultState();
let currentUserId = null;

// 로그인 직후 1회 호출: Firestore에서 이 사용자의 문서를 불러와 state를 채운다.
export async function initState(uid) {
  currentUserId = uid;
  const snap = await getDoc(doc(db, "users", uid));
  state = { ...defaultState(), ...(snap.exists() ? snap.data() : {}) };
}

function persist() {
  if (!currentUserId) return;
  // fire-and-forget: 화면은 메모리 상의 state로 즉시 갱신되고, 저장은 백그라운드에서 진행.
  setDoc(doc(db, "users", currentUserId), state, { merge: true }).catch(() => {});
}

export function getState() {
  return state;
}

export function getCurrentUserId() {
  return currentUserId;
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
  persist();
}

// mode: "normal"(처음 풀기) | "retry"(세션 끝에 틀린 문제 다시 풀기) | "review"(오답노트에서 다시 풀기)
// - 틀리면 오답노트(reviewQueue)에 추가(이미 있으면 틀린 횟수 +1)
// - normal/review에서 맞히면 오답노트에서 빠짐. retry는 방금 정답을 본 직후라 빼지 않음
export function recordAnswer(unitId, questionId, correct, mode = "normal") {
  const gained = mode === "retry" ? (correct ? 5 : 0) : correct ? 10 : 2;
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
    if (idx === -1) state.reviewQueue.push({ key, unitId, questionId, wrongCount: 1, lastWrong: today });
    else {
      const e = state.reviewQueue[idx];
      e.wrongCount = (e.wrongCount || 1) + 1;
      e.lastWrong = today;
    }
  } else if (idx !== -1 && mode !== "retry") {
    state.reviewQueue.splice(idx, 1);
  }

  persist();
  return gained;
}

// 오답노트에서 직접 빼기 ("이해했어요") 또는 더 이상 없는 문제 정리
export function removeFromReview(keys) {
  const set = new Set(Array.isArray(keys) ? keys : [keys]);
  state.reviewQueue = state.reviewQueue.filter((q) => !set.has(q.key));
  persist();
}

// ---- 이어 풀기 (소단원별 진행 위치) ----
// Firestore merge 저장은 지운 키를 남겨두므로, 지울 때는 null로 덮어씀
export function getLessonProgress(unitId) {
  const p = state.lessonProgress && state.lessonProgress[unitId];
  return p || null;
}

export function saveLessonProgress(unitId, data) {
  state.lessonProgress = { ...(state.lessonProgress || {}), [unitId]: data };
  persist();
}

export function clearLessonProgress(unitId) {
  saveLessonProgress(unitId, null);
}

export function completeUnit(unitId, scorePercent) {
  const prev = state.completedUnits[unitId];
  state.completedUnits[unitId] = {
    bestScore: Math.max(prev?.bestScore ?? 0, scorePercent),
    lastDone: todayStr(),
    times: (prev?.times ?? 0) + 1,
  };
  persist();
}

export function isUnitCompleted(unitId) {
  return Boolean(state.completedUnits[unitId]);
}

export function resetAll() {
  state = defaultState();
  persist();
}

export function getReviewQueue() {
  return state.reviewQueue;
}
