// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)
// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력
export default {
  "id": "MF.7",
  "chapterId": "MF",
  "title": "⑥ 프로젝트② 안전운전자 — ROC-AUC·Gini·임계값·혼동행렬·stratify",
  "note": [
    {
      "title": "교수님 말씀",
      "blocks": [
        {
          "type": "tip",
          "text": "🎙️ 교수님 [21:52] 안전운전자 예측에서는 청구 확률로 구하는 거였기 때문에 ROC-AUC랑 Normalized Gini, 그 2개를 사용하는 게 있었고."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [22:27] 0, 1보다는 확률을 세우는 게 중요하기 때문에 혼동행렬이랑 확률로 판단하는 거랑, stratify=y 유지해서 검사하는 것도 최종적으로 한 번 더 검토했어요. 0.5로 임계값이 정해지면 밑에 값을 하나도 못 찾죠."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [23:12] 지니계수로 판단하기 위해서는 ROC-AUC 그래프를 그려서 Normalized를 확인하는 거. 데이터가 엄청 불균형하기 때문에 재현율(?) 같은 걸 찾기 위해 혼동행렬의 4개 값으로 확인하는 거. 그렇지 않으면 아무것도 못 찾아요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [24:07] 앞에서 배운 모델들을 학습하기 때문에 코드 빈칸은 많지 않을 것 같아요. 차라리 개념 서술을 여러 개 내는 게 도움이 될 것 같아요."
        },
        {
          "type": "key",
          "text": "ROC-AUC · Normalized Gini(= 2×AUC − 1) · 확률로 판단 · 임계값 0.5 문제 · 혼동행렬 4값 · 재현율 · stratify=y\n→ 개념 서술 위주"
        }
      ]
    },
    {
      "title": "데이터·전처리",
      "blocks": [
        {
          "type": "list",
          "items": [
            "한 행 = 보험 계약자 1명, 입력 57개, target = 다음 해 보험 청구(1)/미청구(0)",
            "청구자가 극소수인 불균형 이진분류 → 모두 0으로 찍어도 정확도가 높게 나옴(정확도 착시)",
            "결측은 −1 코드 → 행별 결측 개수 missing_count 생성 후 NaN으로 바꿈",
            "수치형: Train 중앙값으로 대체 / 범주형(_cat): −99로 구분 후 원-핫",
            "분할: stratify=y로 청구자 비율 유지, 모든 후보 모델에 같은 검증셋"
          ]
        },
        {
          "type": "code",
          "code": "def prepare_features(df):\n    out = df[raw_cols].copy()\n    out['missing_count'] = (out == -1).sum(axis=1)\n    return out.replace(-1, np.nan)\n\nX_train, X_valid, y_train, y_valid = train_test_split(\n    X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y)",
          "lang": "python"
        },
        {
          "type": "code",
          "code": "cat_steps = [('fill', SimpleImputer(strategy='constant', fill_value=-99)),\n             ('oh', OneHotEncoder(handle_unknown='ignore'))]\nColumnTransformer([('num', SimpleImputer(strategy='median'), num),\n                   ('cat', Pipeline(cat_steps), cat)])",
          "lang": "python"
        }
      ]
    },
    {
      "title": "평가: ROC-AUC · Gini",
      "blocks": [
        {
          "type": "code",
          "code": "def evaluate_model(name, model, X_tr, X_va, y_tr, y_va):\n    model.fit(X_tr, y_tr)\n    pred = model.predict_proba(X_va)[:, 1]          # 청구 확률\n    auc = roc_auc_score(y_va, pred)\n    print(f'{name}: AUC={auc:.4f}, Gini={2*auc-1:.4f}')\n    return auc, pred, model",
          "lang": "python"
        },
        {
          "type": "list",
          "items": [
            "ROC 곡선: 임계값을 바꿔 가며 (FPR, TPR)을 찍어 이은 선. 대각선 = 무작위(AUC 0.5)",
            "ROC-AUC: 청구자에게 미청구자보다 높은 확률을 줄 확률 = 순위 성능, 임계값과 무관",
            "Normalized Gini = 2 × AUC − 1 → AUC 0.5면 0, 1이면 1 (대회 평가 지표)",
            "과적합 확인: 같은 모델의 Train AUC − Valid AUC 차이"
          ]
        },
        {
          "type": "code",
          "code": "p_ens = 0.5*claim_prob + 0.5*p_xgb          # 0/1이 아니라 '확률'을 평균\nauc_ens = roc_auc_score(y_valid, p_ens)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "모델 흐름 (실습)",
          "headers": [
            "단계",
            "모델",
            "역할"
          ],
          "rows": [
            [
              "기준",
              "LogisticRegression (+ StandardScaler)",
              "비교 출발점"
            ],
            [
              "후보",
              "LightGBM · XGBoost",
              "트리 부스팅"
            ],
            [
              "앙상블",
              "두 확률 평균",
              "순위 안정화 시도 → 검증 AUC로 채택"
            ]
          ]
        }
      ]
    },
    {
      "title": "임계값 · 혼동행렬",
      "blocks": [
        {
          "type": "code",
          "code": "threshold = 0.50       # → 0.10 (실습 Quiz 1)\npred_label = (claim_prob >= threshold).astype(int)\nprint('청구 예측 건수:', pred_label.sum())\nprint('정밀도:', round(precision_score(y_valid, pred_label, zero_division=0), 4))\nprint('재현율:', round(recall_score(y_valid, pred_label, zero_division=0), 4))\nmatrix = confusion_matrix(y_valid, pred_label, labels=[0, 1])",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "혼동행렬 (행 = 실제, 열 = 예측)",
          "headers": [
            "",
            "예측 0 (미청구)",
            "예측 1 (청구)"
          ],
          "rows": [
            [
              "실제 0",
              "TN",
              "FP (오경보)"
            ],
            [
              "실제 1",
              "FN (놓침)",
              "TP"
            ]
          ]
        },
        {
          "type": "list",
          "items": [
            "재현율 = TP ÷ (TP + FN): 실제 청구자 중 찾아낸 비율",
            "정밀도 = TP ÷ (TP + FP): 청구로 예측한 것 중 맞은 비율",
            "청구 확률이 거의 다 0.5 아래 → 0.5 기준이면 청구 예측 (거의) 0건 → 재현율 0 → '아무것도 못 찾음'",
            "임계값 ↓(0.1) → 청구 예측 ↑ → 재현율 ↑ · 정밀도 ↓. AUC·Gini는 그대로"
          ]
        },
        {
          "type": "warn",
          "text": "받은 노트북에는 실행값이 없다 → Quiz 1 표(0.50 / 0.10의 건수·정밀도·재현율)는 직접 돌려 채우기."
        }
      ]
    },
    {
      "title": "보강① ROC 곡선과 AUC 정의",
      "blocks": [
        {
          "type": "table",
          "caption": "ROC 곡선 = 임계값을 1 → 0으로 바꿔 가며 (FPR, TPR) 점을 이은 곡선",
          "headers": [
            "축",
            "식",
            "뜻"
          ],
          "rows": [
            [
              "세로 TPR (= 재현율)",
              "TP ÷ (TP + FN)",
              "실제 청구자 중 잡아낸 비율"
            ],
            [
              "가로 FPR",
              "FP ÷ (FP + TN)",
              "실제 미청구자 중 잘못 경보한 비율"
            ]
          ]
        },
        {
          "type": "key",
          "text": "AUC = ROC 곡선 아래 면적. 의미: 청구자 한 명과 미청구자 한 명을 무작위로 뽑았을 때 청구자에게 더 높은 확률을 줄 확률.\n0.5 = 무작위(대각선), 1.0 = 완벽. Normalized Gini = 2 × AUC − 1."
        },
        {
          "type": "list",
          "items": [
            "임계값에 의존하지 않는다 (모든 임계값의 성능을 요약) → 0.5로 자르면 아무도 못 찾는 문제와 무관",
            "TPR·FPR은 각자 자기 클래스 안의 비율이라 불균형(청구자 극소수)에도 둔감",
            "한계: 순위만 본다 — 확률 값 자체의 정확도나 특정 임계값의 정밀도는 알려 주지 않음 → 혼동행렬·재현율·정밀도를 함께 본다"
          ]
        },
        {
          "type": "code",
          "code": "fpr, tpr, thresholds = roc_curve(y_valid, claim_prob)   # ROC 곡선 좌표\nplt.plot(fpr, tpr); plt.plot([0, 1], [0, 1], '--')              # 대각선 = 무작위\nauc = roc_auc_score(y_valid, claim_prob)\ngini = 2 * auc - 1",
          "lang": "python"
        }
      ]
    },
    {
      "title": "보강② 혼동행렬 숫자 계산 — 정확도 착시",
      "blocks": [
        {
          "type": "table",
          "caption": "TN 9500 · FP 400 · FN 80 · TP 20 (청구자 100명 / 10,000명)",
          "headers": [
            "지표",
            "식",
            "값"
          ],
          "rows": [
            [
              "재현율",
              "20 ÷ (20 + 80)",
              "0.200"
            ],
            [
              "정밀도",
              "20 ÷ (20 + 400)",
              "0.048"
            ],
            [
              "FPR",
              "400 ÷ (400 + 9500)",
              "0.040"
            ],
            [
              "정확도",
              "(20 + 9500) ÷ 10,000",
              "0.952"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "정확도 95.2%인데 청구자는 20%밖에 못 찾았다 → 불균형에서 정확도는 착시."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[교수님 22:27] 학습·검증으로 나눌 때 청구자 비율을 똑같이 유지하는 인자는?",
      "code": "X_train, X_valid, y_train, y_valid = train_test_split(\n    X, y, test_size=0.2, random_state=100, ____=y)",
      "answer": "stratify",
      "explanation": "청구자가 극소수라 무작위로 나누면 한쪽에 몰릴 수 있습니다. stratify=y는 원본 비율을 두 세트에 유지합니다.",
      "concept": "stratify=y = 클래스 비율 유지",
      "lang": "python",
      "id": "MF.7-7c035b"
    },
    {
      "type": "fill",
      "prompt": "[교수님 22:27] 청구 확률을 구하는 메서드는?",
      "code": "pred = model.____(X_va)[:, 1]",
      "answer": "predict_proba",
      "explanation": "0/1 판정이 아니라 확률이 있어야 순위(AUC)를 매기고 임계값을 조절할 수 있습니다.",
      "concept": "확률 = predict_proba",
      "lang": "python",
      "id": "MF.7-95bf60"
    },
    {
      "type": "fill",
      "prompt": "[교수님 21:52] ROC-AUC를 계산하는 함수는?",
      "code": "auc = ____(y_va, pred)",
      "answer": "roc_auc_score",
      "explanation": "roc_auc_score(실제 정답, 확률). 정확도와 달리 임계값과 무관한 순위 지표입니다.",
      "concept": "roc_auc_score(y, proba)",
      "lang": "python",
      "id": "MF.7-5118a4"
    },
    {
      "type": "fill",
      "prompt": "[교수님 21:52] Normalized Gini를 AUC로 바꾸는 식의 빈칸 숫자는?",
      "code": "gini = ____ * auc - 1",
      "answer": "2",
      "explanation": "Gini = 2 × AUC − 1. AUC 0.5(무작위) → 0, AUC 1(완벽) → 1.",
      "concept": "Gini = 2AUC − 1",
      "lang": "python",
      "id": "MF.7-afba09"
    },
    {
      "type": "fill",
      "prompt": "[교수님 23:12] 실제값과 0/1 예측으로 혼동행렬을 만드는 함수는?",
      "code": "matrix = ____(y_valid, pred_label, labels=[0, 1])",
      "answer": "confusion_matrix",
      "explanation": "결과는 [[TN, FP], [FN, TP]] 2×2 배열입니다.",
      "concept": "confusion_matrix(y, pred)",
      "lang": "python",
      "id": "MF.7-c2d88e"
    },
    {
      "type": "fill",
      "prompt": "[실습 4절] 결측 코드 −1을 결측값으로 바꾸는 빈칸은?",
      "code": "out['missing_count'] = (out == -1).sum(axis=1)\nreturn out.replace(-1, np.____)",
      "answer": "nan",
      "explanation": "−1을 NaN으로 바꿔야 SimpleImputer가 결측으로 인식합니다. 그 전에 행별 결측 개수를 missing_count로 남겨 둡니다.",
      "concept": "−1 → np.nan",
      "lang": "python",
      "id": "MF.7-c9ed9c"
    },
    {
      "type": "fill",
      "prompt": "[실습 6절] 수치형 결측을 Train 중앙값으로 채우는 전략 이름은?",
      "code": "('num', SimpleImputer(strategy='____'), num)",
      "answer": "median",
      "explanation": "중앙값은 이상치에 덜 흔들립니다. 파이프라인 안에서 Train에서만 fit되므로 누수가 없습니다.",
      "concept": "SimpleImputer(strategy='median')",
      "lang": "python",
      "id": "MF.7-79fbe5"
    },
    {
      "type": "predict",
      "prompt": "[계산] 다음 코드의 출력은?",
      "code": "auc = 0.64\nprint(round(2 * auc - 1, 2))",
      "output": "0.28",
      "choices": [
        "0.28",
        "0.64",
        "1.28",
        "0.32"
      ],
      "answer": "0.28",
      "explanation": "Gini = 2 × 0.64 − 1 = 0.28. 무작위(0)보다 0.28만큼 낫다는 뜻입니다.",
      "concept": "Gini = 2AUC − 1",
      "lang": "python",
      "id": "MF.7-fd4463"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 21:52] 안전운전자 예측에서 정확도 대신 ROC-AUC·Normalized Gini로 평가하는 이유는?",
      "choices": [
        "청구자가 극소수인 불균형 데이터라 전부 미청구로 찍어도 정확도가 높고, 목표는 청구 가능성의 순위이기 때문",
        "정확도는 계산할 수 없어서",
        "AUC가 항상 정확도보다 높게 나와서",
        "회귀 문제라서"
      ],
      "answer": "청구자가 극소수인 불균형 데이터라 전부 미청구로 찍어도 정확도가 높고, 목표는 청구 가능성의 순위이기 때문",
      "explanation": "실습 3.1의 '모두 0 예측 정확도'가 바로 정확도 착시를 보여 줍니다. AUC·Gini는 임계값과 무관하게 순위를 봅니다.",
      "concept": "불균형 + 순위 → AUC·Gini",
      "lang": "python",
      "id": "MF.7-76f2f4"
    },
    {
      "type": "mcq",
      "prompt": "[실습] AUC가 0.5인 모델의 Normalized Gini와 그 의미는?",
      "choices": [
        "0 — 무작위로 찍는 것과 같다",
        "0.5 — 절반 정도 맞힌다",
        "1 — 완벽하다",
        "−1 — 정반대로 맞힌다"
      ],
      "answer": "0 — 무작위로 찍는 것과 같다",
      "explanation": "2 × 0.5 − 1 = 0. ROC 곡선이 대각선과 겹치는 경우입니다.",
      "concept": "AUC 0.5 ↔ Gini 0",
      "lang": "python",
      "id": "MF.7-42cd7c"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 22:27] 임계값 0.5로 0/1을 판정하면 청구자를 거의 하나도 못 찾는 이유는?",
      "choices": [
        "청구자가 극소수라 모델이 내는 청구 확률이 대부분 0.5보다 작아, 거의 전부 0으로 판정되기 때문",
        "모델이 학습을 안 해서",
        "0.5가 너무 낮은 기준이라서",
        "AUC가 0.5라서"
      ],
      "answer": "청구자가 극소수라 모델이 내는 청구 확률이 대부분 0.5보다 작아, 거의 전부 0으로 판정되기 때문",
      "explanation": "교수님: '0.5로 임계값이 정해지면 밑에 값을 하나도 못 찾죠.' 그래서 확률로 순위를 보고, 임계값을 낮춰 혼동행렬로 확인합니다.",
      "concept": "불균형 → 확률이 0.5 미만 → TP 0",
      "lang": "python",
      "id": "MF.7-69976e"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] 임계값을 0.50 → 0.10으로 낮추면?",
      "choices": [
        "청구 예측 건수가 늘어 재현율은 오르고, 오경보(FP)도 늘어 정밀도는 내려간다",
        "재현율과 정밀도가 모두 오른다",
        "ROC-AUC가 오른다",
        "청구 예측 건수가 줄어든다"
      ],
      "answer": "청구 예측 건수가 늘어 재현율은 오르고, 오경보(FP)도 늘어 정밀도는 내려간다",
      "explanation": "더 많은 사람을 청구로 판정하므로 실제 청구자를 더 많이 찾지만 틀린 경보도 늘어납니다. 확률 자체는 그대로라 AUC는 변하지 않습니다.",
      "concept": "임계값 ↓ → 재현율 ↑ 정밀도 ↓",
      "lang": "python",
      "id": "MF.7-6a36ae"
    },
    {
      "type": "tf",
      "prompt": "[실습] 임계값을 바꾸면 ROC-AUC와 Normalized Gini도 바뀐다.",
      "answer": false,
      "explanation": "AUC는 모든 임계값을 훑어 만든 곡선의 면적이라 특정 임계값과 무관합니다. Gini도 AUC에서 계산하므로 그대로입니다.",
      "concept": "임계값 ↔ AUC·Gini 무관",
      "lang": "python",
      "id": "MF.7-9fb363"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 23:12] 혼동행렬에서 FN(False Negative)이 뜻하는 것은?",
      "choices": [
        "실제로 청구했는데 미청구로 예측한 경우 (놓침)",
        "실제 미청구를 청구로 예측 (오경보)",
        "실제 청구를 청구로 예측",
        "실제 미청구를 미청구로 예측"
      ],
      "answer": "실제로 청구했는데 미청구로 예측한 경우 (놓침)",
      "explanation": "Negative(0)로 예측했는데 틀린(False) 것 = 실제는 1. 임계값을 낮추면 FN이 줄어듭니다.",
      "concept": "FN = 놓친 청구자",
      "lang": "python",
      "id": "MF.7-18d8f0"
    },
    {
      "type": "mcq",
      "prompt": "[실습] 재현율(Recall)의 계산식은?",
      "choices": [
        "TP ÷ (TP + FN)",
        "TP ÷ (TP + FP)",
        "(TP + TN) ÷ 전체",
        "FP ÷ (FP + TN)"
      ],
      "answer": "TP ÷ (TP + FN)",
      "explanation": "실제 청구자(TP + FN) 중 찾아낸 비율. TP ÷ (TP + FP)는 정밀도, (TP + TN) ÷ 전체는 정확도입니다.",
      "concept": "재현율 = 실제 양성 중 찾은 비율",
      "lang": "python",
      "id": "MF.7-4e1aad"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 22:27] stratify=y로 나누는 이유는?",
      "choices": [
        "극소수인 청구자 비율을 학습·검증 세트에 똑같이 유지해 공정하게 검증하려고",
        "학습 데이터를 늘리려고",
        "결측을 없애려고",
        "속도를 높이려고"
      ],
      "answer": "극소수인 청구자 비율을 학습·검증 세트에 똑같이 유지해 공정하게 검증하려고",
      "explanation": "비율이 어긋나면 검증 AUC가 우연에 흔들립니다. 교수님도 stratify=y 유지를 '최종적으로 한 번 더 검토'했다고 언급했습니다.",
      "concept": "stratify = 비율 유지",
      "lang": "python",
      "id": "MF.7-b395cf"
    },
    {
      "type": "mcq",
      "prompt": "[실습 11절] LightGBM과 XGBoost의 결과를 합칠 때 0/1 판정이 아니라 확률을 평균하는 이유는?",
      "code": "p_ens = 0.5*claim_prob + 0.5*p_xgb\nauc_ens = roc_auc_score(y_valid, p_ens)",
      "choices": [
        "목표가 청구 확률의 순위(AUC)라서, 확률을 평균해야 순위 정보가 남고 두 모델의 오차가 상쇄될 수 있기 때문",
        "0/1은 평균할 수 없어서",
        "확률이 항상 더 정확해서",
        "XGBoost가 0/1을 못 내서"
      ],
      "answer": "목표가 청구 확률의 순위(AUC)라서, 확률을 평균해야 순위 정보가 남고 두 모델의 오차가 상쇄될 수 있기 때문",
      "explanation": "0/1을 평균하면 대부분 0이 되어 순위가 사라집니다. 앙상블 채택 여부는 검증 AUC로 판단합니다.",
      "concept": "확률 평균 앙상블",
      "lang": "python",
      "id": "MF.7-b765dc"
    },
    {
      "type": "mcq",
      "prompt": "[실습 13절] 이 프로젝트에서 과적합은 어떻게 확인했는가?",
      "choices": [
        "같은 모델의 Train AUC와 Valid AUC 차이를 비교한다",
        "정확도가 0.9 이상인지 본다",
        "임계값을 바꿔 본다",
        "missing_count를 확인한다"
      ],
      "answer": "같은 모델의 Train AUC와 Valid AUC 차이를 비교한다",
      "explanation": "실습 13절: '학습 AUC와 검증 AUC의 차이가 크면 과적합 가능성 확인.' LightGBM·자전거 프로젝트와 같은 원리입니다.",
      "concept": "과적합 = Train−Valid 차이",
      "lang": "python",
      "id": "MF.7-e413fb"
    },
    {
      "type": "mcq",
      "prompt": "[실습 4·6절] 결측 −1 처리 순서로 옳은 것은?",
      "choices": [
        "−1 개수를 행별로 세어 missing_count를 만든 뒤, −1을 NaN으로 바꾸고 수치형은 중앙값, 범주형은 −99로 채운다",
        "−1을 0으로 바꾼다",
        "−1이 있는 행을 모두 지운다",
        "−1을 그대로 둔다"
      ],
      "answer": "−1 개수를 행별로 세어 missing_count를 만든 뒤, −1을 NaN으로 바꾸고 수치형은 중앙값, 범주형은 −99로 채운다",
      "explanation": "결측이 있는 계약자의 청구율이 달라 결측 개수 자체가 신호가 될 수 있어 missing_count를 먼저 남깁니다.",
      "concept": "−1 → missing_count → NaN → 대체",
      "lang": "python",
      "id": "MF.7-ab4915"
    },
    {
      "type": "essay",
      "prompt": "[교수님 21:52] 안전운전자 예측에서 정확도 대신 ROC-AUC와 Normalized Gini를 쓰는 이유를 서술하시오.",
      "answer": "청구자가 극소수인 불균형 이진분류라 모두 미청구(0)로 예측해도 정확도가 높게 나오는 정확도 착시가 생긴다. 이 문제의 목표는 청구 가능성이 높은 계약자를 위로 올리는 순위이므로, 임계값과 무관하게 '청구자에게 미청구자보다 높은 확률을 주는가'를 보는 ROC-AUC를 쓴다. Normalized Gini는 2 × AUC − 1로, 무작위(0)보다 얼마나 나은지를 0~1로 나타낸 대회 지표다. ROC 곡선을 그려 AUC를 구하고 Gini로 바꿔 확인한다.",
      "keywords": [
        "불균형|극소수",
        "정확도 착시",
        "순위|확률",
        "2 × AUC − 1|Gini"
      ],
      "explanation": "교수님: '청구 확률로 구하는 거였기 때문에 ROC-AUC랑 Normalized Gini 2개를 사용'(21:52).",
      "concept": "AUC·Gini 이유",
      "lang": "python",
      "id": "MF.7-5dca8e"
    },
    {
      "type": "essay",
      "prompt": "[교수님 22:27] 임계값 0.5로 판정하면 어떤 문제가 생기고, 어떻게 확인·해결하는지 서술하시오.",
      "answer": "청구자가 매우 적어 모델의 청구 확률 대부분이 0.5보다 작다. 그래서 0.5 기준이면 거의 전부 미청구로 판정되어 TP가 없고 재현율이 0이 된다(아무것도 못 찾음). 0/1 판정이 아니라 확률로 순위를 평가하고(ROC-AUC·Gini), 목적에 맞게 임계값을 낮춰(예: 0.1) 혼동행렬의 4개 값(TN·FP·FN·TP)과 재현율·정밀도로 확인한다. 임계값을 낮추면 재현율은 오르고 정밀도는 내려간다.",
      "keywords": [
        "0.5 미만|대부분",
        "재현율 0|못 찾",
        "임계값 낮춰|0.1",
        "혼동행렬"
      ],
      "explanation": "교수님: '0.5로 임계값이 정해지면 밑에 값을 하나도 못 찾죠'(22:27).",
      "concept": "임계값 0.5 문제",
      "lang": "python",
      "id": "MF.7-d9539c"
    },
    {
      "type": "essay",
      "prompt": "[교수님 23:12] 혼동행렬의 4개 값과 재현율·정밀도의 의미를 서술하시오.",
      "answer": "TN은 미청구를 미청구로, FP는 미청구를 청구로(오경보), FN은 청구자를 미청구로(놓침), TP는 청구자를 청구로 맞힌 경우다. 재현율 = TP ÷ (TP + FN)으로 실제 청구자 중 찾아낸 비율이고, 정밀도 = TP ÷ (TP + FP)로 청구로 예측한 것 중 맞은 비율이다. 불균형 데이터에서는 정확도 대신 이 값들로 모델이 소수 클래스를 실제로 찾는지 확인한다.",
      "keywords": [
        "TN|FP|FN|TP",
        "놓침|오경보",
        "재현율",
        "정밀도"
      ],
      "explanation": "교수님: '혼동행렬의 4개 값으로 확인하는 거'(23:12).",
      "concept": "혼동행렬 4값",
      "lang": "python",
      "id": "MF.7-4d2bae"
    },
    {
      "type": "essay",
      "prompt": "[교수님 23:12] stratify=y를 쓰는 이유와 '확률로 분류한다'는 것의 의미를 서술하시오.",
      "answer": "stratify=y는 학습·검증 세트에 원본 청구자 비율을 똑같이 유지해, 극소수 클래스가 한쪽에 몰려 검증 결과가 우연에 흔들리는 것을 막는다. 확률로 분류한다는 것은 predict_proba로 각 계약자의 청구 확률을 구해 순위(AUC·Gini)로 평가하고, 0/1이 필요할 때는 목적에 맞는 임계값을 정해 판정한다는 뜻이다. 0.5 고정 판정은 불균형 데이터에서 청구자를 찾지 못한다.",
      "keywords": [
        "비율 유지",
        "predict_proba|확률",
        "순위|AUC",
        "임계값"
      ],
      "explanation": "교수님: '확률로 해서 데이터를 분류 개념으로 공부'(23:12).",
      "concept": "stratify + 확률 분류",
      "lang": "python",
      "id": "MF.7-fa2571"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 23:12] ROC 곡선의 가로축과 세로축은?",
      "choices": [
        "가로축 FPR(오경보 비율), 세로축 TPR(재현율)",
        "가로축 TPR, 세로축 FPR",
        "가로축 정밀도, 세로축 재현율",
        "가로축 임계값, 세로축 정확도"
      ],
      "answer": "가로축 FPR(오경보 비율), 세로축 TPR(재현율)",
      "explanation": "임계값을 바꿔 가며 (FPR, TPR) 점을 찍어 이은 것이 ROC 곡선이고, 곡선이 왼쪽 위에 가까울수록 좋습니다. TPR은 재현율과 같은 값입니다.",
      "concept": "ROC = (FPR, TPR) 곡선",
      "lang": "python",
      "id": "MF.7-8f3d1f"
    },
    {
      "type": "mcq",
      "prompt": "[보강] ROC-AUC의 확률적 의미로 옳은 것은?",
      "choices": [
        "청구자 한 명과 미청구자 한 명을 무작위로 뽑았을 때 청구자에게 더 높은 확률을 줄 확률",
        "예측이 맞은 비율",
        "임계값 0.5에서의 재현율",
        "청구자 중 찾아낸 비율"
      ],
      "answer": "청구자 한 명과 미청구자 한 명을 무작위로 뽑았을 때 청구자에게 더 높은 확률을 줄 확률",
      "explanation": "AUC는 순위 능력을 재는 지표입니다. 0.5면 무작위, 1.0이면 항상 청구자가 더 높은 확률을 받습니다. 임계값과 무관해서 0.5 기준 판정의 문제를 피합니다.",
      "concept": "AUC = 양성이 음성보다 높은 점수를 받을 확률",
      "lang": "python",
      "id": "MF.7-40c629"
    },
    {
      "type": "predict",
      "prompt": "[보강 계산] 다음 코드의 출력은? (청구자 2명·미청구자 3명의 예측 확률로 AUC를 쌍 비교로 계산)",
      "code": "pos = [0.8, 0.4]          # 청구자의 예측 확률\nneg = [0.5, 0.3, 0.1]     # 미청구자의 예측 확률\nwins = sum(p > n for p in pos for n in neg)\nprint(round(wins / (len(pos) * len(neg)), 3))",
      "output": "0.833",
      "choices": [
        "0.833",
        "0.5",
        "0.667",
        "1.0"
      ],
      "answer": "0.833",
      "explanation": "청구자-미청구자 6쌍 중 청구자 점수가 더 높은 쌍은 5쌍(0.8은 3쌍 모두, 0.4는 0.3·0.1에만 승리)이라 AUC = 5/6 ≈ 0.833입니다. Normalized Gini = 2 × 0.833 − 1 ≈ 0.667입니다.",
      "concept": "AUC = 이기는 쌍 / 전체 쌍",
      "lang": "python",
      "id": "MF.7-af96db"
    },
    {
      "type": "predict",
      "prompt": "[보강 계산] 다음 코드의 출력은? (TN 9500, FP 400, FN 80, TP 20)",
      "code": "tn, fp, fn, tp = 9500, 400, 80, 20\nprint('Recall:', round(tp / (tp + fn), 3))\nprint('Precision:', round(tp / (tp + fp), 3))\nprint('FPR:', round(fp / (fp + tn), 3))\nprint('Accuracy:', round((tp + tn) / (tn + fp + fn + tp), 3))",
      "output": "Recall: 0.2\nPrecision: 0.048\nFPR: 0.04\nAccuracy: 0.952",
      "choices": [
        "Recall: 0.2\nPrecision: 0.048\nFPR: 0.04\nAccuracy: 0.952",
        "Recall: 0.048\nPrecision: 0.2\nFPR: 0.04\nAccuracy: 0.952",
        "Recall: 0.2\nPrecision: 0.048\nFPR: 0.952\nAccuracy: 0.04",
        "Recall: 0.952\nPrecision: 0.2\nFPR: 0.048\nAccuracy: 0.04"
      ],
      "answer": "Recall: 0.2\nPrecision: 0.048\nFPR: 0.04\nAccuracy: 0.952",
      "explanation": "정확도는 95.2%로 높지만 청구자 100명 중 20명만 찾아 재현율이 0.2, 청구로 예측한 420건 중 20건만 맞아 정밀도가 0.048입니다. 불균형 데이터에서 정확도 착시가 생기는 이유입니다.",
      "concept": "재현율 = TP/(TP+FN), 정밀도 = TP/(TP+FP), FPR = FP/(FP+TN)",
      "lang": "python",
      "id": "MF.7-86bb88"
    },
    {
      "type": "tf",
      "prompt": "[교수님 23:12] 정확도가 95%이면 청구자를 잘 찾는 모델이다.",
      "answer": false,
      "explanation": "청구자가 1%대인 불균형 데이터에서는 전부 미청구로 찍어도 정확도가 99%에 가깝습니다. 위 계산처럼 정확도 95.2%인데 재현율이 0.2일 수 있어, ROC-AUC·재현율·혼동행렬로 평가해야 합니다.",
      "concept": "불균형 → 정확도 착시",
      "lang": "python",
      "id": "MF.7-3dd374"
    },
    {
      "type": "mcq",
      "prompt": "[보강] 임계값을 0.5 → 0.1로 낮추면 ROC 곡선 위에서 어떻게 움직이는가?",
      "choices": [
        "더 많이 청구로 판정해 TPR(재현율)과 FPR이 함께 커지는 오른쪽 위로 이동한다 (곡선 자체와 AUC는 그대로)",
        "곡선이 위로 올라가 AUC가 커진다",
        "왼쪽 아래로 이동한다",
        "곡선이 사라진다"
      ],
      "answer": "더 많이 청구로 판정해 TPR(재현율)과 FPR이 함께 커지는 오른쪽 위로 이동한다 (곡선 자체와 AUC는 그대로)",
      "explanation": "ROC 곡선은 모든 임계값의 점을 이은 것이라 임계값을 바꾸는 것은 곡선 위의 다른 점을 고르는 일입니다. 낮추면 재현율은 오르지만 오경보(FPR)도 늘고, 곡선 모양과 AUC는 변하지 않습니다.",
      "concept": "임계값 = ROC 곡선 위 점 선택",
      "lang": "python",
      "id": "MF.7-d024cf"
    },
    {
      "type": "fill",
      "prompt": "[교수님 23:12] ROC 곡선의 좌표(fpr, tpr, thresholds)를 구하는 함수의 빈칸은?",
      "code": "fpr, tpr, thresholds = ____(y_valid, claim_prob)",
      "answer": "roc_curve",
      "explanation": "교수님: 지니계수를 판단하려면 ROC-AUC 그래프를 그려서 Normalized를 확인합니다(23:12). roc_curve로 좌표를 얻어 plot하고, roc_auc_score로 AUC를 구해 2×AUC−1로 변환합니다.",
      "concept": "roc_curve(y, 확률) → (fpr, tpr, thresholds)",
      "lang": "python",
      "id": "MF.7-69a7ef"
    },
    {
      "type": "essay",
      "prompt": "[교수님 21:52] ROC-AUC가 무엇인지 설명하고, 이 문제에서 정확도 대신 쓰는 이유를 서술하시오.",
      "answer": "ROC 곡선은 임계값을 바꿔 가며 TPR(재현율)과 FPR을 그린 곡선이고, AUC는 그 아래 면적으로 무작위로 뽑은 청구자가 미청구자보다 높은 확률을 받을 가능성을 뜻한다. 0.5는 무작위, 1에 가까울수록 좋다. 청구자가 극소수인 불균형 데이터라 전부 미청구로 예측해도 정확도가 매우 높게 나오는 정확도 착시가 생기지만, AUC는 임계값 하나에 의존하지 않고 클래스 비율에도 둔감해 청구 가능성이 높은 사람을 위로 올리는 순위 능력을 평가할 수 있다. 다만 순위만 보므로 임계값별 재현율·정밀도는 혼동행렬로 함께 확인한다.",
      "keywords": [
        "TPR|재현율",
        "FPR",
        "면적|아래",
        "임계값",
        "불균형|착시",
        "순위"
      ],
      "explanation": "교수님이 안전운전자 평가를 ROC-AUC·Normalized Gini 두 가지라고 짚었습니다(21:52).",
      "concept": "ROC(TPR-FPR) → AUC → 정확도 착시 회피",
      "lang": "python",
      "id": "MF.7-162bba"
    },
    {
      "type": "code",
      "prompt": "임계값 0.1로 청구(1)/미청구(0)를 판정해 pred_label에 저장하는 한 줄을 입력하시오. (확률 claim_prob)",
      "answer": "pred_label = (claim_prob >= 0.1).astype(int)",
      "blocks": [
        "pred_label =",
        "(",
        "claim_prob >= 0.1",
        ")",
        ".astype(int)"
      ],
      "distractors": [
        "claim_prob >= 0.5",
        ".astype(bool)",
        "claim_prob <= 0.1"
      ],
      "explanation": "확률이 0.1 이상이면 1(청구)로 판정합니다.",
      "concept": "(확률 >= 임계값).astype(int)",
      "lang": "python",
      "check": "text",
      "id": "MF.7-525d72"
    },
    {
      "type": "code",
      "prompt": "앙상블 확률 p_ens로 검증 ROC-AUC를 계산해 auc에 저장하는 한 줄을 입력하시오. (정답 y_valid)",
      "answer": "auc = roc_auc_score(y_valid, p_ens)",
      "blocks": [
        "auc =",
        "roc_auc_score(",
        "y_valid",
        ",",
        "p_ens",
        ")"
      ],
      "distractors": [
        "accuracy_score(",
        "pred_label",
        "y_train"
      ],
      "explanation": "AUC는 0/1이 아니라 확률로 계산합니다.",
      "concept": "roc_auc_score(y, proba)",
      "lang": "python",
      "check": "text",
      "id": "MF.7-f83c7e"
    }
  ]
};
