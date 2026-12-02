// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.2",
  "chapterId": "ML",
  "title": "9주차 LightGBM② — 이상거래 탐지 실습·평가·튜닝",
  "note": [
    {
      "title": "데이터와 전처리",
      "blocks": [
        {
          "type": "p",
          "text": "fraud.csv: 1,852,394건 × 22열, 결측 없음. 정상 1,842,743건(0.9948) / 이상거래 9,651건(0.0052) → 불균형 이진분류 (노트북)"
        },
        {
          "type": "table",
          "caption": "8단계 파이프라인 (p.19)",
          "headers": [
            "단계",
            "코드",
            "역할"
          ],
          "rows": [
            [
              "1",
              "read_csv",
              "데이터 불러오기"
            ],
            [
              "2",
              "drop / to_datetime",
              "불필요 변수 제거·날짜 변환"
            ],
            [
              "3",
              "Feature Eng.",
              "Z-score, distance, age 생성"
            ],
            [
              "4",
              "get_dummies",
              "문자 변수 숫자화"
            ],
            [
              "5",
              "Time Split",
              "과거 학습·이후 평가"
            ],
            [
              "6",
              "LightGBM",
              "fit, predict_proba"
            ],
            [
              "7",
              "AUC",
              "확률 순위 평가"
            ],
            [
              "8",
              "Random Search",
              "하이퍼파라미터 튜닝"
            ]
          ]
        },
        {
          "type": "code",
          "code": "data.drop(['first','last','street','city','state','zip','trans_num',\n           'unix_time','job','merchant'], axis=1, inplace=True)   # axis=1: 열 삭제, inplace=True: 원본 반영\ndata['trans_date_trans_time'] = pd.to_datetime(data['trans_date_trans_time'])\ndata['hour'] = data['trans_date_trans_time'].dt.hour\ndata['dayofweek'] = data['trans_date_trans_time'].dt.dayofweek",
          "lang": "python"
        },
        {
          "type": "list",
          "items": [
            "식별 정보(first, last, street, trans_num): 개인 식별만, 일반화에 약함 (p.23)",
            "지역 문자열(city, state, zip): 그대로 쓰기보다 다른 변수로 요약 (p.23)",
            "cc_num: Z-score 계산에만 쓰고 제거 → 식별자 과적합 방지 (p.29)",
            "lat/long/merch_lat/merch_long: 거리 계산 후 중복 원본 제거, dob → age 후 제거 (p.29)"
          ]
        }
      ]
    },
    {
      "title": "특이한 전처리: Z-score·거리",
      "blocks": [
        {
          "type": "p",
          "text": "같은 50만 원도 고객마다 의미가 다름 → 원본 금액 대신 '평소 패턴에서 얼마나 벗어났는지'를 새 변수로 (p.17)"
        },
        {
          "type": "code",
          "code": "Z = (이번 값 − 평소 평균) / 평소 표준편차",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "|Z| 해석 (p.24)",
          "headers": [
            "|Z|",
            "해석"
          ],
          "rows": [
            [
              "0~1",
              "평소와 비슷"
            ],
            [
              "1~3",
              "다소 이례적"
            ],
            [
              "3 이상",
              "강한 이상 신호"
            ]
          ]
        },
        {
          "type": "code",
          "code": "# 누수 방지: 2019년 과거 거래만 기준으로\nreference_data = data[data['trans_date_trans_time'] < '2020-01-01'].copy()\namt_info = reference_data.groupby('cc_num')['amt'].agg(['mean','std']).reset_index()\ndata = data.merge(amt_info, on='cc_num', how='left')\ndata['amt_z_score'] = (data['amt'] - data['mean']) / data['std']\ndata.drop(['mean','std'], axis=1, inplace=True)\n\n# 고객 × 업종 기준\ncategory_info = reference_data.groupby(['cc_num','category'])['amt'].agg(['mean','std']).reset_index()",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "세 가지 Z-score",
          "headers": [
            "변수",
            "groupby 기준",
            "의미"
          ],
          "rows": [
            [
              "amt_z_score",
              "cc_num",
              "고객의 전체 소비 기준 대비 큰 금액인가"
            ],
            [
              "cat_z_score",
              "cc_num + category",
              "고객의 해당 업종 소비 기준 대비 (소비 맥락 반영)"
            ],
            [
              "distance_z_score",
              "cc_num의 distance",
              "평소 결제 거리(활동 반경) 밖인가"
            ]
          ]
        },
        {
          "type": "p",
          "text": "거리: 위도·경도 그대로는 의미가 약함 → 두 지점 사이 거리(km)로. 노트북은 numpy Haversine 벡터 계산(지구 반지름 6371.0088), 슬라이드는 geopy (p.27~28)."
        },
        {
          "type": "code",
          "code": "data[['amt_z_score','cat_z_score','distance_z_score']] = (\n    data[[...]].replace([np.inf, -np.inf], np.nan).fillna(0))   # 표준편차 0·데이터 1건 → NaN/inf 정리\ndata = pd.get_dummies(data, columns=['category','gender'], drop_first=True)\ndata.set_index('trans_date_trans_time', inplace=True)        # 시간 기준 분리 준비",
          "lang": "python"
        },
        {
          "type": "warn",
          "text": "신호가 크다고 반드시 사기는 아님 → 모델이 참고할 단서 (p.17). 기준을 미래 거래까지 포함해 계산하면 데이터 누수"
        },
        {
          "type": "tip",
          "text": "피처 변환 원칙: '값 그대로'가 아니라 '관계(차이·거리·비율)'로 (p.27)"
        }
      ]
    },
    {
      "title": "분리·학습·확률",
      "blocks": [
        {
          "type": "code",
          "code": "train = data[data.index <  '2020-07-01']   # 과거로 학습\ntest  = data[data.index >= '2020-07-01']   # 이후로 평가 (테스트 비율 0.2838)\nX_train, y_train = train.drop('is_fraud', axis=1), train['is_fraud']\n\nmodel_1 = lgb.LGBMClassifier(random_state=100)\nmodel_1.fit(X_train, y_train)\npred_1  = model_1.predict(X_test)                # 0/1 (0.5 기준)\nproba_1 = model_1.predict_proba(X_test)[:, 1]    # 이상거래 확률 ★",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "무작위 vs 시간 기준 분리 (p.31)",
          "headers": [
            "방식",
            "학습",
            "평가",
            "문제"
          ],
          "rows": [
            [
              "무작위",
              "과거·미래 섞임",
              "과거·미래 섞임",
              "미래 패턴 누수 → 점수 과대"
            ],
            [
              "시간 기준",
              "과거만",
              "미래만",
              "없음 → 실전과 동일"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "predict vs predict_proba (p.38)",
          "headers": [
            "구분",
            "predict()",
            "predict_proba()"
          ],
          "rows": [
            [
              "출력",
              "최종 라벨 0/1 (0.5 기준)",
              "클래스별 확률, [:, 1] = 이상거래 확률"
            ],
            [
              "특징",
              "얼마나 이상한지 정보 없음, 기준 조절 불가",
              "위험도 순위, 탐지 민감도(임계값) 조절 가능"
            ],
            [
              "사용",
              "정확도·혼동행렬",
              "AUC·위험도 순위·임계값"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "불균형 데이터에서는 확률이 0.5를 넘기 어려움 → 이상거래 탐지의 기본 출력은 확률 (p.37)"
        }
      ]
    },
    {
      "title": "평가: AUC·임계값",
      "blocks": [
        {
          "type": "code",
          "code": "Accuracy 0.9977   ROC-AUC 0.8903   (기본 모델, 노트북)\nconfusion_matrix (0.5)\n[[523075    574]   ← 실제 정상: TN, FP\n [   623   1389]]  ← 실제 이상: FN, TP\nclass 1: precision 0.71 / recall 0.69 / f1 0.70 (support 2012)",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "ROC: 임계값을 높은 값부터 낮추며 (FPR, TPR)을 찍어 연결, 곡선 아래 면적 = AUC. TPR = TP ÷ 실제 이상 수, FPR = FP ÷ 실제 정상 수 (p.39)."
        },
        {
          "type": "p",
          "text": "AUC = 이상거래 1건이 정상 1건보다 높은 점수를 받을 확률. 이상 4 × 정상 6 = 24쌍 중 21쌍 맞으면 0.875. 임계값과 무관 → 모델 비교의 기본 지표 (p.40)."
        },
        {
          "type": "table",
          "caption": "AUC 해석 (p.40)",
          "headers": [
            "AUC",
            "해석"
          ],
          "rows": [
            [
              "0.5",
              "무작위"
            ],
            [
              "0.7~0.8",
              "보통"
            ],
            [
              "0.8~0.9",
              "좋음"
            ],
            [
              "0.9 이상",
              "매우 좋음"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "임계값 비교 (노트북 실행 결과, class 1)",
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
          "type": "tip",
          "text": "임계값 ↓ → FN ↓(놓침 감소)·FP ↑(오탐 증가) → Recall ↑ Precision ↓. FN 비용(도용 피해)이 크면 ↓, 검토 인력이 적으면 ↑ (p.42)"
        }
      ]
    },
    {
      "title": "튜닝·조기 종료·중요도",
      "blocks": [
        {
          "type": "table",
          "caption": "Grid vs Randomized (p.45)",
          "headers": [
            "구분",
            "GridSearchCV",
            "RandomizedSearchCV"
          ],
          "rows": [
            [
              "평가 수",
              "모든 조합",
              "n_iter개만 무작위"
            ],
            [
              "시간",
              "큼",
              "조절 가능"
            ],
            [
              "누락",
              "없음",
              "가능"
            ],
            [
              "적합",
              "후보 적을 때",
              "후보 많을 때 (LightGBM)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "RandomizedSearchCV 인자",
          "headers": [
            "이름",
            "의미",
            "값 고르는 법"
          ],
          "rows": [
            [
              "param_distributions",
              "후보 목록 딕셔너리",
              "후보가 많을수록 시간 증가"
            ],
            [
              "n_iter",
              "평가할 조합 수",
              "노트북 4 (수업 시간용), 슬라이드 30"
            ],
            [
              "scoring",
              "최적 조합 선택 기준",
              "불균형이므로 'roc_auc'"
            ],
            [
              "cv",
              "교차검증 방식",
              "시간 데이터는 TimeSeriesSplit(n_splits=3)"
            ],
            [
              "n_jobs",
              "사용할 CPU 코어",
              "-1 = 전부"
            ]
          ]
        },
        {
          "type": "code",
          "code": "best_params_ = {'subsample': 1, 'n_estimators': 500, 'max_depth': 15,\n                'learning_rate': 0.3, 'lambda_l2': 20, 'lambda_l1': 20}\n튜닝 후 ROC-AUC 0.9960 (기본 0.8903) · 탐색 시간 140.62초",
          "lang": "text"
        },
        {
          "type": "code",
          "code": "d_train = lgb.Dataset(X_train, label=y_train)\nnum_boost_round = params_set.pop('n_estimators', 100)   # train()은 별도 인자\nmodel_3 = lgb.train(params_set, d_train, num_boost_round=num_boost_round,\n                    valid_sets=[d_val],\n                    callbacks=[lgb.early_stopping(stopping_rounds=50)])\npred_3 = model_3.predict(X_test)   # ★ train() 모델의 predict는 확률",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "조기 종료 결과: [50] 0.994825 → [100] 0.994951 → best iteration [54] 0.994952, 테스트 AUC 0.9929 (노트북)."
        },
        {
          "type": "table",
          "caption": "변수 중요도 해석 (p.50)",
          "headers": [
            "잘못된 해석",
            "올바른 해석"
          ],
          "rows": [
            [
              "이 변수가 사기의 원인",
              "모델이 많이 쓴 신호"
            ],
            [
              "값이 크면 확률 상승",
              "방향은 알 수 없음 (→ SHAP·부분의존도)"
            ],
            [
              "상위 변수만 있으면 충분",
              "상관 변수·전처리에 따라 변동"
            ]
          ]
        },
        {
          "type": "p",
          "text": "split = 분할에 사용된 횟수(기본값), gain = 줄인 손실의 합(해석에 권장). 직접 만든 Z-score가 상위면 피처 엔지니어링 효과 확인 (p.50)."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 다음 실행 결과로 판단한 이 문제의 성격과 주의점으로 옳은 것은?",
      "code": "class_ratio = data['is_fraud'].value_counts(normalize=True).sort_index()",
      "output": "           거래 건수      비율\n정상거래(0)  1842743  0.9948\n이상거래(1)     9651  0.0052",
      "choices": [
        "불균형 이진분류 — Accuracy만으로 평가하면 안 된다",
        "균형 잡힌 이진분류 — Accuracy로 충분하다",
        "회귀 문제 — RMSE로 평가한다",
        "다중분류 — 클래스가 2개 이상이다"
      ],
      "answer": "불균형 이진분류 — Accuracy만으로 평가하면 안 된다",
      "explanation": "is_fraud가 0/1인 이진분류이고, 이상거래가 0.52%뿐인 불균형 데이터입니다. 모두 정상으로 예측해도 Accuracy가 99.5%가 되므로 Recall·Precision·F1·AUC를 함께 봐야 합니다.",
      "concept": "불균형 이진분류 = 정상(0)이 압도적으로 많음 → 정확도의 함정 (p.7, p.20)",
      "lang": "python",
      "id": "ML.2-70e2ed"
    },
    {
      "type": "fill",
      "prompt": "[p.23] 열(column)을 삭제하고 원본 데이터프레임에 바로 반영하려면 빈칸에 들어갈 값은?",
      "code": "data.drop(['first','last','street','city','state','zip',\n           'trans_num','unix_time','job','merchant'], axis=____, inplace=True)",
      "answer": "1",
      "acceptableAnswers": [
        "'columns'"
      ],
      "explanation": "axis=1은 열 방향 삭제, axis=0은 행 삭제입니다. inplace=True는 새 객체를 반환하지 않고 원래 데이터프레임에 변경 내용을 반영합니다.",
      "concept": "axis=1: 열 삭제 / inplace=True: 원본에 반영 (p.23)",
      "lang": "python",
      "id": "ML.2-b16872"
    },
    {
      "type": "mcq",
      "prompt": "[p.23] first, last, street, trans_num 열을 제거하는 이유는?",
      "choices": [
        "개인 식별 정보라 일반화(새 거래 예측)에 도움이 적어서",
        "결측치가 많아서",
        "숫자형이라서",
        "정답 is_fraud와 똑같은 값이라서"
      ],
      "answer": "개인 식별 정보라 일반화(새 거래 예측)에 도움이 적어서",
      "explanation": "이름·주소·거래번호는 특정인을 식별할 뿐 새로운 거래의 사기 여부를 판단하는 일반 패턴이 되지 못합니다. 노트북 결측 비율은 모든 열이 0.0이었습니다.",
      "concept": "식별 정보: 개인 식별만, 일반화에 약함 / 지역 문자열: 다른 변수로 요약 (p.23)",
      "lang": "python",
      "id": "ML.2-c4c816"
    },
    {
      "type": "fill",
      "prompt": "[p.23] 문자열로 저장된 거래 시각을 날짜·시간 자료형으로 바꾸는 함수는? (pd.____ )",
      "code": "data['trans_date_trans_time'] = pd.____(data['trans_date_trans_time'])\ndata['hour'] = data['trans_date_trans_time'].dt.hour",
      "answer": "to_datetime",
      "explanation": "pd.to_datetime()으로 바꿔야 .dt.hour, .dt.dayofweek 같은 날짜 접근자를 쓸 수 있고, 시간 기준 Train/Test 분리도 가능합니다.",
      "concept": "pd.to_datetime(): 문자열 → 날짜 자료형, .dt 접근자로 시·요일 추출 (p.23, 노트북 2.2)",
      "lang": "python",
      "id": "ML.2-e4c937"
    },
    {
      "type": "predict",
      "prompt": "[노트북 실행 결과] 다음 코드의 출력은?",
      "code": "example_mean = 50000\nexample_std = 20000\nexample_amount = 110000\nexample_z = (example_amount - example_mean) / example_std\nprint(\"Z-score :\", example_z)",
      "output": "Z-score : 3.0",
      "choices": [
        "Z-score : 3.0",
        "Z-score : 5.5",
        "Z-score : 2.2",
        "Z-score : 60000"
      ],
      "answer": "Z-score : 3.0",
      "explanation": "(110,000 − 50,000) ÷ 20,000 = 3.0. 평균보다 표준편차 3개만큼 큰 결제라는 뜻이고, |Z| 3 이상은 강한 이상 신호로 봅니다.",
      "concept": "Z = (현재값 − 평균) / 표준편차 / |Z| 0~1 평소, 1~3 다소 이례, 3 이상 강한 신호 (p.24, 노트북 3.1)",
      "lang": "python",
      "id": "ML.2-a90e47"
    },
    {
      "type": "mcq",
      "prompt": "[p.24] 고객 A(평소 평균 3만 원, 표준편차 1만 원)와 고객 B(평균 100만 원, 표준편차 20만 원)가 똑같이 50만 원을 결제했다. Z-score 해석으로 옳은 것은?",
      "choices": [
        "A는 +47.0으로 강한 이상 신호, B는 −2.5로 평소보다 작은 결제",
        "둘 다 50만 원이므로 Z-score가 같다",
        "A는 −2.5, B는 +47.0",
        "A·B 모두 3 이상으로 강한 이상 신호"
      ],
      "answer": "A는 +47.0으로 강한 이상 신호, B는 −2.5로 평소보다 작은 결제",
      "explanation": "A: (500,000 − 30,000) ÷ 10,000 = +47.0, B: (500,000 − 1,000,000) ÷ 200,000 = −2.5. 같은 금액도 개인 기준에 따라 전혀 다른 신호가 됩니다.",
      "concept": "Z-score: 절대 금액이 아니라 개인의 평소 소비 기준에서 벗어난 정도 → groupby('cc_num') (p.24)",
      "lang": "python",
      "id": "ML.2-819b45"
    },
    {
      "type": "fill",
      "prompt": "[노트북 코드] 고객별 거래금액 평균·표준편차를 구하려면 빈칸에 들어갈 열 이름은?",
      "code": "amt_info = reference_data.groupby('____')['amt'].agg(['mean','std']).reset_index()",
      "answer": "cc_num",
      "explanation": "cc_num(카드 번호)이 고객을 구분하는 열입니다. 고객별로 묶어 평균·표준편차를 구한 뒤 merge로 원본 거래에 붙이고 Z-score를 계산합니다.",
      "concept": "개인 기준: groupby('cc_num') / 업종까지: groupby(['cc_num','category']) (p.24~26)",
      "lang": "python",
      "id": "ML.2-f4dc62"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 다음 실행 결과에서 2번 거래(amt 220.11)의 amt_z_score 1.603532가 뜻하는 것은?",
      "code": "data[['amt','mean','std','amt_z_score']].head()",
      "output": "      amt       mean         std  amt_z_score\n0    4.97  84.862231  122.259802    -0.653463\n1  107.23  54.827075  129.107816     0.405885\n2  220.11  63.149424   97.884269     1.603532\n3   45.00  75.814038  159.651299    -0.193008\n4   41.96  94.570076   88.280649    -0.595941",
      "choices": [
        "이 고객의 평소 평균보다 표준편차 약 1.6개만큼 큰 결제",
        "사기 확률이 160%",
        "전체 고객 평균보다 1.6배 큰 결제",
        "이 고객의 평소보다 작은 결제"
      ],
      "answer": "이 고객의 평소 평균보다 표준편차 약 1.6개만큼 큰 결제",
      "explanation": "(220.11 − 63.149424) ÷ 97.884269 ≈ 1.60. 비교 기준은 '전체 고객'이 아니라 그 고객 자신의 과거 평균·표준편차입니다. |Z| 1~3이므로 '다소 이례적' 수준이고, 0번 거래(−0.65)는 평소보다 작은 결제입니다.",
      "concept": "Z = (현재값 − 고객 평균) / 고객 표준편차, 확률이 아니라 '표준편차 몇 개'의 거리 (노트북 3.2)",
      "lang": "python",
      "id": "ML.2-21f3ad"
    },
    {
      "type": "mcq",
      "prompt": "[p.26] cat_z_score를 amt_z_score와 별도로 만드는 이유는?",
      "choices": [
        "같은 고객이라도 업종(식료품·여행 등)마다 평소 결제 금액이 달라 소비 맥락을 반영하려고",
        "업종 변수를 지우기 위해",
        "amt_z_score가 계산 오류를 내기 때문에",
        "고객 수를 줄이기 위해"
      ],
      "answer": "같은 고객이라도 업종(식료품·여행 등)마다 평소 결제 금액이 달라 소비 맥락을 반영하려고",
      "explanation": "amt_z_score는 고객의 전체 소비 기준, cat_z_score는 groupby(['cc_num','category'])로 같은 고객의 같은 업종 소비만 묶은 기준입니다. 편의점에서 100만 원은 여행사 100만 원과 의미가 다릅니다.",
      "concept": "amt_z_score: 고객 전체 기준 / cat_z_score: 고객 × 업종 기준 → 맥락 있는 이상 신호 (p.26)",
      "lang": "python",
      "id": "ML.2-92f3cc"
    },
    {
      "type": "mcq",
      "prompt": "[노트북] 노트북에서 Z-score의 평균·표준편차를 2019년 거래(reference_data)로만 계산한 이유는?",
      "choices": [
        "평가 대상인 미래 거래 정보가 기준에 섞이는 데이터 누수를 막으려고",
        "2019년 데이터가 더 정확해서",
        "계산 속도를 높이려고",
        "2020년 데이터에 결측치가 많아서"
      ],
      "answer": "평가 대상인 미래 거래 정보가 기준에 섞이는 데이터 누수를 막으려고",
      "explanation": "평균·표준편차에 테스트 기간(2020-07-01 이후) 거래가 포함되면 미래 정보가 학습 입력에 반영되어 평가 점수가 과대평가됩니다. 과거로 만든 기준을 이후 거래에 적용하는 것이 실제 운영과 같은 조건입니다.",
      "concept": "데이터 누수 방지: 기준(평균·표준편차)은 과거 데이터로만 → 이후 거래에 적용 (노트북 3.1)",
      "lang": "python",
      "id": "ML.2-e0778e"
    },
    {
      "type": "mcq",
      "prompt": "[p.27] 고객의 평소 결제 거리가 평균 5km인데 이번 결제가 325km라면? (평소 300km씩 출장 다니는 고객과 비교)",
      "choices": [
        "5km 고객에게는 강한 이상, 300km 고객에게는 정상 범위 → 거리도 개인 기준 Z-score가 필요",
        "둘 다 325km이므로 똑같이 이상",
        "거리는 이상거래와 무관하다",
        "위도·경도 원본을 그대로 쓰는 것이 더 좋다"
      ],
      "answer": "5km 고객에게는 강한 이상, 300km 고객에게는 정상 범위 → 거리도 개인 기준 Z-score가 필요",
      "explanation": "거리도 금액처럼 개인마다 평소 범위가 다릅니다. 그래서 distance를 만든 뒤 고객별 평균·표준편차로 distance_z_score를 만듭니다. 좌표 원본은 의미가 약하고 과적합 위험이 있어 제거합니다.",
      "concept": "위도·경도 → 거리(km) → 개인 기준 distance_z_score / '값 그대로'가 아니라 '관계'로 (p.27)",
      "lang": "python",
      "id": "ML.2-38613c"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드] 다음 코드에서 inf/NaN을 0으로 바꾸는 이유는?",
      "code": "data[['amt_z_score', 'cat_z_score', 'distance_z_score']] = (\n    data[['amt_z_score', 'cat_z_score', 'distance_z_score']]\n    .replace([np.inf, -np.inf], np.nan)\n    .fillna(0)\n)",
      "choices": [
        "표준편차가 0이거나 기준 거래가 1건뿐인 그룹에서는 나눗셈 결과가 inf 또는 NaN이 되기 때문",
        "Z-score를 모두 0으로 만들어 정규화하기 위해",
        "이상거래를 지우기 위해",
        "LightGBM은 0을 무시하기 때문"
      ],
      "answer": "표준편차가 0이거나 기준 거래가 1건뿐인 그룹에서는 나눗셈 결과가 inf 또는 NaN이 되기 때문",
      "explanation": "std가 0이면 0으로 나눠 inf, 데이터가 1건이면 std가 NaN이라 Z-score가 NaN이 됩니다. 기준 기간에 없던 고객도 merge 결과가 NaN입니다. 노트북은 이를 '평소와 같음'인 0으로 채워 학습 가능하게 정리했습니다.",
      "concept": "Z-score 계산 후 NaN 처리: replace([inf, -inf], nan) → fillna(0) (노트북 3.8)",
      "lang": "python",
      "id": "ML.2-47a31a"
    },
    {
      "type": "fill",
      "prompt": "[p.30] category·gender를 0/1 더미 열로 바꾸면서 중복되는 첫 범주 열을 제거하려면 빈칸은?",
      "code": "data = pd.get_dummies(data, columns=['category','gender'], ____=True)",
      "answer": "drop_first",
      "explanation": "drop_first=True는 각 범주의 첫 번째 더미 열을 지웁니다. 나머지 열이 모두 0이면 첫 범주라는 뜻이므로 정보 손실이 없고 중복이 줄어듭니다.",
      "concept": "get_dummies(): 문자 범주 → 0/1 열 / drop_first=True: 중복되는 첫 범주 제거 (p.30)",
      "lang": "python",
      "id": "ML.2-6ac3ab"
    },
    {
      "type": "mcq",
      "prompt": "[p.30] data.set_index('trans_date_trans_time', inplace=True)를 하는 목적은?",
      "choices": [
        "거래 시각을 인덱스로 두어 data.index < '2020-07-01'처럼 시간 기준으로 나누기 위해",
        "거래 시각을 삭제하기 위해",
        "정렬 속도를 높이려고",
        "중복 거래를 제거하려고"
      ],
      "answer": "거래 시각을 인덱스로 두어 data.index < '2020-07-01'처럼 시간 기준으로 나누기 위해",
      "explanation": "시간 인덱스가 있으면 train = data[data.index < '2020-07-01']처럼 기준일로 바로 분리할 수 있습니다. 인덱스가 된 시각은 입력 변수(X)에서도 빠집니다.",
      "concept": "set_index(): 거래 날짜를 인덱스로 → 시간 기준 train/test 분리 가능 (p.30)",
      "lang": "python",
      "id": "ML.2-a6f6dc"
    },
    {
      "type": "order",
      "prompt": "[p.19] 이상거래 탐지 실습 8단계를 순서대로 놓으세요.",
      "lines": [
        "read_csv — 데이터 불러오기",
        "drop / to_datetime — 불필요 변수 제거·날짜 변환",
        "Z-score·distance·age 생성",
        "get_dummies — 문자 변수 숫자화",
        "시간 기준 Train/Test 분리",
        "LightGBM fit · predict_proba",
        "ROC-AUC로 확률 순위 평가",
        "RandomizedSearchCV 튜닝"
      ],
      "explanation": "데이터 준비(1~2) → 피처 엔지니어링(3~4) → 분리·학습(5~6) → 평가·튜닝(7~8). 피처 엔지니어링이 분리보다 먼저인 이유는 같은 변환을 학습·평가 데이터에 똑같이 적용하기 위해서이며, 기준값은 과거 데이터로만 계산합니다.",
      "concept": "전처리·피처 엔지니어링으로 이상 신호 생성 → LightGBM 확률 학습 → AUC로 위험 순위 평가 (p.19)",
      "lang": "text",
      "id": "ML.2-ea4609"
    },
    {
      "type": "mcq",
      "prompt": "[p.31] 무작위 분할 대신 2020-07-01 기준 시간 분할을 쓰는 이유는?",
      "choices": [
        "무작위로 나누면 학습셋에 미래 거래가 섞여 미래 패턴이 누수되고 점수가 과대평가되기 때문",
        "시간 분할이 학습 데이터를 더 많이 남기기 때문",
        "무작위 분할은 이상거래를 모두 제거하기 때문",
        "LightGBM은 시간 순서가 없으면 학습할 수 없기 때문"
      ],
      "answer": "무작위로 나누면 학습셋에 미래 거래가 섞여 미래 패턴이 누수되고 점수가 과대평가되기 때문",
      "explanation": "거래 데이터는 시계열 성격이므로 과거로 학습하고 이후 기간으로 평가해야 실제 운영(앞으로 들어올 거래 예측)과 같은 조건이 됩니다.",
      "concept": "시계열 성격 데이터 = 시간 순서 유지 분할 → 평가 점수가 운영 성능에 가까워짐 (p.31)",
      "lang": "python",
      "id": "ML.2-6ecfc9"
    },
    {
      "type": "predict",
      "prompt": "[노트북 실행 결과] 다음 코드의 출력에 가장 가까운 값은? (전체 1,852,394건)",
      "code": "train = data[data.index < '2020-07-01']\ntest = data[data.index >= '2020-07-01']\nlen(test) / len(data)",
      "choices": [
        "0.2837738623640543",
        "0.5",
        "0.0052",
        "0.7162261376359457"
      ],
      "answer": "0.2837738623640543",
      "explanation": "2020-07-01 이후 거래가 전체의 약 28.4%(525,661건)입니다. 0.7162는 학습셋 비율이고, 0.0052는 이상거래 비율입니다.",
      "concept": "시간 기준 분리 → 테스트 비율은 기준일에 따라 결정됨 (노트북 4.0)",
      "lang": "python",
      "id": "ML.2-925cdf"
    },
    {
      "type": "mcq",
      "prompt": "[p.38] predict()와 predict_proba()에 대한 설명으로 틀린 것은?",
      "choices": [
        "predict()로도 임계값을 0.2로 바꿔 판정할 수 있다",
        "predict()는 0.5 기준의 최종 라벨(0/1)을 낸다",
        "predict_proba()는 [정상 확률, 이상 확률] 2열을 낸다",
        "AUC 계산에는 predict_proba()[:, 1]을 쓴다"
      ],
      "answer": "predict()로도 임계값을 0.2로 바꿔 판정할 수 있다",
      "explanation": "predict()는 이미 0.5로 잘라낸 라벨이라 '얼마나 이상한지' 정보가 없고 기준을 조절할 수 없습니다. 임계값을 바꾸려면 (proba_1 > 0.2).astype('int')처럼 확률에 직접 기준을 적용해야 합니다.",
      "concept": "predict(): 라벨, 기준 조절 불가 / predict_proba()[:, 1]: 위험 순위·AUC·임계값 조정 (p.38)",
      "lang": "python",
      "id": "ML.2-6599d9"
    },
    {
      "type": "fill",
      "prompt": "[노트북 코드] 이상거래(클래스 1) 확률만 뽑으려면 빈칸에 들어갈 인덱싱은?",
      "code": "proba_1 = model_1.predict_proba(X_test)____",
      "answer": "[:, 1]",
      "acceptableAnswers": [
        "[:,1]"
      ],
      "explanation": "predict_proba()는 (행 수, 2) 배열로 0열이 정상 확률, 1열이 이상거래 확률입니다. [:, 1]은 '모든 행의 1번 열'입니다. 노트북 출력 shape=(525661, 2).",
      "concept": "predict_proba() → [:, 0] 정상 확률, [:, 1] 이상거래 확률 (노트북 4.2)",
      "lang": "python",
      "id": "ML.2-527e95"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 기본 모델(임계값 0.5)의 실행 결과를 바르게 해석한 것은?",
      "code": "print(accuracy_score(y_test, pred_1))\nprint(confusion_matrix(y_test, pred_1))\nprint(classification_report(y_test, pred_1))",
      "output": "0.9977228670188582\n[[523075    574]\n [   623   1389]]\n              precision    recall  f1-score   support\n           0       1.00      1.00      1.00    523649\n           1       0.71      0.69      0.70      2012",
      "choices": [
        "Accuracy는 불균형 때문에 높게 나왔고, 실제 이상거래 2,012건 중 623건(약 31%)을 놓쳤다",
        "Accuracy 0.9977이므로 이상거래도 99.77% 탐지했다",
        "FP가 623건이므로 정상거래 623건에 경보를 울렸다",
        "Recall이 1.00이므로 놓친 이상거래가 없다"
      ],
      "answer": "Accuracy는 불균형 때문에 높게 나왔고, 실제 이상거래 2,012건 중 623건(약 31%)을 놓쳤다",
      "explanation": "혼동행렬 2행이 실제 이상거래: FN 623, TP 1389 → Recall = 1389/2012 ≈ 0.69. FP는 1행 2열의 574건입니다. Recall 1.00은 class 0(정상)의 값입니다.",
      "concept": "혼동행렬 [[TN, FP], [FN, TP]] / Recall = TP/(TP+FN), Precision = TP/(TP+FP) (노트북 4.1)",
      "lang": "python",
      "id": "ML.2-ba6be8"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 같은 모델의 ROC-AUC가 0.890289938743702로 나왔다. 해석으로 옳은 것은?",
      "code": "roc_auc_score(y_test, proba_1)",
      "output": "0.890289938743702",
      "choices": [
        "임계값과 무관한 확률 순위 구분력이 '좋음(0.8~0.9)' 수준이다",
        "이상거래의 89%를 탐지했다는 뜻이다",
        "정확도가 89%라는 뜻이다",
        "무작위 수준이라 모델이 쓸모없다"
      ],
      "answer": "임계값과 무관한 확률 순위 구분력이 '좋음(0.8~0.9)' 수준이다",
      "explanation": "AUC는 이상거래 1건과 정상 1건을 뽑았을 때 이상거래에 더 높은 점수를 줄 확률입니다. Recall(탐지율)이나 Accuracy와는 다른 지표입니다. 0.5가 무작위, 0.9 이상이 매우 좋음입니다.",
      "concept": "AUC 해석: 0.5 무작위 / 0.7~0.8 보통 / 0.8~0.9 좋음 / 0.9 이상 매우 좋음 (p.40)",
      "lang": "python",
      "id": "ML.2-9f8f90"
    },
    {
      "type": "mcq",
      "prompt": "[p.41] roc_auc_score(y_test, ____)의 두 번째 인자로 넣어야 하는 것은?",
      "choices": [
        "proba_1 (이상거래 확률)",
        "pred_1 (0/1 라벨)",
        "y_train",
        "X_test"
      ],
      "answer": "proba_1 (이상거래 확률)",
      "explanation": "AUC는 임계값을 바꿔 가며 계산하는 '확률 순위' 지표라서 확률을 넣어야 합니다. 0/1 라벨을 넣으면 순위 정보가 사라져 AUC가 왜곡됩니다. Accuracy·혼동행렬에는 pred_1을 씁니다.",
      "concept": "pred_1 → 정확도·혼동행렬 / proba_1 → ROC-AUC (p.41)",
      "lang": "python",
      "id": "ML.2-184d10"
    },
    {
      "type": "mcq",
      "prompt": "[p.39] 이상 4건·정상 6건, 예측 확률(높은 순) 0.90(이상), 0.82(이상), 0.75(정상), 0.60(이상), 0.50(정상), 0.42(이상), … 일 때 임계값 0.60에서 TPR과 FPR은?",
      "choices": [
        "TPR 0.75, FPR 0.17",
        "TPR 0.50, FPR 0.00",
        "TPR 1.00, FPR 0.33",
        "TPR 0.75, FPR 0.33"
      ],
      "answer": "TPR 0.75, FPR 0.17",
      "explanation": "0.60 이상인 거래: 0.90·0.82·0.60(이상 3건), 0.75(정상 1건). TPR = 3/4 = 0.75, FPR = 1/6 ≈ 0.17. 이때 Precision = 3/4 = 0.75, Recall = 0.75입니다.",
      "concept": "TPR = TP ÷ 실제 이상 수, FPR = FP ÷ 실제 정상 수 → 임계값을 낮추며 점을 찍으면 ROC 곡선 (p.39, p.42)",
      "lang": "python",
      "id": "ML.2-d9f1e8"
    },
    {
      "type": "mcq",
      "prompt": "[p.40] 이상거래 4건 × 정상거래 6건 = 24쌍 중, 이상거래 점수가 더 높은 쌍이 21쌍이었다. AUC와 그 의미는?",
      "choices": [
        "0.875 — 24번 비교해 21번 이상거래에 더 높은 점수를 줌",
        "0.21 — 이상거래 21%를 탐지함",
        "0.875 — 정확도가 87.5%",
        "21 — 맞힌 거래 수"
      ],
      "answer": "0.875 — 24번 비교해 21번 이상거래에 더 높은 점수를 줌",
      "explanation": "AUC = 이상거래가 정상보다 높은 점수를 받을 확률 = 21/24 = 0.875. '위험한 거래를 위로 줄 세우는 능력'이고 임계값과 무관합니다.",
      "concept": "AUC = 이상·정상 쌍 비교에서 이상거래가 더 높은 비율 → 모델 비교의 기본 지표 (p.40)",
      "lang": "python",
      "id": "ML.2-b211e7"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 같은 확률에 임계값 0.2와 0.8을 적용한 실행 결과다. 옳은 해석은?",
      "code": "proba_int1 = (proba_1 > 0.2).astype('int')\nproba_int2 = (proba_1 > 0.8).astype('int')",
      "output": "threshold 0.2\n[[522812    837]\n [   560   1452]]   class 1: precision 0.63 / recall 0.72\nthreshold 0.8\n[[523182    467]\n [   732   1280]]   class 1: precision 0.73 / recall 0.64",
      "choices": [
        "0.2는 FN이 560으로 줄어 Recall이 오르고, 0.8은 FP가 467로 줄어 Precision이 오른다",
        "0.2가 FP와 FN을 모두 줄였다",
        "임계값을 바꿨으므로 AUC도 바뀐다",
        "0.8은 Recall이 가장 높다"
      ],
      "answer": "0.2는 FN이 560으로 줄어 Recall이 오르고, 0.8은 FP가 467로 줄어 Precision이 오른다",
      "explanation": "기본(0.5)은 FP 574, FN 623. 임계값 0.2: FN 560(↓), FP 837(↑) → Recall 0.72, Precision 0.63. 임계값 0.8: FP 467(↓), FN 732(↑) → Precision 0.73, Recall 0.64. AUC는 확률 자체가 같으므로 그대로입니다.",
      "concept": "임계값 ↓ → 놓침(FN) ↓·오탐(FP) ↑ / 임계값 ↑ → 오탐 ↓·놓침 ↑ (p.42)",
      "lang": "python",
      "id": "ML.2-73dcf1"
    },
    {
      "type": "mcq",
      "prompt": "[p.42] 이상거래를 놓쳤을 때의 피해(도용 피해액)가 오탐 검토 비용보다 훨씬 크다면?",
      "choices": [
        "임계값을 낮춰 Recall을 우선한다",
        "임계값을 높여 Precision을 우선한다",
        "임계값은 항상 0.5로 고정한다",
        "AUC를 낮춘다"
      ],
      "answer": "임계값을 낮춰 Recall을 우선한다",
      "explanation": "FN(이상거래 놓침) 비용이 크면 임계값을 낮춰 더 많이 경보를 울립니다. 반대로 검토 인력이 적어 FP(정상거래 경보) 비용이 크면 임계값을 높여 Precision을 우선합니다. 임계값은 모델이 아니라 업무 비용으로 정합니다.",
      "concept": "FN: 도용 피해액 / FP: 검토 비용·고객 불편 → FN 비용 ↑이면 임계값 ↓ (p.42)",
      "lang": "python",
      "id": "ML.2-bd18f9"
    },
    {
      "type": "tf",
      "prompt": "[노트북] 임계값을 0.5에서 0.2로 바꾸면 ROC-AUC 값도 함께 바뀐다.",
      "answer": false,
      "explanation": "AUC는 모든 임계값을 고려한 확률 순위 지표라서 특정 임계값을 고르는 것과 무관합니다. 임계값을 바꾸면 Precision·Recall·혼동행렬만 바뀝니다.",
      "concept": "ROC-AUC = 구분 능력(임계값 무관) / Threshold = 서비스에서 몇 이상을 1로 볼지 정하는 기준 (노트북 4.3)",
      "lang": "python",
      "id": "ML.2-283ed5"
    },
    {
      "type": "mcq",
      "prompt": "[p.45] LightGBM 튜닝에 GridSearchCV보다 RandomizedSearchCV가 유리한 이유는?",
      "choices": [
        "파라미터 후보가 많아 모든 조합을 평가하면 시간이 폭증하는데, n_iter로 평가 횟수를 조절할 수 있어서",
        "RandomizedSearchCV는 좋은 조합을 절대 놓치지 않아서",
        "GridSearchCV는 분류 모델에 쓸 수 없어서",
        "RandomizedSearchCV는 교차검증을 하지 않아서"
      ],
      "answer": "파라미터 후보가 많아 모든 조합을 평가하면 시간이 폭증하는데, n_iter로 평가 횟수를 조절할 수 있어서",
      "explanation": "Grid는 모든 조합을 평가해 누락이 없지만 시간이 큽니다. Random은 n_iter개만 무작위로 평가해 시간을 조절할 수 있는 대신 좋은 조합을 놓칠 수 있습니다. 노트북 후보는 3×4×5×5×4×3 = 3,600개 조합입니다.",
      "concept": "Grid: 전체·누락 없음·후보 적을 때 / Random: n_iter·누락 가능·후보 많을 때 (p.45)",
      "lang": "python",
      "id": "ML.2-fc3c11"
    },
    {
      "type": "fill",
      "prompt": "[노트북 코드] 불균형 데이터이므로 AUC 기준으로 최적 조합을 고르려면 빈칸은?",
      "code": "rs = RandomizedSearchCV(model_2, param_distributions=params, n_iter=4,\n                        scoring='____', cv=time_cv, random_state=100, n_jobs=1)",
      "answer": "roc_auc",
      "explanation": "scoring='roc_auc'로 지정하면 교차검증 AUC가 가장 높은 조합을 best_params_로 고릅니다. 기본(accuracy)으로 두면 불균형 때문에 성능을 잘못 판단할 수 있습니다.",
      "concept": "scoring='roc_auc': AUC 기준으로 좋은 조합 선택 (p.47, 노트북 5)",
      "lang": "python",
      "id": "ML.2-d05bda"
    },
    {
      "type": "mcq",
      "prompt": "[노트북] 노트북에서 RandomizedSearchCV의 cv로 TimeSeriesSplit(n_splits=3)을 쓴 이유는?",
      "choices": [
        "교차검증에서도 시간 순서를 유지해 미래 정보가 과거 학습에 섞이지 않게 하려고",
        "데이터를 무작위로 섞기 위해",
        "폴드를 3개만 만들어 속도를 높이려고만",
        "이상거래를 3배로 늘리려고"
      ],
      "answer": "교차검증에서도 시간 순서를 유지해 미래 정보가 과거 학습에 섞이지 않게 하려고",
      "explanation": "일반 KFold는 데이터를 섞어 미래 거래로 학습하고 과거를 검증하는 일이 생깁니다. TimeSeriesSplit은 항상 앞 구간으로 학습하고 뒤 구간으로 검증합니다.",
      "concept": "TimeSeriesSplit: 시간 순서 유지 교차검증 → 시간 누수 방지 (노트북 5)",
      "lang": "python",
      "id": "ML.2-412d81"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 튜닝 결과를 바르게 해석한 것은?",
      "code": "rs.best_params_\nroc_auc_score(y_test, rs.predict_proba(X_test)[:, 1])",
      "output": "{'subsample': 1, 'n_estimators': 500, 'max_depth': 15, 'learning_rate': 0.3, 'lambda_l2': 20, 'lambda_l1': 20}\n0.995983980979747",
      "choices": [
        "이 데이터·이 검증 방식에서 찾은 실험 결과이며, 트리 수와 깊이를 늘리고 L1·L2 규제로 과적합을 억제한 조합이다",
        "어떤 데이터에서도 이 값이 정답이므로 외워야 한다",
        "AUC가 떨어졌으므로 튜닝이 실패했다",
        "learning_rate 0.3은 항상 최선이다"
      ],
      "answer": "이 데이터·이 검증 방식에서 찾은 실험 결과이며, 트리 수와 깊이를 늘리고 L1·L2 규제로 과적합을 억제한 조합이다",
      "explanation": "AUC가 0.8903 → 0.9960으로 크게 올랐습니다. 기본(트리 100, 학습률 0.1)보다 트리 500·깊이 15로 복잡한 패턴을 배우면서 lambda_l1·l2=20으로 과적합을 막았습니다. best_params_는 데이터와 검증 방식에 따라 달라지는 실험 결과입니다(슬라이드 예시는 다른 값).",
      "concept": "best_params_는 정답 암기가 아니라 실험 결과 / 항상 같은 검증 기준·지표로 비교 (p.48)",
      "lang": "python",
      "id": "ML.2-808fd7"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 튜닝 모델에 임계값 0.2를 적용한 결과다. 기본 모델(0.2 기준: FN 560, class 1 f1 0.68)과 비교한 해석으로 옳은 것은?",
      "code": "rs_proba_int = (rs_proba[:,1] > 0.2).astype('int')\nprint(confusion_matrix(y_test, rs_proba_int))",
      "output": "[[523093    556]\n [   383   1629]]\n           1       0.75      0.81      0.78      2012",
      "choices": [
        "FN이 383으로 줄고 f1이 0.78로 올라 놓치는 이상거래가 줄었다",
        "FN이 늘어 탐지 성능이 나빠졌다",
        "Precision만 오르고 Recall은 그대로다",
        "정상거래 경보(FP)가 1,629건이다"
      ],
      "answer": "FN이 383으로 줄고 f1이 0.78로 올라 놓치는 이상거래가 줄었다",
      "explanation": "튜닝 모델(0.2): FN 383, TP 1629 → Recall 0.81, FP 556 → Precision 0.75, f1 0.78. 1629는 TP(잡아낸 이상거래)이지 FP가 아닙니다.",
      "concept": "혼동행렬 [[TN, FP], [FN, TP]] — 같은 임계값에서 모델끼리 비교 (노트북 5.1)",
      "lang": "python",
      "id": "ML.2-36288b"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드] lgb.train()을 쓰기 전에 params_set.pop('n_estimators', 100)을 하는 이유는?",
      "code": "params_set = rs.best_params_.copy()\nnum_boost_round = params_set.pop('n_estimators', 100)\nparams_set['objective'] = 'binary'\nparams_set['metric'] = 'auc'",
      "choices": [
        "lgb.train()은 트리 개수를 params가 아니라 num_boost_round 인자로 받기 때문",
        "n_estimators가 잘못된 값이라서",
        "트리 개수를 100개로 고정하기 위해서",
        "early stopping을 끄기 위해서"
      ],
      "answer": "lgb.train()은 트리 개수를 params가 아니라 num_boost_round 인자로 받기 때문",
      "explanation": "sklearn 방식의 n_estimators를 꺼내서 num_boost_round로 넘깁니다(pop은 꺼내면서 딕셔너리에서 삭제, 없으면 기본값 100). 그리고 objective='binary', metric='auc'를 추가합니다.",
      "concept": "LGBMClassifier: n_estimators, fit() / lgb.train(): num_boost_round, Dataset (노트북 6)",
      "lang": "python",
      "id": "ML.2-f2102f"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] Early Stopping 로그를 바르게 해석한 것은?",
      "code": "model_3 = lgb.train(params_set, d_train, num_boost_round=num_boost_round,\n                    valid_sets=[d_val],\n                    callbacks=[lgb.early_stopping(stopping_rounds=50),\n                               lgb.log_evaluation(period=50)])",
      "output": "Training until validation scores don't improve for 50 rounds\n[50]\tvalid_0's auc: 0.994825\n[100]\tvalid_0's auc: 0.994951\nEarly stopping, best iteration is:\n[54]\tvalid_0's auc: 0.994952",
      "choices": [
        "검증 AUC가 54번째 트리에서 최고였고 이후 50라운드 동안 개선되지 않아 학습을 멈췄다",
        "100번째 트리가 최고라 100개에서 멈췄다",
        "500개 트리를 모두 학습했다",
        "AUC가 떨어져서 에러로 중단됐다"
      ],
      "answer": "검증 AUC가 54번째 트리에서 최고였고 이후 50라운드 동안 개선되지 않아 학습을 멈췄다",
      "explanation": "stopping_rounds=50이므로 best(54) 이후 50라운드(약 104번째까지) 개선이 없자 종료하고, 54개 트리 모델을 씁니다. 500개를 다 만들지 않아 불필요한 복잡도·과적합·시간을 줄였습니다. 이 모델의 테스트 AUC는 0.9929입니다.",
      "concept": "early_stopping(stopping_rounds=50): 검증 지표가 50라운드 동안 개선 없으면 종료 (노트북 6.1)",
      "lang": "python",
      "id": "ML.2-b72a11"
    },
    {
      "type": "tf",
      "prompt": "[노트북] lgb.train()으로 만든 모델에서 model_3.predict(X_test)는 0/1 라벨을 반환하므로 roc_auc_score에 넣기 전에 predict_proba로 바꿔야 한다.",
      "answer": false,
      "explanation": "objective='binary'인 lgb.train() 모델(Booster)의 predict()는 바로 이상거래 확률을 반환합니다. 그래서 노트북은 roc_auc_score(y_test, pred_3)를 바로 계산했습니다(0.9929).",
      "concept": "lgb.train() 모델: predict()가 확률 / LGBMClassifier: predict()=라벨, predict_proba()=확률 (노트북 6)",
      "lang": "python",
      "id": "ML.2-209eb5"
    },
    {
      "type": "mcq",
      "prompt": "[p.50] LightGBM 변수 중요도에 대한 해석으로 올바른 것은?",
      "choices": [
        "직접 만든 amt_z_score가 상위라면 피처 엔지니어링이 모델에 실제로 쓰였다는 검증이 된다",
        "중요도 1위 변수가 사기의 원인이다",
        "중요도가 높으면 그 값이 클수록 이상거래 확률이 오른다",
        "기본 중요도(split)는 손실 감소량의 합이다"
      ],
      "answer": "직접 만든 amt_z_score가 상위라면 피처 엔지니어링이 모델에 실제로 쓰였다는 검증이 된다",
      "explanation": "중요도는 모델이 많이 쓴 신호일 뿐 원인이 아니고, 값이 커질 때 확률이 오르는지 내리는지 방향도 알 수 없습니다. LightGBM 기본값 split은 분할에 사용된 횟수이고, gain이 줄인 손실의 합(해석에 권장)입니다.",
      "concept": "split: 사용 횟수(기본) / gain: 줄인 손실의 합(권장) / 방향은 SHAP·부분의존도 (p.50)",
      "lang": "python",
      "id": "ML.2-1afa38"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 노트북 Quiz 결과다. 바른 해석은?",
      "code": "settings = [(\"A\", 0.1, 100), (\"B\", 0.05, 500), (\"C\", 0.01, 1000)]\n# 각 설정으로 LGBMClassifier 학습 → predict_proba(X_test)[:, 1] → roc_auc_score",
      "output": "  설정  learning_rate  n_estimators   ROC-AUC\n0  A           0.10           100  0.912723\n1  B           0.05           500  0.988280\n2  C           0.01          1000  0.996699",
      "choices": [
        "C가 AUC 0.996699로 가장 높다 — 학습률을 낮추고 트리 수를 늘려 조금씩 정교하게 보정했다",
        "A가 가장 높다 — 학습률이 클수록 항상 좋다",
        "세 설정의 AUC가 같다",
        "B가 가장 높다 — 트리 500개가 항상 최적이다"
      ],
      "answer": "C가 AUC 0.996699로 가장 높다 — 학습률을 낮추고 트리 수를 늘려 조금씩 정교하게 보정했다",
      "explanation": "A(0.1, 100) 0.912723 → B(0.05, 500) 0.988280 → C(0.01, 1000) 0.996699. 학습률(보폭)을 줄이면 한 번에 조금씩 고치는 대신 트리를 많이 쌓아야 하고, 이 데이터에서는 C가 가장 잘 구분했습니다. 이 순서가 모든 데이터에서 보장되지는 않습니다.",
      "concept": "learning_rate ↓ + n_estimators ↑ = 천천히 정교한 보정 / 같은 지표(ROC-AUC)로 비교 (노트북 Quiz)",
      "lang": "python",
      "id": "ML.2-c00446"
    },
    {
      "type": "essay",
      "prompt": "[노트북 실행 결과] 기본 모델의 Accuracy 0.9977, 이상거래 Recall 0.69, ROC-AUC 0.8903을 함께 해석하시오. (Accuracy만으로 판단하면 안 되는 이유 포함)",
      "answer": "Accuracy 0.9977은 전체 거래의 99.5%가 정상인 불균형 때문에 높게 나온 값이라 성능의 근거가 되지 못한다. 이상거래 Recall이 0.69이므로 실제 이상거래 2,012건 중 623건(약 31%)을 놓쳤다. ROC-AUC 0.8903은 임계값과 무관한 확률 순위 구분력이 '좋음' 수준이라는 뜻이다. 따라서 Accuracy가 아니라 Recall·Precision·AUC로 판단하고, 필요하면 임계값을 낮춰 Recall을 높인다.",
      "keywords": [
        "불균형",
        "Recall|재현율",
        "놓|FN",
        "AUC",
        "임계값|순위"
      ],
      "explanation": "세 지표를 각각 한 문장씩: Accuracy(불균형 착시) → Recall(놓친 비율) → AUC(순위 구분력).",
      "concept": "불균형 문제 = 정확도 단독 평가 금지 → Recall · Precision · F1 · AUC 병행 (p.7, 노트북 4.2.1)",
      "lang": "python",
      "id": "ML.2-fc2ca6"
    },
    {
      "type": "essay",
      "prompt": "[p.42] 임계값을 0.5에서 0.2로 낮출 때 FP·FN·Precision·Recall·AUC가 각각 어떻게 변하는지 쓰고, 어떤 상황에서 낮추는지 서술하시오.",
      "answer": "임계값을 낮추면 더 많은 거래를 이상거래로 판정하므로 TP와 FP가 늘고 FN이 줄어든다. 따라서 Recall은 오르고 Precision은 내려간다(노트북: FN 623→560, FP 574→837). AUC는 임계값과 무관한 순위 지표라 변하지 않는다. 이상거래를 놓쳤을 때의 도용 피해(FN 비용)가 오탐 검토 비용보다 클 때 낮춘다.",
      "keywords": [
        "FN",
        "FP",
        "Recall|재현율",
        "Precision|정밀도",
        "AUC",
        "비용"
      ],
      "explanation": "변화 방향 5개(FP↑ FN↓ Recall↑ Precision↓ AUC 그대로) + 선택 기준(업무 비용).",
      "concept": "FN 비용이 클수록 임계값 ↓ (Recall 우선) · 검토 인력이 적을수록 임계값 ↑ (Precision 우선) (p.42)",
      "lang": "python",
      "id": "ML.2-c61018"
    },
    {
      "type": "essay",
      "prompt": "[p.24] amt_z_score를 만드는 이유와, 그 기준(평균·표준편차)을 과거 데이터로만 계산해야 하는 이유를 서술하시오.",
      "answer": "같은 50만 원 결제라도 평소 3만 원을 쓰는 고객에게는 강한 이상 신호(Z=+47)이고 평소 100만 원을 쓰는 고객에게는 정상 범위(Z=−2.5)다. 그래서 절대 금액 대신 (이번 금액 − 고객 평균) / 고객 표준편차로 개인 기준에서 벗어난 정도를 수치화한다. 기준에 평가 대상인 미래 거래가 포함되면 미래 정보가 학습에 반영되는 데이터 누수가 생겨 점수가 과대평가되므로, 과거(2019년) 거래로만 기준을 만들고 이후 거래에 적용한다.",
      "keywords": [
        "개인|고객",
        "평균",
        "표준편차",
        "누수",
        "미래|과거"
      ],
      "explanation": "앞부분은 '왜 개인 기준인가', 뒷부분은 '왜 과거만인가(누수)' 두 가지를 모두 써야 합니다.",
      "concept": "Z = (현재값 − 평균) / 표준편차 · 기준은 과거 데이터로만 (p.24, 노트북 3.1)",
      "lang": "python",
      "id": "ML.2-b7b179"
    },
    {
      "type": "essay",
      "prompt": "[p.37] predict()와 predict_proba()[:, 1]의 차이를 쓰고, 이상거래 탐지에서 확률 출력이 기본이 되는 이유를 서술하시오.",
      "answer": "predict()는 0.5 기준으로 자른 최종 라벨(0/1)이라 얼마나 이상한지 정보가 없고 기준을 조절할 수 없다. predict_proba()[:, 1]은 이상거래 확률이라 위험도 순위를 매기고 AUC를 계산하며 임계값을 업무 비용에 맞게 조절할 수 있다. 불균형 데이터에서는 이상거래 확률이 0.5를 넘기 어려워 predict()로는 대부분 0이 되므로, 확률로 순위를 매기는 것이 기본 출력이다.",
      "keywords": [
        "라벨|0/1",
        "확률",
        "순위",
        "임계값|기준",
        "AUC",
        "0.5"
      ],
      "explanation": "차이(라벨 vs 확률) → 확률의 활용(순위·AUC·임계값) → 불균형에서 0.5를 넘기 어려움.",
      "concept": "이상거래 탐지 = 0/1 판정보다 '위험 순위' → predict_proba()[:, 1]이 기본 출력 (p.37)",
      "lang": "python",
      "id": "ML.2-0ee1a3"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 거래 시각 문자열 열 data['trans_date_trans_time']을 날짜 자료형으로 변환하는 식을 쓰세요.",
      "answer": "pd.to_datetime(data['trans_date_trans_time'])",
      "blocks": [
        "pd.to_datetime(",
        "data['trans_date_trans_time']",
        ")"
      ],
      "distractors": [
        "pd.datetime(",
        "pd.to_date(",
        "astype('date')"
      ],
      "explanation": "pd.to_datetime()이 문자열을 datetime64로 바꿉니다. 이후 .dt.hour, .dt.dayofweek를 쓸 수 있습니다.",
      "concept": "pd.to_datetime() → .dt.hour / .dt.dayofweek / .dt.year (노트북 2.2)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-d3f44a"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] reference_data에서 고객(cc_num)별 amt의 평균과 표준편차를 구하는 식을 쓰세요. (reset_index는 생략)",
      "answer": "reference_data.groupby('cc_num')['amt'].agg(['mean', 'std'])",
      "blocks": [
        "reference_data.groupby(",
        "'cc_num'",
        ")",
        "['amt']",
        ".agg(",
        "['mean', 'std']",
        ")"
      ],
      "distractors": [
        "groupby('amt')",
        "['cc_num']",
        ".mean()"
      ],
      "explanation": "groupby('cc_num')으로 고객별로 묶고 ['amt']를 골라 agg(['mean','std'])로 두 통계를 한 번에 계산합니다.",
      "concept": "개인별 평균·표준편차 = groupby('cc_num')['amt'].agg(['mean','std']) → merge → Z-score (p.25)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-1f3254"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] category와 gender를 더미 변수로 바꾸고 첫 범주 열은 제거하는 식을 쓰세요. (원본 data 사용)",
      "answer": "pd.get_dummies(data, columns=['category', 'gender'], drop_first=True)",
      "blocks": [
        "pd.get_dummies(",
        "data",
        ",",
        "columns=['category', 'gender']",
        ",",
        "drop_first=True",
        ")"
      ],
      "distractors": [
        "drop_first=False",
        "pd.dummies(",
        "columns='category'"
      ],
      "explanation": "columns에 바꿀 열 목록, drop_first=True로 각 범주의 첫 더미를 제거합니다. 키워드 인자 순서는 바뀌어도 괜찮습니다.",
      "concept": "get_dummies(): 문자 범주 → 0/1 열, drop_first=True: 중복 첫 범주 제거 (p.30)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-c23a57"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 학습된 model_1로 X_test의 이상거래(클래스 1) 확률만 구해 proba_1에 저장하세요.",
      "answer": "proba_1 = model_1.predict_proba(X_test)[:, 1]",
      "blocks": [
        "proba_1 =",
        "model_1.predict_proba(",
        "X_test",
        ")",
        "[:, 1]"
      ],
      "distractors": [
        "model_1.predict(",
        "[:, 0]",
        "[1, :]"
      ],
      "explanation": "predict_proba의 1번 열이 이상거래 확률입니다. [:, 0]은 정상 확률, [1, :]은 두 번째 거래의 두 확률입니다.",
      "concept": "predict_proba(X)[:, 1] = 이상거래 확률 → AUC·순위·임계값 (p.38)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-7f9512"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] y_test와 proba_1로 ROC-AUC를 계산하세요.",
      "answer": "roc_auc_score(y_test, proba_1)",
      "blocks": [
        "roc_auc_score(",
        "y_test",
        ",",
        "proba_1",
        ")"
      ],
      "distractors": [
        "pred_1",
        "accuracy_score(",
        "roc_curve("
      ],
      "explanation": "roc_auc_score(실제 정답, 확률) 순서입니다. 라벨(pred_1)을 넣으면 순위 정보가 사라집니다.",
      "concept": "roc_auc_score(y_true, y_score) — y_score는 확률 (p.41)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-f1934d"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] proba_1에 임계값 0.2를 적용해 0/1 정수 배열로 만드는 식을 쓰세요.",
      "answer": "(proba_1 > 0.2).astype('int')",
      "acceptableAnswers": [
        "(proba_1 > 0.2).astype(int)"
      ],
      "blocks": [
        "(proba_1 > 0.2)",
        ".astype(",
        "'int'",
        ")"
      ],
      "distractors": [
        "(proba_1 < 0.2)",
        "astype('bool')",
        "round(proba_1)"
      ],
      "explanation": "proba_1 > 0.2는 True/False 배열이고 astype('int')로 1/0이 됩니다. astype(int)로 써도 같은 뜻입니다.",
      "concept": "임계값 적용: (확률 > 기준).astype('int') (노트북 4.2)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-2604af"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 시간 순서를 유지하는 3폴드 교차검증 객체를 만드세요.",
      "answer": "TimeSeriesSplit(n_splits=3)",
      "blocks": [
        "TimeSeriesSplit(",
        "n_splits=3",
        ")"
      ],
      "distractors": [
        "KFold(",
        "n_folds=3",
        "shuffle=True"
      ],
      "explanation": "TimeSeriesSplit은 항상 앞 구간으로 학습하고 뒤 구간으로 검증해 시간 누수를 막습니다. 폴드 수 인자는 n_splits입니다.",
      "concept": "TimeSeriesSplit(n_splits=3) → RandomizedSearchCV(cv=...) (노트북 5)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-d2cc63"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] model_2와 후보 params로, 4개 조합만 AUC 기준으로 평가하고 cv는 time_cv, random_state=100인 랜덤 서치를 만드세요.",
      "answer": "RandomizedSearchCV(model_2, param_distributions=params, n_iter=4, scoring='roc_auc', cv=time_cv, random_state=100)",
      "acceptableAnswers": [
        "RandomizedSearchCV(model_2, param_distributions=params, n_iter=4, scoring='roc_auc', cv=time_cv, random_state=100, n_jobs=1)"
      ],
      "blocks": [
        "RandomizedSearchCV(",
        "model_2",
        ",",
        "param_distributions=params",
        ",",
        "n_iter=4",
        ",",
        "scoring='roc_auc'",
        ",",
        "cv=time_cv",
        ",",
        "random_state=100",
        ")"
      ],
      "distractors": [
        "param_grid=params",
        "scoring='accuracy'",
        "GridSearchCV("
      ],
      "explanation": "param_distributions(후보), n_iter(조합 수), scoring='roc_auc'(기준), cv(검증 방식)가 핵심입니다. GridSearchCV는 param_grid를 씁니다. 노트북은 n_jobs=1도 지정했습니다.",
      "concept": "RandomizedSearchCV: param_distributions · n_iter · scoring · cv · random_state (p.47, 노트북 5)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-d3c3cd"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 검증 AUC가 50라운드 동안 개선되지 않으면 학습을 멈추는 콜백을 만드세요. (lgb 사용)",
      "answer": "lgb.early_stopping(stopping_rounds=50)",
      "blocks": [
        "lgb.early_stopping(",
        "stopping_rounds=50",
        ")"
      ],
      "distractors": [
        "early_stop=50",
        "lgb.log_evaluation(",
        "patience=50"
      ],
      "explanation": "lgb.train(..., callbacks=[lgb.early_stopping(stopping_rounds=50)])처럼 넣습니다. log_evaluation은 로그 출력 주기용입니다.",
      "concept": "lgb.early_stopping(stopping_rounds=50) + valid_sets=[d_val] (노트북 6.1)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-7524a1"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] X_train, y_train으로 lgb.train()용 학습 데이터 객체를 만드세요.",
      "answer": "lgb.Dataset(X_train, label=y_train)",
      "blocks": [
        "lgb.Dataset(",
        "X_train",
        ",",
        "label=y_train",
        ")"
      ],
      "distractors": [
        "lgb.DataFrame(",
        "y=y_train",
        "target=y_train"
      ],
      "explanation": "lgb.train()은 sklearn처럼 X, y를 따로 받지 않고 lgb.Dataset(X, label=y) 객체를 받습니다.",
      "concept": "lgb.Dataset(X, label=y) → lgb.train(params, d_train, valid_sets=[d_val]) (노트북 6)",
      "lang": "python",
      "check": "text",
      "id": "ML.2-428cd6"
    }
  ]
};
