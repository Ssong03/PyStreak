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
    }
  ]
};
