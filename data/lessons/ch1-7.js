export default {
  id: "1.7",
  chapterId: 1,
  title: "List/Dict Comprehension",
  note: [
    {
      title: "리스트 컴프리헨션 기본",
      blocks: [
        {
          type: "p",
          text: "for문 여러 줄로 리스트를 채우는 대신, [표현식 for 변수 in 반복대상] 형태로 한 줄에 씁니다. 뒤에서부터 읽으면 자연스럽습니다: '반복대상을 돌면서, 표현식을 계산해 모은다'.",
        },
        {
          type: "code",
          code: "# 전통적인 방식\ncelsius = [0, 10, 20, 30]\nfahrenheit = []\nfor c in celsius:\n    fahrenheit.append(c * 9/5 + 32)\n\n# 컴프리헨션으로\nfahrenheit = [c * 9/5 + 32 for c in celsius]",
        },
        { type: "h", text: "조건(if) 붙이기: 필터링" },
        {
          type: "code",
          code: "ages = [12, 25, 17, 34, 8, 41]\nadults = [a for a in ages if a >= 20]\nprint(adults)   # [25, 34, 41]",
        },
        { type: "h", text: "값 자체를 바꾸는 if-else (필터링 아님)" },
        {
          type: "p",
          text: "'표현식 if 조건 else 표현식' 형태는 원소 개수는 그대로 두고 값만 조건에 따라 바꿉니다 — if만 있는 필터링과 헷갈리지 마세요.",
        },
        {
          type: "code",
          code: "temps = [-5, 12, 33, -2, 8]\nlabels = ['영하' if t < 0 else '영상' for t in temps]\nprint(labels)   # ['영하', '영상', '영상', '영하', '영상']",
        },
      ],
    },
    {
      title: "딕셔너리·집합 컴프리헨션",
      blocks: [
        { type: "h", text: "괄호 종류가 결과 타입을 결정" },
        {
          type: "list",
          items: [
            "[ ] → 리스트",
            "{ 키:값 } → 딕셔너리",
            "{ 값 } → 집합(set), 자동 중복 제거",
            "( ) → 제너레이터 표현식 (아래 페이지에서)",
          ],
        },
        {
          type: "code",
          code: "prices = {'사과': 1000, '바나나': 500, '포도': 3000}\ndiscounted = {name: price * 0.9 for name, price in prices.items()}\nprint(discounted)   # {'사과': 900.0, '바나나': 450.0, '포도': 2700.0}",
        },
        {
          type: "code",
          code: "words = ['apple', 'kiwi', 'apple', 'pear', 'kiwi']\nfirst_letters = {w[0] for w in words}\nprint(first_letters)   # {'a', 'k', 'p'} (집합이라 중복 없음)",
        },
        { type: "h", text: "중첩 for: 바깥부터 순서대로" },
        {
          type: "p", text: "여러 for를 쓸 땐 왼쪽부터 바깥 루프, 오른쪽으로 갈수록 안쪽 루프입니다. 2차원 리스트를 1차원으로 펼칠 때 자주 씁니다.",
        },
        {
          type: "code",
          code: "grades = [[90, 85], [77, 92], [60, 70]]\nall_grades = [g for row in grades for g in row]\nprint(all_grades)   # [90, 85, 77, 92, 60, 70]",
        },
      ],
    },
    {
      title: "제너레이터 표현식 맛보기",
      blocks: [
        {
          type: "p",
          text: "소괄호 ( )를 쓰면 리스트를 즉시 만들지 않고, 필요할 때 값을 하나씩 꺼내주는 '제너레이터'를 만듭니다. 메모리를 아낄 수 있어 큰 데이터를 다룰 때 유용합니다 (제너레이터 함수는 1.9에서 더 자세히 다룹니다).",
        },
        {
          type: "code",
          code: "big_list = range(1_000_000)\ntotal = sum(x for x in big_list if x % 7 == 0)   # 리스트를 통째로 만들지 않고 바로 계산",
        },
        {
          type: "code",
          code: "gen = (n * 2 for n in [1, 2, 3])\nprint(type(gen))     # <class 'generator'>\nprint(list(gen))     # [2, 4, 6] — list()로 감싸야 값을 확인 가능",
        },
        { type: "tip", text: "sum(), max(), any(), all() 같은 함수에 컴프리헨션을 바로 넣을 때는 굳이 []나 ()를 또 감싸지 않고 표현식만 넣어도 됩니다: sum(x for x in nums)" },
      ],
    },
  ],
  questions: [
    {
      id: "1.7-1",
      type: "predict",
      code: "squares = [x**2 for x in range(5)]\nprint(squares)",
      prompt: "실행 결과는?",
      choices: ["[0, 1, 4, 9, 16]", "[1, 4, 9, 16, 25]", "[0, 1, 2, 3, 4]", "오류 발생"],
      answer: "[0, 1, 4, 9, 16]",
      explanation: "[표현식 for 변수 in 반복대상] 형태로 각 원소를 제곱한 새 리스트를 만듭니다.",
    },
    {
      id: "1.7-2",
      type: "mcq",
      code: "nums = [1, 2, 3, 4, 5, 6]\nevens = [n for n in nums if n % 2 == 0]\nprint(evens)",
      prompt: "조건이 붙은 리스트 컴프리헨션의 결과는?",
      choices: ["[2, 4, 6]", "[1, 3, 5]", "[1, 2, 3, 4, 5, 6]", "오류 발생"],
      answer: "[2, 4, 6]",
      explanation: "if 조건을 뒤에 붙이면 조건을 만족하는 원소만 걸러서 새 리스트를 만듭니다.",
    },
    {
      id: "1.7-3",
      type: "fill",
      code: "words = ['Apple', 'banana', 'Cherry']\nresult = [w.____() for w in words]\nprint(result)  # ['apple', 'banana', 'cherry']",
      prompt: "모든 단어를 소문자로 바꾸는 메서드 이름을 빈칸에 쓰세요.",
      answer: "lower",
      explanation: "리스트 컴프리헨션 안에서도 문자열 메서드를 그대로 사용할 수 있습니다.",
    },
    {
      id: "1.7-4",
      type: "predict",
      code: "nums = [1, -2, 3, -4, 5]\nresult = [n if n > 0 else 0 for n in nums]\nprint(result)",
      prompt: "if-else가 함께 있는 컴프리헨션 결과는?",
      choices: ["[1, 0, 3, 0, 5]", "[1, -2, 3, -4, 5]", "[1, 3, 5]", "오류 발생"],
      answer: "[1, 0, 3, 0, 5]",
      explanation: "'표현식 if 조건 else 표현식'은 각 원소를 값 자체 또는 0으로 변환합니다 (필터링이 아닌 값 변환).",
    },
    {
      id: "1.7-5",
      type: "mcq",
      code: "matrix = [[1, 2], [3, 4], [5, 6]]\nflat = [n for row in matrix for n in row]\nprint(flat)",
      prompt: "중첩 for가 있는 컴프리헨션(2차원 -> 1차원)의 결과는?",
      choices: ["[1, 2, 3, 4, 5, 6]", "[[1, 2], [3, 4], [5, 6]]", "[1, 3, 5]", "오류 발생"],
      answer: "[1, 2, 3, 4, 5, 6]",
      explanation: "바깥 for가 먼저, 안쪽 for가 나중이라고 순서대로 읽으면 중첩 리스트를 평탄화할 수 있습니다.",
    },
    {
      id: "1.7-6",
      type: "predict",
      code: "d = {'a': 1, 'b': 2, 'c': 3}\nsquared = {k: v**2 for k, v in d.items()}\nprint(squared)",
      prompt: "딕셔너리 컴프리헨션의 결과는?",
      choices: [
        "{'a': 1, 'b': 4, 'c': 9}",
        "{1: 'a', 4: 'b', 9: 'c'}",
        "[1, 4, 9]",
        "오류 발생",
      ],
      answer: "{'a': 1, 'b': 4, 'c': 9}",
      explanation: "{key표현식: value표현식 for ...} 형태로 딕셔너리를 새로 만들 수 있습니다.",
    },
    {
      id: "1.7-7",
      type: "fill",
      code: "nums = [1, 2, 2, 3, 3, 3]\nunique = {n ____ n in nums}\nprint(unique)  # {1, 2, 3}",
      prompt: "중복 없는 set 컴프리헨션을 만드는 키워드를 빈칸에 쓰세요.",
      answer: "for",
      explanation: "{표현식 for 변수 in 반복대상}은 set 컴프리헨션이며 자동으로 중복이 제거됩니다.",
    },
    {
      id: "1.7-8",
      type: "tf",
      code: "gen = (x**2 for x in range(5))\nprint(type(gen))",
      prompt: "소괄호()로 감싼 컴프리헨션은 리스트가 아니라 제너레이터를 만든다 - 참일까 거짓일까?",
      answer: true,
      explanation: "()는 제너레이터 표현식을 만듭니다. 메모리를 절약하며 필요할 때마다 값을 하나씩 생성합니다.",
    },
    {
      id: "1.7-9",
      type: "mcq",
      code: "words = ['hi', 'hello', 'a', 'python']\nlong_words = [w for w in words if len(w) > 2]\nprint(long_words)",
      prompt: "길이가 2보다 긴 단어만 뽑으면?",
      choices: ["['hello', 'python']", "['hi', 'a']", "['hi', 'hello', 'a', 'python']", "[]"],
      answer: "['hello', 'python']",
      explanation: "len(w) > 2 조건으로 3글자 이상인 단어만 남깁니다.",
    },
    {
      id: "1.7-10",
      type: "order",
      prompt: "for문으로 짝수 제곱 리스트를 만드는 전통적인 방식을, 같은 결과를 내는 컴프리헨션 형태의 요소 순서로 배치하세요.",
      lines: ["result = [", "    n**2 for n in range(10)", "    if n % 2 == 0", "]"],
      explanation: "리스트 컴프리헨션은 [표현식 for 변수 in 반복 if 조건] 순서로 작성합니다.",
    },
    {
      id: "1.7-11",
      type: "predict",
      code: "print([x*10 for x in range(3)])\nprint({x: x*10 for x in range(3)})",
      prompt: "리스트/딕셔너리 컴프리헨션을 함께 출력하면?",
      choices: [
        "[0, 10, 20]\n{0: 0, 1: 10, 2: 20}",
        "[0, 10, 20]\n[0, 10, 20]",
        "오류 발생",
        "{0, 10, 20}\n{0: 0, 1: 10, 2: 20}",
      ],
      answer: "[0, 10, 20]\n{0: 0, 1: 10, 2: 20}",
      explanation: "대괄호[]는 리스트, 중괄호{}에 key:value는 딕셔너리 컴프리헨션을 만듭니다.",
    },
  ],
};
