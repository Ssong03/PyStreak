// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)
// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력
export default {
  "id": "MF.2",
  "chapterId": "MF",
  "title": "① LightGBM — 파라미터 빈칸·과적합 판단·XGBoost 비교",
  "note": [
    {
      "title": "교수님 말씀",
      "blocks": [
        {
          "type": "tip",
          "text": "🎙️ 교수님 [11:11] learning_rate, n_estimators, num_leaves, min_child_samples 이런 것들, 그다음 predict_proba 확률 구하는 부분이 빈칸이고, 리프나 트리 수를 변경해서 성능 검사를 하고, 비교해서 쓰고, 과적합 여부를 판단하라고 나오면 그걸 설명하게 돼 있어요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [12:03] Z-score가 있었고, XGBoost랑 LightGBM의 트리 성장 방식이나 차이를 기술할 수 있어야 돼요. 공통점과 차이를 안다는 게 모델의 트리 방식을 설명할 수 있다는 거니까. 핵심 개념을 2~3개 정도 낼 거예요."
        },
        {
          "type": "key",
          "text": "빈칸: learning_rate · n_estimators · num_leaves · min_child_samples · predict_proba\n설정 변경: 리프 수·트리 수 → Train/Test AUC 비교 → 과적합 판단\n서술: Z-score · XGBoost와 공통점·차이 · 트리 성장 방식"
        }
      ]
    },
    {
      "title": "빈칸 파라미터",
      "blocks": [
        {
          "type": "code",
          "code": "model_1 = lgb.LGBMClassifier(\n    learning_rate=0.1,       # 새 트리 결과를 반영하는 비율\n    n_estimators=100,        # 트리 개수\n    num_leaves=31,           # 트리 하나의 최대 리프 수\n    min_child_samples=20,    # 리프 하나에 있어야 할 최소 데이터 수\n    random_state=100, verbose=-1)\nmodel_1.fit(X_train, y_train)\npred_1  = model_1.predict(X_test)              # 0/1 (0.5 기준)\nproba_1 = model_1.predict_proba(X_test)[:, 1]  # 이상거래(1) 확률\nroc_auc_score(y_test, proba_1)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "파라미터 (값은 LightGBM 기본값)",
          "headers": [
            "이름",
            "의미",
            "키우면"
          ],
          "rows": [
            [
              "learning_rate (0.1)",
              "새 트리 보정값을 반영하는 보폭",
              "빠르게 맞추지만 과적합·불안정 / 줄이면 트리를 더 많이"
            ],
            [
              "n_estimators (100)",
              "트리(부스팅 반복) 개수",
              "Train 성능 ↑, 너무 많으면 과적합"
            ],
            [
              "num_leaves (31)",
              "트리 하나의 최대 리프 수 (복잡도 핵심)",
              "더 잘게 나눔 → 과적합 위험"
            ],
            [
              "max_depth (−1 = 제한 없음)",
              "질문을 따라 내려가는 최대 깊이",
              "깊을수록 복잡 / 줄이면 단순"
            ],
            [
              "min_child_samples (20)",
              "리프 하나의 최소 데이터 수",
              "작은 리프 금지 → 과적합 억제"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "(강의) 예시 설정: num_leaves=31 · max_depth=7 · min_child_samples=20. 실습 Quiz 1의 '기본'도 이 값."
        },
        {
          "type": "warn",
          "text": "[:, 1] = 두 번째 열 = 클래스 1(이상거래) 확률. [:, 0]은 정상 확률이라 AUC 계산에 쓰면 반대가 된다."
        }
      ]
    },
    {
      "title": "설정 변경 → 과적합 판단",
      "blocks": [
        {
          "type": "code",
          "code": "quiz_model = lgb.LGBMClassifier(\n    num_leaves=31,         # 기본 31 → ① 63\n    max_depth=7,           # 기본 7  → ② 3\n    min_child_samples=20,  # 기본 20 → ③ 80\n    random_state=100, verbosity=-1)\nquiz_model.fit(X_train, y_train)\nprint('Train AUC:', round(roc_auc_score(y_train, quiz_model.predict_proba(X_train)[:, 1]), 4))\nprint('Test AUC:',  round(roc_auc_score(y_test,  quiz_model.predict_proba(X_test)[:, 1]), 4))",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "해석 기준 (강의 + 보충)",
          "headers": [
            "바꾼 것",
            "모델 변화",
            "예상 결과"
          ],
          "rows": [
            [
              "num_leaves 31 → 63",
              "트리가 더 잘게 나뉨 (복잡)",
              "Train AUC ↑, Train−Test 차이 ↑ → 과적합 위험"
            ],
            [
              "max_depth 7 → 3",
              "질문 단계가 짧아짐 (단순)",
              "Train AUC ↓, 차이 ↓ → 너무 얕으면 과소적합"
            ],
            [
              "min_child_samples 20 → 80",
              "몇 건짜리 작은 리프 금지",
              "차이 ↓ → 과적합 억제"
            ],
            [
              "n_estimators ↑",
              "보정 반복 ↑",
              "Train ↑, 너무 많으면 과적합"
            ],
            [
              "learning_rate ↓",
              "한 번에 조금씩 보정",
              "같은 성능에 트리 더 필요 (n_estimators ↑와 함께)"
            ]
          ]
        },
        {
          "type": "key",
          "text": "과적합 판단 = 같은 지표로 Train vs Test 비교.\nTrain AUC는 높은데 Test AUC가 그만큼 안 따라오면(차이 ↑) → 과적합.\n둘 다 낮으면 → 과소적합."
        },
        {
          "type": "p",
          "text": "받은 9주차 노트북(정답 포함본)에는 실행값이 없다 → 직접 돌려 표를 채우고 위 기준으로 해석."
        }
      ]
    },
    {
      "title": "임계값과 확률",
      "blocks": [
        {
          "type": "code",
          "code": "threshold = 0.5   # → 0.1 (실습 Quiz 7)\nquiz_pred = (proba_1 >= threshold).astype(int)\nprint('Precision:', round(precision_score(y_test, quiz_pred), 4))\nprint('Recall:', round(recall_score(y_test, quiz_pred), 4))\nprint('경보 거래 건수:', quiz_pred.sum())",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "이전 9주차 노트북 실행 결과 (class 1, 버전마다 값은 다를 수 있음)",
          "headers": [
            "임계값",
            "FP",
            "FN",
            "Precision",
            "Recall"
          ],
          "rows": [
            [
              "0.2",
              "837",
              "560",
              "0.63",
              "0.72"
            ],
            [
              "0.5",
              "574",
              "623",
              "0.71",
              "0.69"
            ],
            [
              "0.8",
              "467",
              "732",
              "0.73",
              "0.64"
            ]
          ]
        },
        {
          "type": "list",
          "items": [
            "임계값 ↓ → 더 많이 경보 → FN(놓침) ↓ · FP(오경보) ↑ → Recall ↑ · Precision ↓",
            "임계값을 바꿔도 ROC-AUC는 그대로 — 확률은 그대로이고 0/1 판정만 바뀜",
            "불균형 데이터라 확률이 0.5를 넘기 어려움 → 기본 출력은 확률(predict_proba)"
          ]
        }
      ]
    },
    {
      "title": "XGBoost vs LightGBM · Z-score",
      "blocks": [
        {
          "type": "table",
          "caption": "XGBoost vs LightGBM (강의)",
          "headers": [
            "구분",
            "XGBoost",
            "LightGBM"
          ],
          "rows": [
            [
              "공통점",
              "부스팅 — 앞 트리 오차를 다음 트리가 순차 보완",
              "부스팅 — 같음"
            ],
            [
              "트리 성장",
              "Level-wise: 같은 깊이 전체 분할",
              "Leaf-wise: 손실 감소 최대 리프만 분할"
            ],
            [
              "복잡도 제어",
              "max_depth 중심",
              "num_leaves 중심 (+ max_depth)"
            ],
            [
              "분할 탐색",
              "정렬 기반 (히스토그램 옵션)",
              "히스토그램 기본"
            ],
            [
              "샘플링 / 변수",
              "subsample / 변수별 탐색",
              "GOSS / EFB"
            ],
            [
              "강점",
              "안정적 · 작은 데이터 무난",
              "대용량·고차원에서 빠름"
            ],
            [
              "주의",
              "학습 시간",
              "작은 데이터 과적합 → min_child_samples ↑"
            ]
          ]
        },
        {
          "type": "key",
          "text": "부스팅 원리는 같고, 차이는 트리를 키우는 방식.\nXGBoost는 균형 있게(Level-wise), LightGBM은 가장 효과적인 리프를 먼저(Leaf-wise)."
        },
        {
          "type": "code",
          "code": "Z = (이번 값 − 평소 평균) / 평소 표준편차",
          "lang": "text"
        },
        {
          "type": "code",
          "code": "reference_data = data[data['trans_date_trans_time'] < '2020-01-01'].copy()   # 2019년만 기준 (누수 방지)\namt_info = reference_data.groupby('cc_num')['amt'].agg(['mean','std']).reset_index()\ndata = data.merge(amt_info, on='cc_num', how='left')\ndata['amt_z_score'] = (data['amt'] - data['mean']) / data['std']",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "세 가지 Z-score (강의)",
          "headers": [
            "변수",
            "기준",
            "의미"
          ],
          "rows": [
            [
              "amt_z_score",
              "고객 평소 평균 결제 금액",
              "평소 대비 얼마나 큰 금액인가"
            ],
            [
              "cat_z_score",
              "고객 × 업종 평소 금액",
              "업종 평소 대비 얼마나 큰가"
            ],
            [
              "distance_z_score",
              "고객 평소 결제 거리",
              "평소 반경 밖의 거래인가"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "Z-score가 크다고 반드시 사기는 아님 → 모델이 참고할 단서 (강의)"
        }
      ]
    },
    {
      "title": "보강① 부스팅 학습 흐름과 학습률",
      "blocks": [
        {
          "type": "key",
          "text": "바깥 반복 = 부스팅(트리를 순서대로 쌓음)  /  안쪽 반복 = 트리 하나를 Leaf-wise로 키움\n새 점수 F = 이전 점수 F + 학습률 × (새 트리 출력)"
        },
        {
          "type": "math",
          "tex": "F_m(x)=F_{m-1}(x)+\\eta\\,h_m(x),\\qquad p=\\sigma(F_m)=\\frac{1}{1+e^{-F_m}}"
        },
        {
          "type": "list",
          "items": [
            "① 초기 예측 → ② 오차 g = p − y 계산 → ③ 오차를 줄이는 트리 1개 생성(Gain 최대 리프부터) → ④ 출력 × 학습률을 점수 F에 더함 → ⑤ 새 p로 오차를 다시 계산해 다음 트리",
            "트리 2는 처음 데이터가 아니라 '트리 1이 남긴 오차'를 맞히도록 만든다 = 앞 오차가 뒤 트리에 반영",
            "학습률로 보정값을 일부만 반영하는 것을 shrinkage(축소)라 한다. XGBoost의 eta와 같은 값 — 갱신식도 동일"
          ]
        },
        {
          "type": "table",
          "caption": "이상거래 1건 (초기 p = 0.20, F = −1.39), 트리 1의 리프 값 +5.00",
          "headers": [
            "learning_rate",
            "반영 폭",
            "새 점수 F",
            "새 확률 p"
          ],
          "rows": [
            [
              "1.0",
              "+5.00",
              "3.61",
              "0.97 (한 번에 확 뜀)"
            ],
            [
              "0.1",
              "+0.50",
              "−0.89",
              "0.29 (조금만 이동)"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "강의 표: 초기 0.01 → 트리 1(+1.50) → 트리 2(+1.20) … 트리 5개째에 0.57로 0.5를 넘어 이상거래(1). 잔차가 줄수록 보정폭도 작아진다."
        },
        {
          "type": "warn",
          "text": "보정값은 확률이 아니라 점수(로짓)에 더한다. 시그모이드를 거쳐야 확률이 된다."
        }
      ]
    },
    {
      "title": "보강② g = p − y 와 Gain 직관",
      "blocks": [
        {
          "type": "table",
          "caption": "g의 부호 (현재 p = 0.20, 곡률 h = p(1−p) = 0.16)",
          "headers": [
            "상황",
            "y",
            "g = p − y",
            "뜻"
          ],
          "rows": [
            [
              "이상거래인데 낮게 예측",
              "1",
              "−0.8",
              "g < 0 → 확률을 올려야 함 ↑"
            ],
            [
              "정상거래인데 높게 예측",
              "0",
              "+0.2",
              "g > 0 → 확률을 내려야 함 ↓"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "6건(이상 2·정상 4)을 두 질문으로 나눈 Gain  (그룹 점수 = G² ÷ (거래 수 × 0.16))",
          "headers": [
            "질문",
            "왼쪽 G, 건수",
            "오른쪽 G, 건수",
            "Gain"
          ],
          "rows": [
            [
              "A: 이상 2 | 정상 4",
              "−1.6, 2건 → 8",
              "+0.8, 4건 → 1",
              "8 + 1 − 2/3 = 8.33"
            ],
            [
              "B: (이상1+정상2) | (이상1+정상2)",
              "−0.4, 3건 → 1/3",
              "−0.4, 3건 → 1/3",
              "1/3 + 1/3 − 2/3 = 0"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "리프 값과 확률 변화  w* = −G ÷ (거래 수 × 0.16), 학습률 0.1",
          "headers": [
            "그룹",
            "w*",
            "η·w*",
            "확률"
          ],
          "rows": [
            [
              "왼쪽(이상)",
              "+5.00",
              "+0.50",
              "0.20 → 0.29 ↑"
            ],
            [
              "오른쪽(정상)",
              "−1.25",
              "−0.125",
              "0.20 → 0.18 ↓"
            ]
          ]
        },
        {
          "type": "key",
          "text": "직관: 오차 방향(부호)이 같은 거래끼리 묶으면 G가 커져 Gain ↑, 섞이면 서로 상쇄돼 Gain ≈ 0.\n트리 = Gain이 가장 큰(오차 방향을 깔끔하게 가르는) 질문을 고르는 장치."
        }
      ]
    },
    {
      "title": "보강③ predict_proba(X)[:, 1] 구조",
      "blocks": [
        {
          "type": "code",
          "code": "model_1.predict_proba(X_test)\n# 모양 (샘플 수, 2)\n# [[0.98, 0.02],   ← 1번 거래: [정상(0) 확률, 이상(1) 확률]\n#  [0.31, 0.69],\n#  ...]\nproba_1 = model_1.predict_proba(X_test)[:, 1]   # ':' = 모든 행, 1 = 1번 열 → 이상거래 확률만",
          "lang": "python"
        },
        {
          "type": "list",
          "items": [
            "열 순서는 model.classes_ = [0, 1] — 0번 열 정상, 1번 열 이상거래. 한 행의 합은 1",
            "roc_auc_score(y, 점수)의 '점수'는 양성(1)일 확률이어야 하므로 [:, 1]. [:, 0]을 넣으면 AUC가 뒤집혀 1 − AUC",
            "model_1은 LightGBM 모델 이름이라 components_ 같은 PCA 속성은 없다 (PCA 객체의 속성)"
          ]
        }
      ]
    },
    {
      "title": "보강④ 파라미터 쓰임·효과 한눈에",
      "blocks": [
        {
          "type": "table",
          "caption": "LightGBM",
          "headers": [
            "파라미터",
            "쓰는 때",
            "키우면",
            "줄이면"
          ],
          "rows": [
            [
              "learning_rate",
              "성능·안정성 균형 조절",
              "빠르지만 흔들림·과적합",
              "느리지만 정교 (트리 더 필요)"
            ],
            [
              "n_estimators",
              "보정 반복 횟수",
              "Train ↑, 과하면 과적합",
              "덜 학습(과소적합)"
            ],
            [
              "num_leaves",
              "복잡도 조절 (핵심)",
              "잘게 나뉨 → 과적합 위험",
              "단순 → 과소적합 위험"
            ],
            [
              "max_depth",
              "깊이 상한(안전장치)",
              "복잡",
              "단순·과적합 억제"
            ],
            [
              "min_child_samples",
              "작은 데이터 과적합일 때",
              "작은 리프 금지 → 과적합 억제",
              "작은 리프 허용 → 과적합 위험"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "작은 데이터에서 과적합이면: min_child_samples ↑ · num_leaves ↓ · max_depth ↓ · learning_rate ↓(+ n_estimators ↑)"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[교수님 11:11] '트리 하나가 가질 수 있는 최대 리프 수'를 정하는 파라미터는?",
      "code": "model_1 = lgb.LGBMClassifier(\n    learning_rate=0.1,\n    n_estimators=100,\n    ____=31,\n    min_child_samples=20,\n    random_state=100, verbose=-1)",
      "answer": "num_leaves",
      "explanation": "num_leaves는 Leaf-wise로 자라는 LightGBM의 복잡도를 직접 정하는 핵심 파라미터입니다. 키우면 트리가 더 잘게 나뉘어 과적합 위험이 커집니다.",
      "concept": "num_leaves = 트리 하나의 최대 리프 수 (기본 31)",
      "lang": "python",
      "id": "MF.2-b659e0"
    },
    {
      "type": "fill",
      "prompt": "[교수님 11:11] '리프 하나에 있어야 할 최소 학습 데이터 수'를 정하는 파라미터는?",
      "code": "model_1 = lgb.LGBMClassifier(\n    learning_rate=0.1,\n    n_estimators=100,\n    num_leaves=31,\n    ____=20,\n    random_state=100, verbose=-1)",
      "answer": "min_child_samples",
      "explanation": "데이터 몇 건짜리 작은 리프를 만들지 못하게 막아 과적합을 억제합니다. 강의: 작은 데이터에서 과적합되면 min_child_samples를 키운다.",
      "concept": "min_child_samples = 리프 최소 데이터 수 (기본 20)",
      "lang": "python",
      "id": "MF.2-92f45e"
    },
    {
      "type": "fill",
      "prompt": "[교수님 11:11] '만들 트리(부스팅 반복)의 개수'를 정하는 파라미터는?",
      "code": "model_1 = lgb.LGBMClassifier(\n    learning_rate=0.1,\n    ____=100,\n    num_leaves=31,\n    min_child_samples=20,\n    random_state=100, verbose=-1)",
      "answer": "n_estimators",
      "explanation": "부스팅은 트리를 하나씩 추가하며 오차를 보정합니다. n_estimators는 그 반복 횟수입니다.",
      "concept": "n_estimators = 트리 개수 (기본 100)",
      "lang": "python",
      "id": "MF.2-05d31d"
    },
    {
      "type": "fill",
      "prompt": "[교수님 11:11] '새 트리의 보정 결과를 얼마나 반영할지(보폭)'를 정하는 파라미터는?",
      "code": "model_1 = lgb.LGBMClassifier(\n    ____=0.1,\n    n_estimators=100,\n    num_leaves=31,\n    min_child_samples=20,\n    random_state=100, verbose=-1)",
      "answer": "learning_rate",
      "explanation": "learning_rate가 작으면 한 번에 조금씩만 고치므로 같은 성능에 트리가 더 많이 필요합니다(n_estimators ↑와 함께 조정).",
      "concept": "learning_rate = 새 트리 반영 비율 (기본 0.1)",
      "lang": "python",
      "id": "MF.2-fa7943"
    },
    {
      "type": "fill",
      "prompt": "[교수님 11:11] 이상거래(1)일 확률을 구하는 메서드는?",
      "code": "model_1.fit(X_train, y_train)\nproba_1 = model_1.____(X_test)[:, 1]\nroc_auc_score(y_test, proba_1)",
      "answer": "predict_proba",
      "explanation": "predict_proba는 [정상 확률, 이상거래 확률] 두 열을 돌려줍니다. ROC-AUC는 0/1이 아니라 확률(순위)로 계산합니다.",
      "concept": "predict = 0/1 판정, predict_proba = 클래스별 확률",
      "lang": "python",
      "id": "MF.2-4e72b0"
    },
    {
      "type": "fill",
      "prompt": "[실습] predict_proba 결과에서 이상거래(클래스 1) 확률 열을 고르는 인덱스는?",
      "code": "proba_1 = model_1.predict_proba(X_test)[:, ____]",
      "answer": "1",
      "explanation": "열 0 = 정상(0) 확률, 열 1 = 이상거래(1) 확률. [:, 0]을 쓰면 순위가 뒤집혀 AUC가 1 − AUC가 됩니다.",
      "concept": "[:, 1] = 양성 클래스 확률",
      "lang": "python",
      "id": "MF.2-5042b7"
    },
    {
      "type": "fill",
      "prompt": "[실습] ROC-AUC 계산에 넣을 값은? (변수 이름)",
      "code": "pred_1  = model_1.predict(X_test)\nproba_1 = model_1.predict_proba(X_test)[:, 1]\nroc_auc_score(y_test, ____)",
      "answer": "proba_1",
      "explanation": "AUC는 '이상거래에 정상보다 높은 점수를 주는가'를 보는 순위 지표라 확률이 필요합니다. 0/1인 pred_1을 넣으면 순위 정보가 사라집니다.",
      "concept": "ROC-AUC ← 확률(predict_proba)",
      "lang": "python",
      "id": "MF.2-9daa77"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] 실습 Quiz 1에서 다른 값은 그대로 두고 num_leaves만 31 → 63으로 바꿨다. 예상되는 변화와 해석은?",
      "code": "quiz_model = lgb.LGBMClassifier(\n    num_leaves=31,         # 기본 31 → ① 63\n    max_depth=7,           # 기본 7  → ② 3\n    min_child_samples=20,  # 기본 20 → ③ 80\n    random_state=100, verbosity=-1)\nquiz_model.fit(X_train, y_train)\nprint('Train AUC:', round(roc_auc_score(y_train, quiz_model.predict_proba(X_train)[:, 1]), 4))\nprint('Test AUC:',  round(roc_auc_score(y_test,  quiz_model.predict_proba(X_test)[:, 1]), 4))",
      "choices": [
        "트리가 더 복잡해져 Train AUC가 오르고 Train−Test 차이가 커질 수 있다 → 과적합 위험",
        "트리가 단순해져 Train·Test AUC가 모두 떨어진다 → 과소적합",
        "리프 수는 성능과 무관하다",
        "Test AUC가 반드시 오른다"
      ],
      "answer": "트리가 더 복잡해져 Train AUC가 오르고 Train−Test 차이가 커질 수 있다 → 과적합 위험",
      "explanation": "리프가 많을수록 학습 데이터의 세부 패턴까지 외울 수 있어 Train 점수는 오르지만 새 데이터(Test)에서는 그만큼 오르지 않을 수 있습니다. 차이(gap)가 커지면 과적합으로 판단합니다.",
      "concept": "num_leaves ↑ → 복잡 ↑ → Train ↑ · gap ↑ → 과적합 위험",
      "lang": "python",
      "id": "MF.2-0dc542"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] 실습 Quiz 1에서 max_depth만 7 → 3으로 바꿨다. 예상되는 변화는?",
      "choices": [
        "질문 단계가 짧아져 트리가 단순해지고 Train AUC가 내려가며 차이도 줄어든다 — 너무 얕으면 과소적합",
        "트리가 더 깊어져 과적합된다",
        "Test AUC가 반드시 1.0이 된다",
        "학습 시간이 늘어난다"
      ],
      "answer": "질문 단계가 짧아져 트리가 단순해지고 Train AUC가 내려가며 차이도 줄어든다 — 너무 얕으면 과소적합",
      "explanation": "max_depth는 깊이 상한입니다. 줄이면 표현력이 떨어져 Train 점수가 내려가고 과적합은 줄지만, 지나치면 패턴을 못 배웁니다.",
      "concept": "max_depth ↓ → 단순 → 과적합 ↓ / 과소적합 위험",
      "lang": "python",
      "id": "MF.2-aa29b7"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] 실습 Quiz 1에서 min_child_samples만 20 → 80으로 바꿨다. 이 설정의 목적은?",
      "choices": [
        "리프마다 최소 80건이 필요해져 소수 데이터에 맞춘 작은 리프가 사라진다 → 과적합 억제",
        "리프 수를 80개로 늘린다",
        "트리 개수를 80개로 늘린다",
        "학습률을 높인다"
      ],
      "answer": "리프마다 최소 80건이 필요해져 소수 데이터에 맞춘 작은 리프가 사라진다 → 과적합 억제",
      "explanation": "강의: Leaf-wise는 작은 데이터에서 과적합되기 쉬워 min_child_samples를 키운다. Train−Test 차이가 줄어드는지 확인합니다.",
      "concept": "min_child_samples ↑ → 작은 리프 금지 → 과적합 억제",
      "lang": "python",
      "id": "MF.2-d2e980"
    },
    {
      "type": "mcq",
      "prompt": "[보충] (가상 수치) 두 설정의 결과다. 과적합이 더 의심되는 쪽과 근거는?\nA: Train AUC 0.999 / Test AUC 0.880\nB: Train AUC 0.930 / Test AUC 0.910",
      "choices": [
        "A — Train은 거의 완벽한데 Test가 크게 낮아 차이(0.119)가 크다",
        "B — Train AUC가 더 낮다",
        "둘 다 과적합이 아니다",
        "A — Test AUC가 0.8을 넘었으므로 문제없다"
      ],
      "answer": "A — Train은 거의 완벽한데 Test가 크게 낮아 차이(0.119)가 크다",
      "explanation": "과적합은 점수 자체가 아니라 Train과 Test의 차이로 판단합니다. B는 차이가 0.020으로 작고 Test 점수도 A보다 높아 더 일반화가 잘 됩니다.",
      "concept": "과적합 = Train−Test 차이 ↑ (같은 지표로 비교)",
      "lang": "python",
      "id": "MF.2-ad2efe"
    },
    {
      "type": "mcq",
      "prompt": "[실습] learning_rate를 0.1 → 0.01로 줄이면 함께 조정하는 것이 일반적인 파라미터는?",
      "choices": [
        "n_estimators를 늘린다",
        "num_leaves를 1로 줄인다",
        "min_child_samples를 0으로 한다",
        "random_state를 바꾼다"
      ],
      "answer": "n_estimators를 늘린다",
      "explanation": "보폭을 줄이면 한 번에 조금씩만 고치므로 같은 수준까지 가려면 트리를 더 많이 쌓아야 합니다. 이전 노트북 Quiz도 (0.1, 100) → (0.05, 500) → (0.01, 1000)으로 같이 바꿨습니다.",
      "concept": "learning_rate ↓ ↔ n_estimators ↑",
      "lang": "python",
      "id": "MF.2-a86c69"
    },
    {
      "type": "mcq",
      "prompt": "[이전 노트북 실행 결과] 임계값을 0.5 → 0.2로 낮춘 결과다. 옳은 해석은?",
      "output": "임계값  FP   FN   Precision  Recall\n0.2   837  560  0.63       0.72\n0.5   574  623  0.71       0.69\n0.8   467  732  0.73       0.64",
      "choices": [
        "더 많이 경보해서 FN(놓침)은 줄고 FP(오경보)는 늘어, Recall ↑ · Precision ↓",
        "FN과 FP가 모두 줄어든다",
        "ROC-AUC가 올라간다",
        "Precision이 오르고 Recall이 내려간다"
      ],
      "answer": "더 많이 경보해서 FN(놓침)은 줄고 FP(오경보)는 늘어, Recall ↑ · Precision ↓",
      "explanation": "FN 623 → 560, FP 574 → 837, Recall 0.69 → 0.72, Precision 0.71 → 0.63. 놓친 사기 비용이 크면 임계값을 낮춥니다.",
      "concept": "임계값 ↓ → Recall ↑ Precision ↓",
      "lang": "python",
      "id": "MF.2-4ba367"
    },
    {
      "type": "tf",
      "prompt": "[실습 Quiz 7] 임계값을 0.5에서 0.1로 바꾸면 ROC-AUC도 달라진다.",
      "answer": false,
      "explanation": "ROC-AUC는 모든 임계값에서의 (FPR, TPR)을 이은 곡선의 면적이라 특정 임계값에 의존하지 않습니다. 확률이 그대로면 AUC도 그대로이고, 0/1 판정과 Precision·Recall만 바뀝니다.",
      "concept": "임계값 변경 → 판정만 변화, AUC 불변",
      "lang": "python",
      "id": "MF.2-a23129"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 12:03] XGBoost와 LightGBM의 공통점은?",
      "choices": [
        "둘 다 부스팅 — 앞 트리가 틀린 부분을 다음 트리가 순차적으로 보완한다",
        "둘 다 배깅 — 트리를 독립적으로 만들어 평균한다",
        "둘 다 트리를 하나만 쓴다",
        "둘 다 비지도학습이다"
      ],
      "answer": "둘 다 부스팅 — 앞 트리가 틀린 부분을 다음 트리가 순차적으로 보완한다",
      "explanation": "강의: '둘 다 이전 모델의 오류를 보완하는 부스팅 모델이지만, 트리를 키우는 방식이 다름.' 배깅(평균)은 랜덤포레스트입니다.",
      "concept": "공통점 = 부스팅(순차 보완)",
      "lang": "python",
      "id": "MF.2-81910a"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 12:03] XGBoost와 LightGBM의 트리 성장 방식 차이로 옳은 것은?",
      "choices": [
        "XGBoost는 같은 깊이 노드를 전부 나누는 Level-wise, LightGBM은 손실 감소가 가장 큰 리프만 나누는 Leaf-wise",
        "XGBoost가 Leaf-wise, LightGBM이 Level-wise",
        "둘 다 Level-wise",
        "둘 다 무작위로 분할"
      ],
      "answer": "XGBoost는 같은 깊이 노드를 전부 나누는 Level-wise, LightGBM은 손실 감소가 가장 큰 리프만 나누는 Leaf-wise",
      "explanation": "Level-wise는 균형적·안정적이지만 연산량이 크고, Leaf-wise는 같은 리프 수로 손실을 더 빨리 줄이지만 한쪽으로 깊어져 과적합에 주의해야 합니다.",
      "concept": "Level-wise(균형) vs Leaf-wise(최대 이득 리프 먼저)",
      "lang": "python",
      "id": "MF.2-4ba0d1"
    },
    {
      "type": "tf",
      "prompt": "[강의] LightGBM의 복잡도는 주로 max_depth로 제어하고, XGBoost는 num_leaves로 제어한다.",
      "answer": false,
      "explanation": "반대입니다. 강의 표: XGBoost는 max_depth 중심, LightGBM은 num_leaves 중심(+ max_depth).",
      "concept": "복잡도 제어: XGBoost max_depth / LightGBM num_leaves",
      "lang": "python",
      "id": "MF.2-9c9c21"
    },
    {
      "type": "predict",
      "prompt": "[실습] 다음 코드의 출력은?",
      "code": "example_mean = 50000\nexample_std = 20000\nexample_amount = 110000\nexample_z = (example_amount - example_mean) / example_std\nprint(\"Z-score :\", example_z)",
      "output": "Z-score : 3.0",
      "choices": [
        "Z-score : 3.0",
        "Z-score : 5.5",
        "Z-score : 60000",
        "Z-score : 0.33"
      ],
      "answer": "Z-score : 3.0",
      "explanation": "(110,000 − 50,000) ÷ 20,000 = 3.0. 평소 평균보다 표준편차 3개만큼 큰 결제 → 강한 이상 신호입니다.",
      "concept": "Z = (현재값 − 평균) / 표준편차",
      "lang": "python",
      "id": "MF.2-eaeb11"
    },
    {
      "type": "mcq",
      "prompt": "[실습 3.1] Z-score 기준(고객별 평균·표준편차)을 2019년 거래로만 계산하는 이유는?",
      "choices": [
        "미래 거래 정보가 기준에 섞이는 데이터 누수를 막으려고",
        "2019년 데이터가 더 정확해서",
        "계산 속도를 높이려고",
        "2020년 데이터에 결측이 많아서"
      ],
      "answer": "미래 거래 정보가 기준에 섞이는 데이터 누수를 막으려고",
      "explanation": "테스트 기간 거래까지 평균에 넣으면 예측 시점에는 알 수 없는 정보가 피처에 들어갑니다. 과거 기준만 쓰는 게 실전과 같은 조건입니다.",
      "concept": "기준 계산도 과거 데이터로만 → 누수 방지",
      "lang": "python",
      "id": "MF.2-aff811"
    },
    {
      "type": "fill",
      "prompt": "[실습 3.1] 고객별 평균·표준편차를 구하려면 groupby에 넣을 열은?",
      "code": "amt_info = reference_data.groupby('____')['amt'].agg(['mean','std']).reset_index()",
      "answer": "cc_num",
      "explanation": "cc_num(카드 번호)이 고객을 구분합니다. 업종까지 보려면 groupby(['cc_num','category']) → cat_z_score.",
      "concept": "고객별 기준 = groupby('cc_num')",
      "lang": "python",
      "id": "MF.2-c61338"
    },
    {
      "type": "essay",
      "prompt": "[교수님 12:03] Z-score가 무엇이고, 이상거래 탐지에서 왜 만들었는지 서술하시오.",
      "answer": "Z-score는 (이번 값 − 평소 평균) ÷ 평소 표준편차로, 평소 패턴에서 표준편차 몇 개만큼 벗어났는지를 나타낸다. 같은 금액도 고객마다 의미가 달라서 원본 금액 대신 '고객 평소 대비 얼마나 이례적인가'를 새 변수로 만든다. 고객 전체(amt), 고객×업종(cat), 평소 결제 거리(distance) 세 가지를 만들었고, 기준은 2019년 거래로만 계산해 누수를 막았다. 값이 크다고 반드시 사기는 아니고 모델이 참고할 단서다.",
      "keywords": [
        "평균|표준편차",
        "평소 패턴|벗어난 정도",
        "고객마다|개인 기준",
        "누수|2019"
      ],
      "explanation": "교수님이 LightGBM 핵심 개념으로 가장 먼저 꼽았습니다(12:03).",
      "concept": "Z-score = 개인 기준 대비 이례성",
      "lang": "python",
      "id": "MF.2-99c861"
    },
    {
      "type": "essay",
      "prompt": "[교수님 12:03] XGBoost와 LightGBM의 공통점과 차이를 서술하시오.",
      "answer": "공통점: 둘 다 부스팅 모델로, 앞 트리가 틀린 부분을 다음 트리가 순차적으로 보완하며 결과를 누적한다. 차이: 트리 성장 방식이 다르다. XGBoost는 Level-wise로 같은 깊이의 노드를 균형 있게 모두 분할해 안정적이지만 연산량이 크고 max_depth로 복잡도를 제어한다. LightGBM은 Leaf-wise로 손실 감소가 가장 큰 리프만 골라 분할해 빠르고 효율적이지만 한쪽으로 깊어져 작은 데이터에서 과적합 위험이 있어 num_leaves·max_depth·min_child_samples로 제한한다. LightGBM은 히스토그램·GOSS·EFB로 속도를 더 높인다.",
      "keywords": [
        "부스팅|순차 보완",
        "Level-wise",
        "Leaf-wise",
        "num_leaves|과적합"
      ],
      "explanation": "교수님: '공통점과 차이를 안다는 게 모델의 트리 방식을 설명할 수 있다는 것'(12:03).",
      "concept": "공통점 부스팅 / 차이 성장 방식",
      "lang": "python",
      "id": "MF.2-7657f2"
    },
    {
      "type": "essay",
      "prompt": "[교수님 12:03] LightGBM의 트리 성장 방식(Leaf-wise)과 과적합을 막는 파라미터를 서술하시오.",
      "answer": "Leaf-wise는 지금 있는 리프 중 분할했을 때 손실 감소(Gain)가 가장 큰 리프 하나를 골라 나누는 방식이다. 같은 리프 수로 손실을 빨리 줄이지만 트리가 한쪽으로 깊어질 수 있다. 그래서 num_leaves(리프 수 상한), max_depth(깊이 상한), min_child_samples(리프 최소 데이터 수)로 복잡도를 제한해 과적합을 막는다.",
      "keywords": [
        "손실 감소|Gain",
        "한쪽으로 깊어|불균형",
        "num_leaves",
        "max_depth|min_child_samples"
      ],
      "explanation": "트리 성장 방식은 교수님이 직접 짚은 서술 주제입니다.",
      "concept": "Leaf-wise + 복잡도 제한 3종",
      "lang": "python",
      "id": "MF.2-71e0f2"
    },
    {
      "type": "essay",
      "prompt": "[교수님 11:11] 실습 Quiz 1처럼 num_leaves를 31 → 63으로 바꿨더니 Train AUC는 오르고 Test AUC는 거의 그대로였다고 하자. 마크다운 답안을 쓰시오.",
      "answer": "[결과] num_leaves 63에서 Train AUC는 상승했지만 Test AUC는 거의 변하지 않았다. [비교] Train−Test 차이가 31일 때보다 커졌다. [이유] num_leaves는 트리 하나의 최대 리프 수로, 키우면 트리가 더 잘게 나뉘어 학습 데이터의 세부 패턴까지 맞춘다. 그 패턴이 새 데이터에는 일반화되지 않아 Test는 오르지 않았다. [판단] 과적합 경향이므로 31을 유지하거나 min_child_samples를 키워 억제한다.",
      "keywords": [
        "Train ↑|Train 상승",
        "차이|gap",
        "리프 수|복잡",
        "과적합"
      ],
      "explanation": "교수님이 말한 '리프나 트리 수를 변경 → 비교 → 과적합 여부 판단' 형식 그대로입니다.",
      "concept": "결과 → 비교 → 이유 → 판단",
      "lang": "python",
      "id": "MF.2-cac2ba"
    },
    {
      "type": "mcq",
      "prompt": "[보강] 부스팅 갱신식 F_m = F_{m−1} + η·h_m 에서 η(learning_rate)의 역할로 옳은 것은?",
      "choices": [
        "새 트리가 제안한 보정값을 얼마만큼 반영해 점수 F에 더할지 정하는 비율",
        "트리의 최대 리프 수",
        "트리 한 개의 깊이 상한",
        "학습 데이터에서 뽑는 샘플 비율"
      ],
      "answer": "새 트리가 제안한 보정값을 얼마만큼 반영해 점수 F에 더할지 정하는 비율",
      "explanation": "η가 작으면 한 트리의 영향이 작아 여러 트리가 나눠서 천천히 보정(shrinkage)하므로 안정적이고, 대신 트리가 더 많이 필요합니다. 크면 빠르지만 한 트리의 실수가 크게 반영돼 과적합하기 쉽습니다.",
      "concept": "학습률 = 새 트리 반영 비율(shrinkage)",
      "lang": "python",
      "id": "MF.2-87bd1e"
    },
    {
      "type": "predict",
      "prompt": "[강의 계산] 다음 코드의 출력은? (초기 점수 F = −1.39, 새 트리의 리프 값 +5.0)",
      "code": "F = -1.39\nleaf_value = 5.0\nfor lr in [1.0, 0.1]:\n    print(lr, round(F + lr * leaf_value, 2))",
      "output": "1.0 3.61\n0.1 -0.89",
      "choices": [
        "1.0 3.61\n0.1 -0.89",
        "1.0 5.0\n0.1 0.5",
        "1.0 3.61\n0.1 3.11",
        "1.0 -0.89\n0.1 3.61"
      ],
      "answer": "1.0 3.61\n0.1 -0.89",
      "explanation": "학습률 1.0이면 보정값 +5.0을 전부 반영해 F = 3.61(확률 약 0.97), 0.1이면 +0.5만 반영해 F = −0.89(확률 약 0.29)입니다. 학습률이 작을수록 한 번에 조금씩 움직입니다.",
      "concept": "F_new = F_old + 학습률 × 트리 출력",
      "lang": "python",
      "id": "MF.2-18cca7"
    },
    {
      "type": "fill",
      "prompt": "[보강] 부스팅 갱신식의 빈칸에 들어갈 파라미터 이름은?",
      "code": "F = F + ____ * tree_output      # 새 트리 출력을 일부만 반영해 점수에 더함",
      "answer": "learning_rate",
      "acceptableAnswers": [
        "eta",
        "lr",
        "learning_rate",
        "η"
      ],
      "explanation": "XGBoost에서는 같은 값을 eta(또는 learning_rate)라고 부릅니다. 갱신식은 XGBoost와 LightGBM이 동일합니다.",
      "concept": "learning_rate(η) = 새 트리 반영 비율",
      "lang": "python",
      "id": "MF.2-d27e6c"
    },
    {
      "type": "predict",
      "prompt": "[강의 계산] 다음 코드의 출력은? (현재 예측확률 p = 0.20)",
      "code": "p = 0.20\nfor y in [1, 0]:\n    print(y, round(p - y, 1))",
      "output": "1 -0.8\n0 0.2",
      "choices": [
        "1 -0.8\n0 0.2",
        "1 0.8\n0 -0.2",
        "1 -0.2\n0 0.8",
        "1 0.2\n0 -0.8"
      ],
      "answer": "1 -0.8\n0 0.2",
      "explanation": "g = p − y. 이상거래(y=1)는 0.2 − 1 = −0.8로 g < 0이라 확률을 올려야 하고, 정상거래(y=0)는 0.2 − 0 = +0.2로 g > 0이라 확률을 내려야 합니다. 이상거래를 놓친 쪽의 |g|가 훨씬 큽니다.",
      "concept": "g = p − y: g<0 → 올려야, g>0 → 내려야",
      "lang": "python",
      "id": "MF.2-cc408b"
    },
    {
      "type": "mcq",
      "prompt": "[보강] g = p − y 에서 g < 0 인 거래에 대한 설명으로 옳은 것은?",
      "choices": [
        "실제로는 이상거래(1)인데 예측확률이 낮아, 다음 트리가 확률을 올리는 방향으로 보정한다",
        "실제로는 정상거래인데 예측확률이 높아 확률을 내려야 한다",
        "예측이 완벽히 맞은 거래다",
        "학습에서 제외되는 거래다"
      ],
      "answer": "실제로는 이상거래(1)인데 예측확률이 낮아, 다음 트리가 확률을 올리는 방향으로 보정한다",
      "explanation": "g < 0은 p < y, 즉 부족하게 예측했다는 뜻이라 점수를 올려야 합니다. 반대로 g > 0은 넘치게 예측해 내려야 합니다. |g|가 클수록 많이 틀린 거래입니다.",
      "concept": "g의 부호 = 고칠 방향(반대 부호로 보정)",
      "lang": "python",
      "id": "MF.2-390e9a"
    },
    {
      "type": "predict",
      "prompt": "[강의 계산] 다음 코드의 출력은? (6건: 이상 2·정상 4, 모두 p = 0.20 → 곡률 0.16)",
      "code": "def score(G, n):\n    return G**2 / (n * 0.16)\n\nprint(round(score(-1.6, 2) + score(0.8, 4) - score(-0.8, 6), 2))   # 질문 A\nprint(round(score(-0.4, 3) * 2 - score(-0.8, 6), 2))                 # 질문 B",
      "output": "8.33\n0.0",
      "choices": [
        "8.33\n0.0",
        "9.0\n0.67",
        "8.33\n0.67",
        "0.0\n8.33"
      ],
      "answer": "8.33\n0.0",
      "explanation": "질문 A는 이상(G=−1.6)과 정상(G=+0.8)이 깔끔히 갈려 8 + 1 − 2/3 = 8.33입니다. 질문 B는 양쪽에 이상·정상이 섞여 G가 상쇄돼 1/3 + 1/3 − 2/3 = 0입니다. 그래서 트리는 질문 A를 고릅니다.",
      "concept": "Gain = 왼쪽 점수 + 오른쪽 점수 − 부모 점수",
      "lang": "python",
      "id": "MF.2-5e5408"
    },
    {
      "type": "mcq",
      "prompt": "[강의] 분할 후보 중 Gain이 가장 큰 질문을 고르는 직관으로 옳은 것은?",
      "choices": [
        "오차 방향(g의 부호)이 같은 거래끼리 한 그룹에 모이면 G가 커져 Gain이 크다",
        "그룹의 거래 수가 같을수록 Gain이 크다",
        "이상거래와 정상거래가 섞일수록 Gain이 크다",
        "리프 수가 많을수록 Gain이 크다"
      ],
      "answer": "오차 방향(g의 부호)이 같은 거래끼리 한 그룹에 모이면 G가 커져 Gain이 크다",
      "explanation": "그룹 점수가 G²이라 같은 부호의 g가 더해지면 커지고, 부호가 다른 g가 섞이면 상쇄돼 작아집니다. 같은 방향끼리 묶으면 한 번에 같은 방향으로 보정할 수 있기 때문입니다.",
      "concept": "Gain ↑ = 오차 방향이 같은 것끼리 묶임",
      "lang": "python",
      "id": "MF.2-2c8594"
    },
    {
      "type": "mcq",
      "prompt": "[보강] model_1.predict_proba(X_test)의 반환 모양과 [:, 1]이 가리키는 것은?",
      "choices": [
        "(샘플 수, 2) 배열이고, [:, 1]은 모든 거래의 이상거래(1) 확률이다",
        "(샘플 수,) 배열이고, [:, 1]은 두 번째 거래의 확률이다",
        "(2, 샘플 수) 배열이고, [:, 1]은 정상 확률이다",
        "0/1 판정값 배열이다"
      ],
      "answer": "(샘플 수, 2) 배열이고, [:, 1]은 모든 거래의 이상거래(1) 확률이다",
      "explanation": "열 0은 정상(0) 확률, 열 1은 이상거래(1) 확률이고 한 행의 합은 1입니다. ':'는 모든 행, 1은 1번 열을 뜻합니다.",
      "concept": "predict_proba = (n, 2) → [:, 1] = 양성 확률",
      "lang": "python",
      "id": "MF.2-93c45e"
    },
    {
      "type": "tf",
      "prompt": "[보강] LightGBM의 Leaf-wise는 첫 번째 트리는 일반 방식으로 만들고 두 번째 트리부터 적용한다.",
      "answer": false,
      "explanation": "Leaf-wise는 트리 하나를 키우는 방법이라 모든 트리에 똑같이 적용됩니다. 트리들을 순서대로 쌓는 것은 부스팅이고, 각 트리 안에서 Gain이 최대인 리프부터 쪼개는 것이 Leaf-wise입니다.",
      "concept": "바깥 = 부스팅(트리 쌓기) / 안쪽 = Leaf-wise(트리 하나 키우기)",
      "lang": "python",
      "id": "MF.2-ce4b4d"
    },
    {
      "type": "mcq",
      "prompt": "[보강] XGBoost와 LightGBM의 갱신식(F_m = F_{m−1} + η·h_m)에 대한 설명으로 옳은 것은?",
      "choices": [
        "둘 다 같은 부스팅 갱신식을 쓰고, 차이는 h_m(트리)을 만드는 방식(Level-wise vs Leaf-wise 등)이다",
        "XGBoost만 학습률을 쓴다",
        "LightGBM은 이전 트리를 쓰지 않는다",
        "둘의 갱신식은 완전히 다르다"
      ],
      "answer": "둘 다 같은 부스팅 갱신식을 쓰고, 차이는 h_m(트리)을 만드는 방식(Level-wise vs Leaf-wise 등)이다",
      "explanation": "둘 다 기울기·곡률(g, h)로 트리를 만들고 η를 곱해 누적합니다. 학습률 이름만 XGBoost eta / LightGBM learning_rate입니다. 차이는 트리를 키우는 방식과 속도 기법(히스토그램·GOSS·EFB)입니다.",
      "concept": "공통 = 부스팅 갱신식 / 차이 = 트리 성장 방식",
      "lang": "python",
      "id": "MF.2-9a0ed4"
    },
    {
      "type": "mcq",
      "prompt": "[강의] 작은 데이터에서 LightGBM이 과적합될 때 조정 방향으로 알맞은 것은?",
      "choices": [
        "min_child_samples ↑, num_leaves ↓, max_depth ↓ 로 트리를 단순하게 제한한다",
        "num_leaves ↑, min_child_samples ↓ 로 더 복잡하게 만든다",
        "n_estimators를 1로 줄인다",
        "learning_rate를 1.0으로 올린다"
      ],
      "answer": "min_child_samples ↑, num_leaves ↓, max_depth ↓ 로 트리를 단순하게 제한한다",
      "explanation": "Leaf-wise는 한쪽으로 깊어져 작은 데이터에서 과적합되기 쉽습니다. 작은 리프를 금지하고 리프 수·깊이를 줄이면 Train−Test 차이가 줄어듭니다.",
      "concept": "과적합 억제 = 복잡도 제한(leaves·depth·min_child_samples)",
      "lang": "python",
      "id": "MF.2-dffd23"
    },
    {
      "type": "mcq",
      "prompt": "[보강] 거래가 1건뿐인 (고객, 업종) 그룹에 agg(['mean','std'])를 적용하면 std 값은?",
      "choices": [
        "NaN (표본이 1개면 표준편차를 계산할 수 없다)",
        "0",
        "그 거래의 금액",
        "1"
      ],
      "answer": "NaN (표본이 1개면 표준편차를 계산할 수 없다)",
      "explanation": "표본 표준편차는 n − 1로 나누므로 거래가 1건이면 정의되지 않아 NaN이고, 그 거래의 Z-score도 NaN이 됩니다.",
      "concept": "groupby+agg: 1건 그룹 std = NaN",
      "lang": "python",
      "id": "MF.2-3eea87"
    },
    {
      "type": "fill",
      "prompt": "[실습 3.1] 고객 × 업종별 평균·표준편차 표를 만드는 groupby의 빈칸은? (cat_z_score용)",
      "code": "amt_info = reference_data.groupby(['cc_num', '____'])['amt'].agg(['mean', 'std']).reset_index()",
      "answer": "category",
      "explanation": "groupby에 열 두 개를 리스트로 주면 (고객, 업종)이 같은 행끼리 묶입니다. 이후 merge도 on=['cc_num', 'category']로 해야 합니다. 고객별 amt_z_score는 'cc_num' 하나만 줍니다.",
      "concept": "groupby 기준 열 = Z-score 기준 단위",
      "lang": "python",
      "id": "MF.2-379a5d"
    },
    {
      "type": "essay",
      "prompt": "[보강] 부스팅이 어떻게 학습되는지 학습률과 함께 서술하시오. (LightGBM 분류)",
      "answer": "먼저 모든 거래에 같은 초기 점수를 주고, 현재 확률로 오차 g = p − y를 계산한다. 오차 방향이 같은 거래끼리 묶이도록 Gain이 가장 큰 리프부터 나누는 Leaf-wise 트리를 하나 만들고, 그 트리의 출력에 학습률 η를 곱해 기존 점수에 더한다(F_m = F_{m−1} + η·h_m). 새 확률로 오차를 다시 계산해 다음 트리가 그 오차를 보완하며, 이를 n_estimators번 반복한 뒤 점수를 시그모이드로 확률로 바꾼다. 학습률이 작으면 한 번에 조금씩만 반영해 안정적이지만 더 많은 트리가 필요하고, 크면 빠르지만 흔들리거나 과적합하기 쉽다.",
      "keywords": [
        "오차|g|잔차",
        "학습률|η",
        "누적|순차|F_m",
        "Leaf-wise|Gain",
        "n_estimators|트리 개수",
        "시그모이드|확률"
      ],
      "explanation": "XGBoost와 공통점(부스팅 원리)을 묻는 서술의 뼈대가 됩니다.",
      "concept": "초기값 → 오차 → 트리 → η 반영 → 반복",
      "lang": "python",
      "id": "MF.2-158d29"
    },
    {
      "type": "code",
      "prompt": "이상거래(1) 확률을 proba에 저장하는 한 줄을 입력하시오. (모델 이름 model, 입력 X_test)",
      "answer": "proba = model.predict_proba(X_test)[:, 1]",
      "blocks": [
        "proba =",
        "model.predict_proba(",
        "X_test",
        ")",
        "[:, 1]"
      ],
      "distractors": [
        "model.predict(",
        "[:, 0]",
        "model.fit("
      ],
      "explanation": "predict_proba의 두 번째 열이 클래스 1 확률입니다.",
      "concept": "predict_proba(...)[:, 1]",
      "lang": "python",
      "check": "text",
      "id": "MF.2-f0b54f"
    },
    {
      "type": "code",
      "prompt": "리프 수만 63으로 바꾼 LightGBM 분류기를 만드는 한 줄을 입력하시오. (max_depth=7, min_child_samples=20, random_state=100 유지, 변수 이름 quiz_model)",
      "answer": "quiz_model = lgb.LGBMClassifier(num_leaves=63, max_depth=7, min_child_samples=20, random_state=100)",
      "blocks": [
        "quiz_model =",
        "lgb.LGBMClassifier(",
        "num_leaves=63",
        ",",
        "max_depth=7",
        ",",
        "min_child_samples=20",
        ",",
        "random_state=100",
        ")"
      ],
      "distractors": [
        "n_leaves=63",
        "max_leaves=63",
        "lgb.LGBMRegressor("
      ],
      "explanation": "실습 Quiz 1 ①번 설정입니다. 키워드 인자 순서는 달라도 정답 처리됩니다.",
      "concept": "LGBMClassifier(num_leaves=...)",
      "lang": "python",
      "check": "text",
      "id": "MF.2-0a350b"
    },
    {
      "type": "code",
      "prompt": "Z-score용 기준표를 만드는 한 줄을 입력하시오. (reference_data를 고객 cc_num별로 묶어 amt의 평균·표준편차를 구하고 인덱스 해제, 변수 이름 amt_info)",
      "answer": "amt_info = reference_data.groupby('cc_num')['amt'].agg(['mean', 'std']).reset_index()",
      "blocks": [
        "amt_info =",
        "reference_data.groupby(",
        "'cc_num'",
        ")",
        "['amt'].agg(['mean', 'std']).reset_index()"
      ],
      "distractors": [
        "groupby('amt')",
        ".mean()",
        ".reset_index"
      ],
      "explanation": "groupby → 열 선택 → agg → reset_index 순서입니다. reset_index로 cc_num을 일반 열로 되돌려야 merge할 수 있습니다.",
      "concept": "groupby().agg().reset_index()",
      "lang": "python",
      "check": "text",
      "id": "MF.2-a058a5"
    }
  ]
};
