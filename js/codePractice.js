// 코드 직접 작성 실습 문제 (type: "code")
// - 기본: 사용자가 textarea에 코드를 하나하나 직접 입력
// - "🧩 코드블록으로 넣기"를 누르면 정답 코드를 쪼갠 블록(+헷갈리는 블록)이 나오고,
//   블록을 누르면 답안에 순서대로 입력됨
// - 채점: SQL은 sql.js(SQLite)로 실제 실행해서 결과를 정답 결과와 비교,
//   실행할 수 없는 코드(GRANT, 몽고DB 쉘 등)는 정규화한 텍스트로 비교
import { SETUPS } from "./sqlSetups.js";

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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

// ---------------------------------------------------------------- sql.js 로딩
let sqlPromise = null;
export function loadSql() {
  if (sqlPromise) return sqlPromise;
  sqlPromise = new Promise((resolve, reject) => {
    const done = () =>
      window
        .initSqlJs({ locateFile: (f) => new URL(`../vendor/${f}`, import.meta.url).href })
        .then(resolve, reject);
    if (window.initSqlJs) return done();
    const s = document.createElement("script");
    s.src = new URL("../vendor/sql-wasm.js", import.meta.url).href;
    s.onload = done;
    s.onerror = () => reject(new Error("sql.js 로딩 실패"));
    document.head.appendChild(s);
  }).catch((e) => {
    sqlPromise = null; // 다음에 다시 시도할 수 있게
    throw e;
  });
  return sqlPromise;
}

// SQLite가 지원하지 않는 교재(MySQL) 문법을 실행 가능한 형태로 바꿈
// - > ALL (SELECT x ...)  →  > (SELECT MAX(x) ...)   (ANY/SOME도 같은 방식)
// - WITH CHECK OPTION      →  제거 (SQLite 미지원, 필요하면 mustInclude로 별도 확인)
function toSqlite(sql) {
  const agg = { ">": "MAX", ">=": "MAX", "<": "MIN", "<=": "MIN" };
  const aggAny = { ">": "MIN", ">=": "MIN", "<": "MAX", "<=": "MAX" };
  let out = sql.replace(/\bWITH\s+CHECK\s+OPTION\b/gi, "");
  out = out.replace(
    /(>=|<=|>|<)\s*(ALL|ANY|SOME)\s*\(\s*SELECT\s+(DISTINCT\s+)?([^\s,()]+)\s+FROM/gi,
    (m, op, kind, _d, col) => {
      const f = kind.toUpperCase() === "ALL" ? agg[op] : aggAny[op];
      return `${op} (SELECT ${f}(${col}) FROM`;
    }
  );
  out = out.replace(/=\s*(ANY|SOME)\s*\(/gi, "IN (");
  out = out.replace(/<>\s*ALL\s*\(/gi, "NOT IN (");
  // 트랜잭션: MySQL의 START TRANSACTION → SQLite의 BEGIN,
  // BEGIN 없이 COMMIT/ROLLBACK만 쓴 경우(자동 commit 끈 상태를 가정) 맨 앞에 BEGIN을 붙여 줌
  out = out.replace(/\bSTART\s+TRANSACTION\b/gi, "BEGIN");
  if (/\b(COMMIT|ROLLBACK)\b/i.test(out) && !/\bBEGIN\b/i.test(out)) out = "BEGIN;\n" + out;
  return out;
}

function newDb(SQL, question) {
  const db = new SQL.Database();
  db.exec(SETUPS[question.setup || "판매"] || "");
  if (question.setupExtra) db.exec(question.setupExtra);
  return db;
}

// 여러 문장을 실행하고 마지막 결과 집합을 돌려줌
function execAll(db, sql) {
  const res = db.exec(toSqlite(sql));
  return res.length ? res[res.length - 1] : null;
}

function normVal(v) {
  if (v === null || v === undefined) return "\u2400NULL"; // 문자열 'NULL'과 구분
  if (typeof v === "number") return String(Math.round(v * 10000) / 10000);
  const s = String(v).trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) return String(Math.round(Number(s) * 10000) / 10000);
  return s;
}

function sameResult(a, b, { ordered = false, columns = false } = {}) {
  const ra = a ? a.values : [];
  const rb = b ? b.values : [];
  const ca = a ? a.columns : [];
  const cb = b ? b.columns : [];
  if (ca.length !== cb.length && (ra.length || rb.length)) return false;
  if (columns && ca.map((c) => c.trim()).join("|") !== cb.map((c) => c.trim()).join("|")) return false;
  if (ra.length !== rb.length) return false;
  const ka = ra.map((r) => r.map(normVal).join("\u0001"));
  const kb = rb.map((r) => r.map(normVal).join("\u0001"));
  if (!ordered) {
    ka.sort();
    kb.sort();
  }
  return ka.every((k, i) => k === kb[i]);
}

// 텍스트 비교용 정규화: 끝 세미콜론 제거, 공백 정리, 구두점 주변 공백 제거, 따옴표 통일
export function normCode(s, caseInsensitive) {
  let t = String(s).replace(/;\s*$/g, "").replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  t = t.replace(/'/g, '"').replace(/\s+/g, " ").trim();
  t = t.replace(/\s*([(),;.=:{}\[\]<>+*\-\/@%])\s*/g, "$1");
  return caseInsensitive ? t.toUpperCase() : t;
}

// 파이썬 함수 호출 정규화: 호출 괄호 안의 키워드 인자(name=값)는 순서를 무시하도록
// 이름순으로 정렬하고, 위치 인자는 순서를 그대로 둔다. 중첩 호출도 재귀로 처리.
// 입력은 normCode()를 거친 문자열(공백 제거·따옴표 " 통일)이라고 가정.
//   KMeans(random_state=42,n_clusters=3) → KMeans(n_clusters=3,random_state=42)
//   f(x,y)와 f(y,x)는 다르게 취급 (위치 인자는 순서가 의미를 가짐)
const KWARG = /^[A-Za-z_]\w*=(?!=)/;
export function canonPy(s) {
  let i = 0;
  function seq(stops) {
    let out = "";
    while (i < s.length) {
      const c = s[i];
      if (c === '"') {
        const j = s.indexOf('"', i + 1);
        const end = j === -1 ? s.length : j + 1;
        out += s.slice(i, end);
        i = end;
        continue;
      }
      if (stops.includes(c)) return out;
      if (c === "(" || c === "[" || c === "{") {
        const close = c === "(" ? ")" : c === "[" ? "]" : "}";
        const isCall = c === "(" && /[\w)\]]$/.test(out);
        i++;
        let args = [];
        while (i < s.length) {
          args.push(seq([",", close]));
          if (s[i] === ",") {
            i++;
            continue;
          }
          break;
        }
        if (s[i] === close) i++;
        if (args.length && args[args.length - 1] === "") args.pop(); // 끝의 쉼표·빈 괄호
        // 키워드 인자 뒤에 위치 인자가 오면 파이썬 문법 오류 → 정렬하지 않아 정답과 다르게 남김
        const badOrder = args.some((a, k) => !KWARG.test(a) && args.slice(0, k).some((b) => KWARG.test(b)));
        if (isCall && !badOrder) {
          const pos = args.filter((a) => !KWARG.test(a));
          const kw = args.filter((a) => KWARG.test(a)).sort();
          args = [...pos, ...kw];
        }
        out += c + args.join(",") + close;
        continue;
      }
      out += c;
      i++;
    }
    return out;
  }
  return seq([]);
}

// lang이 python이면 키워드 인자 순서까지 무시하는 비교용 문자열
export function normForCompare(s, question) {
  const ci = question.lang === "sql" || !!question.ignoreCase;
  const t = normCode(s, ci);
  return question.lang === "python" ? canonPy(t) : t;
}

function textMatch(question, userCode) {
  const accepted = [question.answer, ...(question.acceptableAnswers || [])].map((a) => normForCompare(a, question));
  return accepted.includes(normForCompare(userCode, question));
}

function mustIncludeOk(question, userCode) {
  const u = normCode(userCode, true);
  return (question.mustInclude || []).every((m) => u.includes(normCode(m, true)));
}

function resultTableHtml(r, caption) {
  if (!r) return `<div class="data-table-caption">${caption}</div><div class="run-msg">(결과 집합 없음 — 실행은 됨)</div>`;
  const head = r.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
  const body = r.values.length
    ? r.values
        .map(
          (row) =>
            "<tr>" +
            row
              .map((v) => `<td>${v === null ? '<span class="null-val">NULL</span>' : escapeHtml(normVal(v))}</td>`)
              .join("") +
            "</tr>"
        )
        .join("")
    : `<tr><td colspan="${r.columns.length}" class="null-val">(결과 없음 — 0행)</td></tr>`;
  return `<div class="data-table-wrap"><div class="data-table-caption">${caption}</div><table class="data-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/**
 * 채점. 반환: { correct, extraHtml }
 * question.check:
 *   "rows"(기본)   — 마지막 SELECT 결과를 행 순서 무시하고 비교
 *   "ordered"      — 행 순서까지 비교 (ORDER BY 문제)
 *   "text"         — 실행하지 않고 텍스트 비교 (GRANT, 몽고DB 등)
 * question.verify: DML/DDL 문제에서 실행 후 상태를 확인할 SELECT 문
 * question.checkColumns: true면 결과 열 이름(AS 별칭)까지 비교
 * question.mustInclude: 반드시 포함해야 하는 구문 (예: "WITH CHECK OPTION", "IN")
 */
export async function gradeCode(question, userCode) {
  if (question.check === "text") {
    return { correct: textMatch(question, userCode) && mustIncludeOk(question, userCode), extraHtml: "" };
  }
  let SQL;
  try {
    SQL = await loadSql();
  } catch (e) {
    // 오프라인 등으로 실행기를 못 불러오면 텍스트 비교로 대체
    return {
      correct: textMatch(question, userCode),
      extraHtml: '<div class="run-msg">⚠️ SQL 실행기를 불러오지 못해 글자 비교로 채점했어요.</div>',
    };
  }
  const opts = { ordered: question.check === "ordered", columns: !!question.checkColumns };
  let expected, mine, err = null;
  const dbA = newDb(SQL, question);
  try {
    expected = execAll(dbA, question.answer);
    if (question.verify) expected = execAll(dbA, question.verify);
  } finally {
    dbA.close();
  }
  const dbB = newDb(SQL, question);
  try {
    mine = execAll(dbB, userCode);
    if (question.verify) mine = execAll(dbB, question.verify);
  } catch (e) {
    err = e.message;
  } finally {
    dbB.close();
  }
  if (err) {
    return {
      correct: false,
      extraHtml: `<div class="run-msg error">내 코드 실행 오류: ${escapeHtml(err)}</div>` + resultTableHtml(expected, "정답 실행 결과"),
    };
  }
  const missing = (question.mustInclude || []).filter((m) => !normCode(userCode, true).includes(normCode(m, true)));
  const same = sameResult(mine, expected, opts);
  const correct = same && missing.length === 0;
  let extra = "";
  if (!correct) {
    if (missing.length)
      extra += `<div class="run-msg error">${same ? "결과는 같지만 " : ""}문제에서 요구한 구문이 빠졌어요: ${missing.map(escapeHtml).join(", ")}</div>`;
    extra += resultTableHtml(mine, question.verify ? "내 코드 실행 후 확인 결과" : "내 실행 결과");
    extra += resultTableHtml(expected, question.verify ? "정답 실행 후 확인 결과" : "정답 실행 결과");
  }
  return { correct, extraHtml: extra };
}

// ---------------------------------------------------------------- 화면
const NEWLINE_BEFORE = /^(FROM|WHERE|GROUP BY|HAVING|ORDER BY|SET|VALUES|SELECT|AS SELECT)\b/i;
const NO_SPACE_BEFORE = /^[),;.]/;

function insertBlock(ta, text, lang) {
  const cur = ta.value;
  let sep = "";
  if (cur.length) {
    const last = cur[cur.length - 1];
    if (NO_SPACE_BEFORE.test(text) || last === "(" || last === "." || /\s$/.test(cur)) sep = "";
    else if (lang === "sql" && NEWLINE_BEFORE.test(text) && last !== "(") sep = "\n";
    else if (lang === "text" && text.startsWith("<")) sep = "\n"; // 로그 레코드는 한 줄에 하나씩
    else sep = " ";
  }
  const piece = sep + text;
  ta.value = cur + piece;
  ta.dispatchEvent(new Event("input"));
  return piece;
}

export function renderCodeQuestion(wrap, question, submitBtn, setGetAnswer) {
  const lang = question.lang || "sql";
  const executable = question.check !== "text";

  const ta = document.createElement("textarea");
  ta.className = "code-input";
  ta.rows = Math.min(10, Math.max(5, (question.answer.match(/\n/g) || []).length + 2));
  ta.placeholder = executable ? "여기에 SQL을 직접 작성하세요" : "여기에 코드를 직접 작성하세요";
  ta.setAttribute("autocapitalize", "off");
  ta.setAttribute("autocorrect", "off");
  ta.setAttribute("autocomplete", "off");
  ta.spellcheck = false;
  wrap.appendChild(ta);

  const tools = el("div", "code-tools");
  const blockToggle = el("button", "btn-mini", "🧩 코드블록으로 넣기");
  blockToggle.type = "button";
  tools.appendChild(blockToggle);
  let runBtn = null;
  if (executable) {
    runBtn = el("button", "btn-mini run", "▶ 실행해 보기");
    runBtn.type = "button";
    tools.appendChild(runBtn);
  }
  wrap.appendChild(tools);

  // 블록 패널 (처음엔 숨김 — 누르지 않으면 순수하게 직접 입력)
  const panel = el("div", "block-panel hidden");
  const pool = el("div", "block-pool");
  const panelActions = el("div", "block-actions");
  const undoBtn = el("button", "btn-mini", "↩ 되돌리기");
  const clearBtn = el("button", "btn-mini", "🗑 모두 지우기");
  undoBtn.type = clearBtn.type = "button";
  panelActions.appendChild(undoBtn);
  panelActions.appendChild(clearBtn);
  panel.appendChild(el("div", "block-help", "블록을 누르면 답안 끝에 순서대로 들어가요. 필요 없는 블록도 섞여 있어요."));
  panel.appendChild(pool);
  panel.appendChild(panelActions);
  wrap.appendChild(panel);

  const output = el("div", "run-output");
  wrap.appendChild(output);

  const items = shuffle(
    [...(question.blocks || []), ...(question.distractors || [])].map((text, i) => ({ text, i, used: false }))
  );
  const history = []; // [{ item, piece }]

  function renderPool() {
    pool.innerHTML = "";
    items.forEach((item) => {
      const b = el("button", "code-block" + (item.used ? " used" : ""), escapeHtml(item.text));
      b.type = "button";
      b.disabled = item.used;
      b.addEventListener("click", () => {
        const piece = insertBlock(ta, item.text, lang);
        item.used = true;
        history.push({ item, piece });
        renderPool();
      });
      pool.appendChild(b);
    });
  }
  renderPool();

  blockToggle.addEventListener("click", () => {
    const hidden = panel.classList.toggle("hidden");
    blockToggle.textContent = hidden ? "🧩 코드블록으로 넣기" : "⌨️ 블록 닫기 (직접 입력)";
  });
  undoBtn.addEventListener("click", () => {
    const h = history.pop();
    if (!h) return;
    if (ta.value.endsWith(h.piece)) ta.value = ta.value.slice(0, -h.piece.length);
    h.item.used = false;
    ta.dispatchEvent(new Event("input"));
    renderPool();
  });
  clearBtn.addEventListener("click", () => {
    ta.value = "";
    history.length = 0;
    items.forEach((it) => (it.used = false));
    ta.dispatchEvent(new Event("input"));
    renderPool();
  });

  ta.addEventListener("input", () => {
    submitBtn.disabled = ta.value.trim().length === 0;
  });

  if (runBtn) {
    runBtn.addEventListener("click", async () => {
      if (!ta.value.trim()) return;
      output.innerHTML = '<div class="run-msg">실행 중…</div>';
      try {
        const SQL = await loadSql();
        const db = newDb(SQL, question);
        try {
          let r = execAll(db, ta.value);
          let cap = "실행 결과";
          if (question.verify && !/^\s*SELECT/i.test(ta.value.trim().split(";").filter(Boolean).pop() || "")) {
            r = execAll(db, question.verify);
            cap = "실행 후 테이블 확인";
          }
          output.innerHTML = resultTableHtml(r, cap);
        } finally {
          db.close();
        }
      } catch (e) {
        output.innerHTML = `<div class="run-msg error">오류: ${escapeHtml(e.message)}</div>`;
      }
    });
  }

  setGetAnswer(() => ta.value);
}
