// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)
// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력
export default {
  "id": "MF.4",
  "chapterId": "MF",
  "title": "③ PCA — 주성분 의미·직교·fit_transform vs transform·표준화",
  "note": [
    {
      "title": "교수님 말씀",
      "blocks": [
        {
          "type": "tip",
          "text": "🎙️ 교수님 [14:51] PCA는 주성분에 대한 파라미터들이 있을 거고, 코드나 메서드에서 한 4~5개 빈칸이 나올 거예요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [15:46] K-Means에서 군집 수를 바꿨던 것처럼 얘는 주성분 개수를 변경해서 해석. 주성분별 분산 같은 내용, 그리고 PC1·PC2가 무슨 의미이고 무엇을 다시 만든 것인지 알아야 돼요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [16:30] PC1이 어떤 것으로 만들어졌고, PC2는 직교(?) 개념에서 나왔던 건데 어떻게 설정되는지. 표준화시킨 것에 fit_transform을 하고 transform만 넘기는 개념을 확실하게 알아서 와야 돼요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [17:17] K-Means나 PCA에서 왜 표준화를 적용해야 되는지 이유가 달랐어요. 단위 때문인 것도, 금액이 달라서인 것도. 표준화 이유를 기술해 주면 될 것 같고."
        },
        {
          "type": "key",
          "text": "빈칸 4~5개: PCA(n_components=) · fit · fit_transform · transform · explained_variance_ratio_ · components_\n설정 변경: 주성분 개수 → 주성분별 분산\n서술: PC1·PC2 의미 · 무엇으로 만들었나 · PC2 직교 · fit_transform vs transform · 표준화 이유"
        }
      ]
    },
    {
      "title": "코드 흐름",
      "blocks": [
        {
          "type": "code",
          "code": "from sklearn.preprocessing import StandardScaler\nfrom sklearn.decomposition import PCA\n\nscaler = StandardScaler()\nscaler.fit(X_train)                          # Train으로 평균·표준편차 학습\nX_train_scaled = scaler.transform(X_train)\nX_test_scaled  = scaler.transform(X_test)    # Test는 Train 기준 그대로\n\npca = PCA(n_components=400, svd_solver='randomized', random_state=100)\nX_train_pca = pca.fit_transform(X_train_scaled)   # 주성분 축 학습 + 변환\nX_test_pca  = pca.transform(X_test_scaled)\nprint(pca.explained_variance_ratio_.sum())        # 누적 설명분산비율\npca.components_                                    # PC를 만드는 원래 변수 가중치",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "메서드·속성",
          "headers": [
            "이름",
            "뜻"
          ],
          "rows": [
            [
              "fit()",
              "데이터가 가장 많이 퍼진 PC축을 찾음 (스케일러는 평균·표준편차 계산)"
            ],
            [
              "transform()",
              "학습된 축(기준)으로 데이터를 변환만"
            ],
            [
              "fit_transform()",
              "fit + transform 한 번에 — Train에만"
            ],
            [
              "n_components",
              "남길 주성분 개수"
            ],
            [
              "explained_variance_ratio_",
              "각 주성분이 담은 전체 변동의 비율"
            ],
            [
              "components_",
              "PC를 만드는 원래 변수 계수(가중치) — [0] PC1, [1] PC2"
            ]
          ]
        },
        {
          "type": "key",
          "text": "Train: fit_transform (기준 학습 + 변환)\nTest: transform만 (Train 기준 그대로)\n→ Test까지 fit하면 Test 정보가 기준에 섞이는 누수 + 다른 축이 되어 비교 불가"
        }
      ]
    },
    {
      "title": "PC1 · PC2의 의미",
      "blocks": [
        {
          "type": "list",
          "items": [
            "주성분 = 기존 변수를 섞어 만든 새 변수(새 좌표축). 기존 변수 중 하나를 고르는 게 아님",
            "PC1 = 분산이 가장 큰(가장 길게 퍼진) 방향 → 정보를 가장 많이 담는 첫 축",
            "PC2 = PC1과 직교(직각)하면서 두 번째로 분산이 큰 방향",
            "PC = 원래 변수들의 가중합. 가중치 = components_(고유벡터 = 방향), 축의 분산 = explained_variance_(고유값)"
          ]
        },
        {
          "type": "table",
          "caption": "강의 예시: 키·몸무게 (표준화 후)",
          "headers": [
            "주성분",
            "식",
            "설명분산",
            "의미"
          ],
          "rows": [
            [
              "PC1",
              "0.71×키 + 0.71×몸무게",
              "99.85%",
              "전체 체격"
            ],
            [
              "PC2",
              "−0.71×키 + 0.71×몸무게",
              "0.15%",
              "체형 차이"
            ]
          ]
        },
        {
          "type": "code",
          "code": "                              PC1       PC2\namt                      0.348468  0.058276\ncategory_entertainment   0.324472  0.060343\ncategory_gas_transport   0.141869 -0.544356\ncategory_shopping        0.320534  0.144790\ncategory_travel          0.089275  0.659468\n...",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "실습 Quiz 2: PC1은 대부분 양수(amt 0.348·여가 0.324·쇼핑 0.321) → '전체 소비 규모', PC2는 여행 +0.659 vs 교통 −0.544 → '여행 중심 ↔ 교통·일상 소비'. 부호 전체는 뒤집혀 나올 수 있다."
        }
      ]
    },
    {
      "title": "주성분 개수 바꾸기",
      "blocks": [
        {
          "type": "code",
          "code": "quiz_pca = PCA(n_components=3)     # 2 → 3 → 4\nquiz_pca.fit(customer_X)\nprint('누적 설명분산비율:', round(quiz_pca.explained_variance_ratio_.sum(), 4))",
          "lang": "python"
        },
        {
          "type": "code",
          "code": "2개 0.813844 (기준)\n3개 0.892947 (+0.079103)\n4개 0.936979 (+0.123135)",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "주성분을 늘리면 누적 설명분산은 줄지 않고 늘어난다. 뒤 주성분일수록 담는 정보가 작아 증가 폭이 준다(+7.91%p → +4.40%p). 고객 데이터 PC1 0.678877, PC2 0.134967."
        },
        {
          "type": "code",
          "code": "주성분 수  누적 설명분산  Accuracy   ROC-AUC\n200        0.731403      0.992750   0.998164\n400        0.815946      0.987000   0.998050",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "익명 4,296변수 → RandomForest (Quiz 4): 400개가 정보를 더 보존했지만 Accuracy는 200개가 더 높다 → 설명분산비율 ≠ 정확도."
        }
      ]
    },
    {
      "title": "표준화 이유 — K-Means와 다르다",
      "blocks": [
        {
          "type": "table",
          "caption": "강의: 키 단위만 바꿔도 PC1이 바뀐다",
          "headers": [
            "키 단위",
            "키 분산",
            "몸무게 분산",
            "PC1 방향(키, 몸무게)"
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
              "(0.01, 1.00) → 몸무게만"
            ],
            [
              "표준화 후",
              "1",
              "1",
              "(0.71, 0.71)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "표준화 이유 비교",
          "headers": [
            "모델",
            "핵심 계산",
            "표준화 안 하면"
          ],
          "rows": [
            [
              "K-Means",
              "유클리드 거리",
              "숫자 크기(금액)가 큰 변수가 거리를 지배"
            ],
            [
              "PCA",
              "분산이 큰 방향",
              "단위가 큰 변수가 분산을 키워 PC1을 독점"
            ]
          ]
        },
        {
          "type": "key",
          "text": "PCA: 단위 차이 ≠ 정보 차이 → 표준화로 모든 변수 분산을 1로.\n스케일링 없는 PCA = '분산이 큰 단위'를 찾는 계산 (강의)"
        },
        {
          "type": "table",
          "caption": "표준화 전후 PCA (실습 Quiz 3)",
          "headers": [
            "입력",
            "PC1",
            "PC2",
            "누적"
          ],
          "rows": [
            [
              "X_train (전)",
              "0.0724",
              "0.0444",
              "0.1167"
            ],
            [
              "X_train_scaled (후)",
              "0.0499",
              "0.0333",
              "0.0832"
            ]
          ]
        },
        {
          "type": "p",
          "text": "척도가 다른 공간의 비율이라 '전이 더 높으니 더 좋다'고 판단하면 안 된다."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[교수님 15:46] 남길 주성분 개수를 정하는 파라미터는?",
      "code": "pca = PCA(____=2)\npca.fit(customer_X)",
      "answer": "n_components",
      "explanation": "n_components가 주성분 개수입니다. 교수님: 'K-Means는 군집 수, PCA는 주성분 개수를 변경해서 해석.'",
      "concept": "PCA(n_components=k)",
      "lang": "python",
      "id": "MF.4-151965"
    },
    {
      "type": "fill",
      "prompt": "[실습 4.1] Train 데이터로 표준화 기준(평균·표준편차)만 학습하는 메서드는?",
      "code": "scaler = StandardScaler()\nscaler.____(X_train)\nX_train_scaled = scaler.transform(X_train)\nX_test_scaled  = scaler.transform(X_test)",
      "answer": "fit",
      "explanation": "fit은 기준을 계산·저장만 합니다. 이후 transform으로 Train·Test를 같은 기준으로 바꿉니다.",
      "concept": "fit = 기준 학습",
      "lang": "python",
      "id": "MF.4-99872a"
    },
    {
      "type": "fill",
      "prompt": "[교수님 16:30] Test 데이터에 적용할 메서드는? (Train 기준 그대로)",
      "code": "scaler.fit(X_train)\nX_train_scaled = scaler.transform(X_train)\nX_test_scaled  = scaler.____(X_test)",
      "answer": "transform",
      "explanation": "Test에는 fit을 하지 않고 Train에서 학습한 기준으로 변환만 합니다. 그래야 누수가 없고 같은 척도가 됩니다.",
      "concept": "Test = transform만",
      "lang": "python",
      "id": "MF.4-d15abc"
    },
    {
      "type": "fill",
      "prompt": "[교수님 16:30] Train에서 주성분 축을 학습하고 바로 변환하는 메서드는?",
      "code": "pca = PCA(n_components=400, svd_solver='randomized', random_state=100)\nX_train_pca = pca.____(X_train_scaled)\nX_test_pca  = pca.transform(X_test_scaled)",
      "answer": "fit_transform",
      "explanation": "교수님: '표준화시킨 것에 fit_transform을 하고 다시 transform만.' Train은 fit_transform, Test는 transform.",
      "concept": "Train = fit_transform",
      "lang": "python",
      "id": "MF.4-37678f"
    },
    {
      "type": "fill",
      "prompt": "[교수님 15:46] 주성분별 설명분산비율이 들어 있는 속성은? (합하면 누적 정보 보존율)",
      "code": "pca.fit(X_train_scaled)\nprint(pca.____.sum())",
      "answer": "explained_variance_ratio_",
      "explanation": "각 주성분이 전체 변동 정보를 몇 %씩 담는지입니다. '주성분별 분산'을 묻는 설정 변경 문제의 핵심 출력.",
      "concept": "explained_variance_ratio_ = 주성분별 분산 비율",
      "lang": "python",
      "id": "MF.4-44159c"
    },
    {
      "type": "fill",
      "prompt": "[교수님 16:30] PC1·PC2를 만드는 원래 변수의 가중치(계수)가 들어 있는 속성은?",
      "code": "pc_loading = pd.DataFrame(pca.____.T, index=customer_X.columns, columns=['PC1', 'PC2'])",
      "answer": "components_",
      "explanation": "components_[0]은 PC1, [1]은 PC2를 만드는 계수입니다. 'PC1이 무엇으로 만들어졌나'를 여기서 읽습니다.",
      "concept": "components_ = 로딩(가중치)",
      "lang": "python",
      "id": "MF.4-568f3a"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 15:46] PC1의 정의로 옳은 것은?",
      "choices": [
        "원래 변수들을 섞어 만든 새 축 중 데이터의 분산이 가장 큰 방향",
        "원래 변수 중 분산이 가장 큰 변수 하나",
        "정답 y와 상관이 가장 큰 변수",
        "첫 번째 열"
      ],
      "answer": "원래 변수들을 섞어 만든 새 축 중 데이터의 분산이 가장 큰 방향",
      "explanation": "PCA는 변수를 고르는 방법이 아니라 원래 변수들의 가중합으로 새 좌표축을 만드는 방법입니다. PC1이 전체 변동 정보를 가장 많이 담습니다.",
      "concept": "PC1 = 분산 최대 방향의 새 축",
      "lang": "python",
      "id": "MF.4-a32c18"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 16:30] PC2는 어떻게 정해지는가?",
      "choices": [
        "PC1과 직교(직각)하는 방향 중 두 번째로 분산이 큰 방향",
        "PC1과 같은 방향",
        "분산이 가장 작은 원래 변수",
        "무작위로 정한 방향"
      ],
      "answer": "PC1과 직교(직각)하는 방향 중 두 번째로 분산이 큰 방향",
      "explanation": "강의: 'PC1·PC2 = 기존 컬럼명이 아닌 PCA가 만든 새 변수 · 서로 직각(독립)인 방향.' 녹음의 '대각성 개념'은 직교로 보입니다.",
      "concept": "PC2 = PC1과 직교 + 두 번째 분산",
      "lang": "python",
      "id": "MF.4-fa1224"
    },
    {
      "type": "tf",
      "prompt": "[강의] PC1은 원래 변수 중 분산이 가장 큰 변수 하나를 골라 그대로 쓴 것이다.",
      "answer": false,
      "explanation": "PC1은 모든 원래 변수에 가중치를 곱해 더한 새 변수입니다. 예: PC1 = 0.71×키 + 0.71×몸무게.",
      "concept": "PC = 원래 변수들의 가중합",
      "lang": "python",
      "id": "MF.4-5fd0bc"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 1] 고객 데이터에서 n_components를 2 → 3 → 4로 바꾼 결과다. 옳은 해석은?",
      "output": "2개 0.813844 (기준)\n3개 0.892947 (+0.079103)\n4개 0.936979 (+0.123135)",
      "choices": [
        "주성분을 늘릴수록 누적 설명분산은 늘지만, 뒤 주성분일수록 추가로 담는 정보가 작다",
        "주성분을 늘리면 누적 설명분산이 줄어든다",
        "3개부터 정확도가 100%가 된다",
        "주성분 수와 정보 보존은 무관하다"
      ],
      "answer": "주성분을 늘릴수록 누적 설명분산은 늘지만, 뒤 주성분일수록 추가로 담는 정보가 작다",
      "explanation": "0.8138 → 0.8929(+7.91%p) → 0.9370(+4.40%p). 누적 설명분산비율은 주성분이 늘어도 줄지 않습니다.",
      "concept": "주성분 ↑ → 누적 설명분산 ↑ (증가 폭 ↓)",
      "lang": "python",
      "id": "MF.4-3fb32d"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 4] 주성분 200개와 400개로 같은 RandomForest를 학습한 결과다. 옳은 해석은?",
      "output": "주성분 수  누적 설명분산  Accuracy   ROC-AUC\n200        0.731403      0.992750   0.998164\n400        0.815946      0.987000   0.998050",
      "choices": [
        "400개가 정보를 더 보존했지만 Accuracy는 200개가 더 높다 — 설명분산비율이 정확도를 보장하지 않는다",
        "주성분이 많을수록 항상 정확도가 높다",
        "200개는 정보가 부족해 학습이 실패했다",
        "두 결과는 비교할 수 없다"
      ],
      "answer": "400개가 정보를 더 보존했지만 Accuracy는 200개가 더 높다 — 설명분산비율이 정확도를 보장하지 않는다",
      "explanation": "설명분산비율은 '원래 데이터의 퍼짐을 얼마나 보존했나'이고 분류 정확도와는 다른 지표입니다. 두 지표를 함께 보고 개수를 정합니다.",
      "concept": "설명분산비율 ≠ 정확도",
      "lang": "python",
      "id": "MF.4-e12bb1"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 2] components_ 결과다. PC1과 PC2에 붙일 이름으로 가장 알맞은 것은?",
      "output": "                              PC1       PC2\namt                      0.348468  0.058276\ncategory_entertainment   0.324472  0.060343\ncategory_gas_transport   0.141869 -0.544356\ncategory_shopping        0.320534  0.144790\ncategory_travel          0.089275  0.659468\n...",
      "choices": [
        "PC1: 전체 소비 규모 / PC2: 여행 중심 ↔ 교통·일상 소비",
        "PC1: 여행 / PC2: 쇼핑",
        "PC1: 교통 / PC2: 전체 소비",
        "PC1·PC2 모두 amt"
      ],
      "answer": "PC1: 전체 소비 규모 / PC2: 여행 중심 ↔ 교통·일상 소비",
      "explanation": "PC1은 거의 모든 변수가 비슷한 양의 가중치 → 다수 항목이 함께 커지는 방향. PC2는 travel +0.659와 gas_transport −0.544의 반대 부호 → 여행과 교통의 대비입니다.",
      "concept": "가중치 부호·크기로 PC 해석",
      "lang": "python",
      "id": "MF.4-88974d"
    },
    {
      "type": "mcq",
      "prompt": "[강의] 강의 예시에서 키 단위를 cm → m로 바꾸자 PC1 방향이 (0.67, 0.75) → (0.01, 1.00)이 되었다. 이유는?",
      "choices": [
        "PCA는 분산이 큰 방향을 고르는데, m 단위 키는 분산이 0.004로 아주 작아져 몸무게만 반영되었다",
        "키 데이터에 결측이 생겨서",
        "PCA는 단위와 무관하다",
        "몸무게가 정답이라서"
      ],
      "answer": "PCA는 분산이 큰 방향을 고르는데, m 단위 키는 분산이 0.004로 아주 작아져 몸무게만 반영되었다",
      "explanation": "단위만 바꿔도 분산이 달라져 PC1이 바뀝니다. 단위 차이는 정보 차이가 아니므로 표준화로 모든 분산을 1로 맞춥니다(표준화 후 (0.71, 0.71)).",
      "concept": "PCA 표준화 = 단위 때문에 분산이 왜곡되지 않게",
      "lang": "python",
      "id": "MF.4-1df68b"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 17:17] K-Means와 PCA에서 표준화를 하는 이유를 바르게 짝지은 것은?",
      "choices": [
        "K-Means: 거리 계산에서 큰 숫자 변수가 지배 / PCA: 단위가 큰 변수가 분산을 키워 PC1을 독점",
        "둘 다 결측치를 채우려고",
        "K-Means: 분산 계산 / PCA: 거리 계산",
        "둘 다 정답 라벨을 만들려고"
      ],
      "answer": "K-Means: 거리 계산에서 큰 숫자 변수가 지배 / PCA: 단위가 큰 변수가 분산을 키워 PC1을 독점",
      "explanation": "교수님: '왜 표준화를 그전에 적용해야 되는지 이런 것들에 대해서 달랐어요. 단위 때문에도 있었고, 금액이 달라서도 있었고.'",
      "concept": "K-Means = 거리 / PCA = 분산",
      "lang": "python",
      "id": "MF.4-90fcec"
    },
    {
      "type": "tf",
      "prompt": "[교수님 16:30] Test 데이터에도 fit_transform을 적용해야 Train과 같은 결과를 얻는다.",
      "answer": false,
      "explanation": "Test에 fit하면 Test만의 평균·표준편차·축이 새로 만들어져 Train과 다른 기준이 되고, Test 정보가 섞이는 누수가 생깁니다. Test는 transform만.",
      "concept": "Test = transform만",
      "lang": "python",
      "id": "MF.4-8aab42"
    },
    {
      "type": "mcq",
      "prompt": "[실습 4.1] Test에는 transform만 쓰는 이유 두 가지로 옳은 것은?",
      "choices": [
        "Test 정보가 기준에 섞이는 데이터 누수를 막고, Train과 같은 축·척도로 비교하기 위해",
        "속도가 빨라서, 메모리를 아끼려고",
        "Test에 결측이 많아서",
        "transform이 더 정확해서"
      ],
      "answer": "Test 정보가 기준에 섞이는 데이터 누수를 막고, Train과 같은 축·척도로 비교하기 위해",
      "explanation": "실습: 'Test 데이터로 기준을 학습하지 않아 데이터 누수를 방지함.' 모델은 Train 축으로 학습했으므로 Test도 그 축 위의 좌표여야 합니다.",
      "concept": "transform만 = 누수 방지 + 같은 기준",
      "lang": "python",
      "id": "MF.4-d8ab3e"
    },
    {
      "type": "predict",
      "prompt": "[실습 2.3] 다음 코드의 출력은?",
      "code": "import numpy as np\nratio = np.array([0.678877, 0.134967])\nprint(round(ratio.sum(), 6))",
      "output": "0.813844",
      "choices": [
        "0.813844",
        "0.678877",
        "0.54391",
        "1.0"
      ],
      "answer": "0.813844",
      "explanation": "PC1 0.678877 + PC2 0.134967 = 0.813844 → 두 주성분으로 고객 데이터 변동의 약 81.4%를 보존합니다.",
      "concept": "누적 설명분산 = explained_variance_ratio_ 합",
      "lang": "python",
      "id": "MF.4-da61a1"
    },
    {
      "type": "essay",
      "prompt": "[교수님 15:46] PC1과 PC2의 의미와 정의, 그리고 무엇으로 만들어지는지 서술하시오.",
      "answer": "주성분은 원래 변수들을 섞어 만든 새 변수(새 좌표축)이다. PC1은 데이터가 가장 많이 퍼진, 즉 분산이 가장 큰 방향으로 전체 변동 정보를 가장 많이 담는다. PC2는 PC1과 직교(직각)하면서 두 번째로 분산이 큰 방향이다. 각 주성분은 원래 변수들의 가중합으로 만들어지며(예: PC1 = 0.71×키 + 0.71×몸무게), 그 가중치는 components_에, 각 축이 담은 정보 비율은 explained_variance_ratio_에 있다. 가중치의 부호와 크기로 어떤 변수가 그 주성분을 구성하는지 해석한다.",
      "keywords": [
        "새 변수|새 축",
        "분산이 가장 큰",
        "직교|직각",
        "가중합|components_"
      ],
      "explanation": "교수님: 'PC1, PC2가 무슨 의미이고 무엇을 다시 만든 것인지 알아야'(15:46, 16:30).",
      "concept": "PC1·PC2 정의",
      "lang": "python",
      "id": "MF.4-15470f"
    },
    {
      "type": "essay",
      "prompt": "[교수님 16:30] fit_transform과 transform의 차이를 쓰고, Test에 transform만 쓰는 이유를 서술하시오.",
      "answer": "fit_transform은 데이터로 기준(스케일러는 평균·표준편차, PCA는 주성분 축)을 학습하고 바로 변환한다. transform은 이미 학습한 기준을 그대로 적용해 변환만 한다. Train에는 fit_transform, Test에는 transform만 쓴다. Test까지 fit하면 Test 정보가 기준에 섞이는 데이터 누수가 생기고, Train과 다른 기준(척도·축)이 만들어져 모델이 학습한 공간과 맞지 않게 된다.",
      "keywords": [
        "기준 학습|학습",
        "그대로 적용",
        "Train|Test",
        "누수"
      ],
      "explanation": "교수님이 '확실하게 알아서 와야 돼요'라고 강조한 개념입니다(16:30).",
      "concept": "fit_transform vs transform",
      "lang": "python",
      "id": "MF.4-3aa8ae"
    },
    {
      "type": "essay",
      "prompt": "[교수님 17:17] K-Means와 PCA에서 표준화를 적용하는 이유를 각각 서술하시오.",
      "answer": "K-Means는 유클리드 거리로 가까운 중심을 찾기 때문에, 금액처럼 숫자 크기가 큰 변수가 거리를 지배해 다른 변수의 정보가 무시된다. 그래서 표준화로 모든 변수가 공평하게 거리 계산에 참여하게 한다. PCA는 분산이 큰 방향을 주성분으로 고르기 때문에, 단위가 큰 변수는 분산이 커서 PC1을 독점한다(키 cm → m로 바꾸면 PC1이 몸무게만 반영). 단위 차이는 정보 차이가 아니므로 표준화로 모든 변수의 분산을 1로 맞춘다.",
      "keywords": [
        "거리",
        "금액|숫자 크기",
        "분산",
        "단위|PC1 독점"
      ],
      "explanation": "교수님: 'K-Means나 PCA에서 왜 표준화를 적용해야 되는지 이유가 달랐어요'(17:17).",
      "concept": "표준화 이유 비교",
      "lang": "python",
      "id": "MF.4-536885"
    },
    {
      "type": "code",
      "prompt": "주성분 3개로 PCA 객체를 만드는 한 줄을 입력하시오. (변수 이름 pca)",
      "answer": "pca = PCA(n_components=3)",
      "blocks": [
        "pca =",
        "PCA(",
        "n_components=3",
        ")"
      ],
      "distractors": [
        "n_clusters=3",
        "components=3",
        "KMeans("
      ],
      "explanation": "주성분 개수는 n_components입니다. n_clusters는 K-Means의 군집 수입니다.",
      "concept": "PCA(n_components=...)",
      "lang": "python",
      "check": "text",
      "id": "MF.4-e22e72"
    },
    {
      "type": "code",
      "prompt": "Test 데이터를 이미 학습된 pca로 변환해 X_test_pca에 저장하는 한 줄을 입력하시오. (입력 X_test_scaled)",
      "answer": "X_test_pca = pca.transform(X_test_scaled)",
      "blocks": [
        "X_test_pca =",
        "pca.transform(",
        "X_test_scaled",
        ")"
      ],
      "distractors": [
        "pca.fit_transform(",
        "pca.fit(",
        "X_train_scaled"
      ],
      "explanation": "Test는 Train에서 학습한 축으로 transform만 합니다.",
      "concept": "Test = pca.transform(...)",
      "lang": "python",
      "check": "text",
      "id": "MF.4-ee2849"
    }
  ]
};
