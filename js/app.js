import { CURRICULUM, findUnit } from "./curriculum.js";
import {
  getState,
  ensureDayRollover,
  recordAnswer,
  completeUnit,
  isUnitCompleted,
  resetAll,
  getReviewQueue,
} from "./state.js";
import { renderQuestion, correctAnswerDisplay } from "./lessonEngine.js";

const root = document.getElementById("app");

function unitFilePath(unitId) {
  const [major, minor] = unitId.split(".");
  return `../data/lessons/ch${major}-${minor}.js`;
}

async function loadUnitQuestions(unitId) {
  const mod = await import(unitFilePath(unitId));
  return mod.default.questions;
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
    <div class="topbar-item goal">오늘 ${Math.min(s.todayXP, s.dailyGoal)}/${s.dailyGoal}
      <div class="goal-bar"><div class="goal-fill" style="width:${Math.min(
        100,
        (s.todayXP / s.dailyGoal) * 100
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
      `<span class="chapter-icon">${chapter.icon}</span> ${chapter.id}. ${chapter.title}` +
        (chapter.status === "locked" ? ' <span class="soon">준비 중</span>' : "")
    );
    chSection.appendChild(chHeader);

    const unitGrid = el("div", "unit-grid");
    chapter.units.forEach((unit) => {
      const locked = chapter.status === "locked";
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
        node.href = `#/lesson/${unit.id}`;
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
    renderQuestion(qContainer, q, (correct, userAnswer) => {
      totalXP += recordAnswer(opts.reviewUnitId?.(q) || unitId, q.id, correct);
      if (correct) correctCount++;
      refreshHeaderBar();
      showFeedback(q, correct);
    });
  }

  function showFeedback(q, correct) {
    const fb = el("div", "feedback " + (correct ? "correct" : "incorrect"));
    fb.innerHTML = `
      <div class="feedback-title">${correct ? "정답이에요! ✅" : "아쉬워요 ❌"}</div>
      ${
        correct
          ? ""
          : `<div class="feedback-answer">정답: <code>${escapeHtml(
              String(correctAnswerDisplay(q))
            )}</code></div>`
      }
      ${q.explanation ? `<div class="feedback-explain">${escapeHtml(q.explanation)}</div>` : ""}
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

function renderStats() {
  const s = getState();
  root.innerHTML = "";
  root.appendChild(headerBar());
  const totalUnits = CURRICULUM.flatMap((c) => c.units).length;
  const readyUnits = CURRICULUM.filter((c) => c.status === "ready").flatMap((c) => c.units);
  const doneCount = readyUnits.filter((u) => isUnitCompleted(u.id)).length;

  const main = el("div", "screen stats");
  main.innerHTML = `
    <div class="stat-card"><div class="stat-num">${s.xp}</div><div class="stat-label">총 XP</div></div>
    <div class="stat-card"><div class="stat-num">${s.streak}일</div><div class="stat-label">연속 학습</div></div>
    <div class="stat-card"><div class="stat-num">${doneCount}/${readyUnits.length}</div><div class="stat-label">완료한 소단원 (오픈된 챕터 중)</div></div>
    <div class="stat-card"><div class="stat-num">${totalUnits}</div><div class="stat-label">전체 소단원 (준비중 포함)</div></div>
  `;
  const resetBtn = el("button", "btn btn-danger", "진행상황 초기화");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => {
    if (confirm("정말 모든 진행상황(XP, 스트릭, 완료 기록)을 초기화할까요?")) {
      resetAll();
      renderStats();
    }
  });
  main.appendChild(resetBtn);
  root.appendChild(main);
  root.appendChild(bottomNav("stats"));
}

function router() {
  const hash = location.hash || "#/home";
  const [, path, arg] = hash.split("/");
  if (path === "lesson" && arg) renderLesson(arg);
  else if (path === "review") renderReview();
  else if (path === "stats") renderStats();
  else renderHome();
}

window.addEventListener("hashchange", router);
window.addEventListener("DOMContentLoaded", () => {
  router();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
});
