// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)
// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력
export default {
  "id": "MF.5",
  "chapterId": "MF",
  "title": "④ Q-learning — 벨만 방정식·학습률·할인율·탐험률·slippery",
  "note": [
    {
      "title": "교수님 말씀",
      "blocks": [
        {
          "type": "tip",
          "text": "🎙️ 교수님 [17:17] 강화학습은 데이터셋(환경)이 바뀌지 않고 배운 그대로. 코드 채우는 건 — 얘는 파라미터가 되게 많았어요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [18:01] 그리드, 알파, 감마, 입실론, 베타(?), 리워드, Q-table, 에이전트, 환경, 상태, 보상 — 개념 위주로, 코드 채우는 거 위주로. 벨만 방정식은 외우는 게 아니라 형식 안의 의미와 쓰임을 알아야 돼요. 학습률, 할인율, 탐험률, 탐험과 활용."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [18:55] 입실론 그리디, 입실론, 슬리퍼리 설정에 따라 결과 해석할 게 꽤 많아요. 하나를 낼 거야. 계수를 변경하면 갱신 값과 Q-table 값이 변경될 거고, 그 의미를 설명해야겠죠. '무슨 값을 뭐에서 뭐로 변경해라' → 실행 → 결과 해석."
        },
        {
          "type": "key",
          "text": "빈칸: alpha · gamma · epsilon · epsilon_decay · np.zeros · np.argmax · np.max · is_slippery\n설정 변경(1개 출제): 학습률 / 할인율 / 탐험률 'A → B' → 갱신값·Q-table 변화 해석\n서술: 벨만 방정식 의미 · 탐험과 활용 · ε-greedy · slippery"
        },
        {
          "type": "warn",
          "text": "녹음의 '베타(?)'(메모는 '델타')와 '할인율 널뛰기(?)'는 실습 자료에 같은 이름이 없다. epsilon_decay 또는 TD 오차(δ)일 가능성 → 확인 필요."
        }
      ]
    },
    {
      "title": "벨만 방정식 — 각 항의 의미",
      "blocks": [
        {
          "type": "math",
          "tex": "Q(s,a) \\leftarrow Q(s,a) + \\alpha \\left[ R + \\gamma \\max_{a'} Q(s',a') - Q(s,a) \\right]"
        },
        {
          "type": "table",
          "caption": "항별 의미 (실습 5절)",
          "headers": [
            "항",
            "이름",
            "의미"
          ],
          "rows": [
            [
              "Q(s,a)",
              "기존 Q값",
              "지금 상태에서 이 행동의 현재 점수"
            ],
            [
              "α",
              "학습률",
              "새 경험을 얼마나 반영할지 (수정 폭)"
            ],
            [
              "R",
              "보상",
              "이번 행동의 보상 (G 도착 1, 나머지 0)"
            ],
            [
              "γ",
              "할인율",
              "미래 보상을 현재 가치에 얼마나 반영할지"
            ],
            [
              "max Q(s',a')",
              "다음 상태 최대 Q",
              "다음 칸에서 가장 좋은 행동의 점수"
            ],
            [
              "R + γ·maxQ(s',a')",
              "목표값",
              "이번 경험으로 본 '이 정도여야 한다'"
            ],
            [
              "목표값 − Q(s,a)",
              "오차(TD Error)",
              "얼마나 틀렸나"
            ]
          ]
        },
        {
          "type": "key",
          "text": "새 Q = 기존 Q + 학습률 × (목표값 − 기존 Q)"
        },
        {
          "type": "code",
          "code": "current_q = 0.20; target_q = 0.80\nfor alpha in [1.0, 0.5, 0.1]:          # 새 Q = 0.80 / 0.50 / 0.26\n    print(current_q + alpha * (target_q - current_q))\n\nreward = 0; next_max_q = 0.80\nfor gamma in [0.0, 0.5, 0.95]:         # 목표값 = 0.00 / 0.40 / 0.76\n    print(reward + gamma * next_max_q)\n# alpha 0.5, gamma 0.95 → 목표 0.76, 오차 0.56, 새 Q 0.48",
          "lang": "python"
        }
      ]
    },
    {
      "title": "학습 코드와 용어",
      "blocks": [
        {
          "type": "code",
          "code": "env = gym.make(\"FrozenLake-v1\", map_name=\"4x4\", is_slippery=False)\nq = np.zeros((env.observation_space.n, env.action_space.n))      # Q-table 16 × 4\n\nfor episode in range(episodes):\n    state, _ = env.reset(seed=seed + episode)\n    for _ in range(100):\n        action = (env.action_space.sample() if np.random.random() < epsilon   # 탐험\n                  else np.argmax(q[state]))                                 # 활용\n        next_state, reward, terminated, truncated, _ = env.step(action)\n        done = terminated or truncated\n        future_q = 0 if done else np.max(q[next_state])\n        q[state, action] += alpha * (reward + gamma * future_q - q[state, action])   # Q값 갱신\n        state = next_state\n        if done: break\n    epsilon = max(epsilon_min, epsilon * epsilon_decay)                      # 탐험률 감소",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "용어",
          "headers": [
            "용어",
            "FrozenLake에서"
          ],
          "rows": [
            [
              "환경 · 그리드",
              "4×4 격자 미로 (S 시작, G 목표, H 구멍)"
            ],
            [
              "에이전트",
              "칸을 이동하며 행동하는 주체"
            ],
            [
              "상태",
              "현재 칸 번호 0~15 (16개)"
            ],
            [
              "행동",
              "0:← 1:↓ 2:→ 3:↑ (4개)"
            ],
            [
              "보상",
              "G 도착 1, 나머지 0"
            ],
            [
              "Q-table",
              "상태 × 행동 = 16 × 4 점수표"
            ],
            [
              "정책",
              "각 상태에서 Q가 가장 큰 행동 (argmax)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "하이퍼파라미터 (실습 기본값)",
          "headers": [
            "이름",
            "값",
            "의미"
          ],
          "rows": [
            [
              "episodes",
              "5000",
              "학습 반복 횟수"
            ],
            [
              "alpha",
              "0.8",
              "학습률"
            ],
            [
              "gamma",
              "0.95",
              "할인율"
            ],
            [
              "initial_epsilon",
              "1.0",
              "처음엔 전부 탐험"
            ],
            [
              "epsilon_decay",
              "0.995",
              "에피소드마다 ε에 곱하는 비율"
            ],
            [
              "epsilon_min",
              "0.01",
              "ε 하한"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "평가할 때는 탐험 없이 argmax만 쓴다(ε = 0) — 배운 정책 자체의 성공률을 보려고."
        }
      ]
    },
    {
      "title": "설정 변경 → 해석 (실습 Quiz, 500회)",
      "blocks": [
        {
          "type": "code",
          "code": "   alpha  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0    0.1    0.92     1.0       0.7738\n1    0.5    0.92     1.0       0.7738\n2    0.8    0.94     1.0       0.7738",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "alpha: 결정론적 환경이라 세 값 모두 같은 정책. 학습률을 키운다고 성공률이 오르지 않는다. α 크면 빠르지만 흔들림, 작으면 느리지만 안정."
        },
        {
          "type": "code",
          "code": "   gamma  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0   0.50    0.87     1.0       0.0312\n1   0.95    0.94     1.0       0.7738\n2   0.99    0.87     1.0       0.9510",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "gamma: G까지 6걸음 → 시작 상태 최대 Q ≈ γ⁵ (0.5⁵ = 0.0312, 0.95⁵ ≈ 0.7738, 0.99⁵ ≈ 0.9510). γ 클수록 먼 보상이 시작점까지 전달. 작으면 눈앞 보상 위주·전파 약함."
        },
        {
          "type": "code",
          "code": "   초기 epsilon  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0         0.1    0.00     0.0       0.0000\n1         0.5    0.00     0.0       0.0000\n2         1.0    0.94     1.0       0.7738",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "epsilon: 0.1·0.5는 탐험 부족 → 500회 동안 G 보상을 한 번도 못 만나 Q-table 전부 0 → 성공률 0. 초반 충분한 탐험이 필요."
        },
        {
          "type": "table",
          "caption": "강의: 값에 따른 효과",
          "headers": [
            "",
            "작으면",
            "크면",
            "권장"
          ],
          "rows": [
            [
              "α 학습률",
              "느리지만 안정",
              "빠르지만 흔들림",
              "0.1~0.8"
            ],
            [
              "γ 할인율",
              "눈앞 보상 위주·전파 약함",
              "먼 미래까지 고려",
              "0.9~0.99"
            ],
            [
              "ε 탐험률",
              "새 경로 못 찾음",
              "배운 것 활용 못 함",
              "1.0 → 0.01 감쇠"
            ]
          ]
        }
      ]
    },
    {
      "title": "탐험·활용과 slippery",
      "blocks": [
        {
          "type": "list",
          "items": [
            "탐험 = 무작위 행동으로 모르는 경로 시도 / 활용 = 지금 Q가 가장 큰 행동",
            "ε-greedy: 확률 ε로 탐험, 1−ε로 활용. ε = 0.2, 행동 4개 → 최대 Q 행동 확률 0.8 + 0.2/4 = 0.85",
            "초반 많이 탐험 → epsilon_decay로 점점 줄여 후반엔 활용"
          ]
        },
        {
          "type": "code",
          "code": "          환경  학습 Episode  평가 성공률  평균 이동 횟수\n0  미끄럽지 않음        5000    1.000      6.000\n1      미끄러움       20000    0.696     41.904",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "결정론적 vs 미끄러운 환경 (강의)",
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
          "type": "p",
          "text": "미끄러운 환경 설정(실습 9절): episodes 20000 · α 0.2 · γ 0.99 · epsilon_decay 0.9995 · epsilon_min 0.05 — 결과가 흔들리니 작게·오래·천천히."
        }
      ]
    },
    {
      "title": "보강① 갱신식 한 번 손계산 · ε 감쇠",
      "blocks": [
        {
          "type": "code",
          "code": "# 기존 Q 0.20, 보상 0, 다음 상태 최대 Q 0.80, α = 0.5\nq, alpha, reward, next_max = 0.20, 0.5, 0, 0.80\nfor gamma in [0.5, 0.95]:\n    target = reward + gamma * next_max          # 목표값\n    print(gamma, round(q + alpha * (target - q), 2))   # 새 Q",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "결과",
          "headers": [
            "γ",
            "목표값 R + γ·maxQ",
            "오차 (목표 − 기존)",
            "새 Q = 0.20 + 0.5×오차"
          ],
          "rows": [
            [
              "0.5",
              "0.40",
              "0.20",
              "0.30"
            ],
            [
              "0.95",
              "0.76",
              "0.56",
              "0.48"
            ]
          ]
        },
        {
          "type": "list",
          "items": [
            "α를 바꾸면: 같은 오차에서 반영 폭이 달라진다 (α=1.0이면 새 Q = 목표값, 0.1이면 오차의 10%만)",
            "γ를 바꾸면: 목표값 자체가 달라진다 (γ = 0이면 목표 = 즉시 보상 R뿐 → 먼 보상이 앞 칸으로 전달되지 않음)",
            "ε를 바꾸면: 행동 선택이 달라져 Q-table에 어떤 경험이 쌓이는지가 달라진다 (너무 작으면 G를 못 만나 Q-table 전부 0)"
          ]
        },
        {
          "type": "key",
          "text": "계수 하나를 'A → B'로 바꾸라는 문제: ① 바꾼 값이 갱신식의 어느 항인지 ② 갱신값·Q-table이 어떻게 변하는지 ③ 정책(순서)이 바뀌는지 크기만 바뀌는지 — 이 순서로 서술."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[실습] 미끄러짐 없는(결정론적) FrozenLake를 만드시오.",
      "code": "env = gym.make(\"FrozenLake-v1\", map_name=\"4x4\", is_slippery=____)",
      "answer": "False",
      "explanation": "is_slippery=False면 행동이 항상 의도대로 이동합니다. True면 1/3만 의도대로 가서 결과가 흔들립니다.",
      "concept": "is_slippery = 미끄러짐 설정",
      "lang": "python",
      "id": "MF.5-fab070"
    },
    {
      "type": "fill",
      "prompt": "[실습] Q-table을 0으로 초기화하는 numpy 함수는?",
      "code": "q = np.____((env.observation_space.n, env.action_space.n))   # 16 × 4",
      "answer": "zeros",
      "explanation": "처음엔 아무것도 모르므로 모든 상태·행동의 점수를 0으로 시작합니다.",
      "concept": "Q-table = np.zeros((상태 수, 행동 수))",
      "lang": "python",
      "id": "MF.5-75c1df"
    },
    {
      "type": "fill",
      "prompt": "[교수님 18:55] 난수가 이 값보다 작으면 무작위 행동(탐험)을 한다. 빈칸의 변수는?",
      "code": "action = (env.action_space.sample() if np.random.random() < ____\n          else np.argmax(q[state]))",
      "answer": "epsilon",
      "explanation": "ε-greedy: 확률 ε로 탐험, 1−ε로 활용합니다.",
      "concept": "ε-greedy 분기",
      "lang": "python",
      "id": "MF.5-a4aa86"
    },
    {
      "type": "fill",
      "prompt": "[실습] 활용(Greedy): 현재 상태에서 Q값이 가장 큰 행동 번호를 고르는 함수는?",
      "code": "action = (env.action_space.sample() if np.random.random() < epsilon\n          else np.____(q[state]))",
      "answer": "argmax",
      "explanation": "argmax는 최댓값의 위치(행동 번호)를 돌려줍니다. max는 값 자체라 행동이 아닙니다.",
      "concept": "argmax = 최대 Q 행동 / max = 최대 Q 값",
      "lang": "python",
      "id": "MF.5-e42b77"
    },
    {
      "type": "fill",
      "prompt": "[실습] 목표값 계산에 쓰는 '다음 상태의 최대 Q값'을 구하는 함수는?",
      "code": "future_q = 0 if done else np.____(q[next_state])",
      "answer": "max",
      "explanation": "벨만 방정식의 max Q(s', a')입니다. 행동 번호가 아니라 점수가 필요하므로 max.",
      "concept": "다음 상태 최대 Q = np.max",
      "lang": "python",
      "id": "MF.5-8d0e1c"
    },
    {
      "type": "fill",
      "prompt": "[교수님 18:01] Q값 갱신식에서 수정 폭(학습률) 자리의 변수는?",
      "code": "q[state, action] += ____ * (reward + gamma * future_q - q[state, action])",
      "answer": "alpha",
      "explanation": "새 Q = 기존 Q + α × (목표값 − 기존 Q). α가 크면 한 번의 경험이 Q를 크게 바꿉니다.",
      "concept": "α = 학습률",
      "lang": "python",
      "id": "MF.5-68d519"
    },
    {
      "type": "fill",
      "prompt": "[교수님 18:01] Q값 갱신식에서 미래 보상 반영 비율(할인율) 자리의 변수는?",
      "code": "q[state, action] += alpha * (reward + ____ * future_q - q[state, action])",
      "answer": "gamma",
      "explanation": "목표값 = R + γ × 다음 상태 최대 Q. γ가 클수록 먼 미래 보상까지 현재 가치에 반영합니다.",
      "concept": "γ = 할인율",
      "lang": "python",
      "id": "MF.5-f10d9e"
    },
    {
      "type": "fill",
      "prompt": "[실습] 에피소드마다 탐험률을 줄이는 비율 변수는?",
      "code": "epsilon = max(epsilon_min, epsilon * ____)",
      "answer": "epsilon_decay",
      "explanation": "실습 0.995. 초반엔 많이 탐험하고 갈수록 활용 비중을 늘립니다. epsilon_min이 하한입니다.",
      "concept": "epsilon_decay = 탐험률 감소율",
      "lang": "python",
      "id": "MF.5-46e858"
    },
    {
      "type": "predict",
      "prompt": "[실습 5-2] 다음 코드의 출력은? (학습률에 따른 새 Q)",
      "code": "current_q = 0.20\ntarget_q = 0.80\nalpha = 0.5\nnew_q = current_q + alpha * (target_q - current_q)\nprint(f\"{new_q:.2f}\")",
      "output": "0.50",
      "choices": [
        "0.50",
        "0.80",
        "0.26",
        "0.60"
      ],
      "answer": "0.50",
      "explanation": "0.20 + 0.5 × (0.80 − 0.20) = 0.50. 오차 0.60의 절반만 반영합니다. α 1.0이면 0.80, 0.1이면 0.26.",
      "concept": "새 Q = Q + α(목표 − Q)",
      "lang": "python",
      "id": "MF.5-ad037f"
    },
    {
      "type": "predict",
      "prompt": "[실습 5-3] 다음 코드의 출력은? (할인율에 따른 목표값)",
      "code": "reward = 0\nnext_max_q = 0.80\ngamma = 0.95\ntarget = reward + gamma * next_max_q\nprint(f\"{target:.2f}\")",
      "output": "0.76",
      "choices": [
        "0.76",
        "0.80",
        "0.95",
        "0.40"
      ],
      "answer": "0.76",
      "explanation": "0 + 0.95 × 0.80 = 0.76. 지금 보상이 0이어도 다음 상태가 좋으면 목표값이 생깁니다. γ 0.5면 0.40, 0이면 0.00.",
      "concept": "목표값 = R + γ·maxQ(s')",
      "lang": "python",
      "id": "MF.5-c0efd1"
    },
    {
      "type": "predict",
      "prompt": "[실습 5-4] 기존 Q 0.20, 목표값 0.76, α 0.5일 때 새 Q는?",
      "code": "current_q, target, alpha = 0.20, 0.76, 0.5\ntd_error = target - current_q\nnew_q = current_q + alpha * td_error\nprint(f\"오차 {td_error:.2f} / 새 Q {new_q:.2f}\")",
      "output": "오차 0.56 / 새 Q 0.48",
      "choices": [
        "오차 0.56 / 새 Q 0.48",
        "오차 0.56 / 새 Q 0.76",
        "오차 0.76 / 새 Q 0.58",
        "오차 0.20 / 새 Q 0.30"
      ],
      "answer": "오차 0.56 / 새 Q 0.48",
      "explanation": "TD 오차 = 0.76 − 0.20 = 0.56, 새 Q = 0.20 + 0.5 × 0.56 = 0.48.",
      "concept": "TD 오차 → α만큼 반영",
      "lang": "python",
      "id": "MF.5-b48991"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] alpha만 0.1 / 0.5 / 0.8로 바꿔 500회 학습한 결과다. 옳은 해석은?",
      "output": "   alpha  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0    0.1    0.92     1.0       0.7738\n1    0.5    0.92     1.0       0.7738\n2    0.8    0.94     1.0       0.7738",
      "choices": [
        "세 설정 모두 평가 성공률 1.0, 시작 상태 Q 0.7738로 같다 — 이 결정론적 환경에서는 학습률이 결과를 바꾸지 않았고, 학습률을 키운다고 성공률이 오르는 것은 아니다",
        "alpha가 클수록 평가 성공률이 높다",
        "alpha 0.1은 학습에 실패했다",
        "alpha 0.8이 Q값을 가장 크게 만들었다"
      ],
      "answer": "세 설정 모두 평가 성공률 1.0, 시작 상태 Q 0.7738로 같다 — 이 결정론적 환경에서는 학습률이 결과를 바꾸지 않았고, 학습률을 키운다고 성공률이 오르는 것은 아니다",
      "explanation": "출력 문구만 보지 말고 표 전체를 비교해야 합니다. α는 수정 폭이라 학습 속도·안정성에 영향을 주지만, 여기서는 모두 같은 정책에 도달했습니다.",
      "concept": "α = 수정 폭 / 결과표 전체 확인",
      "lang": "python",
      "id": "MF.5-8c8070"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 2] gamma만 바꾼 결과다. 시작 상태 최대 Q값이 0.0312 / 0.7738 / 0.9510으로 달라진 이유는?",
      "output": "   gamma  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0   0.50    0.87     1.0       0.0312\n1   0.95    0.94     1.0       0.7738\n2   0.99    0.87     1.0       0.9510",
      "choices": [
        "시작점에서 G까지 6걸음이라 최대 Q ≈ γ⁵ — γ가 클수록 먼 보상이 시작점까지 크게 전달된다",
        "γ가 클수록 탐험을 많이 해서",
        "학습률이 달라져서",
        "무작위 결과라 의미 없다"
      ],
      "answer": "시작점에서 G까지 6걸음이라 최대 Q ≈ γ⁵ — γ가 클수록 먼 보상이 시작점까지 크게 전달된다",
      "explanation": "0.5⁵ = 0.03125, 0.95⁵ ≈ 0.7738, 0.99⁵ ≈ 0.9510. Q 크기는 달라도 행동 간 순서가 같아 평가 성공률은 모두 1.0입니다.",
      "concept": "γ ↑ → 먼 보상 반영 ↑ → 시작 Q ↑",
      "lang": "python",
      "id": "MF.5-bcdfad"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 3] 초기 epsilon만 바꾼 결과다. 0.1·0.5에서 성공률과 Q값이 모두 0인 이유는?",
      "output": "   초기 epsilon  학습 성공률  평가 성공률  시작 상태 최대 Q값\n0         0.1    0.00     0.0       0.0000\n1         0.5    0.00     0.0       0.0000\n2         1.0    0.94     1.0       0.7738",
      "choices": [
        "탐험이 부족해 500회 안에 G의 보상을 한 번도 경험하지 못해 Q-table이 0으로 남았다",
        "epsilon이 커서 무작위 행동만 했다",
        "할인율이 0이라서",
        "평가 코드 오류"
      ],
      "answer": "탐험이 부족해 500회 안에 G의 보상을 한 번도 경험하지 못해 Q-table이 0으로 남았다",
      "explanation": "보상이 G에만 있어 한 번이라도 도착해야 Q값이 생깁니다. Q가 모두 0이면 argmax는 항상 0번 행동(←)만 골라 활용이 의미가 없습니다.",
      "concept": "ε 너무 작음 → 새 경로를 못 찾음",
      "lang": "python",
      "id": "MF.5-765bbd"
    },
    {
      "type": "mcq",
      "prompt": "[실습 9절] 미끄러운 환경(is_slippery=True)으로 바꿨을 때의 결과다. 옳은 해석은?",
      "output": "          환경  학습 Episode  평가 성공률  평균 이동 횟수\n0  미끄럽지 않음        5000    1.000      6.000\n1      미끄러움       20000    0.696     41.904",
      "choices": [
        "의도대로 이동하지 않아 결과가 흔들리므로 더 오래·작은 α로 학습해도 성공률이 0.696에 그치고, 돌아가는 안전 경로라 이동 횟수가 늘었다",
        "미끄러우면 학습이 더 쉬워진다",
        "성공률 0.696은 학습 실패를 뜻한다",
        "이동 횟수는 환경과 무관하다"
      ],
      "answer": "의도대로 이동하지 않아 결과가 흔들리므로 더 오래·작은 α로 학습해도 성공률이 0.696에 그치고, 돌아가는 안전 경로라 이동 횟수가 늘었다",
      "explanation": "확률적 환경은 성공률 상한이 100%가 아닙니다(강의 약 70~80%). 그래서 episodes 20000, α 0.2, γ 0.99, decay 0.9995, ε_min 0.05로 바꿨습니다.",
      "concept": "slippery = 확률적 이동 → 작게·오래·천천히",
      "lang": "python",
      "id": "MF.5-d15c88"
    },
    {
      "type": "mcq",
      "prompt": "[강의] ε = 0.2이고 행동이 4개일 때, 현재 최대 Q 행동이 선택될 확률은?",
      "choices": [
        "0.85",
        "0.80",
        "0.20",
        "0.25"
      ],
      "answer": "0.85",
      "explanation": "활용으로 0.8 + 탐험(0.2) 중 그 행동이 뽑힐 확률 0.2/4 = 0.05 → 0.85. 나머지 행동은 각각 0.05입니다.",
      "concept": "ε-greedy: 1−ε + ε/행동 수",
      "lang": "python",
      "id": "MF.5-0bfe76"
    },
    {
      "type": "tf",
      "prompt": "[실습] 학습이 끝난 정책을 평가할 때도 ε-greedy로 탐험을 섞어야 한다.",
      "answer": false,
      "explanation": "평가는 배운 정책 자체의 실력을 보는 것이라 탐험 없이(ε = 0) argmax만 씁니다. 탐험을 섞으면 성공률이 흔들립니다.",
      "concept": "평가 = ε 0, argmax만",
      "lang": "python",
      "id": "MF.5-942e89"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 18:01] FrozenLake에서 '상태'에 해당하는 것은?",
      "choices": [
        "에이전트가 있는 칸 번호 (0~15)",
        "← ↓ → ↑ 같은 이동",
        "G 도착 시 받는 1점",
        "Q값이 가장 큰 행동"
      ],
      "answer": "에이전트가 있는 칸 번호 (0~15)",
      "explanation": "상태 = 칸 번호(16개), 행동 = 이동 4개, 보상 = G 도착 1, 정책 = 상태별 argmax 행동입니다.",
      "concept": "상태·행동·보상·정책 구분",
      "lang": "python",
      "id": "MF.5-9dd1a9"
    },
    {
      "type": "essay",
      "prompt": "[교수님 18:01] Q-learning 갱신식(벨만 방정식)의 의미를 각 항과 함께 서술하시오.",
      "answer": "Q(s,a) ← Q(s,a) + α[R + γ·maxQ(s',a') − Q(s,a)]. Q(s,a)는 현재 상태에서 그 행동의 기존 점수, R은 이번 보상, γ는 미래 보상을 얼마나 반영할지 정하는 할인율, maxQ(s',a')는 다음 상태에서 가장 좋은 행동의 점수다. R + γ·maxQ(s',a')가 목표값이고, 목표값 − 기존 Q가 오차(TD error)다. α(학습률)는 그 오차 중 얼마를 반영할지 정한다. 즉 기존 Q를 목표값 쪽으로 학습률만큼 조금씩 옮기며, 반복하면 G의 보상이 앞 칸으로 전파되어 시작 칸까지 점수가 생긴다.",
      "keywords": [
        "목표값|보상 + 할인",
        "오차|TD",
        "학습률|α",
        "할인율|γ|미래 보상"
      ],
      "explanation": "교수님: '벨만 방정식을 외워야 되는 게 아니라 형식 안의 의미들이랑 사용하는 것들을 알아야 돼요'(18:01).",
      "concept": "벨만 갱신 = 목표값 쪽으로 α만큼",
      "lang": "python",
      "id": "MF.5-c94263"
    },
    {
      "type": "essay",
      "prompt": "[교수님 18:55] 할인율 gamma를 0.95 → 0.5로 바꾸면 Q-table과 결과가 어떻게 변하는지 서술하시오.",
      "answer": "γ는 미래 보상을 현재 가치에 반영하는 비율이다. 0.5로 줄이면 한 걸음 멀어질 때마다 보상 가치가 절반이 되어, G에서 먼 칸일수록 Q값이 급격히 작아진다. 실습에서 시작 상태 최대 Q가 0.7738에서 0.0312(≈0.5⁵)로 줄었다. 다만 행동 간 Q 크기 순서는 유지되어 이 결정론적 환경에서는 평가 성공률이 1.0으로 같았다. γ가 작으면 눈앞 보상 위주가 되고 먼 목표의 보상이 앞 칸까지 잘 전달되지 않는다.",
      "keywords": [
        "미래 보상",
        "Q값 감소|작아",
        "0.0312|γ⁵",
        "성공률|순서"
      ],
      "explanation": "교수님: 계수를 변경하면 갱신 값과 Q-table 값이 바뀌고 그 의미를 설명(18:55).",
      "concept": "γ ↓ → 먼 보상 전달 약함",
      "lang": "python",
      "id": "MF.5-b2942e"
    },
    {
      "type": "essay",
      "prompt": "[교수님 18:55] 탐험과 활용, ε-greedy, epsilon_decay를 설명하시오.",
      "answer": "탐험은 아직 모르는 행동을 무작위로 시도해 정보를 모으는 것이고, 활용은 지금까지 배운 Q값이 가장 큰 행동을 고르는 것이다. ε-greedy는 확률 ε로 탐험, 1−ε로 활용하는 방식이다. 처음에는 ε를 1.0으로 크게 해서 많이 탐험하고, 에피소드마다 epsilon_decay(0.995)를 곱해 줄여 후반에는 활용 위주로 바꾼다(하한 epsilon_min). 탐험이 너무 적으면(ε 0.1) 보상을 한 번도 못 만나 학습이 안 되고, 너무 많으면 배운 것을 활용하지 못한다. 평가 때는 ε = 0.",
      "keywords": [
        "탐험|무작위",
        "활용|최대 Q",
        "확률 ε|1−ε",
        "감소|decay"
      ],
      "explanation": "교수님: '탐험과 활용의 개념을 입실론 그리디랑…'(18:55).",
      "concept": "ε-greedy",
      "lang": "python",
      "id": "MF.5-c511bf"
    },
    {
      "type": "essay",
      "prompt": "[교수님 18:55] is_slippery=True(미끄러운 환경)로 바꾸면 무엇이 달라지고 설정을 어떻게 바꾸는지 서술하시오.",
      "answer": "미끄러운 환경에서는 행동이 의도한 방향으로 1/3만 이동하는 확률적 환경이 된다. 같은 행동도 결과가 달라 Q값이 흔들리므로 학습률 α를 작게(0.2), 학습을 더 오래(20,000회), 탐험을 천천히 줄이고(epsilon_decay 0.9995) 최소 탐험(0.05)을 남긴다. 학습된 정책은 최단 경로가 아니라 구멍에서 먼 안전 경로가 되어 이동 횟수가 늘고(41.9), 성공률 상한도 100%보다 낮다(실습 0.696).",
      "keywords": [
        "1/3|확률적",
        "α 작게|오래",
        "안전 경로",
        "0.696|상한"
      ],
      "explanation": "교수님: '입실론이랑 슬리퍼리 개념이 있어서 두 개의 설정에 따라 결과 해석할 게 꽤 많아요'(18:55).",
      "concept": "slippery",
      "lang": "python",
      "id": "MF.5-c42fd1"
    },
    {
      "type": "predict",
      "prompt": "[실습 5-4] 다음 코드의 출력은? (기존 Q 0.20, 보상 0, 다음 상태 최대 Q 0.80, α 0.5)",
      "code": "q, alpha, reward, next_max = 0.20, 0.5, 0, 0.80\nfor gamma in [0.5, 0.95]:\n    target = reward + gamma * next_max\n    print(gamma, round(q + alpha * (target - q), 2))",
      "output": "0.5 0.3\n0.95 0.48",
      "choices": [
        "0.5 0.3\n0.95 0.48",
        "0.5 0.4\n0.95 0.76",
        "0.5 0.2\n0.95 0.2",
        "0.5 0.48\n0.95 0.3"
      ],
      "answer": "0.5 0.3\n0.95 0.48",
      "explanation": "γ=0.5: 목표 0.40, 오차 0.20, 새 Q = 0.20 + 0.5×0.20 = 0.30. γ=0.95: 목표 0.76, 오차 0.56, 새 Q = 0.48. 할인율이 클수록 미래 가치(다음 상태 최대 Q)를 더 반영해 목표값과 갱신값이 커집니다.",
      "concept": "새 Q = 기존 Q + α(R + γ·maxQ − 기존 Q)",
      "lang": "python",
      "id": "MF.5-b846b2"
    },
    {
      "type": "predict",
      "prompt": "[실습] 다음 코드의 출력은? (초기 ε = 1.0, 감쇠 0.995, 최소 0.01, 3 에피소드)",
      "code": "epsilon = 1.0\nfor _ in range(3):\n    epsilon = max(0.01, epsilon * 0.995)\nprint(round(epsilon, 4))",
      "output": "0.9851",
      "choices": [
        "0.9851",
        "0.995",
        "0.985",
        "0.01"
      ],
      "answer": "0.9851",
      "explanation": "1.0 × 0.995³ = 0.985075 ≈ 0.9851. 에피소드마다 ε에 감쇠율을 곱해 서서히 탐험을 줄이고, epsilon_min 아래로는 내려가지 않습니다.",
      "concept": "epsilon = max(epsilon_min, epsilon × decay)",
      "lang": "python",
      "id": "MF.5-f97c79"
    },
    {
      "type": "mcq",
      "prompt": "[실습] Q 갱신식에서 괄호 안 (R + γ·maxQ(s′,a′) − Q(s,a))는 무엇인가?",
      "choices": [
        "목표값과 기존 Q의 차이(오차, TD error) — α가 이 중 얼마를 반영할지 정한다",
        "다음 상태의 최대 Q값",
        "할인율",
        "탐험 확률"
      ],
      "answer": "목표값과 기존 Q의 차이(오차, TD error) — α가 이 중 얼마를 반영할지 정한다",
      "explanation": "R + γ·maxQ가 목표값(이번 경험이 말하는 '이 정도 점수여야 한다')이고, 거기서 기존 Q를 뺀 것이 오차입니다. 새 Q = 기존 Q + 학습률 × 오차입니다.",
      "concept": "오차 = 목표값 − 기존 Q",
      "lang": "python",
      "id": "MF.5-b0f83c"
    },
    {
      "type": "mcq",
      "prompt": "[보강] 할인율 γ를 0으로 두면 Q 갱신의 목표값은?",
      "choices": [
        "즉시 보상 R뿐이라 먼 곳의 보상이 앞 칸으로 전달되지 않는다",
        "다음 상태 최대 Q 전체",
        "항상 1",
        "목표값이 계산되지 않는다"
      ],
      "answer": "즉시 보상 R뿐이라 먼 곳의 보상이 앞 칸으로 전달되지 않는다",
      "explanation": "목표값 = R + 0×maxQ = R이라 미래 가치가 반영되지 않습니다. FrozenLake는 G에서만 보상 1이 나오므로 G 바로 앞 칸 외에는 Q가 0에 머물러 학습이 거의 안 됩니다.",
      "concept": "γ ↓ → 눈앞 보상 위주",
      "lang": "python",
      "id": "MF.5-0e92d2"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] 학습률 α를 0.8 → 0.1로 바꿨을 때 갱신에서 달라지는 것은?",
      "choices": [
        "같은 오차라도 Q를 오차의 10%만 옮겨 갱신 폭이 작아지고 변화가 느리지만 안정적이다",
        "미래 보상 반영이 줄어든다",
        "탐험 확률이 줄어든다",
        "Q-table이 항상 0이 된다"
      ],
      "answer": "같은 오차라도 Q를 오차의 10%만 옮겨 갱신 폭이 작아지고 변화가 느리지만 안정적이다",
      "explanation": "α는 오차 중 얼마를 반영할지 정하는 비율입니다. 미래 반영은 γ, 탐험은 ε의 역할입니다. 결정론적 환경인 실습에서는 α가 달라도 같은 정책을 찾았습니다.",
      "concept": "α = 수정 폭(반영 비율)",
      "lang": "python",
      "id": "MF.5-90d5a7"
    },
    {
      "type": "tf",
      "prompt": "[실습 Quiz 1] 학습률 α를 키우면 FrozenLake(미끄러지지 않는 환경)의 성공률이 항상 오른다.",
      "answer": false,
      "explanation": "실습 Quiz 1에서 α = 0.1 / 0.5 / 0.8 모두 평가 성공률 1.0, 시작 상태 최대 Q 0.7738로 같았습니다. α는 Q가 변하는 속도·안정성에 영향을 주지만 결정론적 환경에서는 같은 정책에 수렴할 수 있습니다.",
      "concept": "α ↑ ≠ 성공률 ↑",
      "lang": "python",
      "id": "MF.5-5c5422"
    },
    {
      "type": "essay",
      "prompt": "[교수님 18:55] 실습 Quiz 1처럼 학습률 alpha를 0.8 → 0.1로 바꿨다. 갱신값과 Q-table, 결과가 어떻게 변하는지 서술하시오.",
      "answer": "[변화] 갱신식 Q ← Q + α(목표값 − Q)에서 α가 0.8에서 0.1로 줄면 같은 오차에서 Q를 옮기는 폭이 작아져 갱신값이 작아진다. [Q-table] 한 번의 경험으로 Q값이 조금씩만 변하므로 값이 천천히 쌓이고 변동이 작아 안정적이다. [결과] 미끄러지지 않는 FrozenLake에서는 500회 학습 후에도 세 설정 모두 최단 경로를 찾아 평가 성공률 1.0, 시작 상태 최대 Q 0.7738로 같았다. 즉 α는 수렴 속도와 안정성을 바꾸지만 이 환경에서는 최종 정책을 바꾸지 않았다.",
      "keywords": [
        "갱신|반영 폭",
        "α|학습률",
        "천천히|느리|안정",
        "성공률|정책",
        "Q-table"
      ],
      "explanation": "교수님: 계수를 바꾸면 갱신값과 Q-table이 변하고 그 의미를 설명해야 한다(18:55).",
      "concept": "α↓ → 갱신 폭↓ → 느리지만 안정",
      "lang": "python",
      "id": "MF.5-166a57"
    },
    {
      "type": "code",
      "prompt": "현재 상태에서 Q값이 가장 큰 행동을 action에 저장하는 한 줄을 입력하시오. (Q-table q, 상태 state)",
      "answer": "action = np.argmax(q[state])",
      "blocks": [
        "action =",
        "np.argmax(",
        "q[state]",
        ")"
      ],
      "distractors": [
        "np.max(",
        "np.argmin(",
        "q[next_state]"
      ],
      "explanation": "행동 번호가 필요하므로 argmax입니다.",
      "concept": "활용 = np.argmax(q[state])",
      "lang": "python",
      "check": "text",
      "id": "MF.5-c25a3e"
    },
    {
      "type": "code",
      "prompt": "미끄러운 FrozenLake 4×4 환경을 만드는 한 줄을 입력하시오. (변수 이름 slippery_env)",
      "answer": "slippery_env = gym.make(\"FrozenLake-v1\", map_name=\"4x4\", is_slippery=True)",
      "blocks": [
        "slippery_env =",
        "gym.make(",
        "\"FrozenLake-v1\"",
        ",",
        "map_name=\"4x4\"",
        ",",
        "is_slippery=True",
        ")"
      ],
      "distractors": [
        "is_slippery=False",
        "slippery=True",
        "map_name=\"8x8\""
      ],
      "explanation": "is_slippery=True로 바꾸면 확률적 환경이 됩니다.",
      "concept": "gym.make(..., is_slippery=True)",
      "lang": "python",
      "check": "text",
      "id": "MF.5-1d139f"
    }
  ]
};
