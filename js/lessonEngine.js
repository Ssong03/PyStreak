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
    .replace(/\b(\d+\.?\d*)\b/g, '<span class="tok-num">$1</span>');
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

  if (question.code && question.type !== "order") {
    const pre = el("pre", "q-code");
    pre.innerHTML = `<code>${highlightPython(question.code)}</code>`;
    wrap.appendChild(pre);
  }

  let getAnswer = () => null;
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
          `<span class="order-num">${i + 1}</span><code>${highlightPython(item.line)}</code>`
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
        const line = el("div", "order-line", `<code>${highlightPython(item.line)}</code>`);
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
  }

  const actionRow = el("div", "q-actions");
  actionRow.appendChild(submitBtn);
  wrap.appendChild(actionRow);
  container.appendChild(wrap);

  submitBtn.addEventListener("click", () => {
    const userAnswer = getAnswer();
    const correct = checkAnswer(question, userAnswer);
    onSubmit(correct, userAnswer);
  });
}

export function checkAnswer(question, userAnswer) {
  switch (question.type) {
    case "mcq":
    case "predict":
      return normalize(userAnswer) === normalize(question.answer);
    case "tf":
      return Boolean(userAnswer) === Boolean(question.answer);
    case "fill": {
      const accepted = [question.answer, ...(question.acceptableAnswers || [])].map(normalize);
      return accepted.includes(normalize(userAnswer));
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

// 소단원 시작 전 보여주는 요약노트 렌더링. 블록 타입: h(소제목), p(문단),
// code(코드 예시), list(글머리 목록), tip(강조 박스).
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
      case "code": {
        const pre = el("pre", "q-code note-code");
        pre.innerHTML = `<code>${highlightPython(block.code)}</code>`;
        container.appendChild(pre);
        break;
      }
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
      return question.answer;
    case "tf":
      return question.answer ? "참 (True)" : "거짓 (False)";
    case "order":
      return question.lines.join("\n");
    default:
      return "";
  }
}
