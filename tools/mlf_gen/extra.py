"""MF 챕터 전용 노트 블록 (lessonEngine이 이미 그리는 타입: key · math)."""


def key(text):
    """검은 강조 박스 — 교수님 말씀 요약·외울 한 줄."""
    return {"type": "key", "text": text}


def m(tex):
    """가운데 수식 (KaTeX 문법, $ 없이)."""
    return {"type": "math", "tex": tex}


def prof(ts, text):
    """교수님 말씀 인용 (녹음 교정본)."""
    return {"type": "tip", "text": f"🎙️ 교수님 [{ts}] {text}"}
