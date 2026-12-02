// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.3",
  "chapterId": "ML",
  "title": "10주차 K-Means — 고객 소비패턴 군집화",
  "note": [
    {
      "title": "K-Means란",
      "blocks": [
        {
          "type": "p",
          "text": "정답 y 없이 데이터 간 거리로 비슷한 것끼리 K개 군집으로 묶는 비지도학습. 정답을 맞히는 모델이 아니라 '구조를 보여주는' 모델 (p.4~5)."
        },
        {
          "type": "table",
          "caption": "KNN vs K-Means (p.4)",
          "headers": [
            "구분",
            "KNN",
            "K-Means"
          ],
          "rows": [
            [
              "학습 유형",
              "지도학습",
              "비지도학습"
            ],
            [
              "정답 y",
              "필요",
              "없음"
            ],
            [
              "K의 의미",
              "참고할 이웃 수",
              "만들 군집 수"
            ],
            [
              "목적",
              "새 데이터의 클래스 예측",
              "데이터 내부 그룹 발견"
            ],
            [
              "출력",
              "예측 라벨 (정답과 비교)",
              "군집 번호 (정답 아님)"
            ],
            [
              "평가",
              "정확도, F1",
              "이너셔, 실루엣"
            ]
          ]
        },
        {
          "type": "h",
          "text": "학습(fit) 과정 (p.13~14)"
        },
        {
          "type": "list",
          "items": [
            "① K개 중심점 배치 (기본 k-means++)",
            "② 각 데이터를 가장 가까운 중심점에 배정",
            "③ 배정된 데이터의 평균으로 중심점 이동",
            "④ 배정이 바뀌지 않을 때까지 ②③ 반복 → 이너셔는 매번 감소해 수렴"
          ]
        },
        {
          "type": "code",
          "code": "거리 d = √[(x₁−y₁)² + (x₂−y₂)² + …]        A(100,10)–B(90,15): √125 = 11.2\n중심점 = 군집 데이터의 변수별 평균            A,B,C → (100, 15)  ← 거리 제곱합 최소(250)\nInertia = Σ ‖xᵢ − μ(소속 군집)‖²              작을수록 군집 내부가 촘촘",
          "lang": "text"
        },
        {
          "type": "tip",
          "text": "label 번호는 정답이 아니라 구분 번호 → 0 < 3 같은 순서·우열 없음, 실행마다 바뀔 수 있어 random_state 고정 (p.12)"
        }
      ]
    },
    {
      "title": "하이퍼파라미터·한계",
      "blocks": [
        {
          "type": "table",
          "caption": "KMeans 하이퍼파라미터 (p.15, 노트북)",
          "headers": [
            "이름",
            "의미",
            "값 고르는 법"
          ],
          "rows": [
            [
              "n_clusters",
              "만들 군집 수 K",
              "사람이 지정 — 엘보우·실루엣·해석 가능성으로 결정 (노트북 최종 4)"
            ],
            [
              "init",
              "초기 중심점 방식 (기본 'k-means++')",
              "멀리 떨어진 점일수록 다음 중심으로 뽑힐 확률 ↑ → 쏠림 방지"
            ],
            [
              "n_init",
              "여러 번 시작해 최소 이너셔 결과 선택 (기본 'auto')",
              "노트북 10. 늘리면 안정적·느림"
            ],
            [
              "random_state",
              "결과 재현용 고정 (기본 None)",
              "노트북 100. 고정해야 label 번호도 재현"
            ]
          ]
        },
        {
          "type": "p",
          "text": "k-means++: 첫 중심은 무작위, 이후 선택 확률 = D² / ΣD² (D = 가장 가까운 기존 중심까지 거리). A(1,1) 다음 중심으로 가장 먼 D(5,7)가 0.384로 가장 유력 (p.15)."
        },
        {
          "type": "table",
          "caption": "이너셔의 성질 (p.14)",
          "headers": [
            "성질",
            "의미"
          ],
          "rows": [
            [
              "배정·갱신 모두 감소",
              "반드시 수렴"
            ],
            [
              "K ↑ → 항상 감소",
              "K 선택 기준으로 단독 사용 불가"
            ],
            [
              "K = n → 0",
              "모든 점이 자기 군집 (무의미)"
            ],
            [
              "지역 최솟값 가능",
              "초기값에 따라 결과 상이"
            ],
            [
              "단위 영향",
              "스케일링 전후 값 비교 불가"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "한계와 대안 (p.16~17)",
          "headers": [
            "데이터",
            "K-Means 결과",
            "대안"
          ],
          "rows": [
            [
              "둥글고 크기 비슷",
              "잘 분리",
              "-"
            ],
            [
              "길쭉한·초승달 모양",
              "억지로 둥글게 자름",
              "DBSCAN"
            ],
            [
              "크기·밀도 차이 큼",
              "큰 군집을 쪼갬",
              "GMM·DBSCAN"
            ],
            [
              "이상치 다수",
              "중심점 왜곡",
              "K-Medoids·이상치 제거"
            ]
          ]
        },
        {
          "type": "p",
          "text": "이상치: 고객 5명(100·110·90·105·95)의 중심은 100인데 VIP 1명(1000)이 추가되면 평균이 250으로 2.5배 이동, 중앙값은 102.5 (p.16)."
        },
        {
          "type": "warn",
          "text": "K-Means 전처리 3종 = 스케일링 · 이상치 처리 · 모양 확인 (p.16)"
        }
      ]
    },
    {
      "title": "특이한 전처리: 고객 단위 집계·스케일링",
      "blocks": [
        {
          "type": "p",
          "text": "원본 customer.csv는 거래 1건 = 1행(240,454행 × cc_num·category·amt). 군집 대상은 고객 → 한 행이 한 고객이 되도록 바꿈 (p.34)."
        },
        {
          "type": "code",
          "code": "customer_dummy = pd.get_dummies(customer, columns=['category'])   # 범주 → 0/1\ncat_list = customer_dummy.columns[2:]                             # cc_num, amt 제외\nfor i in cat_list:\n    customer_dummy[i] = customer_dummy[i] * customer_dummy['amt']  # 범주별 실제 지출액\ncustomer_agg = customer_dummy.groupby('cc_num').sum()              # 고객 1명 = 1행 (100명)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "왜 바꾸나 (p.34)",
          "headers": [
            "문제",
            "그대로 쓰면",
            "해결"
          ],
          "rows": [
            [
              "거래 단위 행",
              "같은 고객이 여러 군집에 흩어짐",
              "groupby(고객).sum()"
            ],
            [
              "문자 범주",
              "거리 계산 불가",
              "get_dummies()"
            ],
            [
              "amt 따로 존재",
              "어디에 썼는지 정보 손실",
              "더미 × amt"
            ]
          ]
        },
        {
          "type": "code",
          "code": "scaler = StandardScaler()\nscaled_df = pd.DataFrame(scaler.fit_transform(customer_agg),\n                         columns=customer_agg.columns, index=customer_agg.index)\n# 새 고객: scaler.transform(new_customer)  ← fit 하지 않음",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "표준화 z = (값 − 평균) / 표준편차 → 변수별 평균 0, 표준편차 1. 원본에서는 금액 단위가 커서 방문 횟수 차이의 거리 기여가 거의 0% → 표준화 후 A–B 거리 제곱에 지출 1.3%, 방문 98.7% (p.19)."
        }
      ]
    },
    {
      "title": "K 선택과 해석",
      "blocks": [
        {
          "type": "p",
          "text": "엘보우: K를 늘릴 때 이너셔 감소 폭이 급격히 작아지는 꺾임점. 꺾임이 불분명할 때가 많아 실루엣으로 보완 (p.23)."
        },
        {
          "type": "code",
          "code": "s = (b − a) / max(a, b)\na: 같은 군집 데이터와의 평균 거리 (작을수록 좋음)\nb: 가장 가까운 다른 군집과의 평균 거리 (클수록 좋음)\n1 근처: 뚜렷한 구분 / 0 근처: 경계 / 음수: 다른 군집에 더 가까움",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "고객 데이터 K별 결과 (노트북 실행 결과)",
          "headers": [
            "K",
            "Inertia",
            "Silhouette"
          ],
          "rows": [
            [
              "2",
              "671.65",
              "0.3718"
            ],
            [
              "3",
              "470.24",
              "0.3751"
            ],
            [
              "4",
              "342.75",
              "0.4264 (최고)"
            ],
            [
              "5",
              "271.98",
              "0.3907"
            ],
            [
              "6",
              "229.29",
              "0.4011"
            ],
            [
              "9",
              "142.22",
              "0.3983"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "엘보우 = '더 나눌 가치', 실루엣 = '나눈 품질', 해석 = '쓸모' → 셋을 함께 보고 결정 (p.26)"
        },
        {
          "type": "table",
          "caption": "최종 K=4 페르소나 (노트북 실행 결과, 전체 평균 대비 배율)",
          "headers": [
            "군집",
            "고객 수",
            "총소비",
            "두드러진 항목",
            "페르소나"
          ],
          "rows": [
            [
              "0",
              "36",
              "0.50배",
              "전체 평균 초과 없음",
              "저소비형"
            ],
            [
              "1",
              "10",
              "1.97배",
              "식료품 2.56, 쇼핑 2.49, 여가 2.35",
              "쇼핑·생활 고소비형"
            ],
            [
              "2",
              "8",
              "1.51배",
              "여행 5.84, 주거 1.93, 쇼핑 1.65",
              "여행·주거 집중형"
            ],
            [
              "3",
              "46",
              "1.09배",
              "교통 1.58, 육아·반려 1.24, 개인관리 1.20",
              "교통 중심 일반소비형"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "페르소나는 모델이 아니라 분석자가 붙인 이름. 확인된 특징만 반영하고 데이터에 없는 성향·의도는 추측하지 않음 (p.12)"
        },
        {
          "type": "table",
          "caption": "메서드·속성 (p.43)",
          "headers": [
            "코드",
            "하는 일"
          ],
          "rows": [
            [
              "fit(X)",
              "배정 → 평균 이동 반복, 최종 중심점 학습"
            ],
            [
              "predict(X)",
              "가장 가까운 중심점 번호 반환 (새 학습 없음)"
            ],
            [
              "fit_predict(X)",
              "학습 + 배정 한 번에"
            ],
            [
              "cluster_centers_",
              "(K × 변수 수) 중심점 좌표"
            ],
            [
              "labels_",
              "학습 데이터의 군집 번호"
            ],
            [
              "inertia_",
              "최종 이너셔"
            ]
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[p.4] K-Means와 KNN의 차이로 옳은 것은?",
      "choices": [
        "K-Means의 K는 만들 군집 수, KNN의 K는 참고할 이웃 수다",
        "둘 다 정답 y가 필요한 지도학습이다",
        "K-Means의 출력은 정답과 비교할 수 있는 예측 라벨이다",
        "K-Means는 정확도·F1으로 평가한다"
      ],
      "answer": "K-Means의 K는 만들 군집 수, KNN의 K는 참고할 이웃 수다",
      "explanation": "KNN은 정답 y가 있는 지도학습으로 새 데이터의 클래스를 예측하고, K-Means는 정답 없이 데이터를 K개 군집으로 묶는 비지도학습입니다. K-Means 출력은 군집 번호(정답 아님)이고 평가는 이너셔·실루엣으로 합니다.",
      "concept": "KNN: 지도·이웃 수·정확도 / K-Means: 비지도·군집 수·이너셔·실루엣 (p.4)",
      "lang": "python",
      "id": "ML.3-2c3e8a"
    },
    {
      "type": "tf",
      "prompt": "[p.12] K-Means가 붙인 label 0과 label 3 사이에는 순서나 우열이 있어서, label 3인 고객이 더 가치 있는 고객이다.",
      "answer": false,
      "explanation": "label은 모델이 붙인 구분 번호일 뿐 순위·우수성·중요도와 무관하고, random_state를 고정하지 않으면 실행마다 번호가 바뀔 수 있습니다. 의미는 군집별 중심점·평균·분포를 비교해 사람이 해석합니다.",
      "concept": "label = 정답 아님, 번호 크기·순서에 의미 없음 → random_state 고정 (p.12)",
      "lang": "python",
      "id": "ML.3-50aa13"
    },
    {
      "type": "order",
      "prompt": "[p.13] K-Means의 학습(fit) 과정을 순서대로 놓으세요.",
      "lines": [
        "K개의 초기 중심점을 정한다",
        "각 데이터를 가장 가까운 중심점에 배정한다",
        "배정된 데이터들의 평균으로 중심점을 옮긴다",
        "배정이 바뀌지 않을 때까지 배정과 이동을 반복한다"
      ],
      "explanation": "배정 → 평균 이동을 반복하면 이너셔(거리 제곱합)가 매번 줄어 수렴합니다. 배정이 그대로면 중심점도 움직이지 않으므로 학습이 끝납니다.",
      "concept": "fit = 가까운 중심점에 배정 ↔ 배정된 데이터 평균으로 중심 갱신, 반복 (p.13~14)",
      "lang": "text",
      "id": "ML.3-1932bc"
    },
    {
      "type": "predict",
      "prompt": "[노트북 실행 결과] 다음 코드의 출력 첫 줄은?",
      "code": "customer_a = np.array([100, 10])\ncustomer_b = np.array([90, 15])\neuclidean_distance = np.sqrt(np.sum((customer_a - customer_b) ** 2))\nprint(f\"A와 B의 거리: {euclidean_distance:.2f}\")",
      "output": "A와 B의 거리: 11.18",
      "choices": [
        "A와 B의 거리: 11.18",
        "A와 B의 거리: 15.00",
        "A와 B의 거리: 125.00",
        "A와 B의 거리: 5.00"
      ],
      "answer": "A와 B의 거리: 11.18",
      "explanation": "차이 (10, −5) → 제곱 (100, 25) → 합 125 → √125 ≈ 11.18. 15는 맨해튼 거리(|10|+|−5|), 125는 제곱근 전 값입니다.",
      "concept": "유클리드 거리 = 각 변수 차이 제곱합의 제곱근 (p.9, 노트북 1)",
      "lang": "python",
      "id": "ML.3-8fc754"
    },
    {
      "type": "mcq",
      "prompt": "[p.10] 고객 A(100,10), B(90,15), C(110,20)의 중심점과, 중심점이 '평균'인 이유로 옳은 것은?",
      "choices": [
        "(100, 15) — 평균이 군집 내 거리 제곱합을 최소로 만드는 점이라서",
        "(100, 10) — 첫 번째 고객이 대표라서",
        "(110, 20) — 가장 큰 값이 대표라서",
        "(100, 15) — 중앙값이라서"
      ],
      "answer": "(100, 15) — 평균이 군집 내 거리 제곱합을 최소로 만드는 점이라서",
      "explanation": "변수별 평균: 여행 (100+90+110)/3 = 100, 식비 (10+15+20)/3 = 15. 거리 제곱합은 A를 대표로 하면 325, 평균 (100,15)는 250(최소), C는 625입니다. 중심점은 실제 고객이 아닐 수 있습니다('평균 고객').",
      "concept": "중심점 = 변수별 평균 = 거리 제곱합 최소 → cluster_centers_로 확인, 이상치에 민감 (p.10)",
      "lang": "python",
      "id": "ML.3-4ef958"
    },
    {
      "type": "mcq",
      "prompt": "[p.14] 점 7개를 K=2로 학습할 때 반복별 이너셔가 33.25 → 11.23 → 8.53으로 줄고 3회차에 '변화 없음 → 종료'되었다. 옳은 설명은?",
      "choices": [
        "배정과 평균 이동을 반복할수록 이너셔가 줄고, 배정이 그대로면 중심점이 움직이지 않아 수렴한다",
        "이너셔가 줄었으므로 K를 늘릴수록 좋은 군집이다",
        "3회차에 이너셔가 0이 되어야 정상 종료다",
        "이너셔는 실루엣 계수와 같은 값이다"
      ],
      "answer": "배정과 평균 이동을 반복할수록 이너셔가 줄고, 배정이 그대로면 중심점이 움직이지 않아 수렴한다",
      "explanation": "1회차 C는 두 중심점과 거리가 같아 군집 1로 배정됐지만 2회차 평균 이동 후 군집 2 중심에 더 가까워져 소속이 바뀌었고, 3회차엔 배정 변화가 없어 종료됩니다. 이너셔는 0이 될 필요가 없습니다(K=n일 때만 0).",
      "concept": "Inertia = Σ‖xᵢ − μ(소속)‖², 배정·갱신 모두 감소 → 반드시 수렴, 지역 최솟값 가능 (p.14)",
      "lang": "python",
      "id": "ML.3-cb7403"
    },
    {
      "type": "tf",
      "prompt": "[p.14] K를 늘리면 이너셔는 거의 항상 줄어들기 때문에, 이너셔가 가장 작은 K를 최적 군집 수로 고르면 된다.",
      "answer": false,
      "explanation": "K가 커질수록 군집이 잘게 나뉘어 각 점과 중심의 거리가 짧아지므로 이너셔는 단조 감소하고, K = 데이터 수면 0이 됩니다. 그래서 최솟값이 아니라 감소 폭이 완만해지는 꺾임점(엘보우)과 실루엣을 함께 봅니다.",
      "concept": "K ↑ → 이너셔 항상 감소 → K 선택 기준으로 단독 사용 불가 (p.14, p.23)",
      "lang": "python",
      "id": "ML.3-4e414c"
    },
    {
      "type": "mcq",
      "prompt": "[p.15] k-means++ 초기화에서 첫 중심이 A(1,1)일 때, 두 번째 중심으로 뽑힐 확률이 가장 높은 점은? (D² = A까지 거리 제곱)",
      "choices": [
        "D(5,7) — D² = 52로 가장 멀어서 확률 0.384",
        "B(1.5,2) — 가장 가까워서",
        "모든 점이 같은 확률 1/6",
        "C(3,4) — 가운데라서"
      ],
      "answer": "D(5,7) — D² = 52로 가장 멀어서 확률 0.384",
      "explanation": "선택 확률 = D² / ΣD². ΣD² = 1.25+13+52+22.25+28.25+18.5 = 135.25이므로 D는 52/135.25 ≈ 0.384, B는 0.009입니다. 기존 중심에서 멀수록 뽑힐 확률이 커서 초기 중심이 서로 떨어지게 됩니다.",
      "concept": "k-means++: 멀리 있는 점일수록 다음 중심이 될 확률 ↑ → 초기 쏠림 방지·안정성 향상 (p.15)",
      "lang": "python",
      "id": "ML.3-129c43"
    },
    {
      "type": "mcq",
      "prompt": "[p.15] KMeans의 n_init=10이 하는 일은?",
      "choices": [
        "초기 중심점을 바꿔 10번 학습하고 이너셔가 가장 작은 결과를 고른다",
        "군집을 10개 만든다",
        "최대 10번만 반복하고 멈춘다",
        "데이터 10개로만 학습한다"
      ],
      "answer": "초기 중심점을 바꿔 10번 학습하고 이너셔가 가장 작은 결과를 고른다",
      "explanation": "초기값에 따라 지역 최솟값에 갇힐 수 있으므로 여러 번 시작해서 최소 이너셔 결과를 선택합니다(기본 'auto'). 군집 수는 n_clusters입니다.",
      "concept": "init='k-means++'(거리 기반 초기화) + n_init(여러 번 시작 → 최소 이너셔) + random_state(재현) (p.15)",
      "lang": "python",
      "id": "ML.3-f0cc41"
    },
    {
      "type": "mcq",
      "prompt": "[p.16] 일반 고객 5명(100, 110, 90, 105, 95)에 VIP 1명(1000)이 추가될 때 중심점(평균)과 중앙값은?",
      "choices": [
        "평균 100 → 250(2.5배 이동), 중앙값 100 → 102.5",
        "평균·중앙값 모두 거의 변하지 않는다",
        "평균 100 → 102.5, 중앙값 100 → 250",
        "평균 100 → 1000"
      ],
      "answer": "평균 100 → 250(2.5배 이동), 중앙값 100 → 102.5",
      "explanation": "평균 = 1500/6 = 250으로 크게 끌려가지만 중앙값은 (100+105)/2 = 102.5로 거의 그대로입니다. K-Means는 평균을 쓰기 때문에 이상치에 민감합니다 → 박스플롯 확인, 제거·로그 변환·상한 처리, K-Medoids.",
      "concept": "K-Means 한계: 평균 → 이상치에 끌려감 / 거리 → 둥근 군집만 잘 찾음 (p.16)",
      "lang": "python",
      "id": "ML.3-19faad"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 다음 실행 결과(이상치 1개 추가 전후 중심점)에 대한 해석으로 옳은 것은?",
      "code": "points = np.array([[0,0],[0,2],[2,0],[2,2],[10,10],[10,12],[12,10],[12,12]])\n# 이상치 [50, 50] 추가 전후로 KMeans(n_clusters=2) 학습",
      "output": "이상치 추가 전\n   중심점 x  중심점 y  데이터 수\n0    1.0    1.0      4\n1   11.0   11.0      4\n이상치 추가 후\n   중심점 x  중심점 y  데이터 수\n0    6.0    6.0      8\n1   50.0   50.0      1",
      "choices": [
        "이상치 (50,50) 하나가 단독 군집이 되면서 나머지 8개 점이 한 군집으로 합쳐져 원래 두 그룹이 구분되지 않았다",
        "이상치가 추가돼도 두 군집의 중심점은 변하지 않았다",
        "이상치는 자동으로 제거되었다",
        "군집 수가 3개로 늘었다"
      ],
      "answer": "이상치 (50,50) 하나가 단독 군집이 되면서 나머지 8개 점이 한 군집으로 합쳐져 원래 두 그룹이 구분되지 않았다",
      "explanation": "추가 전 (1,1)·(11,11)로 4개씩 깔끔히 나뉘었지만, 추가 후 K=2 중 한 자리를 이상치가 차지해 (50,50) 1개 / (6,6) 8개가 되었습니다. 거리 제곱합을 줄이려면 멀리 떨어진 점을 따로 두는 것이 유리하기 때문입니다.",
      "concept": "이상치는 중심점을 왜곡 → 이상치 확인·처리 후 군집화 (p.16, 노트북 Quiz)",
      "lang": "python",
      "id": "ML.3-e73e49"
    },
    {
      "type": "mcq",
      "prompt": "[p.17] 초승달처럼 휘어진 모양의 군집이나 밀도 차이가 큰 데이터에 더 적합한 알고리즘은?",
      "choices": [
        "DBSCAN",
        "K-Means",
        "LinearRegression",
        "PCA"
      ],
      "answer": "DBSCAN",
      "explanation": "K-Means는 중심점과의 거리로 묶어 둥근 모양을 가정하므로 길쭉하거나 휘어진 군집을 억지로 둥글게 자릅니다. DBSCAN은 밀도(반경 내 이웃 수)로 묶어 임의 모양이 가능하고 이상치를 노이즈로 분리합니다(파라미터 eps·min_samples).",
      "concept": "K-Means: 둥근 군집·K 지정·이상치 민감 / DBSCAN: 밀도·임의 모양·K 자동 (p.16~17)",
      "lang": "python",
      "id": "ML.3-06fe9a"
    },
    {
      "type": "mcq",
      "prompt": "[p.17] K-Means·계층적 군집·DBSCAN 비교에서 틀린 것은?",
      "choices": [
        "DBSCAN은 군집 수 K를 직접 지정해야 한다",
        "계층적 군집은 덴드로그램을 보고 군집 수를 정한다",
        "K-Means는 대용량에서 빠르다",
        "계층적 군집은 n² 거리 계산 때문에 대용량에서 느리다"
      ],
      "answer": "DBSCAN은 군집 수 K를 직접 지정해야 한다",
      "explanation": "K를 직접 지정하는 것은 K-Means(n_clusters)입니다. DBSCAN은 eps·min_samples로 밀도를 정하면 군집 수가 자동으로 결정됩니다.",
      "concept": "군집 수: K-Means 직접 지정 / 계층적 덴드로그램 / DBSCAN 자동 (p.17)",
      "lang": "python",
      "id": "ML.3-cf864b"
    },
    {
      "type": "mcq",
      "prompt": "[p.34] 원본 customer 데이터(240,454행: cc_num, category, amt)를 그대로 K-Means에 넣으면 안 되는 이유가 아닌 것은?",
      "choices": [
        "amt가 float이라서 K-Means가 계산할 수 없다",
        "한 행이 거래 1건이라 같은 고객이 여러 군집에 흩어진다",
        "category가 문자라 거리 계산이 불가능하다",
        "amt가 따로 있어 어느 범주에 얼마 썼는지 정보가 묶이지 않는다"
      ],
      "answer": "amt가 float이라서 K-Means가 계산할 수 없다",
      "explanation": "실수형은 문제없이 거리 계산이 됩니다. 문제는 ① 거래 단위 행 → groupby 고객 집계 ② 문자 범주 → get_dummies ③ amt 분리 → 더미 × amt 입니다.",
      "concept": "군집 대상 = 고객 → 한 행이 한 고객이 되도록 데이터 구조부터 바꾸기 (p.34)",
      "lang": "python",
      "id": "ML.3-1db4d9"
    },
    {
      "type": "fill",
      "prompt": "[p.33] 거래별 '범주별 지출액'을 만들기 위해 더미(0/1) 열에 곱하는 열 이름은?",
      "code": "customer_dummy = pd.get_dummies(customer, columns=['category'])\ncat_list = customer_dummy.columns[2:]\nfor i in cat_list:\n    customer_dummy[i] = customer_dummy[i] * customer_dummy['____']",
      "answer": "amt",
      "explanation": "해당 범주면 1 × amt = 금액, 아니면 0 × amt = 0이 됩니다. 예: travel 거래 amt=100 → travel 열이 100. columns[2:]는 cc_num, amt를 뺀 더미 열 목록입니다.",
      "concept": "더미 × amt = 범주별 실제 지출액 → groupby 합계로 고객별 소비 벡터 (p.33)",
      "lang": "python",
      "id": "ML.3-b51679"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 다음 코드 실행 후 customer_agg의 한 행이 의미하는 것은?",
      "code": "customer_agg = customer_dummy.groupby('cc_num').sum()",
      "output": "                    amt  category_entertainment  category_food_dining  ...\ncc_num\n60495593109    48149.62                 3169.74               4043.46  ...\n571365235126  259784.87                13864.51               9055.51  ...",
      "choices": [
        "고객 한 명의 범주별 총지출(소비 패턴 벡터)",
        "거래 한 건",
        "범주 하나의 전체 매출",
        "하루치 거래 합계"
      ],
      "answer": "고객 한 명의 범주별 총지출(소비 패턴 벡터)",
      "explanation": "groupby('cc_num')로 같은 고객의 거래를 묶고 sum()으로 범주별 지출액을 더하면 고객 1명 = 1행이 됩니다. 노트북에서는 240,454개 거래 행이 100명의 고객 행이 되었습니다(군집별 고객 수 36+10+8+46 = 100).",
      "concept": "groupby('cc_num').sum(): 거래 단위 → 고객 단위, K-Means가 비교할 고객별 소비 벡터 (p.35)",
      "lang": "python",
      "id": "ML.3-f4d9a3"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] StandardScaler 적용 전후 결과다. 바른 해석은?",
      "output": "                        mean_before    std_before\namt                     167736.0921  85706.794316\ncategory_entertainment   11006.8864   6935.991280\n...\n                        mean_after  std_after\namt                           -0.0       1.01\ncategory_entertainment         0.0       1.01",
      "choices": [
        "스케일링 후 모든 변수의 평균이 0, 표준편차가 약 1이 되어 단위 큰 amt가 거리를 지배하지 않는다",
        "스케일링 후 모든 값이 0이 되었다",
        "표준편차가 1.01이므로 스케일링이 실패했다",
        "스케일링은 amt 열에만 적용되었다"
      ],
      "answer": "스케일링 후 모든 변수의 평균이 0, 표준편차가 약 1이 되어 단위 큰 amt가 거리를 지배하지 않는다",
      "explanation": "전: amt 평균 167,736 / 표준편차 85,707, 여가 11,007 / 6,936처럼 크기가 제각각 → 후: 평균 0, 표준편차 1.01. 1.01은 StandardScaler(모표준편차 기준)와 pandas std()(표본 표준편차, n−1)의 차이 때문으로 정상입니다.",
      "concept": "StandardScaler: 변수별 평균 0 · 표준편차 1 → 모든 변수가 거리 계산에 공정하게 참여 (p.19, 노트북 3)",
      "lang": "python",
      "id": "ML.3-fec8dc"
    },
    {
      "type": "mcq",
      "prompt": "[p.19] 고객 A(지출 1,000,000원·방문 2회), B(1,050,000원·20회), C(600,000원·3회)에서 표준화 전후 A의 가장 가까운 이웃은?",
      "choices": [
        "원본에서는 B, 표준화 후에는 C",
        "원본·표준화 후 모두 B",
        "원본에서는 C, 표준화 후에는 B",
        "원본·표준화 후 모두 C"
      ],
      "answer": "원본에서는 B, 표준화 후에는 C",
      "explanation": "원본: A–B 거리 50,000, A–C 400,000 → B. 금액 단위가 커서 방문 18회 차이는 거리에 거의 기여하지 않습니다. 표준화 후 A–B 2.19, A–C 1.99 → C. A–B 거리 제곱에서 방문 차이 기여가 0% → 98.7%가 됩니다.",
      "concept": "스케일링 없으면 '단위가 큰 변수 하나'로 군집이 결정됨 → K-Means·KNN·PCA는 표준화 고려 (p.19)",
      "lang": "python",
      "id": "ML.3-e96095"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 Quiz 실행 결과] 방문 횟수(1 또는 9)와 구매금액(100~130만 원)인 고객 8명을 K=2로 묶은 결과다. 표준화 전후 군집을 가른 변수는?",
      "output": "표준화 전: 군집별 평균\n    방문 횟수  구매금액(만원)\n0     5.0     105.0\n1     5.0     125.0\n표준화 후: 군집별 평균\n    방문 횟수  구매금액(만원)\n0     9.0     115.0\n1     1.0     115.0",
      "choices": [
        "표준화 전: 구매금액, 표준화 후: 방문 횟수",
        "표준화 전: 방문 횟수, 표준화 후: 구매금액",
        "전후 모두 구매금액",
        "전후 모두 방문 횟수"
      ],
      "answer": "표준화 전: 구매금액, 표준화 후: 방문 횟수",
      "explanation": "표준화 전 두 군집의 평균 방문 횟수는 5.0으로 같고 구매금액만 105/125로 다릅니다. 표준화 후에는 평균 구매금액이 115로 같고 방문 횟수가 9.0/1.0으로 다릅니다. 군집 번호(0·1)가 아니라 군집별 평균값을 비교해야 합니다.",
      "concept": "표준화 전: 수치 차이 큰 변수가 거리 지배 / 표준화 후: 동일 척도에서 비교 (노트북 Quiz)",
      "lang": "python",
      "id": "ML.3-6a43ff"
    },
    {
      "type": "fill",
      "prompt": "[노트북 코드] 스케일링 결과를 DataFrame으로 되돌릴 때 고객 번호(cc_num)를 유지하려면 빈칸에 들어갈 인자 이름은?",
      "code": "scaled_df = pd.DataFrame(scaler.fit_transform(customer_agg),\n                         columns=customer_agg.columns,\n                         ____=customer_agg.index)",
      "answer": "index",
      "explanation": "fit_transform()은 넘파이 배열을 반환해 열 이름과 인덱스가 사라집니다. columns=로 열 이름, index=로 고객 번호를 되살려야 이후 군집 결과를 고객과 연결할 수 있습니다.",
      "concept": "fit(): 평균·표준편차 학습 / transform(): 변환 / fit_transform(): 한 번에 (노트북 3)",
      "lang": "python",
      "id": "ML.3-1cc465"
    },
    {
      "type": "mcq",
      "prompt": "[p.23] 엘보우(Elbow) 기법에서 K 후보를 고르는 기준은?",
      "choices": [
        "이너셔 감소 폭이 급격히 작아지는 꺾임점",
        "이너셔가 가장 작은 K",
        "이너셔가 가장 큰 K",
        "이너셔가 0이 되는 K"
      ],
      "answer": "이너셔 감소 폭이 급격히 작아지는 꺾임점",
      "explanation": "K를 늘려도 추가 이득(이너셔 감소)이 급격히 줄어드는 지점이 '더 나눌 가치'가 떨어지는 곳입니다. 꺾임이 불분명한 경우가 많아 실루엣으로 보완합니다.",
      "concept": "엘보우: 감소 폭이 꺾이는 지점 / 실루엣: 응집도·분리도 (p.23, p.37)",
      "lang": "python",
      "id": "ML.3-6c7ac3"
    },
    {
      "type": "mcq",
      "prompt": "[p.25] 점 C(3,4)의 같은 군집 점들과의 평균 거리 a = 1.354, 가장 가까운 다른 군집과의 평균 거리 b = 4.736일 때 실루엣 계수는?",
      "choices": [
        "약 0.714",
        "약 3.382",
        "약 0.286",
        "약 −0.714"
      ],
      "answer": "약 0.714",
      "explanation": "s = (b − a) / max(a, b) = (4.736 − 1.354) / 4.736 ≈ 0.714. 1에 가까우므로 자기 군집에 가깝고 다른 군집과 잘 분리된 점입니다.",
      "concept": "s = (b − a) / max(a, b) — a: 응집도(작을수록 좋음), b: 분리도(클수록 좋음), 범위 −1~1 (p.25)",
      "lang": "python",
      "id": "ML.3-823331"
    },
    {
      "type": "tf",
      "prompt": "[p.25] 실루엣 계수가 음수인 데이터는 자기 군집보다 다른 군집에 더 가까울 가능성이 있다.",
      "answer": true,
      "explanation": "s < 0 이면 a > b, 즉 같은 군집과의 평균 거리가 가장 가까운 다른 군집과의 평균 거리보다 큽니다. 1 근처는 뚜렷한 구분, 0 근처는 군집 경계입니다.",
      "concept": "실루엣: 1 근처 뚜렷한 구분 / 0 근처 경계 / 음수 다른 군집에 더 가까움 (p.25)",
      "lang": "python",
      "id": "ML.3-57b32b"
    },
    {
      "type": "fill",
      "prompt": "[노트북 코드] K별 실루엣 계수를 구하는 코드의 빈칸에 들어갈 함수 이름은?",
      "code": "for k in range(2, 10):\n    k_model = KMeans(n_clusters=k, random_state=100, n_init=10)\n    labels = k_model.fit_predict(customer_features)\n    silhouette.append(____(customer_features, labels))",
      "answer": "silhouette_score",
      "explanation": "sklearn.metrics.silhouette_score(입력 데이터, 군집 번호)는 모든 점의 실루엣 계수 평균을 반환합니다. K=1에서는 정의되지 않아 range(2, 10)부터 계산합니다.",
      "concept": "silhouette_score(X, labels) — 높을수록 응집·분리가 좋은 군집 (노트북 4)",
      "lang": "python",
      "id": "ML.3-c2b1ca"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 고객 데이터의 K별 결과다. 노트북의 최종 K 선택 근거로 가장 적절한 것은?",
      "output": "   K   Inertia  Silhouette Score\n0  2  671.6456            0.3718\n1  3  470.2414            0.3751\n2  4  342.7461            0.4264\n3  5  271.9821            0.3907\n4  6  229.2946            0.4011\n5  7  197.8468            0.3910\n6  8  162.6742            0.3737\n7  9  142.2183            0.3983\nSilhouette Score가 가장 높은 K: 4",
      "choices": [
        "실루엣이 K=4에서 0.4264로 가장 높고, 엘보우·군집 해석 가능성까지 함께 고려해 K=4를 선택",
        "이너셔가 가장 작은 K=9를 선택",
        "실루엣이 가장 낮은 K=2를 선택",
        "K는 항상 3으로 고정"
      ],
      "answer": "실루엣이 K=4에서 0.4264로 가장 높고, 엘보우·군집 해석 가능성까지 함께 고려해 K=4를 선택",
      "explanation": "이너셔는 K=9에서 가장 작지만 K가 커질수록 항상 줄어드므로 기준이 될 수 없습니다. 실루엣은 K=4가 최고(0.4264)이고, 노트북도 '점수뿐 아니라 Elbow와 군집 해석 가능성을 함께 고려'한다고 출력합니다.",
      "concept": "엘보우 = 더 나눌 가치, 실루엣 = 나눈 품질, 해석 = 쓸모 → 셋을 함께 (p.26)",
      "lang": "python",
      "id": "ML.3-606004"
    },
    {
      "type": "mcq",
      "prompt": "[p.26] 엘보우와 실루엣이 서로 다른 K를 가리킬 때 최종 기준은?",
      "choices": [
        "군집의 해석 가능성과 활용 목적",
        "항상 엘보우",
        "항상 더 큰 K",
        "랜덤으로 선택"
      ],
      "answer": "군집의 해석 가능성과 활용 목적",
      "explanation": "지표는 후보를 좁히는 도구이고, 결정은 해석 가능성(군집 특징이 구분되는가)과 활용 목적(마케팅 전략이 중복되지 않는가)까지 포함합니다. K를 바꿔도 핵심 군집이 유지되는지 안정성도 확인합니다.",
      "concept": "최종 K = 지표 두 개 + 해석 가능성 (p.26)",
      "lang": "python",
      "id": "ML.3-6bd188"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드] 다음 코드에서 fit_predict()에 대한 설명으로 옳은 것은?",
      "code": "k_model = KMeans(n_clusters=4, random_state=100, n_init=10)\nlabels = k_model.fit_predict(customer_features)\ncustomer_profile = customer_agg.copy()\ncustomer_profile['label'] = labels",
      "choices": [
        "fit()으로 중심점을 학습하고 predict()로 각 고객의 군집 번호를 받는 것을 한 번에 한다",
        "정답 y를 넣어야 실행된다",
        "이너셔를 반환한다",
        "군집 수를 자동으로 정한다"
      ],
      "answer": "fit()으로 중심점을 학습하고 predict()로 각 고객의 군집 번호를 받는 것을 한 번에 한다",
      "explanation": "fit_predict(X)는 학습 + 배정을 한 번에 해서 0~K−1 label 배열을 반환합니다. 비지도학습이라 y가 필요 없고, 이너셔는 inertia_ 속성으로 봅니다.",
      "concept": "fit(X) · predict(X) · fit_predict(X) · cluster_centers_ · inertia_ (p.43)",
      "lang": "python",
      "id": "ML.3-b544c2"
    },
    {
      "type": "mcq",
      "prompt": "[p.43] k_model.cluster_centers_의 모양(shape)으로 옳은 것은? (K=4, 표준화된 변수 12개: amt + 범주 11개)",
      "choices": [
        "(4, 12)",
        "(12, 4)",
        "(100, 4)",
        "(4,)"
      ],
      "answer": "(4, 12)",
      "explanation": "cluster_centers_는 (K × 변수 수) 배열입니다. 중심점 4개 각각이 12개 변수의 좌표를 가집니다. (100,)은 labels_ 모양(고객 100명)입니다.",
      "concept": "cluster_centers_: (K × 변수 수) 중심점 좌표 / labels_: (데이터 수,) 군집 번호 (p.43)",
      "lang": "python",
      "id": "ML.3-568f22"
    },
    {
      "type": "mcq",
      "prompt": "[p.42] 새 고객 X(표준화 값)와 각 중심점의 거리가 label 0: 0.37, 1: 2.30, 2: 2.62, 3: 1.28일 때 predict(X)의 결과와 동작은?",
      "choices": [
        "0 — 저장된 중심점까지 거리를 계산해 가장 가까운 군집 번호를 반환, 새로 학습하지 않음",
        "2 — 가장 먼 군집을 반환",
        "새 고객을 포함해 다시 학습한 뒤 번호를 반환",
        "3 — 마지막 군집을 반환"
      ],
      "answer": "0 — 저장된 중심점까지 거리를 계산해 가장 가까운 군집 번호를 반환, 새로 학습하지 않음",
      "explanation": "predict()는 fit()으로 저장된 cluster_centers_와 거리만 비교해 최소 거리(0.37)인 label 0을 반환합니다. 중심점은 바뀌지 않습니다.",
      "concept": "predict() = 거리 계산 → 최소 거리 중심점의 label 반환, 새 학습 없음 (p.42)",
      "lang": "python",
      "id": "ML.3-060901"
    },
    {
      "type": "mcq",
      "prompt": "[노트북] 새 고객을 기존 군집에 배정할 때 스케일링 코드로 옳은 것은?",
      "choices": [
        "scaler.transform(new_customer)",
        "scaler.fit_transform(new_customer)",
        "StandardScaler().fit_transform(new_customer)",
        "스케일링 없이 원본 그대로 predict"
      ],
      "answer": "scaler.transform(new_customer)",
      "explanation": "기존 고객으로 학습한 평균·표준편차 기준을 그대로 적용해야 학습된 중심점과 같은 척도에서 비교됩니다. fit_transform은 새 데이터로 기준을 다시 계산해 척도가 달라집니다. 노트북 결과: '새 입력의 군집 번호: 0'.",
      "concept": "새 데이터 = transform만 (fit 금지) → k_model.predict() (노트북 5)",
      "lang": "python",
      "id": "ML.3-b19370"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 군집별 소비 배율 표다. 군집 2에 붙일 페르소나로 가장 적절한 것은?",
      "output": "      여가    식비    교통   식료품  건강·운동    주거  육아·반려    기타  개인관리    쇼핑    여행\n군집\n0   0.48  0.57  0.46  0.49   0.46  0.51   0.54  0.49  0.48  0.50  0.58\n1   2.35  1.95  0.67  2.56   1.60  1.49   1.57  2.30  2.01  2.49  0.58\n2   1.49  1.55  0.50  1.21   1.61  1.93   0.99  0.80  0.95  1.65  5.84\n3   1.03  1.04  1.58  1.02   1.19  1.11   1.24  1.15  1.20  0.95  0.58",
      "choices": [
        "여행·주거 집중형",
        "저소비형",
        "교통 중심 일반소비형",
        "쇼핑·생활 고소비형"
      ],
      "answer": "여행·주거 집중형",
      "explanation": "군집 2는 여행 5.84배, 주거 1.93배, 쇼핑 1.65배로 여행이 압도적입니다. 군집 0은 모든 항목이 1배 미만(저소비형), 군집 1은 식료품 2.56·쇼핑 2.49·여가 2.35(쇼핑·생활 고소비형), 군집 3은 교통 1.58(교통 중심 일반소비형)입니다.",
      "concept": "배율 1.0 = 전체 고객 평균과 동일 / 총소비 수준과 항목별 배율을 함께 보고 명명 (노트북 5)",
      "lang": "python",
      "id": "ML.3-e36093"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 군집 0(고객 36명, 평균 총소비 83,841원, 전체 평균 대비 0.50배)의 '배율 상위 3개'가 여행 0.58·식비 0.57·육아·반려 0.54로 나왔다. 바른 해석은?",
      "choices": [
        "모든 항목이 평균보다 낮은 저소비형이며, 상위 3개도 1배 미만이라 '여행형'이라고 이름 붙이면 안 된다",
        "여행 배율이 가장 높으므로 여행형이다",
        "식비 중심 고객이다",
        "배율이 낮을수록 VIP다"
      ],
      "answer": "모든 항목이 평균보다 낮은 저소비형이며, 상위 3개도 1배 미만이라 '여행형'이라고 이름 붙이면 안 된다",
      "explanation": "상대적으로 높은 항목이라도 전체 평균의 절반 수준이므로 특정 소비에 집중한 고객이라 볼 근거가 없습니다. 노트북 요약도 '전체 평균 초과 항목 없음'입니다. 확인된 특징만 반영해 명명합니다.",
      "concept": "페르소나 명명: 평균·중앙값 → 상대 비교 → 분포 확인 → 확인된 특징만 반영 (p.12, 노트북 5)",
      "lang": "python",
      "id": "ML.3-1d09a2"
    },
    {
      "type": "tf",
      "prompt": "[p.12] 페르소나 이름(예: '여행·주거 집중형')은 K-Means가 학습 과정에서 자동으로 만들어 준다.",
      "answer": false,
      "explanation": "모델은 데이터를 묶고 번호만 붙입니다. 군집별 특징을 요약한 표를 보고 사람이 이름을 붙이며, 데이터에 없는 성향·의도는 추측하지 않습니다.",
      "concept": "모델: 데이터를 묶고 번호 부여 / 사람: 특징 해석과 이름 부여 (p.12)",
      "lang": "python",
      "id": "ML.3-e84d77"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] K=3 예제 모델의 kmeans_model.inertia_가 3090.033237076663으로 나왔다. 이 값만으로 말할 수 있는 것은?",
      "code": "kmeans_model.inertia_",
      "output": "3090.033237076663",
      "choices": [
        "각 데이터와 소속 중심점 사이 거리 제곱의 합이 약 3090이다 (K를 바꿔 비교해야 좋고 나쁨을 판단)",
        "정확도가 30.9%다",
        "군집이 3090개다",
        "실루엣 계수가 0.309다"
      ],
      "answer": "각 데이터와 소속 중심점 사이 거리 제곱의 합이 약 3090이다 (K를 바꿔 비교해야 좋고 나쁨을 판단)",
      "explanation": "이너셔 자체는 단위의 영향을 받는 거리 제곱합이라 한 값만으로 좋고 나쁨을 판단할 수 없습니다. K별로 이너셔를 구해 감소 폭(엘보우)을 비교합니다.",
      "concept": "inertia_ = 거리 제곱합(응집도), 단위 영향·K↑ 항상 감소 (p.14, 노트북 1.2)",
      "lang": "python",
      "id": "ML.3-421568"
    },
    {
      "type": "essay",
      "prompt": "[p.19] K-Means에서 StandardScaler가 필수인 이유를 거리 계산과 연결해 서술하시오.",
      "answer": "K-Means는 유클리드 거리로 가까운 데이터를 같은 군집으로 묶는다. 변수마다 단위가 다르면 금액처럼 숫자 범위가 큰 변수의 차이가 거리 제곱합을 거의 독점해 군집이 그 변수 하나로 결정된다(원본에서 방문 횟수 차이의 기여 0% → 표준화 후 98.7%). StandardScaler로 모든 변수를 평균 0, 표준편차 1로 맞추면 모든 변수가 공정하게 거리 계산에 참여한다.",
      "keywords": [
        "거리",
        "단위|척도",
        "평균 0|평균0",
        "표준편차 1|표준편차1",
        "지배|독점|치우"
      ],
      "explanation": "'거리 기반 → 단위 큰 변수가 지배 → 표준화로 공정하게' 3단 논리.",
      "concept": "거리 기반 모델 = 스케일링 없으면 '단위가 큰 변수 하나'로 군집이 결정됨 (p.19)",
      "lang": "python",
      "id": "ML.3-62e4eb"
    },
    {
      "type": "essay",
      "prompt": "[p.25] 이너셔만으로 K를 정하면 안 되는 이유와, 실루엣 계수가 무엇을 함께 평가하는지 서술하시오.",
      "answer": "이너셔는 각 데이터와 소속 중심점 사이 거리 제곱의 합이라 K가 커질수록 군집이 잘게 나뉘어 항상 줄고, K가 데이터 수와 같으면 0이 된다. 따라서 최솟값을 고르면 의미 없는 큰 K가 선택된다. 실루엣 계수 s=(b−a)/max(a,b)는 같은 군집과의 평균 거리 a(응집도)와 가장 가까운 다른 군집과의 평균 거리 b(분리도)를 함께 평가하며, 1에 가까울수록 좋은 군집이다. 그래서 K는 엘보우(꺾임) 지점과 실루엣 계수, 군집 해석을 함께 보고 정한다.",
      "keywords": [
        "항상 줄|항상 감소|단조 감소",
        "응집",
        "분리",
        "(b − a)|b-a|b−a",
        "엘보우|꺾임"
      ],
      "explanation": "이너셔의 단조 감소 → 실루엣의 두 조건(응집·분리) → 엘보우·해석과 함께.",
      "concept": "K ↑ → 이너셔 항상 감소 / 실루엣 = 응집도 + 분리도 (p.14, p.24~25)",
      "lang": "python",
      "id": "ML.3-a6a0ab"
    },
    {
      "type": "essay",
      "prompt": "[p.34] 고객 거래 데이터를 K-Means에 넣기 전에 get_dummies × amt와 groupby('cc_num').sum()을 하는 이유를 서술하시오.",
      "answer": "원본은 한 행이 거래 1건이라 그대로 군집화하면 같은 고객의 거래가 여러 군집에 흩어진다. 군집 대상은 고객이므로 한 행이 한 고객이 되도록 바꿔야 한다. category는 문자라 거리 계산이 안 되므로 get_dummies로 0/1 열로 바꾸고, 더미에 amt를 곱해 어느 범주에 얼마를 썼는지(범주별 지출액)를 만든 뒤, groupby('cc_num').sum()으로 고객별 총지출을 더해 고객별 소비 벡터를 만든다.",
      "keywords": [
        "거래",
        "고객",
        "문자|범주",
        "지출|금액",
        "흩어"
      ],
      "explanation": "문제 3가지(거래 단위·문자 범주·금액 분리)와 해결 3가지를 짝지어 쓰면 완벽합니다.",
      "concept": "군집 대상 = 고객 → 한 행이 한 고객이 되도록 (p.34~35)",
      "lang": "python",
      "id": "ML.3-8d55e3"
    },
    {
      "type": "essay",
      "prompt": "[p.16] K-Means가 이상치에 민감한 이유를 중심점 계산과 연결해 설명하고, 대응 방법을 두 가지 이상 쓰시오.",
      "answer": "K-Means의 중심점은 군집에 속한 데이터의 평균이라 멀리 떨어진 값 하나에 크게 끌려간다. 예를 들어 100 근처 고객 5명의 중심은 100인데 1000인 VIP 1명이 추가되면 평균이 250으로 2.5배 이동한다(중앙값은 102.5). 대응으로 박스플롯으로 이상치를 확인한 뒤 제거·로그 변환·상한 처리를 하거나, 이상치에 강한 K-Medoids나 노이즈를 분리하는 DBSCAN을 쓴다.",
      "keywords": [
        "평균",
        "250",
        "제거|로그|상한",
        "K-Medoids|DBSCAN"
      ],
      "explanation": "원인(평균) + 수치 예(100→250) + 대응(처리·대안 알고리즘).",
      "concept": "K-Means 한계: 평균을 써서 이상치에 끌려감 → 이상치 처리·K-Medoids (p.16)",
      "lang": "python",
      "id": "ML.3-b3ccb9"
    },
    {
      "type": "code",
      "prompt": "[응용] 군집 3개, random_state=42인 KMeans 모델을 만드세요.",
      "answer": "KMeans(n_clusters=3, random_state=42)",
      "blocks": [
        "KMeans(",
        "n_clusters=3",
        ",",
        "random_state=42",
        ")"
      ],
      "distractors": [
        "n_cluster=3",
        "k=3",
        "n_neighbors=3"
      ],
      "explanation": "군집 수는 n_clusters(복수형 s 주의), 재현용 고정은 random_state입니다. n_neighbors는 KNN의 이웃 수입니다.",
      "concept": "KMeans(n_clusters=K, random_state=…) (p.30)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-530080"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 군집 4개, random_state=100, 초기화를 10번 시도하는 KMeans 모델을 k_model에 저장하세요.",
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
        "n_init=4",
        "max_iter=10",
        "init=10"
      ],
      "explanation": "n_init은 초기 중심점을 바꿔 여러 번 학습한 뒤 최소 이너셔 결과를 고르는 횟수입니다. 노트북 최종 모델 설정입니다.",
      "concept": "n_clusters · random_state · n_init (노트북 5)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-a491ae"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 학습된 k_model로 customer_features의 군집 번호를 '학습과 동시에' 구해 labels에 저장하세요.",
      "answer": "labels = k_model.fit_predict(customer_features)",
      "blocks": [
        "labels =",
        "k_model.fit_predict(",
        "customer_features",
        ")"
      ],
      "distractors": [
        "k_model.fit_transform(",
        "k_model.predict_proba(",
        "labels_ ="
      ],
      "explanation": "fit_predict(X)는 학습과 배정을 한 번에 해서 label 배열을 반환합니다. predict_proba는 KMeans에 없습니다.",
      "concept": "fit_predict(X) = fit + predict (p.43)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-3b6c1e"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] customer를 category 기준으로 더미 변수화하세요. (drop_first 없이)",
      "answer": "pd.get_dummies(customer, columns=['category'])",
      "blocks": [
        "pd.get_dummies(",
        "customer",
        ",",
        "columns=['category']",
        ")"
      ],
      "distractors": [
        "drop_first=True",
        "columns='amt'",
        "pd.dummies("
      ],
      "explanation": "K-Means 실습에서는 범주별 지출액을 모두 만들어야 하므로 drop_first 없이 모든 범주 열을 남깁니다(9주차 LightGBM 실습과 다른 점).",
      "concept": "get_dummies → 더미 × amt → groupby 합계 (p.33)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-875e4a"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] customer_dummy를 고객(cc_num)별로 합계 집계해 customer_agg에 저장하세요.",
      "answer": "customer_agg = customer_dummy.groupby('cc_num').sum()",
      "blocks": [
        "customer_agg =",
        "customer_dummy.groupby(",
        "'cc_num'",
        ")",
        ".sum()"
      ],
      "distractors": [
        ".mean()",
        "groupby('category')",
        ".count()"
      ],
      "explanation": "같은 고객의 거래 행을 묶어(groupby) 범주별 지출을 더하면(sum) 고객 1명 = 1행이 됩니다.",
      "concept": "groupby('cc_num').sum(): 고객별 총 지출 합산 (p.35)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-94f196"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] scaler(StandardScaler)로 customer_agg를 학습과 동시에 변환하는 식을 쓰세요.",
      "answer": "scaler.fit_transform(customer_agg)",
      "blocks": [
        "scaler.fit_transform(",
        "customer_agg",
        ")"
      ],
      "distractors": [
        "scaler.transform_fit(",
        "scaler.fit(customer_agg).predict(",
        "scaler.scale("
      ],
      "explanation": "fit_transform은 평균·표준편차를 계산(fit)하고 그 기준으로 변환(transform)합니다. 새 고객에게는 transform만 씁니다.",
      "concept": "fit_transform(학습 데이터) / transform(새 데이터) (p.36)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-c5cd4c"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] customer_features와 군집 번호 labels로 실루엣 계수를 계산하세요.",
      "answer": "silhouette_score(customer_features, labels)",
      "blocks": [
        "silhouette_score(",
        "customer_features",
        ",",
        "labels",
        ")"
      ],
      "distractors": [
        "labels, customer_features",
        "silhouette(",
        "inertia_("
      ],
      "explanation": "silhouette_score(입력 데이터, 군집 번호) 순서입니다. 순서를 바꾸면 의미가 달라져 오답 처리됩니다.",
      "concept": "silhouette_score(X, labels) (노트북 4)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-686e91"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] 새 고객 new_customer를 기존 scaler 기준으로 변환하세요.",
      "answer": "scaler.transform(new_customer)",
      "blocks": [
        "scaler.transform(",
        "new_customer",
        ")"
      ],
      "distractors": [
        "scaler.fit_transform(",
        "scaler.fit(",
        "StandardScaler("
      ],
      "explanation": "새 데이터에는 transform만 씁니다. fit을 하면 새 고객의 평균·표준편차로 기준이 바뀌어 학습된 중심점과 비교할 수 없습니다.",
      "concept": "새 데이터 = transform → predict (노트북 5)",
      "lang": "python",
      "check": "text",
      "id": "ML.3-135be2"
    }
  ]
};
