"""MF 챕터(3-2 머신러닝 기말) 재생성: python3 tools/mlf_gen/build.py

교수님 기말 시험 안내(12/7 녹음) 기준으로 6파트 + 안내 + 서술 총정리 단원을 만든다.
원본: f1.py ~ f8.py (단원별 NOTE·Q) → data/lessons/chMF-1.js ~ chMF-8.js
공통 함수(mcq, fill, essay, page, table …)는 tools/ml_gen/common.py 를 그대로 쓴다.
"""
import importlib, os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "ml_gen"))
from common import finalize  # noqa: E402
from plus import PLUS  # noqa: E402  (보강 노트·문제: 단원별로 NOTE/Q 뒤에 이어 붙임)

OUT = os.path.join(HERE, "..", "..", "data", "lessons")
HEADER = ("// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)\n"
          "// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력\n")
UNITS = [f"f{i}" for i in range(1, 9) if os.path.exists(os.path.join(HERE, f"f{i}.py"))]

stats = []
for name in UNITS:
    mod = importlib.import_module(name)
    n = mod.UNIT.split(".")[1]
    add_note, add_q = PLUS.get(mod.UNIT, ([], []))
    stats.append(finalize(mod.UNIT, mod.TITLE, mod.NOTE + add_note, mod.Q + add_q, os.path.join(OUT, f"chMF-{n}.js"),
                          chapter_id="MF", header=HEADER))
for s in stats:
    print(f"{s['unit']:6} {s['total']:3}문제 (직접 입력 {s['direct']}) {json.dumps(s['types'], ensure_ascii=False)}  {s['title']}")
print("합계", sum(s["total"] for s in stats), "문제 / 직접 입력", sum(s["direct"] for s in stats))
