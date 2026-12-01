import { CURRICULUM, findUnit, isUnitReady, isChapterFullyLocked, allReadyUnits } from "./curriculum.js";
import {
  getState,
  initState,
  ensureDayRollover,
  recordAnswer,
  completeUnit,
  isUnitCompleted,
  resetAll,
  getReviewQueue,
  getCurrentUserId,
  DAILY_GOAL,
} from "./state.js";
import { renderQuestion, correctAnswerDisplay, renderNote } from "./lessonEngine.js";
import {
  getSavedUid,
  saveUid,
  clearUid,
  findUsersByName,
  createUser,
  formatBirthdate,
} from "./auth.js";
import { fetchTopUsers, fetchMyRank } from "./leaderboard.js";

const root = document.getElementById("app");

function unitFilePath(unitId) {
  const [major, minor] = unitId.split(".");
  return `../data/lessons/ch${major}-${minor}.js`;
}

async function loadUnitModule(unitId) {
  const mod = await import(unitFilePath(unitId));
  return mod.default;
}

async function loadUnitQuestions(unitId) {
  return (await loadUnitModule(unitId)).questions;
}

function el(tag, className, html) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function headerBarContent() {
  const s = getState();
  return `
    <div class="topbar-item">🔥 <b>${s.streak}</b></div>
    <div class="topbar-item">⭐ <b>${s.xp}</b> XP</div>
    <div class="topbar-item goal">오늘 ${Math.min(s.todayXP, DAILY_GOAL)}/${DAILY_GOAL}
      <div class="goal-bar"><div class="goal-fill" style="width:${Math.min(
        100,
        (s.todayXP / DAILY_GOAL) * 100
      )}%"></div></div>
    </div>
  `;
}

function headerBar() {
  const bar = el("div", "topbar");
  bar.innerHTML = headerBarContent();
  return bar;
}

function refreshHeaderBar() {
  const bar = root.querySelector(".topbar");
  if (bar) bar.innerHTML = headerBarContent();
}

function bottomNav(active) {
  const nav = el("div", "bottomnav");
  const items = [
    { id: "home", label: "🏠 홈", href: "#/home" },
    { id: "review", label: "🔁 복습", href: "#/review" },
    { id: "leaderboard", label: "🏆 순위", href: "#/leaderboard" },
    { id: "stats", label: "📊 통계", href: "#/stats" },
  ];
  items.forEach((it) => {
    const a = el("a", "nav-item" + (active === it.id ? " active" : ""), it.label);
    a.href = it.href;
    nav.appendChild(a);
  });
  return nav;
}

function renderHome() {
  ensureDayRollover();
  root.innerHTML = "";
  root.appendChild(headerBar());

  const main = el("div", "screen home");
  const reviewCount = getReviewQueue().length;
  if (reviewCount > 0) {
    const card = el(
      "a",
      "review-card",
      `🔁 복습하기 <span class="badge">${reviewCount}개 대기중</span>`
    );
    card.href = "#/review";
    main.appendChild(card);
  }

  CURRICULUM.forEach((chapter) => {
    const chSection = el("div", "chapter");
    const chHeader = el(
      "div",
      "chapter-header",
      `<span class="chapter-icon">${chapter.icon}</span> ${chapter.hideId ? "" : `${chapter.id}. `}${chapter.title}` +
        (isChapterFullyLocked(chapter) ? ' <span class="soon">준비 중</span>' : "")
    );
    chSection.appendChild(chHeader);

    const unitGrid = el("div", "unit-grid");
    chapter.units.forEach((unit) => {
      const locked = !isUnitReady(chapter, unit);
      const done = isUnitCompleted(unit.id);
      const node = el(
        "a",
        "unit-node" + (locked ? " locked" : "") + (done ? " done" : ""),
        `<span class="unit-id">${unit.id}</span><span class="unit-title">${unit.title}</span>` +
          (done ? '<span class="check">✓</span>' : "")
      );
      if (locked) {
        node.href = "javascript:void(0)";
        node.setAttribute("aria-disabled", "true");
      } else {
        node.href = `#/note/${unit.id}`;
      }
      unitGrid.appendChild(node);
    });
    chSection.appendChild(unitGrid);
    main.appendChild(chSection);
  });

  root.appendChild(main);
  root.appendChild(bottomNav("home"));
}

function renderLessonComplete(unitTitle, correct, total, xpGained) {
  root.innerHTML = "";
  const main = el("div", "screen complete");
  const pct = Math.round((correct / total) * 100);
  main.innerHTML = `
    <div class="complete-emoji">${pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪"}</div>
    <h2>${unitTitle} 완료!</h2>
    <div class="complete-stats">
      <div>정답 ${correct}/${total} (${pct}%)</div>
      <div>+${xpGained} XP 획득</div>
    </div>
  `;
  const btn = el("a", "btn btn-primary", "홈으로");
  btn.href = "#/home";
  main.appendChild(btn);
  root.appendChild(main);
}

function runLessonSession(questions, unitId, unitTitle, opts = {}) {
  root.innerHTML = "";
  const header = headerBar();
  root.appendChild(header);

  const progressWrap = el("div", "progress-wrap");
  const progressBar = el("div", "progress-bar");
  progressWrap.appendChild(progressBar);
  root.appendChild(progressWrap);

  const qContainer = el("div", "screen lesson");
  root.appendChild(qContainer);

  let idx = 0;
  let correctCount = 0;
  let totalXP = 0;

  function showQuestion() {
    progressBar.style.width = `${(idx / questions.length) * 100}%`;
    const q = questions[idx];
    renderQuestion(qContainer, q, (correct, userAnswer, extraHtml) => {
      totalXP += recordAnswer(opts.reviewUnitId?.(q) || unitId, q.id, correct);
      if (correct) correctCount++;
      refreshHeaderBar();
      showFeedback(q, correct, extraHtml);
    });
  }

  function showFeedback(q, correct, extraHtml = "") {
    const fb = el("div", "feedback " + (correct ? "correct" : "incorrect"));
    // 코드 작성 문제는 맞아도 모범 답안을 보여줌 (내 코드와 비교해 보도록)
    const showAnswer = !correct || q.type === "code";
    fb.innerHTML = `
      <div class="feedback-title">${correct ? "정답이에요! ✅" : "아쉬워요 ❌"}</div>
      ${
        showAnswer
          ? `<div class="feedback-answer">${q.type === "code" ? "모범 답안:" : "정답:"} <code>${escapeHtml(
              String(correctAnswerDisplay(q))
            )}</code></div>`
          : ""
      }
      ${extraHtml || ""}
      ${
        q.explanation
          ? `<div class="feedback-explain">${q.concept ? '<div class="feedback-label">🔎 해설 — 왜 이게 답일까?</div>' : ""}${escapeHtml(q.explanation)}</div>`
          : ""
      }
      ${
        q.concept
          ? `<div class="feedback-concept"><div class="feedback-label">📘 개념 정리</div>${escapeHtml(q.concept)}</div>`
          : ""
      }
    `;
    const nextBtn = el("button", "btn btn-primary", idx + 1 < questions.length ? "다음" : "완료");
    nextBtn.type = "button";
    fb.appendChild(nextBtn);
    qContainer.appendChild(fb);
    nextBtn.addEventListener("click", () => {
      idx++;
      if (idx < questions.length) {
        showQuestion();
      } else {
        progressBar.style.width = "100%";
        if (opts.onComplete) {
          opts.onComplete(correctCount, questions.length, totalXP);
        } else {
          const pct = Math.round((correctCount / questions.length) * 100);
          completeUnit(unitId, pct);
          renderLessonComplete(unitTitle, correctCount, questions.length, totalXP);
        }
      }
    });
  }

  showQuestion();
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function renderNoteScreen(unitId, pageIdx = 0) {
  const found = findUnit(unitId);
  if (!found) return location.assign("#/home");
  root.innerHTML = `<div class="screen loading">불러오는 중…</div>`;
  const mod = await loadUnitModule(unitId);
  const rawNote = mod.note && mod.note.length ? mod.note : null;
  // note가 아직 예전 형식(페이지 구분 없는 블록 배열)이면 1페이지짜리로 감싸서 호환 유지
  const pages = rawNote
    ? rawNote[0] && rawNote[0].blocks
      ? rawNote
      : [{ title: found.unit.title, blocks: rawNote }]
    : null;
  const idx = pages ? Math.max(0, Math.min(pageIdx, pages.length - 1)) : 0;

  root.innerHTML = "";
  root.appendChild(headerBar());

  const main = el("div", "screen note-screen");
  const titleRow = el(
    "div",
    "note-title-row",
    `<div class="note-title">${escapeHtml(unitId)} ${escapeHtml(found.unit.title)}</div>`
  );
  const skipLink = el("a", "note-skip-link", "바로 풀기 →");
  skipLink.href = `#/lesson/${unitId}`;
  titleRow.appendChild(skipLink);
  main.appendChild(titleRow);

  if (!pages) {
    main.appendChild(el("p", "note-p", "이 소단원은 요약노트가 아직 없어요. 바로 문제를 풀어보세요."));
    const startBtn = el("a", "btn btn-primary note-start-btn", "📝 문제 풀기 시작");
    startBtn.href = `#/lesson/${unitId}`;
    main.appendChild(startBtn);
    root.appendChild(main);
    return;
  }

  if (pages.length > 1) {
    const tabs = el("div", "note-tabs");
    pages.forEach((p, i) => {
      const tab = el(
        "button",
        "note-tab" + (i === idx ? " active" : ""),
        `${i + 1}. ${escapeHtml(p.title)}`
      );
      tab.type = "button";
      tab.addEventListener("click", () => renderNoteScreen(unitId, i));
      tabs.appendChild(tab);
    });
    main.appendChild(tabs);
    main.appendChild(
      el("div", "note-page-indicator", `${idx + 1} / ${pages.length} 페이지 — ${escapeHtml(pages[idx].title)}`)
    );
  }

  const noteBody = el("div", "note-body");
  main.appendChild(noteBody);
  renderNote(noteBody, pages[idx].blocks);

  const navRow = el("div", "note-nav-row");
  if (idx > 0) {
    const prevBtn = el("button", "btn btn-secondary note-nav-btn", "← 이전 페이지");
    prevBtn.type = "button";
    prevBtn.addEventListener("click", () => renderNoteScreen(unitId, idx - 1));
    navRow.appendChild(prevBtn);
  }
  if (idx < pages.length - 1) {
    const nextBtn = el("button", "btn btn-primary note-nav-btn", "다음 페이지 →");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => renderNoteScreen(unitId, idx + 1));
    navRow.appendChild(nextBtn);
  }
  if (navRow.children.length) main.appendChild(navRow);

  const startBtn = el("a", "btn btn-primary note-start-btn", "📝 문제 풀기 시작");
  startBtn.href = `#/lesson/${unitId}`;
  main.appendChild(startBtn);

  root.appendChild(main);
}

async function renderLesson(unitId) {
  const found = findUnit(unitId);
  if (!found) return location.assign("#/home");
  root.innerHTML = `<div class="screen loading">불러오는 중…</div>`;
  const questions = await loadUnitQuestions(unitId);
  runLessonSession(questions, unitId, `${unitId} ${found.unit.title}`);
}

async function renderReview() {
  const queue = getReviewQueue();
  if (queue.length === 0) {
    root.innerHTML = "";
    root.appendChild(headerBar());
    const main = el(
      "div",
      "screen home",
      `<div class="empty-state">🎉 복습할 문제가 없어요!<br/>오답이 생기면 여기 쌓여요.</div>`
    );
    root.appendChild(main);
    root.appendChild(bottomNav("review"));
    return;
  }
  root.innerHTML = `<div class="screen loading">불러오는 중…</div>`;

  const byUnit = {};
  queue.forEach((q) => {
    (byUnit[q.unitId] = byUnit[q.unitId] || []).push(q.questionId);
  });

  const questions = [];
  const qToUnit = new Map();
  for (const unitId of Object.keys(byUnit)) {
    const all = await loadUnitQuestions(unitId);
    all
      .filter((q) => byUnit[unitId].includes(q.id))
      .forEach((q) => {
        questions.push(q);
        qToUnit.set(q, unitId);
      });
  }

  runLessonSession(questions, null, "복습", {
    reviewUnitId: (q) => qToUnit.get(q),
    onComplete: (correct, total, xp) => {
      renderLessonComplete("복습", correct, total, xp);
    },
  });
}

async function renderLeaderboard() {
  root.innerHTML = "";
  root.appendChild(headerBar());
  const main = el("div", "screen leaderboard");
  main.innerHTML = `<div class="loading">불러오는 중…</div>`;
  root.appendChild(main);
  root.appendChild(bottomNav("leaderboard"));

  const myUid = getCurrentUserId();
  const myXp = getState().xp;
  let topUsers = [];
  let myRank = null;
  try {
    topUsers = await fetchTopUsers(50);
    const inTop = topUsers.some((u) => u.id === myUid);
    if (!inTop) myRank = await fetchMyRank(myXp);
  } catch (e) {
    main.innerHTML = `<div class="empty-state">순위를 불러오지 못했어요.<br/>잠시 후 다시 시도해주세요.</div>`;
    return;
  }

  const medal = (rank) => (rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank);
  main.innerHTML = `
    <div class="leaderboard-title">🏆 XP 랭킹</div>
    <div class="leaderboard-list">
      ${topUsers
        .map(
          (u) => `
        <div class="leaderboard-row${u.id === myUid ? " me" : ""}">
          <span class="leaderboard-rank">${medal(u.rank)}</span>
          <span class="leaderboard-name">${escapeHtml(u.name)}${u.id === myUid ? " (나)" : ""}</span>
          <span class="leaderboard-xp">${u.xp} XP</span>
        </div>`
        )
        .join("")}
    </div>
    ${
      myRank
        ? `<div class="leaderboard-myrank">내 순위: <b>${myRank}위</b> (${myXp} XP)</div>`
        : ""
    }
  `;
}

function renderStats() {
  const s = getState();
  root.innerHTML = "";
  root.appendChild(headerBar());
  const totalUnits = CURRICULUM.flatMap((c) => c.units).length;
  const readyUnits = allReadyUnits();
  const doneCount = readyUnits.filter((u) => isUnitCompleted(u.id)).length;

  const main = el("div", "screen stats");
  main.innerHTML = `
    ${s.name ? `<div class="stats-user">👤 ${escapeHtml(s.name)}님의 기록</div>` : ""}
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-num">${s.xp}</div><div class="stat-label">총 XP</div></div>
      <div class="stat-card"><div class="stat-num">${s.streak}일</div><div class="stat-label">연속 학습</div></div>
      <div class="stat-card"><div class="stat-num">${doneCount}/${readyUnits.length}</div><div class="stat-label">완료한 소단원 (오픈된 챕터 중)</div></div>
      <div class="stat-card"><div class="stat-num">${totalUnits}</div><div class="stat-label">전체 소단원 (준비중 포함)</div></div>
    </div>
  `;
  const resetBtn = el("button", "btn btn-danger", "진행상황 초기화");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => {
    if (confirm("정말 모든 진행상황(XP, 스트릭, 완료 기록)을 초기화할까요?")) {
      resetAll();
      renderStats();
    }
  });
  const switchBtn = el("button", "btn btn-secondary", "다른 계정으로 전환");
  switchBtn.type = "button";
  switchBtn.addEventListener("click", () => {
    clearUid();
    renderLogin();
  });
  main.appendChild(switchBtn);
  main.appendChild(resetBtn);
  root.appendChild(main);
  root.appendChild(bottomNav("stats"));
}

async function loginAs(uid) {
  saveUid(uid);
  root.innerHTML = `<div class="screen loading">불러오는 중…</div>`;
  await initState(uid);
  if (location.hash !== "#/home") location.hash = "#/home";
  router();
}

function renderLogin() {
  root.innerHTML = "";
  const main = el("div", "screen auth");
  main.innerHTML = `
    <div class="auth-logo">🔥 PyStreak</div>
    <p class="auth-sub">매일 조금씩, 코드 감각을 유지하세요</p>
    <label class="auth-label">이름을 입력하세요</label>
    <input class="auth-input" id="login-name" placeholder="예: 이상빈" autocomplete="off" />
    <button class="btn btn-primary" id="login-btn" type="button">로그인</button>
    <div class="auth-error" id="login-error"></div>
    <div class="auth-picker" id="login-picker"></div>
    <div class="auth-switch">아이디가 없나요? <a href="javascript:void(0)" id="go-signup">회원가입 하러가기</a></div>
  `;
  root.appendChild(main);

  const nameInput = main.querySelector("#login-name");
  const errorEl = main.querySelector("#login-error");
  const pickerEl = main.querySelector("#login-picker");
  const loginBtn = main.querySelector("#login-btn");

  async function doLogin() {
    const name = nameInput.value.trim();
    errorEl.textContent = "";
    pickerEl.innerHTML = "";
    if (!name) {
      errorEl.textContent = "이름을 입력해주세요.";
      return;
    }
    loginBtn.disabled = true;
    loginBtn.textContent = "확인 중…";
    try {
      const matches = await findUsersByName(name);
      if (matches.length === 0) {
        errorEl.textContent = "해당 이름의 계정을 찾을 수 없어요. 회원가입 해주세요.";
      } else if (matches.length === 1) {
        await loginAs(matches[0].id);
        return;
      } else {
        pickerEl.innerHTML = `<div class="auth-picker-title">동명이인이 있어요. 본인을 선택하세요.</div>`;
        matches.forEach((m, i) => {
          const item = el(
            "button",
            "auth-picker-item",
            `${i + 1}. ${escapeHtml(m.name)} (${formatBirthdate(m.birthdate)})`
          );
          item.type = "button";
          item.addEventListener("click", () => loginAs(m.id));
          pickerEl.appendChild(item);
        });
      }
    } catch (e) {
      errorEl.textContent = "로그인 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.";
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = "로그인";
    }
  }

  loginBtn.addEventListener("click", doLogin);
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doLogin();
  });
  main.querySelector("#go-signup").addEventListener("click", renderSignup);
}

function renderSignup() {
  root.innerHTML = "";
  const main = el("div", "screen auth");
  main.innerHTML = `
    <div class="auth-logo">🔥 PyStreak</div>
    <p class="auth-sub">회원가입</p>
    <label class="auth-label">이름</label>
    <input class="auth-input" id="signup-name" placeholder="예: 이상빈" autocomplete="off" />
    <label class="auth-label">생년월일</label>
    <input class="auth-input" id="signup-birth" type="date" />
    <button class="btn btn-primary" id="signup-btn" type="button">회원가입</button>
    <div class="auth-error" id="signup-error"></div>
    <div class="auth-switch">이미 계정이 있나요? <a href="javascript:void(0)" id="go-login">로그인 하러가기</a></div>
  `;
  root.appendChild(main);

  const nameInput = main.querySelector("#signup-name");
  const birthInput = main.querySelector("#signup-birth");
  const errorEl = main.querySelector("#signup-error");
  const signupBtn = main.querySelector("#signup-btn");

  async function doSignup() {
    const name = nameInput.value.trim();
    const birthdate = birthInput.value;
    errorEl.textContent = "";
    if (!name || !birthdate) {
      errorEl.textContent = "이름과 생년월일을 모두 입력해주세요.";
      return;
    }
    signupBtn.disabled = true;
    signupBtn.textContent = "가입 중…";
    try {
      const uid = await createUser(name, birthdate);
      await loginAs(uid);
    } catch (e) {
      errorEl.textContent = "회원가입 중 문제가 발생했어요. 잠시 후 다시 시도해주세요.";
      signupBtn.disabled = false;
      signupBtn.textContent = "회원가입";
    }
  }

  signupBtn.addEventListener("click", doSignup);
  main.querySelector("#go-login").addEventListener("click", renderLogin);
}

function router() {
  const hash = location.hash || "#/home";
  const [, path, arg] = hash.split("/");
  if (path === "note" && arg) renderNoteScreen(arg);
  else if (path === "lesson" && arg) renderLesson(arg);
  else if (path === "review") renderReview();
  else if (path === "leaderboard") renderLeaderboard();
  else if (path === "stats") renderStats();
  else renderHome();
}

async function bootstrap() {
  const uid = getSavedUid();
  if (!uid) {
    renderLogin();
    return;
  }
  root.innerHTML = `<div class="screen loading">불러오는 중…</div>`;
  try {
    await initState(uid);
    router();
  } catch (e) {
    clearUid();
    renderLogin();
  }
}

window.addEventListener("hashchange", () => {
  if (getSavedUid()) router();
});
window.addEventListener("DOMContentLoaded", () => {
  bootstrap();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
});
