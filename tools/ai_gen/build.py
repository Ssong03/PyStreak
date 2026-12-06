"""AI 챕터(인공지능 수학) 재생성: python3 tools/ai_gen/build.py
노트: notes.py / 문제: qs.py → data/lessons/chAI-1.js
텍스트 속 $...$ · $$...$$ 를 앱의 KaTeX 구분자 \\( \\) · \\[ \\] 로 바꿔서 저장한다.
(코드·정답 문자열은 건드리지 않음)
"""
import os, re, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "ml_gen"))
from common import finalize  # noqa: E402
import notes, qs  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "data", "lessons", "chAI-1.js")
HEADER = ("// 자동 생성: tools/ai_gen (python3 tools/ai_gen/build.py)\n"
          "// 인공지능 수학 11/02~12/02 실습 코드 — 바뀌는 줄·계산식. 수식은 \\( \\) · \\[ \\] (KaTeX)\n")


def tx(s):
    if not isinstance(s, str):
        return s
    s = re.sub(r"\$\$(.+?)\$\$", lambda m: "\\[" + m.group(1) + "\\]", s, flags=re.S)
    s = re.sub(r"\$(.+?)\$", lambda m: "\\(" + m.group(1) + "\\)", s, flags=re.S)
    assert "$" not in s, f"짝이 안 맞는 $ — {s[:60]}"
    return s


def conv_block(b):
    b = dict(b)
    t = b["type"]
    if t in ("p", "h", "tip", "warn", "key"):
        b["text"] = tx(b["text"])
    elif t == "list":
        b["items"] = [tx(i) for i in b["items"]]
    elif t == "table":
        b["caption"] = tx(b.get("caption"))
        b["headers"] = [tx(x) for x in b["headers"]]
        b["rows"] = [[tx(c) for c in r] for r in b["rows"]]
    elif t == "cm":
        b["rows"] = [{**r, **({"note": tx(r["note"])} if r.get("note") else {})} for r in b["rows"]]
    return b


note = [{"title": pg["title"], "blocks": [conv_block(b) for b in pg["blocks"]]} for pg in notes.NOTE]

questions = []
for q in qs.Q:
    q = dict(q)
    for k in ("prompt", "explanation", "concept"):
        q[k] = tx(q.get(k))
    if q["type"] == "mcq":
        q["choices"] = [tx(c) for c in q["choices"]]
        q["answer"] = tx(q["answer"])
    questions.append(q)

s = finalize("AI.1", "역전파 코드 변경 추적 — 바뀌는 줄·계산식 빈칸 채우기", note, questions, OUT,
             chapter_id="AI", header=HEADER)
print(f"{s['unit']} {s['total']}문제 (직접 입력 {s['direct']}) {json.dumps(s['types'], ensure_ascii=False)}")
print("노트", len(note), "페이지")
