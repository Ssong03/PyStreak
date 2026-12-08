// 자동 생성: tools/mlf_gen (python3 tools/mlf_gen/build.py)
// 머신러닝 기말 — 교수님 출제 안내(12/7 녹음) 기준. 수치는 실습 노트북에 저장된 실제 출력
export default {
  "id": "MF.6",
  "chapterId": "MF",
  "title": "⑤ 프로젝트① 자전거 + RandomForest — RMSLE·누수·log1p/expm1·시간대",
  "note": [
    {
      "title": "교수님 말씀",
      "blocks": [
        {
          "type": "tip",
          "text": "🎙️ 교수님 [19:52] 랜덤 포레스트도 데이터셋을 그대로 쓸 거고, 트리 계열이라 빈칸은 어렵지 않을 거고, 대신 RMSLE. RMSE랑 RMSLE를 구분해야 되고, 무슨 의미인지, 어떤 걸 선택하는지, 반영하는 방식이 뭔지. 데이터 누수 개념."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [20:51] casual과 registered라는 변수에서 데이터 누수를 배웠어요. 누수 개념하고 방지하는 방법. RMSLE는 로그라서 log1p, expm1 — 로그는 스무스하게 하는 거고, expm1로 역변환시켜서 원래 데이터를 만들어 테스트에 넣는 거. 랜덤 포레스트에서 중요하게 배웠던 것들이 나올 거예요."
        },
        {
          "type": "tip",
          "text": "🎙️ 교수님 [21:52] 자전거 대여 데이터셋에는 시간대별로 데이터를 정리해서 하는 것도 있었죠."
        },
        {
          "type": "key",
          "text": "RMSE vs RMSLE · 데이터 누수(casual + registered = count) · log1p → expm1 · RandomForest · 시간대별 정리\n빈칸은 적고 개념 서술이 여러 개 (24:07)"
        }
      ]
    },
    {
      "title": "RMSE vs RMSLE",
      "blocks": [
        {
          "type": "table",
          "caption": "강의",
          "headers": [
            "항목",
            "RMSE",
            "RMSLE"
          ],
          "rows": [
            [
              "오차 기준",
              "실제와 예측의 절대 차이 ('몇 대 틀렸나')",
              "로그 변환 후 차이, 비율 중심 ('몇 배 틀렸나')"
            ],
            [
              "큰 값 영향",
              "큰 오차의 영향 매우 큼",
              "로그로 큰 값의 영향 완화"
            ],
            [
              "상대 비율",
              "반영 어려움",
              "반영 가능"
            ],
            [
              "적합",
              "오차 크기 자체가 중요할 때",
              "비율 차이가 중요할 때"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "같은 10 차이도 평가가 다름 (강의)",
          "headers": [
            "실제",
            "예측",
            "RMSE 관점",
            "RMSLE 관점"
          ],
          "rows": [
            [
              "10",
              "20",
              "10 차이",
              "2배 차이 → 크게 봄"
            ],
            [
              "1000",
              "1010",
              "10 차이",
              "1% 차이 → 작게 봄"
            ]
          ]
        },
        {
          "type": "key",
          "text": "자전거 수요는 시간대별 규모 차이가 커서 절대 오차보다 비율 오차를 보는 RMSLE가 적절 (낮을수록 좋음)"
        },
        {
          "type": "p",
          "text": "(보충) 실제 100에 예측 50(과소)이면 0.683, 예측 150(과대)이면 0.402 → 같은 50 차이라도 적게 예측한 쪽을 더 크게 벌한다."
        }
      ]
    },
    {
      "title": "누수 · log1p/expm1",
      "blocks": [
        {
          "type": "code",
          "code": "check = data[['casual', 'registered', 'count']].copy()\ncheck['일치'] = (check['casual'] + check['registered']) == check['count']\nprint('일치 비율:', f\"{check['일치'].mean():.1%}\")",
          "lang": "python"
        },
        {
          "type": "list",
          "items": [
            "누수 = 예측 시점에는 알 수 없는 정보(정답·미래)가 입력에 들어가는 것 → 점수가 실제보다 좋게 나옴",
            "판별 기준: '예측하는 시점에 이 값을 알 수 있는가?' (강의)",
            "casual(비회원) + registered(회원) = count(정답) → 입력에서 제외. Test에도 이 열이 없다",
            "전처리 기준을 Train에서만 fit하는 것도 누수 방지"
          ]
        },
        {
          "type": "code",
          "code": "# 입력에서 누수 변수 제거\ndrop_columns = [\"datetime\", \"casual\", \"registered\", \"count\"]\n\ny_train_log = np.log1p(y_train)                       # 로그로 학습\nrf_model = RandomForestRegressor(n_estimators=250, max_depth=None,\n                                 min_samples_leaf=2, random_state=100, n_jobs=-1)\nrf_model.fit(X_train, y_train_log)\npred = np.expm1(rf_model.predict(X_valid))            # 원래 대여 수로 복원\npred = np.clip(pred, 0, None)                         # 음수 보정\nscore = np.sqrt(mean_squared_log_error(y_valid, pred))  # RMSLE",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "로그 변환 (강의)",
          "headers": [
            "원래 count",
            "log1p(x)",
            "expm1 복원"
          ],
          "rows": [
            [
              "0",
              "0",
              "0"
            ],
            [
              "9",
              "2.30",
              "9"
            ],
            [
              "99",
              "4.61",
              "99"
            ],
            [
              "999",
              "6.91",
              "999"
            ]
          ]
        },
        {
          "type": "list",
          "items": [
            "count는 오른쪽으로 긴 분포 → log1p로 큰 값 간격 압축(스무스) 후 학습",
            "log1p = log(1 + x) → 0도 계산 가능 (log(0)은 불가)",
            "예측값(로그 단위) → expm1로 원래 대여 수 복원 → clip으로 음수 0 처리 → 평가·제출"
          ]
        }
      ]
    },
    {
      "title": "RandomForest · 결과 해석",
      "blocks": [
        {
          "type": "table",
          "caption": "모델 비교 (강의)",
          "headers": [
            "모델",
            "원리",
            "이 문제에서"
          ],
          "rows": [
            [
              "LinearRegression",
              "변수별 계수의 합",
              "hour 계수 하나 → 8시 정점(비선형) 표현 불가"
            ],
            [
              "Ridge",
              "선형 + L2 규제",
              "계수 안정, 비선형은 여전히 약함"
            ],
            [
              "RandomForest",
              "트리 여러 개 평균 (부트스트랩 + 변수 랜덤)",
              "'hour ≤ 8이고 workingday = 1' 같은 조합 포착 · 스케일링 불필요"
            ]
          ]
        },
        {
          "type": "code",
          "code": "               model   RMSLE\n2      Random Forest  0.4425\n1   Ridge Regression  0.5955\n0  Linear Regression  0.5956",
          "lang": "text"
        },
        {
          "type": "code",
          "code": "               Model  Train RMSLE  Valid RMSLE     Gap\n0  Linear Regression       0.5738       0.5956  0.0218\n1   Ridge Regression       0.5738       0.5955  0.0217\n2      Random Forest       0.2233       0.4425  0.2193",
          "lang": "text"
        },
        {
          "type": "table",
          "caption": "실습 Quiz 결과 (검증 RMSLE)",
          "headers": [
            "실험",
            "기준",
            "결과",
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
              "너무 얕으면 패턴을 못 배움(과소적합)"
            ],
            [
              "rush_hour 추가",
              "0.4425",
              "0.4195",
              "EDA 출퇴근 패턴을 피처로 → 개선"
            ],
            [
              "시간 순서 분할 (앞 80% 학습)",
              "무작위 0.4425",
              "0.5592",
              "미래 예측은 더 어려움 → 현실적인 평가"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "강의 슬라이드의 RF RMSLE는 0.32, 실습은 0.4425 — 실습값 기준으로 해석"
        }
      ]
    },
    {
      "title": "시간대별 정리",
      "blocks": [
        {
          "type": "code",
          "code": "result[\"hour\"]    = result[\"datetime\"].dt.hour\nresult[\"weekday\"] = result[\"datetime\"].dt.weekday\nresult[\"is_weekend\"] = (result[\"weekday\"] >= 5).astype(int)\n\nhour_mean = data_fe.groupby('hour', as_index=False)['count'].mean()          # 시간대별 평균\nworking_hour = data_fe.groupby(['workingday', 'hour'])['count'].mean().unstack(0)\n\nrush_hours = [7, 8, 9, 17, 18, 19]\nX_q3['rush_hour'] = (data_fe['hour'].isin(rush_hours) & (data_fe['workingday'] == 1)).astype(int)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "EDA 발견 → 피처 (실습)",
          "headers": [
            "발견",
            "피처"
          ],
          "rows": [
            [
              "출퇴근 8시·17~18시 피크, 새벽 감소",
              "hour"
            ],
            [
              "근무일은 출퇴근, 비근무일은 낮 시간대 집중",
              "workingday × hour"
            ],
            [
              "평일 8시·17~18시, 주말 12~16시",
              "weekday · is_weekend"
            ],
            [
              "근무일 출퇴근 시간 집중",
              "rush_hour → RMSLE 0.4425 → 0.4195"
            ]
          ]
        }
      ]
    },
    {
      "title": "보강① RandomForest vs XGBoost·LightGBM (배깅 vs 부스팅)",
      "blocks": [
        {
          "type": "p",
          "text": "Level-wise/Leaf-wise는 트리 '한 그루'를 키우는 순서, 배깅/부스팅은 트리 '여러 그루'를 합치는 방식이다. RF와 XGBoost의 진짜 차이는 후자."
        },
        {
          "type": "table",
          "caption": "비교",
          "headers": [
            "",
            "RandomForest (배깅)",
            "XGBoost·LightGBM (부스팅)"
          ],
          "rows": [
            [
              "트리 만드는 순서",
              "서로 독립 · 병렬",
              "순차 — 앞 트리 오차를 다음 트리가 보정"
            ],
            [
              "데이터",
              "트리마다 부트스트랩 샘플 + 변수 일부 무작위",
              "전체 데이터 (기울기를 맞춤)"
            ],
            [
              "개별 트리",
              "깊고 복잡 (분산이 큰 트리)",
              "얕고 단순"
            ],
            [
              "최종 예측",
              "평균(회귀)·다수결(분류)",
              "학습률 × 각 트리 출력의 합"
            ],
            [
              "줄이는 것",
              "분산 (과적합 완화)",
              "편향 (오차를 계속 줄임)"
            ],
            [
              "트리 수 ↑",
              "과적합이 잘 안 생김",
              "learning_rate와 함께 조절, 과하면 과적합"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "비유: RF = 학생 100명이 각자 풀고 답을 평균 / 부스팅 = 한 학생이 푼 뒤 틀린 문제만 다음 학생이 보완하는 릴레이."
        }
      ]
    },
    {
      "title": "보강② RMSLE는 과소예측을 더 크게 벌한다",
      "blocks": [
        {
          "type": "code",
          "code": "import numpy as np\nfor pred in (50, 150):                    # 실제 100\n    print(pred, round(abs(np.log1p(pred) - np.log1p(100)), 3))\n# 50  0.683  ← 50 적게 예측\n# 150 0.402  ← 50 많게 예측",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "같은 50 차이라도 로그 비율로 보면 적게 예측한 쪽의 오차가 더 크다. 큰 값의 절대 오차는 로그로 눌러 주고, '몇 배 틀렸나'를 본다."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[교수님 20:51] 누수 변수 중 '비회원 대여 건수' 열 이름은?",
      "code": "drop_columns = [\"datetime\", \"____\", \"registered\", \"count\"]",
      "answer": "casual",
      "explanation": "casual(비회원) + registered(회원) = count(정답). 둘을 입력에 넣으면 정답을 알려 주는 셈이라 제거합니다.",
      "concept": "casual = 비회원 대여 수",
      "lang": "python",
      "id": "MF.6-3ee840"
    },
    {
      "type": "fill",
      "prompt": "[교수님 20:51] 누수 변수 중 '회원 대여 건수' 열 이름은?",
      "code": "drop_columns = [\"datetime\", \"casual\", \"____\", \"count\"]",
      "answer": "registered",
      "explanation": "registered는 회원 대여 건수입니다. 예측 시점에는 알 수 없고 Test에도 없는 열입니다.",
      "concept": "registered = 회원 대여 수",
      "lang": "python",
      "id": "MF.6-49fc6a"
    },
    {
      "type": "fill",
      "prompt": "[교수님 20:51] count를 로그로 바꿔 학습할 때 쓰는 numpy 함수는?",
      "code": "y_train_log = np.____(y_train)",
      "answer": "log1p",
      "explanation": "log1p(x) = log(1 + x). count에 0이 있어도 계산되고, 긴 오른쪽 꼬리를 완만하게 만듭니다.",
      "concept": "학습 = log1p",
      "lang": "python",
      "id": "MF.6-635e1c"
    },
    {
      "type": "fill",
      "prompt": "[교수님 20:51] 로그 단위 예측값을 원래 대여 수로 되돌리는 numpy 함수는?",
      "code": "pred_log = rf_model.predict(X_valid)\npred = np.____(pred_log)",
      "answer": "expm1",
      "explanation": "expm1(x) = eˣ − 1로 log1p의 역변환입니다. 원래 단위로 되돌려야 RMSLE를 계산하고 제출할 수 있습니다.",
      "concept": "복원 = expm1",
      "lang": "python",
      "id": "MF.6-ed9fe7"
    },
    {
      "type": "fill",
      "prompt": "[실습] 복원한 예측값에서 음수를 0으로 바꾸는 numpy 함수는?",
      "code": "pred = np.____(pred, 0, None)",
      "answer": "clip",
      "explanation": "대여 수는 음수일 수 없고, RMSLE 계산(log)도 음수에서 문제가 생겨 0 아래를 잘라냅니다.",
      "concept": "np.clip(pred, 0, None)",
      "lang": "python",
      "id": "MF.6-6e5516"
    },
    {
      "type": "fill",
      "prompt": "[교수님 21:52] datetime에서 시간(0~23)을 뽑는 속성은?",
      "code": "result[\"hour\"] = result[\"datetime\"].dt.____",
      "answer": "hour",
      "explanation": ".dt.hour로 시간대 피처를 만들어 시간대별 수요 패턴을 학습합니다.",
      "concept": "시간대 피처 = .dt.hour",
      "lang": "python",
      "id": "MF.6-d104f6"
    },
    {
      "type": "fill",
      "prompt": "[실습 Quiz 3] hour가 출퇴근 시간 목록에 들어 있는지 확인하는 메서드는?",
      "code": "rush_hours = [7, 8, 9, 17, 18, 19]\nX_q3['rush_hour'] = (data_fe['hour'].____(rush_hours) & (data_fe['workingday'] == 1)).astype(int)",
      "answer": "isin",
      "explanation": "isin(목록)은 값이 목록에 있으면 True. 근무일이면서 출퇴근 시간이면 1인 rush_hour 피처가 됩니다.",
      "concept": "Series.isin(list)",
      "lang": "python",
      "id": "MF.6-8702e5"
    },
    {
      "type": "fill",
      "prompt": "[실습] RandomForest에서 만들 트리 개수를 정하는 파라미터는?",
      "code": "rf_model = RandomForestRegressor(____=250, max_depth=None, min_samples_leaf=2, random_state=100)",
      "answer": "n_estimators",
      "explanation": "LightGBM과 같은 이름입니다. RF는 이 트리들의 예측을 평균합니다.",
      "concept": "n_estimators = 트리 개수",
      "lang": "python",
      "id": "MF.6-7f9179"
    },
    {
      "type": "mcq",
      "prompt": "[강의] 실제 10·예측 20과 실제 1000·예측 1010을 비교할 때 옳은 것은?",
      "choices": [
        "RMSE로는 둘 다 10 차이지만, RMSLE는 앞쪽(2배 차이)을 크게, 뒤쪽(1% 차이)을 작게 본다",
        "RMSLE로도 둘 다 똑같이 10 차이다",
        "RMSE가 앞쪽을 더 크게 본다",
        "RMSLE는 뒤쪽을 더 크게 본다"
      ],
      "answer": "RMSE로는 둘 다 10 차이지만, RMSLE는 앞쪽(2배 차이)을 크게, 뒤쪽(1% 차이)을 작게 본다",
      "explanation": "RMSE는 '몇 대 틀렸나', RMSLE는 '몇 배 틀렸나'를 봅니다(강의).",
      "concept": "RMSE 절대 / RMSLE 비율",
      "lang": "python",
      "id": "MF.6-48e5fc"
    },
    {
      "type": "mcq",
      "prompt": "[교수님 19:52] 자전거 수요 예측에서 RMSLE를 쓰는 이유로 가장 알맞은 것은?",
      "choices": [
        "시간대별 대여량 규모 차이가 커서, 절대 오차보다 비율 오차로 작은 수요와 큰 수요를 공정하게 비교하려고",
        "RMSLE가 항상 RMSE보다 작게 나와서",
        "분류 문제라서",
        "음수 예측을 허용하려고"
      ],
      "answer": "시간대별 대여량 규모 차이가 커서, 절대 오차보다 비율 오차로 작은 수요와 큰 수요를 공정하게 비교하려고",
      "explanation": "RMSE로 보면 큰 수요 구간의 오차가 점수를 지배합니다. 로그 차이를 보면 큰 값의 영향이 완화되고 비율이 반영됩니다(강의).",
      "concept": "규모 차이 큼 → RMSLE",
      "lang": "python",
      "id": "MF.6-b7423e"
    },
    {
      "type": "tf",
      "prompt": "[강의] RMSLE는 높을수록 좋은 모델이다.",
      "answer": false,
      "explanation": "오차 지표라 낮을수록 좋습니다. 실습 RF 0.4425 < 선형 0.5956.",
      "concept": "RMSLE ↓ = 좋음",
      "lang": "python",
      "id": "MF.6-6433f3"
    },
    {
      "type": "mcq",
      "prompt": "[강의] 어떤 열이 데이터 누수인지 판별하는 기준은?",
      "choices": [
        "예측하는 시점에 그 값을 알 수 있는가",
        "정답과 상관이 높은가",
        "결측이 없는가",
        "숫자형인가"
      ],
      "answer": "예측하는 시점에 그 값을 알 수 있는가",
      "explanation": "날씨·시간은 예보로 미리 알 수 있지만 casual·registered는 대여가 끝나야 알 수 있습니다. 알 수 없는 값이 입력에 있으면 누수입니다(강의).",
      "concept": "누수 판별 = 예측 시점에 아는 값인가",
      "lang": "python",
      "id": "MF.6-a24650"
    },
    {
      "type": "mcq",
      "prompt": "[실습 3절] 다음 확인 코드의 일치 비율이 100.0%로 나왔다. 올바른 결론은?",
      "code": "check['일치'] = (check['casual'] + check['registered']) == check['count']\nprint('일치 비율:', f\"{check['일치'].mean():.1%}\")",
      "output": "일치 비율: 100.0%",
      "choices": [
        "casual + registered가 count와 항상 같으므로 두 열을 입력에 넣으면 정답을 알려 주는 누수 → 제거한다",
        "두 열이 정답과 같으니 가장 좋은 피처다",
        "count를 지우고 casual만 예측한다",
        "누수와 상관없다"
      ],
      "answer": "casual + registered가 count와 항상 같으므로 두 열을 입력에 넣으면 정답을 알려 주는 누수 → 제거한다",
      "explanation": "점수는 거의 완벽하게 나오겠지만 실제 예측 시점에는 이 값을 알 수 없어 쓸 수 없는 모델이 됩니다.",
      "concept": "casual + registered = count → 누수",
      "lang": "python",
      "id": "MF.6-ce50f3"
    },
    {
      "type": "mcq",
      "prompt": "[강의] log 대신 log1p를 쓰는 이유는?",
      "choices": [
        "count에 0이 있으면 log(0)을 계산할 수 없는데, log1p(0) = 0이라 처리할 수 있다",
        "log1p가 더 큰 값을 만들어서",
        "역변환이 필요 없어서",
        "속도가 빨라서"
      ],
      "answer": "count에 0이 있으면 log(0)을 계산할 수 없는데, log1p(0) = 0이라 처리할 수 있다",
      "explanation": "log1p(x) = log(1 + x). 역변환은 expm1(x) = eˣ − 1입니다.",
      "concept": "log1p = 0 처리 가능",
      "lang": "python",
      "id": "MF.6-9da8d3"
    },
    {
      "type": "mcq",
      "prompt": "[실습 실행 결과] 세 모델의 검증 RMSLE다. RandomForest가 가장 좋았던 이유는?",
      "output": "               model   RMSLE\n2      Random Forest  0.4425\n1   Ridge Regression  0.5955\n0  Linear Regression  0.5956",
      "choices": [
        "'hour ≤ 8이고 workingday = 1' 같은 조건 분할로 출퇴근 정점(비선형 조합)을 잡을 수 있어서",
        "트리가 스케일링을 꼭 필요로 해서",
        "선형회귀보다 계수가 커서",
        "데이터 누수가 있어서"
      ],
      "answer": "'hour ≤ 8이고 workingday = 1' 같은 조건 분할로 출퇴근 정점(비선형 조합)을 잡을 수 있어서",
      "explanation": "선형회귀는 hour 계수 하나로 직선만 그려 8시 정점을 표현하지 못합니다. Ridge는 계수 안정화뿐이라 0.0001만 줄었습니다.",
      "concept": "RF = 조건 조합(비선형) 포착",
      "lang": "python",
      "id": "MF.6-cc617e"
    },
    {
      "type": "mcq",
      "prompt": "[실습 13절] Train·Valid RMSLE 비교 결과다. 옳은 해석은?",
      "output": "               Model  Train RMSLE  Valid RMSLE     Gap\n0  Linear Regression       0.5738       0.5956  0.0218\n1   Ridge Regression       0.5738       0.5955  0.0217\n2      Random Forest       0.2233       0.4425  0.2193",
      "choices": [
        "RF는 검증 오차가 가장 낮지만 Train과의 차이(0.2193)가 커서 과적합 경향이 있다",
        "RF는 과소적합이다",
        "선형회귀가 가장 좋은 모델이다",
        "차이는 성능과 무관하다"
      ],
      "answer": "RF는 검증 오차가 가장 낮지만 Train과의 차이(0.2193)가 커서 과적합 경향이 있다",
      "explanation": "같은 지표로 Train과 Valid를 비교해 차이가 크면 학습 데이터에 과하게 맞춘 것입니다. 선형은 차이 0.0218로 작지만 오차 자체가 큽니다.",
      "concept": "과적합 = Train−Valid 차이",
      "lang": "python",
      "id": "MF.6-e89210"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 2] RF max_depth를 4, 8로 제한한 결과(기준 None 0.4425)다. 옳은 해석은?",
      "output": "   max_depth   RMSLE\n0          4  0.9753\n1          8  0.6745",
      "choices": [
        "너무 얕은 트리는 시간·조건 조합 패턴을 충분히 배우지 못해 오차가 커졌다 (과소적합)",
        "깊이를 줄이면 항상 좋아진다",
        "max_depth는 RMSLE와 무관하다",
        "8이 None보다 좋다"
      ],
      "answer": "너무 얕은 트리는 시간·조건 조합 패턴을 충분히 배우지 못해 오차가 커졌다 (과소적합)",
      "explanation": "4: 0.9753, 8: 0.6745, None: 0.4425. 깊을수록 복잡한 패턴이 가능하지만 과적합에도 주의해 검증 RMSLE로 균형점을 찾습니다.",
      "concept": "max_depth ↓ → 단순 → 과소적합 위험",
      "lang": "python",
      "id": "MF.6-6e79e4"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 3] rush_hour 피처를 추가한 결과다. 옳은 해석은?",
      "output": "              설정   RMSLE\n0  rush_hour 미추가  0.4425\n1   rush_hour 추가  0.4195",
      "choices": [
        "EDA에서 찾은 근무일 출퇴근 집중 패턴을 피처로 만들어 RMSLE가 0.4425 → 0.4195로 줄었다",
        "피처를 추가하면 항상 나빠진다",
        "rush_hour는 누수 변수다",
        "변화가 없다"
      ],
      "answer": "EDA에서 찾은 근무일 출퇴근 집중 패턴을 피처로 만들어 RMSLE가 0.4425 → 0.4195로 줄었다",
      "explanation": "시간대별 정리(EDA) → 피처 → 검증 RMSLE로 효과 확인. 교수님이 말한 '시간대별로 데이터를 정리'한 결과입니다.",
      "concept": "시간대 EDA → rush_hour → 개선",
      "lang": "python",
      "id": "MF.6-0100fb"
    },
    {
      "type": "mcq",
      "prompt": "[실습 Quiz 4] 날짜순으로 앞 80%를 학습, 뒤 20%를 검증하자 RMSLE가 0.5592(무작위 0.4425)였다. 옳은 해석은?",
      "choices": [
        "무작위 분할은 비슷한 시점 데이터가 학습에 섞여 낙관적이고, 시간 순서 검증이 실제 미래 예측에 더 가까운 평가다",
        "시간 순서 분할이 잘못된 방법이다",
        "모델이 더 나빠졌으니 버려야 한다",
        "두 값은 비교할 수 없다"
      ],
      "answer": "무작위 분할은 비슷한 시점 데이터가 학습에 섞여 낙관적이고, 시간 순서 검증이 실제 미래 예측에 더 가까운 평가다",
      "explanation": "수요 예측은 과거로 학습해 미래를 맞히는 문제라 검증도 그 상황을 재현해야 합니다.",
      "concept": "시간 데이터 = 시간 순서 검증",
      "lang": "python",
      "id": "MF.6-3dce6d"
    },
    {
      "type": "essay",
      "prompt": "[교수님 19:52] RMSE와 RMSLE의 차이를 쓰고, 자전거 수요 예측에서 RMSLE를 선택한 이유와 반영 방식을 서술하시오.",
      "answer": "RMSE는 실제와 예측의 절대 차이를 제곱 평균해 '몇 대 틀렸나'를 보며 큰 값의 오차 영향이 크다. RMSLE는 log1p로 변환한 값의 차이를 보므로 '몇 배 틀렸나', 즉 비율 오차를 본다(실제 10·예측 20은 크게, 실제 1000·예측 1010은 작게 평가). 자전거 대여량은 시간대별 규모 차이가 커서 큰 수요 구간만 점수를 지배하지 않도록 RMSLE를 쓴다. 반영 방식: 목표값을 log1p로 바꿔 학습하고, 예측값을 expm1로 복원한 뒤 RMSLE를 계산한다. 낮을수록 좋다.",
      "keywords": [
        "절대 차이|몇 대",
        "비율|몇 배|로그",
        "규모 차이|시간대",
        "log1p|expm1"
      ],
      "explanation": "교수님: 'RMSE랑 RMSLE를 구분해야 되고, 무슨 의미인지, 어떤 걸 선택하는지, 반영하는 방식'(19:52).",
      "concept": "RMSE vs RMSLE",
      "lang": "python",
      "id": "MF.6-8b62fc"
    },
    {
      "type": "essay",
      "prompt": "[교수님 20:51] 데이터 누수의 개념을 쓰고, 자전거 프로젝트의 사례와 방지 방법을 서술하시오.",
      "answer": "데이터 누수는 예측 시점에는 알 수 없는 정보(정답이나 미래 정보)가 학습 입력이나 전처리 기준에 들어가는 것이다. 검증 점수는 좋게 나오지만 실제로는 쓸 수 없다. 자전거 데이터에서 casual(비회원)과 registered(회원)를 더하면 정답 count와 100% 같아서, 두 열을 입력에 넣으면 정답을 알려 주는 누수가 된다. 판별 기준은 '예측 시점에 이 값을 알 수 있는가'이며, 방지하려면 casual·registered·count를 입력에서 제거한다. 전처리 기준을 Train에서만 fit하는 것도 누수 방지다.",
      "keywords": [
        "예측 시점|알 수 없는",
        "casual|registered",
        "count|정답",
        "제거"
      ],
      "explanation": "교수님: '데이터 누수에 대한 개념하고 방지하는 방법'(20:51).",
      "concept": "누수 = 개념 + 사례 + 방지",
      "lang": "python",
      "id": "MF.6-89b2ae"
    },
    {
      "type": "essay",
      "prompt": "[교수님 20:51] log1p와 expm1을 쓰는 이유와 학습~제출 흐름을 서술하시오.",
      "answer": "count는 작은 값에 몰리고 큰 값이 드문 오른쪽으로 긴 분포라, log1p로 큰 값 간격을 압축해 분포를 완만하게(스무스하게) 만든 뒤 학습한다. 이는 RMSLE의 로그 오차 방식과도 맞고, log1p는 0도 계산할 수 있다. 흐름: y_log = log1p(y)로 학습 → predict로 로그 단위 예측 → expm1로 원래 대여 수로 역변환 → 음수는 clip으로 0 처리 → RMSLE 평가 및 테스트 예측·제출.",
      "keywords": [
        "긴 분포|치우친",
        "log1p|압축",
        "expm1|역변환|복원",
        "0"
      ],
      "explanation": "교수님: '로그로 스무스하게 하고, expm1로 역변환시켜서 정상 데이터를 만들어 테스트 데이터에 넣는 것'(20:51).",
      "concept": "log1p → 학습 → expm1",
      "lang": "python",
      "id": "MF.6-b3dc85"
    },
    {
      "type": "essay",
      "prompt": "[교수님 20:51] RandomForest의 원리를 쓰고, 이 문제에서 선형회귀보다 좋았던 이유를 서술하시오.",
      "answer": "RandomForest는 부트스트랩 샘플과 무작위로 고른 변수로 여러 결정트리를 만들고, 그 예측을 평균(회귀)하는 배깅 앙상블이다. 트리는 'hour ≤ 8이고 workingday = 1' 같은 조건 분할로 출퇴근 정점 같은 비선형 조합을 포착할 수 있고 스케일링도 필요 없다. 선형회귀는 hour 계수 하나로 직선만 그려 8시 정점을 표현하지 못한다. 그래서 검증 RMSLE가 0.5956에서 0.4425로 낮아졌다. 다만 Train과 차이가 커서 과적합 경향을 함께 확인한다.",
      "keywords": [
        "여러 트리|평균|배깅",
        "부트스트랩|변수 랜덤",
        "조건 조합|비선형",
        "0.4425"
      ],
      "explanation": "교수님: '랜덤 포레스트에서 중요하게 배웠던 녀석들이 시험에 나올 거예요'(20:51).",
      "concept": "RF = 배깅 + 조건 조합",
      "lang": "python",
      "id": "MF.6-6122dd"
    },
    {
      "type": "predict",
      "prompt": "[보강 계산] 다음 코드의 출력은? (실제 대여 수 100, 예측 50 / 150의 로그 오차)",
      "code": "import numpy as np\nfor pred in (50, 150):\n    print(pred, round(abs(np.log1p(pred) - np.log1p(100)), 3))",
      "output": "50 0.683\n150 0.402",
      "choices": [
        "50 0.683\n150 0.402",
        "50 0.402\n150 0.683",
        "50 50\n150 50",
        "50 0.5\n150 0.5"
      ],
      "answer": "50 0.683\n150 0.402",
      "explanation": "같은 50만큼 틀려도 로그 스케일에서는 적게 예측한 쪽(0.683)이 많게 예측한 쪽(0.402)보다 오차가 큽니다. RMSLE는 비율 차이를 보며 과소예측을 더 크게 벌합니다.",
      "concept": "RMSLE = 로그 오차(비율), 과소예측에 더 민감",
      "lang": "python",
      "id": "MF.6-fdcb5f"
    },
    {
      "type": "predict",
      "prompt": "[강의] 다음 코드의 출력은? (log1p로 변환했다가 expm1로 복원)",
      "code": "import numpy as np\ny = np.array([0, 9, 99])\ny_log = np.log1p(y)\nprint([round(float(v), 2) for v in y_log])\nprint([round(float(v)) for v in np.expm1(y_log)])",
      "output": "[0.0, 2.3, 4.61]\n[0, 9, 99]",
      "choices": [
        "[0.0, 2.3, 4.61]\n[0, 9, 99]",
        "[0.0, 2.3, 4.61]\n[0.0, 2.3, 4.61]",
        "[0, 9, 99]\n[0.0, 2.3, 4.61]",
        "[1.0, 2.3, 4.6]\n[1, 10, 100]"
      ],
      "answer": "[0.0, 2.3, 4.61]\n[0, 9, 99]",
      "explanation": "log1p(x) = log(1+x)라 0도 계산되고(0 → 0), 큰 값은 압축됩니다(99 → 4.61). expm1(x) = eˣ − 1은 그 역변환이라 원래 대여 수(0, 9, 99)로 정확히 복원됩니다.",
      "concept": "log1p로 학습 → expm1로 복원",
      "lang": "python",
      "id": "MF.6-a435c5"
    },
    {
      "type": "mcq",
      "prompt": "[보강] RandomForest와 XGBoost의 가장 본질적인 차이는?",
      "choices": [
        "RF는 트리를 독립적으로 만들어 평균(배깅)하고, XGBoost는 앞 트리의 오차를 다음 트리가 보정하며 순차로 쌓는다(부스팅)",
        "RF는 지도학습, XGBoost는 비지도학습이다",
        "RF는 트리를 쓰지 않는다",
        "XGBoost는 트리를 한 그루만 쓴다"
      ],
      "answer": "RF는 트리를 독립적으로 만들어 평균(배깅)하고, XGBoost는 앞 트리의 오차를 다음 트리가 보정하며 순차로 쌓는다(부스팅)",
      "explanation": "Level-wise/Leaf-wise는 트리 한 그루를 키우는 순서이고, 배깅/부스팅은 여러 트리를 합치는 방식입니다. RF는 분산을 줄이고, 부스팅은 편향을 줄입니다.",
      "concept": "배깅(독립·평균) vs 부스팅(순차·보정)",
      "lang": "python",
      "id": "MF.6-29fe13"
    },
    {
      "type": "tf",
      "prompt": "[강의] RandomForest는 앞 트리가 틀린 부분을 다음 트리가 순차적으로 보완하는 모델이다.",
      "answer": false,
      "explanation": "그건 부스팅(XGBoost·LightGBM)입니다. RandomForest는 트리를 서로 독립적으로, 부트스트랩 샘플과 무작위 변수로 만들어 평균(회귀)·다수결(분류)합니다.",
      "concept": "RF = 배깅(독립)",
      "lang": "python",
      "id": "MF.6-b45bbd"
    },
    {
      "type": "mcq",
      "prompt": "[보강] RandomForest의 n_estimators를 늘렸을 때의 일반적인 효과는?",
      "choices": [
        "트리 평균이 안정돼 성능이 안정적으로 좋아지지만 이득은 점점 작아지고, 학습 시간은 늘어난다 (과적합이 잘 생기지 않는다)",
        "반드시 과적합된다",
        "트리가 한 그루로 합쳐진다",
        "학습률이 커진다"
      ],
      "answer": "트리 평균이 안정돼 성능이 안정적으로 좋아지지만 이득은 점점 작아지고, 학습 시간은 늘어난다 (과적합이 잘 생기지 않는다)",
      "explanation": "배깅은 독립적인 트리를 더 많이 평균할수록 분산이 줄어듭니다. 부스팅의 n_estimators와 달리 많이 늘려도 과적합이 잘 생기지 않지만 개선 폭은 포화됩니다.",
      "concept": "RF 트리 수 ↑ = 안정 ↑, 이득 포화",
      "lang": "python",
      "id": "MF.6-56e936"
    },
    {
      "type": "mcq",
      "prompt": "[보강] RandomForest에서 min_samples_leaf를 키우면?",
      "choices": [
        "리프에 최소 샘플 수가 필요해져 작은 리프가 사라지고 과적합이 줄어든다 (너무 크면 과소적합)",
        "트리 개수가 늘어난다",
        "학습률이 커진다",
        "로그 변환이 적용된다"
      ],
      "answer": "리프에 최소 샘플 수가 필요해져 작은 리프가 사라지고 과적합이 줄어든다 (너무 크면 과소적합)",
      "explanation": "LightGBM의 min_child_samples와 같은 역할입니다. 작은 데이터 조각에 맞춘 복잡한 분할을 막아 일반화를 돕습니다.",
      "concept": "min_samples_leaf ↑ → 과적합 억제",
      "lang": "python",
      "id": "MF.6-0e2803"
    },
    {
      "type": "mcq",
      "prompt": "[강의] 트리 계열 모델(RandomForest 등)에 스케일링이 필요 없는 이유는?",
      "choices": [
        "분할이 값의 크기가 아니라 '어느 값보다 큰가'라는 순서 기준이라 단위 변환에 영향을 받지 않기 때문",
        "트리는 문자만 쓰기 때문",
        "거리를 계산하기 때문",
        "항상 로그 변환을 쓰기 때문"
      ],
      "answer": "분할이 값의 크기가 아니라 '어느 값보다 큰가'라는 순서 기준이라 단위 변환에 영향을 받지 않기 때문",
      "explanation": "거리 기반(K-Means)이나 분산 기반(PCA)과 달리 트리는 임계값 분할이라 단위가 달라도 같은 분할이 만들어집니다.",
      "concept": "트리 = 순서 기반 → 스케일링 불필요",
      "lang": "python",
      "id": "MF.6-9e96da"
    },
    {
      "type": "essay",
      "prompt": "[교수님 19:52] RandomForest와 XGBoost·LightGBM의 차이를 배깅·부스팅 관점에서 서술하시오.",
      "answer": "RandomForest는 배깅 모델로, 부트스트랩 샘플과 무작위 변수로 서로 다른 깊은 트리를 독립적으로 만들고 그 결과를 평균(회귀)하거나 다수결(분류)해 분산을 줄인다. XGBoost와 LightGBM은 부스팅 모델로, 얕은 트리를 순서대로 만들며 앞 트리가 남긴 오차(기울기)를 다음 트리가 보완하고 학습률을 곱해 누적해 편향을 줄인다. 따라서 RF는 트리를 병렬로 만들 수 있고 트리 수를 늘려도 과적합이 잘 안 생기는 반면, 부스팅은 순차적이라 학습률·트리 수를 함께 조절해야 하고 과하면 과적합한다. 트리를 키우는 순서(Level-wise vs Leaf-wise)는 별개의 차이다.",
      "keywords": [
        "배깅|독립",
        "부스팅|순차",
        "평균|다수결",
        "오차|보완",
        "분산|편향"
      ],
      "explanation": "교수님이 'LightGBM·XGBoost에서 썼던 트리 계열인 랜덤 포레스트'라고 연결해서 말했습니다(19:52).",
      "concept": "RF 독립·평균 / 부스팅 순차·보정",
      "lang": "python",
      "id": "MF.6-d9c03a"
    },
    {
      "type": "code",
      "prompt": "학습용 목표값을 log1p로 변환해 y_train_log에 저장하는 한 줄을 입력하시오.",
      "answer": "y_train_log = np.log1p(y_train)",
      "blocks": [
        "y_train_log =",
        "np.log1p(",
        "y_train",
        ")"
      ],
      "distractors": [
        "np.log(",
        "np.expm1(",
        "y_valid"
      ],
      "explanation": "count의 0을 처리하려면 log가 아니라 log1p입니다.",
      "concept": "np.log1p(y_train)",
      "lang": "python",
      "check": "text",
      "id": "MF.6-3deb14"
    },
    {
      "type": "code",
      "prompt": "모델 예측을 원래 대여 수로 복원해 pred에 저장하는 한 줄을 입력하시오. (모델 model, 입력 X_valid)",
      "answer": "pred = np.expm1(model.predict(X_valid))",
      "blocks": [
        "pred =",
        "np.expm1(",
        "model.predict(X_valid)",
        ")"
      ],
      "distractors": [
        "np.log1p(",
        "np.exp(",
        "model.predict(X_train)"
      ],
      "explanation": "로그 단위로 학습한 모델의 예측은 expm1로 되돌립니다.",
      "concept": "np.expm1(model.predict(X))",
      "lang": "python",
      "check": "text",
      "id": "MF.6-8578aa"
    }
  ]
};
