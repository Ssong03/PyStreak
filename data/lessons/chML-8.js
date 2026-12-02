// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.8",
  "chapterId": "ML",
  "title": "특이한 전처리 모아보기 — 9~13주차 교차 정리",
  "note": [
    {
      "title": "한눈에 보기",
      "blocks": [
        {
          "type": "table",
          "caption": "주차별 특이한 전처리",
          "headers": [
            "주차",
            "전처리",
            "목적"
          ],
          "rows": [
            [
              "W9 LightGBM",
              "Z-score 3종 (amt·cat·distance), 2019년 기준값",
              "개인 평소 대비 이상 정도 + 미래 정보 누수 방지"
            ],
            [
              "W9",
              "위도·경도 → Haversine 거리(km)",
              "'값 그대로'가 아니라 '관계'로"
            ],
            [
              "W9",
              "dob → age, 식별자·좌표 원본 제거",
              "쓰기 쉬운 값 · 식별자 과적합 방지"
            ],
            [
              "W9",
              "inf/-inf → NaN → 0",
              "표준편차 0·1건 그룹의 계산 오류 정리"
            ],
            [
              "W9",
              "set_index(시간) 후 2020-07-01 기준 분할",
              "과거로 학습, 이후로 평가"
            ],
            [
              "W10 K-Means",
              "더미 × amt → groupby('cc_num').sum()",
              "거래 단위 → 고객 단위 소비 벡터"
            ],
            [
              "W10·W11",
              "StandardScaler",
              "거리·분산 계산이 단위 큰 변수에 끌려가지 않게"
            ],
            [
              "W11 PCA",
              "label 분리, Train으로만 Scaler·PCA fit",
              "PCA는 y를 안 씀 · 누수 방지"
            ],
            [
              "W13 프로젝트",
              "casual·registered 제거",
              "count = 두 열의 합 → 정답 누수"
            ],
            [
              "W13",
              "log1p(y) → expm1 → clip",
              "오른쪽 긴 분포 완화 · RMSLE와 일치"
            ],
            [
              "W13",
              "get_dummies(drop_first) + reindex",
              "Train·Test 열 구성 통일"
            ],
            [
              "W13",
              "is_weekend · rush_hour",
              "EDA 패턴 → 피처"
            ]
          ]
        }
      ]
    },
    {
      "title": "누수 방지 모음",
      "blocks": [
        {
          "type": "table",
          "caption": "'미래·정답 정보가 학습에 섞이지 않게' 한 처리",
          "headers": [
            "주차",
            "코드",
            "막은 것"
          ],
          "rows": [
            [
              "W9",
              "reference_data = data[시간 < '2020-01-01']",
              "Z-score 평균·표준편차에 미래 거래 반영"
            ],
            [
              "W9",
              "train = data[data.index < '2020-07-01']",
              "미래 거래로 학습"
            ],
            [
              "W11",
              "scaler.fit(X_train) → transform(X_test) / pca.fit(Train) → transform(Test)",
              "Test 분포가 기준·축 계산에 반영"
            ],
            [
              "W13",
              "drop(['casual', 'registered', 'count'])",
              "정답을 쪼갠 변수 입력"
            ],
            [
              "W13",
              "Pipeline(scaler, model).fit(X_train)",
              "검증 데이터로 표준화 기준 계산"
            ],
            [
              "W13 Quiz 4",
              "날짜순 앞 80% 학습 / 뒤 20% 검증",
              "무작위 분할의 과거·미래 혼합"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "슬라이드 W9 p.25는 전체 data로 groupby한 간단 버전, 노트북은 2019년 reference_data로 계산한 누수 방지 버전"
        }
      ]
    },
    {
      "title": "스케일링 · 인코딩 비교",
      "blocks": [
        {
          "type": "table",
          "caption": "스케일링이 필요한가",
          "headers": [
            "모델·기법",
            "필요",
            "근거"
          ],
          "rows": [
            [
              "K-Means (W10)",
              "필요",
              "거리 계산 → 단위 큰 amt가 지배"
            ],
            [
              "PCA (W11)",
              "필요",
              "분산이 큰 단위를 PC1로 고름"
            ],
            [
              "LinearRegression·Ridge (W13)",
              "사용 (Pipeline)",
              "변수 범위 차이가 계수 학습에 영향"
            ],
            [
              "RandomForest (W13)",
              "불필요",
              "조건 분할 기반 (p.24)"
            ]
          ]
        },
        {
          "type": "p",
          "text": "W11 고객 데이터(customer_pca.csv)는 이미 표준화된 값이라 amt = −1.40은 '음수 소비'가 아니라 '평균보다 낮은 소비' (노트북 1.1)."
        },
        {
          "type": "table",
          "caption": "get_dummies 사용 방식",
          "headers": [
            "주차",
            "코드",
            "특징"
          ],
          "rows": [
            [
              "W9",
              "get_dummies(data, columns=['category','gender'], drop_first=True)",
              "첫 범주 열 생략"
            ],
            [
              "W10",
              "get_dummies(customer, columns=['category'])",
              "drop_first 없음 → 모든 업종 열 유지 후 × amt"
            ],
            [
              "W13",
              "get_dummies(result, columns=8개, drop_first=True) + reindex",
              "Test 열을 Train에 맞춤"
            ]
          ]
        }
      ]
    },
    {
      "title": "날짜·파생 피처 모음",
      "blocks": [
        {
          "type": "code",
          "code": "# W9 이상거래\ndata['hour'] = data['trans_date_trans_time'].dt.hour\ndata['dayofweek'] = data['trans_date_trans_time'].dt.dayofweek\ndata['age'] = data['trans_date_trans_time'].dt.year - pd.to_datetime(data['dob']).dt.year\n\n# W13 자전거\nresult['weekday'] = result['datetime'].dt.weekday          # 월=0 ~ 일=6\nresult['is_weekend'] = (result['weekday'] >= 5).astype(int)\nrush_hour = (hour.isin([7, 8, 9, 17, 18, 19]) & (workingday == 1)).astype(int)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "나이 계산 차이",
          "headers": [
            "출처",
            "식",
            "의미"
          ],
          "rows": [
            [
              "W9 슬라이드 p.29",
              "2021 − 출생연도",
              "고정 기준 연도"
            ],
            [
              "W9 노트북 3.6",
              "거래 연도 − 출생연도",
              "거래 당시 나이"
            ]
          ]
        },
        {
          "type": "code",
          "code": "a = sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2)\ndistance = 6371.0088 × 2 × arcsin(√a)   # km, numpy 벡터 계산 (W9 노트북 3.4)",
          "lang": "text"
        },
        {
          "type": "tip",
          "text": "피처 변환 원칙: '값 그대로'가 아니라 '관계(차이·거리·비율)'로 (W9 p.27)"
        }
      ]
    },
    {
      "title": "결측·무한대 · 목표 변환",
      "blocks": [
        {
          "type": "code",
          "code": "# W9: Z-score 나눗셈에서 생긴 inf·NaN 정리\ndata[z_cols] = data[z_cols].replace([np.inf, -np.inf], np.nan).fillna(0)\n\n# W13: 목표 변환과 복원\ny_train_log = np.log1p(y_train)\npred = np.clip(np.expm1(model.predict(X_valid)), 0, None)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "왜 inf/NaN이 생기나 (W9 노트북 3.8)",
          "headers": [
            "상황",
            "결과"
          ],
          "rows": [
            [
              "기준 기간의 표준편차가 0",
              "0으로 나눔 → inf"
            ],
            [
              "그룹 데이터가 1건",
              "표준편차 NaN → Z-score NaN"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "replace로 inf를 먼저 NaN으로 바꿔야 fillna(0) 한 번으로 둘 다 정리됨 (응용)"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[교차 정리] [교차] 다음 중 '미래 정보 누수'를 막기 위한 처리가 아닌 것은?",
      "choices": [
        "W10: 카테고리 더미에 amt를 곱해 업종별 소비금액 만들기",
        "W9: 2019년 거래만으로 Z-score 평균·표준편차 계산",
        "W9: 2020-07-01 이전 거래로 학습, 이후로 평가",
        "W11: Train으로만 StandardScaler와 PCA를 fit하고 Test는 transform"
      ],
      "answer": "W10: 카테고리 더미에 amt를 곱해 업종별 소비금액 만들기",
      "explanation": "더미 × amt는 고객 단위 소비 벡터를 만드는 피처 생성입니다. 나머지 셋은 미래·평가 데이터가 기준 계산이나 학습에 섞이지 않게 하는 처리입니다.",
      "concept": "누수 방지 = 기준·학습은 과거/Train으로만 (W9 노트북 3.1·4.0, W11 p.30)",
      "lang": "python",
      "id": "ML.8-21aff5"
    },
    {
      "type": "mcq",
      "prompt": "[W9 p.25 · 노트북 3.2] [W9 슬라이드 vs 노트북] 슬라이드는 data 전체로 groupby('cc_num')해 평균·표준편차를 구했고, 노트북은 reference_data(2019년)로 구했다. 노트북 방식의 장점은?",
      "code": "reference_data = data[data['trans_date_trans_time'] < '2020-01-01'].copy()\namt_info = reference_data.groupby('cc_num')['amt'].agg(['mean','std']).reset_index()\ndata = data.merge(amt_info, on='cc_num', how='left')",
      "choices": [
        "Test 기간(이후 거래)의 금액이 개인 기준값 계산에 섞이지 않아 평가가 공정하다",
        "계산이 더 빠르다",
        "Z-score 값이 항상 더 커진다",
        "결측치가 사라진다"
      ],
      "answer": "Test 기간(이후 거래)의 금액이 개인 기준값 계산에 섞이지 않아 평가가 공정하다",
      "explanation": "전체 데이터로 평균·표준편차를 구하면 나중에 평가할 거래의 정보가 피처 안에 들어갑니다. 노트북은 '미래 테스트 거래까지 포함해 계산하지 않고 2019년 과거 거래만' 쓴다고 명시합니다.",
      "concept": "Z-score 기준은 과거 데이터로만 (W9 p.25, 노트북 3.1)",
      "lang": "python",
      "id": "ML.8-8bf534"
    },
    {
      "type": "mcq",
      "prompt": "[W9 p.24] [W9] 고객 A(평균 30,000원, 표준편차 10,000원)와 고객 B(평균 1,000,000원, 표준편차 200,000원)가 둘 다 500,000원을 결제했다. Z-score는?",
      "choices": [
        "A +47.0 (강한 이상) / B −2.5 (평소보다 작은 결제)",
        "A −2.5 / B +47.0",
        "둘 다 +47.0",
        "둘 다 0"
      ],
      "answer": "A +47.0 (강한 이상) / B −2.5 (평소보다 작은 결제)",
      "explanation": "A: (500,000 − 30,000) ÷ 10,000 = 47, B: (500,000 − 1,000,000) ÷ 200,000 = −2.5. 같은 금액도 개인 기준에 따라 전혀 다른 신호입니다.",
      "concept": "Z = (금액 − 고객 평균) / 고객 표준편차, |Z| 3 이상 = 강한 이상 신호 (W9 p.24)",
      "lang": "python",
      "id": "ML.8-bb9c63"
    },
    {
      "type": "mcq",
      "prompt": "[W9 p.25] [W9] data.merge(amt_info, on='cc_num', how='left')에서 how='left'의 의미는?",
      "choices": [
        "원본 거래(data)의 모든 행을 유지하고, 고객별 평균·표준편차를 cc_num이 같은 행에 붙인다 (기준이 없는 고객은 NaN)",
        "amt_info의 행만 남긴다",
        "두 표의 공통 행만 남긴다",
        "열을 아래로 이어 붙인다"
      ],
      "answer": "원본 거래(data)의 모든 행을 유지하고, 고객별 평균·표준편차를 cc_num이 같은 행에 붙인다 (기준이 없는 고객은 NaN)",
      "explanation": "groupby로 고객 단위 기준표를 만든 뒤 merge로 거래 단위 원본에 다시 붙이는 패턴입니다. 붙인 mean·std는 Z-score 계산 후 drop합니다.",
      "concept": "groupby(고객) → agg(mean, std) → merge → Z-score → drop (W9 p.25)",
      "lang": "python",
      "id": "ML.8-5cd478"
    },
    {
      "type": "mcq",
      "prompt": "[W9 노트북 3.8] [W9] Z-score 계산 후 다음 처리를 하는 이유는?",
      "code": "data[['amt_z_score', 'cat_z_score', 'distance_z_score']] = (\n    data[['amt_z_score', 'cat_z_score', 'distance_z_score']]\n    .replace([np.inf, -np.inf], np.nan)\n    .fillna(0)\n)",
      "choices": [
        "표준편차가 0이면 0으로 나눠 inf, 그룹 데이터가 1건이면 표준편차가 NaN이라, 모델이 학습할 수 있게 0으로 정리하려고",
        "Z-score를 모두 양수로 만들려고",
        "이상거래를 제거하려고",
        "열 이름을 바꾸려고"
      ],
      "answer": "표준편차가 0이면 0으로 나눠 inf, 그룹 데이터가 1건이면 표준편차가 NaN이라, 모델이 학습할 수 있게 0으로 정리하려고",
      "explanation": "replace로 inf·−inf를 NaN으로 바꾼 뒤 fillna(0) 한 번에 처리합니다. 0은 '평소와 같은 수준'이라는 Z-score 의미와도 맞습니다.",
      "concept": "inf/-inf → NaN → 0 (W9 노트북 3.8)",
      "lang": "python",
      "id": "ML.8-eb7e58"
    },
    {
      "type": "predict",
      "prompt": "[응용] [W9 응용] 다음 코드의 출력은?",
      "code": "import numpy as np, pandas as pd\ns = pd.Series([1.0, 0.0, -1.0, np.nan]) / pd.Series([2.0, 0.0, 0.0, 1.0])\nprint(s.replace([np.inf, -np.inf], np.nan).fillna(0).tolist())",
      "choices": [
        "[0.5, 0.0, 0.0, 0.0]",
        "[0.5, inf, -inf, 0.0]",
        "[0.5, nan, nan, nan]",
        "[0.5, 0.0, 0.0, nan]"
      ],
      "answer": "[0.5, 0.0, 0.0, 0.0]",
      "explanation": "1/2 = 0.5, 0/0 = NaN, −1/0 = −inf, NaN/1 = NaN → inf·−inf를 NaN으로 바꾼 뒤 NaN을 모두 0으로 채웁니다.",
      "concept": "replace([inf, -inf], nan) → fillna(0) (W9 노트북 3.8)",
      "lang": "python",
      "id": "ML.8-91f4a7"
    },
    {
      "type": "mcq",
      "prompt": "[W9 p.27] [W9] 위도·경도를 그대로 쓰지 않고 거리(km)로 바꾸는 이유는?",
      "choices": [
        "좌표 값 자체는 의미가 약하고, 고객 위치와 상점 위치의 '관계(거리)'가 평소 생활권을 벗어났는지 보여주기 때문",
        "좌표가 문자열이라서",
        "좌표에 결측치가 많아서",
        "거리가 항상 0이라서"
      ],
      "answer": "좌표 값 자체는 의미가 약하고, 고객 위치와 상점 위치의 '관계(거리)'가 평소 생활권을 벗어났는지 보여주기 때문",
      "explanation": "서울 주소 고객이 부산(약 325km)에서 결제했다면, 평소 거리 5km인 고객에겐 강한 이상, 출장이 잦아 평소 300km인 고객에겐 정상입니다 → 거리도 개인 기준 distance_z_score로 확장.",
      "concept": "피처 변환 원칙: 값 그대로가 아니라 관계(차이·거리·비율)로 (W9 p.27)",
      "lang": "python",
      "id": "ML.8-48fc0f"
    },
    {
      "type": "mcq",
      "prompt": "[W9 노트북 3.4] [W9] 노트북의 거리 계산 코드에 대한 설명으로 옳은 것은?",
      "code": "lat1 = np.radians(data['lat'].to_numpy())\nlon1 = np.radians(data['long'].to_numpy())\nlat2 = np.radians(data['merch_lat'].to_numpy())\nlon2 = np.radians(data['merch_long'].to_numpy())\na = np.sin((lat2 - lat1) / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2\ndata['distance'] = 6371.0088 * 2 * np.arcsin(np.sqrt(a))",
      "choices": [
        "위도·경도를 라디안으로 바꾼 뒤 Haversine 공식으로 전체 거래의 거리를 numpy 벡터 계산한다 (지구 반지름 6371.0088km)",
        "geopy로 한 건씩 apply한다",
        "유클리드 거리로 위도 차이만 쓴다",
        "거리를 마일 단위로 계산한다"
      ],
      "answer": "위도·경도를 라디안으로 바꾼 뒤 Haversine 공식으로 전체 거래의 거리를 numpy 벡터 계산한다 (지구 반지름 6371.0088km)",
      "explanation": "슬라이드(p.28)는 geopy.distance + apply(axis=1)로 한 건씩 계산하고, 노트북은 같은 거리를 numpy 배열 연산으로 한 번에 계산합니다. 결과 distance 평균 76.11km, 최대 152.12km.",
      "concept": "geopy.distance 또는 하버사인 공식 (W9 p.27~28, 노트북 3.4)",
      "lang": "python",
      "id": "ML.8-03553f"
    },
    {
      "type": "mcq",
      "prompt": "[W9 p.29 · 노트북 3.6] [W9] 나이 계산에서 슬라이드는 2021 − 출생연도, 노트북은 거래 연도 − 출생연도를 썼다. 노트북 방식의 의미는?",
      "code": "data['age'] = data['trans_date_trans_time'].dt.year - pd.to_datetime(data['dob']).dt.year",
      "choices": [
        "거래가 일어난 시점의 나이를 계산한다",
        "모든 고객을 같은 나이로 만든다",
        "출생연도를 그대로 쓴다",
        "2021년 이후 거래만 남긴다"
      ],
      "answer": "거래가 일어난 시점의 나이를 계산한다",
      "explanation": "노트북 주석: '거래가 발생한 연도에서 출생연도를 빼 거래 당시 나이 생성'. 생년월일(dob)보다 나이가 모델에 쓰기 쉽고, 변환 후 dob는 drop합니다.",
      "concept": "dob → age (W9 p.29, 노트북 3.6)",
      "lang": "python",
      "id": "ML.8-7eccd3"
    },
    {
      "type": "mcq",
      "prompt": "[W9 p.29] [W9] 거리·나이를 만든 뒤 cc_num, lat, long, merch_lat, merch_long, dob 등을 drop하는 이유로 옳은 것은?",
      "choices": [
        "좌표 원본·dob는 파생 변수와 중복 정보이고, cc_num 같은 식별자는 과적합을 일으킬 수 있어서",
        "결측치가 많아서",
        "문자열이라 계산할 수 없어서",
        "누수 방지를 위해 정답을 지우는 것"
      ],
      "answer": "좌표 원본·dob는 파생 변수와 중복 정보이고, cc_num 같은 식별자는 과적합을 일으킬 수 있어서",
      "explanation": "cc_num은 Z-score 계산(groupby 기준)에 이미 썼고, 모델 입력에서는 식별자라 특정 고객을 외우는 과적합 위험이 있습니다.",
      "concept": "좌표 원본·cc_num 제거: 중복 정보·식별자 과적합 방지 (W9 p.29)",
      "lang": "python",
      "id": "ML.8-825e51"
    },
    {
      "type": "mcq",
      "prompt": "[W9 노트북 4.0] [W9] set_index('trans_date_trans_time') 후 다음 코드가 가능한 이유와 의미는?",
      "code": "train = data[data.index < '2020-07-01']\ntest = data[data.index >= '2020-07-01']\nlen(test) / len(data)",
      "output": "0.2837738623640543",
      "choices": [
        "날짜형 인덱스를 문자열 날짜와 비교해 시간 순서대로 2020-07-01 이전은 학습, 이후는 테스트로 나눈다",
        "무작위로 70%를 학습에 쓴다",
        "인덱스 번호 2020까지를 학습에 쓴다",
        "정답이 1인 거래만 학습한다"
      ],
      "answer": "날짜형 인덱스를 문자열 날짜와 비교해 시간 순서대로 2020-07-01 이전은 학습, 이후는 테스트로 나눈다",
      "explanation": "이상거래 데이터는 시간 흐름을 유지해 과거로 학습, 이후로 평가합니다. 테스트 비율은 약 28.4%(0.2838)였습니다.",
      "concept": "시간 기준 Train/Test 분리 (W9 노트북 4.0)",
      "lang": "python",
      "id": "ML.8-4bcdaf"
    },
    {
      "type": "mcq",
      "prompt": "[W10 노트북 3.2] [W10] 다음 코드에서 for 문 뒤 category_travel 열에 들어 있는 값은?",
      "code": "customer_dummy = pd.get_dummies(customer, columns=['category'])\ncat_list = customer_dummy.columns[2:]\nfor i in cat_list:\n    customer_dummy[i] = customer_dummy[i] * customer_dummy['amt']",
      "choices": [
        "travel 거래면 그 거래의 amt, 아니면 0",
        "travel 거래 건수",
        "항상 1",
        "고객의 총소비"
      ],
      "answer": "travel 거래면 그 거래의 amt, 아니면 0",
      "explanation": "더미(0/1) × amt → 해당 업종이면 금액, 아니면 0. 이후 groupby('cc_num').sum()으로 고객별 업종 소비금액 합계가 됩니다. columns[2:]는 cc_num·amt를 제외한 더미 열입니다.",
      "concept": "더미 × 금액 → 고객 단위 집계 (W10 노트북 3.2~3.3)",
      "lang": "python",
      "id": "ML.8-e8c5a3"
    },
    {
      "type": "mcq",
      "prompt": "[응용] [W10 응용] W9·W13은 get_dummies에 drop_first=True를 썼는데 W10은 쓰지 않았다. W10 방식이 목적에 맞는 이유로 가장 알맞은 것은?",
      "choices": [
        "업종별 소비금액 열을 만들어 고객마다 모든 업종의 지출을 비교해야 하므로, 첫 업종 열도 지우면 그 업종 소비금액이 사라진다",
        "drop_first는 K-Means에서 오류가 나서",
        "W10 데이터에는 범주가 하나뿐이라서",
        "drop_first=True가 기본값이라서"
      ],
      "answer": "업종별 소비금액 열을 만들어 고객마다 모든 업종의 지출을 비교해야 하므로, 첫 업종 열도 지우면 그 업종 소비금액이 사라진다",
      "explanation": "W10은 더미 열에 amt를 곱해 '업종별 지출액' 변수로 쓰므로 모든 업종 열이 필요합니다(노트북 결과에 misc·grocery·travel 등 11개 업종 열이 모두 있음). drop_first는 0/1 표시용 더미의 중복을 줄이는 옵션입니다.",
      "concept": "get_dummies 사용 목적에 따라 drop_first 결정 (W10 노트북 3.1, W13 p.33)",
      "lang": "python",
      "id": "ML.8-af3b8e"
    },
    {
      "type": "mcq",
      "prompt": "[W10 노트북 3.3] [W10] customer_dummy.groupby('cc_num').sum()이 하는 일은?",
      "choices": [
        "거래 1건 = 1행인 데이터를 고객 1명 = 1행으로 바꾸고, 업종별 소비금액과 총소비(amt)를 합산한다",
        "고객 수를 센다",
        "평균 소비를 구한다",
        "거래를 시간순으로 정렬한다"
      ],
      "answer": "거래 1건 = 1행인 데이터를 고객 1명 = 1행으로 바꾸고, 업종별 소비금액과 총소비(amt)를 합산한다",
      "explanation": "K-Means가 묶을 대상은 거래가 아니라 고객이므로 집계 단위를 바꿉니다. cc_num이 인덱스가 됩니다.",
      "concept": "거래 단위 → 고객 단위 집계 (W10 노트북 3.3)",
      "lang": "python",
      "id": "ML.8-fd40ff"
    },
    {
      "type": "mcq",
      "prompt": "[W11 노트북 1.1] [W11] customer_pca.csv의 첫 행 amt가 −1.402327이다. 올바른 해석은?",
      "output": "        amt  category_entertainment  category_food_dining  ...  label\n0 -1.402327               -1.135617             -0.971069  ...      0",
      "choices": [
        "이미 표준화된 값이라 실제 소비가 음수가 아니라 전체 평균보다 소비금액이 낮다는 뜻이다",
        "환불로 소비금액이 음수다",
        "데이터 오류다",
        "label이 음수다"
      ],
      "answer": "이미 표준화된 값이라 실제 소비가 음수가 아니라 전체 평균보다 소비금액이 낮다는 뜻이다",
      "explanation": "노트북 주석 그대로입니다. 그래서 이 데이터는 PCA 전에 별도로 StandardScaler를 적용하지 않고 label만 분리해 PCA에 넣었습니다(익명 데이터는 Train으로 scaler fit 후 변환).",
      "concept": "표준화 값 = 평균 대비 위치 (W11 노트북 1.1)",
      "lang": "python",
      "id": "ML.8-874107"
    },
    {
      "type": "mcq",
      "prompt": "[W11 노트북 1.2] [W11] customer_X = customer.drop('label', axis=1)로 label을 빼고 PCA에 넣는 이유는?",
      "choices": [
        "PCA는 정답 없이 입력 X의 구조만으로 축을 만드는 비지도 기법이고, label은 산점도 색 구분용이기 때문",
        "label이 문자열이라서",
        "label에 결측치가 있어서",
        "label을 예측하기 위해"
      ],
      "answer": "PCA는 정답 없이 입력 X의 구조만으로 축을 만드는 비지도 기법이고, label은 산점도 색 구분용이기 때문",
      "explanation": "label을 입력에 넣으면 축 계산에 정답 정보가 섞입니다. 색으로만 써서 'PCA 공간에서도 군집이 유지되는지' 확인합니다.",
      "concept": "PCA 입력 X와 label 분리 (W11 노트북 1.2, p.20)",
      "lang": "python",
      "id": "ML.8-48a87d"
    },
    {
      "type": "mcq",
      "prompt": "[교차 정리] [교차] 스케일링(StandardScaler)이 꼭 필요한 경우끼리 묶인 것은?",
      "choices": [
        "K-Means(거리) · PCA(분산)",
        "RandomForest · 원-핫 인코딩",
        "Q-learning · RandomForest",
        "log1p 변환 · reindex"
      ],
      "answer": "K-Means(거리) · PCA(분산)",
      "explanation": "K-Means는 거리, PCA는 분산을 기준으로 계산해 단위 큰 변수가 결과를 지배합니다. RandomForest는 조건 분할 방식이라 스케일링이 필요 없습니다(W13 p.24).",
      "concept": "거리·분산 기반 기법 = 스케일링 필수 (W10, W11 p.13, W13 p.24)",
      "lang": "python",
      "id": "ML.8-4f94cd"
    },
    {
      "type": "mcq",
      "prompt": "[교차 정리] [교차] W11 익명 데이터와 W13 자전거 프로젝트에서 공통으로 지킨 스케일링 원칙은?",
      "choices": [
        "표준화 평균·표준편차는 학습 데이터에서만 계산하고 검증·테스트에는 같은 기준을 적용한다",
        "테스트 데이터로 따로 fit한다",
        "전체 데이터로 fit한 뒤 나눈다",
        "스케일링하지 않는다"
      ],
      "answer": "표준화 평균·표준편차는 학습 데이터에서만 계산하고 검증·테스트에는 같은 기준을 적용한다",
      "explanation": "W11: scaler.fit(X_train) 후 X_train·X_test를 transform. W13: Pipeline 안의 StandardScaler가 fit(X_train) 때 학습 데이터로만 기준을 계산합니다.",
      "concept": "Train으로 fit → 같은 기준으로 transform (W11 노트북 4.1, W13 p.42)",
      "lang": "python",
      "id": "ML.8-3809e3"
    },
    {
      "type": "mcq",
      "prompt": "[W13 p.29] [W13] 시간 피처 함수와 누수 제거를 prepare_features 하나로 묶어 Train·Test에 똑같이 쓰는 이유는?",
      "choices": [
        "학습 때 한 처리를 Test에도 똑같이 적용해야 열 구성이 같아져 최종 예측 단계에서 오류가 없기 때문",
        "Test에만 다른 피처를 만들려고",
        "코드 실행 속도를 높이려고",
        "Test 정답을 만들려고"
      ],
      "answer": "학습 때 한 처리를 Test에도 똑같이 적용해야 열 구성이 같아져 최종 예측 단계에서 오류가 없기 때문",
      "explanation": "그래도 get_dummies 결과가 다를 수 있어 마지막에 reindex(columns=X.columns, fill_value=0)로 맞춥니다.",
      "concept": "train · test 모두 같은 함수로 변환 (W13 p.16, p.29)",
      "lang": "python",
      "id": "ML.8-baca7d"
    },
    {
      "type": "mcq",
      "prompt": "[W13 p.20] [교차] '정답(y)을 변환해서 학습'한 경우는?",
      "choices": [
        "W13: y_train_log = np.log1p(y_train)로 학습하고 예측 후 expm1로 복원",
        "W10: StandardScaler로 고객 소비 벡터 변환",
        "W11: PCA로 4,296개 변수를 400개로 압축",
        "W9: get_dummies로 category 변환"
      ],
      "answer": "W13: y_train_log = np.log1p(y_train)로 학습하고 예측 후 expm1로 복원",
      "explanation": "나머지는 모두 입력 X를 변환한 것입니다. 목표값 변환은 예측값을 반드시 원래 단위로 되돌려(expm1) 평가·제출해야 합니다.",
      "concept": "목표 변환: log1p 학습 → expm1 복원 (W13 p.20)",
      "lang": "python",
      "id": "ML.8-ece3b4"
    },
    {
      "type": "mcq",
      "prompt": "[W13 p.51] [W13] 다음 중 rush_hour 같은 파생 피처가 누수가 아닌 이유는?",
      "choices": [
        "hour와 workingday는 예측 시점에 미리 알 수 있는 정보로만 계산되기 때문",
        "값이 0과 1뿐이라서",
        "Train에만 있어서",
        "count와 상관이 없어서"
      ],
      "answer": "hour와 workingday는 예측 시점에 미리 알 수 있는 정보로만 계산되기 때문",
      "explanation": "누수 판별 기준은 '예측 시점에 이 값을 알 수 있는가'입니다. casual·registered는 대여가 끝나야 알 수 있어 누수, rush_hour는 시간표로 미리 알 수 있습니다.",
      "concept": "누수 판별 기준 (W13 p.8, p.51)",
      "lang": "python",
      "id": "ML.8-6536e3"
    },
    {
      "type": "order",
      "prompt": "[W9 노트북 3.2] [W9] 개인별 금액 Z-score를 만드는 순서로 놓으세요.",
      "lines": [
        "2019년 거래만 reference_data로 분리",
        "reference_data.groupby('cc_num')['amt'].agg(['mean','std'])",
        "data.merge(amt_info, on='cc_num', how='left')",
        "data['amt_z_score'] = (data['amt'] - data['mean']) / data['std']",
        "data.drop(['mean','std'], axis=1, inplace=True)"
      ],
      "explanation": "과거 기준 데이터 → 고객별 평균·표준편차 → 원본 거래에 붙이기 → Z-score 계산 → 임시 열 제거.",
      "concept": "groupby → merge → Z-score → drop (W9 p.25, 노트북 3.2)",
      "lang": "python",
      "id": "ML.8-de9170"
    },
    {
      "type": "order",
      "prompt": "[W10 노트북 3] [W10] 거래 데이터를 K-Means 입력으로 바꾸는 순서로 놓으세요.",
      "lines": [
        "pd.get_dummies(customer, columns=['category'])",
        "더미 열 × amt",
        "groupby('cc_num').sum()",
        "StandardScaler().fit_transform()",
        "KMeans.fit()"
      ],
      "explanation": "범주 → 0/1 → 업종별 금액 → 고객 단위 집계 → 표준화 → 군집화.",
      "concept": "거래 → 고객 소비 벡터 → 스케일링 → K-Means (W10 노트북 3)",
      "lang": "python",
      "id": "ML.8-adc9e7"
    },
    {
      "type": "essay",
      "prompt": "[교차 정리] [교차] 9~13주차에서 데이터 누수를 막기 위해 한 처리를 세 가지 이상 들고, 각각 무엇이 섞이는 것을 막았는지 쓰시오.",
      "answer": "W9에서는 Z-score의 평균·표준편차를 2019년 과거 거래로만 계산해 이후 거래 정보가 피처에 섞이지 않게 했고, 2020-07-01 기준으로 과거는 학습·이후는 평가로 나눠 미래 거래로 학습하지 않게 했다. W11에서는 StandardScaler와 PCA를 Train으로만 fit하고 Test에는 transform만 해 Test 분포가 기준과 축 계산에 반영되지 않게 했다. W13에서는 count를 쪼갠 casual·registered를 입력에서 제거해 정답 정보가 들어가지 않게 했고, 시간 순서 검증으로 과거·미래 혼합을 막았다.",
      "keywords": [
        "2019|과거",
        "Train|fit",
        "casual|registered",
        "시간 순서|이후",
        "Test"
      ],
      "explanation": "주차·처리·막은 것을 한 문장씩.",
      "concept": "누수 방지 모음 (W9 노트북 3.1·4.0, W11 p.30, W13 p.8·p.27)",
      "lang": "python",
      "id": "ML.8-52a095"
    },
    {
      "type": "essay",
      "prompt": "[W9 p.26] [W9] amt_z_score, cat_z_score, distance_z_score 세 피처의 기준(groupby)과 각각이 잡아내는 이상 신호를 비교하시오.",
      "answer": "amt_z_score는 고객(cc_num)별 결제금액 평균·표준편차를 기준으로 평소보다 큰 금액인지 본다. cat_z_score는 고객과 업종(cc_num, category)별 기준이라 같은 고객이라도 해당 업종에서 평소보다 큰 결제인지 소비 맥락을 반영한다. distance_z_score는 고객별 거래거리 기준이라 평소 활동 반경보다 먼 곳에서 결제했는지 본다.",
      "keywords": [
        "cc_num",
        "category|업종",
        "거리|활동 반경",
        "평소"
      ],
      "explanation": "기준(groupby) 열 → 잡는 신호를 세 줄로.",
      "concept": "Z-score 3종 (W9 p.24~27, 노트북 3.2~3.5)",
      "lang": "python",
      "id": "ML.8-0b8555"
    },
    {
      "type": "essay",
      "prompt": "[교차 정리] [교차] 범주형 변수를 원-핫 인코딩한 세 주차(W9·W10·W13)의 방식 차이를 drop_first와 후처리 중심으로 설명하시오.",
      "answer": "W9는 category·gender를 drop_first=True로 더미화해 첫 범주 열을 생략했다. W10은 drop_first 없이 모든 업종 열을 만든 뒤 각 더미에 amt를 곱하고 고객별로 합산해 업종별 소비금액 벡터를 만들었다. W13은 8개 범주 열을 drop_first=True로 더미화하고, Test는 reindex(columns=X.columns, fill_value=0)로 Train과 열 이름·순서를 맞췄다.",
      "keywords": [
        "drop_first",
        "amt|금액",
        "groupby|합산|집계",
        "reindex"
      ],
      "explanation": "주차별 1문장 + 핵심 키워드(drop_first, × amt, reindex).",
      "concept": "get_dummies 사용 방식 비교 (W9 노트북 3.7, W10 노트북 3.1, W13 p.33)",
      "lang": "python",
      "id": "ML.8-ac0719"
    },
    {
      "type": "code",
      "prompt": "[W9 p.25] [W9] 고객별 기준표 amt_info를 원본 data에 cc_num 기준으로 왼쪽 결합하세요.",
      "answer": "data.merge(amt_info, on='cc_num', how='left')",
      "blocks": [
        "data.merge(",
        "amt_info",
        ",",
        "on='cc_num'",
        ",",
        "how='left'",
        ")"
      ],
      "distractors": [
        "how='inner'",
        "data.join(",
        "on='amt'"
      ],
      "explanation": "how='left'는 원본 거래 행을 모두 유지합니다. 결합 키는 고객 번호 cc_num입니다.",
      "concept": "merge(on='cc_num', how='left') (W9 p.25)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-e59e91"
    },
    {
      "type": "code",
      "prompt": "[W9 p.25] [W9] data의 amt, mean, std로 amt_z_score 열을 만드세요.",
      "answer": "data['amt_z_score'] = (data['amt'] - data['mean']) / data['std']",
      "blocks": [
        "data['amt_z_score']",
        "=",
        "(data['amt'] - data['mean'])",
        "/",
        "data['std']"
      ],
      "distractors": [
        "data['amt'] - data['mean'] / data['std']",
        "* data['std']",
        "/ data['mean']"
      ],
      "explanation": "괄호가 없으면 나눗셈이 먼저 계산됩니다. (현재값 − 평균) ÷ 표준편차.",
      "concept": "Z-score = (현재값 − 평균) / 표준편차 (W9 p.25)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-6f8768"
    },
    {
      "type": "code",
      "prompt": "[W9 노트북 3.8 변형] [W9] data['amt_z_score']의 inf·-inf를 NaN으로 바꾼 뒤 0으로 채운 결과를 구하세요.",
      "answer": "data['amt_z_score'].replace([np.inf, -np.inf], np.nan).fillna(0)",
      "blocks": [
        "data['amt_z_score'].replace(",
        "[np.inf, -np.inf]",
        ",",
        "np.nan",
        ")",
        ".fillna(0)"
      ],
      "distractors": [
        ".dropna()",
        ".fillna(np.inf)",
        ".replace(np.nan, 0)"
      ],
      "explanation": "replace로 무한대를 NaN으로 바꾼 다음 fillna(0)으로 한 번에 정리합니다.",
      "concept": "inf/NaN 정리 (W9 노트북 3.8)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-b4beb8"
    },
    {
      "type": "code",
      "prompt": "[W9 노트북 3.6] [W9] 거래 연도에서 출생연도(dob)를 빼 거래 당시 나이 age 열을 만드세요.",
      "answer": "data['age'] = data['trans_date_trans_time'].dt.year - pd.to_datetime(data['dob']).dt.year",
      "blocks": [
        "data['age']",
        "=",
        "data['trans_date_trans_time'].dt.year",
        "-",
        "pd.to_datetime(data['dob'])",
        ".dt.year"
      ],
      "distractors": [
        "data['dob'].dt.year",
        "2021 -",
        ".dt.age"
      ],
      "explanation": "dob는 문자열이라 pd.to_datetime으로 바꿔야 .dt.year를 쓸 수 있습니다.",
      "concept": "dob → age (W9 노트북 3.6)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-a14d19"
    },
    {
      "type": "code",
      "prompt": "[W9 노트북 4.0] [W9] 날짜 인덱스가 2020-07-01 이전인 거래만 train에 저장하세요.",
      "answer": "train = data[data.index < '2020-07-01']",
      "blocks": [
        "train",
        "=",
        "data[",
        "data.index < '2020-07-01'",
        "]"
      ],
      "distractors": [
        "data.index <= '2020-07-01'",
        "data.loc[:'2020-07-01']",
        "data.index > '2020-07-01'"
      ],
      "explanation": "set_index로 날짜가 인덱스가 되었으므로 문자열 날짜와 비교해 시간 기준으로 자릅니다. 테스트는 >=.",
      "concept": "시간 기준 Train/Test 분리 (W9 노트북 4.0)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-0f2f98"
    },
    {
      "type": "code",
      "prompt": "[W13 p.51] [W13] 근무일이면서 출퇴근 시간(7, 8, 9, 17, 18, 19시)이면 1인 rush_hour 열을 result에 만드세요.",
      "answer": "result['rush_hour'] = (result['hour'].isin([7, 8, 9, 17, 18, 19]) & (result['workingday'] == 1)).astype(int)",
      "blocks": [
        "result['rush_hour']",
        "=",
        "(result['hour'].isin([7, 8, 9, 17, 18, 19])",
        "&",
        "(result['workingday'] == 1))",
        ".astype(int)"
      ],
      "distractors": [
        "| (result['workingday'] == 1)",
        "result['hour'] in [",
        ".astype(bool)"
      ],
      "explanation": "두 조건을 동시에 만족해야 하므로 &(and)를 쓰고, 각 조건은 괄호로 감쌉니다. astype(int)로 True/False → 1/0.",
      "concept": "rush_hour 생성 (W13 p.51)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-9e09ba"
    },
    {
      "type": "code",
      "prompt": "[W13 노트북 Quiz 1] [W13] X에서 day 열을 제거한 DataFrame을 구하세요.",
      "answer": "X.drop(columns=['day'])",
      "acceptableAnswers": [
        "X.drop('day', axis=1)",
        "X.drop(['day'], axis=1)"
      ],
      "blocks": [
        "X.drop(",
        "columns=['day']",
        ")"
      ],
      "distractors": [
        "X.drop('day')",
        "X.remove(",
        "axis=0"
      ],
      "explanation": "columns=로 지울 열 목록을 지정합니다. 위치 인자로 'day'만 주면 행 이름으로 찾습니다.",
      "concept": "day 피처 제거 실험 (W13 p.50, 노트북 Quiz 1)",
      "lang": "python",
      "check": "text",
      "id": "ML.8-1dec4a"
    }
  ]
};
