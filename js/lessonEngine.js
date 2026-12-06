import { renderCodeQuestion, gradeCode, normForCompare } from "./codePractice.js";

// 문제 렌더링 + 채점. 4가지 유형: mcq(predict 포함), fill, order, tf
// 드래그 없이 전부 탭(클릭)으로 조작 가능하도록 설계 (모바일 친화적)

const PY_KEYWORDS =
  /\b(def|return|if|elif|else|for|while|in|import|from|as|class|try|except|finally|raise|with|lambda|yield|break|continue|pass|and|or|not|is|None|True|False|self|global|nonlocal|assert|del)\b/g;

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// 아주 가벼운 규칙 기반 파이썬 하이라이터 (문자열 -> 주석 -> 숫자 -> 키워드 순으로 처리)
export function highlightPython(code) {
  const escaped = escapeHtml(code);
  const tokens = [];
  let rest = escaped;
  const pattern = /(#[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
  let lastIndex = 0;
  let m;
  let out = "";
  while ((m = pattern.exec(escaped)) !== null) {
    out += highlightPlain(escaped.slice(lastIndex, m.index));
    if (m[1]) out += `<span class="tok-comment">${m[1]}</span>`;
    else out += `<span class="tok-string">${m[2]}</span>`;
    lastIndex = pattern.lastIndex;
  }
  out += highlightPlain(escaped.slice(lastIndex));
  return out;
}

function highlightPlain(segment) {
  return segment
    .replace(PY_KEYWORDS, '<span class="tok-kw">$1</span>')
    .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-num">$1</span>')
    .replace(/_{4,}/g, '<span class="tok-blank">$&</span>'); // 빈칸 문제의 ____ 강조
}

// SQL 하이라이터: 주석(--) -> 문자열('...', "...") -> 키워드(대소문자 무시) -> 숫자
const SQL_KEYWORDS = new RegExp(
  "\\b(" +
    [
      "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IS", "NULL", "LIKE", "IN", "BETWEEN",
      "ORDER", "BY", "ASC", "DESC", "DISTINCT", "ALL", "AS", "GROUP", "HAVING", "JOIN",
      "INNER", "LEFT", "RIGHT", "OUTER", "EXISTS", "ANY", "CREATE", "TABLE", "ALTER", "DROP",
      "ADD", "COLUMN", "CONSTRAINT", "PRIMARY", "KEY", "FOREIGN", "REFERENCES", "UNIQUE",
      "CHECK", "DEFAULT", "ON", "DELETE", "UPDATE", "CASCADE", "RESTRICT", "SET", "NO",
      "ACTION", "INSERT", "INTO", "VALUES", "VIEW", "WITH", "OPTION", "GRANT", "REVOKE",
      "ROLE", "TO", "PUBLIC", "INT", "INTEGER", "SMALLINT", "CHAR", "VARCHAR", "NUMERIC",
      "DECIMAL", "FLOAT", "REAL", "DATE", "TIME", "DATETIME", "COUNT", "SUM", "AVG", "MAX",
      "MIN", "COMMIT", "ROLLBACK",
    ].join("|") +
    ")\\b",
  "gi"
);

export function highlightSQL(code) {
  const escaped = escapeHtml(code);
  const pattern = /(--[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
  let lastIndex = 0;
  let m;
  let out = "";
  while ((m = pattern.exec(escaped)) !== null) {
    out += highlightSQLPlain(escaped.slice(lastIndex, m.index));
    if (m[1]) out += `<span class="tok-comment">${m[1]}</span>`;
    else out += `<span class="tok-string">${m[2]}</span>`;
    lastIndex = pattern.lastIndex;
  }
  out += highlightSQLPlain(escaped.slice(lastIndex));
  return out;
}

function highlightSQLPlain(segment) {
  return segment
    .replace(SQL_KEYWORDS, '<span class="tok-kw">$1</span>')
    .replace(/(^|[^\w&#\uAC00-\uD7A3])(\d+\.?\d*)\b/g, '$1<span class="tok-num">$2</span>');
}

// 문제/노트마다 lang을 지정할 수 있음 (기본 python)
export function highlightCode(code, lang) {
  if (lang === "sql") return highlightSQL(code);
  if (lang === "js") return highlightJS(code);
  if (lang === "text") return escapeHtml(code); // 함수 종속·스케줄 등 일반 텍스트
  return highlightPython(code);
}

// 몽고DB 쉘(JavaScript) 하이라이터: 주석(//) -> 문자열 -> 키워드/연산자($gt 등) -> 숫자
const JS_KEYWORDS = /\b(db|use|show|true|false|null|var|let|const|new|function|return)\b/g;
export function highlightJS(code) {
  const escaped = escapeHtml(code);
  const pattern = /(\/\/[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
  let lastIndex = 0;
  let m;
  let out = "";
  const plain = (seg) =>
    seg
      .replace(JS_KEYWORDS, '<span class="tok-kw">$1</span>')
      .replace(/(\$[a-zA-Z]+)/g, '<span class="tok-kw">$1</span>')
      .replace(/(^|[^\w&#\uAC00-\uD7A3])(\d+\.?\d*)\b/g, '$1<span class="tok-num">$2</span>');
  while ((m = pattern.exec(escaped)) !== null) {
    out += plain(escaped.slice(lastIndex, m.index));
    if (m[1]) out += `<span class="tok-comment">${m[1]}</span>`;
    else out += `<span class="tok-string">${m[2]}</span>`;
    lastIndex = pattern.lastIndex;
  }
  return out + plain(escaped.slice(lastIndex));
}

// 데이터 표 렌더링: { caption, headers: [...], rows: [[...], ...] } — null은 회색 NULL로 표시
export function renderTable(t) {
  const wrap = el("div", "data-table-wrap");
  if (t.caption) wrap.appendChild(el("div", "data-table-caption", escapeHtml(t.caption)));
  const table = el("table", "data-table");
  const cell = (v) =>
    v === null || v === undefined
      ? '<span class="null-val">NULL</span>'
      : escapeHtml(String(v));
  let html = "<thead><tr>" + t.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("") + "</tr></thead><tbody>";
  if (!t.rows.length) {
    html += `<tr><td colspan="${t.headers.length}" class="null-val">(결과 없음 — 0행)</td></tr>`;
  }
  t.rows.forEach((r) => {
    html += "<tr>" + r.map((v) => `<td>${cell(v)}</td>`).join("") + "</tr>";
  });
  table.innerHTML = html + "</tbody>";
  wrap.appendChild(table);
  return wrap;
}

// 문제에 딸린 릴레이션(테이블) 묶음: 기본은 펼쳐서 보여주고, 접으면 그 선택을 이 기기에서 기억
// (코드 작성 문제에서 표가 길어 답안 칸까지 스크롤이 길어질 때 접어 둘 수 있게)
const TABLES_OPEN_KEY = "pystreak_tables_open";
function tablesOpenPref() {
  try {
    return localStorage.getItem(TABLES_OPEN_KEY) !== "0";
  } catch (e) {
    return true;
  }
}
export function renderTablesBlock(tables, lang) {
  const det = el("details", "q-tables");
  det.open = tablesOpenPref();
  const names = tables.map((t) => escapeHtml(t.caption || "")).filter(Boolean).join(", ");
  const label = lang === "python" ? "📋 표" : "📋 릴레이션";
  det.appendChild(el("summary", null, `${label}${names ? ` (${names})` : ""}`));
  tables.forEach((t) => det.appendChild(renderTable(t)));
  det.addEventListener("toggle", () => {
    try {
      localStorage.setItem(TABLES_OPEN_KEY, det.open ? "1" : "0");
    } catch (e) {}
  });
  return det;
}

function el(tag, className, html) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalize(s) {
  return String(s).trim().replace(/\s+/g, " ");
}

/**
 * 문제를 container에 렌더링하고, 사용자가 제출하면 onSubmit(correct, userAnswerDisplay)를 호출.
 * 반환값: { getCurrentAnswer } 는 사용하지 않음 - 내부에서 제출 버튼까지 처리.
 */
export function renderQuestion(container, question, onSubmit) {
  container.innerHTML = "";
  const wrap = el("div", "q");

  const promptEl = el("div", "q-prompt", escapeHtml(question.prompt));
  wrap.appendChild(promptEl);

  const lang = question.lang || "python";
  if (question.code && question.type !== "order") {
    const pre = el("pre", "q-code");
    pre.innerHTML = `<code>${highlightCode(question.code, lang)}</code>`;
    wrap.appendChild(pre);
  }
  // 실행 결과(노트북에 저장된 실제 출력)를 코드와 구분해서 보여줌
  if (question.output) wrap.appendChild(renderOutput(question.output));
  // 문제에 딸린 데이터 표 (예: SQL 문제의 고객/제품/주문 테이블)
  // 코드 작성 문제는 화면이 길어지지 않게 접어서 보여줌
  if (question.tables && question.tables.length) wrap.appendChild(renderTablesBlock(question.tables, lang));

  let getAnswer = () => null;
  let markResult = () => {}; // 채점 후 문제 화면에 정답/내 오답 표시 (객관식·OX)
  const submitBtn = el("button", "btn btn-primary submit-btn", "확인");
  submitBtn.disabled = true;

  if (question.type === "mcq" || question.type === "predict" || question.type === "tf") {
    const choices =
      question.type === "tf" ? ["참 (True)", "거짓 (False)"] : question.choices;
    const answerMap =
      question.type === "tf"
        ? { "참 (True)": true, "거짓 (False)": false }
        : null;

    const list = el("div", "q-choices");
    let selected = null;
    const buttons = [];
    choices.forEach((choice) => {
      const btn = el("button", "choice-btn", escapeHtml(String(choice)));
      btn.type = "button";
      btn.addEventListener("click", () => {
        selected = choice;
        buttons.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        submitBtn.disabled = false;
      });
      buttons.push(btn);
      list.appendChild(btn);
    });
    wrap.appendChild(list);
    getAnswer = () => (answerMap ? answerMap[selected] : selected);
    markResult = () => {
      choices.forEach((choice, i) => {
        const isAnswer = answerMap ? answerMap[choice] === Boolean(question.answer) : normalize(choice) === normalize(question.answer);
        if (isAnswer) buttons[i].classList.add("is-answer");
        else if (choice === selected) buttons[i].classList.add("is-wrong");
      });
    };
  } else if (question.type === "fill") {
    const inputWrap = el("div", "q-fill");
    const input = document.createElement("input");
    input.type = "text";
    input.className = "fill-input";
    input.autocomplete = "off";
    input.autocapitalize = "off";
    input.spellcheck = false;
    input.placeholder = "정답 입력";
    input.addEventListener("input", () => {
      submitBtn.disabled = input.value.trim().length === 0;
    });
    inputWrap.appendChild(input);
    wrap.appendChild(inputWrap);
    getAnswer = () => input.value;
  } else if (question.type === "order") {
    const shuffled = shuffle(question.lines.map((line, i) => ({ line, origIndex: i })));
    const chosenOrder = [];
    const pool = el("div", "q-order-pool");
    const built = el("div", "q-order-built");
    wrap.appendChild(built);
    wrap.appendChild(pool);

    function renderBuilt() {
      built.innerHTML = "";
      chosenOrder.forEach((item, i) => {
        const line = el(
          "div",
          "order-line built",
          `<span class="order-num">${i + 1}</span><code>${highlightCode(item.line, lang)}</code>`
        );
        line.addEventListener("click", () => {
          const idx = chosenOrder.indexOf(item);
          if (idx !== -1) chosenOrder.splice(idx, 1);
          renderBuilt();
          renderPool();
        });
        built.appendChild(line);
      });
      submitBtn.disabled = chosenOrder.length !== question.lines.length;
    }
    function renderPool() {
      pool.innerHTML = "";
      shuffled.forEach((item) => {
        if (chosenOrder.includes(item)) return;
        const line = el("div", "order-line", `<code>${highlightCode(item.line, lang)}</code>`);
        line.addEventListener("click", () => {
          chosenOrder.push(item);
          renderBuilt();
          renderPool();
        });
        pool.appendChild(line);
      });
    }
    renderBuilt();
    renderPool();
    getAnswer = () => chosenOrder.map((item) => item.origIndex);
  } else if (question.type === "code") {
    renderCodeQuestion(wrap, question, submitBtn, (fn) => (getAnswer = fn));
  } else if (question.type === "essay") {
    const ta = document.createElement("textarea");
    ta.className = "essay-input";
    ta.rows = 5;
    ta.placeholder = "시험 답안처럼 직접 써 보세요 (핵심 용어를 넣어서 2~4문장)";
    ta.spellcheck = false;
    ta.addEventListener("input", () => {
      submitBtn.disabled = ta.value.trim().length === 0;
    });
    wrap.appendChild(ta);
    submitBtn.textContent = "모범 답안과 비교";
    getAnswer = () => ta.value;
  }

  const actionRow = el("div", "q-actions");
  actionRow.appendChild(submitBtn);
  wrap.appendChild(actionRow);
  container.appendChild(wrap);

  // 채점 후에는 문제를 잠금: 답안지를 내려 문제를 다시 볼 때 '확인'을 또 눌러 두 번 기록되는 일 방지
  let locked = false;
  function lock() {
    locked = true;
    wrap.classList.add("answered");
    actionRow.style.display = "none";
    wrap.querySelectorAll(".fill-input, .code-input, .essay-input").forEach((e) => (e.readOnly = true));
  }

  submitBtn.addEventListener("click", async () => {
    if (locked) return;
    const userAnswer = getAnswer();
    if (question.type === "essay") {
      // 서술형: 모범 답안·핵심 키워드를 보여주고 스스로 채점
      submitBtn.disabled = true;
      lock();
      actionRow.remove();
      wrap.appendChild(renderEssaySelfCheck(question, userAnswer, (ok) => onSubmit(ok, userAnswer)));
      return;
    }
    if (question.type === "code") {
      // 코드 문제는 실제 실행해서 채점 (비동기)
      submitBtn.disabled = true;
      submitBtn.textContent = "채점 중…";
      locked = true;
      const { correct, extraHtml } = await gradeCode(question, userAnswer);
      lock();
      onSubmit(correct, userAnswer, extraHtml);
      return;
    }
    const correct = checkAnswer(question, userAnswer);
    lock();
    markResult(userAnswer);
    onSubmit(correct, userAnswer);
  });
}

// 실행 결과 블록 (코드 블록과 색을 달리해 '출력'임을 구분)
export function renderOutput(text) {
  const box = el("div", "q-output-wrap");
  box.appendChild(el("div", "q-output-label", "▶ 실행 결과"));
  const pre = el("pre", "q-output");
  pre.innerHTML = `<code>${escapeHtml(String(text))}</code>`;
  box.appendChild(pre);
  return box;
}

// 서술형 핵심 키워드 확인: "A|B"는 둘 중 하나만 있어도 인정. 대소문자·띄어쓰기 무시
export function essayKeywordHits(question, text) {
  const t = String(text || "").toLowerCase().replace(/\s+/g, "");
  return (question.keywords || []).map((k) => ({
    label: k.split("|")[0],
    hit: k.split("|").some((alt) => t.includes(alt.toLowerCase().replace(/\s+/g, ""))),
  }));
}

function renderEssaySelfCheck(question, userAnswer, done) {
  const panel = el("div", "essay-panel");
  panel.appendChild(el("div", "feedback-label", "📝 모범 답안"));
  panel.appendChild(el("div", "essay-model", escapeHtml(String(question.answer))));
  const hits = essayKeywordHits(question, userAnswer);
  if (hits.length) {
    const n = hits.filter((h) => h.hit).length;
    panel.appendChild(el("div", "feedback-label", `🔑 핵심 키워드 — 내 답안에 ${n}/${hits.length}개`));
    const chips = el("div", "kw-chips");
    hits.forEach((h) => chips.appendChild(el("span", "kw-chip " + (h.hit ? "hit" : "miss"), `${h.hit ? "✓" : "✗"} ${escapeHtml(h.label)}`)));
    panel.appendChild(chips);
  }
  panel.appendChild(el("div", "essay-ask", "모범 답안과 비교해서 스스로 채점해 주세요. (키워드는 참고용)"));
  const row = el("div", "essay-grade-row");
  const yes = el("button", "btn btn-primary", "✅ 핵심을 다 썼어요");
  const no = el("button", "btn btn-secondary", "❌ 빠진 내용이 있어요");
  yes.type = no.type = "button";
  const lock = () => {
    yes.disabled = no.disabled = true;
  };
  yes.addEventListener("click", () => {
    lock();
    done(true);
  });
  no.addEventListener("click", () => {
    lock();
    done(false);
  });
  row.appendChild(yes);
  row.appendChild(no);
  panel.appendChild(row);
  return panel;
}

export function checkAnswer(question, userAnswer) {
  switch (question.type) {
    case "mcq":
    case "predict":
      return normalize(userAnswer) === normalize(question.answer);
    case "tf":
      return Boolean(userAnswer) === Boolean(question.answer);
    case "fill": {
      // 파이썬 코드 빈칸은 띄어쓰기·따옴표(' / ")·키워드 인자 순서를 무시하고 비교
      if (question.lang === "python") {
        const accepted = [question.answer, ...(question.acceptableAnswers || [])].map((a) => normForCompare(a, question));
        return accepted.includes(normForCompare(userAnswer, question));
      }
      // SQL은 키워드 대소문자를 구분하지 않으므로 lang이 sql이면 대소문자 무시하고 비교
      const ci = question.lang === "sql" || question.ignoreCase;
      const norm = (v) => (ci ? normalize(v).toUpperCase() : normalize(v));
      const accepted = [question.answer, ...(question.acceptableAnswers || [])].map(norm);
      return accepted.includes(norm(userAnswer));
    }
    case "order": {
      if (!Array.isArray(userAnswer)) return false;
      if (userAnswer.length !== question.lines.length) return false;
      return userAnswer.every((v, i) => v === i);
    }
    default:
      return false;
  }
}

// 코드 줄 앞에 ">>"를 붙이면 그 줄을 노란색으로 강조 (직전 챕터에서 바뀐 줄 표시용)
export function highlightCodeLines(code, lang) {
  if (!/^>>/m.test(code)) return highlightCode(code, lang);
  return code
    .split("\n")
    .map((line) =>
      line.startsWith(">>")
        ? `<span class="hl-line">${highlightCode(line.slice(2), lang) || " "}</span>`
        : highlightCode(line, lang)
    )
    .join("\n");
}

// 노트의 가운데 수식: 좁은 휴대폰 화면에서 잘리지 않도록 인라인(\displaystyle)으로 그림
// - 나란히 쓴 식(\qquad 로 띄운 것)은 한 줄에 하나씩 → 손으로 따라 적기 좋게
// - 그래도 긴 식은 =, → 뒤에서 자동 줄바꿈
function blockTex(tex) {
  const parts = tex.split(/\\qquad/).map((t) => t.trim().replace(/,$/, ""));
  return `\\(\\displaystyle ${parts.join(" \\\\ \\displaystyle ")}\\)`;
}

function codePre(code, lang, extraClass) {
  const pre = el("pre", "q-code note-code" + (extraClass ? " " + extraClass : ""));
  pre.innerHTML = `<code>${highlightCodeLines(code, lang)}</code>`;
  return pre;
}

// 소단원 시작 전 보여주는 요약노트 렌더링. 블록 타입: h(소제목), p(문단),
// code(코드 예시, lang 지정 가능), list(글머리 목록), tip(강조 박스),
// table(데이터 표), warn(시험 주의 박스),
// math(가운데 정렬 수식 — tex에 KaTeX 문법), key(검은 강조 박스),
// diff(before/after 코드 비교), cm(코드 한 덩어리 + 그 아래 대응 수식 카드들).
export function renderNote(container, blocks) {
  container.innerHTML = "";
  (blocks || []).forEach((block) => {
    switch (block.type) {
      case "h":
        container.appendChild(el("h3", "note-h", escapeHtml(block.text)));
        break;
      case "p":
        container.appendChild(el("p", "note-p", escapeHtml(block.text)));
        break;
      case "code":
        container.appendChild(codePre(block.code, block.lang));
        break;
      case "math":
        container.appendChild(el("div", "note-math", escapeHtml(blockTex(block.tex))));
        break;
      case "key":
        container.appendChild(el("div", "note-key", escapeHtml(block.text)));
        break;
      case "diff": {
        const box = el("div", "note-diff");
        box.appendChild(el("div", "diff-label before", `BEFORE · ${escapeHtml(block.beforeLabel || "")}`));
        box.appendChild(codePre(block.before, block.lang, "diff-before"));
        box.appendChild(el("div", "diff-label after", `AFTER · ${escapeHtml(block.afterLabel || "")}`));
        box.appendChild(codePre(block.after, block.lang, "diff-after"));
        container.appendChild(box);
        break;
      }
      case "cm": {
        // 코드 ↔ 계산식 대응: 화면이 좁아도 읽히도록 위(코드)·아래(수식)로 쌓음
        (block.rows || []).forEach((row) => {
          const card = el("div", "cm-card");
          card.appendChild(codePre(row.code, block.lang, "cm-code"));
          const mathBox = el("div", "cm-math");
          (row.tex || []).forEach((t) => mathBox.appendChild(el("div", "cm-tex", escapeHtml(blockTex(t)))));
          if (row.note) mathBox.appendChild(el("div", "cm-note", escapeHtml(row.note)));
          card.appendChild(mathBox);
          container.appendChild(card);
        });
        break;
      }
      case "table":
        container.appendChild(renderTable(block));
        break;
      case "warn":
        container.appendChild(el("div", "note-warn", `⚠️ ${escapeHtml(block.text)}`));
        break;
      case "list": {
        const ul = el("ul", "note-list");
        block.items.forEach((item) => {
          ul.appendChild(el("li", null, escapeHtml(item)));
        });
        container.appendChild(ul);
        break;
      }
      case "tip":
        container.appendChild(el("div", "note-tip", `💡 ${escapeHtml(block.text)}`));
        break;
      default:
        break;
    }
  });
}

export function correctAnswerDisplay(question) {
  switch (question.type) {
    case "mcq":
    case "predict":
    case "fill":
    case "code":
    case "essay":
      return question.answer;
    case "tf":
      return question.answer ? "참 (True)" : "거짓 (False)";
    case "order":
      return question.lines.join("\n");
    default:
      return "";
  }
}
