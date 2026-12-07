// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)
// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력
export default {
  "id": "MF.3",
  "chapterId": "MF",
  "title": "② K-Means — KNN 비교·표준화·이너셔·실루엣·페르소나",
  "note": [
    {
      "title": "교수님 말씀",
      "blocks": [
        {
          "type": "tip",
          "text": "🎙️ 교수님 [13:03] K-Means는 KNN(지도학습)과 비교하는 게 나올 거고, 코드는 클러스터, 라벨, 그리고 표준화시키는 StandardScaler — 표준화시킨 걸 학습시켜서 변환시키는 부분에서 빈칸이 나올 거예요. 이너셔랑 실루엣 개념은 알아야 되고, 설정 변경은 군집 수를 변경하는 거."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [14:02] 스케일러나 군집, 라벨에서 설정을 변경하고 결과를 해석. KNN하고 K-Means는 하나는 지도학습, 하나는 비지도학습이라 K의 의미가 달랐어요. 최종적으로 페르소나를 해석해서 명명할 수 있어야 돼요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [14:51] 결과값을 보고 '이 페르소나는 이렇게 정의해야 됩니다'라고 쓰는 거니까 정해진 답이 없죠. 결과값을 보고 군집의 특성에 따라 '나는 이렇게 명명한다'."
        },
        {
          "type": "key",
          "text": "빈칸: n_clusters · labels(fit_predict) · StandardScaler · fit_transform\n설정 변경: 군집 수 · 스케일러 · 라벨\n서술: KNN 비교(K 의미) · 이너셔 · 실루엣 · 페르소나 명명 · 표준화 이유"
        }
      ]
    },
    {
      "title": "코드와 속성",
      "blocks": [
        {
          "type": "code",
          "code": "from sklearn.preprocessing import StandardScaler\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\n\nscaler = StandardScaler()\nscaled_df = pd.DataFrame(scaler.fit_transform(customer_agg),\n                         columns=customer_agg.columns, index=customer_agg.index)\n\nk_model = KMeans(n_clusters=4, random_state=100, n_init=10)\nlabels = k_model.fit_predict(scaled_df)\nprint(k_model.inertia_)\nprint(silhouette_score(scaled_df, labels))",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "K-Means 메서드·속성",
          "headers": [
            "이름",
            "뜻"
          ],
          "rows": [
            [
              "fit(X)",
              "가까운 중심에 배정 → 군집 평균으로 중심 이동을 반복해 중심점 학습"
            ],
            [
              "predict(X)",
              "가장 가까운 중심점 번호 반환"
            ],
            [
              "fit_predict(X)",
              "학습 + 배정 한 번에"
            ],
            [
              "labels_",
              "학습 데이터의 군집 번호 (순위 의미 없음)"
            ],
            [
              "cluster_centers_",
              "중심점 좌표 (K × 변수 수)"
            ],
            [
              "inertia_",
              "최종 이너셔"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "KNN vs K-Means",
          "headers": [
            "",
            "KNN",
            "K-Means"
          ],
          "rows": [
            [
              "학습",
              "지도 (정답 y 있음)",
              "비지도 (정답 없음)"
            ],
            [
              "하는 일",
              "가까운 이웃 K개 다수결로 분류",
              "데이터를 K개 군집으로 묶음"
            ],
            [
              "K의 의미",
              "참고할 이웃 수",
              "만들 군집 수"
            ],
            [
              "출력",
              "예측 라벨",
              "군집 번호 (정답 아님)"
            ],
            [
              "평가",
              "정확도 · F1",
              "이너셔 · 실루엣"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "둘 다 거리 기반 → 표준화가 중요하다."
        }
      ]
    },
    {
      "title": "군집 수(K) 바꾸기",
      "blocks": [
        {
          "type": "code",
          "code": "for k in range(2, 10):\n    k_model = KMeans(n_clusters=k, random_state=100, n_init=10)\n    k_model.fit(scaled_df)\n    labels = k_model.predict(scaled_df)\n    print(k, k_model.inertia_, silhouette_score(scaled_df, labels))",
          "lang": "python"
        },
        {
          "type": "code",
          "code": "K   Inertia   Silhouette\n2   671.65    0.3718\n3   470.24    0.3751\n4   342.75    0.4264\n5   271.98    0.3907\n6   229.29    0.4011\n9   142.22    0.3983",
          "lang": "text"
        },
        {
          "type": "list",
          "items": [
            "이너셔 = 각 데이터에서 자기 군집 중심까지 거리 제곱합. 작을수록 촘촘",
            "K를 늘리면 이너셔는 항상 줄어든다 → 최솟값으로 K를 고르면 안 됨 → 엘보(감소 폭이 꺾이는 곳)",
            "실루엣 = 같은 군집과는 가깝고 다른 군집과는 멀수록 높음, −1 ~ 1",
            "실습: 실루엣 최고 K=4 (0.4264) + 엘보 + 해석 가능성 → 최종 K=4"
          ]
        }
      ]
    },
    {
      "title": "스케일러 바꾸기",
      "blocks": [
        {
          "type": "code",
          "code": "customers = pd.DataFrame({'방문 횟수': [1, 1, 1, 1, 9, 9, 9, 9],\n                          '구매금액(만원)': [100, 110, 120, 130, 100, 110, 120, 130]})\nraw_labels    = KMeans(n_clusters=2, random_state=100, n_init=10).fit_predict(customers)\nscaled_labels = KMeans(n_clusters=2, random_state=100, n_init=10).fit_predict(\n                    StandardScaler().fit_transform(customers))",
          "lang": "python"
        },
        {
          "type": "code",
          "code": "표준화 전: 군집별 평균\n    방문 횟수  구매금액(만원)\n0     5.0     105.0\n1     5.0     125.0\n표준화 후: 군집별 평균\n    방문 횟수  구매금액(만원)\n0     9.0     115.0\n1     1.0     115.0",
          "lang": "text"
        },
        {
          "type": "p",
          "text": "표준화 전: 숫자 크기가 큰 구매금액(차이 최대 30)이 거리를 좌우 → 구매금액으로 군집. 표준화 후: 두 변수가 같은 척도 → 방문 횟수(1 vs 9)로 군집. 군집 번호가 아니라 군집별 평균으로 비교한다 (실습 Quiz 4)."
        },
        {
          "type": "key",
          "text": "K-Means 표준화 이유 = 유클리드 거리 계산.\n숫자 크기(금액)가 큰 변수가 거리를 지배 → 평균 0·표준편차 1로 맞춰 모든 변수가 공평하게 참여."
        }
      ]
    },
    {
      "title": "라벨 → 페르소나 명명",
      "blocks": [
        {
          "type": "code",
          "code": "k_model = KMeans(n_clusters=4, random_state=100, n_init=10)\nlabels = k_model.fit_predict(customer_features)\ncustomer_profile = customer_agg.copy()          # 해석은 표준화 전 실제 금액으로\ncustomer_profile['label'] = labels\ngroup_mean   = customer_profile.groupby('label')[['amt'] + category_cols].mean()\noverall_mean = customer_agg[['amt'] + category_cols].mean()\ncategory_ratio = group_mean[category_cols].div(overall_mean[category_cols]).round(2)\npersona_names = {0: '저소비형', 1: '쇼핑·생활 고소비형', 2: '여행·주거 집중형', 3: '교통 중심 일반소비형'}\ncustomer_profile['persona'] = customer_profile['label'].map(persona_names)",
          "lang": "python"
        },
        {
          "type": "code",
          "code": "군집  고객 수  총소비(전체 평균 대비)  전체 평균 초과 상위 항목\n0      36     0.50배              전체 평균 초과 항목 없음\n1      10     1.97배              식료품 2.56배, 쇼핑 2.49배, 여가 2.35배\n2       8     1.51배              여행 5.84배, 주거 1.93배, 쇼핑 1.65배\n3      46     1.09배              교통 1.58배, 육아·반려 1.24배, 개인관리 1.20배",
          "lang": "text"
        },
        {
          "type": "list",
          "items": [
            "① 총소비 수준(전체 평균 대비 배율) → ② 항목별 배율로 두드러진 항목 → ③ 근거로 이름",
            "답안 = 이름 + 근거 수치 2개 이상. 정해진 답 없음",
            "페르소나는 K-Means가 만든 게 아니라 분석자가 붙인 이름"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[교수님 13:03] 평균 0·표준편차 1로 바꾸는 표준화 객체를 만드시오.",
      "code": "scaler = ____()\nscaled_df = pd.DataFrame(scaler.fit_transform(customer_agg), columns=customer_agg.columns)",
      "answer": "StandardScaler",
      "explanation": "StandardScaler는 (값 − 평균) ÷ 표준편차로 변수 크기를 맞춰 거리 계산이 특정 변수에 끌려가지 않게 합니다.",
      "concept": "StandardScaler = 표준화 객체",
      "lang": "python",
      "id": "MF.3-682098"
    },
    {
      "type": "fill",
      "prompt": "[교수님 13:03] 표준화 기준(평균·표준편차)을 학습하고 바로 변환까지 하는 메서드는?",
      "code": "scaler = StandardScaler()\nscaled_df = pd.DataFrame(scaler.____(customer_agg), columns=customer_agg.columns)",
      "answer": "fit_transform",
      "explanation": "교수님이 말한 '표준화시킨 녀석을 학습시켜서 전환시키는 부분'입니다. fit = 기준 계산, transform = 변환.",
      "concept": "fit_transform = 기준 학습 + 변환",
      "lang": "python",
      "id": "MF.3-dc6eef"
    },
    {
      "type": "fill",
      "prompt": "[교수님 13:03] 만들 군집의 수를 정하는 파라미터는?",
      "code": "k_model = KMeans(____=4, random_state=100, n_init=10)",
      "answer": "n_clusters",
      "explanation": "n_clusters가 K-Means의 K(군집 수)입니다. KNN의 K(이웃 수, n_neighbors)와 다릅니다.",
      "concept": "K-Means의 K = n_clusters",
      "lang": "python",
      "id": "MF.3-110723"
    },
    {
      "type": "fill",
      "prompt": "[실습] 학습과 군집 번호 배정을 한 번에 하는 메서드는?",
      "code": "k_model = KMeans(n_clusters=4, random_state=100, n_init=10)\nlabels = k_model.____(scaled_df)",
      "answer": "fit_predict",
      "acceptableAnswers": [
        "fit_predict"
      ],
      "explanation": "fit_predict = fit + predict. 결과는 각 고객의 군집 번호(0~3)이고 순위 의미는 없습니다.",
      "concept": "fit_predict → 군집 라벨",
      "lang": "python",
      "id": "MF.3-e0361d"
    },
    {
      "type": "fill",
      "prompt": "[실습] 학습된 모델의 이너셔를 확인하는 속성은?",
      "code": "k_model.fit(scaled_df)\nprint(k_model.____)",
      "answer": "inertia_",
      "explanation": "inertia_ = 각 데이터에서 자기 군집 중심까지 거리 제곱합. 끝의 밑줄(_)은 학습 후 생기는 속성이라는 표시입니다.",
      "concept": "inertia_ = 군집 내 거리 제곱합",
      "lang": "python",
      "id": "MF.3-6e5da5"
    },
    {
      "type": "fill",
      "prompt": "[실습] 실루엣 점수 계산에 넣을 두 번째 인자는?",
      "code": "labels = k_model.fit_predict(scaled_df)\nprint(silhouette_score(scaled_df, ____))",
      "answer": "labels",
      "explanation": "silhouette_score(데이터, 군집 번호). 같은 군집과의 거리와 가장 가까운 다른 군집과의 거리를 비교합니다.",
      "concept": "silhouette_score(X, labels)",
      "lang": "python",
      "id": "MF.3-f2998a"
    },
    {
      "type": "fill",
      "prompt": "[실습 1.1] 학습된 군집 중심점 좌표를 확인하는 속성은?",
      "code": "kmeans_model.fit(example_X)\npd.DataFrame(kmeans_model.____, columns=example_X.columns)",
      "answer": "cluster_centers_",
      "explanation": "cluster_centers_는 (K × 변수 수) 배열입니다. 중심점 = 그 군집에 속한 데이터의 평균.",
      "concept": "cluster_centers_ = 중심점",
      "lang": "python",
      "id": "MF.3-074094"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 14:02] KNN과 K-Means에서 K의 의미로 옳은 것은?",
      "choices": [
        "KNN은 참고할 이웃의 수, K-Means는 만들 군집의 수",
        "둘 다 군집의 수",
        "KNN은 군집의 수, K-Means는 이웃의 수",
        "둘 다 반복 횟수"
      ],
      "answer": "KNN은 참고할 이웃의 수, K-Means는 만들 군집의 수",
      "explanation": "교수님: '하나는 지도학습이었고 하나는 비지도학습이었죠. 그래서 K의 의미가 달랐어요.' KNN은 새 데이터 주변 K개 이웃의 다수결로 분류하고, K-Means는 정답 없이 K개 군집으로 묶습니다.",
      "concept": "KNN K = 이웃 수(지도) / K-Means K = 군집 수(비지도)",
      "lang": "python",
      "id": "MF.3-4defd2"
    },
    {
      "type": "tf",
      "prompt": "[교수님 14:02] KNN은 비지도학습, K-Means는 지도학습이다.",
      "answer": false,
      "explanation": "반대입니다. KNN은 정답 y가 있는 지도학습(분류), K-Means는 정답 없이 묶는 비지도학습(군집화)입니다.",
      "concept": "KNN 지도 / K-Means 비지도",
      "lang": "python",
      "id": "MF.3-dc788e"
    },
    {
      "type": "mcq",
      "prompt": "[실습 실행 결과] K별 이너셔·실루엣 결과다. K 선택으로 가장 알맞은 것은?",
      "output": "K   Inertia   Silhouette\n2   671.65    0.3718\n3   470.24    0.3751\n4   342.75    0.4264\n5   271.98    0.3907\n6   229.29    0.4011\n9   142.22    0.3983",
      "choices": [
        "K=4 — 실루엣이 가장 높고(0.4264) 이너셔 감소 폭도 완만해지기 시작한다",
        "K=9 — 이너셔가 가장 작다",
        "K=2 — 이너셔가 가장 크다",
        "K는 결과와 상관없이 항상 3"
      ],
      "answer": "K=4 — 실루엣이 가장 높고(0.4264) 이너셔 감소 폭도 완만해지기 시작한다",
      "explanation": "이너셔는 K를 늘리면 항상 줄어들어 최솟값으로 고르면 안 됩니다. 실루엣 최고점과 엘보, 해석 가능성을 함께 보고 실습은 K=4를 골랐습니다.",
      "concept": "이너셔(엘보) + 실루엣 + 해석 → K",
      "lang": "python",
      "id": "MF.3-db864f"
    },
    {
      "type": "tf",
      "prompt": "[실습] 이너셔가 가장 작은 K를 고르는 것이 가장 좋은 군집 수 선택법이다.",
      "answer": false,
      "explanation": "K가 커지면 군집이 잘게 나뉘어 이너셔는 항상 줄어듭니다(K = 데이터 수면 0). 감소 폭이 꺾이는 엘보와 실루엣을 함께 봅니다.",
      "concept": "이너셔는 K ↑ → 항상 ↓ → 단독 기준 불가",
      "lang": "python",
      "id": "MF.3-d9d38e"
    },
    {
      "type": "mcq",
      "prompt": "[실습] 실루엣 점수에 대한 설명으로 옳은 것은?",
      "choices": [
        "−1 ~ 1 범위이고, 같은 군집과는 가깝고 다른 군집과는 멀수록 1에 가깝다",
        "0 ~ 무한대이고 작을수록 좋다",
        "정답 라벨과 비교한 정확도다",
        "K가 커질수록 항상 커진다"
      ],
      "answer": "−1 ~ 1 범위이고, 같은 군집과는 가깝고 다른 군집과는 멀수록 1에 가깝다",
      "explanation": "이너셔가 '얼마나 촘촘한가'라면 실루엣은 '얼마나 잘 나뉘었나'입니다. 정답이 필요 없는 비지도 평가 지표입니다.",
      "concept": "실루엣 = 군집 분리 품질 (−1~1, 클수록 좋음)",
      "lang": "python",
      "id": "MF.3-e7d8a2"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 4] 방문 횟수(1 또는 9)와 구매금액(100~130만 원)으로 K=2 군집화한 결과다. 표준화 전후 군집을 가른 변수는?",
      "output": "표준화 전: 군집별 평균\n    방문 횟수  구매금액(만원)\n0     5.0     105.0\n1     5.0     125.0\n표준화 후: 군집별 평균\n    방문 횟수  구매금액(만원)\n0     9.0     115.0\n1     1.0     115.0",
      "choices": [
        "표준화 전: 구매금액, 표준화 후: 방문 횟수",
        "표준화 전: 방문 횟수, 표준화 후: 구매금액",
        "전후 모두 구매금액",
        "전후 모두 방문 횟수"
      ],
      "answer": "표준화 전: 구매금액, 표준화 후: 방문 횟수",
      "explanation": "표준화 전 두 군집의 평균 방문 횟수는 5.0으로 같고 구매금액만 105/125로 다릅니다. 표준화 후에는 구매금액 평균이 115로 같고 방문 횟수가 9.0/1.0으로 다릅니다. 군집 번호가 아니라 군집별 평균을 비교해야 합니다.",
      "concept": "표준화 전: 숫자 큰 변수가 거리 지배",
      "lang": "python",
      "id": "MF.3-710f23"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 17:17] K-Means 전에 표준화를 하는 이유로 가장 알맞은 것은?",
      "choices": [
        "유클리드 거리로 군집을 나누므로, 숫자 크기가 큰 변수가 거리를 지배하지 않게 하려고",
        "정답 라벨을 만들기 위해",
        "군집 수를 자동으로 정하려고",
        "결측치를 채우려고"
      ],
      "answer": "유클리드 거리로 군집을 나누므로, 숫자 크기가 큰 변수가 거리를 지배하지 않게 하려고",
      "explanation": "금액처럼 큰 숫자 변수와 횟수처럼 작은 숫자 변수가 섞이면 큰 쪽이 거리를 결정합니다. PCA의 표준화 이유(분산·단위)와 구분해서 쓰세요.",
      "concept": "K-Means 표준화 = 거리 계산 공정성",
      "lang": "python",
      "id": "MF.3-45df04"
    },
    {
      "type": "mcq",
      "prompt": "[실습 실행 결과] 페르소나 결과다. 군집 2의 이름으로 가장 근거가 맞는 것은?",
      "output": "군집  고객 수  총소비(전체 평균 대비)  전체 평균 초과 상위 항목\n0      36     0.50배              전체 평균 초과 항목 없음\n1      10     1.97배              식료품 2.56배, 쇼핑 2.49배, 여가 2.35배\n2       8     1.51배              여행 5.84배, 주거 1.93배, 쇼핑 1.65배\n3      46     1.09배              교통 1.58배, 육아·반려 1.24배, 개인관리 1.20배",
      "choices": [
        "여행·주거 집중형 — 총소비 1.51배, 여행 5.84배·주거 1.93배",
        "저소비형 — 고객 수가 8명으로 적다",
        "교통 중심형 — 교통 1.58배",
        "쇼핑 고소비형 — 쇼핑 2.49배"
      ],
      "answer": "여행·주거 집중형 — 총소비 1.51배, 여행 5.84배·주거 1.93배",
      "explanation": "군집 2의 두드러진 항목은 여행(5.84배)과 주거(1.93배)입니다. 교통 1.58배는 군집 3, 쇼핑 2.49배는 군집 1의 값입니다. 정해진 이름은 없지만 근거 수치와 이름이 맞아야 합니다.",
      "concept": "페르소나 = 총소비 배율 + 항목별 배율 근거",
      "lang": "python",
      "id": "MF.3-d4ad1f"
    },
    {
      "type": "tf",
      "prompt": "[교수님 14:51] K-Means 페르소나 명명 문제에는 하나의 정답 이름이 정해져 있다.",
      "answer": false,
      "explanation": "교수님: '딱 정해진 답이 있는 게 아니죠.' 결과값(배율 등)을 근거로 이름을 붙이면 되고, 근거와 이름이 맞으면 다른 이름도 정답입니다.",
      "concept": "페르소나 = 정답 없음, 근거 필수",
      "lang": "python",
      "id": "MF.3-9c602e"
    },
    {
      "type": "mcq",
      "prompt": "[실습 5.1] 페르소나를 해석할 때 군집별 평균을 구하는 데이터는?",
      "code": "customer_profile = customer_agg.copy()   # 해석은 실제 금액으로\ncustomer_profile['label'] = labels",
      "choices": [
        "표준화 전 실제 금액(customer_agg)에 군집 번호를 붙인 것",
        "표준화된 scaled_df",
        "군집 중심점 좌표만",
        "실루엣 점수"
      ],
      "answer": "표준화 전 실제 금액(customer_agg)에 군집 번호를 붙인 것",
      "explanation": "학습은 표준화된 값으로 하지만, 해석은 사람이 읽을 수 있는 원래 금액으로 해야 '전체 평균의 몇 배'를 말할 수 있습니다.",
      "concept": "학습 = 표준화 값 / 해석 = 원래 단위",
      "lang": "python",
      "id": "MF.3-8619e2"
    },
    {
      "type": "predict",
      "prompt": "[실습 1.0] 두 고객 A(여행 100, 식비 10), B(여행 90, 식비 15)의 유클리드 거리는?",
      "code": "import numpy as np\neuclidean_distance = np.sqrt((100 - 90) ** 2 + (10 - 15) ** 2)\nprint(f\"A와 B의 거리: {euclidean_distance:.2f}\")",
      "output": "A와 B의 거리: 11.18",
      "choices": [
        "A와 B의 거리: 11.18",
        "A와 B의 거리: 15.00",
        "A와 B의 거리: 125.00",
        "A와 B의 거리: 5.00"
      ],
      "answer": "A와 B의 거리: 11.18",
      "explanation": "√(10² + 5²) = √125 ≈ 11.18. K-Means는 이 거리로 가장 가까운 중심을 고릅니다.",
      "concept": "유클리드 거리 = √(차이² 합)",
      "lang": "python",
      "id": "MF.3-9046b6"
    },
    {
      "type": "essay",
      "prompt": "[교수님 14:02] KNN과 K-Means를 비교하시오. (학습 유형, K의 의미, 출력, 평가)",
      "answer": "KNN은 정답 y가 있는 지도학습으로, 새 데이터와 가까운 이웃 K개의 다수결로 클래스를 예측한다. K는 참고할 이웃의 수이고, 출력은 예측 라벨이며 정확도·F1로 평가한다. K-Means는 정답 없이 데이터를 K개 군집으로 묶는 비지도학습이다. K는 만들 군집의 수이고, 출력은 군집 번호(정답 아님)이며 이너셔·실루엣으로 평가한다. 둘 다 거리 기반이라 표준화가 중요하다.",
      "keywords": [
        "지도|비지도",
        "이웃 수",
        "군집 수",
        "이너셔|실루엣",
        "거리|표준화"
      ],
      "explanation": "교수님이 'K의 의미가 달랐다'고 강조한 비교 문제입니다(14:02).",
      "concept": "KNN vs K-Means",
      "lang": "python",
      "id": "MF.3-c19899"
    },
    {
      "type": "essay",
      "prompt": "[교수님 13:03] 이너셔와 실루엣의 의미를 쓰고, K를 정할 때 두 지표를 어떻게 쓰는지 서술하시오.",
      "answer": "이너셔는 각 데이터에서 자기 군집 중심까지 거리를 제곱해 더한 값으로, 작을수록 군집 내부가 촘촘하다. 하지만 K를 늘리면 항상 줄어들기 때문에 최솟값이 아니라 감소 폭이 갑자기 완만해지는 엘보 지점을 후보로 본다. 실루엣은 같은 군집과는 가깝고 다른 군집과는 멀수록 높은 점수로 −1~1 범위이며 1에 가까울수록 잘 나뉜 것이다. 두 지표와 해석 가능성을 함께 보고 K를 정한다(실습 K=4, 실루엣 0.4264).",
      "keywords": [
        "거리 제곱합",
        "항상 감소|엘보",
        "−1|1",
        "함께"
      ],
      "explanation": "교수님: '이너셔와 실루엣 개념은 알아야 되고'(13:03).",
      "concept": "이너셔·실루엣",
      "lang": "python",
      "id": "MF.3-542b6a"
    },
    {
      "type": "essay",
      "prompt": "[교수님 17:17] K-Means 전에 표준화를 적용하는 이유를 서술하시오.",
      "answer": "K-Means는 유클리드 거리로 가장 가까운 중심을 찾아 군집을 나눈다. 변수마다 숫자 크기가 다르면(예: 구매금액 100만 원대 vs 방문 횟수 1~9회) 큰 숫자 변수 하나가 거리를 지배해 다른 변수의 정보가 무시된다. StandardScaler로 (값 − 평균) ÷ 표준편차를 적용해 모든 변수를 평균 0·표준편차 1로 맞추면 모든 변수가 공평하게 거리 계산에 참여한다. 실습 Quiz 4에서도 표준화 전에는 구매금액, 표준화 후에는 방문 횟수로 군집이 나뉘었다.",
      "keywords": [
        "거리",
        "숫자 크기|금액|단위",
        "지배|무시",
        "평균 0|표준편차 1"
      ],
      "explanation": "교수님: K-Means와 PCA에서 표준화 이유가 서로 달랐다(17:17).",
      "concept": "K-Means 표준화 = 거리",
      "lang": "python",
      "id": "MF.3-4aad3f"
    },
    {
      "type": "essay",
      "prompt": "[교수님 14:51] 다음 결과로 군집 1의 페르소나 이름을 정하고 근거를 쓰시오.\n군집 1: 고객 10명, 총소비 1.97배, 식료품 2.56배·쇼핑 2.49배·여가 2.35배",
      "answer": "이름 예: '쇼핑·생활 고소비형'. 근거: 평균 총소비금액이 전체 고객 평균의 1.97배로 높고, 식료품(2.56배)·쇼핑(2.49배)·여가(2.35배) 소비가 전체 평균보다 두 배 이상 많아 생활·쇼핑 전반에 많이 쓰는 고객군이다. 이름은 달라도 근거 수치와 맞으면 된다.",
      "keywords": [
        "1.97배|총소비",
        "식료품|쇼핑|여가",
        "근거"
      ],
      "explanation": "교수님: 결과값을 보고 군집의 특성에 따라 명명(14:51).",
      "concept": "페르소나 = 이름 + 근거 수치",
      "lang": "python",
      "id": "MF.3-c302e1"
    },
    {
      "type": "code",
      "prompt": "군집 수 4로 K-Means 모델을 만드는 한 줄을 입력하시오. (random_state=100, n_init=10, 변수 이름 k_model)",
      "answer": "k_model = KMeans(n_clusters=4, random_state=100, n_init=10)",
      "blocks": [
        "k_model =",
        "KMeans(",
        "n_clusters=4",
        ",",
        "random_state=100",
        ",",
        "n_init=10",
        ")"
      ],
      "distractors": [
        "n_neighbors=4",
        "k=4",
        "KNeighborsClassifier("
      ],
      "explanation": "K-Means의 K는 n_clusters입니다. n_neighbors는 KNN의 이웃 수입니다.",
      "concept": "KMeans(n_clusters=...)",
      "lang": "python",
      "check": "text",
      "id": "MF.3-4e8071"
    },
    {
      "type": "code",
      "prompt": "표준화한 뒤 바로 변환한 결과를 scaled에 저장하는 한 줄을 입력하시오. (데이터 customers)",
      "answer": "scaled = StandardScaler().fit_transform(customers)",
      "blocks": [
        "scaled =",
        "StandardScaler(",
        ")",
        ".fit_transform(customers)"
      ],
      "distractors": [
        ".transform(customers)",
        ".fit(customers)",
        "MinMaxScaler("
      ],
      "explanation": "StandardScaler()로 객체를 만들고 fit_transform으로 기준 학습과 변환을 한 번에 합니다.",
      "concept": "StandardScaler().fit_transform(X)",
      "lang": "python",
      "check": "text",
      "id": "MF.3-8c3fac"
    }
  ]
};
