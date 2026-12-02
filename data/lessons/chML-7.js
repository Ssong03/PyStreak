// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.7",
  "chapterId": "ML",
  "title": "13주차 프로젝트② — 모델 비교·평가·개선 (+ casual 예측)",
  "note": [
    {
      "title": "분할과 평가 함수",
      "blocks": [
        {
          "type": "code",
          "code": "X_train, X_valid, y_train, y_valid = train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE)\ny_train_log = np.log1p(y_train)          # 학습셋 (8708, 55) / 검증셋 (2178, 55)\n\ndef evaluate_regression_model(name, model, X_train, X_valid, y_train_log, y_valid):\n    model.fit(X_train, y_train_log)          # ① 로그 정답으로 학습\n    pred_log = model.predict(X_valid)        # ② 로그 단위 예측\n    pred = np.clip(np.expm1(pred_log), 0, None)  # ③ 대여량 복원 + 음수 보정\n    score = rmsle(y_valid, pred)            # ④ 원래 단위 정답과 RMSLE\n    return score, pred, model",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "같은 분할·같은 전처리·같은 복원·같은 지표로 함수화 → 모델끼리 공정하게 비교 (p.39, p.47)."
        },
        {
          "type": "table",
          "caption": "Baseline → 후보 → 최종 (p.22~23)",
          "headers": [
            "역할",
            "모델",
            "의미"
          ],
          "rows": [
            [
              "Baseline",
              "LinearRegression",
              "첫 RMSLE 확보 (비교 기준)"
            ],
            [
              "후보",
              "Ridge (·Lasso) · RandomForest",
              "같은 조건에서 RMSLE 측정"
            ],
            [
              "최종",
              "검증 RMSLE 낮고 과적합 작은 모델",
              "전체 Train 재학습 → Test 예측"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "Baseline 점수 자체보다 이후 모델의 RMSLE가 얼마나 낮아졌는지가 중요 · 베이스라인 → 규제 → 비선형 순서로 비교해야 '무엇 때문에 좋아졌는지' 설명 가능 (p.23)"
        }
      ]
    },
    {
      "title": "세 모델과 하이퍼파라미터",
      "blocks": [
        {
          "type": "code",
          "code": "Pipeline([('scaler', StandardScaler()), ('model', LinearRegression())])\nPipeline([('scaler', StandardScaler()), ('model', Ridge(alpha=10.0))])\nRandomForestRegressor(n_estimators=250, max_depth=None, min_samples_leaf=2,\n                      random_state=RANDOM_STATE, n_jobs=-1)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "모델 원리 (p.24)",
          "headers": [
            "모델",
            "원리",
            "이 문제에서"
          ],
          "rows": [
            [
              "LinearRegression",
              "변수별 계수의 합, Σ(y − ŷ)² 최소",
              "조건 조합(비선형) 표현 약함"
            ],
            [
              "Ridge",
              "선형 + L2 규제 Σ(y − ŷ)² + αΣw²",
              "원-핫이 많아도 계수 안정, 비선형은 여전히 약함"
            ],
            [
              "RandomForest",
              "부트스트랩 + 변수 랜덤 트리 여러 개 평균",
              "hour × workingday 조합 포착, 스케일링 불필요"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "하이퍼파라미터 (p.25, p.44~45)",
          "headers": [
            "이름",
            "의미",
            "값 고르는 법"
          ],
          "rows": [
            [
              "Ridge alpha",
              "계수 벌점(규제) 강도",
              "여러 값으로 학습해 검증 RMSLE 최저 선택 · 크면 과소적합 위험 (실습 10.0)"
            ],
            [
              "n_estimators",
              "트리 개수",
              "많을수록 안정적·느림 (실습 250)"
            ],
            [
              "max_depth",
              "트리 최대 깊이",
              "None = 제한 없음 → 복잡한 패턴 가능, 과적합 주의"
            ],
            [
              "min_samples_leaf",
              "잎 노드 최소 데이터 수",
              "클수록 과적합 완화 (실습 2)"
            ],
            [
              "n_jobs=-1",
              "CPU 코어 모두 사용",
              "학습 속도용"
            ],
            [
              "random_state",
              "무작위 결과 재현",
              "RANDOM_STATE = 100"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "Ridge vs Lasso (p.25)",
          "headers": [
            "",
            "Ridge (L2)",
            "Lasso (L1)"
          ],
          "rows": [
            [
              "벌점",
              "계수 제곱합",
              "계수 절댓값 합"
            ],
            [
              "효과 예 (6, 3, 1)",
              "→ 4.2, 2.1, 0.7 (대부분 유지)",
              "→ 4, 1.5, 0 (일부 0 = 변수 선택)"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "Pipeline: 스케일링과 모델을 하나로 묶음 → fit 때 표준화 평균·표준편차를 학습 데이터에서만 계산 (p.42)"
        }
      ]
    },
    {
      "title": "결과 비교 · 과적합 · 중요도",
      "blocks": [
        {
          "type": "table",
          "caption": "검증 RMSLE (노트북 실행 결과, 낮을수록 우수)",
          "headers": [
            "모델",
            "Train RMSLE",
            "Valid RMSLE",
            "Gap"
          ],
          "rows": [
            [
              "Linear Regression",
              "0.5738",
              "0.5956",
              "0.0218"
            ],
            [
              "Ridge Regression",
              "0.5738",
              "0.5955",
              "0.0217"
            ],
            [
              "Random Forest",
              "0.2233",
              "0.4425",
              "0.2193"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "모델 상태 판단 (p.49, 예시 수치)",
          "headers": [
            "상태",
            "학습",
            "검증",
            "개선 방향"
          ],
          "rows": [
            [
              "과소적합",
              "0.80",
              "0.84",
              "피처 추가·모델 복잡도 확대"
            ],
            [
              "적절",
              "0.40",
              "0.44",
              "성능 유지·다른 모델 비교"
            ],
            [
              "과적합",
              "0.10",
              "0.76",
              "트리 깊이 축소·규제 강화"
            ]
          ]
        },
        {
          "type": "p",
          "text": "판단 순서: ① 검증 RMSLE가 낮은가? ② 학습 RMSLE와 차이가 작은가? (p.49)"
        },
        {
          "type": "p",
          "text": "실제 vs 예측 산점도: 대각선 근처 = 좋은 예측, 위쪽 = 과대예측, 아래쪽 = 과소예측 (p.41)."
        },
        {
          "type": "p",
          "text": "변수 중요도 상위(count): hour_4 0.161, hour_3 0.140, hour_2 0.105, hour_5 0.099, hour_1 0.080, temp 0.073. 중요도 = 예측에 자주 활용, 원인이라는 뜻은 아님 (p.48)."
        }
      ]
    },
    {
      "title": "개선 실험 (Quiz)",
      "blocks": [
        {
          "type": "table",
          "caption": "Random Forest 검증 RMSLE 변화 (노트북 실행 결과)",
          "headers": [
            "실험",
            "기준",
            "변경 후",
            "해석"
          ],
          "rows": [
            [
              "day 제거",
              "0.4425",
              "0.4394",
              "소폭 개선 → day 제거 검토"
            ],
            [
              "max_depth 4 / 8",
              "None 0.4425",
              "0.9753 / 0.6745",
              "너무 얕으면 패턴을 못 배움"
            ],
            [
              "rush_hour 추가",
              "0.4425",
              "0.4195",
              "EDA 출퇴근 패턴 → 피처화 효과"
            ],
            [
              "시간 순서 분할 (앞 80% 학습)",
              "무작위 0.4425",
              "0.5592",
              "미래 예측은 더 어려움 → 현실적 평가"
            ]
          ]
        },
        {
          "type": "code",
          "code": "rush_hour = (hour.isin([7, 8, 9, 17, 18, 19]) & (workingday == 1)).astype(int)",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "무작위 분할(train_test_split)은 과거·미래를 섞음 → 수요 예측은 과거로 학습, 이후 기간으로 검증해야 실제 사용 상황을 재현 (p.27, p.52)."
        },
        {
          "type": "warn",
          "text": "한 번에 한 조건만 바꾸고 같은 분할·같은 RMSLE로 비교 (p.50)"
        },
        {
          "type": "p",
          "text": "최종: 선택 모델을 검증셋까지 포함한 전체 Train으로 재학습 → best_model.fit(X, np.log1p(y)) → Test 예측 → expm1 → clip (p.54)."
        }
      ]
    },
    {
      "title": "비회원(casual) 예측 변형",
      "blocks": [
        {
          "type": "table",
          "caption": "원 프로젝트와 다른 부분 (13_PRJ_..._casual_demand)",
          "headers": [
            "항목",
            "count 예측",
            "casual 예측"
          ],
          "rows": [
            [
              "정답 y",
              "data['count']",
              "data['casual']"
            ],
            [
              "입력 제외",
              "casual·registered·count",
              "casual·registered·count (registered·count도 누수)"
            ],
            [
              "최종 파일",
              "datetime·count",
              "datetime·casual (prediction_casual.csv)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "casual 검증 RMSLE (노트북 실행 결과)",
          "headers": [
            "모델",
            "Train",
            "Valid",
            "Gap"
          ],
          "rows": [
            [
              "Linear Regression",
              "0.5945",
              "0.6088",
              "0.0144"
            ],
            [
              "Ridge Regression",
              "0.5946",
              "0.6090",
              "0.0144"
            ],
            [
              "Random Forest",
              "0.2964",
              "0.5794",
              "0.2830"
            ]
          ]
        },
        {
          "type": "p",
          "text": "casual 중요도 상위: atemp 0.189, temp 0.177, humidity 0.142 (count 모델은 hour 더미가 상위)."
        },
        {
          "type": "warn",
          "text": "count 예측 점수와 casual 예측 점수는 정답이 달라 혼용·직접 비교 금지 (노트북 12)"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE)의 결과다. 옳은 설명은?",
      "output": "학습셋: (8708, 55)\n검증셋: (2178, 55)",
      "choices": [
        "10,886행 중 20%(2,178행)를 검증용으로 떼고, random_state로 같은 분할을 재현한다",
        "test.csv를 불러온다",
        "열 55개 중 20%를 뺀다",
        "실행할 때마다 다른 분할이 나온다"
      ],
      "answer": "10,886행 중 20%(2,178행)를 검증용으로 떼고, random_state로 같은 분할을 재현한다",
      "explanation": "Test의 정답을 볼 수 없으므로 Train 일부(20%)를 검증셋으로 확보해 처음 보는 자료에 대한 예측력을 확인합니다. 열 수 55는 그대로입니다.",
      "concept": "test_size=0.2 · random_state = 재현 (p.37)",
      "lang": "python",
      "id": "ML.7-0b41b5"
    },
    {
      "type": "order",
      "prompt": "[p.39] evaluate_regression_model 안의 처리 순서로 놓으세요.",
      "lines": [
        "model.fit(X_train, y_train_log)",
        "pred_log = model.predict(X_valid)",
        "pred = np.expm1(pred_log)",
        "pred = np.clip(pred, 0, None)",
        "score = rmsle(y_valid, pred)"
      ],
      "explanation": "로그 정답으로 학습 → 로그 단위 예측 → expm1로 대여량 복원 → 음수 0 보정 → 원래 단위의 실제값 y_valid와 RMSLE 계산.",
      "concept": "fit → predict → 복원 → 평가 (p.39)",
      "lang": "python",
      "id": "ML.7-820b9f"
    },
    {
      "type": "mcq",
      "prompt": "[p.39] 평가 함수에서 rmsle(y_valid, pred)처럼 y_valid를 로그 변환하지 않고 넣는 이유는?",
      "choices": [
        "pred를 expm1로 이미 대여량 단위로 복원했고, RMSLE 계산 안에서 두 값에 로그를 적용하기 때문",
        "y_valid는 이미 로그 단위라서",
        "검증셋은 평가에 쓰지 않아서",
        "RMSLE는 로그를 쓰지 않아서"
      ],
      "answer": "pred를 expm1로 이미 대여량 단위로 복원했고, RMSLE 계산 안에서 두 값에 로그를 적용하기 때문",
      "explanation": "학습만 로그 단위(y_train_log)로 하고, 평가·제출은 원래 count 단위로 합니다. mean_squared_log_error가 실제값과 예측값에 로그를 적용해 제곱 오차 평균을 냅니다.",
      "concept": "학습은 로그값으로, 평가·제출은 원래 count로 (p.38~39)",
      "lang": "python",
      "id": "ML.7-b0ba71"
    },
    {
      "type": "mcq",
      "prompt": "[p.47] 평가 과정을 evaluate_regression_model 함수로 만든 가장 큰 이유는?",
      "choices": [
        "여러 모델을 같은 절차(학습·예측·복원·평가)로 비교해 차이가 모델에서만 오도록 하려고",
        "코드를 길게 만들려고",
        "모델마다 다른 지표를 쓰려고",
        "Test로 학습하려고"
      ],
      "answer": "여러 모델을 같은 절차(학습·예측·복원·평가)로 비교해 차이가 모델에서만 오도록 하려고",
      "explanation": "모델 비교의 공정성 = 같은 데이터 · 같은 지표 · 같은 처리입니다. 그래야 점수 차이의 원인을 모델 원리로 설명할 수 있습니다.",
      "concept": "같은 분할 · 같은 지표 · 같은 복원 (p.39, p.47)",
      "lang": "python",
      "id": "ML.7-c2642b"
    },
    {
      "type": "mcq",
      "prompt": "[p.42] 선형회귀·Ridge 앞에 Pipeline으로 StandardScaler를 묶은 이유로 옳은 것은?",
      "choices": [
        "변수 범위 차이가 계수 학습에 영향을 줄 수 있어 표준화하며, 평균·표준편차를 학습 데이터에서만 계산해 검증에 적용하려고",
        "RandomForest가 스케일링이 필수라서",
        "열 수를 줄이려고",
        "결측치를 채우려고"
      ],
      "answer": "변수 범위 차이가 계수 학습에 영향을 줄 수 있어 표준화하며, 평균·표준편차를 학습 데이터에서만 계산해 검증에 적용하려고",
      "explanation": "Pipeline은 여러 처리 단계를 하나의 모델처럼 묶어 fit 때 scaler도 학습 데이터로만 학습됩니다. RandomForest는 스케일링이 필요 없습니다.",
      "concept": "Pipeline + StandardScaler: 표준화와 누수 방지 (p.42, p.24)",
      "lang": "python",
      "id": "ML.7-d44f21"
    },
    {
      "type": "mcq",
      "prompt": "[p.44] Ridge(alpha=10.0)의 alpha를 너무 크게 하면?",
      "choices": [
        "계수를 과하게 줄여 필요한 관계까지 약해지는 과소적합 위험이 커진다",
        "계수가 커져 과적합된다",
        "트리 개수가 늘어난다",
        "아무 변화가 없다"
      ],
      "answer": "계수를 과하게 줄여 필요한 관계까지 약해지는 과소적합 위험이 커진다",
      "explanation": "alpha는 정규화(벌점) 강도입니다. 슬라이드 예시: α=0 계수 8.0(과적합 위험), α=10 4.0, α=100 0.7(관계 약화). 여러 α로 학습해 검증 RMSLE가 가장 낮은 값을 고릅니다.",
      "concept": "Ridge α = 계수 규제 강도, 적정값은 검증 오차로 선택 (p.25, p.44)",
      "lang": "python",
      "id": "ML.7-66150f"
    },
    {
      "type": "mcq",
      "prompt": "[p.25] 계수 (6, 3, 1)에 규제를 걸었을 때 Lasso의 특징을 보여주는 결과는?",
      "choices": [
        "(4, 1.5, 0) — 일부 계수를 정확히 0으로 만들어 변수 선택 효과",
        "(4.2, 2.1, 0.7) — 전반적으로 줄이고 모두 유지",
        "(6, 3, 1) — 그대로",
        "(12, 6, 2) — 두 배"
      ],
      "answer": "(4, 1.5, 0) — 일부 계수를 정확히 0으로 만들어 변수 선택 효과",
      "explanation": "Lasso(L1)는 계수 절댓값 합에 벌점을 줘 일부를 0으로, Ridge(L2)는 제곱합에 벌점을 줘 대체로 0에 가깝게 줄이되 대부분 유지합니다(4.2, 2.1, 0.7).",
      "concept": "Ridge: 계수 축소 / Lasso: 일부 계수 0 (p.25)",
      "lang": "python",
      "id": "ML.7-5c0624"
    },
    {
      "type": "mcq",
      "prompt": "[p.45] RandomForestRegressor 설정 중 '과적합 완화'와 직접 관련된 것은?",
      "code": "rf_model = RandomForestRegressor(\n    n_estimators=250, max_depth=None, min_samples_leaf=2,\n    random_state=RANDOM_STATE, n_jobs=-1)",
      "choices": [
        "min_samples_leaf=2",
        "n_jobs=-1",
        "random_state=RANDOM_STATE",
        "max_depth=None"
      ],
      "answer": "min_samples_leaf=2",
      "explanation": "잎 노드에 최소 2개 데이터가 있어야 해서 아주 세밀한 분할을 막습니다. max_depth=None은 깊이 제한이 없어 오히려 과적합 주의, n_jobs=-1은 CPU 코어 모두 사용, random_state는 재현용입니다.",
      "concept": "n_estimators · max_depth · min_samples_leaf · n_jobs (p.45)",
      "lang": "python",
      "id": "ML.7-955bb7"
    },
    {
      "type": "mcq",
      "prompt": "[p.26] 트리 3개가 각각 180·220·200대를 예측했다. RandomForest 회귀의 최종 예측은?",
      "choices": [
        "200대 (평균)",
        "220대 (최댓값)",
        "180대 (최솟값)",
        "600대 (합)"
      ],
      "answer": "200대 (평균)",
      "explanation": "(180 + 220 + 200) ÷ 3 = 200. 회귀에서는 트리별 예측값의 평균이 최종 예측입니다. 트리는 부트스트랩 추출과 변수 무작위 선택으로 서로 다르게 만들어집니다.",
      "concept": "RandomForest = 서로 다른 트리 여러 개의 평균 (p.26, p.45)",
      "lang": "python",
      "id": "ML.7-9305e3"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 세 모델의 검증 RMSLE 결과다. 옳은 해석은?",
      "output": "               model   RMSLE\n2      Random Forest  0.4425\n1   Ridge Regression  0.5955\n0  Linear Regression  0.5956",
      "choices": [
        "Ridge는 선형회귀와 거의 같고(0.0001 감소), RandomForest가 시간·근무일 등 조건 조합을 포착해 약 0.153 낮췄다",
        "Ridge가 가장 좋다",
        "RandomForest가 가장 나쁘다",
        "세 모델 차이가 없다"
      ],
      "answer": "Ridge는 선형회귀와 거의 같고(0.0001 감소), RandomForest가 시간·근무일 등 조건 조합을 포착해 약 0.153 낮췄다",
      "explanation": "0.5956 → 0.5955 → 0.4425. Ridge는 계수 안정화뿐이라 개선이 미미하고, RF는 'hour ≤ 8이고 workingday = 1' 같은 조건 분할로 비선형 조합을 잡습니다. 같은 검증셋·같은 지표라 비교가 가능합니다.",
      "concept": "베이스라인 → 규제 → 비선형 순서 비교 (p.23~24, p.47, 노트북 12)",
      "lang": "python",
      "id": "ML.7-d67196"
    },
    {
      "type": "mcq",
      "prompt": "[p.24] 선형회귀가 이 문제에서 RandomForest보다 불리한 이유로 슬라이드가 든 것은?",
      "choices": [
        "변수별 계수의 합이라 근무일 × 시간 같은 조건 조합(비선형 패턴)을 표현하기 어렵다",
        "학습 시간이 너무 길어서",
        "스케일링을 할 수 없어서",
        "음수를 예측하지 못해서"
      ],
      "answer": "변수별 계수의 합이라 근무일 × 시간 같은 조건 조합(비선형 패턴)을 표현하기 어렵다",
      "explanation": "RandomForest는 조건 분할로 hour × workingday 조합을 포착합니다. 대신 계산 비용이 크고 해석이 어렵습니다.",
      "concept": "Linear: 계수의 합 / RF: 조건 조합 포착 (p.24, p.26)",
      "lang": "python",
      "id": "ML.7-7b1860"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 학습·검증 RMSLE 비교 결과다. 옳은 판단은?",
      "output": "               Model  Train RMSLE  Valid RMSLE     Gap\n0  Linear Regression       0.5738       0.5956  0.0218\n1   Ridge Regression       0.5738       0.5955  0.0217\n2      Random Forest       0.2233       0.4425  0.2193",
      "choices": [
        "RF는 학습 오차가 훨씬 작아 Gap이 크지만(과적합 경향), 검증 RMSLE가 가장 낮아 최종 모델로 선택한다",
        "RF는 과적합이므로 무조건 제외한다",
        "선형회귀가 Gap이 작으니 최종 모델이다",
        "Gap이 클수록 좋은 모델이다"
      ],
      "answer": "RF는 학습 오차가 훨씬 작아 Gap이 크지만(과적합 경향), 검증 RMSLE가 가장 낮아 최종 모델로 선택한다",
      "explanation": "판단 순서: ① 검증 RMSLE가 낮은가 ② 학습과 차이가 작은가. 노트북도 score_df 1위(Random Forest)를 best_name으로 골랐습니다. Gap을 줄이려면 트리 깊이 축소·리프 크기 확대를 검토합니다.",
      "concept": "학습 RMSLE = 풀어본 문제 오차, 검증 RMSLE = 처음 보는 문제 오차 (p.49, 노트북 13)",
      "lang": "python",
      "id": "ML.7-69cfdf"
    },
    {
      "type": "mcq",
      "prompt": "[p.49 예시] 학습 RMSLE 0.10, 검증 RMSLE 0.76인 모델의 상태와 개선 방향은?",
      "choices": [
        "과적합 — 트리 깊이 축소·규제 강화",
        "과소적합 — 피처 추가",
        "적절한 학습 — 유지",
        "데이터 누수 — 열 제거"
      ],
      "answer": "과적합 — 트리 깊이 축소·규제 강화",
      "explanation": "학습에서만 오차가 작으면 학습 데이터에 치우친 것입니다. 둘 다 큰 경우(0.80/0.84)는 과소적합, 둘 다 작고 비슷하면(0.40/0.44) 적절합니다.",
      "concept": "과소적합 · 적절 · 과적합 판단표 (p.49)",
      "lang": "python",
      "id": "ML.7-f0fa8d"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 실제값·예측값 비교 결과 중 5번 행(실제 43, 예측 160.4)은 산점도에서 어디에 찍히는가?",
      "output": "   actual   predicted\n0     513  495.674895\n1     148  121.698564\n...\n5      43  160.375628",
      "choices": [
        "대각선 위쪽 — 과대예측",
        "대각선 아래쪽 — 과소예측",
        "대각선 위 — 완벽 예측",
        "산점도에 표시되지 않음"
      ],
      "answer": "대각선 위쪽 — 과대예측",
      "explanation": "x축 실제, y축 예측이므로 예측이 실제보다 크면 대각선 위쪽입니다. 지표가 평균 성적표라면 산점도는 오답 위치 지도입니다.",
      "concept": "대각선 근처 = 좋은 예측, 위 = 과대, 아래 = 과소 (p.41)",
      "lang": "python",
      "id": "ML.7-e08da5"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] RandomForest 변수 중요도 상위 결과다. 바른 해석은?",
      "code": "importance_df = pd.DataFrame({'feature': X_train.columns,\n                              'importance': rf_model.feature_importances_})",
      "output": "         feature  importance\n29        hour_4    0.161246\n28        hour_3    0.140041\n27        hour_2    0.104769\n30        hour_5    0.099373\n26        hour_1    0.080365\n0           temp    0.073382",
      "choices": [
        "hour 더미(새벽 시간대)와 temp가 분할에 자주 쓰였다는 뜻일 뿐, 그 변수가 수요의 원인이라는 뜻은 아니다",
        "hour_4가 수요를 만드는 원인이다",
        "중요도가 낮은 변수는 모두 삭제해야 한다",
        "중요도 합이 1이 넘는다"
      ],
      "answer": "hour 더미(새벽 시간대)와 temp가 분할에 자주 쓰였다는 뜻일 뿐, 그 변수가 수요의 원인이라는 뜻은 아니다",
      "explanation": "중요도가 높다 = 모델이 예측에 자주 활용했다. 반드시 원인이라는 뜻은 아닙니다. 변수 제거 여부는 Quiz 1(day 제거)처럼 같은 조건의 RMSLE 비교로 판단합니다.",
      "concept": "변수 중요도 = 활용도 ≠ 인과 (p.48, 노트북 15)",
      "lang": "python",
      "id": "ML.7-9ca9f1"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 1: day 피처를 제거한 결과다. 옳은 해석은?",
      "output": "       설정   RMSLE\n0  day 포함  0.4425\n1  day 제거  0.4394",
      "choices": [
        "RMSLE가 0.4425 → 0.4394로 소폭 감소 → day 제거가 예측에 도움, day 제거 검토",
        "RMSLE가 늘어 day가 중요하다",
        "결과가 같다",
        "day를 제거하면 누수가 생긴다"
      ],
      "answer": "RMSLE가 0.4425 → 0.4394로 소폭 감소 → day 제거가 예측에 도움, day 제거 검토",
      "explanation": "RMSLE가 낮아지면 제거가 도움, 높아지면 day 정보가 유용했던 것입니다. day는 Train(1~19일)과 Test(20일~)를 나누는 기준이라 슬라이드도 유용성 검증이 필요하다고 했습니다.",
      "concept": "한 조건씩 바꾸고 동일한 RMSLE로 피처 효과 비교 (p.50, 노트북 Quiz 1)",
      "lang": "python",
      "id": "ML.7-59c92b"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 2: RandomForest max_depth만 바꾼 결과다. 기준(None) 0.4425와 비교한 해석으로 옳은 것은?",
      "output": "   max_depth   RMSLE\n0          4  0.9753\n1          8  0.6745",
      "choices": [
        "깊이를 4·8로 제한하면 조건 조합을 충분히 나누지 못해 오차가 크게 늘었다(과소적합 쪽) — 4가 가장 나쁘다",
        "깊이가 얕을수록 항상 좋다",
        "max_depth는 결과에 영향이 없다",
        "8이 None보다 좋다"
      ],
      "answer": "깊이를 4·8로 제한하면 조건 조합을 충분히 나누지 못해 오차가 크게 늘었다(과소적합 쪽) — 4가 가장 나쁘다",
      "explanation": "4: 0.9753, 8: 0.6745, None: 0.4425. 깊을수록 복잡한 패턴이 가능하지만 과적합에 주의해야 하므로 검증 RMSLE로 균형점을 찾습니다.",
      "concept": "트리 깊이: 깊을수록 복잡한 패턴·과적합 주의 (p.26, p.45, 노트북 Quiz 2)",
      "lang": "python",
      "id": "ML.7-d37552"
    },
    {
      "type": "mcq",
      "prompt": "[p.51] Quiz 3의 rush_hour 정의에서 평일(근무일) 08시, 토요일 08시, 평일 13시의 값은?",
      "code": "X_q3['rush_hour'] = (\n    data_fe['hour'].isin([7, 8, 9, 17, 18, 19]) & (data_fe['workingday'] == 1)\n).astype(int)",
      "choices": [
        "1, 0, 0",
        "1, 1, 0",
        "1, 1, 1",
        "0, 0, 1"
      ],
      "answer": "1, 0, 0",
      "explanation": "출퇴근 시간(7·8·9·17·18·19시)이면서 동시에 workingday = 1일 때만 1입니다. 토요일 08시는 비근무일, 평일 13시는 출퇴근 시간이 아닙니다.",
      "concept": "isin([...]) & 조건 → astype(int) (p.51)",
      "lang": "python",
      "id": "ML.7-57d51e"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 3: rush_hour를 추가한 결과다. 옳은 해석은?",
      "output": "              설정   RMSLE\n0  rush_hour 미추가  0.4425\n1   rush_hour 추가  0.4195",
      "choices": [
        "EDA에서 발견한 근무일 출퇴근 집중 패턴을 피처로 만들어 RMSLE가 0.4425 → 0.4195로 감소했다",
        "rush_hour는 누수 변수다",
        "RMSLE가 늘어 실패했다",
        "rush_hour는 hour와 같아 의미가 없다"
      ],
      "answer": "EDA에서 발견한 근무일 출퇴근 집중 패턴을 피처로 만들어 RMSLE가 0.4425 → 0.4195로 감소했다",
      "explanation": "EDA의 시간 패턴을 새 변수로 만드는 것이 피처 엔지니어링입니다. rush_hour는 hour·workingday로 계산되므로 예측 시점에 알 수 있어 누수가 아닙니다.",
      "concept": "EDA 발견 → 새 피처 → 같은 조건 RMSLE 비교 (p.51, 노트북 Quiz 3)",
      "lang": "python",
      "id": "ML.7-a56205"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] Quiz 4 코드의 일부다. 이 코드가 하는 분할은?",
      "code": "ordered = np.argsort(pd.to_datetime(data['datetime']).to_numpy())\nsplit = int(len(ordered) * split_ratio)\ntr_idx, va_idx = ordered[:split], ordered[split:]",
      "choices": [
        "datetime을 시간순으로 정렬해 앞 80%(과거)를 학습, 뒤 20%(이후)를 검증으로 쓴다",
        "무작위로 80/20 분할한다",
        "2012년만 학습한다",
        "홀수 행을 학습한다"
      ],
      "answer": "datetime을 시간순으로 정렬해 앞 80%(과거)를 학습, 뒤 20%(이후)를 검증으로 쓴다",
      "explanation": "np.argsort는 정렬 순서의 인덱스를 반환합니다. split = int(10886 × 0.8) 위치에서 앞은 tr_idx, 뒤는 va_idx가 됩니다.",
      "concept": "시간 순서 검증: 과거로 학습 → 이후 기간으로 검증 (p.27, p.52)",
      "lang": "python",
      "id": "ML.7-291a27"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] Quiz 4: 무작위 분할과 시간 순서 분할의 결과다. 바른 해석은?",
      "output": "      검증 방식   RMSLE\n0    무작위 분할  0.4425\n1  시간 순서 분할  0.5592",
      "choices": [
        "무작위 분할은 과거·미래를 섞어 비슷한 시점 데이터를 학습에 포함하므로 낙관적이고, 시간 순서 검증(0.5592)이 실제 미래 예측에 더 가까운 평가다",
        "시간 순서 분할이 잘못된 방법이다",
        "무작위 분할 점수가 실제 미래 성능이다",
        "두 방식은 같은 의미다"
      ],
      "answer": "무작위 분할은 과거·미래를 섞어 비슷한 시점 데이터를 학습에 포함하므로 낙관적이고, 시간 순서 검증(0.5592)이 실제 미래 예측에 더 가까운 평가다",
      "explanation": "수요 예측은 과거로 학습해 이후 시점을 맞히는 문제이므로 검증 방식도 그 상황을 재현해야 합니다. 시간 순서 RMSLE가 약 0.117 더 높습니다.",
      "concept": "검증 방식 = 실제 사용 상황의 재현 → 시간 데이터는 시간 순서로 검증 (p.27, p.52, 노트북 Quiz 4)",
      "lang": "python",
      "id": "ML.7-aee8be"
    },
    {
      "type": "tf",
      "prompt": "[p.54] 최종 예측 전에는 선택한 모델을 검증셋까지 포함한 전체 Train(X, log1p(y))으로 다시 학습한다.",
      "answer": true,
      "explanation": "검증은 모델 선택용이었고, 제출 전에는 가진 정답 데이터를 모두 써서 재학습합니다. 이후 Test를 predict → expm1 → clip(0 이상)으로 처리합니다.",
      "concept": "선택 모델 전체 Train 재학습 → Test 예측 (p.6, p.54)",
      "lang": "python",
      "id": "ML.7-aeadab"
    },
    {
      "type": "mcq",
      "prompt": "[p.54] 최종 예측 코드다. ⓐ에 들어갈 함수와 그 이유는?",
      "code": "best_model.fit(X, np.log1p(y))\ntest_pred_log = best_model.predict(X_test_final)\ntest_pred = np.clip(ⓐ(test_pred_log), 0, None)",
      "choices": [
        "np.expm1 — 모델 출력이 log1p 단위라 대여 대수로 복원해야 해서",
        "np.log1p — 다시 로그를 취해야 해서",
        "np.sqrt — RMSLE를 계산해야 해서",
        "np.round — 정수로 만들어야 해서"
      ],
      "answer": "np.expm1 — 모델 출력이 log1p 단위라 대여 대수로 복원해야 해서",
      "explanation": "예: 로그 예측 4.615 → expm1 → 약 100대. 그 뒤 np.clip(…, 0, None)으로 음수를 0으로 보정합니다.",
      "concept": "로그 예측 → 실제 단위 복원 → 음수 보정 (p.54)",
      "lang": "python",
      "id": "ML.7-23c44d"
    },
    {
      "type": "mcq",
      "prompt": "[casual 노트북] 비회원(casual) 예측 변형에서 원 프로젝트와 달라지는 것은?",
      "choices": [
        "정답 y를 data['casual']로 바꾸고, 최종 파일을 datetime·casual 두 열로 저장한다",
        "registered를 입력에 넣는다",
        "count를 입력에 넣는다",
        "평가 지표를 RMSE로 바꾼다"
      ],
      "answer": "정답 y를 data['casual']로 바꾸고, 최종 파일을 datetime·casual 두 열로 저장한다",
      "explanation": "casual + registered = count이므로 casual을 예측할 때 registered·count를 넣으면 casual = count − registered로 계산되는 누수입니다. 분할·모델·로그 변환·RMSLE는 동일합니다.",
      "concept": "예측 목표만 변경, 누수 변수 제외 원칙은 동일 (casual 노트북 0, 3, 7)",
      "lang": "python",
      "id": "ML.7-5fb2ad"
    },
    {
      "type": "tf",
      "prompt": "[casual 노트북] casual 예측의 RF RMSLE 0.5794가 count 예측의 RF RMSLE 0.4425보다 크므로 casual 모델이 더 나쁜 모델이다.",
      "answer": false,
      "explanation": "정답(y)이 달라 두 점수는 같은 기준이 아닙니다. 노트북도 '기존 count 예측 점수와 혼용 금지'라고 하고, casual로 다시 학습한 세 모델끼리만 비교했습니다.",
      "concept": "비교는 같은 데이터·같은 정답·같은 지표에서만 (p.47, casual 노트북 12)",
      "lang": "python",
      "id": "ML.7-7aa2e4"
    },
    {
      "type": "mcq",
      "prompt": "[casual 노트북 실행 결과] casual 예측의 모델별 RMSLE와 과적합 결과다. 옳은 해석은?",
      "output": "               Model  Train RMSLE  Valid RMSLE     Gap\n0  Linear Regression       0.5945       0.6088  0.0144\n1   Ridge Regression       0.5946       0.6090  0.0144\n2      Random Forest       0.2964       0.5794  0.2830",
      "choices": [
        "RF가 0.5794로 가장 낮아 선택되었고, 이번에는 Ridge(0.6090)가 선형회귀(0.6088)보다 조금 높았다",
        "Ridge가 가장 낮다",
        "RF는 Gap이 가장 작다",
        "선형회귀가 최적 모델이다"
      ],
      "answer": "RF가 0.5794로 가장 낮아 선택되었고, 이번에는 Ridge(0.6090)가 선형회귀(0.6088)보다 조금 높았다",
      "explanation": "규제가 항상 성능을 올리는 것은 아닙니다. RF의 Gap(0.2830)은 가장 크지만 검증 RMSLE가 가장 낮아 best_name이 Random Forest가 되었습니다.",
      "concept": "검증 RMSLE 우선 → Gap 확인 (p.49, casual 노트북 12~13)",
      "lang": "python",
      "id": "ML.7-1c6c3d"
    },
    {
      "type": "mcq",
      "prompt": "[casual 노트북 실행 결과] count 모델과 casual 모델의 RF 변수 중요도 상위를 비교한 결과로 옳은 것은?",
      "output": "[casual]\n1          atemp    0.188584\n0           temp    0.177326\n2       humidity    0.142383\n29        hour_4    0.063032",
      "choices": [
        "count 모델은 hour 더미가 상위, casual 모델은 atemp·temp·humidity가 상위였다",
        "두 모델의 중요도 순위가 같다",
        "casual 모델에서 hour는 전혀 쓰이지 않았다",
        "casual 모델 1위는 workingday_1이다"
      ],
      "answer": "count 모델은 hour 더미가 상위, casual 모델은 atemp·temp·humidity가 상위였다",
      "explanation": "casual: atemp 0.189, temp 0.177, humidity 0.142, hour_4 0.063… / count: hour_4 0.161, hour_3 0.140… 정답이 바뀌면 모델이 많이 활용하는 변수도 달라집니다(원인 해석은 주의).",
      "concept": "변수 중요도 = 활용도 (p.48, 두 노트북 15)",
      "lang": "python",
      "id": "ML.7-ba1313"
    },
    {
      "type": "essay",
      "prompt": "[노트북 실행 결과] Baseline(LinearRegression) → Ridge → RandomForest 순서로 비교하는 이유와, 실행 결과(0.5956 / 0.5955 / 0.4425)를 해석하시오.",
      "answer": "Baseline은 첫 비교 기준 점수이고, 규제(Ridge)와 비선형(RF)을 차례로 더해야 성능 변화가 무엇 때문인지 설명할 수 있다. Ridge는 계수 안정화만 해서 선형회귀와 거의 같았고(0.0001 감소), RandomForest는 근무일×시간 같은 조건 조합을 트리 분할로 포착해 RMSLE를 약 0.153 낮췄다. 같은 검증셋·같은 RMSLE로 비교했기 때문에 이 차이를 모델 원리로 설명할 수 있다.",
      "keywords": [
        "기준|Baseline",
        "규제|계수",
        "비선형|조합",
        "같은 검증|같은 조건|공정"
      ],
      "explanation": "순서의 이유 → Ridge 결과 → RF 결과 → 공정 비교 조건.",
      "concept": "베이스라인 → 규제 → 비선형 (p.23~24, p.47)",
      "lang": "python",
      "id": "ML.7-b94e9e"
    },
    {
      "type": "essay",
      "prompt": "[노트북 Quiz 실행 결과] 시간 순서 검증이 필요한 이유를 무작위 분할과 비교하고, Quiz 4 결과(0.4425 → 0.5592)를 해석하시오.",
      "answer": "train_test_split의 무작위 분할은 과거와 미래 관측치를 섞어, 검증 시점과 가까운 데이터를 학습에 포함하므로 성능이 낙관적으로 나올 수 있다. 수요 예측은 과거로 학습해 이후 시점을 맞히는 문제이므로 날짜순 앞부분으로 학습하고 뒷부분으로 검증해야 실제 사용 상황을 재현한다. Quiz 4에서 시간 순서 검증 RMSLE가 0.5592로 무작위 0.4425보다 높게 나와 실제 미래 예측 오차가 더 클 수 있음을 보여준다.",
      "keywords": [
        "과거|미래",
        "섞",
        "낙관|높",
        "실제 상황|재현",
        "0.5592"
      ],
      "explanation": "무작위의 문제 → 시간 순서의 의미 → 결과 수치.",
      "concept": "검증 방식 = 실제 사용 상황의 재현 (p.27, p.52)",
      "lang": "python",
      "id": "ML.7-1b93c6"
    },
    {
      "type": "essay",
      "prompt": "[노트북 실행 결과] 학습·검증 RMSLE로 과적합 여부를 판단하는 방법을 쓰고, RF 결과(Train 0.2233, Valid 0.4425)를 해석하시오.",
      "answer": "먼저 검증 RMSLE가 낮은지 보고, 다음으로 학습 RMSLE와의 차이가 작은지 본다. 둘 다 크면 과소적합, 학습만 작고 검증이 크면 과적합, 둘 다 작고 비슷하면 적절한 학습이다. RF는 학습 0.2233에 비해 검증 0.4425로 차이(0.2193)가 커 과적합 경향이 있지만 검증 RMSLE가 세 모델 중 가장 낮아 최종 모델로 선택했다. 차이를 줄이려면 트리 깊이 축소나 리프 크기 확대를 검토한다.",
      "keywords": [
        "검증",
        "차이|Gap",
        "과적합",
        "가장 낮|선택",
        "깊이|리프"
      ],
      "explanation": "판단 순서 2단계 + 세 상태 + RF 수치 해석 + 개선 방향.",
      "concept": "모델 상태 판단 (p.49)",
      "lang": "python",
      "id": "ML.7-fbea6f"
    },
    {
      "type": "code",
      "prompt": "[p.37] X, y를 검증 비율 20%, random_state=RANDOM_STATE로 나누는 함수를 호출하세요.",
      "answer": "train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE)",
      "acceptableAnswers": [
        "train_test_split(X, y, test_size=0.2, random_state=100)"
      ],
      "blocks": [
        "train_test_split(",
        "X",
        ",",
        "y",
        ",",
        "test_size=0.2",
        ",",
        "random_state=RANDOM_STATE",
        ")"
      ],
      "distractors": [
        "train_size=0.2",
        "test_size=20",
        "shuffle=False"
      ],
      "explanation": "test_size=0.2가 검증 20%입니다. 결과는 X_train, X_valid, y_train, y_valid 순서로 받습니다.",
      "concept": "train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE) (p.37)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-8ef8af"
    },
    {
      "type": "code",
      "prompt": "[p.42] StandardScaler 다음에 LinearRegression이 오는 Pipeline을 만드세요. (단계 이름 'scaler', 'model')",
      "answer": "Pipeline([('scaler', StandardScaler()), ('model', LinearRegression())])",
      "blocks": [
        "Pipeline(",
        "[",
        "('scaler', StandardScaler())",
        ",",
        "('model', LinearRegression())",
        "]",
        ")"
      ],
      "distractors": [
        "Pipeline(('scaler',",
        "StandardScaler",
        "make_pipeline("
      ],
      "explanation": "Pipeline에는 (이름, 객체) 튜플의 리스트를 넘깁니다. 순서대로 실행되므로 스케일러가 먼저입니다.",
      "concept": "Pipeline + StandardScaler (p.42)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-dadd24"
    },
    {
      "type": "code",
      "prompt": "[p.44] 규제 강도 10.0인 Ridge 모델 객체를 만드세요.",
      "answer": "Ridge(alpha=10.0)",
      "acceptableAnswers": [
        "Ridge(alpha=10)"
      ],
      "blocks": [
        "Ridge(",
        "alpha=10.0",
        ")"
      ],
      "distractors": [
        "Ridge(lambda=10.0)",
        "Ridge(C=10.0)",
        "Lasso(alpha=10.0)"
      ],
      "explanation": "Ridge의 규제 강도 인자는 alpha입니다. 크면 계수를 더 줄이지만 과소적합 위험이 있습니다.",
      "concept": "Ridge(alpha=10.0) (p.44)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-b08317"
    },
    {
      "type": "code",
      "prompt": "[p.45] 트리 250개, 잎 최소 데이터 2, random_state=RANDOM_STATE, CPU 전부 사용하는 RandomForestRegressor를 만드세요.",
      "answer": "RandomForestRegressor(n_estimators=250, min_samples_leaf=2, random_state=RANDOM_STATE, n_jobs=-1)",
      "acceptableAnswers": [
        "RandomForestRegressor(n_estimators=250, max_depth=None, min_samples_leaf=2, random_state=RANDOM_STATE, n_jobs=-1)",
        "RandomForestRegressor(n_estimators=250, min_samples_leaf=2, random_state=100, n_jobs=-1)"
      ],
      "blocks": [
        "RandomForestRegressor(",
        "n_estimators=250",
        ",",
        "min_samples_leaf=2",
        ",",
        "random_state=RANDOM_STATE",
        ",",
        "n_jobs=-1",
        ")"
      ],
      "distractors": [
        "n_jobs=1",
        "min_samples_split=2",
        "RandomForestClassifier("
      ],
      "explanation": "회귀이므로 Regressor입니다. n_jobs=-1은 가능한 CPU 코어를 모두 사용, min_samples_leaf=2는 과적합 완화입니다.",
      "concept": "RandomForestRegressor 설정 (p.45)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-a416cd"
    },
    {
      "type": "code",
      "prompt": "[p.54] 로그 예측값 pred_log를 대여량으로 복원하고 음수를 0으로 보정하는 식을 쓰세요.",
      "answer": "np.clip(np.expm1(pred_log), 0, None)",
      "blocks": [
        "np.clip(",
        "np.expm1(pred_log)",
        ",",
        "0",
        ",",
        "None",
        ")"
      ],
      "distractors": [
        "np.log1p(pred_log)",
        "np.clip(pred_log, 0, None)",
        "np.exp(pred_log)"
      ],
      "explanation": "expm1(x) = e^x − 1로 log1p를 되돌립니다. clip의 상한 None은 '제한 없음'입니다.",
      "concept": "복원 + 음수 보정 (p.39, p.54)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-e4174d"
    },
    {
      "type": "code",
      "prompt": "[p.38] RMSLE를 계산하는 return 식을 쓰세요. (mean_squared_log_error, y_true, clipped_pred 사용)",
      "answer": "np.sqrt(mean_squared_log_error(y_true, clipped_pred))",
      "blocks": [
        "np.sqrt(",
        "mean_squared_log_error(y_true, clipped_pred)",
        ")"
      ],
      "distractors": [
        "mean_squared_error(",
        "np.log(",
        "np.sqrt(mean_squared_log_error(clipped_pred, y_true))"
      ],
      "explanation": "mean_squared_log_error가 로그 제곱 오차의 평균, np.sqrt가 제곱근입니다. 인자 순서는 (실제, 예측)입니다.",
      "concept": "RMSLE 함수 (p.38)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-7bf95a"
    },
    {
      "type": "code",
      "prompt": "[p.54] 선택한 best_model을 전체 X와 로그 변환한 y로 다시 학습하세요.",
      "answer": "best_model.fit(X, np.log1p(y))",
      "blocks": [
        "best_model.fit(",
        "X",
        ",",
        "np.log1p(y)",
        ")"
      ],
      "distractors": [
        "best_model.fit(X_train, y_train_log)",
        "np.expm1(y)",
        "best_model.predict("
      ],
      "explanation": "제출 전에는 검증셋까지 포함한 전체 Train으로 재학습합니다. 정답은 학습 때와 같이 log1p 단위입니다.",
      "concept": "최종 재학습 (p.54)",
      "lang": "python",
      "check": "text",
      "id": "ML.7-daff89"
    }
  ]
};
