// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.4",
  "chapterId": "ML",
  "title": "11주차 PCA — 주성분 분석(차원 축소)",
  "note": [
    {
      "title": "PCA란",
      "blocks": [
        {
          "type": "p",
          "text": "정답 y 없이 입력 X의 분산이 큰 방향을 찾아, 원래 변수들을 가중합으로 섞은 새 축(주성분)으로 바꾸는 비지도 차원 축소. 예측 모델이 아니라 데이터 변환 기법 (p.6)."
        },
        {
          "type": "p",
          "text": "용도: ① 고차원 데이터 시각화(EDA) ② 지도학습 모델의 성능·속도 향상용 전처리 (p.6)."
        },
        {
          "type": "table",
          "caption": "차원의 저주 — 변수 1개당 10구간, 데이터 1,000개 (p.5)",
          "headers": [
            "차원",
            "칸 수",
            "칸당 평균 데이터"
          ],
          "rows": [
            [
              "1 (키)",
              "10",
              "100개"
            ],
            [
              "2 (키+몸무게)",
              "100",
              "10개"
            ],
            [
              "3 (+나이)",
              "1,000",
              "1개"
            ],
            [
              "10",
              "10¹⁰",
              "약 0개"
            ]
          ]
        },
        {
          "type": "p",
          "text": "데이터 수는 그대로인데 공간만 커짐 → 데이터 희박·거리 구분력 약화·과적합·계산 부담·시각화 곤란·변수 정보 중복 (p.5)."
        },
        {
          "type": "table",
          "caption": "변수 선택 vs 변수 추출(PCA) — p.8",
          "headers": [
            "비교",
            "변수 선택",
            "PCA"
          ],
          "rows": [
            [
              "결과 변수",
              "기존 변수 일부",
              "기존 변수의 가중합 (새 축)"
            ],
            [
              "정보",
              "버린 변수 정보 소실",
              "모든 변수 정보를 조금씩 보존"
            ],
            [
              "해석",
              "쉬움 (원래 이름)",
              "어려움 (가중치 해석 필요)"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "PC1 = 정보(변동)를 가장 많이 담는 방향, PC2 = PC1과 직각이면서 두 번째로 많이 담는 방향. PC1·PC2는 원래 컬럼명이 아님 (p.11)"
        }
      ]
    },
    {
      "title": "계산 원리 (키·몸무게 예)",
      "blocks": [
        {
          "type": "p",
          "text": "학생 6명 키·몸무게 상관계수 ≈ 0.997 → 두 변수를 하나의 대표 변수로 줄일 수 있을까? (p.12)"
        },
        {
          "type": "code",
          "code": "① 공분산 행렬 → ② 고유벡터(PC 방향) → ③ 고유값(그 방향의 분산) → ④ 고유값 비율 = 설명분산비율",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "고유값 분해 결과 (p.15)",
          "headers": [
            "주성분",
            "고유벡터 (키, 몸무게)",
            "고유값",
            "설명 분산",
            "의미"
          ],
          "rows": [
            [
              "PC1",
              "(+0.71, +0.71)",
              "2.3963",
              "99.85%",
              "전체 체격 (함께 증가)"
            ],
            [
              "PC2",
              "(−0.71, +0.71)",
              "0.0037",
              "0.15%",
              "체형 차이 (반대 방향)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "수학 개념 ↔ scikit-learn 속성 (p.15)",
          "headers": [
            "개념",
            "속성"
          ],
          "rows": [
            [
              "고유벡터 (방향)",
              "components_"
            ],
            [
              "고유값 (분산)",
              "explained_variance_"
            ],
            [
              "고유값 비율",
              "explained_variance_ratio_"
            ]
          ]
        },
        {
          "type": "p",
          "text": "투영·복원(p.16~17): 4번 학생 (175cm, 70kg) → 표준화 (0.72, 0.87) → PC1 점수 1.12 → 복원 (175.4, 69.4). 복원 오차(키 −0.4cm, 몸무게 +0.6kg) = 버린 PC2 정보. 오차가 큰 데이터는 이상치 후보."
        },
        {
          "type": "table",
          "caption": "단위만 바꿔도 PC1이 바뀜 (p.13)",
          "headers": [
            "키 단위",
            "키 분산",
            "몸무게 분산",
            "PC1 방향 (키, 몸무게)"
          ],
          "rows": [
            [
              "cm",
              "42.2",
              "52.9",
              "(0.67, 0.75)"
            ],
            [
              "m",
              "0.004",
              "52.9",
              "(0.01, 1.00) → 몸무게만 반영"
            ],
            [
              "표준화 후",
              "1",
              "1",
              "(0.71, 0.71) → 두 변수 균형"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "스케일링 없는 PCA = '분산이 큰 단위'를 찾는 계산 → 반드시 표준화 후 적용, 기준(평균·표준편차)은 학습셋에서만 (p.13)"
        }
      ]
    },
    {
      "title": "코드와 하이퍼파라미터",
      "blocks": [
        {
          "type": "code",
          "code": "pca = PCA(n_components=2)\npca.fit(customer_X)                     # 분산이 큰 방향(PC축) 학습\ncustomer_pca = pca.transform(customer_X)  # 원본 → PC1, PC2 좌표\n# fit_transform() = fit + transform\npca.explained_variance_ratio_           # 주성분별 정보 보존 비율\npca.components_                         # 주성분별 원본 변수 가중치 (행 = PC)\npca.inverse_transform(scores)           # 주성분 점수 → 원본 근사 복원",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "PCA 하이퍼파라미터 (p.31, 노트북)",
          "headers": [
            "이름",
            "의미",
            "값 고르는 법"
          ],
          "rows": [
            [
              "n_components (정수)",
              "만들 주성분 개수",
              "시각화 2~3개 / 모델 입력은 누적 비율 80~95% 지점 (실습 400)"
            ],
            [
              "n_components (0~1 실수)",
              "누적 설명분산 목표 비율",
              "0.95 → 95%까지 자동으로 개수 선택"
            ],
            [
              "n_components 생략",
              "변수 수만큼 전부",
              "설명분산 곡선을 그려 개수 결정할 때"
            ],
            [
              "svd_solver='randomized'",
              "주성분을 빠르게 근사 계산",
              "변수가 많은 고차원(4,296개)에서 사용"
            ],
            [
              "random_state",
              "randomized 계산 재현",
              "노트북 100"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "components_ 읽기 (p.24~25)",
          "headers": [
            "값",
            "해석"
          ],
          "rows": [
            [
              "양수로 큼",
              "해당 변수가 그 주성분 방향에 크게 기여"
            ],
            [
              "음수로 큼",
              "반대 방향으로 크게 기여"
            ],
            [
              "0 근처",
              "그 주성분에서 영향 작음"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "가중치 0.61은 '61%의 중요도'가 아님 · 부호는 축 전체가 반전되어도 의미 동일 (p.25)"
        }
      ]
    },
    {
      "title": "실습 결과: 고객·익명 데이터",
      "blocks": [
        {
          "type": "table",
          "caption": "두 데이터의 목적 (p.20)",
          "headers": [
            "구분",
            "고객 (customer_pca.csv)",
            "익명 (anonymous.csv)"
          ],
          "rows": [
            [
              "목적",
              "2D 시각화",
              "분류 모델 입력 압축"
            ],
            [
              "y",
              "label: 색 구분용 (PCA 입력 제외)",
              "class 0/1 (양성 25%)"
            ],
            [
              "n_components",
              "2",
              "400"
            ],
            [
              "분할",
              "탐색 목적, 전체 X",
              "Train으로만 fit, Test는 transform"
            ]
          ]
        },
        {
          "type": "p",
          "text": "고객 데이터(100명 × 12변수): PC1 0.678877 + PC2 0.134967 = 누적 0.813844. 3개 0.892947, 4개 0.936979 (노트북)."
        },
        {
          "type": "p",
          "text": "PC1 = 전체 소비 규모(amt +0.348, entertainment +0.324, shopping +0.321 등 대부분 양수) / PC2 = 여행 중심 ↔ 교통·일상 소비(travel +0.659, gas_transport −0.544) (노트북 Quiz)."
        },
        {
          "type": "p",
          "text": "익명 데이터(20,000행 × 4,296변수): PC1·PC2 합 0.0832 → 시각화엔 쓰지만 모델 입력으론 정보 부족. 누적 80%는 350개(0.8010)에서 돌파, 400개 0.8159 (노트북)."
        },
        {
          "type": "table",
          "caption": "PCA 적용 전후 RandomForest (노트북 실행 결과)",
          "headers": [
            "구분",
            "입력변수",
            "학습시간",
            "Accuracy",
            "ROC-AUC"
          ],
          "rows": [
            [
              "PCA 전",
              "4,296",
              "60.87초",
              "0.9585",
              "0.9969"
            ],
            [
              "PCA 후 (400개)",
              "400",
              "40.62초",
              "0.9862",
              "0.9981"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "빨라지는/오르는/떨어지는 이유 (p.38)",
          "headers": [
            "구분",
            "이유"
          ],
          "rows": [
            [
              "빨라짐",
              "입력 열 수 감소 → 분할 탐색·거리 계산 감소, 상관 높은 변수 중복 제거"
            ],
            [
              "성능 ↑ 가능",
              "분산 작은 방향 = 잡음일 가능성 → 제거, 과적합 완화"
            ],
            [
              "성능 ↓ 가능",
              "분산은 작지만 예측에 중요한 방향도 버림, PCA는 y를 보지 않음"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "PCA가 잘 맞는 상황: 변수 많음 + 상관 높음 + 해석보다 압축이 중요. 비선형 구조는 못 잡음 (p.39)"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[p.6] PCA에 대한 설명으로 옳은 것은?",
      "choices": [
        "정답 y 없이 X의 분산이 큰 방향으로 새 축을 만드는 비지도 차원 축소 기법이다",
        "정답 y를 예측하는 지도학습 분류 모델이다",
        "중요한 변수 몇 개를 골라 남기는 변수 선택 기법이다",
        "데이터를 K개 군집으로 묶는 기법이다"
      ],
      "answer": "정답 y 없이 X의 분산이 큰 방향으로 새 축을 만드는 비지도 차원 축소 기법이다",
      "explanation": "PCA는 예측 모델이 아니라 데이터 변환 기법이고, 변수를 고르는 것(변수 선택)이 아니라 섞어서 새로 만드는 것(변수 추출)입니다. 군집화는 K-Means입니다.",
      "concept": "비지도학습 = 군집화(K-Means) + 차원 축소(PCA) / PCA는 시각화 도구 + 전처리 (p.6, p.8)",
      "lang": "python",
      "id": "ML.4-0cb028"
    },
    {
      "type": "mcq",
      "prompt": "[p.5] 차원의 저주에서, 각 변수를 10구간으로 나누고 데이터가 1,000개일 때 3차원이면 칸당 평균 데이터는?",
      "choices": [
        "1개",
        "100개",
        "10개",
        "1,000개"
      ],
      "answer": "1개",
      "explanation": "1차원 10칸(칸당 100개), 2차원 100칸(10개), 3차원 1,000칸(1개). 데이터 수는 그대로인데 공간만 10배씩 커져 비슷한 조건의 데이터를 찾기 어려워집니다.",
      "concept": "차원의 저주: 변수 1개 증가 = 칸 수 10배 → 데이터 희박·거리 구분력 약화·과적합 (p.5)",
      "lang": "python",
      "id": "ML.4-daad3c"
    },
    {
      "type": "tf",
      "prompt": "[p.8] PCA는 중요하지 않은 원래 변수를 삭제하고 나머지 변수 이름을 그대로 쓰는 방법이다.",
      "answer": false,
      "explanation": "그것은 변수 선택입니다. PCA(변수 추출)는 모든 변수를 가중합으로 섞어 새로운 축(PC1 = 0.58·국어 + 0.57·영어 + 0.58·수학 등)을 만들고, 모든 변수 정보를 조금씩 보존하는 대신 해석이 어렵습니다.",
      "concept": "PCA = 변수를 지우는 방법이 아니라 정보를 섞어 새로운 축을 만드는 방법 (p.8)",
      "lang": "python",
      "id": "ML.4-1a53ac"
    },
    {
      "type": "mcq",
      "prompt": "[p.11] PC1 = (+0.5)국어 + (+0.5)영어 + (+0.5)수학 + (+0.5)과학, PC2 = (+0.5)국어 + (+0.5)영어 + (−0.5)수학 + (−0.5)과학 일 때 PC2가 큰 양수인 학생은?",
      "choices": [
        "국어·영어가 수학·과학보다 높은 언어형",
        "모든 과목이 높은 학생",
        "모든 과목이 낮은 학생",
        "수학·과학이 높은 수리형"
      ],
      "answer": "국어·영어가 수학·과학보다 높은 언어형",
      "explanation": "PC2는 국어·영어(+)와 수학·과학(−)이 반대 방향이라 '언어 vs 수리 성향' 축입니다. PC2 양수 = 언어형, 음수 = 수리형. 전 과목이 높으면 PC1이 큽니다.",
      "concept": "부호가 같으면 같은 방향, 다르면 반대 방향 / PC1 = 가장 큰 변동, PC2 = 두 번째 변동 (p.11)",
      "lang": "python",
      "id": "ML.4-9e7325"
    },
    {
      "type": "tf",
      "prompt": "[p.14] PC1과 PC2는 서로 직각(직교)인 방향이다.",
      "answer": true,
      "explanation": "PC1은 데이터가 가장 길게 퍼진 방향이고, PC2는 PC1과 직각인 방향 중 두 번째로 많이 퍼진 방향입니다. 키·몸무게 예에서 PC1 (0.71, 0.71), PC2 (−0.71, 0.71)는 내적이 0입니다.",
      "concept": "주성분 = 원래 변수를 회전시킨 새 좌표축, 서로 직각(독립) (p.11, p.14)",
      "lang": "python",
      "id": "ML.4-587361"
    },
    {
      "type": "mcq",
      "prompt": "[p.15] PCA 계산에서 '공분산 행렬의 고유벡터'와 '고유값'이 각각 뜻하는 것은?",
      "choices": [
        "고유벡터 = 주성분의 방향, 고유값 = 그 방향의 분산(정보량)",
        "고유벡터 = 분산, 고유값 = 방향",
        "고유벡터 = 정답 y, 고유값 = 예측값",
        "둘 다 원래 변수의 평균"
      ],
      "answer": "고유벡터 = 주성분의 방향, 고유값 = 그 방향의 분산(정보량)",
      "explanation": "공분산 행렬 → 고유벡터(PC 방향, components_) · 고유값(분산, explained_variance_) → 고유값 비율 = 설명분산비율(explained_variance_ratio_). PCA는 고유값이 큰 순서로 주성분을 고릅니다.",
      "concept": "PCA = 공분산 행렬의 고유값 분해 → 방향은 고유벡터, 분산은 고유값 (p.15)",
      "lang": "python",
      "id": "ML.4-852030"
    },
    {
      "type": "mcq",
      "prompt": "[p.15] 키·몸무게 예에서 고유값이 PC1 2.3963, PC2 0.0037이다. PC1의 설명분산비율은?",
      "choices": [
        "약 99.85%",
        "약 2.40%",
        "약 50%",
        "약 0.15%"
      ],
      "answer": "약 99.85%",
      "explanation": "2.3963 ÷ (2.3963 + 0.0037) ≈ 0.9985. 상관이 0.997로 매우 높아 PC1 하나로 두 변수 정보의 99.85%를 유지할 수 있습니다(변수 2개 → 1개, 50% 압축).",
      "concept": "설명분산비율 = 고유값 ÷ 고유값 합 → 상관 높을수록 PC1 하나로 충분 (p.15~16)",
      "lang": "python",
      "id": "ML.4-14e6a0"
    },
    {
      "type": "mcq",
      "prompt": "[p.17] 4번 학생(175cm, 70kg)을 PC1 하나로 압축했다가 복원하니 (175.4, 69.4)가 되었다. 복원 오차가 뜻하는 것은?",
      "choices": [
        "버린 PC2 방향의 정보 — 오차가 큰 데이터는 이상치 후보",
        "계산 실수",
        "표준화를 안 해서 생긴 오류",
        "PC1 정보가 사라진 것"
      ],
      "answer": "버린 PC2 방향의 정보 — 오차가 큰 데이터는 이상치 후보",
      "explanation": "transform으로 PC1 점수(1.12)를 구하고 inverse_transform으로 되돌리면 PC1 방향 정보만 남습니다. 원본 − 복원 = 키 −0.4cm, 몸무게 +0.6kg이 버린 PC2(0.15%) 정보입니다.",
      "concept": "transform = 압축(PC 점수) / inverse_transform = 근사 복원 → 복원 오차 = 버린 정보 (p.17)",
      "lang": "python",
      "id": "ML.4-cef998"
    },
    {
      "type": "mcq",
      "prompt": "[p.13] 키를 cm 대신 m 단위로 바꾸고 표준화 없이 PCA를 하면 PC1 방향은?",
      "choices": [
        "(0.01, 1.00) — 분산이 큰 몸무게만 반영된다",
        "(0.71, 0.71) — 그대로다",
        "(1.00, 0.01) — 키만 반영된다",
        "PCA를 계산할 수 없다"
      ],
      "answer": "(0.01, 1.00) — 분산이 큰 몸무게만 반영된다",
      "explanation": "m 단위 키의 분산은 0.004로 몸무게 분산 52.9에 비해 아주 작아, 분산이 큰 방향을 찾는 PCA가 몸무게 축만 고릅니다. cm일 땐 (0.67, 0.75), 표준화 후엔 (0.71, 0.71)로 두 변수가 균형을 이룹니다.",
      "concept": "PCA는 분산이 큰 방향을 PC1로 → 단위만 바꿔도 PC1이 바뀜 → 표준화로 분산을 1로 통일 (p.13)",
      "lang": "python",
      "id": "ML.4-ff172e"
    },
    {
      "type": "order",
      "prompt": "[p.30] 모델용 PCA를 데이터 누수 없이 적용하는 순서로 놓으세요.",
      "lines": [
        "Train / Test 분할",
        "Train으로 StandardScaler fit, Train·Test transform",
        "Train(스케일링된)으로 PCA fit, Train·Test transform",
        "PCA 변환된 Train으로 RandomForest fit",
        "PCA 변환된 Test로 predict 후 Accuracy·AUC 평가"
      ],
      "explanation": "분할 → Train으로만 학습(Scaler·PCA·분류 모델) → 같은 기준으로 Test 변환 → Test로 평가. Test는 모든 학습에서 제외되어야 공정합니다.",
      "concept": "PCA: 정답 없이 X의 방향 학습 | RandomForest: X와 y로 예측 학습 | Test: 두 학습 모두에서 제외 (p.30)",
      "lang": "text",
      "id": "ML.4-232f57"
    },
    {
      "type": "mcq",
      "prompt": "[p.30] 다음 중 데이터 누수(leakage)에 해당하는 것은?",
      "choices": [
        "Train/Test로 나누기 전에 전체 X로 PCA를 fit한다",
        "Train으로 PCA를 fit하고 Test에는 transform만 한다",
        "Train으로 StandardScaler를 fit한다",
        "Train과 Test를 같은 random_state로 나눈다"
      ],
      "answer": "Train/Test로 나누기 전에 전체 X로 PCA를 fit한다",
      "explanation": "분할 전에 전체로 fit하면 Test의 분포가 PCA 축 계산에 반영되어 평가가 공정하지 않습니다. Test에 fit_transform을 다시 하면 Train과 다른 축이 생겨 같은 PC1이라도 기준이 달라집니다.",
      "concept": "누수 사례: 분할 전 전체 X로 fit / Test에 fit_transform 재실행 (p.30)",
      "lang": "python",
      "id": "ML.4-683fe3"
    },
    {
      "type": "fill",
      "prompt": "[p.22] 주성분을 2개만 만들도록 PCA 객체를 생성하려면 빈칸에 들어갈 인자 이름은?",
      "code": "pca = PCA(____=2)\npca.fit(customer_X)\ncustomer_pca = pca.transform(customer_X)",
      "answer": "n_components",
      "explanation": "n_components에 정수를 주면 그 개수만큼 주성분을 만듭니다. 0~1 실수(예: 0.95)를 주면 누적 설명분산이 그 비율이 될 때까지 자동으로 개수를 고릅니다.",
      "concept": "PCA(n_components=…) → fit(): 새 축 학습 / transform(): 그 축으로 변환 (p.22)",
      "lang": "python",
      "id": "ML.4-e51513"
    },
    {
      "type": "mcq",
      "prompt": "[p.22] pca.fit()과 pca.transform()의 역할로 옳은 것은?",
      "choices": [
        "fit은 분산이 큰 방향(새 축)을 찾고, transform은 데이터를 그 축 위 좌표(PC 점수)로 바꾼다",
        "fit은 데이터를 바꾸고, transform은 축을 찾는다",
        "fit은 정답 y를 학습하고, transform은 예측한다",
        "둘은 같은 일을 한다"
      ],
      "answer": "fit은 분산이 큰 방향(새 축)을 찾고, transform은 데이터를 그 축 위 좌표(PC 점수)로 바꾼다",
      "explanation": "fit_transform()은 둘을 연속 실행하는 축약형입니다. 모델 평가에서는 Train으로 fit, Test에는 transform만 적용합니다.",
      "concept": "fit = 새 축 찾기, transform = 그 축으로 변환, fit_transform = 한 번에 (p.22)",
      "lang": "python",
      "id": "ML.4-6b8d93"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 고객 데이터 PCA 실행 결과다. 옳은 해석은?",
      "code": "pd.DataFrame({'주성분': ['PC1', 'PC2'],\n              '설명분산비율': pca.explained_variance_ratio_,\n              '누적설명분산비율': np.cumsum(pca.explained_variance_ratio_)})",
      "output": "   주성분    설명분산비율  누적설명분산비율\n0  PC1  0.678877  0.678877\n1  PC2  0.134967  0.813844",
      "choices": [
        "PC1이 약 67.9%, PC2가 약 13.5%를 담아 두 주성분으로 원본 변동 정보의 약 81.4%를 보존한다",
        "PC1의 정확도가 67.9%다",
        "두 주성분으로 100% 보존한다",
        "PC2가 PC1보다 정보가 많다"
      ],
      "answer": "PC1이 약 67.9%, PC2가 약 13.5%를 담아 두 주성분으로 원본 변동 정보의 약 81.4%를 보존한다",
      "explanation": "explained_variance_ratio_는 각 주성분이 원본 변동 중 몇 %를 설명하는지 나타내는 정보 보존 비율이지 정확도가 아닙니다. 주성분은 정보가 많은 순서(PC1 > PC2)로 정렬됩니다.",
      "concept": "explained_variance_ratio_ = 주성분별 정보 보존 비율, np.cumsum으로 누적 (p.32, 노트북 2)",
      "lang": "python",
      "id": "ML.4-bbd909"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 고객 데이터에서 n_components를 2→3→4로 늘린 결과다. 옳은 설명은?",
      "output": "2개 0.813844 (기준)\n3개 0.892947 (+0.079103)\n4개 0.936979 (+0.123135)",
      "choices": [
        "주성분을 늘릴수록 누적 설명분산비율은 감소하지 않으며, 추가 증가 폭은 점점 작아진다 (+7.91%p → +4.40%p)",
        "주성분을 늘리면 누적 비율이 줄어든다",
        "3개와 4개의 누적 비율은 같다",
        "4개가 2개보다 정보가 적다"
      ],
      "answer": "주성분을 늘릴수록 누적 설명분산비율은 감소하지 않으며, 추가 증가 폭은 점점 작아진다 (+7.91%p → +4.40%p)",
      "explanation": "2개 0.813844 → 3개 0.892947(+0.0791) → 4개 0.936979(+0.0440). 뒤쪽 주성분일수록 담는 정보가 적어 증가 폭이 줄어듭니다.",
      "concept": "누적 설명분산 곡선: 증가 폭이 완만해지는 지점 + 목표 비율로 개수 선택 (p.33, 노트북 Quiz)",
      "lang": "python",
      "id": "ML.4-ca0b9c"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 고객 데이터 pc_loading 결과다. PC1과 PC2에 붙일 축 제목으로 가장 적절한 것은?",
      "code": "pc_loading = pd.DataFrame(pca.components_.T, index=customer_X.columns, columns=['PC1', 'PC2'])",
      "output": "                              PC1       PC2\namt                      0.348468  0.058276\ncategory_entertainment   0.324472  0.060343\ncategory_gas_transport   0.141869 -0.544356\ncategory_shopping        0.320534  0.144790\ncategory_travel          0.089275  0.659468\n...",
      "choices": [
        "PC1: 전체 소비 규모 / PC2: 여행 중심 ↔ 교통·일상 소비 중심",
        "PC1: 교통비 / PC2: 쇼핑",
        "PC1: 여행 / PC2: 전체 소비 규모",
        "PC1: 고객 나이 / PC2: 고객 수"
      ],
      "answer": "PC1: 전체 소비 규모 / PC2: 여행 중심 ↔ 교통·일상 소비 중심",
      "explanation": "PC1은 거의 모든 변수가 비슷한 양의 가중치(amt 0.348, entertainment 0.324, shopping 0.321…) → 다수 소비 항목이 함께 증가하는 방향. PC2는 travel +0.659와 gas_transport −0.544가 반대 부호 → 여행과 교통·주유의 대비입니다.",
      "concept": "components_: 부호 = 방향, 절댓값 = 기여 크기 → 가중치 패턴으로 축 의미 해석 (p.25, 노트북 Quiz)",
      "lang": "python",
      "id": "ML.4-4f7740"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드] pc_loading을 만들 때 pca.components_.T처럼 전치(.T)하는 이유는?",
      "choices": [
        "components_는 행이 주성분이라, 전치하면 행 = 원래 변수, 열 = PC1·PC2인 표가 되기 때문",
        "값의 부호를 바꾸기 위해",
        "주성분 개수를 늘리기 위해",
        "표준화를 하기 위해"
      ],
      "answer": "components_는 행이 주성분이라, 전치하면 행 = 원래 변수, 열 = PC1·PC2인 표가 되기 때문",
      "explanation": "components_ 모양은 (주성분 수, 변수 수) = (2, 12)입니다. index=customer_X.columns로 변수 이름을 붙이려면 (12, 2)로 전치해야 합니다.",
      "concept": "components_: (n_components × 원본 변수 수) 가중치 배열 (p.24, 노트북 2.4)",
      "lang": "python",
      "id": "ML.4-7d73fa"
    },
    {
      "type": "tf",
      "prompt": "[p.25] components_의 가중치가 0.61이면 그 변수가 주성분에 61% 중요하다는 뜻이다.",
      "answer": false,
      "explanation": "가중치는 축을 만드는 방향 벡터의 성분이라 퍼센트 중요도가 아닙니다. 절댓값이 클수록 기여가 크고 부호는 방향을 뜻하며, 축 전체의 부호가 반전되어도 의미는 같습니다.",
      "concept": "주의: 0.61은 61%의 중요도가 아님 · 부호는 축 전체가 반전되어도 의미 동일 (p.25)",
      "lang": "python",
      "id": "ML.4-e5e1e5"
    },
    {
      "type": "mcq",
      "prompt": "[p.23] PC1-PC2 산점도에서 label 색이 서로 분리되어 보인다. 바른 해석은?",
      "choices": [
        "원래 여러 변수에 있던 군집 구조가 2차원 PCA 공간에서도 유지된다 (단, 보존 비율을 함께 보고 과해석 금지)",
        "PC1과 PC2가 label을 예측했다",
        "PCA가 label을 학습에 사용했다",
        "원본 정보가 100% 보존되었다"
      ],
      "answer": "원래 여러 변수에 있던 군집 구조가 2차원 PCA 공간에서도 유지된다 (단, 보존 비율을 함께 보고 과해석 금지)",
      "explanation": "label은 PCA 입력에서 제외하고 색 구분에만 썼습니다. 점들이 가까우면 원본 패턴도 비슷한 고객일 가능성이 높지만, PC1·PC2가 담지 못한 정보(고객 데이터는 약 18.6%)는 그림에 나타나지 않습니다.",
      "concept": "PCA 산점도 = 구조 확인 도구 → 설명분산비율과 함께 보고 과해석 금지 (p.23)",
      "lang": "python",
      "id": "ML.4-a6631a"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 익명 데이터(4,296개 변수)에서 PCA(n_components=2)의 결과다. 바른 판단은?",
      "code": "pca = PCA(n_components=2)\npca.fit(X_train_scaled)\npca.explained_variance_ratio_",
      "output": "array([0.04992445, 0.03331408])",
      "choices": [
        "두 주성분 합이 약 8.3%라 2D 시각화에는 쓸 수 있지만 모델 입력으로는 정보가 크게 부족하다",
        "두 주성분으로 충분하므로 바로 모델에 넣는다",
        "PC1이 정확도 4.99%를 뜻한다",
        "PCA가 실패했으므로 다시 실행한다"
      ],
      "answer": "두 주성분 합이 약 8.3%라 2D 시각화에는 쓸 수 있지만 모델 입력으로는 정보가 크게 부족하다",
      "explanation": "0.0499 + 0.0333 = 0.0832 → 나머지 약 91.7%가 손실됩니다. 모델용은 누적 설명분산 80~95%를 목표로 개수를 정합니다(실습 400개).",
      "concept": "시각화용 PCA는 '보기 위해'(2~3개), 모델용 PCA는 '정보를 남기며 줄이기 위해'(보존 비율 기준) (p.20, p.38)",
      "lang": "python",
      "id": "ML.4-43ddcd"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 주성분 개수별 누적 설명분산비율 결과다. 누적 80%를 처음 넘는 개수와, 실습에서 고른 400개의 보존율은?",
      "code": "pca_500 = PCA(n_components=500, svd_solver='randomized', random_state=100)\npca_500.fit(X_train_scaled)\ncumulative_ratio_500 = np.cumsum(pca_500.explained_variance_ratio_)",
      "output": "   주성분 수  누적 설명분산비율\n0    100     0.6307\n1    150     0.6922\n2    200     0.7318\n3    250     0.7605\n4    300     0.7828\n5    350     0.8010\n6    400     0.8162\n7    450     0.8290\n8    500     0.8398",
      "choices": [
        "350개(0.8010) / 400개 약 81.6%",
        "100개 / 400개 100%",
        "500개 / 400개 약 63%",
        "300개 / 400개 약 78%"
      ],
      "answer": "350개(0.8010) / 400개 약 81.6%",
      "explanation": "300개 0.7828 → 350개 0.8010으로 80%를 넘습니다. 400개는 0.8162(별도로 400개만 학습하면 0.8159)입니다. 뒤로 갈수록 50개당 증가 폭이 작아집니다.",
      "concept": "누적 비율 80~95% 목표 + 증가 폭이 완만해지는 지점 + 시간·성능 비교 (p.33, 노트북 4.3)",
      "lang": "python",
      "id": "ML.4-700ce4"
    },
    {
      "type": "fill",
      "prompt": "[노트북 코드] 주성분별 비율을 누적합으로 바꾸는 numpy 함수는?",
      "code": "cumulative_ratio_500 = np.____(pca_500.explained_variance_ratio_)",
      "answer": "cumsum",
      "explanation": "np.cumsum은 앞에서부터 차례로 더한 누적합 배열을 반환합니다. cumulative_ratio_500[n−1]이 주성분 n개의 누적 설명분산비율입니다.",
      "concept": "np.cumsum(explained_variance_ratio_) = 누적 설명분산 곡선 (노트북 4.3)",
      "lang": "python",
      "id": "ML.4-fc5485"
    },
    {
      "type": "mcq",
      "prompt": "[p.31] PCA(n_components=0.95)처럼 0~1 사이 실수를 주면?",
      "choices": [
        "누적 설명분산비율이 95%가 될 때까지 필요한 주성분 개수를 자동으로 고른다",
        "주성분을 0.95개 만든다",
        "오류가 난다",
        "데이터의 95%만 사용한다"
      ],
      "answer": "누적 설명분산비율이 95%가 될 때까지 필요한 주성분 개수를 자동으로 고른다",
      "explanation": "정수는 개수, 0~1 실수는 보존 목표 비율입니다. 노트북 Quiz처럼 n_components에 ...(Ellipsis)를 넣으면 'int / float in (0.0, 1.0) / mle / None' 중 하나여야 한다는 InvalidParameterError가 납니다.",
      "concept": "n_components: 정수(개수) · 실수 0~1(비율) · 생략(전부) (p.31)",
      "lang": "python",
      "id": "ML.4-fdc9e7"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] PCA 적용 전후 비교 결과다. 바른 해석은?",
      "output": "         구분  입력변수 수  학습시간(초)  Accuracy  ROC-AUC\n0  PCA 적용 전    4296  60.8724    0.9585   0.9969\n1  PCA 적용 후     400  40.6184    0.9862   0.9981\n400개 주성분의 정보 보존율: 81.59%",
      "choices": [
        "입력 변수 4,296→400개로 학습 시간이 약 33% 줄었고, Accuracy는 0.9585→0.9862로 올랐으며 AUC는 비슷하게 유지됐다",
        "PCA 후 모든 지표가 떨어졌다",
        "학습 시간이 늘었다",
        "PCA는 항상 성능을 올리므로 모든 데이터에 써야 한다"
      ],
      "answer": "입력 변수 4,296→400개로 학습 시간이 약 33% 줄었고, Accuracy는 0.9585→0.9862로 올랐으며 AUC는 비슷하게 유지됐다",
      "explanation": "60.87초 → 40.62초(약 33% 단축), Accuracy +2.8%p, AUC 0.9969 → 0.9981. 분산이 작은(잡음 가능성이 높은) 방향을 버려 과적합이 완화된 것으로 볼 수 있지만, PCA는 y를 보지 않아 성능 향상을 보장하지 않습니다. 같은 분할·random_state·모델로 비교한 결과입니다.",
      "concept": "PCA 효과는 데이터마다 다름 → '시간·성능'을 같은 조건에서 반드시 전후 비교 (p.37~38)",
      "lang": "python",
      "id": "ML.4-a8c2bd"
    },
    {
      "type": "mcq",
      "prompt": "[p.38] PCA 후 성능이 '떨어질 수도 있는' 이유로 옳은 것은?",
      "choices": [
        "분산은 작지만 예측에 중요한 방향도 버릴 수 있고, PCA는 y를 보지 않고 축을 정하기 때문",
        "PCA는 항상 Test 데이터를 학습하기 때문",
        "주성분 수가 늘어나기 때문",
        "스케일링을 하기 때문"
      ],
      "answer": "분산은 작지만 예측에 중요한 방향도 버릴 수 있고, PCA는 y를 보지 않고 축을 정하기 때문",
      "explanation": "PCA는 분산(퍼짐)이 큰 방향만 기준으로 하므로, 분산은 작아도 정답과 관련 깊은 정보가 버려질 수 있습니다. 반대로 분산 작은 방향이 잡음이면 제거해서 성능이 오를 수도 있습니다.",
      "concept": "빨라지는 이유 · 성능이 오를 수 있는 이유 · 떨어질 수 있는 이유 (p.38)",
      "lang": "python",
      "id": "ML.4-94f7cf"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 노트북 Quiz: 주성분 200개와 400개로 같은 RandomForest를 학습한 결과다. 옳은 해석은?",
      "output": "| 주성분 수 | Accuracy | ROC-AUC | 누적 설명분산비율 |\n| 200 | 0.992750 | 0.998164 | 0.731403 |\n| 400 | 0.987000 | 0.998050 | 0.815946 |",
      "choices": [
        "400개가 정보를 더 보존했지만 이번 실행에서는 200개가 Accuracy·AUC 모두 더 높았다 → 보존율이 성능을 보장하지 않는다",
        "400개가 모든 지표에서 더 높다",
        "200개는 정보 보존율이 더 높다",
        "두 설정의 결과가 같다"
      ],
      "answer": "400개가 정보를 더 보존했지만 이번 실행에서는 200개가 Accuracy·AUC 모두 더 높았다 → 보존율이 성능을 보장하지 않는다",
      "explanation": "200개: 보존율 0.7314, Accuracy 0.99275, AUC 0.998164 / 400개: 보존율 0.8159, Accuracy 0.987, AUC 0.998050. 분산을 더 보존하는 것이 분류 성능 향상을 보장하지는 않습니다.",
      "concept": "n_components = 정보 보존 · 속도 · 성능의 균형점 → 실험으로 확인 (p.38, 노트북 Quiz 4)",
      "lang": "python",
      "id": "ML.4-c13edc"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 같은 익명 데이터에서 표준화 전(X_train)과 후(X_train_scaled)로 PCA(2개)를 했더니 누적 비율이 0.1167 vs 0.0832였다. 바른 해석은?",
      "output": "| 표준화 전 (X_train)        | 0.0724 | 0.0444 | 0.1167 |\n| 표준화 후 (X_train_scaled) | 0.0499 | 0.0333 | 0.0832 |",
      "choices": [
        "서로 다른 척도에서 계산한 분산 비율이라, 표준화 전 비율이 더 높다고 더 좋은 PCA라고 판단할 수 없다",
        "표준화 전이 더 좋으므로 표준화하지 않는다",
        "표준화 후 정보가 사라졌다",
        "두 결과는 같은 의미다"
      ],
      "answer": "서로 다른 척도에서 계산한 분산 비율이라, 표준화 전 비율이 더 높다고 더 좋은 PCA라고 판단할 수 없다",
      "explanation": "표준화 전에는 원래 척도에서 분산이 큰 변수의 영향이 크고, 표준화 후에는 모든 변수를 단위 분산으로 맞춘 공간에서 계산합니다. PC1 0.0724/PC2 0.0444(전) vs 0.0499/0.0333(후).",
      "concept": "스케일링 없는 PCA = '분산이 큰 단위'를 찾는 계산 (p.13, 노트북 Quiz 3)",
      "lang": "python",
      "id": "ML.4-f0af4a"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 400개 주성분 데이터로 로지스틱 회귀를 학습했더니 Accuracy 0.89775, RandomForest는 0.98625였다. 옳은 해석은?",
      "choices": [
        "이 데이터·분할에서는 RandomForest가 약 8.85%p 높았다 — 다른 데이터에서도 항상 그렇다는 뜻은 아니다",
        "로지스틱 회귀는 PCA 데이터에 쓸 수 없다",
        "로지스틱 회귀가 더 정확하다",
        "PCA 때문에 두 모델 성능이 같아야 한다"
      ],
      "answer": "이 데이터·분할에서는 RandomForest가 약 8.85%p 높았다 — 다른 데이터에서도 항상 그렇다는 뜻은 아니다",
      "explanation": "같은 PCA 입력(fit 후 transform으로 만든 400개 주성분)에서 모델만 바꿔 비교했습니다. 결과는 해당 데이터와 분할에 대한 것입니다.",
      "concept": "같은 입력에서 모델별 비교 → 조건 통일 후 결론 (노트북 Quiz 5)",
      "lang": "python",
      "id": "ML.4-195fdd"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 테스트 거래 1건을 PCA 전후 모델로 예측한 결과다. 옳은 해석은?",
      "code": "sample_original = X_test_scaled[0:1]\nsample_pca = pca.transform(sample_original)\nprint(model_1.predict(sample_original)[0], model_2.predict(sample_pca)[0])",
      "output": "원래 변수 개수: 4296\nPCA 변수 개수: 400\n실제 class       : 1\nPCA 적용 전 예측 : 0\nPCA 적용 후 예측 : 1",
      "choices": [
        "같은 데이터를 4,296개 원본 변수 대신 400개 주성분으로 넣었고, 이 1건에서는 PCA 후 모델만 정답(1)을 맞혔다",
        "PCA 후 변수가 4,296개로 늘었다",
        "두 모델 모두 틀렸다",
        "1건 결과로 PCA가 항상 더 좋다고 결론 낼 수 있다"
      ],
      "answer": "같은 데이터를 4,296개 원본 변수 대신 400개 주성분으로 넣었고, 이 1건에서는 PCA 후 모델만 정답(1)을 맞혔다",
      "explanation": "pca.transform(sample_original)로 같은 축에 변환해 400개 값이 되었습니다. 한 건의 결과로 일반화할 수는 없고, 전체 테스트셋 지표로 비교해야 합니다.",
      "concept": "새 데이터도 학습 때와 같은 scaler·PCA로 transform 후 예측 (노트북 5)",
      "lang": "python",
      "id": "ML.4-521717"
    },
    {
      "type": "mcq",
      "prompt": "[p.39] PCA의 한계가 아닌 것은?",
      "choices": [
        "상관이 높은 중복 변수를 제거할 수 있다",
        "새 축의 의미를 해석하기 어렵다",
        "선형 관계만 포착한다",
        "스케일링이 필수이고 이상치에 민감하다"
      ],
      "answer": "상관이 높은 중복 변수를 제거할 수 있다",
      "explanation": "중복 변수 제거는 장점입니다. 한계: 해석 어려움, 선형 관계만 포착(비선형은 t-SNE·UMAP 등), 스케일링 필수·이상치 민감, 정보 손실·성능 보장 없음.",
      "concept": "장점: 압축·시각화·중복 제거·시간 단축 / 한계: 해석·선형·스케일링·정보 손실 (p.39)",
      "lang": "python",
      "id": "ML.4-a7a6d5"
    },
    {
      "type": "essay",
      "prompt": "[p.13] PCA 전에 표준화가 필수인 이유를 키 단위(cm → m) 예를 들어 서술하시오.",
      "answer": "PCA는 분산이 가장 큰 방향을 PC1로 고른다. 단위가 다르면 숫자 범위가 큰 변수의 분산이 커서 PC1을 독점한다. 키를 cm에서 m로만 바꿔도 키 분산이 42.2에서 0.004로 줄어 PC1 방향이 (0.67, 0.75)에서 (0.01, 1.00)으로 바뀌어 몸무게만 반영된다. 표준화로 모든 변수의 분산을 1로 맞추면 PC1이 (0.71, 0.71)로 두 변수를 균형 있게 반영한다. 기준은 학습셋에서만 계산한다.",
      "keywords": [
        "분산",
        "단위",
        "PC1",
        "독점|몸무게만",
        "표준화|분산을 1"
      ],
      "explanation": "'PCA는 분산이 큰 방향을 고른다' → '단위가 분산을 바꾼다' → '표준화로 통일'.",
      "concept": "스케일링 없는 PCA = '분산이 큰 단위'를 찾는 계산 (p.13)",
      "lang": "python",
      "id": "ML.4-d77bd8"
    },
    {
      "type": "essay",
      "prompt": "[p.8] 변수 선택과 PCA(변수 추출)의 차이를 결과 변수·정보·해석 측면에서 비교하시오.",
      "answer": "변수 선택은 기존 변수 중 일부만 남기므로 원래 이름 그대로 해석하기 쉽지만 버린 변수의 정보는 사라진다. PCA는 모든 변수를 가중합으로 섞어 새로운 축(주성분)을 만들므로 모든 변수의 정보를 조금씩 보존하지만, 새 축의 의미는 가중치를 보고 해석해야 해서 어렵다.",
      "keywords": [
        "일부",
        "가중합|섞",
        "정보",
        "해석"
      ],
      "explanation": "세 축(결과 변수·정보·해석)으로 대조표처럼 쓰면 됩니다.",
      "concept": "변수 선택: 일부·정보 소실·해석 쉬움 / PCA: 가중합·조금씩 보존·해석 어려움 (p.8)",
      "lang": "python",
      "id": "ML.4-8d4b02"
    },
    {
      "type": "essay",
      "prompt": "[노트북 실행 결과] PCA 적용 후 학습 시간이 줄고 Accuracy가 오른 결과(60.87→40.62초, 0.9585→0.9862)를 해석하고, 그럼에도 PCA가 성능 향상을 보장하지 않는 이유를 쓰시오.",
      "answer": "입력 변수를 4,296개에서 400개로 줄여 분할 탐색 계산량이 감소하고 상관 높은 변수의 중복이 제거되어 학습 시간이 약 33% 줄었다. 분산이 작은 방향은 잡음일 가능성이 높아 이를 버리면서 과적합이 완화되어 Accuracy가 올랐다고 볼 수 있다. 하지만 PCA는 정답 y를 보지 않고 분산만으로 축을 정하므로 분산은 작아도 예측에 중요한 정보가 버려질 수 있어 성능 향상을 보장하지 않는다. 그래서 같은 분할·같은 모델로 전후를 비교해야 한다.",
      "keywords": [
        "변수|차원",
        "계산|시간",
        "잡음|과적합",
        "y",
        "보장"
      ],
      "explanation": "속도 이유 → 성능 이유 → 한계(y를 안 봄) → 비교 원칙.",
      "concept": "PCA는 압축 도구 → 성능 개선을 '보장'하지 않으며 교환 관계를 실험으로 확인 (p.38)",
      "lang": "python",
      "id": "ML.4-72e4c8"
    },
    {
      "type": "essay",
      "prompt": "[p.33] explained_variance_ratio_가 무엇인지 설명하고, 주성분 개수를 정하는 기준을 서술하시오.",
      "answer": "explained_variance_ratio_는 각 주성분이 원본 데이터 전체 변동 정보 중 몇 %를 설명하는지 나타내는 비율로, 공분산 행렬 고유값의 비율이다. 정확도가 아니라 정보 보존 비율이다. 주성분 개수는 np.cumsum으로 누적 곡선을 그려 누적 비율이 80~95%를 넘고 증가 폭이 완만해지는 지점을 후보로 하고, 학습 시간과 성능을 실제로 비교해 정한다. n_components=0.95처럼 비율로 지정할 수도 있다.",
      "keywords": [
        "정보|변동",
        "고유값",
        "누적",
        "80|90|95",
        "증가 폭|완만"
      ],
      "explanation": "정의(정보 보존 비율, 정확도 아님) + 기준 3가지(누적 비율·증가 폭·시간/성능).",
      "concept": "n_components = 정보 보존 · 속도 · 성능의 균형점 (p.32~33)",
      "lang": "python",
      "id": "ML.4-deed39"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 주성분 2개를 만드는 PCA 객체를 pca에 저장하세요.",
      "answer": "pca = PCA(n_components=2)",
      "acceptableAnswers": [
        "pca = PCA(2)"
      ],
      "blocks": [
        "pca =",
        "PCA(",
        "n_components=2",
        ")"
      ],
      "distractors": [
        "n_component=2",
        "components=2",
        "PCA(2, "
      ],
      "explanation": "인자 이름은 n_components(복수형)입니다. 시각화용 PCA는 2~3개를 씁니다.",
      "concept": "PCA(n_components=2) → fit → transform (p.22)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-804887"
    },
    {
      "type": "code",
      "prompt": "[p.31] 누적 설명분산비율 95%까지 자동으로 주성분 개수를 고르는 PCA 객체를 만드세요.",
      "answer": "PCA(n_components=0.95)",
      "blocks": [
        "PCA(",
        "n_components=0.95",
        ")"
      ],
      "distractors": [
        "n_components=95",
        "variance=0.95",
        "ratio=0.95"
      ],
      "explanation": "0~1 사이 실수를 주면 보존 목표 비율로 해석합니다. 95를 넣으면 주성분 95개가 됩니다.",
      "concept": "n_components: 정수 = 개수 / 0~1 실수 = 누적 비율 (p.31)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-0be264"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 주성분 400개, 빠른 근사 계산(randomized), random_state=100인 PCA 객체를 만드세요.",
      "answer": "PCA(n_components=400, svd_solver='randomized', random_state=100)",
      "blocks": [
        "PCA(",
        "n_components=400",
        ",",
        "svd_solver='randomized'",
        ",",
        "random_state=100",
        ")"
      ],
      "distractors": [
        "solver='randomized'",
        "svd='randomized'",
        "n_components=0.4"
      ],
      "explanation": "변수가 4,296개처럼 많을 때 svd_solver='randomized'로 주성분을 빠르게 근사 계산합니다. random_state로 결과를 재현합니다.",
      "concept": "모델용 PCA: n_components=400 · svd_solver='randomized' · random_state=100 (노트북 4.4)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-71bc15"
    },
    {
      "type": "code",
      "prompt": "[p.30] PCA 객체 pca로 X_train_scaled를 학습과 동시에 변환하세요.",
      "answer": "pca.fit_transform(X_train_scaled)",
      "blocks": [
        "pca.fit_transform(",
        "X_train_scaled",
        ")"
      ],
      "distractors": [
        "pca.fit_transform(X_test_scaled)",
        "pca.transform_fit(",
        "pca.fit(X_train_scaled, y_train)"
      ],
      "explanation": "Train은 fit_transform(학습+변환), Test는 transform만 합니다. PCA는 비지도라 y_train을 넣지 않습니다.",
      "concept": "Train: fit_transform() → Test: transform() (p.22, p.30)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-008f0e"
    },
    {
      "type": "code",
      "prompt": "[p.30] 이미 학습된 pca로 X_test_scaled를 변환하세요.",
      "answer": "pca.transform(X_test_scaled)",
      "blocks": [
        "pca.transform(",
        "X_test_scaled",
        ")"
      ],
      "distractors": [
        "pca.fit_transform(",
        "pca.fit(",
        "pca.predict("
      ],
      "explanation": "Test에 fit을 다시 하면 다른 축이 생기고 데이터 누수가 됩니다. transform만 적용합니다.",
      "concept": "Test는 transform만 (p.30)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-3b3783"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 학습된 pca의 주성분별 설명분산비율을 누적합으로 구하세요.",
      "answer": "np.cumsum(pca.explained_variance_ratio_)",
      "blocks": [
        "np.cumsum(",
        "pca.explained_variance_ratio_",
        ")"
      ],
      "distractors": [
        "pca.explained_variance_",
        "np.sum(",
        "pca.components_"
      ],
      "explanation": "explained_variance_ratio_가 비율, explained_variance_는 고유값(분산) 자체입니다. cumsum으로 누적합을 구합니다.",
      "concept": "np.cumsum(explained_variance_ratio_) → 누적 설명분산 곡선 (노트북 2.2, 4.3)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-b86749"
    },
    {
      "type": "code",
      "prompt": "[p.17] PC 점수 scores를 원본 변수 공간으로 근사 복원하는 식을 쓰세요. (pca 사용)",
      "answer": "pca.inverse_transform(scores)",
      "blocks": [
        "pca.inverse_transform(",
        "scores",
        ")"
      ],
      "distractors": [
        "pca.reverse_transform(",
        "pca.untransform(",
        "pca.transform(scores)"
      ],
      "explanation": "inverse_transform은 주성분 점수로 원본 값을 근사 복원합니다. 원본과의 차이가 버린 주성분의 정보(복원 오차)입니다.",
      "concept": "transform = 압축 / inverse_transform = 근사 복원 (p.17)",
      "lang": "python",
      "check": "text",
      "id": "ML.4-4c1803"
    }
  ]
};
