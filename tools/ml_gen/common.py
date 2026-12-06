"""ML 챕터 문제 생성 공통 모듈.

- 문제 id = 단원id + '-' + sha1(유형·문제문·코드·실행결과·보기순서줄)[:6]
  → 해설·정답 문구를 고쳐도 id가 바뀌지 않아 저장된 진행 위치·오답노트가 유지되고,
    문제 자체(문제문/코드)를 바꾸면 새 id가 되어 예전 오답 기록은 자동 정리됨(app.js orphan 처리).
- 직접 입력(code) 문제는 항상 단원 맨 뒤로 정렬.
- 모든 문제에 explanation(왜 답인가)과 concept(관련 개념) 필수.
"""
import hashlib, json, re

TYPES = {"mcq", "predict", "tf", "fill", "order", "essay", "code"}


def _tag(prompt, tag):
    return f"[{tag}] {prompt}" if tag else prompt


def mcq(prompt, choices, answer, explanation, concept, code=None, output=None, tag=None, lang="python"):
    return dict(type="mcq", prompt=_tag(prompt, tag), code=code, output=output, choices=choices,
                answer=answer, explanation=explanation, concept=concept, lang=lang)


def predict(prompt, code, choices, answer, explanation, concept, output=None, tag=None, lang="python"):
    return dict(type="predict", prompt=_tag(prompt, tag), code=code, output=output, choices=choices,
                answer=answer, explanation=explanation, concept=concept, lang=lang)


def tf(prompt, answer, explanation, concept, code=None, output=None, tag=None, lang="python"):
    return dict(type="tf", prompt=_tag(prompt, tag), code=code, output=output, answer=bool(answer),
                explanation=explanation, concept=concept, lang=lang)


def fill(prompt, code, answer, explanation, concept, accept=None, output=None, tag=None, lang="python"):
    return dict(type="fill", prompt=_tag(prompt, tag), code=code, output=output, answer=answer,
                acceptableAnswers=accept or None, explanation=explanation, concept=concept, lang=lang)


def order(prompt, lines, explanation, concept, tag=None, lang="python"):
    return dict(type="order", prompt=_tag(prompt, tag), lines=lines, explanation=explanation,
                concept=concept, lang=lang)


def essay(prompt, answer, keywords, explanation, concept, code=None, output=None, tag=None, lang="python"):
    return dict(type="essay", prompt=_tag(prompt, tag), code=code, output=output, answer=answer,
                keywords=keywords, explanation=explanation, concept=concept, lang=lang)


def code(prompt, answer, distractors, explanation, concept, accept=None, blocks=None, context=None, tag=None):
    """직접 입력 문제 (함수 호출 한 줄). 채점: 글자 비교 + 파이썬 정규화
    (띄어쓰기·따옴표·키워드 인자 순서 무시)."""
    return dict(type="code", prompt=_tag(prompt, tag), code=context, answer=answer,
                acceptableAnswers=accept or None, blocks=blocks or auto_blocks(answer),
                distractors=distractors, explanation=explanation, concept=concept,
                lang="python", check="text")


def _split_top(s, sep=","):
    out, depth, cur, q = [], 0, "", None
    for ch in s:
        if q:
            cur += ch
            if ch == q:
                q = None
            continue
        if ch in "'\"":
            q = ch; cur += ch; continue
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        if ch == sep and depth == 0:
            out.append(cur); cur = ""
        else:
            cur += ch
    out.append(cur)
    return [x.strip() for x in out]


def auto_blocks(answer):
    """'x = mod.Func(a, k=1)[:, 1]' → ['x =', 'mod.Func(', 'a', ',', 'k=1', ')', '[:, 1]']"""
    s = answer.strip()
    blocks = []
    m = re.match(r"^([A-Za-z_][\w\.\[\]'\"]*)\s*=\s*(?!=)(.*)$", s)
    if m and "(" not in m.group(1):
        blocks.append(m.group(1) + " =")
        s = m.group(2)
    i = s.find("(")
    if i == -1:
        return blocks + [s]
    depth, j = 0, i
    for k in range(i, len(s)):
        if s[k] == "(":
            depth += 1
        elif s[k] == ")":
            depth -= 1
            if depth == 0:
                j = k
                break
    blocks.append(s[: i + 1])
    inner = s[i + 1 : j]
    args = [a for a in _split_top(inner) if a]
    for n, a in enumerate(args):
        if n:
            blocks.append(",")
        blocks.append(a)
    blocks.append(")")
    rest = s[j + 1 :].strip()
    if rest:
        blocks.append(rest)
    return blocks


def _qid(unit_id, q):
    key = json.dumps({k: q.get(k) for k in ("type", "prompt", "code", "output", "lines")},
                     ensure_ascii=False, sort_keys=True)
    return f"{unit_id}-{hashlib.sha1(key.encode('utf-8')).hexdigest()[:6]}"


def _validate(unit_id, q):
    t = q["type"]
    assert t in TYPES, t
    assert q.get("prompt"), q
    assert q.get("explanation") and q.get("concept"), f"{unit_id}: explanation/concept 누락 — {q['prompt'][:40]}"
    if t in ("mcq", "predict"):
        assert q["answer"] in q["choices"], f"{unit_id}: 정답이 보기에 없음 — {q['prompt'][:50]}"
        assert len(set(q["choices"])) == len(q["choices"]), f"보기 중복 — {q['prompt'][:40]}"
        assert len(q["choices"]) >= 3, q["prompt"]
    if t == "predict":
        assert q.get("code"), q["prompt"]
    if t == "order":
        assert len(q["lines"]) >= 3 and len(set(q["lines"])) == len(q["lines"]), q["prompt"]
    if t == "fill":
        assert q.get("answer"), q["prompt"]
        assert (q.get("code") and "____" in q["code"]) or "____" in q["prompt"], f"빈칸 표시 없음 — {q['prompt'][:40]}"
    if t == "essay":
        assert q.get("answer") and q.get("keywords"), q["prompt"]
    if t == "code":
        assert q["blocks"] and q["distractors"], q["prompt"]
        assert not set(q["blocks"]) & set(q["distractors"]), f"블록과 오답 블록이 겹침 — {q['prompt'][:40]}"


def finalize(unit_id, title, note, questions, out_path, chapter_id="ML", header=None):
    main = [q for q in questions if q["type"] != "code"]
    direct = [q for q in questions if q["type"] == "code"]
    ordered = main + direct  # 직접 입력 문제는 항상 맨 뒤
    seen = set()
    final = []
    for q in ordered:
        q = {k: v for k, v in q.items() if v is not None}
        _validate(unit_id, q)
        q["id"] = _qid(unit_id, q)
        assert q["id"] not in seen, f"{unit_id}: 같은 문제가 두 번 — {q['prompt'][:40]}"
        seen.add(q["id"])
        final.append(q)
    for page in note:
        assert page.get("title") and page.get("blocks"), page
    data = {"id": unit_id, "chapterId": chapter_id, "title": title, "note": note, "questions": final}
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(header or ("// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)\n"
                           "// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준\n"))
        f.write("export default " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    counts = {}
    for q in final:
        counts[q["type"]] = counts.get(q["type"], 0) + 1
    return {"unit": unit_id, "title": title, "total": len(final), "direct": len(direct), "types": counts}


# ---- 노트 블록 헬퍼 ----
def h(text): return {"type": "h", "text": text}
def p(text): return {"type": "p", "text": text}
def ul(*items): return {"type": "list", "items": list(items)}
def tip(text): return {"type": "tip", "text": text}
def warn(text): return {"type": "warn", "text": text}
def codeblk(c, lang="python"): return {"type": "code", "code": c, "lang": lang}
def table(caption, headers, rows): return {"type": "table", "caption": caption, "headers": headers, "rows": rows}
def page(title, *blocks): return {"title": title, "blocks": list(blocks)}

HP_HEADERS = ["이름", "의미", "값 고르는 법"]
