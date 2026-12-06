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
  removeFromReview,
  getLessonProgress,
  saveLessonProgress,
  clearLessonProgress,
  DAILY_GOAL,
} from "./state.js";
import { renderQuestion, correctAnswerDisplay, renderNote, highlightCode, renderTable, renderOutput, renderTablesBlock } from "./lessonEngine.js";
import {
  getSavedUid,
  saveUid,
  clearUid,
  findUsersByName,
  createUser,
  formatBirthdate,
} from "./auth.js";
import { fetchTopUsers, fetchMyRank } from "./leaderboard.js";
import { startMathRendering } from "./math.js";

const root = document.getElementById("app");
startMathRendering(root); // \( \) · \[ \] 수식이 있는 화면만 KaTeX로 변환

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

// 정답 표시: 보통은 코드 상자, 수식(\( \))이 든 객관식 정답은 KaTeX가 그릴 수 있게 일반 텍스트로
function answerHtml(ans) {
  const t = escapeHtml(String(ans));
  return /\\\(|\\\[/.test(String(ans)) ? `<span class="answer-math">${t}</span>` : `<code>${t}</code>`;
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
    { id: "wrong", label: "📒 오답노트", href: "#/wrong" },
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
      `📒 오답노트 <span class="badge">${reviewCount}문제</span>`
    );
    card.href = "#/wrong";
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
      const prog = locked ? null : getLessonProgress(unit.id);
      const node = el(
        "a",
        "unit-node" + (locked ? " locked" : "") + (done ? " done" : ""),
        `<span class="unit-id">${unit.id}</span><span class="unit-title">${unit.title}</span>` +
          (prog ? `<span class="resume-badge">이어서 ${progressLabel(prog)}</span>` : "") +
          (done && !prog ? '<span class="check">✓</span>' : "")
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

function progressLabel(prog) {
  if (prog.phase === "retry") return `· 오답 ${prog.retry.length}개`;
  return `${Math.min(prog.idx + 1, prog.total)}/${prog.total}`;
}

function renderLessonComplete(unitTitle, correct, total, xpGained, opts = {}) {
  root.innerHTML = "";
  const main = el("div", "screen complete");
  const pct = Math.round((correct / total) * 100);
  const wrongNow = getReviewQueue().length;
  main.innerHTML = `
    <div class="complete-emoji">${pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪"}</div>
    <h2>${escapeHtml(unitTitle)} 완료!</h2>
    <div class="complete-stats">
      <div>처음 푼 정답 ${correct}/${total} (${pct}%)</div>
      <div>+${xpGained} XP 획득</div>
      ${wrongNow ? `<div class="complete-sub">📒 오답노트에 ${wrongNow}문제가 있어요</div>` : ""}
    </div>
  `;
  const btn = el("a", "btn btn-primary", "홈으로");
  btn.href = "#/home";
  main.appendChild(btn);
  if (wrongNow) {
    const w = el("a", "btn btn-secondary complete-btn2", "📒 오답노트 보기");
    w.href = opts.wrongHref || "#/wrong";
    main.appendChild(w);
  }
  root.appendChild(main);
}

/**
 * 문제 풀이 세션
 * opts.mode: "lesson"(기본 — 진행 위치 저장·이어 풀기) | "review"(오답노트 다시 풀기)
 * opts.resume: 저장된 진행 상태 (lesson 모드)
 * 흐름: 본 문제를 순서대로 → 틀린 문제는 모아 뒀다가 끝에 '다시 풀기'(맞힐 때까지 반복)
 * 점수(완료 %)는 처음 풀었을 때 기준
 */
function runLessonSession(questions, unitId, unitTitle, opts = {}) {
  const mode = opts.mode || "lesson";
  const saved = mode === "lesson" ? opts.resume : null;
  const byId = new Map(questions.map((q) => [q.id, q]));

  let phase = saved?.phase === "retry" ? "retry" : "main";
  let idx = saved ? Math.min(saved.idx || 0, questions.length) : 0;
  // 문제가 추가·수정되어 순서가 바뀌었으면 저장해 둔 문제 id로 위치를 다시 찾음
  if (saved?.curId && questions[idx]?.id !== saved.curId) {
    const found = questions.findIndex((q) => q.id === saved.curId);
    if (found !== -1) idx = found;
  }
  let correctCount = saved?.correct || 0;
  let totalXP = saved?.xp || 0;
  let retry = (saved?.retry || []).map((id) => byId.get(id)).filter(Boolean);
  // 푼 문제 기록 (이전 문제 보기용): { id, q, n(본 문제 번호, 다시 풀기는 null), ua(내 답), c(정답 여부), x(실행 결과 html) }
  // 이어 풀기를 위해 id·번호·내 답·정답 여부만 저장 (실행 결과 html은 이번 접속 동안만)
  const history = (saved?.hist || [])
    .map((h) => ({ ...h, q: byId.get(h.id) }))
    .filter((h) => h.q);
  let awaitingNext = false; // 방금 채점한 문제의 답안지가 떠 있는 상태 (그 문제는 history 마지막 항목)

  root.innerHTML = "";
  root.appendChild(headerBar());

  const toolbar = el("div", "lesson-toolbar");
  const homeBtn = el("button", "tool-btn", mode === "review" ? "📒 오답노트" : "🏠 홈");
  homeBtn.type = "button";
  homeBtn.addEventListener("click", () => location.assign(mode === "review" ? opts.backHref || "#/wrong" : "#/home"));
  toolbar.appendChild(homeBtn);
  const prevBtn = el("button", "tool-btn", "◀ 이전");
  prevBtn.type = "button";
  prevBtn.title = "이전 문제 보기";
  toolbar.appendChild(prevBtn);
  const counter = el("div", "tool-counter");
  toolbar.appendChild(counter);
  const noteBtn = el("button", "tool-btn", "📖 개념 보기");
  noteBtn.type = "button";
  toolbar.appendChild(noteBtn);
  root.appendChild(toolbar);

  const progressWrap = el("div", "progress-wrap");
  const progressBar = el("div", "progress-bar");
  progressWrap.appendChild(progressBar);
  root.appendChild(progressWrap);

  const qContainer = el("div", "screen lesson");
  root.appendChild(qContainer);
  // 이전 문제 보기 화면: 지금 문제 화면(qContainer)은 숨기기만 해서, 입력하던 답·답안지가 그대로 남아 있음
  const prevView = el("div", "screen lesson prev-view");
  prevView.style.display = "none";
  root.appendChild(prevView);
  let viewPos = -1;
  let savedScroll = 0;

  function current() {
    return phase === "main" ? questions[idx] : retry[0];
  }

  const clip = (v) => (typeof v === "string" && v.length > 4000 ? v.slice(0, 4000) : v ?? null);

  function save() {
    if (mode !== "lesson") return;
    saveLessonProgress(unitId, {
      phase,
      idx,
      curId: questions[idx]?.id || null,
      correct: correctCount,
      xp: totalXP,
      retry: retry.map((q) => q.id),
      total: questions.length,
      hist: history.slice(-80).map((h) => ({ id: h.id, n: h.n ?? null, ua: clip(h.ua), c: !!h.c })),
      updated: Date.now(),
    });
  }

  // ---- 이전 문제 보기
  function lastViewable() {
    return awaitingNext ? history.length - 2 : history.length - 1;
  }
  function updatePrevBtn() {
    prevBtn.disabled = viewPos === -1 ? lastViewable() < 0 : viewPos <= 0;
  }
  function openPrev(pos) {
    if (pos < 0 || pos > lastViewable()) return;
    if (viewPos === -1) savedScroll = window.scrollY;
    viewPos = pos;
    qContainer.style.display = "none";
    prevView.style.display = "";
    renderPrevView();
    updatePrevBtn();
    window.scrollTo(0, 0);
  }
  function closePrev() {
    viewPos = -1;
    prevView.style.display = "none";
    prevView.innerHTML = "";
    qContainer.style.display = "";
    updatePrevBtn();
    window.scrollTo(0, savedScroll);
  }
  prevBtn.addEventListener("click", () => openPrev(viewPos === -1 ? lastViewable() : viewPos - 1));

  function renderPrevView() {
    const h = history[viewPos];
    const q = h.q;
    prevView.innerHTML = "";
    const head = el(
      "div",
      "prev-head",
      `<span class="prev-tag">이전 문제 보기</span><b>${h.n ? `${h.n}번` : "🔁 다시 풀기"}</b><span class="prev-result ${h.c ? "right" : "wrong"}">${
        h.c ? "✅ 맞힘" : "❌ 틀림"
      }</span>`
    );
    prevView.appendChild(head);
    const nav = () => {
      const row = el("div", "prev-nav");
      const older = el("button", "tool-btn", "◀ 더 이전");
      older.type = "button";
      older.disabled = viewPos <= 0;
      older.addEventListener("click", () => openPrev(viewPos - 1));
      const newer = el("button", "tool-btn", "다음 ▶");
      newer.type = "button";
      newer.disabled = viewPos >= lastViewable();
      newer.addEventListener("click", () => openPrev(viewPos + 1));
      const back = el("button", "btn btn-primary prev-back", "↩ 지금 문제로");
      back.type = "button";
      back.addEventListener("click", closePrev);
      row.appendChild(older);
      row.appendChild(newer);
      row.appendChild(back);
      return row;
    };
    prevView.appendChild(nav());
    prevView.appendChild(el("div", "q-prompt", escapeHtml(q.prompt)));
    prevView.appendChild(
      el("div", "prev-mine " + (h.c ? "right" : "wrong"), `<div class="feedback-label">내 답</div><code>${escapeHtml(userAnswerDisplay(q, h.ua))}</code>`)
    );
    prevView.appendChild(renderQuestionStatic(q, { mine: h.ua }));
    if (h.x) prevView.appendChild(el("div", "prev-extra", h.x));
    prevView.appendChild(nav());
  }

  function unitOf(q) {
    return opts.reviewUnitId?.(q) || unitId;
  }

  // 개념 보기: 지금 문제의 소단원 노트로 이동 (진행 위치는 저장되어 있어 '문제로 돌아가기'로 복귀)
  noteBtn.addEventListener("click", () => {
    const q = current();
    const u = q ? unitOf(q) : unitId;
    if (mode === "lesson") save();
    location.assign(`#/note/${u}`);
  });

  function updateBars() {
    if (phase === "main") {
      counter.textContent = `${Math.min(idx + 1, questions.length)} / ${questions.length}`;
      progressBar.style.width = `${(idx / questions.length) * 100}%`;
      progressBar.classList.remove("retry");
    } else {
      counter.textContent = `🔁 틀린 문제 다시 풀기 · 남은 ${retry.length}개`;
      progressBar.style.width = "100%";
      progressBar.classList.add("retry");
    }
  }

  function isFinished() {
    return (phase === "main" && idx >= questions.length && retry.length === 0) || (phase === "retry" && retry.length === 0);
  }

  function showQuestion() {
    if (phase === "main" && idx >= questions.length) {
      if (retry.length) {
        phase = "retry";
        save();
        return showRetryIntro();
      }
      return finish();
    }
    if (phase === "retry" && retry.length === 0) return finish();
    updateBars();
    const q = current();
    window.scrollTo(0, 0);
    awaitingNext = false;
    qContainer.style.paddingBottom = "";
    updatePrevBtn();
    renderQuestion(qContainer, q, (correct, userAnswer, extraHtml) => {
      history.push({ id: q.id, q, n: phase === "main" ? idx + 1 : null, ua: userAnswer, c: correct, x: extraHtml || "" });
      awaitingNext = true;
      if (phase === "main") {
        totalXP += recordAnswer(unitOf(q), q.id, correct, mode === "review" ? "review" : "normal");
        if (correct) correctCount++;
        else retry.push(q);
        idx++;
      } else {
        totalXP += recordAnswer(unitOf(q), q.id, correct, "retry");
        retry.shift();
        if (!correct) retry.push(q);
      }
      save();
      refreshHeaderBar();
      showFeedback(q, correct, extraHtml);
    });
  }

  function showRetryIntro() {
    updateBars();
    awaitingNext = false;
    qContainer.style.paddingBottom = "";
    updatePrevBtn();
    qContainer.innerHTML = "";
    const box = el(
      "div",
      "retry-intro",
      `<div class="retry-emoji">🔁</div>
       <h3>틀린 문제 ${retry.length}개를 다시 풀어볼게요</h3>
       <p>맞힐 때까지 끝에 다시 나와요. 점수는 처음 푼 결과로 계산되고, 틀렸던 문제는 📒 오답노트에도 저장돼 있어요.</p>`
    );
    const go = el("button", "btn btn-primary", "다시 풀기 시작");
    go.type = "button";
    go.addEventListener("click", showQuestion);
    box.appendChild(go);
    qContainer.appendChild(box);
  }

  function finish() {
    progressBar.style.width = "100%";
    if (mode === "lesson") {
      clearLessonProgress(unitId);
      const pct = Math.round((correctCount / questions.length) * 100);
      completeUnit(unitId, pct);
    }
    if (opts.onComplete) opts.onComplete(correctCount, questions.length, totalXP);
    else renderLessonComplete(unitTitle, correctCount, questions.length, totalXP);
  }

  function showFeedback(q, correct, extraHtml = "") {
    const fb = el("div", "feedback " + (correct ? "correct" : "incorrect"));
    // 코드 작성 문제는 맞아도 모범 답안을 보여줌 (내 코드와 비교해 보도록)
    // 서술형은 자기 채점 단계에서 모범 답안을 이미 봤으므로 다시 표시하지 않음
    const showAnswer = (!correct || q.type === "code") && q.type !== "essay";
    const title =
      q.type === "essay" ? (correct ? "잘 썼어요! ✅" : "빠진 내용을 다시 정리해요 ❌") : correct ? "정답이에요! ✅" : "아쉬워요 ❌";
    fb.innerHTML = `
      <div class="feedback-head">
        <div class="feedback-title">${title}${
          !correct && phase === "main" ? '<span class="feedback-note">끝에 다시 나와요 · 오답노트 저장</span>' : ""
        }</div>
        <button type="button" class="fb-toggle">▼ 답안지 내리기</button>
      </div>
      <div class="feedback-body">
      ${
        showAnswer
          ? `<div class="feedback-answer">${q.type === "code" ? "모범 답안:" : "정답:"} ${answerHtml(correctAnswerDisplay(q))}</div>`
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
      </div>
    `;
    let label = "다음";
    if (isFinished()) label = "완료";
    else if (phase === "main" && idx >= questions.length) label = "틀린 문제 다시 풀기 →";
    const nextBtn = el("button", "btn btn-primary", label);
    nextBtn.type = "button";
    fb.appendChild(nextBtn);
    qContainer.appendChild(fb);
    nextBtn.addEventListener("click", showQuestion);

    // 답안지 내리기/올리기: 내리면 제목과 '다음' 버튼만 남고 문제를 다시 볼 수 있음
    const toggle = fb.querySelector(".fb-toggle");
    const fitPadding = () => {
      qContainer.style.paddingBottom = `${fb.offsetHeight + 24}px`;
    };
    toggle.addEventListener("click", () => {
      const collapsed = fb.classList.toggle("collapsed");
      toggle.textContent = collapsed ? "▲ 답안지 올리기" : "▼ 답안지 내리기";
      fitPadding();
    });
    fitPadding();
    updatePrevBtn();
  }

  showQuestion();
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 노트에서 마지막으로 본 페이지 (이 기기에서만 기억하는 편의 기능)
function getNotePage(unitId) {
  try {
    return Number(localStorage.getItem(`pystreak_notepage_${unitId}`)) || 0;
  } catch (e) {
    return 0;
  }
}
function setNotePage(unitId, i) {
  try {
    localStorage.setItem(`pystreak_notepage_${unitId}`, String(i));
  } catch (e) {}
}

async function renderNoteScreen(unitId, pageIdx) {
  const found = findUnit(unitId);
  if (!found) return location.assign("#/home");
  if (pageIdx === undefined) pageIdx = getNotePage(unitId);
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
  setNotePage(unitId, idx);
  const prog = getLessonProgress(unitId);

  root.innerHTML = "";
  root.appendChild(headerBar());

  const main = el("div", "screen note-screen");
  const titleRow = el(
    "div",
    "note-title-row",
    `<div class="note-title">${escapeHtml(unitId)} ${escapeHtml(found.unit.title)}</div>`
  );
  const homeLink = el("a", "note-skip-link", "🏠 홈");
  homeLink.href = "#/home";
  titleRow.appendChild(homeLink);
  main.appendChild(titleRow);

  // 풀던 문제가 있으면 맨 위에 '문제로 돌아가기'
  if (prog) {
    const banner = el(
      "div",
      "resume-banner",
      `<div>📍 ${prog.phase === "retry" ? `틀린 문제 다시 풀기 중 (남은 ${prog.retry.length}개)` : `${Math.min(prog.idx + 1, prog.total)}번 문제를 풀던 중이에요 (전체 ${prog.total}문제)`}</div>`
    );
    const back = el("a", "btn btn-primary resume-btn", "↩ 문제로 돌아가기");
    back.href = `#/lesson/${unitId}`;
    banner.appendChild(back);
    main.appendChild(banner);
  }

  if (!pages) {
    main.appendChild(el("p", "note-p", "이 소단원은 요약노트가 아직 없어요. 바로 문제를 풀어보세요."));
    appendStartButtons(main, unitId, prog);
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
    // 선택된 탭이 보이도록 가로 스크롤
    setTimeout(() => tabs.querySelector(".active")?.scrollIntoView({ inline: "center", block: "nearest" }), 0);
  }

  const noteBody = el("div", "note-body");
  main.appendChild(noteBody);
  renderNote(noteBody, pages[idx].blocks);

  const navRow = el("div", "note-nav-row");
  if (idx > 0) {
    const prevBtn = el("button", "btn btn-secondary note-nav-btn", "← 이전 페이지");
    prevBtn.type = "button";
    prevBtn.addEventListener("click", () => {
      renderNoteScreen(unitId, idx - 1);
      window.scrollTo(0, 0);
    });
    navRow.appendChild(prevBtn);
  }
  if (idx < pages.length - 1) {
    const nextBtn = el("button", "btn btn-primary note-nav-btn", "다음 페이지 →");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => {
      renderNoteScreen(unitId, idx + 1);
      window.scrollTo(0, 0);
    });
    navRow.appendChild(nextBtn);
  }
  if (navRow.children.length) main.appendChild(navRow);

  appendStartButtons(main, unitId, prog);
  root.appendChild(main);
}

function appendStartButtons(main, unitId, prog) {
  if (prog) {
    const cont = el("a", "btn btn-primary note-start-btn", `▶ 이어서 풀기 (${progressLabel(prog)})`);
    cont.href = `#/lesson/${unitId}`;
    main.appendChild(cont);
    const restart = el("button", "btn btn-secondary note-restart-btn", "처음부터 다시 풀기");
    restart.type = "button";
    restart.addEventListener("click", () => {
      if (confirm("진행 위치를 지우고 1번 문제부터 다시 풀까요? (오답노트는 그대로 남아요)")) {
        clearLessonProgress(unitId);
        location.assign(`#/lesson/${unitId}`);
      }
    });
    main.appendChild(restart);
  } else {
    const startBtn = el("a", "btn btn-primary note-start-btn", "📝 문제 풀기 시작");
    startBtn.href = `#/lesson/${unitId}`;
    main.appendChild(startBtn);
  }
}

async function renderLesson(unitId) {
  const found = findUnit(unitId);
  if (!found) return location.assign("#/home");
  root.innerHTML = `<div class="screen loading">불러오는 중…</div>`;
  const questions = await loadUnitQuestions(unitId);
  runLessonSession(questions, unitId, `${unitId} ${found.unit.title}`, { resume: getLessonProgress(unitId) });
}

// ---------------------------------------------------------------- 오답노트
// 챕터 = 폴더, 그 안에 소단원별 오답 목록. 각 문제는 정답·해설·개념을 다시 볼 수 있고,
// 폴더/소단원 단위로 다시 풀기 가능 (맞히면 오답노트에서 빠짐)
async function loadWrongItems() {
  const queue = getReviewQueue();
  const byUnit = {};
  queue.forEach((e) => (byUnit[e.unitId] = byUnit[e.unitId] || []).push(e));
  const items = [];
  const orphans = [];
  for (const unitId of Object.keys(byUnit)) {
    const found = findUnit(unitId);
    let all = [];
    try {
      all = found ? await loadUnitQuestions(unitId) : [];
    } catch (e) {
      all = [];
    }
    const map = new Map(all.map((q) => [q.id, q]));
    byUnit[unitId].forEach((e) => {
      const q = map.get(e.questionId);
      if (q && found) items.push({ entry: e, q, unitId, chapter: found.chapter, unit: found.unit });
      else orphans.push(e.key);
    });
  }
  if (orphans.length) removeFromReview(orphans); // 문제 개편으로 없어진 문제는 정리
  return items;
}

function startWrongPractice(items, backHref) {
  const qs = items.map((it) => it.q);
  const qToUnit = new Map(items.map((it) => [it.q, it.unitId]));
  runLessonSession(qs, null, "오답 다시 풀기", {
    mode: "review",
    backHref,
    reviewUnitId: (q) => qToUnit.get(q),
    onComplete: (correct, total, xp) => renderLessonComplete("오답 다시 풀기", correct, total, xp, { wrongHref: backHref }),
  });
}

// 내가 낸 답을 사람이 읽을 수 있는 글로 (이전 문제 보기용)
function userAnswerDisplay(q, ua) {
  if (ua === null || ua === undefined || ua === "") return "(답 없음)";
  if (q.type === "tf") return ua === true ? "참 (True)" : ua === false ? "거짓 (False)" : String(ua);
  if (q.type === "order" && Array.isArray(ua)) return ua.map((i) => q.lines[i]).join("\n");
  return String(ua);
}

// opts.mine: 객관식에서 내가 고른 보기를 표시 (이전 문제 보기)
function renderQuestionStatic(q, opts = {}) {
  const box = el("div", "wrong-detail");
  const lang = q.lang || "python";
  if (q.code && q.type !== "order") {
    const pre = el("pre", "q-code");
    pre.innerHTML = `<code>${highlightCode(q.code, lang)}</code>`;
    box.appendChild(pre);
  }
  if (q.output) box.appendChild(renderOutput(q.output));
  if (q.tables && q.tables.length) box.appendChild(renderTablesBlock(q.tables, lang));
  if (q.type === "essay") {
    box.appendChild(el("div", "feedback-label", "📝 모범 답안"));
    box.appendChild(el("div", "essay-model", escapeHtml(String(q.answer))));
    if (q.keywords && q.keywords.length)
      box.appendChild(
        el("div", "kw-chips", q.keywords.map((k) => `<span class="kw-chip">${escapeHtml(k.split("|")[0])}</span>`).join(""))
      );
  } else if (q.type === "mcq" || q.type === "predict") {
    const ul = el("div", "wrong-choices");
    q.choices.forEach((c) => {
      const right = c === q.answer;
      const mineWrong = !right && opts.mine !== undefined && c === opts.mine;
      ul.appendChild(
        el(
          "div",
          "wrong-choice" + (right ? " right" : "") + (mineWrong ? " mine-wrong" : ""),
          (right ? "✓ " : mineWrong ? "✗ 내 선택 · " : "") + escapeHtml(String(c))
        )
      );
    });
    box.appendChild(ul);
  } else {
    const label = q.type === "code" ? "모범 답안" : q.type === "order" ? "올바른 순서" : "정답";
    box.appendChild(el("div", "feedback-answer", `${label}: ${answerHtml(correctAnswerDisplay(q))}`));
  }
  if (q.explanation)
    box.appendChild(el("div", "feedback-explain", `<div class="feedback-label">🔎 해설</div>${escapeHtml(q.explanation)}`));
  if (q.concept)
    box.appendChild(el("div", "feedback-concept", `<div class="feedback-label">📘 개념 정리</div>${escapeHtml(q.concept)}`));
  return box;
}

async function renderWrongNote(chapterId) {
  root.innerHTML = "";
  root.appendChild(headerBar());
  const main = el("div", "screen home wrong-note");
  main.innerHTML = `<div class="loading">불러오는 중…</div>`;
  root.appendChild(main);
  root.appendChild(bottomNav("wrong"));

  const items = await loadWrongItems();
  main.innerHTML = "";

  if (!items.length) {
    main.innerHTML = `<div class="empty-state">🎉 오답노트가 비어 있어요!<br/>틀린 문제가 생기면 챕터별 폴더에 모여요.</div>`;
    return;
  }

  // 폴더 목록
  if (!chapterId) {
    main.appendChild(el("div", "wrong-title", `📒 오답노트 <span class="badge">${items.length}문제</span>`));
    main.appendChild(el("p", "note-p", "챕터별 폴더에 틀린 문제가 모여요. 폴더를 열어 정답·해설·개념을 다시 보고, 다시 풀어서 맞히면 오답노트에서 빠져요."));
    const allBtn = el("button", "btn btn-primary", `🔁 전체 오답 다시 풀기 (${items.length})`);
    allBtn.type = "button";
    allBtn.addEventListener("click", () => startWrongPractice(items, "#/wrong"));
    main.appendChild(allBtn);
    CURRICULUM.forEach((ch) => {
      const its = items.filter((it) => it.chapter === ch);
      if (!its.length) return;
      const units = [...new Set(its.map((it) => it.unitId))];
      const card = el(
        "a",
        "wrong-folder",
        `<div class="folder-icon">📁</div><div class="folder-body"><div class="folder-name">${ch.icon} ${escapeHtml(
          ch.hideId ? ch.title : `${ch.id}. ${ch.title}`
        )}</div><div class="folder-sub">${units.length}개 소단원 · ${its.length}문제</div></div><div class="folder-count">${its.length}</div>`
      );
      card.href = `#/wrong/${encodeURIComponent(ch.id)}`;
      main.appendChild(card);
    });
    return;
  }

  // 폴더 안: 소단원별 목록
  const ch = CURRICULUM.find((c) => String(c.id) === decodeURIComponent(chapterId));
  const its = ch ? items.filter((it) => it.chapter === ch) : [];
  const back = el("a", "wrong-back", "← 폴더 목록");
  back.href = "#/wrong";
  main.appendChild(back);
  if (!ch || !its.length) {
    main.appendChild(el("div", "empty-state", "이 폴더에 남은 오답이 없어요 🎉"));
    return;
  }
  const backHref = `#/wrong/${encodeURIComponent(ch.id)}`;
  main.appendChild(el("div", "wrong-title", `📁 ${ch.icon} ${escapeHtml(ch.hideId ? ch.title : `${ch.id}. ${ch.title}`)}`));
  const folderBtn = el("button", "btn btn-primary", `🔁 이 폴더 오답 다시 풀기 (${its.length})`);
  folderBtn.type = "button";
  folderBtn.addEventListener("click", () => startWrongPractice(its, backHref));
  main.appendChild(folderBtn);

  ch.units.forEach((u) => {
    const uits = its.filter((it) => it.unitId === u.id);
    if (!uits.length) return;
    const sec = el("div", "wrong-unit");
    const head = el("div", "wrong-unit-head", `<span>${escapeHtml(u.id)} ${escapeHtml(u.title)}</span><span class="badge">${uits.length}</span>`);
    sec.appendChild(head);
    const row = el("div", "wrong-unit-actions");
    const redo = el("button", "btn-mini run", "🔁 이 단원 다시 풀기");
    redo.type = "button";
    redo.addEventListener("click", () => startWrongPractice(uits, backHref));
    const study = el("a", "btn-mini", "📖 개념 보기");
    study.href = `#/note/${u.id}`;
    row.appendChild(redo);
    row.appendChild(study);
    sec.appendChild(row);

    uits.forEach((it) => {
      const item = el("div", "wrong-item");
      const firstLine = String(it.q.prompt).split("\n")[0];
      const summary = el(
        "button",
        "wrong-item-head",
        `<span class="wrong-q">${escapeHtml(firstLine)}</span><span class="wrong-meta">✗ ${it.entry.wrongCount || 1}회</span>`
      );
      summary.type = "button";
      const body = el("div", "wrong-item-body hidden");
      summary.addEventListener("click", () => {
        if (!body.dataset.filled) {
          body.appendChild(el("div", "q-prompt wrong-full", escapeHtml(it.q.prompt)));
          body.appendChild(renderQuestionStatic(it.q));
          const acts = el("div", "wrong-unit-actions");
          const one = el("button", "btn-mini run", "🔁 이 문제 다시 풀기");
          one.type = "button";
          one.addEventListener("click", () => startWrongPractice([it], backHref));
          const ok = el("button", "btn-mini", "✓ 이해했어요 (오답노트에서 빼기)");
          ok.type = "button";
          ok.addEventListener("click", () => {
            removeFromReview(it.entry.key);
            item.remove();
            if (!sec.querySelector(".wrong-item")) sec.remove();
            refreshHeaderBar();
          });
          acts.appendChild(one);
          acts.appendChild(ok);
          body.appendChild(acts);
          body.dataset.filled = "1";
        }
        body.classList.toggle("hidden");
      });
      item.appendChild(summary);
      item.appendChild(body);
      sec.appendChild(item);
    });
    main.appendChild(sec);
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
  else if (path === "wrong" || path === "review") renderWrongNote(arg);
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
