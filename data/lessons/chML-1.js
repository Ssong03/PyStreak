// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.1",
  "chapterId": "ML",
  "title": "9주차 LightGBM① — 부스팅 원리·하이퍼파라미터",
  "note": [
    {
      "title": "부스팅과 LightGBM",
      "blocks": [
        {
          "type": "p",
          "text": "LightGBM = XGBoost와 같은 부스팅 원리 + 'Leaf-wise · 히스토그램 · GOSS · EFB'로 속도 향상 (p.5)"
        },
        {
          "type": "table",
          "caption": "트리 앙상블의 발전 (p.5)",
          "headers": [
            "모델",
            "방식",
            "특징 / 한계"
          ],
          "rows": [
            [
              "결정트리",
              "트리 1개",
              "직관적 / 과적합 쉬움"
            ],
            [
              "랜덤포레스트",
              "Bagging: 여러 트리 투표·평균",
              "안정적 / 대규모에서 느림"
            ],
            [
              "XGBoost",
              "Boosting: 앞 트리 오차를 다음 트리가 보완",
              "Level-wise로 균형 확장 → 연산량 큼"
            ],
            [
              "LightGBM",
              "Boosting + Leaf-wise",
              "대용량·고차원에서 빠름"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "XGBoost vs LightGBM (p.6, p.9)",
          "headers": [
            "구분",
            "XGBoost",
            "LightGBM"
          ],
          "rows": [
            [
              "성장 방식",
              "Level-wise: 같은 깊이 전체 분할",
              "Leaf-wise: 손실 감소 최대 리프만 분할"
            ],
            [
              "복잡도 제어",
              "max_depth 중심",
              "num_leaves 중심 (+max_depth)"
            ],
            [
              "분할 탐색",
              "정렬 기반 (히스토그램 옵션)",
              "히스토그램 기본"
            ],
            [
              "샘플링",
              "subsample (무작위)",
              "GOSS (기울기 큰 샘플 중심)"
            ],
            [
              "변수 처리",
              "변수별 개별 탐색",
              "EFB (배타적 변수 묶음)"
            ],
            [
              "범주형",
              "원-핫 인코딩 필요",
              "category 타입 직접 지원"
            ],
            [
              "주의",
              "학습 시간",
              "작은 데이터 과적합 → min_child_samples ↑"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "부스팅 원리는 같고, 차이는 트리를 키우는 방식. XGBoost는 균형 있게, LightGBM은 가장 효과적인 리프부터 (p.6)"
        },
        {
          "type": "warn",
          "text": "불균형 데이터(이상거래 1%)에서 '모두 정상'이라고 해도 정확도 99% → Recall 0%, AUC 0.5. 정확도 단독 평가 금지 (p.7)"
        }
      ]
    },
    {
      "title": "부스팅 계산 원리",
      "blocks": [
        {
          "type": "h",
          "text": "확률을 조금씩 보정 (p.11)"
        },
        {
          "type": "code",
          "code": "잔차 r = y − p          (기울기 g = p − y = −r)\nF_m(x) = F_{m−1}(x) + η · h_m(x)   ← 로짓 점수에 트리 보정값 누적\np = σ(F) = 1 / (1 + e^(−F))       ← 시그모이드로 확률 변환",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "이상거래 1건 (초기 확률 0.01) — p.11",
          "headers": [
            "라운드",
            "잔차(1−p)",
            "보정값",
            "로짓 F",
            "확률 p"
          ],
          "rows": [
            [
              "0 (초기)",
              "-",
              "-",
              "−4.60",
              "0.010"
            ],
            [
              "트리 1",
              "0.990",
              "+1.50",
              "−3.10",
              "0.043"
            ],
            [
              "트리 3",
              "0.870",
              "+1.00",
              "−0.90",
              "0.289"
            ],
            [
              "트리 5",
              "0.550",
              "+0.50",
              "+0.30",
              "0.574 → 0.5 넘어 이상거래(1)"
            ]
          ]
        },
        {
          "type": "h",
          "text": "분할 이득 Gain (p.12)"
        },
        {
          "type": "p",
          "text": "g = 예측 − 정답(오차 방향), G = 그룹 안 g의 합. 점수 = G² ÷ (거래 수 × 0.16). Gain = 왼쪽 점수 + 오른쪽 점수 − 분할 전 점수."
        },
        {
          "type": "p",
          "text": "이상·정상이 깔끔히 갈린 질문 A: 8 + 1 − 2/3 = 8.33 / 섞인 질문 B: 1/3 + 1/3 − 2/3 = 0 → A 선택. 오차 방향이 같은 거래끼리 묶이는 질문이 좋은 분할."
        },
        {
          "type": "h",
          "text": "리프 값과 학습률 (p.13)"
        },
        {
          "type": "p",
          "text": "리프 값 w* = −G ÷ (거래 수 × 0.16). 이상거래 리프 G=−1.6, 2건 → w* = +5.00 → η=0.1을 곱해 +0.50만 반영 → 확률 0.20 → 0.29. 학습률 없이 반영하면 0.97로 한 번에 튐."
        },
        {
          "type": "tip",
          "text": "보정값은 확률에 직접 더하는 값이 아니라 시그모이드 전 점수(로짓)에 더하는 값 (p.13)"
        }
      ]
    },
    {
      "title": "속도의 네 기둥",
      "blocks": [
        {
          "type": "table",
          "caption": "Leaf-wise(성장) + 히스토그램(값) + GOSS(행) + EFB(열) — p.16",
          "headers": [
            "기법",
            "줄이는 것",
            "핵심"
          ],
          "rows": [
            [
              "Leaf-wise",
              "트리 성장 방식",
              "손실 감소가 가장 큰 리프 하나만 추가 분할 (p.10)"
            ],
            [
              "히스토그램",
              "값(분할 후보)",
              "연속값을 최대 255개 구간(bin)으로 → 후보 약 2,000분의 1 (p.14)"
            ],
            [
              "GOSS",
              "행(샘플)",
              "기울기 큰 상위 20% 전부 + 나머지 중 10%만, 작은 쪽 가중치 (1−0.2)/0.1 = 8배 → 100만 건 중 28만 건 사용 (p.15)"
            ],
            [
              "EFB",
              "열(변수)",
              "동시에 1이 되지 않는 더미들을 1·2·3 값으로 한 열에 묶음 → 업종 더미 14개 → 1개 (p.16)"
            ]
          ]
        },
        {
          "type": "p",
          "text": "GOSS가 가능한 이유: 기울기가 큰 샘플은 많이 틀린 샘플이라 정보가 많고, 작은 샘플은 이미 잘 맞혀 일부로 충분. 가중치 8배로 분포 왜곡을 보정 (p.15)."
        },
        {
          "type": "p",
          "text": "히스토그램: 구간별 g·h 합만 저장, 형제 노드 = 부모 − 다른 자식으로 계산 절약. max_bin ↑ → 정밀하지만 느림 (p.14)."
        },
        {
          "type": "h",
          "text": "fit() 내부 (p.36)"
        },
        {
          "type": "p",
          "text": "0. 준비(1회): 변수 구간화(bin), EFB 묶음 → 1. 기울기 g = p − y, h = p(1−p) → 2. GOSS 샘플 선택 → 3. Leaf-wise 분할(num_leaves까지) → 4. F ← F + η·트리, n_estimators번 반복"
        }
      ]
    },
    {
      "title": "하이퍼파라미터",
      "blocks": [
        {
          "type": "table",
          "caption": "LightGBM 주요 하이퍼파라미터 (p.10, p.36, p.44)",
          "headers": [
            "이름",
            "의미",
            "값 고르는 법"
          ],
          "rows": [
            [
              "n_estimators",
              "트리 개수 (기본 100)",
              "많을수록 정밀·느림. 100~1000에서 탐색, early stopping으로 자동 결정"
            ],
            [
              "learning_rate",
              "새 트리 반영 비율·보폭 (기본 0.1)",
              "크면 빠르지만 불안정. 0.01~0.1. 작게 하면 트리 수를 늘려야 함"
            ],
            [
              "num_leaves",
              "트리 1개의 최대 리프 수 (기본 31)",
              "Leaf-wise의 핵심 복잡도 조절. 15~255. 크면 과적합 ↑"
            ],
            [
              "max_depth",
              "최대 깊이 (기본 −1 = 제한 없음)",
              "5~15. 반드시 num_leaves < 2^max_depth"
            ],
            [
              "min_child_samples",
              "리프 최소 샘플 수 (기본 20)",
              "키우면 단순화·과적합 ↓. 10~100. 작은 데이터면 ↑"
            ],
            [
              "subsample · colsample_bytree",
              "행·열 샘플 비율 (기본 1.0)",
              "0.6~1.0. 1보다 작으면 일부만 사용"
            ],
            [
              "lambda_l1 · lambda_l2",
              "L1·L2 벌점 강도 (기본 0)",
              "0~50. 키우면 모델 단순화 → 과적합 억제"
            ],
            [
              "max_bin",
              "히스토그램 구간 수 (기본 255)",
              "키우면 정밀·느림"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "규칙: num_leaves < 2^max_depth (예: 깊이 7 → 리프 128 미만) (p.44)"
        },
        {
          "type": "tip",
          "text": "튜닝 목표 = 점수 최대화가 아니라 검증 AUC가 좋은 '적절한 복잡도' 찾기 (p.44)"
        },
        {
          "type": "code",
          "code": "lgb.LGBMClassifier(num_leaves=31, max_depth=10, lambda_l2=20)   # p.35 과적합 조절 예",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "SWOT 요약 (p.51)",
          "headers": [
            "구분",
            "내용"
          ],
          "rows": [
            [
              "강점",
              "빠른 학습·예측, 표 데이터에서 높은 성능, 변수 중요도 제공"
            ],
            [
              "약점",
              "작은·노이즈 데이터 과적합, 튜닝 값 많음, 설명 어려움"
            ],
            [
              "기회",
              "이상거래·이탈·신용 위험 이진분류, 불균형 + ROC-AUC와 궁합"
            ],
            [
              "위협",
              "정확도만 보면 오판, 시간 누수 시 과대평가, 설명 필수 업무는 로지스틱 회귀"
            ]
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[p.6] LightGBM과 XGBoost의 공통점과 차이점을 가장 정확히 설명한 것은?",
      "choices": [
        "둘 다 부스팅이며, 차이는 트리를 키우는 방식(Level-wise vs Leaf-wise)이다",
        "XGBoost는 배깅, LightGBM은 부스팅이다",
        "둘 다 배깅이며, LightGBM이 트리를 더 많이 만든다",
        "LightGBM은 트리를 독립적으로 학습해 투표한다"
      ],
      "answer": "둘 다 부스팅이며, 차이는 트리를 키우는 방식(Level-wise vs Leaf-wise)이다",
      "explanation": "두 모델 모두 앞 트리의 오류를 다음 트리가 보완하는 부스팅입니다. XGBoost는 같은 깊이의 노드를 균형 있게 확장(Level-wise)하고, LightGBM은 손실 감소가 가장 큰 리프만 집중 확장(Leaf-wise)합니다. 트리를 독립적으로 학습해 투표하는 것은 랜덤포레스트(배깅)입니다.",
      "concept": "부스팅 = 순차적 실수 보완 / 배깅 = 독립 학습 후 투표·평균\nXGBoost: Level-wise · LightGBM: Leaf-wise (p.6)",
      "lang": "python",
      "id": "ML.1-0bf4e1"
    },
    {
      "type": "tf",
      "prompt": "[p.10] Leaf-wise 성장은 적은 트리 수로 손실을 빠르게 줄이지만, 한쪽 가지가 너무 깊어져 과적합될 수 있어 num_leaves·max_depth로 제한한다.",
      "answer": true,
      "explanation": "Leaf-wise는 이득이 큰 리프만 계속 파고들어 한쪽으로 깊어진 트리가 됩니다. 그래서 학습 데이터를 암기할 위험이 있고, num_leaves(리프 수)·max_depth(깊이)·min_child_samples(리프 최소 샘플)로 제한합니다.",
      "concept": "Leaf-wise: 빠른 손실 감소 ↔ 과적합 위험 → 깊이·리프 수 제한 필요 (p.10, p.35)",
      "lang": "python",
      "id": "ML.1-ddb1df"
    },
    {
      "type": "mcq",
      "prompt": "[p.9] XGBoost와 비교했을 때 LightGBM의 '복잡도 제어' 중심 파라미터는?",
      "choices": [
        "num_leaves",
        "n_estimators",
        "learning_rate",
        "subsample"
      ],
      "answer": "num_leaves",
      "explanation": "XGBoost는 max_depth 중심, LightGBM은 Leaf-wise라서 트리 1개가 가질 수 있는 리프 수(num_leaves)가 복잡도를 직접 결정합니다. max_depth는 보조로 함께 씁니다.",
      "concept": "복잡도 제어: XGBoost = max_depth 중심 / LightGBM = num_leaves 중심 (+max_depth) (p.9)",
      "lang": "python",
      "id": "ML.1-71b7a1"
    },
    {
      "type": "mcq",
      "prompt": "[p.7] 이상거래가 1%인 거래 1,000건에서 모든 거래를 '정상'으로 예측하는 모델의 성적표로 옳은 것은?",
      "choices": [
        "정확도 99.0%, Recall 0.0%, AUC 0.5",
        "정확도 1.0%, Recall 100%, AUC 1.0",
        "정확도 99.0%, Recall 99.0%, AUC 0.99",
        "정확도 50%, Recall 0.0%, AUC 0.5"
      ],
      "answer": "정확도 99.0%, Recall 0.0%, AUC 0.5",
      "explanation": "정상 990건은 모두 맞혀 정확도 99%지만, 이상거래 10건은 모두 놓쳐 Recall = TP/(TP+FN) = 0/10 = 0%입니다. 모든 거래에 같은 점수를 주면 순위 구분이 불가능해 AUC는 0.5(무작위 수준)입니다.",
      "concept": "불균형 데이터 = 정확도 단독 평가 금지 → Recall · Precision · F1 · AUC 병행 (p.7)",
      "lang": "python",
      "id": "ML.1-747f59"
    },
    {
      "type": "fill",
      "prompt": "[p.11] 빈칸에 들어갈 함수 이름은? (예측 확률 p를 로짓 점수 F로부터 계산)",
      "code": "F_m = F_{m-1} + eta * h_m      # 로짓 점수에 트리 보정값 누적\np = ____(F_m)                   # 1 / (1 + e^(-F))",
      "answer": "sigmoid",
      "acceptableAnswers": [
        "σ",
        "시그모이드",
        "sig"
      ],
      "explanation": "LightGBM 분류는 log-odds(로짓) 점수 F에 트리 보정값을 누적하고, 시그모이드 1/(1+e^(−F))로 확률을 만듭니다. F=−4.60이면 p=0.010, F=+0.30이면 p=0.574입니다.",
      "concept": "LightGBM 분류 = 로짓 점수 F 예측 → 트리 보정값 누적 → 시그모이드로 확률 변환 (p.11)",
      "lang": "python",
      "id": "ML.1-6970d4"
    },
    {
      "type": "mcq",
      "prompt": "[p.11] 초기 확률 0.01(F=−4.60)인 이상거래에 트리를 추가해 F가 −4.60 → −3.10 → −1.90 → −0.90 → −0.20 → +0.30이 되었다. 처음으로 0.5 기준 이상거래(1)로 분류되는 것은 몇 번째 트리 이후인가?",
      "choices": [
        "트리 3개 후",
        "트리 4개 후",
        "트리 5개 후",
        "트리 6개 후"
      ],
      "answer": "트리 5개 후",
      "explanation": "σ(F)>0.5 ⇔ F>0 입니다. F가 처음 양수(+0.30, p=0.574)가 되는 것은 트리 5개를 더한 뒤입니다. 트리 4개 후 F=−0.20이면 p=0.450으로 아직 정상(0)입니다.",
      "concept": "p = σ(F) > 0.5 ⇔ F > 0. 보정값을 누적할수록 로짓이 커짐 (−4.6 → +0.7) (p.11)",
      "lang": "python",
      "id": "ML.1-cff3fa"
    },
    {
      "type": "tf",
      "prompt": "[p.11] 부스팅에서 잔차(1−p)가 줄어들수록 새 트리의 보정폭도 작아진다.",
      "answer": true,
      "explanation": "p.11 표에서 잔차가 0.990 → 0.957 → 0.870 → 0.711 → 0.550 → 0.426으로 줄면서 보정값도 +1.50 → +1.20 → +1.00 → +0.70 → +0.50 → +0.40으로 작아집니다. 새 트리는 남은 잔차를 맞추도록 학습하기 때문입니다.",
      "concept": "잔차 r = y − p, 새 트리 h_m ≈ 잔차를 맞추는 트리 → 잔차가 줄면 보정폭도 감소 (p.11)",
      "lang": "python",
      "id": "ML.1-4ccb83"
    },
    {
      "type": "mcq",
      "prompt": "[p.12] 거래 6건(이상 2·정상 4), 모두 확률 0.2로 예측 중. 질문 A는 이상거래만(G=−1.6, 2건)/정상거래만(G=+0.8, 4건)으로 나누고, 질문 B는 양쪽 모두 이상·정상이 섞인다(각 G=−0.4, 3건). 점수 = G²÷(거래 수×0.16)일 때 옳은 것은?",
      "choices": [
        "A의 Gain 8.33, B의 Gain 0 → A 선택",
        "A의 Gain 0, B의 Gain 8.33 → B 선택",
        "A·B 모두 Gain 8.33",
        "A의 Gain 2/3, B의 Gain 1/3 → A 선택"
      ],
      "answer": "A의 Gain 8.33, B의 Gain 0 → A 선택",
      "explanation": "분할 전 점수 (−0.8)²÷(6×0.16)=2/3. A: 왼쪽 (−1.6)²÷(2×0.16)=8, 오른쪽 0.8²÷(4×0.16)=1 → 8+1−2/3=8.33. B: 양쪽 (−0.4)²÷(3×0.16)=1/3씩 → 1/3+1/3−2/3=0. Gain이 큰 A를 선택합니다.",
      "concept": "Gain = 왼쪽 점수 + 오른쪽 점수 − 분할 전 점수\n오차 방향이 같은 거래끼리 묶일수록 Gain ↑ (p.12)",
      "lang": "python",
      "id": "ML.1-1ff5bd"
    },
    {
      "type": "tf",
      "prompt": "[p.12] Gain 계산에서 이상거래(y=1)는 확률을 올려야 하므로 g의 합 G가 음수(G<0)가 된다.",
      "answer": true,
      "explanation": "g = 예측 − 정답 입니다. 이상거래는 정답 1, 예측 0.2라 g = 0.2 − 1 = −0.8이고 2건이면 G = −1.6입니다. 정상거래는 g = 0.2 − 0 = +0.2, 4건이면 G = +0.8로 양수입니다.",
      "concept": "g = 예측 − 정답(오차 방향) / 이상거래 G<0(확률 ↑ 필요), 정상거래 G>0(확률 ↓ 필요) (p.12)",
      "lang": "python",
      "id": "ML.1-3207cd"
    },
    {
      "type": "mcq",
      "prompt": "[p.13] 이상거래 리프(G=−1.6, 2건)의 리프 값 w* = −G÷(거래 수×0.16)에 학습률 η=0.1을 적용하면 로짓 보정량은?",
      "choices": [
        "+0.50",
        "+5.00",
        "−0.125",
        "+0.05"
      ],
      "answer": "+0.50",
      "explanation": "w* = −(−1.6)÷(2×0.16) = +5.00, 여기에 η=0.1을 곱하면 +0.50입니다. 초기 확률 0.20(F≈−1.39)에 0.50을 더하면 확률이 약 0.29가 됩니다. 정상 리프는 w*=−1.25, η 적용 후 −0.125 → 확률 0.18.",
      "concept": "리프 값 w* = 보정 방향과 크기 / 학습률 η = 한 번에 반영할 양 (p.13)",
      "lang": "python",
      "id": "ML.1-bd5113"
    },
    {
      "type": "mcq",
      "prompt": "[p.13] p.13 예에서 학습률 없이(η=1) 리프 값 +5.00을 그대로 반영하면 확률 0.20은 약 얼마가 되며, 이것이 뜻하는 바는?",
      "choices": [
        "약 0.97 — 한 번에 크게 고쳐 과하게 튀므로, 학습률로 조금씩 여러 번 수정한다",
        "약 0.29 — 학습률이 없어도 결과는 같다",
        "약 0.18 — 확률이 오히려 내려간다",
        "약 5.20 — 확률에 5를 더한다"
      ],
      "answer": "약 0.97 — 한 번에 크게 고쳐 과하게 튀므로, 학습률로 조금씩 여러 번 수정한다",
      "explanation": "F ≈ −1.39 + 5.00 = 3.61, σ(3.61) ≈ 0.97입니다. 보정값은 확률이 아니라 로짓에 더하므로 5.20 같은 값은 나오지 않습니다. 한 번에 크게 고치지 않고 트리를 추가하며 여러 번 조금씩 수정하는 것이 부스팅의 핵심입니다.",
      "concept": "보정값은 로짓에 더함 → 시그모이드로 확률 변환. η=0.1이면 0.20→0.29, η 없으면 0.20→0.97 (p.13)",
      "lang": "python",
      "id": "ML.1-a33118"
    },
    {
      "type": "mcq",
      "prompt": "[p.14] LightGBM의 '히스토그램 기반 분할'이 줄이는 것은?",
      "choices": [
        "분할 후보가 되는 값의 개수",
        "학습에 쓰는 샘플(행) 수",
        "변수(열) 개수",
        "트리의 개수"
      ],
      "answer": "분할 후보가 되는 값의 개수",
      "explanation": "히스토그램은 연속값을 최대 255개 구간(bin)으로 묶어 '정확한 값' 대신 '구간 요약'으로 분할을 탐색합니다. 서로 다른 금액이 50만 개여도 후보가 약 254개로 줄어듭니다(약 2,000분의 1). 행 축소는 GOSS, 열 축소는 EFB입니다.",
      "concept": "Leaf-wise(성장) + 히스토그램(값) + GOSS(행) + EFB(열) = 속도의 네 기둥 (p.14, p.16)",
      "lang": "python",
      "id": "ML.1-b6f29f"
    },
    {
      "type": "mcq",
      "prompt": "[p.15] GOSS(a=0.2, b=0.1)로 거래 100만 건을 샘플링할 때 실제 사용하는 샘플 수와, 작은 기울기 샘플에 주는 가중치는?",
      "choices": [
        "28만 건, 가중치 8",
        "30만 건, 가중치 10",
        "20만 건, 가중치 1",
        "28만 건, 가중치 0.125"
      ],
      "answer": "28만 건, 가중치 8",
      "explanation": "기울기 상위 20%(20만 건)는 전부, 나머지 80만 건 중 10%(8만 건)만 써서 합계 28만 건(28%)입니다. 작은 기울기 샘플은 적게 뽑은 만큼 (1−a)/b = (1−0.2)/0.1 = 8배 가중치를 줘서 분포 왜곡을 보정합니다.",
      "concept": "GOSS: 큰 기울기 전부 + 작은 기울기 일부, 가중치 (1 − a) / b → 데이터 양 72% 절감 (p.15)",
      "lang": "python",
      "id": "ML.1-b193d1"
    },
    {
      "type": "tf",
      "prompt": "[p.15] GOSS가 기울기가 작은 샘플을 일부만 써도 되는 이유는, 기울기가 작은 샘플은 이미 잘 맞히고 있어 정보가 적기 때문이다.",
      "answer": true,
      "explanation": "큰 기울기 = 많이 틀린 샘플 = 정보가 많음, 작은 기울기 = 이미 잘 맞힘 = 일부로 충분합니다. 이상거래처럼 자주 틀리는 샘플은 거의 항상 유지됩니다.",
      "concept": "GOSS = 학습에 중요한 샘플 중심의 똑똑한 샘플링 (p.15)",
      "lang": "python",
      "id": "ML.1-ffce68"
    },
    {
      "type": "mcq",
      "prompt": "[p.16] EFB(Exclusive Feature Bundling)가 특히 효과적인 데이터는?",
      "choices": [
        "get_dummies 결과처럼 0이 많고, 한 행에 1인 열이 최대 하나인 희소 데이터",
        "모든 열이 연속형이고 결측치가 없는 데이터",
        "행이 매우 적은 작은 데이터",
        "정답 y가 없는 데이터"
      ],
      "answer": "get_dummies 결과처럼 0이 많고, 한 행에 1인 열이 최대 하나인 희소 데이터",
      "explanation": "EFB는 동시에 1이 되지 않는(배타적) 변수들을 1·2·3 같은 값으로 한 열에 기록해 열 수를 줄입니다. 업종 더미 14개가 1개 열이 되어 계산량이 줄고, 업종 구분 정보는 유지됩니다.",
      "concept": "EFB: 서로 배타적인 변수를 한 열로 묶어 변수(열) 수 감소 — 희소 고차원 데이터에서 효과 큼 (p.16)",
      "lang": "python",
      "id": "ML.1-8dd52a"
    },
    {
      "type": "order",
      "prompt": "[p.36] fit()이 내부에서 수행하는 순서대로 놓으세요.",
      "lines": [
        "변수 구간화(bin)·EFB 묶음 준비 (1회)",
        "현재 확률로 기울기 g = p − y, h = p(1−p) 계산",
        "GOSS로 샘플 선택",
        "이득이 최대인 리프부터 분할 (Leaf-wise, num_leaves까지)",
        "F ← F + η·트리 로 예측 갱신 (n_estimators번 반복)"
      ],
      "explanation": "fit() = 히스토그램 준비 후 '기울기 계산 → GOSS → Leaf-wise 성장 → 예측 갱신'을 반복합니다. 준비(0단계)는 한 번만 하고, 1~4단계를 트리 개수만큼 반복합니다.",
      "concept": "fit() = 부스팅 뼈대(XGBoost와 동일) + 속도 기법(구간화 · GOSS · Leaf-wise) (p.36)",
      "lang": "text",
      "id": "ML.1-490168"
    },
    {
      "type": "mcq",
      "prompt": "[p.36] 다음 중 하이퍼파라미터와 fit() 관여 단계의 연결이 틀린 것은?",
      "choices": [
        "max_bin — 1단계 기울기 계산",
        "num_leaves — 3단계 Leaf-wise 분할",
        "min_child_samples — 3단계 Leaf-wise 분할",
        "learning_rate·n_estimators — 4단계 갱신"
      ],
      "answer": "max_bin — 1단계 기울기 계산",
      "explanation": "max_bin(구간 수, 기본 255)은 0단계 '변수 구간화' 준비에 관여합니다. num_leaves(최대 리프 수, 기본 31)·min_child_samples(리프 최소 샘플, 기본 20)는 3단계, learning_rate·n_estimators는 4단계(보폭·반복 횟수)입니다.",
      "concept": "max_bin: 0 / num_leaves·min_child_samples: 3 / learning_rate·n_estimators: 4 (p.36)",
      "lang": "python",
      "id": "ML.1-bf18db"
    },
    {
      "type": "mcq",
      "prompt": "[p.44] max_depth=7로 정했다면 num_leaves로 쓸 수 있는 값은? (규칙에 맞는 것)",
      "choices": [
        "100",
        "128",
        "255",
        "300"
      ],
      "answer": "100",
      "explanation": "규칙은 num_leaves < 2^max_depth 입니다. 2^7 = 128이므로 128 미만이어야 하고, 보기 중 100만 해당합니다. 128은 '미만'이 아니라서 안 됩니다.",
      "concept": "규칙: num_leaves < 2^max_depth (예: 깊이 7 → 리프 128 미만) (p.44)",
      "lang": "python",
      "id": "ML.1-e5d0a9"
    },
    {
      "type": "mcq",
      "prompt": "[p.44] 과적합을 줄이려고 할 때 방향이 '반대'인 조정은?",
      "choices": [
        "num_leaves를 크게 한다",
        "min_child_samples를 크게 한다",
        "lambda_l2를 크게 한다",
        "max_depth를 작게 한다"
      ],
      "answer": "num_leaves를 크게 한다",
      "explanation": "num_leaves·max_depth를 키우면 트리가 복잡해져 과적합이 늘어납니다. min_child_samples(리프 최소 샘플)와 lambda_l1/l2(벌점)를 키우면 모델이 단순해져 과적합이 줄어듭니다.",
      "concept": "복잡도 ↑: num_leaves·max_depth ↑ / 단순화: min_child_samples ↑, lambda_l1·l2 ↑ (p.44)",
      "lang": "python",
      "id": "ML.1-4dfbb3"
    },
    {
      "type": "tf",
      "prompt": "[p.44] max_depth의 기본값 −1은 '깊이 제한 없음'을 뜻한다.",
      "answer": true,
      "explanation": "LightGBM의 max_depth 기본값은 −1이며 깊이에 제한을 두지 않습니다. 대신 num_leaves(기본 31)가 트리 크기를 제한합니다.",
      "concept": "기본값: n_estimators 100, learning_rate 0.1, num_leaves 31, max_depth −1, min_child_samples 20, lambda 0 (p.44)",
      "lang": "python",
      "id": "ML.1-fe5697"
    },
    {
      "type": "mcq",
      "prompt": "[p.44] learning_rate를 0.1에서 0.01로 낮출 때 함께 고려해야 할 것은?",
      "choices": [
        "트리 수(n_estimators)를 늘려야 충분히 학습된다",
        "num_leaves를 반드시 1로 줄여야 한다",
        "학습률과 트리 수는 서로 관계가 없다",
        "max_bin을 0으로 해야 한다"
      ],
      "answer": "트리 수(n_estimators)를 늘려야 충분히 학습된다",
      "explanation": "학습률은 새 트리의 보정 결과를 반영하는 보폭입니다. 보폭을 줄이면 한 번에 조금씩만 고치므로 같은 성능에 도달하려면 트리를 더 많이 쌓아야 합니다. 노트북 Quiz도 (0.1, 100) → (0.05, 500) → (0.01, 1000)으로 함께 바꿔 비교했습니다.",
      "concept": "learning_rate ↓ → 안정적이지만 느림 → n_estimators ↑ 필요 (p.44, 노트북 Quiz)",
      "lang": "python",
      "id": "ML.1-251545"
    },
    {
      "type": "mcq",
      "prompt": "[p.44] 'lambda_l1 = 20'에서 20의 의미로 옳은 것은?",
      "choices": [
        "규제(벌점)의 강도",
        "보정값 그 자체",
        "트리 20개",
        "리프 20개"
      ],
      "answer": "규제(벌점)의 강도",
      "explanation": "lambda_l1(라소)은 작은 보정값을 0으로, lambda_l2(리지)는 큰 보정값을 줄이는 정칙화이고, 0/10/20/30/50 같은 값은 그 벌점의 강도입니다. 클수록 모델이 단순해집니다.",
      "concept": "lambda_l1 = L1 벌점 강도, lambda_l2 = L2 벌점 강도 (기본 0, 탐색 0~50) (p.35, p.44)",
      "lang": "python",
      "id": "ML.1-e6fc1f"
    },
    {
      "type": "mcq",
      "prompt": "[p.51] LightGBM SWOT에서 '위협(Threats)'에 해당하는 것은?",
      "choices": [
        "검증 설계가 부실하면 시간 누수로 성능이 과대평가된다",
        "표 형태 데이터에서 예측 성능이 높다",
        "이상거래·이탈 등 이진분류에 활용할 수 있다",
        "학습·예측 속도가 빠르다"
      ],
      "answer": "검증 설계가 부실하면 시간 누수로 성능이 과대평가된다",
      "explanation": "위협: 정확도만 보면 불균형 성능 오판, 검증 설계 부실 시 과대평가(시간 누수), 데이터에 따라 CatBoost·XGBoost 우세, 설명 필수 업무는 로지스틱 회귀가 적합. 나머지 보기는 강점·기회입니다.",
      "concept": "S: 빠름·높은 성능 / W: 작은 데이터 과적합·튜닝 많음 / O: 불균형 이진분류 / T: 시간 누수·설명 필요 업무 (p.51)",
      "lang": "python",
      "id": "ML.1-5ae6e5"
    },
    {
      "type": "essay",
      "prompt": "[p.16] LightGBM이 XGBoost보다 빠른 이유를 '네 가지 속도 기법'과 각각이 줄이는 대상을 들어 서술하시오.",
      "answer": "LightGBM은 XGBoost와 같은 부스팅 원리를 쓰지만 네 가지 기법으로 계산량을 줄인다. ① Leaf-wise 성장으로 손실 감소가 가장 큰 리프만 분할해 적은 트리로 손실을 빠르게 줄이고, ② 히스토그램으로 연속값을 최대 255개 구간으로 묶어 분할 후보(값)를 줄이며, ③ GOSS로 기울기가 큰 샘플은 모두, 작은 샘플은 일부만 써서 행을 줄이고, ④ EFB로 서로 배타적인 변수를 한 열로 묶어 열을 줄인다.",
      "keywords": [
        "Leaf-wise",
        "히스토그램|histogram",
        "GOSS",
        "EFB",
        "행|샘플",
        "열|변수"
      ],
      "explanation": "네 기둥을 '무엇을 줄이는가'와 짝지어 쓰는 것이 핵심입니다: 성장 방식(Leaf-wise) · 값(히스토그램) · 행(GOSS) · 열(EFB).",
      "concept": "Leaf-wise(성장) + 히스토그램(값) + GOSS(행) + EFB(열) = LightGBM 속도의 네 기둥 (p.16)",
      "lang": "python",
      "id": "ML.1-c544b8"
    },
    {
      "type": "essay",
      "prompt": "[p.35] Leaf-wise 성장의 장점과 단점을 쓰고, 단점을 조절하는 하이퍼파라미터를 2개 이상 제시하시오.",
      "answer": "Leaf-wise는 손실 감소가 가장 큰 리프부터 집중 확장하므로 적은 횟수로 손실을 빠르게 줄이고 대용량 데이터에서 효율적이다. 하지만 한쪽 가지만 깊어져 학습 데이터를 암기하는 과적합 위험이 있다. 이를 num_leaves(최대 리프 수), max_depth(최대 깊이), min_child_samples(리프 최소 샘플 수), lambda_l1·lambda_l2(정칙화)로 제한한다.",
      "keywords": [
        "손실",
        "과적합",
        "num_leaves",
        "max_depth",
        "min_child_samples|lambda"
      ],
      "explanation": "장점(빠른 손실 감소) ↔ 단점(과적합) → 조절 장치(num_leaves·max_depth·min_child_samples·lambda) 순서로 쓰면 됩니다.",
      "concept": "Leaf-wise 과적합 조절: max_depth · num_leaves · min_child_samples · lambda_l1/l2 (p.10, p.35)",
      "lang": "python",
      "id": "ML.1-b18908"
    },
    {
      "type": "essay",
      "prompt": "[p.13] 부스팅에서 학습률(η)을 곱해 보정값을 조금씩 반영하는 이유를 p.13의 예(확률 0.20)를 이용해 설명하시오.",
      "answer": "리프 값은 보정의 방향과 크기를 정하고, 학습률은 한 번에 반영할 양을 정한다. 이상거래 리프의 값 +5.00을 그대로 반영하면 확률이 0.20에서 약 0.97로 한 번에 크게 튄다. η=0.1을 곱해 +0.50만 반영하면 0.29로 조금만 올라가고, 새 트리를 추가하며 여러 번 조금씩 고치기 때문에 과하게 맞추는 것을 막고 안정적으로 학습한다.",
      "keywords": [
        "리프 값|리프값",
        "학습률|η",
        "0.97",
        "0.29",
        "조금씩|여러 번"
      ],
      "explanation": "핵심 수치: 학습률 없이 0.20→0.97, η=0.1이면 0.20→0.29. '로짓에 더한다'까지 쓰면 더 좋습니다.",
      "concept": "리프 값 = 보정 방향·크기 / 학습률 = 한 번에 반영할 양 (p.13)",
      "lang": "python",
      "id": "ML.1-c23974"
    },
    {
      "type": "code",
      "prompt": "[p.10] 리프 최대 31개, 최대 깊이 7, 리프 최소 샘플 20인 LightGBM 분류 모델을 만드세요. (lightgbm은 lgb로 import됨)",
      "answer": "lgb.LGBMClassifier(num_leaves=31, max_depth=7, min_child_samples=20)",
      "blocks": [
        "lgb.LGBMClassifier(",
        "num_leaves=31",
        ",",
        "max_depth=7",
        ",",
        "min_child_samples=20",
        ")"
      ],
      "distractors": [
        "max_leaves=31",
        "min_samples_leaf=20",
        "lgb.LGBMRegressor("
      ],
      "explanation": "Leaf-wise 과적합 조절 3종: num_leaves(최대 리프 수), max_depth(최대 깊이), min_child_samples(리프 최소 샘플 수). sklearn 트리의 min_samples_leaf와 이름이 다르니 주의하세요.",
      "concept": "num_leaves=31 · max_depth=7 · min_child_samples=20 (p.10)",
      "lang": "python",
      "check": "text",
      "id": "ML.1-f4e480"
    },
    {
      "type": "code",
      "prompt": "[p.35] p.35처럼 num_leaves=31, max_depth=10, L2 규제 강도 20인 LightGBM 분류 모델을 만드세요.",
      "answer": "lgb.LGBMClassifier(num_leaves=31, max_depth=10, lambda_l2=20)",
      "acceptableAnswers": [
        "lgb.LGBMClassifier(num_leaves=31, max_depth=10, reg_lambda=20)"
      ],
      "blocks": [
        "lgb.LGBMClassifier(",
        "num_leaves=31",
        ",",
        "max_depth=10",
        ",",
        "lambda_l2=20",
        ")"
      ],
      "distractors": [
        "lambda_l1=20",
        "l2=20",
        "alpha=20"
      ],
      "explanation": "L2 정칙화는 lambda_l2입니다. 31 < 2^10=1024이므로 규칙도 만족합니다.",
      "concept": "과적합 조절: max_depth · num_leaves · lambda_l1/lambda_l2 (p.35)",
      "lang": "python",
      "check": "text",
      "id": "ML.1-f8eac6"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] random_state를 100으로 고정한 기본 LightGBM 분류 모델을 model_1에 저장하세요.",
      "answer": "model_1 = lgb.LGBMClassifier(random_state=100)",
      "acceptableAnswers": [
        "model_1 = lgb.LGBMClassifier(random_state=100, n_jobs=1, verbose=-1)",
        "model_1 = lgb.LGBMClassifier(random_state=100, verbose=-1)"
      ],
      "blocks": [
        "model_1 =",
        "lgb.LGBMClassifier(",
        "random_state=100",
        ")"
      ],
      "distractors": [
        "seed=100",
        "lgb.LGBMRegressor(",
        "model_1 =="
      ],
      "explanation": "노트북 4.1의 기본 모델입니다(노트북은 n_jobs=1, verbose=-1도 함께 지정). random_state는 결과 재현용 고정값입니다.",
      "concept": "기본 모델: lgb.LGBMClassifier(random_state=100) → fit → predict / predict_proba (노트북 4.1)",
      "lang": "python",
      "check": "text",
      "id": "ML.1-1e5a6b"
    },
    {
      "type": "code",
      "prompt": "[노트북 Quiz] 학습률 0.05, 트리 500개, random_state=100인 LightGBM 분류 모델을 만드세요.",
      "answer": "lgb.LGBMClassifier(learning_rate=0.05, n_estimators=500, random_state=100)",
      "blocks": [
        "lgb.LGBMClassifier(",
        "learning_rate=0.05",
        ",",
        "n_estimators=500",
        ",",
        "random_state=100",
        ")"
      ],
      "distractors": [
        "lr=0.05",
        "n_trees=500",
        "num_boost_round=500"
      ],
      "explanation": "sklearn 방식 LGBMClassifier의 트리 개수는 n_estimators, 보폭은 learning_rate입니다. num_boost_round는 lgb.train()에서 쓰는 이름입니다. 노트북 Quiz의 설정 B입니다.",
      "concept": "learning_rate ↓ ↔ n_estimators ↑ (노트북 Quiz B: 0.05, 500)",
      "lang": "python",
      "check": "text",
      "id": "ML.1-e4622a"
    },
    {
      "type": "code",
      "prompt": "[응용] 히스토그램 구간 수를 255로 직접 지정한 LightGBM 분류 모델을 만드세요.",
      "answer": "lgb.LGBMClassifier(max_bin=255)",
      "blocks": [
        "lgb.LGBMClassifier(",
        "max_bin=255",
        ")"
      ],
      "distractors": [
        "bins=255",
        "n_bins=255",
        "max_depth=255"
      ],
      "explanation": "max_bin은 연속값을 묶는 최대 구간 수입니다(기본 255). 키우면 더 정밀하지만 느려집니다.",
      "concept": "max_bin: fit() 0단계 구간화, 기본 255, ↑ 정밀·느림 (p.14, p.36)",
      "lang": "python",
      "check": "text",
      "id": "ML.1-42ce35"
    },
    {
      "type": "code",
      "prompt": "[응용] 행 샘플 비율 0.8, 열 샘플 비율 0.8인 LightGBM 분류 모델을 만드세요.",
      "answer": "lgb.LGBMClassifier(subsample=0.8, colsample_bytree=0.8)",
      "blocks": [
        "lgb.LGBMClassifier(",
        "subsample=0.8",
        ",",
        "colsample_bytree=0.8",
        ")"
      ],
      "distractors": [
        "max_features=0.8",
        "sample=0.8",
        "colsample=0.8"
      ],
      "explanation": "subsample은 각 트리에 쓸 행(데이터) 비율, colsample_bytree는 열(변수) 비율입니다. 1보다 작으면 일부만 사용해 다양성을 주고 과적합을 완화합니다.",
      "concept": "subsample · colsample_bytree: 행·열 샘플 비율 (기본 1.0, 탐색 0.6~1.0) (p.44)",
      "lang": "python",
      "check": "text",
      "id": "ML.1-4c0f65"
    }
  ]
};
