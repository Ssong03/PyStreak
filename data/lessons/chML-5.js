// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.5",
  "chapterId": "ML",
  "title": "12주차 강화학습 — Q-learning (FrozenLake·Taxi)",
  "note": [
    {
      "title": "강화학습이란",
      "blocks": [
        {
          "type": "table",
          "caption": "무엇으로 배우는가 (p.5)",
          "headers": [
            "구분",
            "입력",
            "피드백",
            "목표"
          ],
          "rows": [
            [
              "지도학습",
              "X와 정답 y",
              "예측–정답 오차 최소화",
              "정확한 예측 모델"
            ],
            [
              "비지도학습",
              "레이블 없는 X",
              "데이터 내부 구조 발견",
              "군집·차원 축소"
            ],
            [
              "강화학습",
              "상태(State)와 행동 결과의 보상(Reward)",
              "누적 보상 극대화",
              "최적 행동 정책(Policy)"
            ]
          ]
        },
        {
          "type": "p",
          "text": "에이전트가 환경에서 행동을 시도하고, 받은 보상으로 더 좋은 행동을 스스로 학습. 반복: 상태 확인 → 행동 선택 → 보상·다음 상태 확인 → Q값 갱신 (p.6)."
        },
        {
          "type": "table",
          "caption": "FrozenLake 4×4 (p.7)",
          "headers": [
            "요소",
            "값",
            "코드 변수"
          ],
          "rows": [
            [
              "State",
              "칸 번호 0~15 (16개)",
              "state"
            ],
            [
              "Action",
              "← 0 · ↓ 1 · → 2 · ↑ 3 (4개)",
              "action"
            ],
            [
              "Reward",
              "G 도착 1, 그 외 0 (희소 보상)",
              "reward"
            ],
            [
              "Done",
              "G 도착·H 빠짐 → 에피소드 종료",
              "terminated"
            ]
          ]
        },
        {
          "type": "code",
          "code": "S  F  F  F      0  1  2  3\nF  H  F  H      4  H  6  H\nF  F  F  H      8  9 10  H\nH  F  F  G      H 13 14  G",
          "lang": "text"
        },
        {
          "type": "tip",
          "text": "미로 문제 = '정답을 맞히는 것'이 아니라 '각 칸에서 어느 방향으로 가야 누적 보상이 커지는지' 배우는 것 (p.7)"
        }
      ]
    },
    {
      "title": "Q-value · Q-table · 정책 · ε-greedy",
      "blocks": [
        {
          "type": "p",
          "text": "Q-value = 현재 상태에서 특정 행동을 했을 때 미래에 얻을 수 있는 예상 누적 보상. 지금 보상이 0이어도 목표로 이어지는 행동이면 Q값이 큼 (p.9, p.11)."
        },
        {
          "type": "table",
          "caption": "할인율 γ = 0.9일 때 보상 1의 현재 가치 (p.10)",
          "headers": [
            "목표까지",
            "현재 가치"
          ],
          "rows": [
            [
              "1걸음 뒤 G",
              "1 × 0.9⁰ = 1.00"
            ],
            [
              "2걸음 뒤 G",
              "1 × 0.9¹ = 0.90"
            ],
            [
              "3걸음 뒤 G",
              "1 × 0.9² = 0.81"
            ]
          ]
        },
        {
          "type": "p",
          "text": "γ를 쓰는 이유: ① 빠른 경로와 느린 경로 구분 ② 먼 미래의 불확실성 반영 ③ 누적 보상의 무한대 발산 방지 (p.10)."
        },
        {
          "type": "p",
          "text": "Q-table = 행(상태) × 열(행동) 점수표, 시작은 np.zeros((16, 4)). 정책 = 각 행에서 Q값이 가장 큰 열 = argmax Q(s, a). 동률이면 첫 번째 값 선택 (p.12~13)."
        },
        {
          "type": "table",
          "caption": "탐험 vs 활용 (p.14)",
          "headers": [
            "구분",
            "탐험 (Exploration)",
            "활용 (Exploitation)"
          ],
          "rows": [
            [
              "행동",
              "아직 모르는 행동 시도",
              "현재 Q값 최대 행동"
            ],
            [
              "필요 시점",
              "초반 학습",
              "후반·평가"
            ],
            [
              "과하면",
              "보상 불안정",
              "지역 최적에 갇힘"
            ]
          ]
        },
        {
          "type": "p",
          "text": "ε-greedy: 확률 ε로 무작위 행동, 1−ε로 최대 Q 행동. ε = 0.2, 4개 행동이면 최대 Q 행동 확률 = 0.8 + 0.2/4 = 0.85, 나머지 각 0.05 (p.15)."
        },
        {
          "type": "code",
          "code": "def choose_action(state, epsilon):\n    if random.random() < epsilon:\n        return env.action_space.sample()   # 탐험\n    else:\n        return np.argmax(q_table[state])   # 활용",
          "lang": "python"
        }
      ]
    },
    {
      "title": "Q-learning 갱신식",
      "blocks": [
        {
          "type": "code",
          "code": "Q[s,a] = Q[s,a] + alpha * (reward + gamma * max(Q[next_state]) - Q[s,a])\n#        기존값     학습률    ( 목표값 = 즉시 보상 + 할인된 미래 가치  - 기존값 )",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "식 구성 (p.17, 노트북 5)",
          "headers": [
            "부분",
            "의미"
          ],
          "rows": [
            [
              "Q(s,a)",
              "기존 Q값 (현재 믿음)"
            ],
            [
              "R",
              "즉시 보상"
            ],
            [
              "γ · max Q(s′)",
              "다음 상태의 최대 미래 가치"
            ],
            [
              "R + γ · max Q(s′)",
              "목표값 (Target)"
            ],
            [
              "목표값 − Q(s,a)",
              "오차 (TD Error)"
            ],
            [
              "α",
              "오차를 반영하는 비율"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "보상이 앞 칸으로 전달되는 과정 — α=0.5, γ=0.8 (p.19~22)",
          "headers": [
            "회차",
            "Q(14,→)",
            "13번 목표 = 0.8 × Q(14)",
            "Q(13,→)"
          ],
          "rows": [
            [
              "1",
              "0.5",
              "0.4",
              "0.2"
            ],
            [
              "2",
              "0.75",
              "0.6",
              "0.4"
            ],
            [
              "3",
              "0.875",
              "0.7",
              "0.55"
            ],
            [
              "4",
              "0.9375",
              "0.75",
              "0.65"
            ],
            [
              "5",
              "0.96875",
              "0.775",
              "0.7125"
            ]
          ]
        },
        {
          "type": "p",
          "text": "수렴: Q(14) → 1, Q(13) → γ × 1 = 0.8. G에서 멀어질수록 γ가 곱해져 Q값 감소 (p.22)."
        },
        {
          "type": "p",
          "text": "노트북 5-4: 기존 Q 0.20, reward 0, 다음 상태 최대 Q 0.80, γ 0.95 → 목표값 0.76, 오차 0.56, α 0.5 → 새 Q 0.48."
        }
      ]
    },
    {
      "title": "하이퍼파라미터",
      "blocks": [
        {
          "type": "table",
          "caption": "Q-learning 하이퍼파라미터 (p.24, p.42, 노트북)",
          "headers": [
            "이름",
            "의미",
            "값 고르는 법"
          ],
          "rows": [
            [
              "alpha (α, 학습률)",
              "오차를 Q값에 반영하는 폭",
              "0.1~0.8 / 크면 빠르지만 흔들림, 작으면 느리지만 안정 (실습 0.8)"
            ],
            [
              "gamma (γ, 할인율)",
              "미래 보상 반영 정도",
              "0.9~0.99 / 낮으면 먼 G 보상이 앞 칸까지 전달 약함 (실습 0.95)"
            ],
            [
              "epsilon (ε, 탐험률)",
              "무작위 행동 확률",
              "1.0에서 시작해 감쇠 / 너무 작으면 새 경로를 못 찾음"
            ],
            [
              "epsilon_decay",
              "에피소드마다 ε에 곱하는 비율",
              "0.995 (미끄러운 환경 0.9995 — 더 천천히)"
            ],
            [
              "epsilon_min",
              "ε의 하한",
              "0.01 (미끄러운 환경 0.05)"
            ],
            [
              "episodes",
              "학습 반복 횟수",
              "결정론적 수천 회(5,000) / 미끄러운 환경 수만 회(20,000)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "성공률이 낮을 때 점검 순서 (p.41)",
          "headers": [
            "순서",
            "항목",
            "증상 → 조치"
          ],
          "rows": [
            [
              "1",
              "episodes",
              "경험 부족 → 반복 횟수 증가"
            ],
            [
              "2",
              "ε",
              "탐험 부족·과다 → 초반 크게, 후반 작게"
            ],
            [
              "3",
              "γ",
              "먼 보상 전달 안 됨 → 0.9 이상"
            ],
            [
              "4",
              "α",
              "Q값 진동 → 작게"
            ],
            [
              "5",
              "환경",
              "미끄러짐 → 기대 성공률 재설정"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "한 번에 하나씩 바꿔서 비교 (p.42) · 평가는 ε 없이 argmax만 사용 (p.39)"
        }
      ]
    },
    {
      "title": "FrozenLake 실습 흐름과 결과",
      "blocks": [
        {
          "type": "code",
          "code": "env = gym.make('FrozenLake-v1', map_name='4x4', is_slippery=False)\nstate, info = env.reset()\nq_table = np.zeros((env.observation_space.n, env.action_space.n))   # (16, 4)\nnext_state, reward, terminated, truncated, info = env.step(action)\ndone = terminated or truncated\nq_table[state, action] += alpha * (reward + gamma * np.max(q_table[next_state]) - q_table[state, action])\nstate = next_state",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "env.step(action) 반환값 (p.31)",
          "headers": [
            "값",
            "의미"
          ],
          "rows": [
            [
              "next_state",
              "이동 후 칸 번호"
            ],
            [
              "reward",
              "행동 결과 보상"
            ],
            [
              "terminated",
              "성공·실패로 종료"
            ],
            [
              "truncated",
              "시간 제한으로 종료"
            ],
            [
              "info",
              "추가 정보"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "노트북 실행 결과",
          "headers": [
            "정책",
            "성공률",
            "비고"
          ],
          "rows": [
            [
              "학습 전 무작위",
              "0 / 200회 = 0.000",
              "희소 보상 → 우연히 G 도착도 어려움"
            ],
            [
              "Q-learning (미끄러짐 없음, 5,000회)",
              "1.000",
              "평균 이동 6.00 · 경로 0→4→8→9→10→14→15"
            ],
            [
              "Q-learning (미끄러움, 20,000회, α=0.2, γ=0.99)",
              "0.696",
              "평균 이동 41.904"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "결정론적 vs 확률적 환경 (p.36~37)",
          "headers": [
            "항목",
            "is_slippery=False",
            "is_slippery=True"
          ],
          "rows": [
            [
              "이동",
              "항상 의도대로",
              "1/3만 의도대로"
            ],
            [
              "학습 정책",
              "최단 경로",
              "구멍에서 먼 안전 경로"
            ],
            [
              "필요 에피소드",
              "수천",
              "수만"
            ],
            [
              "성공률 상한",
              "100%",
              "약 70~80%"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "학습된 시작 상태 최대 Q = 0.7738 = 0.95⁵ → 6걸음 뒤 보상 1의 현재 가치 (p.10 원리)"
        },
        {
          "type": "p",
          "text": "Q-table 한계: 상태·행동이 많으면 표 저장 불가 → 신경망으로 Q를 근사하는 DQN (p.43)."
        }
      ]
    },
    {
      "title": "Taxi-v4 실습 (노트북)",
      "blocks": [
        {
          "type": "table",
          "caption": "Taxi-v4 설정",
          "headers": [
            "항목",
            "내용"
          ],
          "rows": [
            [
              "정류장(목적지)",
              "R·G·Y·B 4곳, 5×5 격자"
            ],
            [
              "상태",
              "택시 위치·승객 위치·목적지"
            ],
            [
              "행동",
              "0=아래, 1=위, 2=오른쪽, 3=왼쪽, 4=승차, 5=하차"
            ],
            [
              "성공 판정 (코드)",
              "terminated and reward == 20 → 지정 목적지 하차 성공"
            ],
            [
              "미끄러짐 (실습용)",
              "SlipperyTaxi: 이동 행동일 때 20% 확률로 다른 방향 (Taxi 기본 기능 아님)"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "행동 번호가 FrozenLake(0=← 1=↓ 2=→ 3=↑)와 다름!"
        },
        {
          "type": "table",
          "caption": "목적지별 평가 (학습 20,000회, 평가 100회)",
          "headers": [
            "목적지",
            "미끄러짐 없음",
            "미끄러짐 있음"
          ],
          "rows": [
            [
              "R",
              "성공 100 · 평균 12.89",
              "성공 100 · 평균 20.04"
            ],
            [
              "G",
              "성공 100 · 평균 13.55",
              "성공 100 · 평균 25.36"
            ],
            [
              "Y",
              "성공 100 · 평균 12.59",
              "성공 100 · 평균 19.72"
            ],
            [
              "B",
              "성공 100 · 평균 12.93",
              "성공 100 · 평균 19.14"
            ]
          ]
        },
        {
          "type": "p",
          "text": "미끄러져도 성공률은 1.0 유지, 대신 의도와 다른 이동을 만회하느라 평균 행동 횟수가 증가."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[p.5] 강화학습이 학습에 사용하는 피드백은?",
      "choices": [
        "행동 결과로 환경이 주는 보상(Reward)",
        "정답 레이블 y와의 오차",
        "데이터 간 거리",
        "주성분의 분산"
      ],
      "answer": "행동 결과로 환경이 주는 보상(Reward)",
      "explanation": "지도학습은 정답과의 오차, 비지도학습은 데이터 구조, 강화학습은 상호작용으로 얻는 보상으로 배웁니다. 목표는 누적 보상을 최대화하는 정책입니다.",
      "concept": "지도 = 오차 / 비지도 = 구조 / 강화 = 보상 → 최적 정책 (p.5)",
      "lang": "python",
      "id": "ML.5-fc4a9b"
    },
    {
      "type": "mcq",
      "prompt": "[p.7] FrozenLake에서 Action 번호와 방향이 바르게 짝지어진 것은?",
      "choices": [
        "0 ←, 1 ↓, 2 →, 3 ↑",
        "0 ↑, 1 →, 2 ↓, 3 ←",
        "0 ↓, 1 ↑, 2 →, 3 ←",
        "0 →, 1 ←, 2 ↑, 3 ↓"
      ],
      "answer": "0 ←, 1 ↓, 2 →, 3 ↑",
      "explanation": "FrozenLake는 0=LEFT, 1=DOWN, 2=RIGHT, 3=UP입니다. Taxi-v4는 0=아래, 1=위, 2=오른쪽, 3=왼쪽으로 다르니 주의합니다.",
      "concept": "FrozenLake 상태 16개(0~15), 행동 4개(← ↓ → ↑) (p.7)",
      "lang": "python",
      "id": "ML.5-cd1952"
    },
    {
      "type": "tf",
      "prompt": "[p.7] FrozenLake에서는 이동할 때마다 작은 보상을 주고, G에 도착하면 큰 보상을 준다.",
      "answer": false,
      "explanation": "G 도착 시에만 보상 1이고 그 외 이동과 H 진입은 모두 0입니다(희소 보상). 그래서 G의 보상 1이 Q값 갱신을 통해 앞 칸으로 조금씩 전달되어야 정책이 생깁니다.",
      "concept": "Reward: G 도착 1, 그 외 0 (희소 보상) (p.7, p.18)",
      "lang": "python",
      "id": "ML.5-5698ab"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 에피소드 시작 직후 action=2를 한 번 실행한 결과다. 옳은 해석은?",
      "code": "state, info = env.reset(seed=SEED)\naction = 2\nnext_state, reward, terminated, truncated, info = env.step(action)",
      "output": "   State    Action  Next State  Reward   Done\n0      0  RIGHT(2)           1       0  False",
      "choices": [
        "0번 칸에서 오른쪽으로 이동해 1번 칸에 왔고, G가 아니므로 보상 0, 에피소드는 계속된다",
        "목표에 도착해 보상 1을 받았다",
        "구멍에 빠져 종료되었다",
        "아래로 이동해 4번 칸에 왔다"
      ],
      "answer": "0번 칸에서 오른쪽으로 이동해 1번 칸에 왔고, G가 아니므로 보상 0, 에피소드는 계속된다",
      "explanation": "action 2 = RIGHT. env.step은 (next_state, reward, terminated, truncated, info)를 반환하고, Done = terminated or truncated = False입니다.",
      "concept": "env.step(action) → next_state·reward·terminated·truncated·info (p.31, 노트북 2-2)",
      "lang": "python",
      "id": "ML.5-448558"
    },
    {
      "type": "mcq",
      "prompt": "[p.31] env.step()이 반환하는 terminated와 truncated의 차이는?",
      "choices": [
        "terminated는 성공·실패(G 도착·H 빠짐)로 끝남, truncated는 시간 제한으로 끝남",
        "terminated는 시간 제한, truncated는 성공",
        "둘 다 보상 값이다",
        "truncated는 다음 상태 번호다"
      ],
      "answer": "terminated는 성공·실패(G 도착·H 빠짐)로 끝남, truncated는 시간 제한으로 끝남",
      "explanation": "두 경우 모두 에피소드가 끝나므로 코드에서는 done = terminated or truncated로 합쳐 while 반복을 멈춥니다.",
      "concept": "step() 1회 = 가장 작은 경험 단위 (s, a, r, s′) (p.31, p.34)",
      "lang": "python",
      "id": "ML.5-6aa0a9"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 학습 없이 무작위 행동으로 200회 실행한 결과다. 원인으로 가장 알맞은 것은?",
      "output": "성공 횟수: 0 / 200회\n무작위 정책 성공률: 0.000",
      "choices": [
        "보상이 G 도착에만 있는 희소 보상이라 무작위 이동으로는 구멍을 피해 G까지 가기 어렵다",
        "코드에 오류가 있다",
        "보상이 너무 많다",
        "Q-table이 이미 학습되어 있다"
      ],
      "answer": "보상이 G 도착에만 있는 희소 보상이라 무작위 이동으로는 구멍을 피해 G까지 가기 어렵다",
      "explanation": "무작위 정책 성공률 0.000은 학습 후 1.000과 비교하는 기준선입니다. Q-learning이 실제로 무언가를 배웠는지 확인하는 용도입니다.",
      "concept": "학습 전(무작위) vs 학습 후 성공률 비교 (노트북 3, 7-2)",
      "lang": "python",
      "id": "ML.5-170390"
    },
    {
      "type": "mcq",
      "prompt": "[p.11] Q-value의 정의로 옳은 것은?",
      "choices": [
        "현재 상태에서 특정 행동을 했을 때 앞으로 얻을 것으로 기대되는 누적 보상",
        "현재 행동으로 즉시 받은 보상만",
        "상태 번호",
        "에피소드 수"
      ],
      "answer": "현재 상태에서 특정 행동을 했을 때 앞으로 얻을 것으로 기대되는 누적 보상",
      "explanation": "4번 칸에서 ↓(8번)와 →(H) 모두 즉시 보상은 0이지만, ↓는 G로 이어질 수 있어 Q값이 크고 →는 즉시 종료되어 Q값이 작습니다.",
      "concept": "Q값 = 지금 보상 + 그 행동 이후의 미래 보상까지 반영한 점수 (p.9, p.11)",
      "lang": "python",
      "id": "ML.5-381bbf"
    },
    {
      "type": "mcq",
      "prompt": "[p.10] γ = 0.9일 때 3걸음 뒤 G에서 받는 보상 1의 현재 가치는?",
      "choices": [
        "0.81",
        "0.90",
        "1.00",
        "0.729"
      ],
      "answer": "0.81",
      "explanation": "1걸음 뒤 1 × 0.9⁰ = 1.00, 2걸음 뒤 0.9¹ = 0.90, 3걸음 뒤 0.9² = 0.81. 늦게 받을수록 현재 가치가 작아져 빨리 도착하는 행동이 유리해집니다.",
      "concept": "k걸음 뒤 보상의 현재 가치 = γ^(k−1) (p.10)",
      "lang": "python",
      "id": "ML.5-dc74f0"
    },
    {
      "type": "mcq",
      "prompt": "[p.10] 할인율 γ를 적용하는 이유가 아닌 것은?",
      "choices": [
        "보상을 크게 만들어 학습을 빠르게 하려고",
        "빠른 경로와 느린 경로를 구분하려고",
        "먼 미래 보상의 불확실성을 반영하려고",
        "끝없는 문제에서 누적 보상의 무한대 발산을 막으려고"
      ],
      "answer": "보상을 크게 만들어 학습을 빠르게 하려고",
      "explanation": "γ < 1은 미래 보상을 작게 할인합니다. γ가 없으면 몇 걸음 뒤든 같은 1점이라 빠른 길과 느린 길을 구분할 수 없습니다.",
      "concept": "γ 적용 이유 3가지: 경로 구분 · 불확실성 · 발산 방지 (p.10)",
      "lang": "python",
      "id": "ML.5-43e5bb"
    },
    {
      "type": "mcq",
      "prompt": "[p.13] 상태 9의 Q값이 [0.66, 0.73, 0.73, 0.00](←, ↓, →, ↑)일 때 np.argmax가 고르는 행동은?",
      "choices": [
        "↓ (동률이면 첫 번째 값)",
        "→ (마지막 최댓값)",
        "← (첫 열)",
        "↑ (0.00이 가장 안전)"
      ],
      "answer": "↓ (동률이면 첫 번째 값)",
      "explanation": "최댓값 0.73이 ↓(1)와 →(2)에 있는데, argmax는 최댓값이 여러 개면 가장 앞의 인덱스를 반환합니다. 구멍으로 가는 행동은 보상 없이 종료되어 0.00입니다.",
      "concept": "정책 = argmaxₐ Q(s,a), 동률 시 첫 값 (p.13)",
      "lang": "python",
      "id": "ML.5-d9121a"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 학습된 Q-table에서 상태 0을 확인한 결과다. 옳은 해석은?",
      "code": "state_q_values = q_table[0]\nbest_action = int(np.argmax(state_q_values))",
      "output": "상태: 0\nQ-values: {'LEFT': 0.735, 'DOWN': 0.774, 'RIGHT': 0.774, 'UP': 0.735}\nGreedy 최적 행동: DOWN",
      "choices": [
        "DOWN과 RIGHT가 0.774로 같아 argmax가 앞의 DOWN을 고른 것이다",
        "DOWN의 Q값이 RIGHT보다 크다",
        "UP이 최적 행동이다",
        "Q값이 모두 0이라 무작위로 고른다"
      ],
      "answer": "DOWN과 RIGHT가 0.774로 같아 argmax가 앞의 DOWN을 고른 것이다",
      "explanation": "0번에서 ↓(4번)든 →(1번)든 같은 걸음 수로 G에 갈 수 있어 Q값이 같습니다. 0.774 ≈ 0.95⁵ = 6걸음 뒤 보상 1의 현재 가치입니다.",
      "concept": "동률 시 첫 값 선택 · 시작 상태 Q = γ^(걸음 수 − 1) (p.10, p.13, 노트북 6)",
      "lang": "python",
      "id": "ML.5-897aa3"
    },
    {
      "type": "mcq",
      "prompt": "[p.15] ε = 0.2, 행동 4개, 현재 상태에서 Q값 최대 행동이 ↓일 때 ↓를 선택할 확률은?",
      "choices": [
        "0.85",
        "0.80",
        "0.20",
        "0.05"
      ],
      "answer": "0.85",
      "explanation": "활용(1−ε = 0.8)에서 ↓, 탐험(ε = 0.2)을 네 행동에 균등 분배하면 ↓에 0.05 → 0.8 + 0.05 = 0.85. 나머지 행동은 각 0.05입니다.",
      "concept": "ε-greedy: 탐험 중에도 최대 Q 행동이 뽑힐 수 있음 (p.15)",
      "lang": "python",
      "id": "ML.5-ff9ec9"
    },
    {
      "type": "predict",
      "prompt": "[노트북 5-1] 다음 코드의 출력으로 옳은 것은?",
      "code": "epsilon_example = 0.2\nfor random_value in [0.12, 0.73]:\n    if random_value < epsilon_example:\n        decision = \"탐험\"\n    else:\n        decision = \"활용\"\n    print(random_value, decision)",
      "choices": [
        "0.12 탐험 / 0.73 활용",
        "0.12 활용 / 0.73 탐험",
        "둘 다 탐험",
        "둘 다 활용"
      ],
      "answer": "0.12 탐험 / 0.73 활용",
      "explanation": "난수가 ε보다 작으면 탐험(무작위 행동), 크거나 같으면 활용(Q 최대 행동)입니다. 0.12 < 0.2 → 탐험, 0.73 ≥ 0.2 → 활용.",
      "concept": "random.random() < epsilon → 탐험 / 아니면 argmax 활용 (p.33, 노트북 5-1)",
      "lang": "python",
      "id": "ML.5-2891f0"
    },
    {
      "type": "tf",
      "prompt": "[p.14] 처음부터 항상 Q값이 가장 큰 행동만 고르면, 우연히 낮게 평가된 좋은 길을 영영 시도하지 않을 수 있다.",
      "answer": true,
      "explanation": "그래서 초반에는 탐험(ε 큼)으로 정보를 모으고, 후반에는 배운 것을 활용(ε 작음)합니다. 너무 빨리 활용만 하면 지역 최적에 갇힐 위험이 있습니다.",
      "concept": "탐험(초반) ↔ 활용(후반)의 균형 (p.14)",
      "lang": "python",
      "id": "ML.5-9464ee"
    },
    {
      "type": "mcq",
      "prompt": "[p.17] Q-learning 갱신식 Q(s,a) ← Q(s,a) + α[R + γ·max Q(s′,a′) − Q(s,a)]에서 R + γ·max Q(s′,a′)는?",
      "choices": [
        "목표값(Target)",
        "오차(TD Error)",
        "학습률",
        "정책"
      ],
      "answer": "목표값(Target)",
      "explanation": "즉시 보상 + 할인된 다음 상태의 최대 가치 = 목표값, 목표값 − 기존 Q = 오차(TD Error), α = 오차 반영 비율입니다.",
      "concept": "Q값 갱신 = 기존 Q + α × (목표값 − 기존 Q) (p.17, 노트북 5)",
      "lang": "python",
      "id": "ML.5-f6c540"
    },
    {
      "type": "mcq",
      "prompt": "[p.19] 14번 칸에서 →로 G에 도착(보상 1)했다. 기존 Q(14,→) = 0, α = 0.5일 때 갱신된 Q(14,→)는? (G 도착 후 미래 보상 없음)",
      "choices": [
        "0.5",
        "1",
        "0",
        "0.8"
      ],
      "answer": "0.5",
      "explanation": "목표값 = 1 + (종료라 미래 없음) = 1, 오차 = 1 − 0 = 1, 새 Q = 0 + 0.5 × 1 = 0.5. 보상 1을 그대로 저장하지 않고 α만큼만 반영합니다.",
      "concept": "새 경험을 얼마나 반영할지 = α (p.19)",
      "lang": "python",
      "id": "ML.5-da7678"
    },
    {
      "type": "mcq",
      "prompt": "[p.20] 이어서 13번 → 14번 이동(보상 0)을 경험했다. Q(14,→) = 0.5, α = 0.5, γ = 0.8, 기존 Q(13,→) = 0일 때 새 Q(13,→)는?",
      "choices": [
        "0.2",
        "0.4",
        "0",
        "0.5"
      ],
      "answer": "0.2",
      "explanation": "목표값 = 0 + 0.8 × 0.5 = 0.4, 새 Q = 0 + 0.5 × (0.4 − 0) = 0.2. 직접 보상은 0이어도 다음 칸의 Q값 덕분에 현재 행동에도 미래 보상이 반영됩니다.",
      "concept": "보상 1이 γ와 α를 거쳐 앞 칸으로 전달 (p.20~21)",
      "lang": "python",
      "id": "ML.5-6e1621"
    },
    {
      "type": "mcq",
      "prompt": "[p.22] 같은 경험을 계속 반복하면 Q(14,→)와 Q(13,→)는 각각 어디로 수렴하는가? (α=0.5, γ=0.8)",
      "choices": [
        "1과 0.8",
        "0.5와 0.2",
        "1과 1",
        "0.8과 0.64"
      ],
      "answer": "1과 0.8",
      "explanation": "회차별 Q(14): 0.5 → 0.75 → 0.875 → … → 1, Q(13): 0.2 → 0.4 → 0.55 → … → γ × 1 = 0.8. G에서 멀어질수록 γ가 곱해져 Q값이 작아집니다.",
      "concept": "반복할수록 보상이 G 바로 앞 칸부터 시작점 방향으로 퍼짐 (p.22)",
      "lang": "python",
      "id": "ML.5-4d1b13"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 노트북 5-4 결과다. 빈칸 ⓐ에 들어갈 새 Q값은?",
      "code": "current_q, alpha = 0.20, 0.5\nreward, next_max_q, gamma = 0, 0.80, 0.95\ntarget = reward + gamma * next_max_q\nnew_q = current_q + alpha * (target - current_q)",
      "output": "기존 Q값 : 0.20\n목표값   : 0.76\n오차     : 0.56\n새 Q값   : ⓐ",
      "choices": [
        "0.48",
        "0.76",
        "0.56",
        "0.20"
      ],
      "answer": "0.48",
      "explanation": "목표값 = 0 + 0.95 × 0.80 = 0.76, 오차 = 0.76 − 0.20 = 0.56, 새 Q = 0.20 + 0.5 × 0.56 = 0.48.",
      "concept": "Q값 갱신 = 기존 Q + α × (목표값 − 기존 Q) (노트북 5-4)",
      "lang": "python",
      "id": "ML.5-331f64"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 기존 Q 0.20, 목표값 0.80일 때 alpha별 새 Q값이다. 해석으로 옳은 것은?",
      "output": "alpha=1.0 → 새 Q=0.80\nalpha=0.5 → 새 Q=0.50\nalpha=0.1 → 새 Q=0.26",
      "choices": [
        "alpha가 클수록 한 번의 경험으로 Q값이 목표값 쪽으로 크게 이동한다 (1.0이면 목표값 그대로)",
        "alpha가 작을수록 Q값이 크게 변한다",
        "alpha는 미래 보상 반영 비율이다",
        "alpha와 무관하게 결과가 같다"
      ],
      "answer": "alpha가 클수록 한 번의 경험으로 Q값이 목표값 쪽으로 크게 이동한다 (1.0이면 목표값 그대로)",
      "explanation": "0.20 + α × 0.60 → α=1.0: 0.80, 0.5: 0.50, 0.1: 0.26. 크면 빠르지만 흔들릴 수 있고, 작으면 느리지만 안정적입니다.",
      "concept": "α = 한 번에 고치는 폭 (p.25, 노트북 5-2)",
      "lang": "python",
      "id": "ML.5-afe886"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] reward 0, 다음 상태 최대 Q 0.80일 때 gamma별 목표값이다. gamma = 0이 뜻하는 것은?",
      "output": "gamma=0.00 → 목표값=0.00\ngamma=0.50 → 목표값=0.40\ngamma=0.95 → 목표값=0.76",
      "choices": [
        "다음 상태의 가치를 전혀 반영하지 않고 즉시 보상만 본다 → 먼 G의 보상이 앞 칸으로 전달되지 않는다",
        "미래 보상만 본다",
        "학습을 하지 않는다",
        "탐험만 한다"
      ],
      "answer": "다음 상태의 가치를 전혀 반영하지 않고 즉시 보상만 본다 → 먼 G의 보상이 앞 칸으로 전달되지 않는다",
      "explanation": "목표값 = 0 + γ × 0.80 → γ=0.00: 0.00, 0.50: 0.40, 0.95: 0.76. γ가 높을수록 미래 보상을 중시해 목표로 이어지는 길을 학습합니다.",
      "concept": "γ = 미래 보상 반영 정도, 낮으면 눈앞 보상 중심 (p.26, 노트북 5-3)",
      "lang": "python",
      "id": "ML.5-023f4e"
    },
    {
      "type": "order",
      "prompt": "[p.34] Q-learning 학습 루프 한 에피소드의 순서로 놓으세요.",
      "lines": [
        "state, info = env.reset()",
        "action = choose_action(state, epsilon)",
        "next_state, reward, terminated, truncated, info = env.step(action)",
        "q_table[state, action] += alpha * (reward + gamma * np.max(q_table[next_state]) - q_table[state, action])",
        "state = next_state"
      ],
      "explanation": "에피소드마다 시작 상태로 초기화 → ε-greedy로 행동 선택 → 행동 실행 후 결과 확인 → Q-table 한 칸 갱신 → 다음 상태로 이동(종료 전까지 반복).",
      "concept": "reset → choose_action → step → Q 갱신 → state 이동 (p.34~35)",
      "lang": "python",
      "id": "ML.5-ea4150"
    },
    {
      "type": "fill",
      "prompt": "[p.30] 16개 상태 × 4개 행동의 Q-table을 0으로 초기화하는 코드를 완성하세요.",
      "code": "n_states = env.observation_space.n\nn_actions = env.action_space.n\nq_table = np.____((n_states, n_actions))",
      "answer": "zeros",
      "explanation": "처음에는 경험이 없으므로 모든 행동의 기대 보상을 0으로 시작합니다. 모양은 (16, 4)입니다.",
      "concept": "np.zeros((16, 4)) → 16행 4열의 0표 (p.30)",
      "lang": "python",
      "id": "ML.5-bc36dc"
    },
    {
      "type": "fill",
      "prompt": "[p.33] ε-greedy에서 탐험할 때 무작위 행동을 뽑는 코드를 완성하세요.",
      "code": "if random.random() < epsilon:\n    return env.action_space.____()\nelse:\n    return np.argmax(q_table[state])",
      "answer": "sample",
      "explanation": "action_space.sample()은 가능한 행동 중 하나를 무작위로 반환합니다. 활용일 땐 argmax로 Q 최대 행동을 고릅니다.",
      "concept": "탐험 = action_space.sample() / 활용 = np.argmax(q_table[state]) (p.33)",
      "lang": "python",
      "id": "ML.5-0eec6a"
    },
    {
      "type": "fill",
      "prompt": "[p.35] Bellman 갱신 코드에서 다음 상태의 '가장 좋은' 미래 가치를 구하는 함수를 쓰세요.",
      "code": "q_table[state, action] += alpha * (\n    reward + gamma * np.____(q_table[next_state]) - q_table[state, action]\n)",
      "answer": "max",
      "explanation": "목표값에는 다음 상태에서 가능한 행동 중 가장 큰 Q값(max)이 들어갑니다. argmax는 위치(행동 번호)를 반환하므로 여기선 max입니다.",
      "concept": "np.max = 값(미래 가치) / np.argmax = 위치(행동) (p.32, p.35)",
      "lang": "python",
      "id": "ML.5-40b9b4"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] train_q_learning_env 함수의 일부다. future_q를 이렇게 계산하는 이유는?",
      "code": "done = terminated or truncated\nfuture_q = 0 if done else np.max(q[next_state])\nq[state, action] += alpha * (reward + gamma * future_q - q[state, action])",
      "choices": [
        "G 도착·H 빠짐으로 에피소드가 끝나면 이후 받을 보상이 없으므로 미래 가치를 0으로 둔다",
        "다음 상태가 항상 0번이기 때문",
        "학습 속도를 높이려고 무작위로 0을 넣는다",
        "탐험 확률을 0으로 만들기 위해"
      ],
      "answer": "G 도착·H 빠짐으로 에피소드가 끝나면 이후 받을 보상이 없으므로 미래 가치를 0으로 둔다",
      "explanation": "슬라이드 계산에서도 '14번 → G'는 종료 상태라 미래 가치를 반영하지 않았습니다(목표값 = 1). 종료 상태의 Q행 값이 미래 가치로 섞이지 않게 막는 장치입니다.",
      "concept": "종료 상태 = 다음 상태 최대 Q 미반영 (p.21, 노트북 5-5)",
      "lang": "python",
      "id": "ML.5-f185f4"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] 다음 코드는 에피소드가 끝날 때마다 실행된다. 이 줄의 역할은?",
      "code": "epsilon = max(epsilon_min, epsilon * epsilon_decay)",
      "output": "초기 epsilon : 1.0000\n최종 epsilon : 0.0100\n최소 epsilon : 0.0100",
      "choices": [
        "ε를 매 에피소드 epsilon_decay배로 줄이되 epsilon_min 아래로는 내려가지 않게 한다 (초반 탐험 → 후반 활용)",
        "ε를 매번 늘린다",
        "ε를 0으로 고정한다",
        "학습률을 줄인다"
      ],
      "answer": "ε를 매 에피소드 epsilon_decay배로 줄이되 epsilon_min 아래로는 내려가지 않게 한다 (초반 탐험 → 후반 활용)",
      "explanation": "1.0에서 0.995씩 곱하면 약 919회 뒤 0.01 아래로 내려가야 하지만 max가 0.01에서 멈춥니다. 그래서 5,000회 학습 후 최종 ε가 0.0100으로 출력됩니다.",
      "concept": "ε 감쇠: 1.0 → 0.01 (p.24 권장 출발값, 노트북 5-5)",
      "lang": "python",
      "id": "ML.5-bfef00"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] 학습 루프에서 seed=seed + episode로 reset하는 이유는?",
      "choices": [
        "에피소드마다 다른 난수를 쓰면서도 전체 실행 결과는 재현 가능하게 하려고",
        "모든 에피소드를 똑같이 만들려고",
        "보상을 키우려고",
        "상태 수를 늘리려고"
      ],
      "answer": "에피소드마다 다른 난수를 쓰면서도 전체 실행 결과는 재현 가능하게 하려고",
      "explanation": "SEED = 100으로 고정하고 회차 번호를 더하면 회차별 난수는 달라지지만, 다시 실행해도 같은 결과가 나옵니다(무작위 정책 200회 실행에도 같은 방식 사용).",
      "concept": "SEED 고정 = 같은 무작위 결과 재현 (노트북 1, 3, 5-5)",
      "lang": "python",
      "id": "ML.5-9ab823"
    },
    {
      "type": "mcq",
      "prompt": "[p.39] 평가(evaluation) 코드에서 ε-greedy 대신 np.argmax만 쓰는 이유는?",
      "choices": [
        "평가는 탐험 없이 학습된 최선의 행동만 실행해 정책 자체의 성공률을 재기 위해서",
        "argmax가 더 빠르기 때문",
        "평가 때도 Q-table을 갱신해야 하기 때문",
        "무작위 행동이 더 정확하기 때문"
      ],
      "answer": "평가는 탐험 없이 학습된 최선의 행동만 실행해 정책 자체의 성공률을 재기 위해서",
      "explanation": "학습은 탐험+활용으로 Q값을 갱신하고, 평가는 Q-table을 수정하지 않고 argmax 행동만 사용합니다. 성공률 = G 도착 횟수 ÷ 평가 횟수.",
      "concept": "학습: ε-greedy + 갱신 / 평가: argmax(ε = 0), 갱신 없음 (p.39)",
      "lang": "python",
      "id": "ML.5-1eb7f7"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 학습된 Q-table을 정책 그리드로 바꾼 결과다. 시작점(0)에서 이 정책을 따라가면 몇 걸음 만에 G에 도착하는가?",
      "code": "best_actions = np.argmax(q_table, axis=1)\npolicy_grid = np.array([arrow[a] for a in best_actions]).reshape(4, 4)",
      "output": "   0  1  2  3\n0  ↓  →  ↓  ←\n1  ↓  H  ↓  H\n2  →  →  ↓  H\n3  H  →  →  G",
      "choices": [
        "6걸음 (0→4→8→9→10→14→15)",
        "4걸음",
        "8걸음",
        "도착하지 못한다"
      ],
      "answer": "6걸음 (0→4→8→9→10→14→15)",
      "explanation": "↓(0→4) ↓(4→8) →(8→9) →(9→10) ↓(10→14) →(14→15). 실제 평가 결과도 평균 이동 6.00, 성공률 1.000입니다.",
      "concept": "argmax(axis=1) + reshape(4,4) → 정책을 미로 위에서 확인 (p.40, 노트북 7)",
      "lang": "python",
      "id": "ML.5-f07762"
    },
    {
      "type": "mcq",
      "prompt": "[p.40] np.argmax(q_table, axis=1)의 결과는?",
      "choices": [
        "각 상태(행)마다 Q값이 가장 큰 행동 번호 16개",
        "각 행동(열)마다 가장 큰 상태 번호 4개",
        "Q-table 전체의 최댓값 하나",
        "각 상태의 최대 Q값 16개"
      ],
      "answer": "각 상태(행)마다 Q값이 가장 큰 행동 번호 16개",
      "explanation": "axis=1은 열 방향(행 안에서)으로 비교합니다. 행동 번호를 arrow 딕셔너리로 바꾸고 reshape(4, 4)로 미로 모양을 만듭니다. 최대 Q값 자체는 np.max(q_table, axis=1)입니다.",
      "concept": "argmax(axis=1): 각 상태별 최고 행동 선택 (p.40)",
      "lang": "python",
      "id": "ML.5-5711e0"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 미끄러지지 않는 환경과 미끄러운 환경의 학습·평가 결과다. 옳은 해석은?",
      "output": "        환경  학습 Episode  평가 성공률  평균 이동 횟수\n0  미끄럽지 않음        5000   1.000     6.000\n1     미끄러움       20000   0.696    41.904",
      "choices": [
        "미끄러운 환경은 같은 행동도 결과가 달라져, 더 많이 학습해도 성공률이 0.696이고 이동 횟수가 크게 늘었다",
        "미끄러운 환경은 학습이 실패했으므로 코드를 고쳐야 한다",
        "학습 횟수가 많을수록 성공률이 낮아진다",
        "두 환경의 최적 정책은 같다"
      ],
      "answer": "미끄러운 환경은 같은 행동도 결과가 달라져, 더 많이 학습해도 성공률이 0.696이고 이동 횟수가 크게 늘었다",
      "explanation": "is_slippery=True는 1/3만 의도대로 움직여 최적 정책도 성공률 상한이 약 70~80%입니다. 그래서 구멍에서 먼 안전 경로를 학습하고, 돌아가느라 평균 이동이 41.904로 늘어납니다. 성공률 문제는 코드보다 환경부터 점검합니다.",
      "concept": "결정론적: 최단 경로·100% / 확률적: 안전 경로·약 70~80% (p.36~37, p.41)",
      "lang": "python",
      "id": "ML.5-ee267b"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드] 미끄러운 환경 학습에서 설정을 바꾼 방향으로 옳은 것은? (기본: episodes 5000, α 0.8, γ 0.95, decay 0.995, ε_min 0.01)",
      "code": "slippery_q, slippery_rewards, _ = train_q_learning_env(\n    slippery_env, episodes=20000, alpha=0.2, gamma=0.99,\n    initial_epsilon=1.0, epsilon_decay=0.9995, epsilon_min=0.05, seed=SEED)",
      "choices": [
        "episodes 20000, α 0.2, γ 0.99, epsilon_decay 0.9995, epsilon_min 0.05",
        "episodes 1000, α 1.0, γ 0.5",
        "episodes 5000, α 0.8, γ 0.95 그대로",
        "epsilon을 0으로 고정"
      ],
      "answer": "episodes 20000, α 0.2, γ 0.99, epsilon_decay 0.9995, epsilon_min 0.05",
      "explanation": "결과가 매번 흔들리므로 α를 작게(안정), 더 오래 학습(수만 회), 탐험을 천천히 줄이고(0.9995) 최소 탐험을 남겨둡니다(0.05).",
      "concept": "확률적 환경 = 더 많은 학습과 안전한 정책 필요 (p.36, 노트북 9)",
      "lang": "python",
      "id": "ML.5-295f50"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 1: alpha만 바꿔 500회 학습한 결과다. 코드는 '최고 평가 성공률 설정: 0.1'이라고 출력했다. 바른 해석은?",
      "output": "   alpha  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0    0.1    0.92     1.0       0.7738\n1    0.5    0.92     1.0       0.7738\n2    0.8    0.94     1.0       0.7738\n해석: alpha = Q값 수정 폭 / 최고 평가 성공률 설정: 0.1",
      "choices": [
        "세 설정 모두 평가 성공률 1.0으로 같고, max()가 동률 중 첫 값(0.1)을 고른 것뿐 — 학습률 증가가 성공률 증가를 보장하지 않는다",
        "alpha 0.1이 확실히 가장 좋은 설정이다",
        "alpha가 클수록 평가 성공률이 높다",
        "alpha 0.8은 학습에 실패했다"
      ],
      "answer": "세 설정 모두 평가 성공률 1.0으로 같고, max()가 동률 중 첫 값(0.1)을 고른 것뿐 — 학습률 증가가 성공률 증가를 보장하지 않는다",
      "explanation": "평가 성공률·시작 상태 최대 Q(0.7738)가 모두 같습니다. 결정론적 FrozenLake에서는 세 α 모두 같은 정책을 찾았습니다. 출력 문구만 보고 결론 내리지 말고 표 전체를 봐야 합니다.",
      "concept": "한 번에 하나씩 바꿔 비교 · 결과표 전체 확인 (p.42, 노트북 Quiz 1)",
      "lang": "python",
      "id": "ML.5-de5a4e"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 2: gamma만 바꾼 결과다. 시작 상태 최대 Q값이 0.0312 / 0.7738 / 0.9510인 이유는?",
      "output": "   gamma  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0   0.50    0.87     1.0       0.0312\n1   0.95    0.94     1.0       0.7738\n2   0.99    0.87     1.0       0.9510",
      "choices": [
        "시작점에서 G까지 6걸음이라 최대 Q ≈ γ⁵ (0.5⁵, 0.95⁵, 0.99⁵) — γ가 클수록 먼 보상이 시작점까지 크게 전달된다",
        "γ가 클수록 학습 성공률이 낮아서",
        "무작위 결과라 의미 없다",
        "α가 바뀌었기 때문"
      ],
      "answer": "시작점에서 G까지 6걸음이라 최대 Q ≈ γ⁵ (0.5⁵, 0.95⁵, 0.99⁵) — γ가 클수록 먼 보상이 시작점까지 크게 전달된다",
      "explanation": "0.5⁵ = 0.03125, 0.95⁵ ≈ 0.7738, 0.99⁵ ≈ 0.9510. Q값 크기는 달라도 행동 간 크기 순서가 같아 세 설정 모두 평가 성공률은 1.0입니다.",
      "concept": "k걸음 뒤 보상의 현재 가치 = γ^(k−1) / 시작 상태 최대 Q = 먼 미래 보상 반영 정도 (p.10, 노트북 Quiz 2)",
      "lang": "python",
      "id": "ML.5-98aa53"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 3: 초기 epsilon만 바꾼 결과다. 0.1·0.5에서 성공률과 Q값이 모두 0인 이유로 가장 알맞은 것은?",
      "output": "   초기 epsilon  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0         0.1    0.00     0.0       0.0000\n1         0.5    0.00     0.0       0.0000\n2         1.0    0.94     1.0       0.7738",
      "choices": [
        "탐험이 부족해 500회 안에 G의 보상 1을 한 번도 경험하지 못해 Q-table이 0으로 남았다",
        "epsilon이 너무 커서 무작위 행동만 했다",
        "gamma가 0이어서",
        "평가 코드가 잘못되었다"
      ],
      "answer": "탐험이 부족해 500회 안에 G의 보상 1을 한 번도 경험하지 못해 Q-table이 0으로 남았다",
      "explanation": "보상이 G에만 있으니 G에 한 번이라도 도착해야 Q값이 생깁니다. Q가 모두 0이면 argmax는 항상 0번 행동(←)을 골라 활용이 의미가 없습니다. 충분한 초반 탐험(1.0)이 필요합니다.",
      "concept": "ε 너무 작음 → 새 경로를 못 찾음 (p.24, p.27, 노트북 Quiz 3)",
      "lang": "python",
      "id": "ML.5-6f5557"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 4: episodes 1000과 5000의 결과가 같았다. 옳은 해석은?",
      "output": "   episodes  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0      1000    0.99     1.0       0.7738\n1      5000    0.99     1.0       0.7738",
      "choices": [
        "이 결정론적 환경에서는 1000회로도 정책이 수렴해 추가 학습의 이득이 없었다",
        "5000회 학습은 항상 무의미하다",
        "1000회가 더 좋다",
        "결과가 같으므로 학습하지 않았다"
      ],
      "answer": "이 결정론적 환경에서는 1000회로도 정책이 수렴해 추가 학습의 이득이 없었다",
      "explanation": "학습·평가 성공률(0.99 / 1.0)과 시작 상태 최대 Q(0.7738)가 같습니다. 미끄러운 환경처럼 결과가 흔들리는 문제에서는 수만 회가 필요합니다.",
      "concept": "episodes 부족 → 반복 증가, 단 충분하면 더 늘려도 같음 (p.41, 노트북 Quiz 4)",
      "lang": "python",
      "id": "ML.5-79c5ac"
    },
    {
      "type": "mcq",
      "prompt": "[p.43] Q-table 방식의 한계와 해결 방법으로 옳은 것은?",
      "choices": [
        "상태·행동이 많아지면 표로 저장할 수 없어, 신경망으로 Q값을 근사하는 DQN으로 확장한다",
        "상태가 많을수록 Q-table이 더 정확해진다",
        "Q-table은 벨만 갱신을 쓰지 않는다",
        "DQN은 ε-greedy를 쓸 수 없다"
      ],
      "answer": "상태·행동이 많아지면 표로 저장할 수 없어, 신경망으로 Q값을 근사하는 DQN으로 확장한다",
      "explanation": "FrozenLake 4×4는 16 × 4 = 64칸이라 가능하지만, 바둑판·게임 화면은 상태가 천문학적이라 불가합니다. 벨만 갱신·ε-greedy 원리는 그대로, 저장 방식만 표 → 신경망입니다.",
      "concept": "Q-learning(표) vs DQN(신경망 Q(s,a;θ)) (p.43)",
      "lang": "python",
      "id": "ML.5-71cb2d"
    },
    {
      "type": "tf",
      "prompt": "[p.44] 보상 설계를 잘못하면 에이전트가 원하지 않는 행동을 학습할 수 있다.",
      "answer": true,
      "explanation": "강화학습은 보상만 최적화하므로 보상이 의도와 다르면 엉뚱한 행동을 배웁니다. 약점: 많은 시행착오, 보상 설계, 큰 상태 공간, 불안정·재현 어려움.",
      "concept": "강화학습의 성패 = 보상 설계 + 반복 학습 환경 (p.44)",
      "lang": "python",
      "id": "ML.5-576d73"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Taxi] Taxi-v4에서 action 3은?",
      "choices": [
        "왼쪽",
        "위",
        "오른쪽",
        "하차"
      ],
      "answer": "왼쪽",
      "explanation": "Taxi-v4: 0=아래, 1=위, 2=오른쪽, 3=왼쪽, 4=승차, 5=하차. FrozenLake의 3(↑)과 다르니 주의합니다.",
      "concept": "환경마다 행동 번호의 의미가 다름 (노트북 Taxi)",
      "lang": "python",
      "id": "ML.5-da62db"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] show_taxi_result 코드의 encode(row, col, 4, 목적지)에서 승객 위치 자리에 4를 넣은 의미는?",
      "code": "state = taxi_env.unwrapped.encode(row, col, 4, destination_codes[name])  # 이미 승차한 상태\naction = arrows[int(np.argmax(taxi_q[state]))]",
      "output": "목적지 R | R(하차)이면 목적지에서 하차 선택\n       0  1  2  3  4\n0  R(하차)  ←  ↓  ↓  ↓\n1      ↑  ↑  ↓  ↓  ↓\n2      ↑  ↑  ←  ←  ←",
      "choices": [
        "승객이 이미 택시에 탄 상태로 각 칸에서 목적지까지의 행동을 보려는 것",
        "목적지가 4번이라는 뜻",
        "4번 행동(승차)을 하라는 뜻",
        "격자 크기가 4라는 뜻"
      ],
      "answer": "승객이 이미 택시에 탄 상태로 각 칸에서 목적지까지의 행동을 보려는 것",
      "explanation": "코드 주석 '이미 승차한 상태' 그대로입니다. 그래서 목적지 칸에서는 '하차'가, 나머지 칸에서는 목적지 쪽 방향이 정책으로 나옵니다.",
      "concept": "상태 = 택시 위치 + 승객 위치 + 목적지 (노트북 Taxi)",
      "lang": "python",
      "id": "ML.5-afa524"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] Taxi 미끄러짐 여부별 목적지 평가 결과다. 옳은 해석은?",
      "output": "  목적지       환경  성공 횟수  성공률  평균 행동 횟수\n0   R  미끄러짐 없음    100  1.0     12.89\n1   R  미끄러짐 있음    100  1.0     20.04\n2   G  미끄러짐 없음    100  1.0     13.55\n3   G  미끄러짐 있음    100  1.0     25.36\n...",
      "choices": [
        "두 환경 모두 성공률 1.0이지만, 미끄러질 때는 의도와 다른 이동을 만회하느라 평균 행동 횟수가 늘었다",
        "미끄러지면 성공률이 크게 떨어졌다",
        "미끄러짐 있음이 더 빨리 도착했다",
        "목적지 G에서는 실패했다"
      ],
      "answer": "두 환경 모두 성공률 1.0이지만, 미끄러질 때는 의도와 다른 이동을 만회하느라 평균 행동 횟수가 늘었다",
      "explanation": "R 12.89 → 20.04, G 13.55 → 25.36, Y 12.59 → 19.72, B 12.93 → 19.14. 성공 판정은 terminated and reward == 20(목적지 하차)입니다. SlipperyTaxi는 이동 시 20% 확률로 방향을 바꾸는 실습용 설정입니다.",
      "concept": "성공률과 함께 평균 행동 횟수도 비교 (노트북 Taxi)",
      "lang": "python",
      "id": "ML.5-e08c29"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] SlipperyTaxi 래퍼의 동작으로 옳은 것은?",
      "code": "class SlipperyTaxi(gym.ActionWrapper):\n    def action(self, action):\n        if action < 4 and np.random.random() < 0.2:\n            action = np.random.choice([a for a in range(4) if a != action])\n        return action",
      "choices": [
        "이동 행동(0~3)일 때만 20% 확률로 원래와 다른 이동 방향으로 바꾸고, 승차·하차는 그대로 둔다",
        "모든 행동을 20% 확률로 하차로 바꾼다",
        "보상을 20% 줄인다",
        "Taxi-v4에 원래 있는 기본 옵션이다"
      ],
      "answer": "이동 행동(0~3)일 때만 20% 확률로 원래와 다른 이동 방향으로 바꾸고, 승차·하차는 그대로 둔다",
      "explanation": "action < 4 조건으로 이동만 바꾸고, 바뀔 방향은 원래 행동을 제외한 나머지 3방향 중 무작위입니다. Taxi-v4 기본 기능이 아니라 실습용 확장입니다.",
      "concept": "gym.ActionWrapper로 행동을 가로채 바꾸기 (노트북 Taxi)",
      "lang": "python",
      "id": "ML.5-eac09b"
    },
    {
      "type": "essay",
      "prompt": "[p.5] 지도학습과 강화학습의 차이를 입력·피드백·목표 측면에서 서술하시오.",
      "answer": "지도학습은 입력 X와 정답 y를 받아 예측값과 정답의 오차를 줄이며 정확한 예측 모델을 만든다. 강화학습은 정답 없이 환경의 상태에서 행동을 하고 그 결과로 받는 보상을 피드백으로 삼아, 누적 보상을 최대화하는 최적 행동 정책을 시행착오로 학습한다.",
      "keywords": [
        "정답|레이블",
        "오차",
        "보상",
        "누적",
        "정책"
      ],
      "explanation": "세 항목(입력·피드백·목표)을 짝지어 쓰면 됩니다.",
      "concept": "지도 = 정답과의 오차 / 강화 = 보상 → 정책 (p.5)",
      "lang": "python",
      "id": "ML.5-8a349e"
    },
    {
      "type": "essay",
      "prompt": "[p.15] ε-greedy 전략이 무엇인지, 왜 학습이 진행될수록 ε를 줄이는지 서술하시오.",
      "answer": "ε-greedy는 확률 ε로 무작위 행동(탐험)을, 1−ε로 현재 Q값이 가장 큰 행동(활용)을 선택하는 전략이다. 초반에는 Q값이 부정확하므로 ε를 크게 해 새로운 경로를 탐험하고, 학습이 진행되어 Q값이 쌓이면 ε를 줄여 배운 최선의 행동을 활용한다. 처음부터 활용만 하면 좋은 길을 못 찾고, 끝까지 탐험이 많으면 배운 것을 활용하지 못한다.",
      "keywords": [
        "탐험|무작위",
        "활용|최대",
        "초반",
        "후반|줄",
        "Q값"
      ],
      "explanation": "정의(확률 ε/1−ε) + 감쇠 이유(초반 탐험 → 후반 활용) + 양 극단의 문제.",
      "concept": "ε-greedy, ε 1.0 → 0.01 감쇠 (p.14~15, p.24)",
      "lang": "python",
      "id": "ML.5-cd9ed0"
    },
    {
      "type": "essay",
      "prompt": "[p.22] FrozenLake에서 보상은 G 도착에만 있는데도 시작점 근처 칸의 Q값이 커지는 이유를 갱신식으로 설명하시오.",
      "answer": "갱신식의 목표값은 즉시 보상 + γ × 다음 상태의 최대 Q값이다. 처음 G에 도착하면 G 바로 앞 칸(14번)의 Q값이 올라가고, 이후 13번에서 14번으로 이동할 때는 보상이 0이어도 14번의 Q값이 목표값에 들어가 13번의 Q값이 오른다. 이 과정이 반복되며 보상 1이 γ만큼 할인되면서 G에서 시작점 방향으로 퍼진다.",
      "keywords": [
        "목표값",
        "다음 상태",
        "γ|할인",
        "전달|퍼",
        "반복"
      ],
      "explanation": "'다음 상태의 Q값이 목표값에 들어간다'가 핵심입니다.",
      "concept": "보상이 앞 칸으로 전달되는 과정 (p.18~22)",
      "lang": "python",
      "id": "ML.5-6601df"
    },
    {
      "type": "essay",
      "prompt": "[p.42] α(학습률), γ(할인율), ε(탐험률)가 각각 너무 클 때와 너무 작을 때의 문제를 쓰시오.",
      "answer": "α가 크면 Q값이 크게 흔들려 학습이 불안정하고, 작으면 새 경험 반영이 적어 학습이 느리다. γ가 크면 먼 미래 보상을 크게 반영해 추정 오차의 영향도 커질 수 있고, 작으면 당장 보상에 치우쳐 지연된 목표 보상이 약하게 반영된다. ε가 크면 무작위 행동이 많아 배운 최선의 행동을 활용하지 못하고, 작으면 새 경로를 충분히 탐색하지 못한다.",
      "keywords": [
        "불안정|흔들",
        "느",
        "미래",
        "활용",
        "탐색|탐험"
      ],
      "explanation": "세 파라미터 × (클 때/작을 때) = 6칸 표를 문장으로.",
      "concept": "성공률이 낮을 때의 하이퍼파라미터 점검 (p.42)",
      "lang": "python",
      "id": "ML.5-b10e4b"
    },
    {
      "type": "code",
      "prompt": "[p.30] 미끄러지지 않는 FrozenLake-v1 환경을 만들어 env에 저장하세요.",
      "answer": "env = gym.make('FrozenLake-v1', is_slippery=False)",
      "acceptableAnswers": [
        "env = gym.make('FrozenLake-v1', map_name='4x4', is_slippery=False)"
      ],
      "blocks": [
        "env =",
        "gym.make(",
        "'FrozenLake-v1'",
        ",",
        "is_slippery=False",
        ")"
      ],
      "distractors": [
        "is_slippery=True",
        "gym.load(",
        "slippery=False"
      ],
      "explanation": "gym.make(환경 이름, 옵션)으로 환경을 만듭니다. is_slippery=False면 항상 의도한 방향으로 이동합니다.",
      "concept": "gym.make('FrozenLake-v1', is_slippery=False) (p.30)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-507ff2"
    },
    {
      "type": "code",
      "prompt": "[p.30] 상태 수 n_states, 행동 수 n_actions로 0으로 채운 Q-table을 만들어 q_table에 저장하세요.",
      "answer": "q_table = np.zeros((n_states, n_actions))",
      "blocks": [
        "q_table =",
        "np.zeros(",
        "(n_states, n_actions)",
        ")"
      ],
      "distractors": [
        "np.zeros(n_states, n_actions)",
        "np.ones(",
        "np.empty("
      ],
      "explanation": "np.zeros에는 모양을 튜플 하나 (n_states, n_actions)로 넘깁니다 → 괄호가 두 겹. 결과 모양은 (16, 4)입니다.",
      "concept": "np.zeros((16, 4)) (p.30)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-43b480"
    },
    {
      "type": "code",
      "prompt": "[p.31] 행동 action을 실행하고 반환값 5개를 next_state, reward, terminated, truncated, info로 받으세요.",
      "answer": "next_state, reward, terminated, truncated, info = env.step(action)",
      "blocks": [
        "next_state, reward, terminated, truncated, info",
        "=",
        "env.step(",
        "action",
        ")"
      ],
      "distractors": [
        "env.move(action)",
        "env.reset(action)",
        "done, info"
      ],
      "explanation": "Gymnasium의 step은 5개 값을 반환합니다. 종료 여부는 done = terminated or truncated로 합칩니다.",
      "concept": "env.step(action) 반환값 5가지 (p.31)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-bac0f6"
    },
    {
      "type": "code",
      "prompt": "[p.32] 현재 state에서 Q값이 가장 큰 행동 번호를 구하세요. (q_table 사용)",
      "answer": "np.argmax(q_table[state])",
      "blocks": [
        "np.argmax(",
        "q_table[state]",
        ")"
      ],
      "distractors": [
        "np.max(q_table[state])",
        "q_table.argmin(",
        "np.argmax(q_table)"
      ],
      "explanation": "argmax는 가장 큰 값의 위치(행동 번호), max는 그 값 자체입니다. q_table 전체에 argmax를 쓰면 펼친 배열의 위치가 나옵니다.",
      "concept": "np.argmax(q_table[state]) = 활용 행동 (p.32)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-5a29ad"
    },
    {
      "type": "code",
      "prompt": "[p.40] 모든 상태에 대해 Q값이 가장 큰 행동 번호를 한 번에 구하세요. (q_table 사용)",
      "answer": "np.argmax(q_table, axis=1)",
      "blocks": [
        "np.argmax(",
        "q_table",
        ",",
        "axis=1",
        ")"
      ],
      "distractors": [
        "axis=0",
        "np.max(q_table, axis=1)",
        "np.argmax(q_table[state])"
      ],
      "explanation": "axis=1이면 각 행(상태) 안에서 비교해 16개의 행동 번호가 나옵니다. axis=0은 각 열(행동)마다 비교합니다.",
      "concept": "best_actions = np.argmax(q_table, axis=1) (p.40)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-bea91b"
    },
    {
      "type": "code",
      "prompt": "[p.35] Q-learning 갱신식을 한 줄로 쓰세요. (q_table, state, action, reward, next_state, alpha, gamma 사용, np.max 이용)",
      "answer": "q_table[state, action] += alpha * (reward + gamma * np.max(q_table[next_state]) - q_table[state, action])",
      "acceptableAnswers": [
        "q_table[state, action] = q_table[state, action] + alpha * (reward + gamma * np.max(q_table[next_state]) - q_table[state, action])"
      ],
      "blocks": [
        "q_table[state, action]",
        "+=",
        "alpha *",
        "(reward",
        "+ gamma * np.max(q_table[next_state])",
        "- q_table[state, action])"
      ],
      "distractors": [
        "np.argmax(q_table[next_state])",
        "alpha * reward",
        "+ q_table[state, action])"
      ],
      "explanation": "기존 Q + α × (목표값 − 기존 Q). 목표값 = reward + γ × 다음 상태의 최대 Q값(np.max)입니다.",
      "concept": "Bellman 갱신식 코드 (p.17, p.35)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-804b40"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] ε를 epsilon_decay배로 줄이되 epsilon_min 아래로 내려가지 않게 epsilon을 갱신하세요.",
      "answer": "epsilon = max(epsilon_min, epsilon * epsilon_decay)",
      "blocks": [
        "epsilon =",
        "max(",
        "epsilon_min",
        ",",
        "epsilon * epsilon_decay",
        ")"
      ],
      "distractors": [
        "min(epsilon_min,",
        "epsilon - epsilon_decay",
        "epsilon / epsilon_decay"
      ],
      "explanation": "max로 하한을 지킵니다. min을 쓰면 항상 epsilon_min 이하로 떨어집니다.",
      "concept": "탐험률 감소 (노트북 5-5)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-dd2570"
    },
    {
      "type": "code",
      "prompt": "[p.36] 미끄러운 4×4 FrozenLake 환경을 만들어 slippery_env에 저장하세요.",
      "answer": "slippery_env = gym.make('FrozenLake-v1', map_name='4x4', is_slippery=True)",
      "acceptableAnswers": [
        "slippery_env = gym.make('FrozenLake-v1', is_slippery=True)"
      ],
      "blocks": [
        "slippery_env =",
        "gym.make(",
        "'FrozenLake-v1'",
        ",",
        "map_name='4x4'",
        ",",
        "is_slippery=True",
        ")"
      ],
      "distractors": [
        "is_slippery=False",
        "map_name='8x8'",
        "slippery=True"
      ],
      "explanation": "is_slippery=True면 1/3만 의도한 방향으로 움직입니다. 더 많은 학습(수만 회)과 안전한 정책이 필요합니다.",
      "concept": "확률적 환경 설정 (p.36)",
      "lang": "python",
      "check": "text",
      "id": "ML.5-749bc9"
    }
  ]
};
