// 자동 생성: tools/ml_gen (python3 tools/ml_gen/build.py)
// 문제의 실행 결과·수치는 자료 노트북(.ipynb)에 저장된 실제 출력 기준
export default {
  "id": "ML.6",
  "chapterId": "ML",
  "title": "13주차 프로젝트① — 문제 정의·누수·EDA·피처 구성",
  "note": [
    {
      "title": "문제 정의와 데이터",
      "blocks": [
        {
          "type": "p",
          "text": "과거 2년(2011~2012) 시간별 대여 기록과 날씨로 시간당 총 대여량 count를 예측하는 회귀 문제. 평가 지표 RMSLE (낮을수록 우수) (p.3, p.5)."
        },
        {
          "type": "table",
          "caption": "데이터 파일 (p.3, p.7, p.10)",
          "headers": [
            "파일",
            "기간·크기",
            "정답 count"
          ],
          "rows": [
            [
              "train.csv",
              "매월 1~19일 · 10,886행 × 12열",
              "있음 → 학습·내부 검증"
            ],
            [
              "test.csv",
              "매월 20일~말일 · 6,493행 × 9열",
              "없음 → 최종 예측 대상"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "왜 회귀인가 (p.8)",
          "headers": [
            "질문",
            "count의 답"
          ],
          "rows": [
            [
              "값의 크기에 의미?",
              "있음 (120 < 300)"
            ],
            [
              "오차에 의미?",
              "있음 (1대 차이 = 작음)"
            ],
            [
              "중간값 가능?",
              "가능 (예측 152.7)"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "주요 변수 처리 (p.9, 노트북)",
          "headers": [
            "변수",
            "의미",
            "처리"
          ],
          "rows": [
            [
              "datetime",
              "날짜·시간 (object)",
              "year·month·day·hour·weekday로 분해"
            ],
            [
              "season / weather",
              "계절 1~4 / 날씨 등급 1~4",
              "원-핫"
            ],
            [
              "holiday / workingday",
              "공휴일 / 근무일 여부 0·1",
              "원-핫(drop_first)"
            ],
            [
              "temp·atemp·humidity·windspeed",
              "기온·체감기온·습도·풍속",
              "그대로"
            ],
            [
              "casual / registered",
              "비회원 / 회원 대여 수",
              "제외 (정답 누수)"
            ],
            [
              "count",
              "전체 대여 수",
              "예측 목표 y"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "구조 확인: info() 자료형·결측 / describe().T 평균·표준편차·최소·최대 / isna().sum() 열별 결측 수. 이 데이터는 결측 0 → 날짜 처리와 누수 제거가 중요 (p.31~32)"
        }
      ]
    },
    {
      "title": "데이터 누수",
      "blocks": [
        {
          "type": "p",
          "text": "누수 변수 = 예측 시점에 알 수 없거나 정답을 직접 포함하는 변수. 판별 기준: '예측하는 시점에 이 값을 알 수 있는가?' (p.8, p.34)."
        },
        {
          "type": "table",
          "caption": "판별 (p.8)",
          "headers": [
            "열",
            "예측 시점에 알 수 있나",
            "처리"
          ],
          "rows": [
            [
              "datetime, season, weather, temp",
              "있음 (예보로 미리 앎)",
              "입력 사용"
            ],
            [
              "casual, registered",
              "없음 (대여가 끝나야 집계)",
              "입력 제외"
            ]
          ]
        },
        {
          "type": "code",
          "code": "check['합계'] = check['casual'] + check['registered']\ncheck['일치'] = check['합계'] == check['count']\n# 일치 건수: 10886 / 10886 → 일치 비율 100.0%",
          "lang": "python"
        },
        {
          "type": "warn",
          "text": "casual·registered를 X에 넣으면 모델이 'count = 두 열의 합' 공식을 외운 것 → 예측이 아니라 계산. Test에도 없는 열 (p.3, p.34)"
        }
      ]
    },
    {
      "title": "시간 피처 · EDA",
      "blocks": [
        {
          "type": "code",
          "code": "result['datetime'] = pd.to_datetime(result['datetime'])   # 문자열 → 날짜형\nresult['hour'] = result['datetime'].dt.hour\nresult['weekday'] = result['datetime'].dt.weekday          # 월=0 ~ 일=6\nresult['is_weekend'] = (result['weekday'] >= 5).astype(int)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "시간 피처 (p.16, p.32)",
          "headers": [
            "변수",
            "추출",
            "수요 신호"
          ],
          "rows": [
            [
              "year",
              "dt.year",
              "서비스 성장 추세"
            ],
            [
              "month",
              "dt.month",
              "계절·날씨"
            ],
            [
              "day",
              "dt.day",
              "월중 패턴 (유용성 검증 필요)"
            ],
            [
              "hour",
              "dt.hour",
              "출퇴근·시간대 (핵심)"
            ],
            [
              "weekday",
              "dt.weekday",
              "평일·주말"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "EDA 발견 → 피처 반영 (p.13~19, 노트북)",
          "headers": [
            "발견",
            "반영"
          ],
          "rows": [
            [
              "count가 오른쪽으로 긴 분포 (평균 191.6 > 중앙값 145)",
              "log1p 학습 → expm1 복원"
            ],
            [
              "근무일: 8시·17~18시 집중 / 비근무일: 12~16시",
              "hour·workingday 유지, rush_hour 검토"
            ],
            [
              "요일별 평균 차이, 주말 낮 수요",
              "weekday 유지 + is_weekend 생성"
            ],
            [
              "날씨 등급별 평균 차이",
              "weather 원-핫 (관측 적은 등급 해석 주의)"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "df.copy()로 원본을 바꾸지 않고, train·test에 같은 함수를 적용해 열 구성을 동일하게 유지 (p.16, p.32)"
        }
      ]
    },
    {
      "title": "원-핫 인코딩과 열 정렬",
      "blocks": [
        {
          "type": "p",
          "text": "weather 1~4는 수량이 아니라 범주 → 4가 1보다 네 배 강하다는 뜻이 아님 → 범주별 0/1 열로 표현 (p.17)."
        },
        {
          "type": "code",
          "code": "pd.get_dummies(result, columns=categorical_columns, drop_first=True)\n# drop_first=True: 첫 범주 열 생략 → 중복 정보 감소 (weather_1 없음, 나머지 모두 0이면 1)\nX_test_final = X_test_final.reindex(columns=X.columns, fill_value=0)",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "열 수 55개의 구성 (노트북 X.shape)",
          "headers": [
            "구분",
            "열 수"
          ],
          "rows": [
            [
              "숫자 그대로: temp, atemp, humidity, windspeed, day, is_weekend",
              "6"
            ],
            [
              "원-핫(drop_first): season 3, holiday 1, workingday 1, weather 3, year 1, month 11, hour 23, weekday 6",
              "49"
            ]
          ]
        },
        {
          "type": "table",
          "caption": "reindex가 필요한 이유 (p.18, p.53)",
          "headers": [
            "상황",
            "해결"
          ],
          "rows": [
            [
              "Test에 없는 범주 → 더미 열 부족",
              "fill_value=0으로 추가 (해당 범주 아님)"
            ],
            [
              "열 순서 다름",
              "columns=X.columns로 순서 고정"
            ]
          ]
        },
        {
          "type": "warn",
          "text": "학습에 쓴 열 목록 X.columns가 기준 → Test는 그 목록에 맞춤 (p.33)"
        }
      ]
    },
    {
      "title": "로그 변환과 RMSLE",
      "blocks": [
        {
          "type": "table",
          "caption": "log1p · expm1 (p.20, p.39)",
          "headers": [
            "count",
            "log1p(count)",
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
              "100",
              "4.615",
              "≈ 100"
            ],
            [
              "999",
              "6.91",
              "999"
            ]
          ]
        },
        {
          "type": "p",
          "text": "log1p = log(1 + x) → count에 0이 있어도 계산 가능, 큰 값 간격을 압축. 흐름: y_log = log1p(y) → pred_log = predict(X) → pred = expm1(pred_log) (p.20)."
        },
        {
          "type": "table",
          "caption": "RMSE vs RMSLE (p.21, p.38)",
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
              "1,000",
              "1,010",
              "10 차이",
              "1% 차이 → 작게 봄"
            ],
            [
              "200",
              "400",
              "200 차이",
              "2배 차이 → 비율 중요"
            ]
          ]
        },
        {
          "type": "code",
          "code": "def rmsle(y_true, y_pred):\n    clipped_pred = np.clip(y_pred, 0, None)      # 음수 예측 → 0 (대여량은 음수 불가)\n    return np.sqrt(mean_squared_log_error(y_true, clipped_pred))",
          "lang": "python"
        },
        {
          "type": "tip",
          "text": "시간대별 대여량 규모 차이가 커서 '몇 대 틀렸나'보다 '몇 배 틀렸나'를 보는 RMSLE가 적절 (p.21)"
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "mcq",
      "prompt": "[p.8] 자전거 대여 수요 예측을 분류가 아닌 회귀로 푸는 이유는?",
      "choices": [
        "count는 대여 대수라는 숫자로 크기와 차이에 의미가 있고 중간값(예: 152.7)도 예측할 수 있어서",
        "count가 0과 1뿐이라서",
        "날씨가 4개 등급이라서",
        "Test에 정답이 없어서"
      ],
      "answer": "count는 대여 대수라는 숫자로 크기와 차이에 의미가 있고 중간값(예: 152.7)도 예측할 수 있어서",
      "explanation": "범주를 고르는 분류가 아니라 숫자를 예측하는 문제입니다. 120 < 300처럼 크기 비교가 되고 1대 차이는 작은 오차로 볼 수 있습니다.",
      "concept": "회귀 판단: 크기 의미 · 오차 의미 · 중간값 가능 (p.8)",
      "lang": "python",
      "id": "ML.6-f0f57c"
    },
    {
      "type": "mcq",
      "prompt": "[p.10] train.csv와 test.csv의 차이로 옳은 것은?",
      "choices": [
        "train은 매월 1~19일로 count가 있고, test는 20일~말일로 count가 없다",
        "train과 test 모두 count가 있다",
        "test가 2011년, train이 2012년이다",
        "test에는 날씨 정보가 없다"
      ],
      "answer": "train은 매월 1~19일로 count가 있고, test는 20일~말일로 count가 없다",
      "explanation": "Test의 정답은 볼 수 없으므로 Train 일부를 검증용으로 떼어 성능을 평가하고 개선합니다. Test는 모델 확정 후 예측 대상입니다.",
      "concept": "Train(정답 O) → 학습·내부 검증 / Test(정답 X) → 최종 예측 (p.3, p.10)",
      "lang": "python",
      "id": "ML.6-081ab2"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] 데이터 누수 검증 코드의 실행 결과다. 옳은 결론은?",
      "code": "check = data[['casual', 'registered', 'count']].copy()\ncheck['합계'] = check['casual'] + check['registered']\ncheck['일치'] = check['합계'] == check['count']\nprint('일치 건수:', check['일치'].sum(), '/', len(check))",
      "output": "일치 건수: 10886 / 10886\n일치 비율: 100.0%",
      "choices": [
        "casual + registered가 모든 행에서 count와 같으므로 두 열은 정답 정보 → 입력 X에서 제외한다",
        "두 열은 count와 관련이 없으니 그대로 쓴다",
        "count를 입력에 넣어야 한다",
        "일치 비율이 100%라 데이터가 잘못되었다"
      ],
      "answer": "casual + registered가 모든 행에서 count와 같으므로 두 열은 정답 정보 → 입력 X에서 제외한다",
      "explanation": "두 열을 넣으면 모델이 count 공식을 외운 것과 같아 예측이 아니라 계산이 됩니다. 게다가 대여가 끝나야 집계되므로 예측 시점에 알 수 없고 Test에도 없습니다.",
      "concept": "누수 판별 기준: 예측 시점에 이 값을 알 수 있는가? (p.8, p.34)",
      "lang": "python",
      "id": "ML.6-9e4902"
    },
    {
      "type": "tf",
      "prompt": "[p.8] temp, weather는 예보로 미리 알 수 있으므로 입력으로 쓸 수 있지만, registered는 대여가 끝나야 집계되므로 입력에서 제외한다.",
      "answer": true,
      "explanation": "기준은 '예측 시점에 알 수 있는가'입니다. datetime·season·weather·temp는 알 수 있고, casual·registered는 알 수 없습니다.",
      "concept": "누수 판별: 예측 시점에 알 수 있음 → 입력 / 없음 → 제외 (p.8)",
      "lang": "python",
      "id": "ML.6-003ea2"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] data.describe().T에서 count의 통계다. 이 결과로 판단할 수 있는 것은?",
      "output": "       count        mean         std  min   25%    50%    75%    max\ncount  10886.0  191.574132  181.144454  1.0  42.0  145.0  284.0  977.0",
      "choices": [
        "평균(191.6)이 중앙값(145)보다 크고 최댓값이 977 → 큰 값이 드문 오른쪽 긴 분포 → log1p 변환 검토",
        "count가 정규분포를 따른다",
        "결측치가 많다",
        "count에 음수가 있다"
      ],
      "answer": "평균(191.6)이 중앙값(145)보다 크고 최댓값이 977 → 큰 값이 드문 오른쪽 긴 분포 → log1p 변환 검토",
      "explanation": "노트북 히스토그램에서도 소수의 큰 대여량까지 오른쪽으로 긴 분포를 확인하고, 목표값에 log1p를 적용해 학습한 뒤 expm1로 복원했습니다. 최솟값이 1이라 음수는 없습니다.",
      "concept": "count 오른쪽 긴 분포 → log1p 후 학습 (p.19~20, 노트북 5)",
      "lang": "python",
      "id": "ML.6-4d8bb3"
    },
    {
      "type": "mcq",
      "prompt": "[p.31] info(), describe().T, isna().sum()의 역할이 바르게 짝지어진 것은?",
      "choices": [
        "info: 열 이름·자료형·결측 / describe().T: 평균·표준편차·최소·최대 / isna().sum(): 열별 결측 개수",
        "info: 평균 / describe: 결측 / isna: 자료형",
        "셋 다 결측치만 확인",
        "isna().sum(): 평균 계산"
      ],
      "answer": "info: 열 이름·자료형·결측 / describe().T: 평균·표준편차·최소·최대 / isna().sum(): 열별 결측 개수",
      "explanation": "isna()는 결측이면 True인 표를 만들고, sum()은 True=1로 세어 열별 결측 수를 냅니다. to_frame('missing_count')는 결과를 표로 보기 좋게 바꿉니다.",
      "concept": "EDA 전 구조 진단 3종 (p.31)",
      "lang": "python",
      "id": "ML.6-1a6ab2"
    },
    {
      "type": "mcq",
      "prompt": "[p.32] datetime 열의 자료형이 object일 때 pd.to_datetime()을 먼저 하는 이유는?",
      "choices": [
        "문자열(텍스트)이라 .dt.hour 같은 날짜 기능을 쓰려면 날짜·시간 자료형으로 바꿔야 해서",
        "숫자를 문자열로 바꾸려고",
        "결측치를 채우려고",
        "원-핫 인코딩을 하려고"
      ],
      "answer": "문자열(텍스트)이라 .dt.hour 같은 날짜 기능을 쓰려면 날짜·시간 자료형으로 바꿔야 해서",
      "explanation": "'2011-01-01 08:00:00' → year 2011 · month 1 · day 1 · hour 8 · weekday 5(토). 변환 후 .dt.year/.dt.month/.dt.day/.dt.hour/.dt.weekday로 꺼냅니다.",
      "concept": "datetime 분해: 문자열 → 시간 패턴 숫자화 (p.16, p.32)",
      "lang": "python",
      "id": "ML.6-01f5e5"
    },
    {
      "type": "mcq",
      "prompt": "[p.32] add_datetime_features 함수 첫 줄에서 result = df.copy()를 하는 이유는?",
      "choices": [
        "원본 DataFrame을 직접 바꾸지 않고 사본에서 작업하려고",
        "데이터를 두 배로 늘리려고",
        "결측치를 제거하려고",
        "열 순서를 바꾸려고"
      ],
      "answer": "원본 DataFrame을 직접 바꾸지 않고 사본에서 작업하려고",
      "explanation": "같은 함수를 train과 test 모두에 적용하므로 원본을 보존해야 이후 단계(누수 확인, 다른 실험)가 안전합니다.",
      "concept": "df.copy(): 원본 보존 (p.32)",
      "lang": "python",
      "id": "ML.6-8843a9"
    },
    {
      "type": "predict",
      "prompt": "[노트북 실행 결과] 첫 행의 datetime이 '2011-01-01 00:00:00'(토요일)일 때 출력은?",
      "code": "result['weekday'] = result['datetime'].dt.weekday\nresult['is_weekend'] = (result['weekday'] >= 5).astype(int)\nprint(result[['weekday', 'is_weekend']].iloc[0].tolist())",
      "choices": [
        "[5, 1]",
        "[6, 1]",
        "[5, 0]",
        "[0, 1]"
      ],
      "answer": "[5, 1]",
      "explanation": "dt.weekday는 월=0 ~ 일=6이라 토요일은 5입니다. 5 >= 5가 True → astype(int)로 1. 노트북 출력의 첫 행도 weekday 5, is_weekend 1입니다.",
      "concept": "weekday: 월=0 ~ 일=6, is_weekend = weekday >= 5 (p.16, 노트북 6)",
      "lang": "python",
      "id": "ML.6-8804ac"
    },
    {
      "type": "mcq",
      "prompt": "[p.16] 시간 피처 중 슬라이드가 '핵심'으로 표시한 것과 '유용성 검증 필요'로 표시한 것은?",
      "choices": [
        "핵심 hour / 검증 필요 day",
        "핵심 day / 검증 필요 hour",
        "핵심 year / 검증 필요 month",
        "핵심 weekday / 검증 필요 year"
      ],
      "answer": "핵심 hour / 검증 필요 day",
      "explanation": "hour는 출퇴근·시간대 수요를 담는 핵심 변수입니다. day는 월중 패턴인데, Train이 1~19일·Test가 20일~말일이라 분할 기준이기도 해서 도움이 되는지 검증이 필요합니다(Quiz 1에서 제거 실험).",
      "concept": "hour = 핵심, day = 검증 필요 (p.16)",
      "lang": "python",
      "id": "ML.6-d5e7bf"
    },
    {
      "type": "mcq",
      "prompt": "[p.14] 근무일·비근무일의 시간대별 평균 대여량 EDA 결과로 옳은 것은?",
      "choices": [
        "근무일은 8시·17~18시 출퇴근 시간, 비근무일은 12~16시 낮 시간에 수요가 집중된다",
        "근무일과 비근무일의 패턴이 같다",
        "비근무일에 출퇴근 시간 수요가 가장 크다",
        "새벽 수요가 가장 크다"
      ],
      "answer": "근무일은 8시·17~18시 출퇴근 시간, 비근무일은 12~16시 낮 시간에 수요가 집중된다",
      "explanation": "같은 시간이라도 근무일 여부에 따라 패턴이 달라 hour 단독보다 workingday × hour 조합을 피처로 검토합니다(Quiz 3 rush_hour).",
      "concept": "단독 변수보다 조합이 중요할 수 있음 (p.14~15, 노트북 5)",
      "lang": "python",
      "id": "ML.6-5f3d17"
    },
    {
      "type": "mcq",
      "prompt": "[p.19] EDA 발견과 피처·처리 반영이 잘못 짝지어진 것은?",
      "choices": [
        "날씨 등급별 평균 차이 → weather를 숫자 그대로 크기로 사용",
        "count 오른쪽 긴 분포 → log1p 후 학습",
        "주말 낮 수요 → is_weekend 생성",
        "평일 8시·18시 정점 → hour 사용, rush_hour 검토"
      ],
      "answer": "날씨 등급별 평균 차이 → weather를 숫자 그대로 크기로 사용",
      "explanation": "weather 1~4는 범주라 원-핫 인코딩합니다. 관측 수가 적은 등급(4)은 평균 해석에 주의합니다.",
      "concept": "EDA의 결론 = 어떤 피처를 만들고 어떤 변환을 할지의 목록 (p.19, 노트북 5)",
      "lang": "python",
      "id": "ML.6-981ac8"
    },
    {
      "type": "mcq",
      "prompt": "[p.17] weather(1~4)를 숫자 그대로 쓰지 않고 원-핫 인코딩하는 이유는?",
      "choices": [
        "범주 번호는 수량이 아니어서, 4가 1보다 네 배 강한 효과라고 잘못 해석될 수 있기 때문",
        "숫자가 너무 커서",
        "결측치가 있어서",
        "원-핫을 하면 열 수가 줄어서"
      ],
      "answer": "범주 번호는 수량이 아니어서, 4가 1보다 네 배 강한 효과라고 잘못 해석될 수 있기 때문",
      "explanation": "원-핫은 해당 날씨 유형 열만 1로 표시합니다. 트리 모델은 숫자 범주를 그대로 써도 되지만, 선형 모델 비교에서는 더미 변환이 설명하기 쉽습니다.",
      "concept": "범주형 번호 ≠ 수량 → 독립적인 0/1 열 (p.17, p.33)",
      "lang": "python",
      "id": "ML.6-5c63af"
    },
    {
      "type": "mcq",
      "prompt": "[p.33] pd.get_dummies(..., drop_first=True)로 weather를 인코딩하면 생기는 열은?",
      "choices": [
        "weather_2, weather_3, weather_4 (weather_1 생략, 셋 다 0이면 1)",
        "weather_1 ~ weather_4 네 개",
        "weather 하나",
        "weather_1만"
      ],
      "answer": "weather_2, weather_3, weather_4 (weather_1 생략, 셋 다 0이면 1)",
      "explanation": "drop_first=True는 첫 범주 열을 생략해 중복 정보를 줄입니다. 노트북 X의 열에도 weather_2·weather_3·weather_4, season_2~4, hour_1~23 등이 있습니다.",
      "concept": "drop_first=True: 첫 범주 열 생략 (p.33, 노트북 7)",
      "lang": "python",
      "id": "ML.6-623e1f"
    },
    {
      "type": "mcq",
      "prompt": "[응용 · 노트북 실행 결과] prepare_features(data) 결과 X가 (10886, 55)였다. 55열이 되는 계산으로 옳은 것은?",
      "output": "독립변수 크기: (10886, 55)\n종속변수 크기: (10886,)\n누수 변수 제외 확인: True",
      "choices": [
        "숫자 6열(temp, atemp, humidity, windspeed, day, is_weekend) + 원-핫 49열(3+1+1+3+1+11+23+6)",
        "원본 12열 + 시간 피처 5열",
        "숫자 4열 + 원-핫 51열",
        "원-핫 55열만"
      ],
      "answer": "숫자 6열(temp, atemp, humidity, windspeed, day, is_weekend) + 원-핫 49열(3+1+1+3+1+11+23+6)",
      "explanation": "범주 열마다 (범주 수 − 1)개: season 3, holiday 1, workingday 1, weather 3, year 1, month 11, hour 23, weekday 6 = 49. datetime·casual·registered·count는 제거되었습니다.",
      "concept": "prepare_features: 시간 피처 → 누수·원문 제거 → 원-핫 (p.35, 노트북 7)",
      "lang": "python",
      "id": "ML.6-ab2b20"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] prepare_features 코드의 일부다. if col in result.columns 조건을 넣은 이유는?",
      "code": "drop_columns = [\n    col for col in\n    ['datetime', 'casual', 'registered', 'count']\n    if col in result.columns\n]\nresult = result.drop(columns=drop_columns)",
      "choices": [
        "test에는 casual·registered·count 열이 없으므로, 있는 열만 지워 train·test 모두에 같은 함수를 쓰기 위해",
        "train에서만 열을 지우려고",
        "열 이름을 바꾸려고",
        "결측치가 있는 열만 지우려고"
      ],
      "answer": "test에는 casual·registered·count 열이 없으므로, 있는 열만 지워 train·test 모두에 같은 함수를 쓰기 위해",
      "explanation": "없는 열을 drop하면 오류가 나므로, 존재하는 열만 목록에 담습니다. 같은 함수로 Test도 변환(prepare_features(test_data))한 뒤 reindex로 열을 맞춥니다.",
      "concept": "학습 때 한 처리를 test에도 똑같이 적용 (p.29, p.35)",
      "lang": "python",
      "id": "ML.6-b1c6b0"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 코드 해석] 누수 변수 제외 확인 코드다. 출력이 True라는 것의 의미는?",
      "code": "print('누수 변수 제외 확인:', not {'casual', 'registered', 'count'} & set(X.columns))",
      "output": "누수 변수 제외 확인: True",
      "choices": [
        "{'casual', 'registered', 'count'}와 X.columns의 교집합이 비어 있다 → 세 열이 X에 하나도 없다",
        "세 열이 모두 X에 있다",
        "X에 결측치가 없다",
        "y가 count와 같다"
      ],
      "answer": "{'casual', 'registered', 'count'}와 X.columns의 교집합이 비어 있다 → 세 열이 X에 하나도 없다",
      "explanation": "& 는 집합의 교집합, 빈 집합은 거짓으로 취급되므로 not (빈 집합) = True입니다.",
      "concept": "누수 변수 제외를 코드로 검증 (노트북 7)",
      "lang": "python",
      "id": "ML.6-784a15"
    },
    {
      "type": "fill",
      "prompt": "[p.53] Test의 열을 학습 데이터 X와 같은 이름·순서로 맞추고, 없는 더미 열은 0으로 채우세요.",
      "code": "X_test_final = X_test_final.reindex(columns=X.columns, ____=0)",
      "answer": "fill_value",
      "explanation": "Test에 없는 범주(예: weather_4)의 더미 열을 추가하고 0(해당 범주 아님)으로 채웁니다. columns=X.columns가 순서도 고정합니다.",
      "concept": "reindex(columns=X.columns, fill_value=0) (p.18, p.53)",
      "lang": "python",
      "id": "ML.6-2a29ce"
    },
    {
      "type": "mcq",
      "prompt": "[노트북 실행 결과] reindex 후 결과다. 옳은 해석은?",
      "output": "Train 열 수: 55 Test 열 수: 55\n열 이름·순서 일치: True",
      "choices": [
        "Test 입력 열이 Train과 이름·순서 모두 같아져 학습된 모델에 그대로 넣을 수 있다",
        "Test 행 수가 Train과 같아졌다",
        "Test의 결측치가 0이 되었다",
        "Train 열이 줄었다"
      ],
      "answer": "Test 입력 열이 Train과 이름·순서 모두 같아져 학습된 모델에 그대로 넣을 수 있다",
      "explanation": "columns.equals(X.columns)는 열 이름과 순서가 완전히 같을 때 True입니다. get_dummies 후 Train·Test의 더미 열이 다를 수 있어 필요한 단계입니다.",
      "concept": "학습에 사용한 열 목록 X.columns가 기준 (p.33, p.53, 노트북 16)",
      "lang": "python",
      "id": "ML.6-508741"
    },
    {
      "type": "tf",
      "prompt": "[p.18] Test에 날씨 4가 한 번도 없으면 get_dummies 후 weather_4 열이 빠질 수 있다.",
      "answer": true,
      "explanation": "get_dummies는 데이터에 있는 범주로만 열을 만듭니다. 그래서 reindex(columns=X.columns, fill_value=0)로 weather_4를 추가하고 0으로 채웁니다.",
      "concept": "Train에서 학습한 열이 Test에 없을 때 → 추가하고 0 (p.18)",
      "lang": "python",
      "id": "ML.6-008fde"
    },
    {
      "type": "mcq",
      "prompt": "[p.20] count에 log(x) 대신 log1p(x) = log(1 + x)를 쓰는 이유로 옳은 것은?",
      "choices": [
        "count에 0이 있어도 계산할 수 있고, 큰 값 간격을 압축하며, RMSLE의 로그 오차 방식과 맞기 때문",
        "값을 크게 만들기 위해",
        "음수를 만들기 위해",
        "분류 문제로 바꾸기 위해"
      ],
      "answer": "count에 0이 있어도 계산할 수 있고, 큰 값 간격을 압축하며, RMSLE의 로그 오차 방식과 맞기 때문",
      "explanation": "log(0)은 계산할 수 없지만 log1p(0) = 0입니다. 학습은 로그 단위로 하고 예측 후 expm1로 대여 대수로 복원해 해석·제출합니다.",
      "concept": "log1p 학습 → expm1 복원 (p.20)",
      "lang": "python",
      "id": "ML.6-6beef1"
    },
    {
      "type": "predict",
      "prompt": "[p.39] 다음 코드의 출력(소수 셋째 자리 반올림)으로 옳은 것은?",
      "code": "import numpy as np\nv = np.log1p(100)\nprint(round(v, 3), round(np.expm1(v)))",
      "choices": [
        "4.615 100",
        "4.605 99",
        "2.000 100",
        "4.615 101"
      ],
      "answer": "4.615 100",
      "explanation": "log1p(100) = log(101) ≈ 4.615, expm1은 반대 방향 변환이라 다시 100으로 돌아옵니다.",
      "concept": "log1p와 expm1은 서로 반대 방향 변환 (p.39)",
      "lang": "python",
      "id": "ML.6-6a0ac6"
    },
    {
      "type": "mcq",
      "prompt": "[p.21] 실제 10대·예측 20대, 실제 1,000대·예측 1,010대일 때 RMSE와 RMSLE 관점의 차이는?",
      "choices": [
        "RMSE는 둘 다 10 차이로 같게 보고, RMSLE는 앞은 2배 차이로 크게, 뒤는 1% 차이로 작게 본다",
        "둘 다 같은 오차로 본다",
        "RMSLE가 뒤쪽을 더 크게 본다",
        "RMSE는 비율을 본다"
      ],
      "answer": "RMSE는 둘 다 10 차이로 같게 보고, RMSLE는 앞은 2배 차이로 크게, 뒤는 1% 차이로 작게 본다",
      "explanation": "자전거 대여량은 시간대별 규모 차이가 커서 같은 10대 차이도 의미가 다릅니다. 그래서 '몇 배 틀렸나'를 보는 RMSLE가 적절합니다.",
      "concept": "RMSE = 절대 차이 / RMSLE = 로그 차이(비율 중심) (p.21, p.38)",
      "lang": "python",
      "id": "ML.6-6ce8ab"
    },
    {
      "type": "mcq",
      "prompt": "[p.38] rmsle 함수에서 np.clip(y_pred, 0, None)을 하는 이유는?",
      "code": "def rmsle(y_true, y_pred):\n    clipped_pred = np.clip(y_pred, 0, None)\n    return np.sqrt(mean_squared_log_error(y_true, clipped_pred))",
      "choices": [
        "대여량은 음수가 될 수 없으므로 음수 예측을 0으로 보정한다",
        "예측값을 최대 0으로 제한한다",
        "예측값을 정수로 바꾼다",
        "결측치를 0으로 채운다"
      ],
      "answer": "대여량은 음수가 될 수 없으므로 음수 예측을 0으로 보정한다",
      "explanation": "clip(a, 0, None)은 하한만 0으로 두고 상한은 없습니다. 선형 모델은 음수를 예측할 수 있어 로그 오차 계산 전에 보정합니다.",
      "concept": "np.clip(y_pred, 0, None): 음수 → 0 (p.38)",
      "lang": "python",
      "id": "ML.6-aeefb0"
    },
    {
      "type": "order",
      "prompt": "[p.38] RMSLE 계산 순서로 놓으세요.",
      "lines": [
        "음수 예측을 0으로 보정 (np.clip)",
        "실제값·예측값에 로그를 적용해 차이를 제곱",
        "제곱 오차의 평균 (mean_squared_log_error)",
        "제곱근 (np.sqrt)"
      ],
      "explanation": "RMSLE = √(평균((log(1+예측) − log(1+실제))²)). 코드에서는 clip → mean_squared_log_error → sqrt 순서입니다.",
      "concept": "음수 보정 · 로그 제곱오차 평균 · 제곱근 (p.38)",
      "lang": "text",
      "id": "ML.6-0086c6"
    },
    {
      "type": "order",
      "prompt": "[p.6] 자전거 수요 예측 프로젝트 전체 흐름으로 놓으세요.",
      "lines": [
        "데이터 확인 (info·describe·isna)",
        "EDA로 수요 패턴 분석",
        "시간 피처 생성·누수 제외·원-핫",
        "학습·검증 분리, log1p(y)",
        "모델 학습·RMSLE 비교·개선",
        "전체 Train 재학습 후 Test 예측·CSV 저장"
      ],
      "explanation": "데이터 이해 → 피처 생성 → 모델 학습·평가 → 최종 예측. 학습 때 한 처리(시간 피처·원-핫)를 Test에도 똑같이 적용해야 마지막 단계에서 오류가 없습니다.",
      "concept": "전체 로드맵 8단계 (p.6, p.29)",
      "lang": "text",
      "id": "ML.6-a507d1"
    },
    {
      "type": "essay",
      "prompt": "[p.8] 데이터 누수가 무엇인지 정의하고, 이 프로젝트에서 casual·registered를 입력에서 제외한 근거 두 가지를 쓰시오.",
      "answer": "데이터 누수는 예측 시점에 알 수 없거나 정답을 직접 포함하는 정보가 입력에 들어가는 것이다. 첫째, casual + registered가 모든 행(10,886/10,886)에서 count와 같아 두 열을 넣으면 모델이 정답 공식을 외운 것이 된다. 둘째, 두 값은 대여가 끝나야 집계되므로 예측 시점에 알 수 없고 Test에도 없다.",
      "keywords": [
        "예측 시점",
        "정답",
        "합|count",
        "Test"
      ],
      "explanation": "정의 1문장 + 근거 2개(합 = count, 예측 시점에 모름·Test에 없음).",
      "concept": "누수 판별 기준: 예측하는 시점에 이 값을 알 수 있는가? (p.8, p.34)",
      "lang": "python",
      "id": "ML.6-17ae6a"
    },
    {
      "type": "essay",
      "prompt": "[p.20] log1p 변환을 적용해 학습하고 expm1로 복원하는 이유를 count 분포와 RMSLE와 연결해 서술하시오.",
      "answer": "count는 작은 값에 몰리고 큰 값이 드문 오른쪽으로 긴 분포라 큰 대여량이 학습에 과도한 영향을 줄 수 있다. log1p는 큰 값 간격을 압축하고 0도 계산할 수 있어 분포의 치우침을 완화한다. 평가 지표 RMSLE도 로그 차이를 보므로 로그 단위로 학습하는 것이 평가 방식과 맞는다. 모델 출력은 로그 단위이므로 expm1로 원래 대여 대수로 복원해 평가·제출한다.",
      "keywords": [
        "오른쪽|치우",
        "압축",
        "0",
        "RMSLE|로그 오차",
        "복원|expm1"
      ],
      "explanation": "분포 → 변환 효과 → 지표와의 일치 → 복원.",
      "concept": "log1p와 expm1 (p.20, p.39)",
      "lang": "python",
      "id": "ML.6-2b3d4a"
    },
    {
      "type": "essay",
      "prompt": "[p.53] 원-핫 인코딩 후 Test에 reindex(columns=X.columns, fill_value=0)를 적용하는 이유를 쓰시오.",
      "answer": "get_dummies는 데이터에 있는 범주로만 열을 만들기 때문에 Test에 특정 범주(예: 날씨 4)가 없으면 해당 더미 열이 빠지고 열 순서도 달라질 수 있다. 모델은 학습 때의 열 구성과 순서로 예측하므로, 학습 데이터의 X.columns를 기준으로 Test 열을 맞추고 없는 열은 해당 범주가 아니라는 의미로 0을 채운다.",
      "keywords": [
        "get_dummies|원-핫",
        "빠|없",
        "순서",
        "X.columns|학습",
        "0"
      ],
      "explanation": "'열이 빠질 수 있다' + '기준은 학습 열' + '0의 의미'.",
      "concept": "reindex로 열 맞추기 (p.18, p.53)",
      "lang": "python",
      "id": "ML.6-36e7ff"
    },
    {
      "type": "code",
      "prompt": "[p.32] data의 datetime 열을 날짜·시간 자료형으로 바꿔 다시 저장하세요.",
      "answer": "data['datetime'] = pd.to_datetime(data['datetime'])",
      "blocks": [
        "data['datetime']",
        "=",
        "pd.to_datetime(",
        "data['datetime']",
        ")"
      ],
      "distractors": [
        "pd.to_date(",
        "astype('datetime')",
        "pd.datetime("
      ],
      "explanation": "pd.to_datetime은 문자열을 날짜형으로 바꿉니다. 이후 .dt.hour 등으로 시간 정보를 꺼낼 수 있습니다.",
      "concept": "pd.to_datetime() (p.32)",
      "lang": "python",
      "check": "text",
      "id": "ML.6-fcaf69"
    },
    {
      "type": "code",
      "prompt": "[p.32] result의 datetime에서 시(hour)를 꺼내 result['hour']에 저장하세요.",
      "answer": "result['hour'] = result['datetime'].dt.hour",
      "blocks": [
        "result['hour']",
        "=",
        "result['datetime']",
        ".dt.hour"
      ],
      "distractors": [
        ".dt.hours",
        ".hour()",
        "dt.time"
      ],
      "explanation": ".dt 접근자로 날짜형 열의 year·month·day·hour·weekday를 꺼냅니다.",
      "concept": "result['hour'] = result['datetime'].dt.hour (p.32)",
      "lang": "python",
      "check": "text",
      "id": "ML.6-f2606b"
    },
    {
      "type": "code",
      "prompt": "[노트북 코드] weekday가 5 이상이면 1, 아니면 0인 is_weekend 열을 만드세요. (result 사용)",
      "answer": "result['is_weekend'] = (result['weekday'] >= 5).astype(int)",
      "blocks": [
        "result['is_weekend']",
        "=",
        "(result['weekday'] >= 5)",
        ".astype(int)"
      ],
      "distractors": [
        "> 5",
        ".astype(bool)",
        "== 5"
      ],
      "explanation": "토(5)·일(6)이 주말이므로 >= 5입니다. 비교 결과 True/False를 astype(int)로 1/0으로 바꿉니다.",
      "concept": "주말 여부 피처 (노트북 6)",
      "lang": "python",
      "check": "text",
      "id": "ML.6-ba46cb"
    },
    {
      "type": "code",
      "prompt": "[p.33] result의 categorical_columns 열을 원-핫 인코딩하되 첫 범주 열은 생략하세요.",
      "answer": "pd.get_dummies(result, columns=categorical_columns, drop_first=True)",
      "blocks": [
        "pd.get_dummies(",
        "result",
        ",",
        "columns=categorical_columns",
        ",",
        "drop_first=True",
        ")"
      ],
      "distractors": [
        "drop_first=False",
        "pd.dummies(",
        "columns='categorical_columns'"
      ],
      "explanation": "columns=에 바꿀 열 목록, drop_first=True로 첫 범주 열을 생략해 중복 정보를 줄입니다.",
      "concept": "pd.get_dummies(..., drop_first=True) (p.33)",
      "lang": "python",
      "check": "text",
      "id": "ML.6-d73aa2"
    },
    {
      "type": "code",
      "prompt": "[p.53] X_test_final의 열을 X와 같은 이름·순서로 맞추고 없는 열은 0으로 채워 다시 저장하세요.",
      "answer": "X_test_final = X_test_final.reindex(columns=X.columns, fill_value=0)",
      "blocks": [
        "X_test_final =",
        "X_test_final.reindex(",
        "columns=X.columns",
        ",",
        "fill_value=0",
        ")"
      ],
      "distractors": [
        "fill_value=None",
        "columns=X_test_final.columns",
        ".reorder("
      ],
      "explanation": "학습 데이터의 X.columns가 기준입니다. Test에 없는 더미 열은 fill_value=0으로 추가됩니다.",
      "concept": "reindex(columns=X.columns, fill_value=0) (p.53)",
      "lang": "python",
      "check": "text",
      "id": "ML.6-233aed"
    },
    {
      "type": "code",
      "prompt": "[p.37] y_train을 log1p 변환해 y_train_log에 저장하세요.",
      "answer": "y_train_log = np.log1p(y_train)",
      "blocks": [
        "y_train_log =",
        "np.log1p(",
        "y_train",
        ")"
      ],
      "distractors": [
        "np.log(y_train)",
        "np.expm1(y_train)",
        "np.log1p(y_valid)"
      ],
      "explanation": "0도 계산 가능한 log(1 + x)로 학습용 정답을 만듭니다. 검증 정답 y_valid는 원래 단위로 두고, 예측값을 expm1로 복원해 비교합니다.",
      "concept": "y_train_log = np.log1p(y_train) (p.37)",
      "lang": "python",
      "check": "text",
      "id": "ML.6-b665d8"
    }
  ]
};
