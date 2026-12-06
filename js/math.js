// 수식 렌더링 (KaTeX) — 인공지능 수학 단원처럼 분수·편미분이 필요한 곳에서만 쓰임
// - 문제/노트/해설 텍스트 안의 \( ... \) 는 인라인 수식, \[ ... \] 는 가운데 정렬 수식
// - 화면에 그런 표기가 처음 나타날 때만 KaTeX를 불러옴 (다른 챕터는 로딩 비용 없음)
// - #app 의 DOM 변화를 지켜보다가 새로 그려진 부분을 자동으로 변환하므로,
//   노트·문제·답안지·오답노트·이전 문제 보기 어디서든 따로 호출할 필요가 없음
// - <pre>, <code> 안은 KaTeX가 건드리지 않음 (코드 블록 보호)

const BASE = new URL("../vendor/katex/", import.meta.url).href;
let katexPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("KaTeX 로딩 실패: " + src));
    document.head.appendChild(s);
  });
}

function loadKatex() {
  if (katexPromise) return katexPromise;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = BASE + "katex.min.css";
  document.head.appendChild(link);
  katexPromise = loadScript(BASE + "katex.min.js")
    .then(() => loadScript(BASE + "contrib/auto-render.min.js"))
    .catch((e) => {
      katexPromise = null; // 다음 화면에서 다시 시도
      throw e;
    });
  return katexPromise;
}

const DELIMS = [
  { left: "\\[", right: "\\]", display: true },
  { left: "\\(", right: "\\)", display: false },
];

function hasMath(node) {
  const t = node.textContent || "";
  return t.includes("\\(") || t.includes("\\[");
}

export function startMathRendering(root) {
  let scheduled = false;
  let observer = null;

  async function run() {
    scheduled = false;
    if (!hasMath(root)) return;
    try {
      await loadKatex();
    } catch (e) {
      return; // 오프라인 등으로 못 불러오면 원문 그대로 둠
    }
    observer.disconnect(); // 변환 중 생기는 DOM 변화로 다시 호출되지 않게
    try {
      window.renderMathInElement(root, { delimiters: DELIMS, throwOnError: false, strict: false });
    } finally {
      observer.observe(root, { childList: true, subtree: true, characterData: true });
    }
  }

  observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(run);
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  run();
}
