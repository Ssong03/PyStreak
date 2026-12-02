"""ML 챕터 전체 재생성: python3 tools/ml_gen/build.py
시험 범위가 바뀌면 각 uN.py의 문제를 고치거나, js/curriculum.js에서 단원 status를 조정."""
import importlib, os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from common import finalize
OUT = os.path.join(HERE, "..", "..", "data", "lessons")
UNITS = [m for m in ("u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8") if os.path.exists(os.path.join(HERE, m + ".py"))]
stats = []
for name in UNITS:
    mod = importlib.import_module(name)
    n = mod.UNIT.split(".")[1]
    stats.append(finalize(mod.UNIT, mod.TITLE, mod.NOTE, mod.Q, os.path.join(OUT, f"chML-{n}.js")))
for s in stats:
    print(f"{s['unit']:6} {s['total']:3}문제 (직접 입력 {s['direct']}) {json.dumps(s['types'], ensure_ascii=False)}  {s['title']}")
print("합계", sum(s["total"] for s in stats), "문제 / 직접 입력", sum(s["direct"] for s in stats))
