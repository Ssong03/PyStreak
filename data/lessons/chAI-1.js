// 자동 생성: tools/ai_gen (python3 tools/ai_gen/build.py)
// 인공지능 수학 11/02~12/02 실습 코드 — 바뀌는 줄·계산식. 수식은 \( \) · \[ \] (KaTeX)
export default {
  "id": "AI.1",
  "chapterId": "AI",
  "title": "역전파 코드 변경 추적 — 바뀌는 줄·계산식 빈칸 채우기",
  "note": [
    {
      "title": "쓰는 법·기호",
      "blocks": [
        {
          "type": "h",
          "text": "이 단원 쓰는 법"
        },
        {
          "type": "list",
          "items": [
            "노트 → PART 0 골격을 먼저 외운다. 10개 코드에 전부 똑같이 들어 있다.",
            "CH 1~9 → 직전 날짜 코드에서 바뀐 줄만 본다. 노란 줄이 바뀐 줄이다.",
            "각 CH는 ① BEFORE/AFTER 비교 ② 계산식이 어떻게 바뀌나 ③ 코드 + 바로 아래 대응 계산식 순서.",
            "문제는 코드블록의 ____ 빈칸에 들어갈 코드를 직접 입력하는 방식이 대부분이다. 띄어쓰기는 상관없다."
          ]
        },
        {
          "type": "h",
          "text": "기호 약속"
        },
        {
          "type": "table",
          "caption": "코드 이름 ↔ 수식 기호",
          "headers": [
            "코드",
            "수식",
            "뜻"
          ],
          "rows": [
            [
              "oW, bW",
              "\\(W,\\ b_W\\)",
              "은닉층 가중치 · 바이어스"
            ],
            [
              "oV, bV",
              "\\(V,\\ b_V\\)",
              "출력층 가중치 · 바이어스"
            ],
            [
              "uh",
              "\\(u\\)",
              "은닉층 입력"
            ],
            [
              "zi",
              "\\(z=\\varphi(u)\\)",
              "은닉층 출력"
            ],
            [
              "ui",
              "\\(v\\)",
              "출력층 입력"
            ],
            [
              "phi(ui)",
              "\\(y\\)",
              "출력"
            ],
            [
              "ti",
              "\\(t\\)",
              "정답 (원핫)"
            ],
            [
              "dEdu",
              "\\(\\dfrac{\\partial E}{\\partial v}\\)",
              "출력층 입력에 대한 미분"
            ],
            [
              "dEduh",
              "\\(\\dfrac{\\partial E}{\\partial u}\\)",
              "은닉층 입력에 대한 미분"
            ],
            [
              "*",
              "\\(*\\)",
              "성분별 곱"
            ],
            [
              "@",
              "행렬곱",
              "(L,M)@(M,1) → (L,1)"
            ],
            [
              ".T",
              "\\(^{\\top}\\)",
              "전치"
            ]
          ]
        },
        {
          "type": "p",
          "text": "\\(N\\) = 샘플 수, \\(D\\) = 입력 차원, \\(L\\) = 은닉 노드 수, \\(M\\) = 출력 노드 수. φ 는 시그모이드."
        },
        {
          "type": "tip",
          "text": "코드 이름을 보면 수식이 보이게 연습하는 게 목표. dEdu 는 '∂E/∂u(출력층)', dEduh 는 '∂E/∂u(hidden)' 라는 뜻으로 지어진 이름이다."
        }
      ]
    },
    {
      "title": "PART 0 골격",
      "blocks": [
        {
          "type": "h",
          "text": "절대 안 바뀌는 5단계"
        },
        {
          "type": "math",
          "tex": "\\text{순전파}\\to E\\to\\frac{\\partial E}{\\partial v}\\to\\text{그래디언트}\\to\\frac{\\partial E}{\\partial u}\\text{ 로 역전파}\\to\\text{경사하강}"
        },
        {
          "type": "p",
          "text": "시험에서 바뀌는 자리는 딱 두 곳 — \\(\\dfrac{\\partial E}{\\partial v}\\) (dEdu 줄)와 \\(\\varphi'\\) (dphi 자리)."
        },
        {
          "type": "h",
          "text": "기준 코드 (11/04 ~ 11/09) — 한 줄씩 대응"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "uh = bW + oW@xi      # (L,1)\nzi = phi(uh)         # (L,1)\nui = bV + oV@zi      # (M,1)",
              "tex": [
                "u=b_W+Wx,\\qquad z=\\varphi(u),\\qquad v=b_V+Vz"
              ],
              "note": "순전파"
            },
            {
              "code": "dEdu = (phi(ui)-ti)*dphi(ui)     # (M,1)",
              "tex": [
                "\\frac{\\partial E}{\\partial v}=(y-t)*\\varphi'(v)"
              ],
              "note": "출력×손실 조합마다 바뀌는 유일한 줄"
            },
            {
              "code": "gradbV += 1/N*dEdu              # (M,1)\ngradV  += 1/N*dEdu@zi.T         # (M,L)",
              "tex": [
                "\\frac{\\partial E}{\\partial b_V}=\\frac{1}{N}\\sum_{i=1}^{N}\\frac{\\partial E}{\\partial v}",
                "\\frac{\\partial E}{\\partial V}=\\frac{1}{N}\\sum_{i=1}^{N}\\frac{\\partial E}{\\partial v}\\,z^{\\top}"
              ],
              "note": "바이어스는 뒤에 아무것도 안 붙고, 가중치는 (그 층 입력)ᵀ 가 붙는다"
            },
            {
              "code": "dEduh = dphi(uh)*(oV.T@dEdu)    # (L,1)",
              "tex": [
                "\\frac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)"
              ],
              "note": "한 층 뒤로 넘기는 핵심 1줄. 층이 늘면 이 줄을 복사"
            },
            {
              "code": "gradbW += 1/N*dEduh             # (L,1)\ngradW  += 1/N*dEduh@xi.T        # (L,D)",
              "tex": [
                "\\frac{\\partial E}{\\partial b_W}=\\frac{1}{N}\\sum_{i=1}^{N}\\frac{\\partial E}{\\partial u}",
                "\\frac{\\partial E}{\\partial W}=\\frac{1}{N}\\sum_{i=1}^{N}\\frac{\\partial E}{\\partial u}\\,x^{\\top}"
              ]
            },
            {
              "code": "bW, oW = bW - alpha*gradbW, oW - alpha*gradW\nbV, oV = bV - alpha*gradbV, oV - alpha*gradV",
              "tex": [
                "W\\leftarrow W-\\alpha\\frac{\\partial E}{\\partial W}"
              ],
              "note": "업데이트는 for i 루프가 끝난 뒤 한 번"
            }
          ]
        },
        {
          "type": "key",
          "text": "그래디언트 공식은 딱 두 종류\n· 바이어스 → 1/N · Σ (그 층 dE/du)\n· 가중치 → 1/N · Σ (그 층 dE/du) @ (그 층 입력).T\n어느 층이든, 몇 층이든 이 두 줄로 다 쓴다."
        },
        {
          "type": "h",
          "text": "루프 구조 — 어디서 0으로 초기화하나"
        },
        {
          "type": "code",
          "code": "for n in range(MaxIter):                      # 학습 반복\n    gradbW, gradW = np.zeros((L,1)), np.zeros((L,D))   # 매 반복마다 0으로\n    gradbV, gradV = np.zeros((M,1)), np.zeros((M,L))\n    for i in range(N):                        # 샘플 하나씩 = Σ\n        ...                                   # 순전파 → 역전파 → += 누적\n    bW, oW = bW - alpha*gradbW, oW - alpha*gradW   # 루프 끝나고 한 번 업데이트\n    bV, oV = bV - alpha*gradbV, oV - alpha*gradV",
          "lang": "python"
        },
        {
          "type": "tip",
          "text": "np.zeros 의 shape 은 항상 그 파라미터와 같다. gradW 는 oW 와, gradV 는 oV 와 같은 shape."
        }
      ]
    },
    {
      "title": "PART 1 변동축",
      "blocks": [
        {
          "type": "h",
          "text": "날짜별로 무엇이 바뀌었나"
        },
        {
          "type": "table",
          "caption": "노란 칸 대신 ★ = 직전 날짜에서 바뀐 것",
          "headers": [
            "날짜",
            "바이어스",
            "레이아웃",
            "은닉층",
            "은닉 활성",
            "출력",
            "손실",
            "M"
          ],
          "rows": [
            [
              "11/02",
              "확장행렬",
              "열·루프",
              "1",
              "φ",
              "φ",
              "제곱",
              "3"
            ],
            [
              "11/04",
              "★분리",
              "열·루프",
              "1",
              "φ",
              "φ",
              "제곱",
              "★3/4"
            ],
            [
              "11/09",
              "분리",
              "열·루프",
              "1",
              "φ",
              "φ",
              "제곱",
              "3"
            ],
            [
              "11/11",
              "분리",
              "열·루프",
              "★2",
              "φ",
              "φ",
              "제곱",
              "3"
            ],
            [
              "11/16",
              "분리",
              "열·루프",
              "★3",
              "φ",
              "φ",
              "제곱",
              "3"
            ],
            [
              "11/18",
              "분리",
              "열·루프",
              "1",
              "φ",
              "★softmax",
              "제곱",
              "3/4"
            ],
            [
              "11/23",
              "분리",
              "열·루프",
              "1",
              "★ReLU",
              "softmax",
              "제곱",
              "3/4"
            ],
            [
              "11/25",
              "분리",
              "열·루프",
              "1",
              "★φ",
              "softmax",
              "★CE",
              "3/4"
            ],
            [
              "11/30",
              "분리",
              "★행·루프",
              "1",
              "φ",
              "softmax",
              "★제곱",
              "3"
            ],
            [
              "12/02",
              "분리",
              "★행·배치",
              "1",
              "φ",
              "★φ",
              "제곱",
              "★1"
            ]
          ]
        },
        {
          "type": "h",
          "text": "각 축이 코드 어디를 건드리나"
        },
        {
          "type": "table",
          "caption": "변동축 → 바뀌는 코드 줄",
          "headers": [
            "변동축",
            "바뀌는 코드",
            "바뀌는 계산식"
          ],
          "rows": [
            [
              "바이어스 분리",
              "uh = bW + oW@xi, gradbW·gradbV 신설",
              "\\(\\tilde W\\tilde x\\Rightarrow b_W+Wx\\)"
            ],
            [
              "은닉층 수",
              "순전파 2줄 + 역전파 3줄 복사",
              "한 층 뒤로 줄 반복"
            ],
            [
              "은닉 활성",
              "zi = phi(uh), dEduh의 dphi, 등고선 phi",
              "\\(\\varphi'\\) 자리만"
            ],
            [
              "출력×손실",
              "dEdu = ... 한 줄",
              "\\(\\partial E/\\partial v\\) 전체"
            ],
            [
              "열→행",
              "모든 @ 순서와 .T 위치",
              "\\(Wx\\Leftrightarrow xW\\)"
            ],
            [
              "배치",
              "for i 삭제, += → =",
              "\\(\\sum\\) → np.sum(axis=0) / 행렬곱"
            ]
          ]
        },
        {
          "type": "key",
          "text": "9번의 변경 중 PART 0 뼈대를 건드리는 것은 하나도 없다.\n바뀌는 건 늘 ① dEdu 줄 ② φ' 자리 ③ 블록 반복 횟수 ④ 곱 순서·전치 위치 중 하나."
        },
        {
          "type": "h",
          "text": "데이터 생성 (시험엔 거의 안 나옴, 한 번만 보기)"
        },
        {
          "type": "code",
          "code": "np.random.seed(78)\nN = 100\nx1, x2 = 2*np.random.rand(N)-1, 2*np.random.rand(N)-1   # [-1,1] 균등\nx = np.row_stack((x1, x2))                               # (D,N) = (2,100)\ntf1, tf2 = x1**2+x2**2 < 0.5, x1+x2 < 0                  # 원 안 / 직선 아래\nt2 = np.logical_and(np.logical_not(tf1), tf2)\nt3 = np.logical_and(np.logical_not(tf1), np.logical_not(tf2))\nt  = np.float64(np.row_stack((tf1, t2, t3)))             # (M,N) = (3,100) 원핫",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "row_stack 과 vstack 은 같은 함수다 (11/09만 vstack)."
        }
      ]
    },
    {
      "title": "CH1 확장행렬",
      "blocks": [
        {
          "type": "h",
          "text": "11/02 (17-1) — 출발점"
        },
        {
          "type": "p",
          "text": "N=4 · D=2 · L=2 · M=3 · 은닉 φ · 출력 φ · 제곱오차 · 바이어스를 가중치 행렬 0열에 흡수"
        },
        {
          "type": "math",
          "tex": "\\tilde x=\\begin{pmatrix}1\\\\x_1\\\\x_2\\end{pmatrix},\\qquad u=\\tilde W_{1:}\\,\\tilde x=b_W+Wx"
        },
        {
          "type": "math",
          "tex": "E=\\frac{1}{N}\\sum_{i=1}^{N}\\frac{1}{2}\\left\\|y_i-t_i\\right\\|^{2}"
        },
        {
          "type": "h",
          "text": "코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n#          (L+1,D+1)          (M+1,L+1)\ngradW, gradV = np.zeros((3,3)), np.zeros((4,3))",
              "tex": [
                "\\tilde W:(L{+}1)\\times(D{+}1),\\qquad \\tilde V:(M{+}1)\\times(L{+}1)"
              ],
              "note": "0행은 쓰지 않는 더미, 0열이 바이어스. grad도 같은 shape으로 선언"
            },
            {
              "code": "ti = t[1:, i:i+1]        # (M,1)  t의 0행도 더미\ntx = x[:, i:i+1]         # (D+1,1) 0행이 1\nuh = oW[1:,:]@tx         # (L,1)",
              "tex": [
                "u=\\tilde W_{1:}\\,\\tilde x"
              ],
              "note": "tx 맨 위의 1과 0열이 곱해져 바이어스가 자동으로 더해짐"
            },
            {
              "code": "tz = np.ones((3,1))\ntz[1:,:] = phi(uh)       # (L+1,1) 0행=1\nui = oV[1:,:]@tz         # (M,1)",
              "tex": [
                "\\tilde z=\\begin{pmatrix}1\\\\\\varphi(u)\\end{pmatrix},\\qquad v=\\tilde V_{1:}\\,\\tilde z"
              ],
              "note": "은닉 출력에도 1을 다시 끼워넣어야 출력층 바이어스가 들어감"
            },
            {
              "code": "dEdu = (phi(ui)-ti)*dphi(ui)",
              "tex": [
                "\\frac{\\partial E}{\\partial v}=(y-t)*\\varphi'(v)"
              ]
            },
            {
              "code": "gradV[1:,:] += 1/N*dEdu@tz.T",
              "tex": [
                "\\frac{\\partial E}{\\partial \\tilde V_{1:}}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial v}\\,\\tilde z^{\\top}"
              ],
              "note": "(M,1)@(1,L+1)=(M,L+1). 결과의 0열이 곧 바이어스 그래디언트"
            },
            {
              "code": "dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)",
              "tex": [
                "\\frac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)"
              ],
              "note": "[1:,1:] — 0행(더미)과 0열(바이어스)을 둘 다 뺀다. 바이어스는 앞 층으로 역전파되지 않음"
            },
            {
              "code": "gradW[1:,:] += 1/N*dEduh@tx.T\noW, oV = oW - alpha*gradW, oV - alpha*gradV",
              "tex": [
                "\\frac{\\partial E}{\\partial \\tilde W_{1:}}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial u}\\,\\tilde x^{\\top}"
              ]
            }
          ]
        },
        {
          "type": "key",
          "text": "[1:,:] 는 '행'을 자른다 = 0행(더미)을 뺀다.\n바이어스는 '0열'에 있어서 그대로 계산된다. 바이어스를 버리는 게 아니다!"
        },
        {
          "type": "math",
          "tex": "\\begin{pmatrix}d_1\\d_2\\end{pmatrix}\\begin{pmatrix}1&x_1&x_2\\end{pmatrix}=\\begin{pmatrix}\\boxed{d_1}&d_1x_1&d_1x_2\\\\\\boxed{d_2}&d_2x_1&d_2x_2\\end{pmatrix}"
        },
        {
          "type": "p",
          "text": "박스 친 0열 = 바이어스 그래디언트. \\(\\dfrac{\\partial u_k}{\\partial w_{k0}}=1\\) 이라서 1이 곱해져도 값이 그대로다. (여기서 \\(d_k\\) 는 dEduh 의 \\(k\\)번째 성분)"
        }
      ]
    },
    {
      "title": "CH2 바이어스 분리",
      "blocks": [
        {
          "type": "h",
          "text": "11/04 (18-1, 18-2) · 11/09 동일"
        },
        {
          "type": "p",
          "text": "N=100 · D=2 · L=7 · M=3 (18-2는 L=11, M=4) · 은닉 φ · 출력 φ · 제곱오차"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/02 확장행렬",
          "before": "oW = np.random.rand(L+1,D+1)\noV = np.random.rand(M+1,L+1)\ntx = x[:, i:i+1]                 # 0행이 1\nuh = oW[1:,:]@tx\ntz = np.ones((L+1,1)); tz[1:,:] = phi(uh)\nui = oV[1:,:]@tz\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradV[1:,:] += 1/N*dEdu@tz.T\ndEduh = dphi(uh)*(oV[1:,1:].T@dEdu)\ngradW[1:,:] += 1/N*dEduh@tx.T",
          "afterLabel": "11/04 분리",
          "after": ">>bW, oW = np.random.rand(L,1), np.random.rand(L,D)\n>>bV, oV = np.random.rand(M,1), np.random.rand(M,L)\nxi = x[:, i:i+1]\n>>uh = bW + oW@xi\n>>zi = phi(uh)\n>>ui = bV + oV@zi\ndEdu = (phi(ui)-ti)*dphi(ui)\n>>gradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\n>>dEduh = dphi(uh)*(oV.T@dEdu)\n>>gradbW += 1/N*dEduh\ngradW  += 1/N*dEduh@xi.T",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 계산식 변화"
        },
        {
          "type": "math",
          "tex": "\\tilde W_{1:}\\tilde x\\;\\Longrightarrow\\;b_W+Wx"
        },
        {
          "type": "math",
          "tex": "\\text{새로 생김: }\\frac{\\partial E}{\\partial b_V}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial v},\\qquad\\frac{\\partial E}{\\partial b_W}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial u}"
        },
        {
          "type": "math",
          "tex": "\\varphi'(u)*\\left(\\tilde V_{1:,1:}^{\\top}\\frac{\\partial E}{\\partial v}\\right)\\;\\Longrightarrow\\;\\varphi'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)"
        },
        {
          "type": "p",
          "text": "바이어스 식은 가중치 식에서 뒤의 \\((\\cdot)^{\\top}\\) 만 없는 모양. \\(b\\) 로 미분하면 계수가 1이기 때문."
        },
        {
          "type": "h",
          "text": "③ 코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "gradbW, gradW = np.zeros((L,1)), np.zeros((L,D))\ngradbV, gradV = np.zeros((M,1)), np.zeros((M,L))",
              "tex": [
                "b_W:(L,1)\\quad W:(L,D)\\quad b_V:(M,1)\\quad V:(M,L)"
              ],
              "note": "shape 규칙: (그 층 노드 수, 앞 층 노드 수)"
            },
            {
              "code": "ti = t[:, i:i+1]      # (M,1)\nxi = x[:, i:i+1]      # (D,1)\nuh = bW + oW@xi       # (L,1)\nzi = phi(uh)\nui = bV + oV@zi       # (M,1)",
              "tex": [
                "u=b_W+Wx,\\quad z=\\varphi(u),\\quad v=b_V+Vz"
              ],
              "note": "t 도 더미 행이 없어져 t[:, ...] 그대로"
            },
            {
              "code": "gradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T",
              "tex": [
                "\\frac{\\partial E}{\\partial b_V}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial v},\\quad\\frac{\\partial E}{\\partial V}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial v}z^{\\top}"
              ]
            },
            {
              "code": "dEduh = dphi(uh)*(oV.T@dEdu)\ngradbW += 1/N*dEduh\ngradW  += 1/N*dEduh@xi.T",
              "tex": [
                "\\frac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)"
              ],
              "note": "(L,M)@(M,1)=(L,1) 로 shape 확인"
            }
          ]
        },
        {
          "type": "h",
          "text": "결정경계 그리기도 바뀜"
        },
        {
          "type": "code",
          "code": "uuh = [0 for k in range(L)]\nfor k in range(L):\n>>    uuh[k] = bW[k,0] + oW[k,0]*xx1 + oW[k,1]*xx2\nyy = [0 for j in range(M)]\nfor j in range(M):\n>>    uu = bV[j,0]\n    for k in range(L):\n        uu += oV[j,k]*phi(uuh[k])\n    yy[j] = phi(uu)\nfor j in range(M):\n    ax.contour(xx1, xx2, yy[j], [0.5])     # y = 0.5 인 선이 결정경계",
          "lang": "python"
        },
        {
          "type": "math",
          "tex": "u_k=b_{W,k}+W_{k1}x_1+W_{k2}x_2,\\qquad y_j=\\varphi\\!\\left(b_{V,j}+\\sum_{k=1}^{L}V_{jk}\\varphi(u_k)\\right)"
        }
      ]
    },
    {
      "title": "CH3 은닉층 2개",
      "blocks": [
        {
          "type": "h",
          "text": "11/11 — 블록 복사"
        },
        {
          "type": "p",
          "text": "L1=4 · L2=3 · M=3 · 기호가 b1,W1 / b2,W2 / b3,W3 으로 바뀜 (내용은 같음)"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/04 은닉 1개",
          "before": "uh = bW + oW@xi\nzi = phi(uh)\nui = bV + oV@zi\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\ndEduh = dphi(uh)*(oV.T@dEdu)\ngradbW += 1/N*dEduh\ngradW  += 1/N*dEduh@xi.T",
          "afterLabel": "11/11 은닉 2개",
          "after": "uh1 = b1 + W1@xi\nz1  = phi(uh1)\n>>uh2 = b2 + W2@z1\n>>z2  = phi(uh2)\nui  = b3 + W3@z2\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradb3 += 1/N*dEdu\ngradW3 += 1/N*dEdu@z2.T\n>>dEduh2 = dphi(uh2)*(W3.T@dEdu)\n>>gradb2 += 1/N*dEduh2\n>>gradW2 += 1/N*dEduh2@z1.T\ndEduh1 = dphi(uh1)*(W2.T@dEduh2)\ngradb1 += 1/N*dEduh1\ngradW1 += 1/N*dEduh1@xi.T",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 계산식 변화"
        },
        {
          "type": "math",
          "tex": "u_1=b_1+W_1x,\\quad\\boxed{u_2=b_2+W_2z_1},\\quad v=b_3+W_3z_2"
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\frac{\\partial E}{\\partial v}\\right)\\;\\to\\;\\frac{\\partial E}{\\partial u_1}=\\varphi'(u_1)*\\left(W_2^{\\top}\\frac{\\partial E}{\\partial u_2}\\right)"
        },
        {
          "type": "key",
          "text": "괄호 안은 항상 '바로 뒤 층에서 방금 계산한 값'. 가중치 그래디언트 뒤에는 '그 층 입력'.T"
        },
        {
          "type": "h",
          "text": "③ 코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "b1, W1 = np.random.rand(L1,1), np.random.rand(L1,D)\nb2, W2 = np.random.rand(L2,1), np.random.rand(L2,L1)\nb3, W3 = np.random.rand(M,1),  np.random.rand(M,L2)",
              "tex": [
                "W_1:(L_1,D),\\quad W_2:(L_2,L_1),\\quad W_3:(M,L_2)"
              ]
            },
            {
              "code": "dEdu = (phi(ui)-ti)*dphi(ui)\ngradb3 += 1/N*dEdu\ngradW3 += 1/N*dEdu@z2.T",
              "tex": [
                "\\frac{\\partial E}{\\partial W_3}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial v}\\,z_2^{\\top}"
              ],
              "note": "W3 의 입력은 z2"
            },
            {
              "code": ">>dEduh2 = dphi(uh2)*(W3.T@dEdu)\n>>gradb2 += 1/N*dEduh2\n>>gradW2 += 1/N*dEduh2@z1.T",
              "tex": [
                "\\frac{\\partial E}{\\partial W_2}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial u_2}\\,z_1^{\\top}"
              ],
              "note": "새 블록. W2 의 입력은 z1"
            },
            {
              "code": "dEduh1 = dphi(uh1)*(W2.T@dEduh2)\ngradb1 += 1/N*dEduh1\ngradW1 += 1/N*dEduh1@xi.T",
              "tex": [
                "\\frac{\\partial E}{\\partial W_1}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial u_1}\\,x^{\\top}"
              ],
              "note": "W1 의 입력은 x"
            }
          ]
        },
        {
          "type": "h",
          "text": "결정경계도 한 층 더 중첩"
        },
        {
          "type": "code",
          "code": "uuh1 = [0 for l in range(L1)]\nfor l in range(L1):\n    uuh1[l] = b1[l,0] + W1[l,0]*xx1 + W1[l,1]*xx2\n>>uuh2 = [0 for k in range(L2)]\n>>for k in range(L2):\n>>    uuh2[k] = b2[k,0]\n>>    for l in range(L1):\n>>        uuh2[k] += W2[k,l]*phi(uuh1[l])\nyy = [0 for j in range(M)]\nfor j in range(M):\n    uu = b3[j,0]\n    for k in range(L2):\n        uu += W3[j,k]*phi(uuh2[k])\n    yy[j] = phi(uu)",
          "lang": "python"
        }
      ]
    },
    {
      "title": "CH4 은닉층 3개",
      "blocks": [
        {
          "type": "h",
          "text": "11/16 (19-2) — 일반화"
        },
        {
          "type": "p",
          "text": "L1=6 · L2=5 · L3=4 · M=3"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/11 은닉 2개",
          "before": "uh2 = b2 + W2@z1\nz2  = phi(uh2)\nui  = b3 + W3@z2\ndEduh2 = dphi(uh2)*(W3.T@dEdu)\ngradb2 += 1/N*dEduh2\ngradW2 += 1/N*dEduh2@z1.T",
          "afterLabel": "11/16 은닉 3개",
          "after": "uh2 = b2 + W2@z1\nz2  = phi(uh2)\n>>uh3 = b3 + W3@z2\n>>z3  = phi(uh3)\n>>ui  = b4 + W4@z3\n>>dEduh3 = dphi(uh3)*(W4.T@dEdu)\n>>gradb3 += 1/N*dEduh3\n>>gradW3 += 1/N*dEduh3@z2.T\n>>dEduh2 = dphi(uh2)*(W3.T@dEduh3)\ngradb2 += 1/N*dEduh2\ngradW2 += 1/N*dEduh2@z1.T",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 몇 층이든 쓰는 일반식"
        },
        {
          "type": "math",
          "tex": "u_k=b_k+W_kz_{k-1},\\qquad z_k=\\varphi(u_k),\\qquad z_0=x"
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial E}{\\partial u_k}=\\varphi'(u_k)*\\left(W_{k+1}^{\\top}\\frac{\\partial E}{\\partial u_{k+1}}\\right)"
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial E}{\\partial b_k}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial u_k},\\qquad\\frac{\\partial E}{\\partial W_k}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial u_k}\\,z_{k-1}^{\\top}"
        },
        {
          "type": "p",
          "text": "마지막 층은 \\(\\partial E/\\partial u_{K+1}\\) 대신 \\(\\partial E/\\partial v\\) (dEdu)."
        },
        {
          "type": "warn",
          "text": "층을 늘릴 때 가장 많이 틀리는 곳: 기존 dEduh2 줄의 W3.T@dEdu 를 W3.T@dEduh3 으로 고치는 것을 잊는 것. 역전파는 반드시 바로 뒤 층 값을 받는다."
        },
        {
          "type": "h",
          "text": "③ 코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "dEdu = (phi(ui)-ti)*dphi(ui)\ngradb4 += 1/N*dEdu\ngradW4 += 1/N*dEdu@z3.T",
              "tex": [
                "\\frac{\\partial E}{\\partial W_4}=\\frac{1}{N}\\sum\\frac{\\partial E}{\\partial v}\\,z_3^{\\top}"
              ]
            },
            {
              "code": ">>dEduh3 = dphi(uh3)*(W4.T@dEdu)\n>>gradb3 += 1/N*dEduh3\n>>gradW3 += 1/N*dEduh3@z2.T",
              "tex": [
                "\\frac{\\partial E}{\\partial u_3}=\\varphi'(u_3)*\\left(W_4^{\\top}\\frac{\\partial E}{\\partial v}\\right)"
              ],
              "note": "새 블록"
            },
            {
              "code": "dEduh2 = dphi(uh2)*(W3.T@dEduh3)\ndEduh1 = dphi(uh1)*(W2.T@dEduh2)",
              "tex": [
                "\\frac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\frac{\\partial E}{\\partial u_3}\\right)"
              ],
              "note": "이어받는 대상이 한 칸씩 밀림"
            }
          ]
        }
      ]
    },
    {
      "title": "CH5 softmax",
      "blocks": [
        {
          "type": "h",
          "text": "11/18 (20-1, 20-2) — 야코비안 등장"
        },
        {
          "type": "p",
          "text": "은닉 1개로 복귀 · L=7 · M=3 (20-2는 L=11, M=4) · 은닉 φ · 출력 softmax · 손실은 여전히 제곱오차"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/16 출력 φ",
          "before": "dEdu = (phi(ui)-ti)*dphi(ui)",
          "afterLabel": "11/18 출력 softmax",
          "after": ">>soft  = lambda u: np.exp(u)/np.sum(np.exp(u))\n>>dsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T\n>>dEdu = dsoft(ui).T@(soft(ui)-ti)",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 계산식 변화"
        },
        {
          "type": "math",
          "tex": "y_j=\\mathrm{soft}(v)_j=\\frac{e^{v_j}}{\\sum_{m=1}^{M}e^{v_m}},\\qquad\\sum_j y_j=1"
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y\\,y^{\\top}\\qquad\\frac{\\partial y_j}{\\partial v_m}=\\begin{cases}y_j(1-y_j)&j=m\\\\-y_jy_m&j\\neq m\\end{cases}"
        },
        {
          "type": "key",
          "text": "φ 는 성분별 함수라 미분이 벡터 → 성분별 곱 *\nsoftmax 는 M개가 얽혀 미분이 (M,M) 행렬 → 행렬곱 @"
        },
        {
          "type": "math",
          "tex": "(y-t)*\\varphi'(v)\\;\\Longrightarrow\\;\\left(\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\!\\top}(y-t)"
        },
        {
          "type": "h",
          "text": "③ 코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "soft = lambda u: np.exp(u)/np.sum(np.exp(u))",
              "tex": [
                "\\mathrm{soft}(v)_j=\\frac{e^{v_j}}{\\sum_{m}e^{v_m}}"
              ],
              "note": "ui 가 (M,1) 이라 np.sum 이 M개 전부를 더함"
            },
            {
              "code": "dsoft = lambda u: np.diag((soft(u).T)[0]) \\\n                  - soft(u)@soft(u).T",
              "tex": [
                "\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y\\,y^{\\top}"
              ],
              "note": "(soft(u).T)[0]: (M,1)을 1차원으로 편 것 → np.diag 로 (M,M). soft(u)@soft(u).T 는 (M,1)@(1,M)=(M,M)"
            },
            {
              "code": "dEdu = dsoft(ui).T@(soft(ui)-ti)     # (M,M)@(M,1)=(M,1)",
              "tex": [
                "\\frac{\\partial E}{\\partial v}=\\left(\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\!\\top}(y-t)"
              ],
              "note": "야코비안은 대칭이라 .T 가 없어도 값은 같지만 코드는 명시"
            },
            {
              "code": "gradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\ndEduh = dphi(uh)*(oV.T@dEdu)",
              "tex": [
                "\\text{그대로}"
              ],
              "note": "dEdu 만 바뀌면 아래 줄은 하나도 안 바뀜"
            }
          ]
        },
        {
          "type": "h",
          "text": "결정경계: φ 대신 softmax"
        },
        {
          "type": "code",
          "code": "uu = [0 for j in range(M)]\nfor j in range(M):\n    uu[j] = bV[j,0]\n    for k in range(L):\n        uu[j] += oV[j,k]*phi(uuh[k])\n>>sigma = 0\n>>for j in range(M):\n>>    sigma += np.exp(uu[j])          # 분모 먼저\n>>yy = [0 for j in range(M)]\n>>for j in range(M):\n>>    yy[j] = np.exp(uu[j]) / sigma   # phi(uu) 였던 자리",
          "lang": "python"
        },
        {
          "type": "warn",
          "text": "20-2 코드는 soft/dsoft 를 정의해 놓고 학습 루프는 (phi(ui)-ti)*dphi(ui) 를 쓴다. 그림만 softmax. 그날 의도는 20-1(주석) 쪽."
        }
      ]
    },
    {
      "title": "CH6 ReLU",
      "blocks": [
        {
          "type": "h",
          "text": "11/23 (21-1, 21-2) — 은닉 활성함수 교체"
        },
        {
          "type": "p",
          "text": "L=7 · M=3 (21-2는 L=10, M=4) · 은닉 ReLU · 출력 softmax · 제곱오차"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/18 은닉 φ",
          "before": "zi = phi(uh)\ndEduh = dphi(uh)*(oV.T@dEdu)\nuu[j] += oV[j,k]*phi(uuh[k])      # 등고선",
          "afterLabel": "11/23 은닉 ReLU",
          "after": ">>ReLU  = lambda u: (u>0)*u\n>>dReLU = lambda u: u>0\n>>zi = ReLU(uh)\n>>dEduh = dReLU(uh)*(oV.T@dEdu)\n>>uu[j] += oV[j,k]*ReLU(uuh[k])   # 등고선",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 계산식 변화"
        },
        {
          "type": "math",
          "tex": "\\mathrm{ReLU}(u)=\\max(0,u),\\qquad\\mathrm{ReLU}'(u)=\\begin{cases}1&u>0\\\\0&u\\le0\\end{cases}"
        },
        {
          "type": "math",
          "tex": "\\varphi'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)\\;\\Longrightarrow\\;\\mathrm{ReLU}'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)"
        },
        {
          "type": "key",
          "text": "바뀌는 건 φ' 자리 하나. 출력층(dEdu 줄)은 11/18과 완전히 같다.\nu ≤ 0 인 노드는 ReLU' = 0 이라 역전파가 끊긴다."
        },
        {
          "type": "p",
          "text": "(u>0) 은 True/False 배열이고 숫자와 곱하면 1/0 으로 계산된다. 그래서 dReLU 는 비교식 그대로 둬도 된다."
        },
        {
          "type": "warn",
          "text": "21-2 코드 139행 dEduh = ReLU(uh)*(oV.T@dEdu) 는 오타. dReLU(uh) 여야 한다. 역전파 줄에는 반드시 프라임 붙은 함수."
        }
      ]
    },
    {
      "title": "CH7 교차엔트로피",
      "blocks": [
        {
          "type": "h",
          "text": "11/25 (22-1, 22-2) — 식이 확 줄어든다"
        },
        {
          "type": "p",
          "text": "L=7 · M=3 (22-2는 L=11, M=4) · 은닉 φ (ReLU에서 복귀) · 출력 softmax · 교차엔트로피"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/23 제곱오차",
          "before": "dsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T\ndEdu = dsoft(ui).T@(soft(ui)-ti)",
          "afterLabel": "11/25 교차엔트로피",
          "after": ">>#  dsoft 자체가 필요 없어짐\n>>dEdu = soft(ui) - ti",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 계산식 변화"
        },
        {
          "type": "math",
          "tex": "E_{\\text{CE}}=-\\frac{1}{N}\\sum_{i=1}^{N}\\sum_{j=1}^{M}t_{ij}\\log y_{ij}"
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial E}{\\partial v}=y-t"
        },
        {
          "type": "h",
          "text": "왜 야코비안이 사라지나 (유도)"
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial E}{\\partial v_m}=-\\sum_{j}\\frac{t_j}{y_j}\\cdot\\frac{\\partial y_j}{\\partial v_m}=-\\sum_j\\frac{t_j}{y_j}\\cdot y_j([j{=}m]-y_m)"
        },
        {
          "type": "math",
          "tex": "=-\\sum_j t_j([j{=}m]-y_m)=-t_m+y_m\\sum_j t_j=y_m-t_m"
        },
        {
          "type": "p",
          "text": "마지막에 원핫이라 \\(\\sum_j t_j=1\\) 을 쓴다. (\\([j{=}m]\\) 은 j=m 이면 1, 아니면 0)"
        },
        {
          "type": "key",
          "text": "dEdu = soft(ui) - ti\n코드 한 줄, 수식 한 줄. 10개 코드 중 가장 간단한 출력층.\n아래 5줄(gradbV ~ gradW)은 11/04부터 한 글자도 안 바뀌었다."
        }
      ]
    },
    {
      "title": "CH8 행 레이아웃",
      "blocks": [
        {
          "type": "h",
          "text": "11/30 (23-2) — 전치가 전부 뒤집힌다"
        },
        {
          "type": "p",
          "text": "L=7 · M=3 · 출력 softmax · 제곱오차 · 샘플 하나 = 행벡터 (1,D)"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "열 — 샘플 (D,1)",
          "before": "x = np.row_stack((x1, x2))       # (D,N)\nbW, oW = np.random.rand(L,1), np.random.rand(L,D)\nbV, oV = np.random.rand(M,1), np.random.rand(M,L)\nxi = x[:, i:i+1]                 # (D,1)\nuh = bW + oW@xi\nui = bV + oV@zi\ngradV  += 1/N*dEdu@zi.T\ndEduh  = dphi(uh)*(oV.T@dEdu)\ngradW  += 1/N*dEduh@xi.T",
          "afterLabel": "행 — 샘플 (1,D)",
          "after": ">>x = np.column_stack((x1, x2))    # (N,D)\n>>bW, oW = np.random.rand(1,L), np.random.rand(D,L)\n>>bV, oV = np.random.rand(1,M), np.random.rand(L,M)\n>>xi = x[i:i+1, :]                # (1,D)\n>>uh = bW + xi@oW\n>>ui = bV + zi@oV\n>>gradV  += 1/N*zi.T@dEdu\n>>dEduh  = (dEdu@oV.T)*dphi(uh)\n>>gradW  += 1/N*xi.T@dEduh",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② 규칙 한 줄"
        },
        {
          "type": "key",
          "text": "행 레이아웃은 모든 곱의 순서를 뒤집고 전치를 반대쪽으로 옮긴다.\n가중치 shape 은 (입력 차원, 출력 차원)."
        },
        {
          "type": "math",
          "tex": "Wx\\;\\Longleftrightarrow\\;xW,\\qquad\\frac{\\partial E}{\\partial v}z^{\\top}\\;\\Longleftrightarrow\\;z^{\\top}\\frac{\\partial E}{\\partial v}"
        },
        {
          "type": "math",
          "tex": "\\varphi'(u)*\\left(V^{\\top}\\frac{\\partial E}{\\partial v}\\right)\\;\\Longleftrightarrow\\;\\left(\\frac{\\partial E}{\\partial v}V^{\\top}\\right)*\\varphi'(u)"
        },
        {
          "type": "h",
          "text": "③ 코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "dsoft = lambda u: np.diag(soft(u)[0]) - soft(u).T@soft(u)\ndEdu = (soft(ui) - ti)@dsoft(ui)        # (1,M)",
              "tex": [
                "\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y^{\\top}y,\\qquad\\frac{\\partial E}{\\partial v}=(y-t)\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}"
              ],
              "note": "행벡터라 soft(u)[0] 로 펴고, yᵀy 가 (M,1)@(1,M)=(M,M)"
            },
            {
              "code": "gradbV += 1/N*dEdu             # (1,M)\ngradV  += 1/N*zi.T@dEdu       # (L,M)",
              "tex": [
                "\\frac{\\partial E}{\\partial V}=\\frac{1}{N}\\sum z^{\\top}\\frac{\\partial E}{\\partial v}"
              ],
              "note": "바이어스 줄은 전치가 없어서 그대로"
            },
            {
              "code": "dEduh = (dEdu@oV.T)*dphi(uh)  # (1,L)\ngradW  += 1/N*xi.T@dEduh      # (D,L)",
              "tex": [
                "\\frac{\\partial E}{\\partial u}=\\left(\\frac{\\partial E}{\\partial v}V^{\\top}\\right)*\\varphi'(u),\\quad\\frac{\\partial E}{\\partial W}=\\frac{1}{N}\\sum x^{\\top}\\frac{\\partial E}{\\partial u}"
              ],
              "note": "(1,M)@(M,L)=(1,L), (D,1)@(1,L)=(D,L)"
            }
          ]
        },
        {
          "type": "h",
          "text": "등고선 인덱스도 전치"
        },
        {
          "type": "code",
          "code": "for k in range(L):\n>>    uuh[k] = bW[0,k] + oW[0,k]*xx1 + oW[1,k]*xx2   # 열 방식: bW[k,0], oW[k,0], oW[k,1]\nfor j in range(M):\n>>    uu[j] = bV[0,j]\n    for k in range(L):\n>>        uu[j] += oV[k,j]*phi(uuh[k])               # 열 방식: oV[j,k]",
          "lang": "python"
        }
      ]
    },
    {
      "title": "CH9 배치 벡터화",
      "blocks": [
        {
          "type": "h",
          "text": "12/02 (24-1) — for 루프 제거"
        },
        {
          "type": "p",
          "text": "N=100 · D=2 · L=5 · M=1 (원 안/밖 2분류) · 은닉 φ · 출력 φ · 제곱오차"
        },
        {
          "type": "h",
          "text": "① 바뀐 부분"
        },
        {
          "type": "diff",
          "beforeLabel": "11/30 샘플 1개씩",
          "before": "for i in range(N):\n    xi = x[i:i+1, :]          # (1,D)\n    uh = bW + xi@oW           # (1,L)\n    zi = phi(uh)\n    ui = bV + zi@oV           # (1,M)\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu        # 누적\n    gradV  += 1/N*zi.T@dEdu\n    dEduh  = (dEdu@oV.T)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*xi.T@dEduh",
          "afterLabel": "12/02 N개 한꺼번에",
          "after": ">># for 루프 없음\n>>uh = b1 + xx@W1                       # (N,L)\n>>zz = phi(uh)                          # (N,L)\n>>uu = b2 + zz@W2                       # (N,M)\n>>dEdu = (phi(uu)-tt)*dphi(uu)          # (N,M)\n>>gradb2 = 1/N*np.sum(dEdu, axis=0)     # = (누적 아님)\n>>gradW2 = 1/N*zz.T@dEdu\n>>dEduh  = (dEdu@W2.T)*dphi(uh)         # (N,L)\n>>gradb1 = 1/N*np.sum(dEduh, axis=0)\n>>gradW1 = 1/N*xx.T@dEduh",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "② Σ 가 사라진 자리"
        },
        {
          "type": "math",
          "tex": "\\frac{1}{N}\\sum_{i=1}^{N}\\frac{\\partial E}{\\partial v_i}\\;\\Longrightarrow\\;\\texttt{np.sum(dEdu, axis=0)}"
        },
        {
          "type": "math",
          "tex": "\\frac{1}{N}\\sum_{i=1}^{N}z_i^{\\top}\\frac{\\partial E}{\\partial v_i}\\;\\Longrightarrow\\;\\frac{1}{N}Z^{\\top}\\frac{\\partial E}{\\partial V_{\\text{out}}}"
        },
        {
          "type": "key",
          "text": "바이어스 → 샘플 축(axis=0)으로 더한다.\n가중치 → 행렬곱이 합을 대신한다. (Zᵀ A)ₖⱼ 가 이미 Σᵢ Zᵢₖ Aᵢⱼ 이기 때문.\n누적할 게 없으니 += 가 아니라 = 이다."
        },
        {
          "type": "h",
          "text": "③ 코드 ↔ 계산식"
        },
        {
          "type": "cm",
          "lang": "python",
          "rows": [
            {
              "code": "xx = np.column_stack((x1, x2))                      # (N,2)\ntt = np.column_stack((np.float64(x1**2+x2**2 < 0.5),))   # (N,1)\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)",
              "tex": [
                "X:(N,D),\\quad W_1:(D,L),\\quad W_2:(L,M)"
              ],
              "note": "b1 은 (L,) 1차원 — (N,L) 에 더하면 모든 행에 자동 복사(브로드캐스팅)"
            },
            {
              "code": "uh = b1 + xx@W1\nzz = phi(uh)\nuu = b2 + zz@W2",
              "tex": [
                "U=b_1+XW_1,\\quad Z=\\varphi(U),\\quad V_{\\text{out}}=b_2+ZW_2"
              ]
            },
            {
              "code": "gradb2 = 1/N*np.sum(dEdu, axis=0)\ngradW2 = 1/N*zz.T@dEdu          # (L,N)@(N,M)=(L,M)",
              "tex": [
                "\\frac{\\partial E}{\\partial W_2}=\\frac{1}{N}Z^{\\top}\\frac{\\partial E}{\\partial V_{\\text{out}}}"
              ]
            },
            {
              "code": "dEduh  = (dEdu@W2.T)*dphi(uh)   # (N,L)\ngradb1 = 1/N*np.sum(dEduh, axis=0)\ngradW1 = 1/N*xx.T@dEduh         # (D,N)@(N,L)=(D,L)",
              "tex": [
                "\\frac{\\partial E}{\\partial U}=\\left(\\frac{\\partial E}{\\partial V_{\\text{out}}}W_2^{\\top}\\right)*\\varphi'(U)"
              ]
            }
          ]
        },
        {
          "type": "h",
          "text": "등고선도 벡터화 — 그래서 reshape 연습을 했던 것"
        },
        {
          "type": "code",
          "code": "xx1, xx2 = np.meshgrid(x1, x2)                              # (50,50)\n>>XX = np.column_stack((xx1.reshape(-1), xx2.reshape(-1)))  # (2500,2)\n>>UH = b1 + XX@W1                                           # (2500,L)\n>>UU = b2 + phi(UH)@W2                                      # (2500,1)\n>>YY = phi(UU)\n>>yy = YY.reshape(xx1.shape)                                 # (50,50)\nax.contour(xx1, xx2, yy, [0.5])",
          "lang": "python"
        },
        {
          "type": "table",
          "caption": "reshape 정리",
          "headers": [
            "코드",
            "의미",
            "결과"
          ],
          "rows": [
            [
              "a.reshape(2,3)",
              "지정한 모양",
              "(2,3)"
            ],
            [
              "a.reshape(-1)",
              "1차원으로 펴기",
              "(6,)"
            ],
            [
              "a.reshape(1,-1)",
              "행벡터",
              "(1,6)"
            ],
            [
              "a.reshape(-1,1)",
              "열벡터",
              "(6,1)"
            ]
          ]
        },
        {
          "type": "p",
          "text": "-1 은 '나머지는 알아서 계산' 이라는 뜻."
        }
      ]
    },
    {
      "title": "PART 3 조합표",
      "blocks": [
        {
          "type": "h",
          "text": "dEdu 는 출력함수 × 손실함수로만 정해진다"
        },
        {
          "type": "table",
          "caption": "출력층 조합표 (시험 핵심)",
          "headers": [
            "출력",
            "손실",
            "∂E/∂v",
            "코드",
            "등장"
          ],
          "rows": [
            [
              "φ",
              "제곱",
              "\\((y-t)*\\varphi'(v)\\)",
              "(phi(ui)-ti)*dphi(ui)",
              "11/02~16, 12/02"
            ],
            [
              "softmax",
              "제곱",
              "\\(\\left(\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)\\)",
              "dsoft(ui).T@(soft(ui)-ti)",
              "11/18, 23, 30"
            ],
            [
              "softmax",
              "CE",
              "\\(y-t\\)",
              "soft(ui) - ti",
              "11/25"
            ]
          ]
        },
        {
          "type": "math",
          "tex": "\\varphi'(v)=\\frac{e^{-v}}{\\left(1+e^{-v}\\right)^{2}}\\qquad\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y\\,y^{\\top}"
        },
        {
          "type": "h",
          "text": "은닉 활성함수 비교"
        },
        {
          "type": "table",
          "caption": "φ 자리에 들어가는 것",
          "headers": [
            "활성함수",
            "함수",
            "미분",
            "코드"
          ],
          "rows": [
            [
              "시그모이드",
              "\\(\\frac{1}{1+e^{-u}}\\)",
              "\\(\\frac{e^{-u}}{(1+e^{-u})^2}\\)",
              "phi / dphi"
            ],
            [
              "ReLU",
              "\\(\\max(0,u)\\)",
              "\\(\\mathbf{1}[u>0]\\)",
              "(u>0)*u / u>0"
            ]
          ]
        },
        {
          "type": "key",
          "text": "은닉 활성을 바꿔도 dEdu 줄은 안 바뀐다.\n출력·손실을 바꿔도 dEduh 줄 구조는 안 바뀐다.\n두 축은 완전히 독립."
        }
      ]
    },
    {
      "title": "PART 4 함정 노트",
      "blocks": [
        {
          "type": "h",
          "text": "1. 역전파 줄에는 프라임 함수 — 11/23 (21-2)"
        },
        {
          "type": "diff",
          "beforeLabel": "파일에 적힌 코드",
          "before": "dEduh = ReLU(uh)*(oV.T@dEdu)",
          "afterLabel": "맞는 코드",
          "after": ">>dEduh = dReLU(uh)*(oV.T@dEdu)",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "2. 출력·손실이 안 맞는 코드 — 11/18 (20-2)"
        },
        {
          "type": "p",
          "text": "soft/dsoft 를 정의해 놓고 학습은 (phi(ui)-ti)*dphi(ui). 조합표의 어느 행인지 항상 확인."
        },
        {
          "type": "h",
          "text": "3. 확장행렬에서 0열 빼기 — 11/02"
        },
        {
          "type": "code",
          "code": "dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)       # [1:,1:] 둘 다 필요",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "바이어스 열은 앞 층으로 역전파되지 않는다. 바이어스는 앞 층 출력과 무관한 상수이기 때문."
        },
        {
          "type": "h",
          "text": "4. 층을 늘릴 때 이어받는 대상 밀기 — 11/11 → 11/16"
        },
        {
          "type": "diff",
          "beforeLabel": "은닉 2개",
          "before": "dEduh2 = dphi(uh2)*(W3.T@dEdu)",
          "afterLabel": "은닉 3개",
          "after": ">>dEduh2 = dphi(uh2)*(W3.T@dEduh3)",
          "lang": "python"
        },
        {
          "type": "h",
          "text": "5. 행 레이아웃 등고선 인덱스 — 11/30"
        },
        {
          "type": "table",
          "caption": "열 방식 vs 행 방식 인덱스",
          "headers": [
            "항목",
            "열",
            "행"
          ],
          "rows": [
            [
              "은닉 바이어스",
              "bW[k,0]",
              "bW[0,k]"
            ],
            [
              "은닉 가중치",
              "oW[k,0], oW[k,1]",
              "oW[0,k], oW[1,k]"
            ],
            [
              "출력 가중치",
              "oV[j,k]",
              "oV[k,j]"
            ]
          ]
        },
        {
          "type": "key",
          "text": "shape 검산 습관: 곱하는 두 행렬의 가운데 숫자가 같아야 한다.\n(L,M)@(M,1)=(L,1)   (1,D)@(D,L)=(1,L)   (D,N)@(N,L)=(D,L)\n그래디언트는 항상 해당 파라미터와 같은 shape."
        }
      ]
    },
    {
      "title": "shape·numpy",
      "blocks": [
        {
          "type": "h",
          "text": "shape 빠른 참조"
        },
        {
          "type": "table",
          "caption": "레이아웃별 shape",
          "headers": [
            "항목",
            "열 (11/02~25)",
            "행 (11/30)",
            "배치 (12/02)"
          ],
          "rows": [
            [
              "입력 x",
              "(D,1)",
              "(1,D)",
              "(N,D)"
            ],
            [
              "W (은닉)",
              "(L,D)",
              "(D,L)",
              "(D,L)"
            ],
            [
              "b_W",
              "(L,1)",
              "(1,L)",
              "(L,)"
            ],
            [
              "u, z",
              "(L,1)",
              "(1,L)",
              "(N,L)"
            ],
            [
              "V (출력)",
              "(M,L)",
              "(L,M)",
              "(L,M)"
            ],
            [
              "b_V",
              "(M,1)",
              "(1,M)",
              "(M,)"
            ],
            [
              "v, t, dEdu",
              "(M,1)",
              "(1,M)",
              "(N,M)"
            ],
            [
              "dEduh",
              "(L,1)",
              "(1,L)",
              "(N,L)"
            ]
          ]
        },
        {
          "type": "tip",
          "text": "dEdu 는 v(ui) 와, dEduh 는 u(uh) 와 항상 같은 shape."
        },
        {
          "type": "h",
          "text": "자주 쓰는 numpy"
        },
        {
          "type": "table",
          "caption": "코드 ↔ 수식",
          "headers": [
            "코드",
            "의미",
            "수식"
          ],
          "rows": [
            [
              "A@B",
              "행렬곱",
              "\\(AB\\)"
            ],
            [
              "A*B",
              "성분별 곱 (shape 같아야)",
              "\\(A*B\\)"
            ],
            [
              "A.T",
              "전치",
              "\\(A^{\\top}\\)"
            ],
            [
              "np.sum(A, axis=0)",
              "샘플 축(행 방향)으로 더하기",
              "\\(\\sum_{i=1}^{N}\\)"
            ],
            [
              "x[:, i:i+1]",
              "i번째 열을 2차원으로",
              "열벡터 \\(x_i\\)"
            ],
            [
              "x[i:i+1, :]",
              "i번째 행을 2차원으로",
              "행벡터 \\(x_i\\)"
            ],
            [
              "np.diag(a)",
              "1차원 → 대각행렬",
              "\\(\\mathrm{diag}(a)\\)"
            ]
          ]
        }
      ]
    },
    {
      "title": "질문했던 것들",
      "blocks": [
        {
          "type": "h",
          "text": "Q1. E 에는 Σ 가 있는데 왜 dE/du 에는 Σ 가 없나"
        },
        {
          "type": "math",
          "tex": "E=\\frac{1}{N}\\sum_{i=1}^{N}E_i,\\qquad E_i=\\frac{1}{2}(y_i-t_i)^2"
        },
        {
          "type": "p",
          "text": "\\(v_i\\) 는 샘플 \\(i\\) 에서만 나온 값이라, 다른 항 \\(E_k\\ (k\\neq i)\\) 를 \\(v_i\\) 로 미분하면 0이다. 그래서 \\(E_i\\) 항 하나만 남는다."
        },
        {
          "type": "math",
          "tex": "\\frac{\\partial E}{\\partial v_i}=\\frac{1}{N}\\frac{\\partial E_i}{\\partial v_i}"
        },
        {
          "type": "p",
          "text": "반대로 \\(W, V, b\\) 는 모든 샘플이 공유하므로 모든 \\(E_i\\) 에 들어 있어 Σ 가 남는다. 코드에선 for i 루프 + += 가 그 Σ 다. \\(\\frac{1}{2}\\) 은 제곱의 지수 2가 내려와 약분된다."
        },
        {
          "type": "h",
          "text": "Q2. gradV += 1/N*dEdu@zi.T 는 행렬로 어떤 모양인가"
        },
        {
          "type": "p",
          "text": "dEdu (M,1) 열벡터 × zi.T (1,L) 행벡터 = (M,L) 행렬 (외적). M=3, L=2 예시 (\\(d_j\\) = dEdu 의 \\(j\\)번째 성분):"
        },
        {
          "type": "math",
          "tex": "\\begin{pmatrix}d_1\\d_2\\d_3\\end{pmatrix}\\begin{pmatrix}z_1&z_2\\end{pmatrix}=\\begin{pmatrix}d_1z_1&d_1z_2\\d_2z_1&d_2z_2\\d_3z_1&d_3z_2\\end{pmatrix}"
        },
        {
          "type": "p",
          "text": "\\((j,k)\\) 성분이 \\(\\dfrac{\\partial E}{\\partial V_{jk}}=\\dfrac{\\partial E}{\\partial v_j}z_k\\) 인 이유: \\(v_j=b_j+\\sum_k V_{jk}z_k\\) 를 \\(V_{jk}\\) 로 미분하면 \\(z_k\\) 만 남는다."
        },
        {
          "type": "h",
          "text": "Q3. 11/02 에서 gradV 를 어떻게 선언했길래 gradV[1:,:] 인가"
        },
        {
          "type": "code",
          "code": "gradW, gradV = np.zeros((3,3)), np.zeros((4,3))   # oV 와 같은 (M+1, L+1)\ngradV[1:,:] += 1/N*dEdu@tz.T                      # (3,1)@(1,3) = (3,3)",
          "lang": "python"
        },
        {
          "type": "p",
          "text": "gradV 는 (4,3) 인데 계산 결과는 (3,3). 그래서 0행(더미)을 건너뛰고 1행부터 채운다. 0행은 계속 0이라 oV - alpha*gradV 로 전체를 빼도 0행 값은 안 바뀐다."
        },
        {
          "type": "h",
          "text": "Q4. 확장행렬에서 tz 의 1 이 곱해지면 바이어스 칸까지 곱해지는 것 아닌가"
        },
        {
          "type": "p",
          "text": "맞다, 그게 의도다. \\(v_j=b_j\\cdot 1+V_{j1}z_1+V_{j2}z_2\\) 이므로 \\(\\dfrac{\\partial E}{\\partial b_j}=d_j\\cdot 1\\) 이다. 0열이 정확히 바이어스 그래디언트가 된다. 11/04 부터는 zi 에 1이 없고 바이어스는 gradbV 가 따로 담당."
        },
        {
          "type": "h",
          "text": "Q5. dEduh 의 shape 은 왜 그렇게 맞아떨어지나"
        },
        {
          "type": "math",
          "tex": "\\underbrace{\\varphi'(u)}_{(L,1)}*\\Big(\\underbrace{V^{\\top}}_{(L,M)}\\underbrace{\\tfrac{\\partial E}{\\partial v}}_{(M,1)}\\Big)=\\underbrace{\\tfrac{\\partial E}{\\partial u}}_{(L,1)}"
        },
        {
          "type": "p",
          "text": "은닉 노드 \\(k\\) 는 출력 노드 M개 전부로 퍼져 나가므로 \\(\\dfrac{\\partial E}{\\partial z_k}=\\sum_j\\dfrac{\\partial E}{\\partial v_j}V_{jk}\\) — V 의 k번째 '열'과의 내적이다. 열을 행으로 세운 게 \\(V^{\\top}\\). oV@dEdu 는 (M,L)@(M,1) 이라 곱 자체가 안 된다."
        }
      ]
    }
  ],
  "questions": [
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = ____ + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "bW",
      "explanation": "은닉층 입력은 바이어스 + 가중치×입력. 바이어스를 분리한 코드라 bW 를 따로 더한다.",
      "concept": "\\(u=b_W+Wx\\) · bW 는 (L,1)",
      "lang": "python",
      "id": "AI.1-615a7d"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = ____(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "phi",
      "explanation": "은닉층 출력은 은닉층 입력에 활성함수(시그모이드)를 씌운 것.",
      "concept": "\\(z=\\varphi(u)\\)",
      "lang": "python",
      "id": "AI.1-f9e2b5"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + ____\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "oV@zi",
      "acceptableAnswers": [
        "np.dot(oV,zi)",
        "oV.dot(zi)"
      ],
      "explanation": "출력층 입력은 출력 가중치 oV 와 은닉 출력 zi 의 행렬곱 + 바이어스. (M,L)@(L,1)=(M,1).",
      "concept": "\\(v=b_V+Vz\\)",
      "lang": "python",
      "id": "AI.1-7cd013"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*____\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "dphi(ui)",
      "explanation": "제곱오차 \\(\\frac12(y-t)^2\\) 를 미분하면 \\((y-t)\\), 연쇄법칙으로 출력함수 미분 \\(\\varphi'(v)\\) 를 곱한다. 미분 대상은 출력층 입력 ui.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}\\)\\(=(y-t)*\\varphi'(v)\\) — φ 출력 + 제곱오차 조합",
      "lang": "python",
      "id": "AI.1-e58050"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (____)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "phi(ui)-ti",
      "explanation": "\\(y-t\\) 에서 \\(y\\) 는 출력 phi(ui), \\(t\\) 는 정답 ti.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}\\)\\(=(y-t)*\\varphi'(v)\\)",
      "lang": "python",
      "id": "AI.1-9a6dc5"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += ____\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "1/N*dEdu",
      "acceptableAnswers": [
        "dEdu/N",
        "(1/N)*dEdu",
        "dEdu*1/N"
      ],
      "explanation": "바이어스 그래디언트는 그 층의 dE/du 를 평균 낸 것. 뒤에 아무것도 곱하지 않는다 (\\(b\\) 로 미분하면 계수가 1).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial b_V}=\\dfrac{1}{N}\\sum\\)\\(\\dfrac{\\partial E}{\\partial v}\\) · for i 루프 + += 가 Σ",
      "lang": "python",
      "id": "AI.1-cbcc58"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*____\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "dEdu@zi.T",
      "explanation": "가중치 그래디언트 = (그 층 dE/du) @ (그 층 입력).T. 출력층의 입력은 zi. (M,1)@(1,L)=(M,L) 로 oV 와 같은 shape.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial V}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial v}\\,z^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-5cb483"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = ____*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "dphi(uh)",
      "explanation": "한 층 뒤로 넘길 때는 은닉층 활성함수의 미분을 성분별로 곱한다. 대상은 은닉층 입력 uh.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-f1b58d"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(____)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "oV.T@dEdu",
      "acceptableAnswers": [
        "np.dot(oV.T,dEdu)",
        "oV.T.dot(dEdu)"
      ],
      "explanation": "은닉 노드 k 는 출력 노드 M개로 퍼져 나가므로 \\(\\sum_j \\frac{\\partial E}{\\partial v_j}V_{jk}\\) 를 모아야 한다. 그게 \\(V^{\\top}\\frac{\\partial E}{\\partial v}\\). (L,M)@(M,1)=(L,1).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-58d309"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += ____\n    gradW  += 1/N*dEduh@xi.T",
      "answer": "1/N*dEduh",
      "acceptableAnswers": [
        "dEduh/N",
        "(1/N)*dEduh"
      ],
      "explanation": "은닉층 바이어스도 같은 규칙: 그 층 dE/du 평균. 은닉층의 dE/du 는 dEduh.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial b_W}=\\dfrac{1}{N}\\sum\\)\\(\\dfrac{\\partial E}{\\partial u}\\)",
      "lang": "python",
      "id": "AI.1-016cf3"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh = bW + oW@xi\n    zi = phi(uh)\n    ui = bV + oV@zi\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*dEdu@zi.T\n\n    dEduh = dphi(uh)*(oV.T@dEdu)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*____",
      "answer": "dEduh@xi.T",
      "explanation": "은닉층 가중치의 입력은 xi. (L,1)@(1,D)=(L,D) 로 oW 와 같은 shape.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}\\,x^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-b8a860"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for n in range(MaxIter):\n    gradbW, gradW = np.zeros((L,1)), np.zeros((L,D))\n    gradbV, gradV = np.zeros((M,1)), np.zeros((M,L))\n    for i in range(N):\n        ...\n    bW, oW = bW - ____, oW - alpha*gradW\n    bV, oV = bV - alpha*gradbV, oV - alpha*gradV",
      "answer": "alpha*gradbW",
      "acceptableAnswers": [
        "gradbW*alpha"
      ],
      "explanation": "경사하강: 파라미터에서 학습률 × 그래디언트를 뺀다. bW 의 그래디언트는 gradbW.",
      "concept": "\\(b_W\\leftarrow b_W-\\alpha\\dfrac{\\partial E}{\\partial b_W}\\)",
      "lang": "python",
      "id": "AI.1-008edc"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "L, D, M = 7, 2, 3\nbW, oW = np.random.rand(L,1), np.random.rand(L,D)\nbV, oV = np.random.rand(M,1), np.random.rand(M,L)\n\nfor n in range(MaxIter):\n    gradbW, gradW = np.zeros((L,1)), np.zeros((____))\n    gradbV, gradV = np.zeros((M,1)), np.zeros((M,L))",
      "answer": "L,D",
      "acceptableAnswers": [
        "L, D"
      ],
      "explanation": "그래디언트는 항상 해당 파라미터와 같은 shape. gradW 는 oW 와 같은 (L,D).",
      "concept": "shape 규칙: (그 층 노드 수, 앞 층 노드 수)",
      "lang": "python",
      "id": "AI.1-12fb20"
    },
    {
      "type": "fill",
      "prompt": "[PART 0 골격] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "bV, oV = np.random.rand(M,1), np.random.rand(____)",
      "answer": "M,L",
      "explanation": "출력 가중치 V 는 (출력 노드 수, 은닉 노드 수) = (M,L). 그래야 oV@zi 가 (M,L)@(L,1)=(M,1).",
      "concept": "\\(V:(M,L)\\)",
      "lang": "python",
      "id": "AI.1-1c8f6a"
    },
    {
      "type": "order",
      "prompt": "[PART 0 골격] 샘플 하나에 대한 역전파 코드를 올바른 순서로 놓으세요.",
      "lines": [
        "dEdu = (phi(ui)-ti)*dphi(ui)",
        "gradbV += 1/N*dEdu",
        "gradV  += 1/N*dEdu@zi.T",
        "dEduh = dphi(uh)*(oV.T@dEdu)",
        "gradbW += 1/N*dEduh",
        "gradW  += 1/N*dEduh@xi.T"
      ],
      "explanation": "출력층 dE/dv 를 먼저 구하고 → 출력층 그래디언트 → 한 층 뒤로(dEduh) → 은닉층 그래디언트. 뒤에서 앞으로 간다. (gradbV·gradV 끼리, gradbW·gradW 끼리는 순서를 바꿔도 결과는 같다)",
      "concept": "역전파 = 출력층 → 은닉층 순서",
      "lang": "python",
      "id": "AI.1-4f3ac1"
    },
    {
      "type": "mcq",
      "prompt": "[PART 0 골격] gradbW, gradW 를 np.zeros 로 초기화하는 위치로 맞는 것은?",
      "choices": [
        "for n 루프 안, for i 루프 밖",
        "for n 루프 밖 (맨 처음 한 번)",
        "for i 루프 안",
        "업데이트 줄 바로 뒤"
      ],
      "answer": "for n 루프 안, for i 루프 밖",
      "explanation": "한 번의 경사하강마다 N개 샘플의 그래디언트를 새로 합쳐야 한다. 그래서 반복(n)이 시작될 때 0으로 만들고, 샘플 루프(i) 안에서 += 로 누적한다. for i 안에서 초기화하면 마지막 샘플 것만 남는다.",
      "concept": "for i 루프 + += = \\(\\dfrac{1}{N}\\sum_{i=1}^{N}\\)",
      "lang": "python",
      "id": "AI.1-5c1f7e"
    },
    {
      "type": "tf",
      "prompt": "[PART 0 골격] for i 루프 안에서 dEduh 를 계산할 때 쓰는 oV 는 이번 반복에서 아직 업데이트되지 않은 값이다.",
      "answer": true,
      "explanation": "업데이트(oV - alpha*gradV)는 for i 루프가 끝난 뒤 한 번만 한다. 그래서 모든 샘플이 같은 (업데이트 전) oV 로 역전파한다.",
      "concept": "그래디언트를 다 모은 뒤 한꺼번에 업데이트",
      "lang": "python",
      "id": "AI.1-7ad01b"
    },
    {
      "type": "mcq",
      "prompt": "[PART 0 골격] 바이어스 그래디언트와 가중치 그래디언트 식의 차이는?",
      "choices": [
        "가중치 식에만 뒤에 (그 층 입력).T 가 곱해진다",
        "바이어스 식에만 1/N 이 붙는다",
        "바이어스 식은 dphi 를 한 번 더 곱한다",
        "가중치 식은 Σ 가 없다"
      ],
      "answer": "가중치 식에만 뒤에 (그 층 입력).T 가 곱해진다",
      "explanation": "\\(v=b_V+Vz\\) 를 \\(b_V\\) 로 미분하면 1, \\(V\\) 로 미분하면 \\(z\\) 가 나온다. 그래서 가중치 그래디언트에만 \\(z^{\\top}\\) (은닉층은 \\(x^{\\top}\\)) 가 붙는다.",
      "concept": "gradbV += 1/N*dEdu  vs  gradV += 1/N*dEdu@zi.T",
      "lang": "python",
      "id": "AI.1-c33a7a"
    },
    {
      "type": "mcq",
      "prompt": "[shape] 열 레이아웃(11/04)에서 dEdu 의 shape 은?",
      "choices": [
        "(M,1)",
        "(L,1)",
        "(M,L)",
        "(1,M)"
      ],
      "answer": "(M,1)",
      "explanation": "dEdu 는 \\(\\partial E/\\partial v\\) 이므로 출력층 입력 ui 와 같은 shape. (phi(ui)-ti) 와 dphi(ui) 모두 (M,1) 이고 성분별 곱이라 (M,1).",
      "concept": "dEdu 는 v(ui) 와 같은 shape",
      "lang": "python",
      "id": "AI.1-6d2dfe"
    },
    {
      "type": "mcq",
      "prompt": "[shape] oV.T@dEdu 의 shape 은? (oV: (M,L), dEdu: (M,1))",
      "choices": [
        "(L,1)",
        "(M,1)",
        "(L,M)",
        "(M,L)"
      ],
      "answer": "(L,1)",
      "explanation": "(L,M)@(M,1) → 가운데 M 이 지워지고 (L,1). 은닉층 입력 uh 와 같은 shape 이라 dphi(uh) 와 성분별로 곱할 수 있다.",
      "concept": "dEduh 는 u(uh) 와 같은 shape",
      "lang": "python",
      "id": "AI.1-bccb89"
    },
    {
      "type": "mcq",
      "prompt": "[shape] dEdu@zi.T 의 shape 은? (dEdu: (M,1), zi: (L,1))",
      "choices": [
        "(M,L)",
        "(L,M)",
        "(M,1)",
        "(1,1)"
      ],
      "answer": "(M,L)",
      "explanation": "(M,1)@(1,L)=(M,L). 열벡터 × 행벡터 = 외적. oV 와 같은 shape 이어야 gradV 에 더할 수 있다.",
      "concept": "\\((j,k)\\) 성분 \\(=\\dfrac{\\partial E}{\\partial v_j}z_k\\)",
      "lang": "python",
      "id": "AI.1-f55d6a"
    },
    {
      "type": "mcq",
      "prompt": "[shape] dEduh 를 oV@dEdu 로 쓰면 어떻게 되나? (oV: (M,L), dEdu: (M,1))",
      "choices": [
        "(M,L)@(M,1) 이라 가운데 숫자가 달라 곱이 안 된다",
        "같은 결과가 나온다",
        "(M,1) 이 나와 shape 만 다르다",
        "전치가 자동으로 된다"
      ],
      "answer": "(M,L)@(M,1) 이라 가운데 숫자가 달라 곱이 안 된다",
      "explanation": "행렬곱은 앞 행렬의 열 수와 뒤 행렬의 행 수가 같아야 한다. L ≠ M 이라 오류. 전치를 붙여 (L,M)@(M,1) 로 만들어야 한다 — 전치는 외우는 게 아니라 shape 이 시키는 것.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-52d6b1"
    },
    {
      "type": "mcq",
      "prompt": "[shape] dphi(uh)*(oV.T@dEdu) 에서 * 를 쓰는 이유는?",
      "choices": [
        "z_k = φ(u_k) 는 u_k 하나에만 달려 있어 노드끼리 섞이지 않기 때문",
        "행렬곱보다 빠르기 때문",
        "dphi(uh) 가 (L,L) 행렬이기 때문",
        "shape 을 맞추려고 아무거나 쓴 것"
      ],
      "answer": "z_k = φ(u_k) 는 u_k 하나에만 달려 있어 노드끼리 섞이지 않기 때문",
      "explanation": "\\(\\dfrac{\\partial z_k}{\\partial u_k}=\\varphi'(u_k)\\) 하나만 곱하면 된다. 다른 노드의 \\(u\\) 와 무관하므로 성분별 곱.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_k}=\\dfrac{\\partial E}{\\partial z_k}\\cdot\\varphi'(u_k)\\)",
      "lang": "python",
      "id": "AI.1-d8d83b"
    },
    {
      "type": "mcq",
      "prompt": "[shape] \\(E=\\dfrac{1}{N}\\sum_i E_i\\) 인데 \\(\\dfrac{\\partial E}{\\partial v_i}\\) 에 Σ 가 없는 이유는?",
      "choices": [
        "v_i 는 샘플 i 에서만 나온 값이라 다른 E_k 를 미분하면 0이기 때문",
        "Σ 를 1/N 이 상쇄하기 때문",
        "제곱의 2 가 Σ 와 약분되기 때문",
        "코드에서 for 문을 쓰지 않기 때문"
      ],
      "answer": "v_i 는 샘플 i 에서만 나온 값이라 다른 E_k 를 미분하면 0이기 때문",
      "explanation": "\\(\\dfrac{\\partial E}{\\partial v_i}=\\dfrac{1}{N}\\dfrac{\\partial E_i}{\\partial v_i}\\). 반면 W, V, b 는 모든 샘플이 공유해서 Σ 가 남는다 — 그게 for i 루프와 += 다.",
      "concept": "샘플별 변수(u, v) → Σ 없음 / 공유 파라미터(W, V, b) → Σ 있음",
      "lang": "python",
      "id": "AI.1-279f66"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))\n    for i in range(N):\n        ti = t[1:, i:i+1]\n        tx = x[:, i:i+1]\n        uh = oW[____]@tx\n\n        tz = np.ones((3,1))\n        tz[1:,:] = phi(uh)\n        ui = oV[1:,:]@tz\n\n        dEdu = (phi(ui)-ti)*dphi(ui)\n        gradV[1:,:] += 1/N*dEdu@tz.T\n        dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)\n        gradW[1:,:] += 1/N*dEduh@tx.T\n\n    oW, oV = oW - alpha*gradW, oV - alpha*gradV",
      "answer": "1:,:",
      "acceptableAnswers": [
        "1:, :",
        "1:"
      ],
      "explanation": "oW 의 0행은 '바이어스 노드(상수 1)'의 자리라 쓰지 않는다. 1행부터 = 실제 은닉 노드들. 0열(바이어스)은 tx 맨 위의 1과 곱해져 그대로 포함된다.",
      "concept": "\\(u=\\tilde W_{1:}\\tilde x\\) · [1:,:] 는 행을 자른다",
      "lang": "python",
      "id": "AI.1-088b88"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))\n    for i in range(N):\n        ti = t[1:, i:i+1]\n        tx = x[:, i:i+1]\n        uh = oW[1:,:]@tx\n\n        tz = np.ones((3,1))\n        tz[1:,:] = ____\n        ui = oV[1:,:]@tz\n\n        dEdu = (phi(ui)-ti)*dphi(ui)\n        gradV[1:,:] += 1/N*dEdu@tz.T\n        dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)\n        gradW[1:,:] += 1/N*dEduh@tx.T\n\n    oW, oV = oW - alpha*gradW, oV - alpha*gradV",
      "answer": "phi(uh)",
      "explanation": "tz 는 맨 위에 1, 그 아래에 은닉 출력을 넣은 (L+1,1) 벡터. 1은 출력층 바이어스와 곱해질 자리.",
      "concept": "\\(\\tilde z=\\begin{pmatrix}1\\\\\\varphi(u)\\end{pmatrix}\\)",
      "lang": "python",
      "id": "AI.1-9ddee3"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))\n    for i in range(N):\n        ti = t[1:, i:i+1]\n        tx = x[:, i:i+1]\n        uh = oW[1:,:]@tx\n\n        tz = np.ones((3,1))\n        tz[1:,:] = phi(uh)\n        ui = oV[1:,:]@____\n\n        dEdu = (phi(ui)-ti)*dphi(ui)\n        gradV[1:,:] += 1/N*dEdu@tz.T\n        dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)\n        gradW[1:,:] += 1/N*dEduh@tx.T\n\n    oW, oV = oW - alpha*gradW, oV - alpha*gradV",
      "answer": "tz",
      "explanation": "출력층도 1이 끼워진 tz 와 곱해야 oV 의 0열(바이어스)이 더해진다.",
      "concept": "\\(v=\\tilde V_{1:}\\tilde z\\)",
      "lang": "python",
      "id": "AI.1-569eb1"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))\n    for i in range(N):\n        ti = t[1:, i:i+1]\n        tx = x[:, i:i+1]\n        uh = oW[1:,:]@tx\n\n        tz = np.ones((3,1))\n        tz[1:,:] = phi(uh)\n        ui = oV[1:,:]@tz\n\n        dEdu = (phi(ui)-ti)*dphi(ui)\n        gradV[1:,:] += 1/N*dEdu@____\n        dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)\n        gradW[1:,:] += 1/N*dEduh@tx.T\n\n    oW, oV = oW - alpha*gradW, oV - alpha*gradV",
      "answer": "tz.T",
      "explanation": "출력층의 입력은 tz (1 포함). (M,1)@(1,L+1)=(M,L+1). 결과의 0열이 그대로 바이어스 그래디언트가 된다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial \\tilde V_{1:}}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial v}\\tilde z^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-b8ba46"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))\n    for i in range(N):\n        ti = t[1:, i:i+1]\n        tx = x[:, i:i+1]\n        uh = oW[1:,:]@tx\n\n        tz = np.ones((3,1))\n        tz[1:,:] = phi(uh)\n        ui = oV[1:,:]@tz\n\n        dEdu = (phi(ui)-ti)*dphi(ui)\n        gradV[1:,:] += 1/N*dEdu@tz.T\n        dEduh = dphi(uh)*(oV[____].T@dEdu)\n        gradW[1:,:] += 1/N*dEduh@tx.T\n\n    oW, oV = oW - alpha*gradW, oV - alpha*gradV",
      "answer": "1:,1:",
      "acceptableAnswers": [
        "1:, 1:"
      ],
      "explanation": "0행(더미)과 0열(바이어스)을 둘 다 뺀다. 바이어스는 앞 층 출력과 무관한 상수라 앞 층으로 역전파되지 않는다. (L,M)@(M,1)=(L,1).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\) · V 는 \\(\\tilde V\\) 에서 0행·0열을 뺀 부분",
      "lang": "python",
      "id": "AI.1-cdb844"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))\n    for i in range(N):\n        ti = t[1:, i:i+1]\n        tx = x[:, i:i+1]\n        uh = oW[1:,:]@tx\n\n        tz = np.ones((3,1))\n        tz[1:,:] = phi(uh)\n        ui = oV[1:,:]@tz\n\n        dEdu = (phi(ui)-ti)*dphi(ui)\n        gradV[1:,:] += 1/N*dEdu@tz.T\n        dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)\n        gradW[1:,:] += 1/N*dEduh@____\n\n    oW, oV = oW - alpha*gradW, oV - alpha*gradV",
      "answer": "tx.T",
      "explanation": "은닉층 입력은 1이 포함된 tx. (L,1)@(1,D+1)=(L,D+1). 0열이 은닉층 바이어스 그래디언트.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial \\tilde W_{1:}}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}\\tilde x^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-678669"
    },
    {
      "type": "fill",
      "prompt": "[CH1 확장행렬] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n#        (L+1,D+1)            (M+1,L+1)\nfor n in range(MaxIter):\n    gradW, gradV = np.zeros((3,3)), np.zeros((____))",
      "answer": "4,3",
      "acceptableAnswers": [
        "4, 3"
      ],
      "explanation": "gradV 는 oV 와 같은 (M+1, L+1) = (4,3). 그래서 계산 결과 (3,3) 은 gradV[1:,:] 에 넣는다.",
      "concept": "그래디언트 shape = 파라미터 shape",
      "lang": "python",
      "id": "AI.1-4d2e74"
    },
    {
      "type": "mcq",
      "prompt": "[CH1 확장행렬] 11/02 코드에서 gradV[1:,:] 로 1행부터 채우는 이유는?",
      "choices": [
        "gradV 가 (M+1,L+1) 인데 dEdu@tz.T 는 (M,L+1) 이라 0행(더미)을 건너뛰어야 해서",
        "0행에 바이어스가 있어서 바이어스를 빼려고",
        "1행부터가 바이어스라서",
        "속도를 높이려고"
      ],
      "answer": "gradV 가 (M+1,L+1) 인데 dEdu@tz.T 는 (M,L+1) 이라 0행(더미)을 건너뛰어야 해서",
      "explanation": "0행은 계속 0으로 남아서 oV - alpha*gradV 로 전체를 빼도 0행 값은 변하지 않는다. 바이어스는 0'열'에 있다.",
      "concept": "gradV: np.zeros((4,3)) · dEdu (3,1) @ tz.T (1,3) = (3,3)",
      "lang": "python",
      "id": "AI.1-992389"
    },
    {
      "type": "mcq",
      "prompt": "[CH1 확장행렬] dEdu@tz.T 결과에서 0열(첫 번째 열)이 뜻하는 것은?",
      "choices": [
        "출력층 바이어스 그래디언트",
        "더미라서 버리는 값",
        "은닉층 바이어스 그래디언트",
        "출력층 첫 번째 가중치 그래디언트"
      ],
      "answer": "출력층 바이어스 그래디언트",
      "explanation": "tz 맨 위가 1 이라 0열 = \\(\\frac{\\partial E}{\\partial v_j}\\cdot 1\\). \\(v_j=b_j\\cdot1+\\dots\\) 를 \\(b_j\\) 로 미분하면 1 이므로 정확히 바이어스 그래디언트다.",
      "concept": "\\(\\begin{pmatrix}d_1\\\\d_2\\end{pmatrix}\\begin{pmatrix}1&z_1&z_2\\end{pmatrix}\\) 의 0열 \\(=d_j\\) (\\(d_j\\) = dEdu 성분)",
      "lang": "python",
      "id": "AI.1-a8f06c"
    },
    {
      "type": "tf",
      "prompt": "[CH1 확장행렬] uh = oW[1:,:]@tx 에서 [1:,:] 때문에 은닉층 바이어스 w10, w20 이 계산에서 빠진다.",
      "answer": false,
      "explanation": "[1:,:] 는 '0행'을 뺀다. 바이어스 w10, w20 은 '0열'에 있고 tx 의 맨 위 1과 곱해져 그대로 들어간다. 빠지는 건 0행 (w00, w01, w02, 쓰지 않는 더미).",
      "concept": "\\(u_1=w_{10}\\cdot1+w_{11}x_1+w_{12}x_2\\)",
      "lang": "python",
      "id": "AI.1-b47063"
    },
    {
      "type": "mcq",
      "prompt": "[CH1 확장행렬] tz = np.ones((3,1)) 로 1을 채운 뒤 tz[1:,:] 만 덮어쓰는 이유는?",
      "choices": [
        "맨 위(0행)를 1로 남겨 출력층 바이어스와 곱하려고",
        "나머지를 0으로 만들려고",
        "shape 을 (3,3) 으로 만들려고",
        "시그모이드 값이 1을 넘지 않게 하려고"
      ],
      "answer": "맨 위(0행)를 1로 남겨 출력층 바이어스와 곱하려고",
      "explanation": "확장행렬 방식은 '입력 맨 위에 1' 이 있어야 바이어스가 행렬곱 하나로 처리된다. 은닉층 출력에도 같은 처리를 해 준다.",
      "concept": "\\(\\tilde z=(1,\\ z_1,\\ z_2)^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-252d4d"
    },
    {
      "type": "mcq",
      "prompt": "[CH2 바이어스 분리] 확장행렬(11/02) → 바이어스 분리(11/04)로 바꿀 때 새로 생기는 코드 줄은?",
      "choices": [
        "gradbV += 1/N*dEdu 와 gradbW += 1/N*dEduh",
        "dEdu = (phi(ui)-ti)*dphi(ui)",
        "gradV += 1/N*dEdu@zi.T",
        "tz = np.ones((L+1,1))"
      ],
      "answer": "gradbV += 1/N*dEdu 와 gradbW += 1/N*dEduh",
      "explanation": "확장행렬에선 바이어스 그래디언트가 가중치 그래디언트의 0열에 자동으로 들어 있었다. 분리하면 따로 계산해야 한다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial b_V}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial v},\\ \\dfrac{\\partial E}{\\partial b_W}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}\\)",
      "lang": "python",
      "id": "AI.1-3590d4"
    },
    {
      "type": "mcq",
      "prompt": "[CH2 바이어스 분리] 바이어스를 분리하면 역전파 줄 dEduh 는 어떻게 바뀌나?",
      "choices": [
        "oV[1:,1:].T 의 슬라이싱이 사라지고 oV.T 가 된다",
        "oV.T 가 oV 로 바뀐다",
        "dphi 가 phi 로 바뀐다",
        "바뀌지 않는다"
      ],
      "answer": "oV[1:,1:].T 의 슬라이싱이 사라지고 oV.T 가 된다",
      "explanation": "oV 에 더미 행·바이어스 열이 없어졌으니 그대로 전치하면 된다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-5e60c3"
    },
    {
      "type": "fill",
      "prompt": "[CH2 바이어스 분리] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uuh = [0 for k in range(L)]\nfor k in range(L):\n    uuh[k] = ____ + oW[k,0]*xx1 + oW[k,1]*xx2\n\nyy = [0 for j in range(M)]\nfor j in range(M):\n    uu = bV[j,0]\n    for k in range(L):\n        uu += oV[j,k]*phi(uuh[k])\n    yy[j] = phi(uu)\n\nfor j in range(M):\n    ax.contour(xx1, xx2, yy[j], [0.5])",
      "answer": "bW[k,0]",
      "explanation": "격자 위 은닉층 입력 \\(u_k=b_{W,k}+W_{k1}x_1+W_{k2}x_2\\). bW 는 (L,1) 이라 k번째 원소는 bW[k,0].",
      "concept": "\\(u_k=b_{W,k}+W_{k1}x_1+W_{k2}x_2\\)",
      "lang": "python",
      "id": "AI.1-73291a"
    },
    {
      "type": "fill",
      "prompt": "[CH2 바이어스 분리] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uuh = [0 for k in range(L)]\nfor k in range(L):\n    uuh[k] = bW[k,0] + oW[k,0]*xx1 + oW[k,1]*xx2\n\nyy = [0 for j in range(M)]\nfor j in range(M):\n    uu = bV[j,0]\n    for k in range(L):\n        uu += oV[j,k]*____\n    yy[j] = phi(uu)\n\nfor j in range(M):\n    ax.contour(xx1, xx2, yy[j], [0.5])",
      "answer": "phi(uuh[k])",
      "explanation": "출력층 입력은 은닉 '출력' \\(\\varphi(u_k)\\) 에 가중치를 곱해 더한다. uuh[k] 그대로가 아니라 phi 를 씌워야 한다.",
      "concept": "\\(v_j=b_{V,j}+\\sum_k V_{jk}\\varphi(u_k)\\)",
      "lang": "python",
      "id": "AI.1-f644ea"
    },
    {
      "type": "fill",
      "prompt": "[CH2 바이어스 분리] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uuh = [0 for k in range(L)]\nfor k in range(L):\n    uuh[k] = bW[k,0] + oW[k,0]*xx1 + oW[k,1]*xx2\n\nyy = [0 for j in range(M)]\nfor j in range(M):\n    uu = bV[j,0]\n    for k in range(L):\n        uu += oV[j,k]*phi(uuh[k])\n    yy[j] = phi(uu)\n\nfor j in range(M):\n    ax.contour(xx1, xx2, yy[j], [____])",
      "answer": "0.5",
      "explanation": "시그모이드 출력 0.5 가 '이 클래스다/아니다'의 경계. 그래서 yy[j] = 0.5 인 등고선이 결정경계.",
      "concept": "\\(y_j=0.5\\iff v_j=0\\)",
      "lang": "python",
      "id": "AI.1-461022"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh1 = b1 + W1@xi\n    z1  = phi(uh1)\n    uh2 = b2 + ____\n    z2  = phi(uh2)\n    ui  = b3 + W3@z2\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb3 += 1/N*dEdu\n    gradW3 += 1/N*dEdu@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@dEdu)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T\n\n    dEduh1 = dphi(uh1)*(W2.T@dEduh2)\n    gradb1 += 1/N*dEduh1\n    gradW1 += 1/N*dEduh1@xi.T",
      "answer": "W2@z1",
      "explanation": "두 번째 은닉층의 입력은 첫 번째 은닉층의 출력 z1. (L2,L1)@(L1,1)=(L2,1).",
      "concept": "\\(u_2=b_2+W_2z_1\\)",
      "lang": "python",
      "id": "AI.1-4e8725"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh1 = b1 + W1@xi\n    z1  = phi(uh1)\n    uh2 = b2 + W2@z1\n    z2  = phi(uh2)\n    ui  = b3 + W3@z2\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb3 += 1/N*dEdu\n    gradW3 += 1/N*dEdu@z2.T\n\n    dEduh2 = dphi(uh2)*(____)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T\n\n    dEduh1 = dphi(uh1)*(W2.T@dEduh2)\n    gradb1 += 1/N*dEduh1\n    gradW1 += 1/N*dEduh1@xi.T",
      "answer": "W3.T@dEdu",
      "explanation": "uh2 바로 뒤 층은 출력층. 그래서 출력층 가중치 W3 의 전치와 출력층 dE/dv(dEdu)를 곱한다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-3401e5"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh1 = b1 + W1@xi\n    z1  = phi(uh1)\n    uh2 = b2 + W2@z1\n    z2  = phi(uh2)\n    ui  = b3 + W3@z2\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb3 += 1/N*dEdu\n    gradW3 += 1/N*dEdu@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@dEdu)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@____\n\n    dEduh1 = dphi(uh1)*(W2.T@dEduh2)\n    gradb1 += 1/N*dEduh1\n    gradW1 += 1/N*dEduh1@xi.T",
      "answer": "z1.T",
      "explanation": "W2 에 들어가는 입력은 z1. 가중치 그래디언트 = (그 층 dE/du) @ (그 층 입력).T.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_2}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_2}z_1^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-d5b895"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh1 = b1 + W1@xi\n    z1  = phi(uh1)\n    uh2 = b2 + W2@z1\n    z2  = phi(uh2)\n    ui  = b3 + W3@z2\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb3 += 1/N*dEdu\n    gradW3 += 1/N*dEdu@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@dEdu)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T\n\n    dEduh1 = dphi(uh1)*(W2.T@____)\n    gradb1 += 1/N*dEduh1\n    gradW1 += 1/N*dEduh1@xi.T",
      "answer": "dEduh2",
      "explanation": "uh1 바로 뒤 층은 두 번째 은닉층. 방금 계산한 dEduh2 를 이어받는다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_1}=\\varphi'(u_1)*\\left(W_2^{\\top}\\dfrac{\\partial E}{\\partial u_2}\\right)\\)",
      "lang": "python",
      "id": "AI.1-3a9898"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh1 = b1 + W1@xi\n    z1  = phi(uh1)\n    uh2 = b2 + W2@z1\n    z2  = phi(uh2)\n    ui  = b3 + W3@z2\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb3 += 1/N*dEdu\n    gradW3 += 1/N*dEdu@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@dEdu)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T\n\n    dEduh1 = dphi(uh1)*(____@dEduh2)\n    gradb1 += 1/N*dEduh1\n    gradW1 += 1/N*dEduh1@xi.T",
      "answer": "W2.T",
      "explanation": "dEduh2 를 앞 층(uh1)으로 넘기려면 그 사이 가중치 W2 의 전치를 곱한다. (L1,L2)@(L2,1)=(L1,1).",
      "concept": "괄호 안 = (바로 뒤 층 가중치).T @ (바로 뒤 층 dE/du)",
      "lang": "python",
      "id": "AI.1-b5976a"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for i in range(N):\n    ti = t[:, i:i+1]\n    xi = x[:, i:i+1]\n    uh1 = b1 + W1@xi\n    z1  = phi(uh1)\n    uh2 = b2 + W2@z1\n    z2  = phi(uh2)\n    ui  = b3 + W3@z2\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb3 += 1/N*dEdu\n    gradW3 += 1/N*dEdu@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@dEdu)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T\n\n    dEduh1 = dphi(uh1)*(W2.T@dEduh2)\n    gradb1 += 1/N*dEduh1\n    gradW1 += 1/N*dEduh1@____",
      "answer": "xi.T",
      "explanation": "첫 번째 은닉층 W1 의 입력은 xi.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_1}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_1}x^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-771d60"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "b1, W1 = np.random.rand(L1,1), np.random.rand(L1,D)\nb2, W2 = np.random.rand(L2,1), np.random.rand(____)\nb3, W3 = np.random.rand(M,1),  np.random.rand(M,L2)",
      "answer": "L2,L1",
      "acceptableAnswers": [
        "L2, L1"
      ],
      "explanation": "W2 는 (그 층 노드 수, 앞 층 노드 수) = (L2, L1).",
      "concept": "shape 규칙: (그 층, 앞 층)",
      "lang": "python",
      "id": "AI.1-cd895b"
    },
    {
      "type": "fill",
      "prompt": "[CH3 은닉 2개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uuh2 = [0 for k in range(L2)]\nfor k in range(L2):\n    uuh2[k] = b2[k,0]\n    for l in range(L1):\n        uuh2[k] += W2[k,l]*____",
      "answer": "phi(uuh1[l])",
      "explanation": "격자 위 두 번째 은닉층 입력은 첫 번째 은닉층 '출력' φ(u1) 의 가중합.",
      "concept": "\\(u_{2,k}=b_{2,k}+\\sum_l W_{2,kl}\\varphi(u_{1,l})\\)",
      "lang": "python",
      "id": "AI.1-d64ca1"
    },
    {
      "type": "order",
      "prompt": "[CH3 은닉 2개] 은닉층 2개 코드의 역전파 부분을 순서대로 놓으세요.",
      "lines": [
        "dEdu = (phi(ui)-ti)*dphi(ui)",
        "gradW3 += 1/N*dEdu@z2.T",
        "dEduh2 = dphi(uh2)*(W3.T@dEdu)",
        "gradW2 += 1/N*dEduh2@z1.T",
        "dEduh1 = dphi(uh1)*(W2.T@dEduh2)",
        "gradW1 += 1/N*dEduh1@xi.T"
      ],
      "explanation": "뒤(출력층)에서 앞으로. dEduh2 는 dEdu 를, dEduh1 은 dEduh2 를 이어받으므로 이 순서가 강제된다.",
      "concept": "출력층 → 은닉2 → 은닉1",
      "lang": "python",
      "id": "AI.1-090880"
    },
    {
      "type": "fill",
      "prompt": "[CH4 은닉 3개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "    uh3 = b3 + W3@z2\n    z3  = phi(uh3)\n    ui  = b4 + W4@z3\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb4 += 1/N*dEdu\n    gradW4 += 1/N*dEdu@z3.T\n\n    dEduh3 = dphi(uh3)*(____)\n    gradb3 += 1/N*dEduh3\n    gradW3 += 1/N*dEduh3@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@dEduh3)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T",
      "answer": "W4.T@dEdu",
      "explanation": "uh3 바로 뒤가 출력층이므로 출력층 가중치 W4 의 전치와 dEdu.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_3}=\\varphi'(u_3)*\\left(W_4^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-8f6b0d"
    },
    {
      "type": "fill",
      "prompt": "[CH4 은닉 3개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "    uh3 = b3 + W3@z2\n    z3  = phi(uh3)\n    ui  = b4 + W4@z3\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb4 += 1/N*dEdu\n    gradW4 += 1/N*dEdu@z3.T\n\n    dEduh3 = dphi(uh3)*(W4.T@dEdu)\n    gradb3 += 1/N*dEduh3\n    gradW3 += 1/N*dEduh3@____\n\n    dEduh2 = dphi(uh2)*(W3.T@dEduh3)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T",
      "answer": "z2.T",
      "explanation": "W3 의 입력은 z2 (두 번째 은닉층 출력).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_k}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_k}z_{k-1}^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-6ed435"
    },
    {
      "type": "fill",
      "prompt": "[CH4 은닉 3개] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "    uh3 = b3 + W3@z2\n    z3  = phi(uh3)\n    ui  = b4 + W4@z3\n\n    dEdu = (phi(ui)-ti)*dphi(ui)\n    gradb4 += 1/N*dEdu\n    gradW4 += 1/N*dEdu@z3.T\n\n    dEduh3 = dphi(uh3)*(W4.T@dEdu)\n    gradb3 += 1/N*dEduh3\n    gradW3 += 1/N*dEduh3@z2.T\n\n    dEduh2 = dphi(uh2)*(W3.T@____)\n    gradb2 += 1/N*dEduh2\n    gradW2 += 1/N*dEduh2@z1.T",
      "answer": "dEduh3",
      "explanation": "층이 하나 늘었으니 uh2 바로 뒤는 이제 출력층이 아니라 세 번째 은닉층. dEdu 가 아니라 dEduh3 를 이어받아야 한다 — 가장 많이 틀리는 곳.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\dfrac{\\partial E}{\\partial u_3}\\right)\\)",
      "lang": "python",
      "id": "AI.1-690e85"
    },
    {
      "type": "mcq",
      "prompt": "[CH4 은닉 3개] 은닉층 2개 코드를 3개로 늘릴 때, 새 블록 추가 말고 '기존 줄'에서 반드시 고쳐야 하는 것은?",
      "choices": [
        "dEduh2 줄의 W3.T@dEdu 를 W3.T@dEduh3 으로",
        "gradW1 줄의 xi.T 를 z1.T 로",
        "dEdu 줄의 dphi 를 phi 로",
        "고칠 것이 없다"
      ],
      "answer": "dEduh2 줄의 W3.T@dEdu 를 W3.T@dEduh3 으로",
      "explanation": "역전파는 반드시 바로 뒤 층에서 계산한 값을 받는다. 사이에 층이 끼었으니 이어받는 대상이 한 칸 밀린다. (기호도 W3→W4 처럼 번호가 밀린다)",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_k}=\\varphi'(u_k)*\\left(W_{k+1}^{\\top}\\dfrac{\\partial E}{\\partial u_{k+1}}\\right)\\)",
      "lang": "python",
      "id": "AI.1-a69167"
    },
    {
      "type": "mcq",
      "prompt": "[CH4 은닉 3개] 일반식에서 k번째 층 가중치 그래디언트 \\(\\dfrac{\\partial E}{\\partial W_k}\\) 의 뒤에 곱해지는 것은? (\\(z_0=x\\))",
      "choices": [
        "\\(z_{k-1}^{\\top}\\)",
        "\\(z_k^{\\top}\\)",
        "\\(z_{k+1}^{\\top}\\)",
        "\\(x^{\\top}\\) (항상)"
      ],
      "answer": "\\(z_{k-1}^{\\top}\\)",
      "explanation": "\\(W_k\\) 에 들어가는 입력은 앞 층 출력 \\(z_{k-1}\\). 첫 층이면 \\(z_0=x\\).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_k}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_k}z_{k-1}^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-bd443f"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "soft  = lambda u: np.exp(u)/____\ndsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T",
      "answer": "np.sum(np.exp(u))",
      "acceptableAnswers": [
        "sum(np.exp(u))",
        "np.exp(u).sum()"
      ],
      "explanation": "softmax 는 \\(e^{v_j}\\) 를 전체 합 \\(\\sum_m e^{v_m}\\) 으로 나눈다. u 가 (M,1) 이라 np.sum 이 M개 전부를 더한다.",
      "concept": "\\(\\mathrm{soft}(v)_j=\\dfrac{e^{v_j}}{\\sum_{m}e^{v_m}}\\)",
      "lang": "python",
      "id": "AI.1-8cc43f"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "soft  = lambda u: np.exp(u)/np.sum(np.exp(u))\ndsoft = lambda u: np.diag((soft(u).T)[0]) - ____",
      "answer": "soft(u)@soft(u).T",
      "explanation": "야코비안 \\(\\mathrm{diag}(y)-yy^{\\top}\\). 열벡터 y (M,1) 기준으로 \\(yy^{\\top}\\) 은 (M,1)@(1,M)=(M,M).",
      "concept": "\\(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y\\,y^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-c32c6d"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "soft  = lambda u: np.exp(u)/np.sum(np.exp(u))\ndsoft = lambda u: ____ - soft(u)@soft(u).T",
      "answer": "np.diag((soft(u).T)[0])",
      "acceptableAnswers": [
        "np.diag(soft(u).T[0])",
        "np.diag(soft(u)[:,0])",
        "np.diag(soft(u).flatten())",
        "np.diag(soft(u).ravel())",
        "np.diag(soft(u).reshape(-1))"
      ],
      "explanation": "np.diag 는 1차원 배열을 받아 대각행렬을 만든다. soft(u) 는 (M,1) 이라 .T 로 (1,M) 을 만들고 [0] 으로 1차원 (M,) 을 꺼낸다.",
      "concept": "\\(\\mathrm{diag}(y)\\) — 대각에 \\(y_1,\\dots,y_M\\)",
      "lang": "python",
      "id": "AI.1-b24bac"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uh = bW + oW@xi\nzi = phi(uh)\nui = bV + oV@zi\n\ndEdu = ____@(soft(ui)-ti)\ngradbV += 1/N*dEdu",
      "answer": "dsoft(ui).T",
      "acceptableAnswers": [
        "dsoft(ui)"
      ],
      "explanation": "softmax 의 미분은 (M,M) 야코비안이라 성분별 곱이 아니라 행렬곱. (M,M)@(M,1)=(M,1).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}=\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)\\)",
      "lang": "python",
      "id": "AI.1-9f9ddc"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "dEdu = dsoft(ui).T@(____)",
      "answer": "soft(ui)-ti",
      "explanation": "출력이 softmax 이므로 \\(y\\) = soft(ui). 제곱오차라 \\((y-t)\\).",
      "concept": "softmax + 제곱오차",
      "lang": "python",
      "id": "AI.1-f792e4"
    },
    {
      "type": "mcq",
      "prompt": "[CH5 softmax] dsoft(ui) 의 shape 은? (열 레이아웃, 출력 노드 M개)",
      "choices": [
        "(M,M)",
        "(M,1)",
        "(1,M)",
        "(L,M)"
      ],
      "answer": "(M,M)",
      "explanation": "softmax 는 M개 출력이 M개 입력 전부에 얽혀 있어서 미분이 M×M 행렬(야코비안).",
      "concept": "\\(\\dfrac{\\partial y_j}{\\partial v_m}\\) 가 \\((j,m)\\) 성분",
      "lang": "python",
      "id": "AI.1-691016"
    },
    {
      "type": "mcq",
      "prompt": "[CH5 softmax] φ 출력에서는 * 였던 것이 softmax 에서는 @ 가 되는 이유는?",
      "choices": [
        "softmax 의 미분이 (M,M) 야코비안 행렬이라서",
        "softmax 값이 더 커서",
        "M 이 바뀌어서",
        "제곱오차가 행렬이라서"
      ],
      "answer": "softmax 의 미분이 (M,M) 야코비안 행렬이라서",
      "explanation": "φ 는 성분별 함수라 미분이 벡터 → 성분별 곱. softmax 는 \\(y_j\\) 가 모든 \\(v_m\\) 에 의존 → 미분이 행렬 → 행렬곱.",
      "concept": "\\((y-t)*\\varphi'(v)\\;\\Rightarrow\\;\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)\\)",
      "lang": "python",
      "id": "AI.1-b70498"
    },
    {
      "type": "mcq",
      "prompt": "[CH5 softmax] 야코비안 \\(\\dfrac{\\partial y_j}{\\partial v_m}\\) 의 대각 성분 (j = m) 은?",
      "choices": [
        "\\(y_j(1-y_j)\\)",
        "\\(-y_jy_m\\)",
        "\\(y_j-t_j\\)",
        "\\(1\\)"
      ],
      "answer": "\\(y_j(1-y_j)\\)",
      "explanation": "\\(\\mathrm{diag}(y)-yy^{\\top}\\) 의 대각은 \\(y_j-y_j^2=y_j(1-y_j)\\). 비대각은 \\(-y_jy_m\\).",
      "concept": "\\(\\dfrac{\\partial y_j}{\\partial v_m}=y_j([j{=}m]-y_m)\\)",
      "lang": "python",
      "id": "AI.1-0e017d"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uu = [0 for j in range(M)]\nfor j in range(M):\n    uu[j] = bV[j,0]\n    for k in range(L):\n        uu[j] += oV[j,k]*phi(uuh[k])\n\nsigma = 0\nfor j in range(M):\n    sigma += ____\n\nyy = [0 for j in range(M)]\nfor j in range(M):\n    yy[j] = np.exp(uu[j]) / sigma",
      "answer": "np.exp(uu[j])",
      "explanation": "격자 위에서 softmax 를 계산하려면 분모 \\(\\sum_j e^{v_j}\\) 부터 만든다.",
      "concept": "분모 \\(=\\sum_{j=1}^{M}e^{v_j}\\)",
      "lang": "python",
      "id": "AI.1-e48f04"
    },
    {
      "type": "fill",
      "prompt": "[CH5 softmax] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uu = [0 for j in range(M)]\nfor j in range(M):\n    uu[j] = bV[j,0]\n    for k in range(L):\n        uu[j] += oV[j,k]*phi(uuh[k])\n\nsigma = 0\nfor j in range(M):\n    sigma += np.exp(uu[j])\n\nyy = [0 for j in range(M)]\nfor j in range(M):\n    yy[j] = ____ / sigma",
      "answer": "np.exp(uu[j])",
      "explanation": "softmax 의 분자는 \\(e^{v_j}\\). 시그모이드 버전에서는 yy[j] = phi(uu) 였던 자리.",
      "concept": "\\(y_j=\\dfrac{e^{v_j}}{\\sum_m e^{v_m}}\\)",
      "lang": "python",
      "id": "AI.1-1bf058"
    },
    {
      "type": "tf",
      "prompt": "[CH5 softmax] 11/18 (20-2) 코드의 학습 루프는 softmax + 제곱오차로 dEdu 를 계산한다.",
      "answer": false,
      "explanation": "20-2 는 soft/dsoft 를 정의해 놓고 학습 루프에서는 dEdu = (phi(ui)-ti)*dphi(ui) (시그모이드 + 제곱)를 쓴다. 그림만 softmax. 그날 의도는 20-1(주석).",
      "concept": "조합표에서 어느 행인지 항상 확인",
      "lang": "python",
      "id": "AI.1-39bed7"
    },
    {
      "type": "fill",
      "prompt": "[CH6 ReLU] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "ReLU  = lambda u: ____\ndReLU = lambda u: u>0",
      "answer": "(u>0)*u",
      "acceptableAnswers": [
        "np.maximum(0,u)",
        "np.maximum(u,0)",
        "u*(u>0)"
      ],
      "explanation": "u>0 은 True/False 배열이고 u 와 곱하면 양수는 그대로, 음수는 0. 즉 max(0,u).",
      "concept": "\\(\\mathrm{ReLU}(u)=\\max(0,u)\\)",
      "lang": "python",
      "id": "AI.1-3de3e3"
    },
    {
      "type": "fill",
      "prompt": "[CH6 ReLU] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "ReLU  = lambda u: (u>0)*u\ndReLU = lambda u: ____",
      "answer": "u>0",
      "acceptableAnswers": [
        "(u>0)",
        "(u>0)*1",
        "(u>0).astype(float)",
        "1*(u>0)"
      ],
      "explanation": "미분은 u>0 이면 1, 아니면 0. True/False 를 숫자와 곱하면 1/0 으로 계산되므로 비교식 그대로 둔다.",
      "concept": "\\(\\mathrm{ReLU}'(u)=\\mathbf{1}[u>0]\\)",
      "lang": "python",
      "id": "AI.1-b06bee"
    },
    {
      "type": "fill",
      "prompt": "[CH6 ReLU] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uh = bW + oW@xi\nzi = ____\nui = bV + oV@zi",
      "answer": "ReLU(uh)",
      "explanation": "은닉층 활성함수가 ReLU 로 바뀌었다.",
      "concept": "\\(z=\\mathrm{ReLU}(u)\\)",
      "lang": "python",
      "id": "AI.1-cffd44"
    },
    {
      "type": "fill",
      "prompt": "[CH6 ReLU] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "dEdu = dsoft(ui).T@(soft(ui)-ti)\ngradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\n\ndEduh = ____*(oV.T@dEdu)",
      "answer": "dReLU(uh)",
      "explanation": "한 층 뒤로 넘길 때는 은닉 활성함수의 '미분'. ReLU 가 아니라 dReLU — 21-2 코드가 여기서 틀렸다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\mathrm{ReLU}'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "id": "AI.1-ba23db"
    },
    {
      "type": "fill",
      "prompt": "[CH6 ReLU] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "uu = [0 for j in range(M)]\nfor j in range(M):\n    uu[j] = bV[j,0]\n    for k in range(L):\n        uu[j] += oV[j,k]*____",
      "answer": "ReLU(uuh[k])",
      "explanation": "등고선도 학습과 같은 은닉 활성함수를 써야 한다. phi 가 아니라 ReLU.",
      "concept": "\\(v_j=b_{V,j}+\\sum_k V_{jk}\\mathrm{ReLU}(u_k)\\)",
      "lang": "python",
      "id": "AI.1-d442dd"
    },
    {
      "type": "mcq",
      "prompt": "[CH6 ReLU] 다음 11/23 (21-2) 코드에서 틀린 줄은?",
      "code": "zi = ReLU(uh)\nui = bV + oV@zi\ndEdu = dsoft(ui).T@(soft(ui)-ti)\ngradV  += 1/N*dEdu@zi.T\ndEduh = ReLU(uh)*(oV.T@dEdu)\ngradW  += 1/N*dEduh@xi.T",
      "choices": [
        "dEduh = ReLU(uh)*(oV.T@dEdu)",
        "zi = ReLU(uh)",
        "dEdu = dsoft(ui).T@(soft(ui)-ti)",
        "gradW += 1/N*dEduh@xi.T"
      ],
      "answer": "dEduh = ReLU(uh)*(oV.T@dEdu)",
      "explanation": "역전파 줄에는 프라임(미분) 함수가 들어가야 한다. ReLU(uh) → dReLU(uh). 순전파엔 φ, 역전파엔 φ'.",
      "concept": "순전파: ReLU / 역전파: dReLU",
      "lang": "python",
      "id": "AI.1-5ea527"
    },
    {
      "type": "tf",
      "prompt": "[CH6 ReLU] 은닉 활성함수를 φ → ReLU 로 바꾸면 dEdu 줄도 함께 바뀐다.",
      "answer": false,
      "explanation": "dEdu 는 출력함수 × 손실함수로만 정해진다. 은닉 활성은 dEduh 의 φ' 자리만 바꾼다. 두 축은 독립.",
      "concept": "은닉 활성 → φ' 자리 / 출력·손실 → dEdu 줄",
      "lang": "python",
      "id": "AI.1-7f7b57"
    },
    {
      "type": "fill",
      "prompt": "[CH7 교차엔트로피] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "soft = lambda u: np.exp(u)/np.sum(np.exp(u))\n\nuh = bW + oW@xi\nzi = phi(uh)\nui = bV + oV@zi\n\ndEdu = ____\ngradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T",
      "answer": "soft(ui)-ti",
      "explanation": "softmax + 교차엔트로피는 야코비안이 소거되어 \\(\\frac{\\partial E}{\\partial v}=y-t\\). dsoft 가 필요 없다.",
      "concept": "\\(E=-\\dfrac{1}{N}\\sum_i\\sum_j t_{ij}\\log y_{ij}\\) → \\(\\dfrac{\\partial E}{\\partial v}=y-t\\)",
      "lang": "python",
      "id": "AI.1-0fc4c3"
    },
    {
      "type": "mcq",
      "prompt": "[CH7 교차엔트로피] 11/23 → 11/25 (제곱오차 → 교차엔트로피)에서 코드에서 사라지는 것은?",
      "choices": [
        "dsoft 정의와 dEdu 줄의 야코비안 곱",
        "soft 정의",
        "dphi 정의",
        "gradbV 줄"
      ],
      "answer": "dsoft 정의와 dEdu 줄의 야코비안 곱",
      "explanation": "교차엔트로피를 softmax 로 미분하면 \\(y_j\\) 가 약분되어 야코비안이 사라진다. 그래서 dsoft 를 쓸 일이 없다. (은닉층 φ 는 그대로 쓰므로 dphi 는 남는다)",
      "concept": "dEdu = soft(ui) - ti",
      "lang": "python",
      "id": "AI.1-3709fb"
    },
    {
      "type": "mcq",
      "prompt": "[CH7 교차엔트로피] 교차엔트로피 유도의 마지막에 \\(-t_m+y_m\\sum_j t_j=y_m-t_m\\) 이 되는 이유는?",
      "choices": [
        "정답이 원핫이라 \\(\\sum_j t_j=1\\) 이라서",
        "softmax 출력의 합이 1이라서",
        "\\(t_m=0\\) 이라서",
        "1/N 때문에"
      ],
      "answer": "정답이 원핫이라 \\(\\sum_j t_j=1\\) 이라서",
      "explanation": "원핫 벡터는 정답 칸만 1, 나머지 0 → 합이 1. (softmax 출력 합이 1인 건 맞지만 여기서 쓰이는 건 t 의 합)",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v_m}=-\\sum_j t_j([j{=}m]-y_m)\\)",
      "lang": "python",
      "id": "AI.1-b1eedd"
    },
    {
      "type": "tf",
      "prompt": "[CH7 교차엔트로피] 손실을 교차엔트로피로 바꿔도 gradbV, gradV, dEduh, gradbW, gradW 줄은 그대로다.",
      "answer": true,
      "explanation": "dEdu 한 줄만 바뀌면 나머지는 자동. 이 5줄은 11/04 부터 한 글자도 안 바뀌었다.",
      "concept": "PART 0 골격은 안 바뀐다",
      "lang": "python",
      "id": "AI.1-7ad271"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(D,L)\nbV, oV = np.random.rand(1,M), np.random.rand(L,M)\n\nfor i in range(N):\n    ti = t[i:i+1, :]\n    xi = x[____]\n    uh = bW + xi@oW\n    zi = phi(uh)\n    ui = bV + zi@oV\n\n    dEdu = (soft(ui) - ti) @ dsoft(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*zi.T@dEdu\n\n    dEduh = (dEdu@oV.T)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*xi.T@dEduh",
      "answer": "i:i+1,:",
      "acceptableAnswers": [
        "i:i+1, :",
        "i:i+1"
      ],
      "explanation": "x 가 (N,D) 라 샘플은 '행'. i번째 행을 2차원 (1,D) 로 꺼내려면 x[i:i+1, :].",
      "concept": "열 방식 x[:, i:i+1] ↔ 행 방식 x[i:i+1, :]",
      "lang": "python",
      "id": "AI.1-803546"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(D,L)\nbV, oV = np.random.rand(1,M), np.random.rand(L,M)\n\nfor i in range(N):\n    ti = t[i:i+1, :]\n    xi = x[i:i+1, :]\n    uh = bW + ____\n    zi = phi(uh)\n    ui = bV + zi@oV\n\n    dEdu = (soft(ui) - ti) @ dsoft(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*zi.T@dEdu\n\n    dEduh = (dEdu@oV.T)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*xi.T@dEduh",
      "answer": "xi@oW",
      "acceptableAnswers": [
        "np.dot(xi,oW)",
        "xi.dot(oW)"
      ],
      "explanation": "행벡터 xi (1,D) 에 oW (D,L) 를 오른쪽에서 곱한다. (1,D)@(D,L)=(1,L).",
      "concept": "\\(u=b_W+xW\\) (열 방식은 \\(Wx\\))",
      "lang": "python",
      "id": "AI.1-b87b80"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(D,L)\nbV, oV = np.random.rand(1,M), np.random.rand(L,M)\n\nfor i in range(N):\n    ti = t[i:i+1, :]\n    xi = x[i:i+1, :]\n    uh = bW + xi@oW\n    zi = phi(uh)\n    ui = bV + ____\n\n    dEdu = (soft(ui) - ti) @ dsoft(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*zi.T@dEdu\n\n    dEduh = (dEdu@oV.T)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*xi.T@dEduh",
      "answer": "zi@oV",
      "explanation": "(1,L)@(L,M)=(1,M). 곱하는 순서가 열 방식과 반대.",
      "concept": "\\(v=b_V+zV\\)",
      "lang": "python",
      "id": "AI.1-f2d5c8"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(D,L)\nbV, oV = np.random.rand(1,M), np.random.rand(L,M)\n\nfor i in range(N):\n    ti = t[i:i+1, :]\n    xi = x[i:i+1, :]\n    uh = bW + xi@oW\n    zi = phi(uh)\n    ui = bV + zi@oV\n\n    dEdu = (soft(ui) - ti) @ dsoft(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*____\n\n    dEduh = (dEdu@oV.T)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*xi.T@dEduh",
      "answer": "zi.T@dEdu",
      "explanation": "열 방식 dEdu@zi.T 의 순서를 뒤집고 전치를 반대쪽으로. (L,1)@(1,M)=(L,M) 로 oV 와 같은 shape.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial V}=\\dfrac{1}{N}\\sum z^{\\top}\\dfrac{\\partial E}{\\partial v}\\)",
      "lang": "python",
      "id": "AI.1-5828b8"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(D,L)\nbV, oV = np.random.rand(1,M), np.random.rand(L,M)\n\nfor i in range(N):\n    ti = t[i:i+1, :]\n    xi = x[i:i+1, :]\n    uh = bW + xi@oW\n    zi = phi(uh)\n    ui = bV + zi@oV\n\n    dEdu = (soft(ui) - ti) @ dsoft(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*zi.T@dEdu\n\n    dEduh = (____)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*xi.T@dEduh",
      "answer": "dEdu@oV.T",
      "explanation": "(1,M)@(M,L)=(1,L). 열 방식 oV.T@dEdu 의 순서를 뒤집은 것.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\left(\\dfrac{\\partial E}{\\partial v}V^{\\top}\\right)*\\varphi'(u)\\)",
      "lang": "python",
      "id": "AI.1-f134c3"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(D,L)\nbV, oV = np.random.rand(1,M), np.random.rand(L,M)\n\nfor i in range(N):\n    ti = t[i:i+1, :]\n    xi = x[i:i+1, :]\n    uh = bW + xi@oW\n    zi = phi(uh)\n    ui = bV + zi@oV\n\n    dEdu = (soft(ui) - ti) @ dsoft(ui)\n    gradbV += 1/N*dEdu\n    gradV  += 1/N*zi.T@dEdu\n\n    dEduh = (dEdu@oV.T)*dphi(uh)\n    gradbW += 1/N*dEduh\n    gradW  += 1/N*____",
      "answer": "xi.T@dEduh",
      "explanation": "(D,1)@(1,L)=(D,L) 로 oW 와 같은 shape.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W}=\\dfrac{1}{N}\\sum x^{\\top}\\dfrac{\\partial E}{\\partial u}\\)",
      "lang": "python",
      "id": "AI.1-7aa478"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "x = np.column_stack((x1, x2))          # (N,D)\nbW, oW = np.random.rand(1,L), np.random.rand(____)",
      "answer": "D,L",
      "acceptableAnswers": [
        "D, L"
      ],
      "explanation": "행 레이아웃에서 가중치는 (입력 차원, 출력 차원). xi@oW 가 (1,D)@(D,L) 이 되려면 (D,L).",
      "concept": "열 방식 (L,D) ↔ 행 방식 (D,L)",
      "lang": "python",
      "id": "AI.1-c8fb33"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "soft  = lambda u: np.exp(u) / np.sum(np.exp(u))     # u: (1, M)\ndsoft = lambda u: np.diag(soft(u)[0]) - ____",
      "answer": "soft(u).T@soft(u)",
      "explanation": "행벡터 y (1,M) 기준으로 \\(y^{\\top}y\\) 가 (M,1)@(1,M)=(M,M). 열 방식의 soft(u)@soft(u).T 와 전치 위치가 반대.",
      "concept": "\\(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y^{\\top}y\\)",
      "lang": "python",
      "id": "AI.1-dbfa29"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "dEdu = (soft(ui) - ti) @ ____     # (1,M)",
      "answer": "dsoft(ui)",
      "acceptableAnswers": [
        "dsoft(ui).T"
      ],
      "explanation": "행벡터 (1,M) 에 야코비안 (M,M) 을 오른쪽에서 곱한다. 열 방식 dsoft(ui).T@(...) 를 뒤집은 것.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}=(y-t)\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\)",
      "lang": "python",
      "id": "AI.1-4ac367"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for k in range(L):\n    uuh[k] = bW[0,k] + oW[____]*xx1 + oW[1,k]*xx2\nfor j in range(M):\n    uu[j] = bV[0,j]\n    for k in range(L):\n        uu[j] += oV[k,j]*phi(uuh[k])",
      "answer": "0,k",
      "acceptableAnswers": [
        "0, k"
      ],
      "explanation": "oW 가 (D,L) 이라 '입력 0번 → 은닉 k번' 가중치는 oW[0,k]. 열 방식이면 oW[k,0].",
      "concept": "가중치가 전치되었으니 인덱스도 전치",
      "lang": "python",
      "id": "AI.1-6ae60a"
    },
    {
      "type": "fill",
      "prompt": "[CH8 행 레이아웃] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "for k in range(L):\n    uuh[k] = bW[0,k] + oW[0,k]*xx1 + oW[1,k]*xx2\nfor j in range(M):\n    uu[j] = bV[0,j]\n    for k in range(L):\n        uu[j] += oV[____]*phi(uuh[k])",
      "answer": "k,j",
      "acceptableAnswers": [
        "k, j"
      ],
      "explanation": "oV 가 (L,M) 이라 '은닉 k → 출력 j' 가중치는 oV[k,j]. 열 방식이면 oV[j,k].",
      "concept": "열 oV[j,k] ↔ 행 oV[k,j]",
      "lang": "python",
      "id": "AI.1-19f5db"
    },
    {
      "type": "mcq",
      "prompt": "[CH8 행 레이아웃] 열 레이아웃 → 행 레이아웃으로 바꿀 때의 규칙으로 맞는 것은?",
      "choices": [
        "모든 곱의 순서를 뒤집고 전치를 반대쪽으로 옮긴다",
        "모든 * 를 @ 로 바꾼다",
        "바이어스 식에도 .T 를 붙인다",
        "dphi 를 앞으로 보낸다"
      ],
      "answer": "모든 곱의 순서를 뒤집고 전치를 반대쪽으로 옮긴다",
      "explanation": "\\(Wx\\to xW\\), \\(\\frac{\\partial E}{\\partial v}z^{\\top}\\to z^{\\top}\\frac{\\partial E}{\\partial v}\\), \\(V^{\\top}\\frac{\\partial E}{\\partial v}\\to\\frac{\\partial E}{\\partial v}V^{\\top}\\). 바이어스 줄은 전치가 없어서 그대로.",
      "concept": "\\((AB)^{\\top}=B^{\\top}A^{\\top}\\)",
      "lang": "python",
      "id": "AI.1-8338c0"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx = np.column_stack((x1, x2))                     # (N,2)\nL = 5\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)\n\nfor n in range(MaxIter):\n    uh = b1 + ____\n    zz = phi(uh)\n    uu = b2 + zz@W2\n\n    dEdu = (phi(uu) - tt)*dphi(uu)\n    gradb2 = 1/N*np.sum(dEdu, axis=0)\n    gradW2 = 1/N*zz.T@dEdu\n\n    dEduh = (dEdu@W2.T)*dphi(uh)\n    gradb1 = 1/N*np.sum(dEduh, axis=0)\n    gradW1 = 1/N*xx.T@dEduh\n\n    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1\n    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2",
      "answer": "xx@W1",
      "acceptableAnswers": [
        "np.dot(xx,W1)",
        "xx.dot(W1)"
      ],
      "explanation": "N개 샘플을 행으로 쌓은 xx (N,D) 에 W1 (D,L) 을 곱해 한 번에 (N,L).",
      "concept": "\\(U=b_1+XW_1\\)",
      "lang": "python",
      "id": "AI.1-38a166"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx = np.column_stack((x1, x2))                     # (N,2)\nL = 5\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)\n\nfor n in range(MaxIter):\n    uh = b1 + xx@W1\n    zz = phi(uh)\n    uu = b2 + zz@W2\n\n    dEdu = (phi(uu) - tt)*dphi(uu)\n    gradb2 = 1/N*____\n    gradW2 = 1/N*zz.T@dEdu\n\n    dEduh = (dEdu@W2.T)*dphi(uh)\n    gradb1 = 1/N*np.sum(dEduh, axis=0)\n    gradW1 = 1/N*xx.T@dEduh\n\n    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1\n    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2",
      "answer": "np.sum(dEdu,axis=0)",
      "acceptableAnswers": [
        "dEdu.sum(axis=0)",
        "np.sum(dEdu,0)",
        "dEdu.sum(0)"
      ],
      "explanation": "루프가 없으니 Σ 를 직접 계산해야 한다. 샘플 축(행 방향 = axis=0)으로 더한다.",
      "concept": "\\(\\dfrac{1}{N}\\sum_{i=1}^{N}\\dfrac{\\partial E}{\\partial v_i}\\) → np.sum(dEdu, axis=0)",
      "lang": "python",
      "id": "AI.1-416f35"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx = np.column_stack((x1, x2))                     # (N,2)\nL = 5\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)\n\nfor n in range(MaxIter):\n    uh = b1 + xx@W1\n    zz = phi(uh)\n    uu = b2 + zz@W2\n\n    dEdu = (phi(uu) - tt)*dphi(uu)\n    gradb2 = 1/N*np.sum(dEdu, axis=0)\n    gradW2 = 1/N*____\n\n    dEduh = (dEdu@W2.T)*dphi(uh)\n    gradb1 = 1/N*np.sum(dEduh, axis=0)\n    gradW1 = 1/N*xx.T@dEduh\n\n    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1\n    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2",
      "answer": "zz.T@dEdu",
      "explanation": "(L,N)@(N,M)=(L,M). 행렬곱 \\((Z^{\\top}A)_{kj}=\\sum_i Z_{ik}A_{ij}\\) 이 이미 샘플 합이라 Σ 가 필요 없다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_2}=\\dfrac{1}{N}Z^{\\top}\\dfrac{\\partial E}{\\partial V_{\\text{out}}}\\)",
      "lang": "python",
      "id": "AI.1-97b339"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx = np.column_stack((x1, x2))                     # (N,2)\nL = 5\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)\n\nfor n in range(MaxIter):\n    uh = b1 + xx@W1\n    zz = phi(uh)\n    uu = b2 + zz@W2\n\n    dEdu = (phi(uu) - tt)*dphi(uu)\n    gradb2 = 1/N*np.sum(dEdu, axis=0)\n    gradW2 = 1/N*zz.T@dEdu\n\n    dEduh = (____)*dphi(uh)\n    gradb1 = 1/N*np.sum(dEduh, axis=0)\n    gradW1 = 1/N*xx.T@dEduh\n\n    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1\n    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2",
      "answer": "dEdu@W2.T",
      "explanation": "(N,M)@(M,L)=(N,L). 행 레이아웃과 같은 모양, 행이 N개로 늘었을 뿐.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial U}=\\left(\\dfrac{\\partial E}{\\partial V_{\\text{out}}}W_2^{\\top}\\right)*\\varphi'(U)\\)",
      "lang": "python",
      "id": "AI.1-ea08c3"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx = np.column_stack((x1, x2))                     # (N,2)\nL = 5\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)\n\nfor n in range(MaxIter):\n    uh = b1 + xx@W1\n    zz = phi(uh)\n    uu = b2 + zz@W2\n\n    dEdu = (phi(uu) - tt)*dphi(uu)\n    gradb2 = 1/N*np.sum(dEdu, axis=0)\n    gradW2 = 1/N*zz.T@dEdu\n\n    dEduh = (dEdu@W2.T)*dphi(uh)\n    gradb1 = 1/N*np.sum(dEduh, axis=____)\n    gradW1 = 1/N*xx.T@dEduh\n\n    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1\n    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2",
      "answer": "0",
      "explanation": "dEduh 는 (N,L). 샘플(N)이 행 방향이므로 axis=0 으로 더해 (L,).",
      "concept": "axis=0 = 행들을 위아래로 합침 = 샘플 합",
      "lang": "python",
      "id": "AI.1-6d4ea6"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx = np.column_stack((x1, x2))                     # (N,2)\nL = 5\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)\n\nfor n in range(MaxIter):\n    uh = b1 + xx@W1\n    zz = phi(uh)\n    uu = b2 + zz@W2\n\n    dEdu = (phi(uu) - tt)*dphi(uu)\n    gradb2 = 1/N*np.sum(dEdu, axis=0)\n    gradW2 = 1/N*zz.T@dEdu\n\n    dEduh = (dEdu@W2.T)*dphi(uh)\n    gradb1 = 1/N*np.sum(dEduh, axis=0)\n    gradW1 = 1/N*____\n\n    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1\n    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2",
      "answer": "xx.T@dEduh",
      "explanation": "(D,N)@(N,L)=(D,L) 로 W1 과 같은 shape.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_1}=\\dfrac{1}{N}X^{\\top}\\dfrac{\\partial E}{\\partial U}\\)",
      "lang": "python",
      "id": "AI.1-10f97a"
    },
    {
      "type": "mcq",
      "prompt": "[CH9 배치 벡터화] 12/02 코드에서 gradW2 를 += 가 아니라 = 로 쓰는 이유는?",
      "choices": [
        "for i 루프가 없어 누적할 게 없고, 행렬곱 한 번에 N개 합이 끝나서",
        "+= 가 numpy 에서 오류라서",
        "W2 가 1차원이라서",
        "학습률이 1이라서"
      ],
      "answer": "for i 루프가 없어 누적할 게 없고, 행렬곱 한 번에 N개 합이 끝나서",
      "explanation": "샘플 루프 + += 가 하던 Σ 를 zz.T@dEdu 행렬곱이 대신한다. 그래서 np.zeros 초기화도 필요 없다.",
      "concept": "Σ → 행렬곱 / np.sum(axis=0)",
      "lang": "python",
      "id": "AI.1-316485"
    },
    {
      "type": "mcq",
      "prompt": "[CH9 배치 벡터화] zz.T@dEdu 의 shape 은? (zz: (N,L), dEdu: (N,M))",
      "choices": [
        "(L,M)",
        "(N,N)",
        "(M,L)",
        "(N,M)"
      ],
      "answer": "(L,M)",
      "explanation": "(L,N)@(N,M)=(L,M). 가운데 N 이 사라지는 게 곧 N개 샘플을 더한 것.",
      "concept": "W2 와 같은 (L,M)",
      "lang": "python",
      "id": "AI.1-c37cfd"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "xx1, xx2 = np.meshgrid(x1, x2)                       # (50,50)\nXX = np.column_stack((xx1.reshape(____), xx2.reshape(-1)))   # (2500,2)\nUH = b1 + XX@W1\nUU = b2 + phi(UH)@W2\nYY = phi(UU)\nyy = YY.reshape(xx1.shape)",
      "answer": "-1",
      "explanation": "격자 (50,50) 을 1차원 (2500,) 으로 펴서 열로 세운다. -1 은 '나머지는 알아서'.",
      "concept": "reshape(-1) → 1차원",
      "lang": "python",
      "id": "AI.1-87b959"
    },
    {
      "type": "fill",
      "prompt": "[CH9 배치 벡터화] 빈칸 ____ 에 들어갈 코드를 쓰세요.",
      "code": "XX = np.column_stack((xx1.reshape(-1), xx2.reshape(-1)))     # (2500,2)\nUH = b1 + XX@W1\nUU = b2 + phi(UH)@W2\nYY = phi(UU)                                                 # (2500,1)\nyy = YY.reshape(____)",
      "answer": "xx1.shape",
      "acceptableAnswers": [
        "50,50",
        "(50,50)",
        "xx2.shape"
      ],
      "explanation": "등고선을 그리려면 다시 격자 모양 (50,50) 으로 되돌려야 한다.",
      "concept": "reshape(xx1.shape) = reshape(50,50)",
      "lang": "python",
      "id": "AI.1-1226cd"
    },
    {
      "type": "predict",
      "prompt": "[CH9 배치 벡터화] 출력은?",
      "code": "gg = np.array([[1,2], [3,4]])\nprint(gg.reshape(1,-1))",
      "choices": [
        "[[1 2 3 4]]",
        "[1 2 3 4]",
        "[[1]\n [2]\n [3]\n [4]]",
        "[[1 2]\n [3 4]]"
      ],
      "answer": "[[1 2 3 4]]",
      "explanation": "reshape(1,-1) 은 행 1개, 열은 알아서 → (1,4) 2차원 행벡터. reshape(-1) 이면 1차원 [1 2 3 4], reshape(-1,1) 이면 열벡터.",
      "concept": "reshape(1,-1) → 행벡터 (1,n)",
      "lang": "python",
      "id": "AI.1-e0b00a"
    },
    {
      "type": "tf",
      "prompt": "[CH9 배치 벡터화] 12/02 코드는 원 안/밖 2분류라 출력 노드가 1개(M=1)이고, 출력은 시그모이드다.",
      "answer": true,
      "explanation": "tt 가 (N,1) 한 열이고 W2 가 (L,1). 출력 φ + 제곱오차 조합이라 dEdu = (phi(uu)-tt)*dphi(uu).",
      "concept": "12/02: M=1 · 출력 φ · 제곱오차",
      "lang": "python",
      "id": "AI.1-329f77"
    },
    {
      "type": "mcq",
      "prompt": "[PART 3 조합표] 출력 softmax + 교차엔트로피일 때 dEdu 줄은?",
      "choices": [
        "(phi(ui)-ti)*dphi(ui)",
        "dsoft(ui).T@(soft(ui)-ti)",
        "soft(ui) - ti",
        "dphi(uh)*(oV.T@dEdu)"
      ],
      "answer": "soft(ui) - ti",
      "explanation": "야코비안이 소거되어 \\(y-t\\).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}=y-t\\)",
      "lang": "python",
      "id": "AI.1-199739"
    },
    {
      "type": "mcq",
      "prompt": "[PART 3 조합표] 출력 시그모이드 + 제곱오차일 때 dEdu 줄은?",
      "choices": [
        "(phi(ui)-ti)*dphi(ui)",
        "dsoft(ui).T@(soft(ui)-ti)",
        "soft(ui) - ti",
        "dphi(uh)*(oV.T@dEdu)"
      ],
      "answer": "(phi(ui)-ti)*dphi(ui)",
      "explanation": "제곱오차 미분 \\((y-t)\\) × 출력함수 미분 \\(\\varphi'(v)\\). 성분별 곱.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}=(y-t)*\\varphi'(v)\\)",
      "lang": "python",
      "id": "AI.1-adc725"
    },
    {
      "type": "mcq",
      "prompt": "[PART 3 조합표] 출력 softmax + 제곱오차일 때 dEdu 줄은?",
      "choices": [
        "(phi(ui)-ti)*dphi(ui)",
        "dsoft(ui).T@(soft(ui)-ti)",
        "soft(ui) - ti",
        "dphi(uh)*(oV.T@dEdu)"
      ],
      "answer": "dsoft(ui).T@(soft(ui)-ti)",
      "explanation": "제곱오차 미분 \\((y-t)\\) 에 softmax 야코비안을 행렬곱.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}=\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)\\)",
      "lang": "python",
      "id": "AI.1-4bfa7a"
    },
    {
      "type": "mcq",
      "prompt": "[PART 3 조합표] 다음 중 출력함수·손실함수를 바꿔도 절대 바뀌지 않는 줄은?",
      "choices": [
        "gradV += 1/N*dEdu@zi.T",
        "dEdu = ...",
        "soft = lambda u: ...",
        "dsoft = lambda u: ..."
      ],
      "answer": "gradV += 1/N*dEdu@zi.T",
      "explanation": "출력×손실은 dEdu 줄만 결정한다. 그 아래 그래디언트 줄은 dEdu 를 받아 쓸 뿐이라 그대로.",
      "concept": "PART 0 골격",
      "lang": "python",
      "id": "AI.1-08b2fa"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 열 레이아웃(11/04)에서 은닉층으로 한 층 뒤로 넘기는 dEduh 줄을 쓰세요.",
      "code": "ui = bV + oV@zi\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\n# 여기에 dEduh 줄",
      "answer": "dEduh = dphi(uh)*(oV.T@dEdu)",
      "blocks": [
        "dEduh =",
        "dphi(uh)",
        "*",
        "(oV.T@dEdu)"
      ],
      "distractors": [
        "phi(uh)",
        "(oV@dEdu)",
        "(dEdu@oV.T)"
      ],
      "explanation": "은닉 활성 미분 × (출력 가중치 전치 @ 출력층 dE/dv). (L,1)*[(L,M)@(M,1)].",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-d72acb"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 열 레이아웃에서 은닉층 가중치 그래디언트를 누적하는 줄을 쓰세요.",
      "code": "dEduh = dphi(uh)*(oV.T@dEdu)\ngradbW += 1/N*dEduh\n# 여기에 gradW 줄",
      "answer": "gradW += 1/N*dEduh@xi.T",
      "blocks": [
        "gradW",
        "+=",
        "1/N*",
        "dEduh",
        "@xi.T"
      ],
      "distractors": [
        "dEdu",
        "zi.T",
        "xi.T@dEduh"
      ],
      "explanation": "가중치 그래디언트 = 1/N × (그 층 dE/du) @ (그 층 입력).T. 은닉층 입력은 xi.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}\\,x^{\\top}\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-49b7eb"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 은닉층 2개(11/11)에서 두 번째 은닉층의 dEduh2 줄을 쓰세요.",
      "code": "ui  = b3 + W3@z2\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradW3 += 1/N*dEdu@z2.T\n# 여기에 dEduh2 줄",
      "answer": "dEduh2 = dphi(uh2)*(W3.T@dEdu)",
      "blocks": [
        "dEduh2 =",
        "dphi(uh2)",
        "*",
        "(W3.T@dEdu)"
      ],
      "distractors": [
        "dphi(uh1)",
        "(W2.T@dEdu)",
        "(W3.T@dEduh1)"
      ],
      "explanation": "uh2 바로 뒤는 출력층 → 출력층 가중치 W3 와 dEdu 를 이어받는다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-691f78"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 출력 softmax + 제곱오차(11/18)의 dEdu 줄을 쓰세요.",
      "code": "soft  = lambda u: np.exp(u)/np.sum(np.exp(u))\ndsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T\n# 여기에 dEdu 줄",
      "answer": "dEdu = dsoft(ui).T@(soft(ui)-ti)",
      "acceptableAnswers": [
        "dEdu = dsoft(ui)@(soft(ui)-ti)"
      ],
      "blocks": [
        "dEdu =",
        "dsoft(ui).T",
        "@",
        "(soft(ui)-ti)"
      ],
      "distractors": [
        "(phi(ui)-ti)",
        "*dphi(ui)",
        "soft(ui)@soft(ui).T"
      ],
      "explanation": "softmax 야코비안(M,M)의 전치 @ (y-t)(M,1).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial v}=\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-df6c60"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 행 레이아웃(11/30)에서 dEduh 줄을 쓰세요.",
      "code": "uh = bW + xi@oW\nzi = phi(uh)\nui = bV + zi@oV\ndEdu = (soft(ui) - ti) @ dsoft(ui)\ngradV  += 1/N*zi.T@dEdu\n# 여기에 dEduh 줄",
      "answer": "dEduh = (dEdu@oV.T)*dphi(uh)",
      "acceptableAnswers": [
        "dEduh = dphi(uh)*(dEdu@oV.T)"
      ],
      "blocks": [
        "dEduh =",
        "(dEdu@oV.T)",
        "*",
        "dphi(uh)"
      ],
      "distractors": [
        "(oV.T@dEdu)",
        "phi(uh)",
        "(oV@dEdu)"
      ],
      "explanation": "행벡터라 곱 순서가 뒤집힌다: (1,M)@(M,L)=(1,L) 에 dphi(uh) (1,L) 을 성분별로.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial u}=\\left(\\dfrac{\\partial E}{\\partial v}V^{\\top}\\right)*\\varphi'(u)\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-1af250"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 행 레이아웃(11/30)에서 출력층 가중치 그래디언트 누적 줄을 쓰세요.",
      "code": "dEdu = (soft(ui) - ti) @ dsoft(ui)\ngradbV += 1/N*dEdu\n# 여기에 gradV 줄",
      "answer": "gradV += 1/N*zi.T@dEdu",
      "blocks": [
        "gradV",
        "+=",
        "1/N*",
        "zi.T@dEdu"
      ],
      "distractors": [
        "dEdu@zi.T",
        "xi.T@dEdu",
        "dEduh"
      ],
      "explanation": "열 방식 dEdu@zi.T 의 순서를 뒤집고 전치를 반대로. (L,1)@(1,M)=(L,M).",
      "concept": "\\(\\dfrac{\\partial E}{\\partial V}=\\dfrac{1}{N}\\sum z^{\\top}\\dfrac{\\partial E}{\\partial v}\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-a6ef3f"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 배치 벡터화(12/02)에서 gradb2 줄을 쓰세요. (루프 없음)",
      "code": "uh = b1 + xx@W1\nzz = phi(uh)\nuu = b2 + zz@W2\ndEdu = (phi(uu) - tt)*dphi(uu)\n# 여기에 gradb2 줄",
      "answer": "gradb2 = 1/N*np.sum(dEdu, axis=0)",
      "acceptableAnswers": [
        "gradb2 = 1/N*dEdu.sum(axis=0)",
        "gradb2 = np.sum(dEdu, axis=0)/N"
      ],
      "blocks": [
        "gradb2",
        "=",
        "1/N*",
        "np.sum(",
        "dEdu",
        ",",
        "axis=0",
        ")"
      ],
      "distractors": [
        "axis=1",
        "+=",
        "zz.T@dEdu"
      ],
      "explanation": "샘플 축(axis=0)으로 더해 Σ 를 직접 계산. 누적이 아니라 = .",
      "concept": "\\(\\dfrac{\\partial E}{\\partial b_2}=\\dfrac{1}{N}\\sum_{i=1}^{N}\\dfrac{\\partial E}{\\partial V_{\\text{out}}}\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-40fb45"
    },
    {
      "type": "code",
      "prompt": "[직접 쓰기] 배치 벡터화(12/02)에서 gradW1 줄을 쓰세요.",
      "code": "dEduh = (dEdu@W2.T)*dphi(uh)\ngradb1 = 1/N*np.sum(dEduh, axis=0)\n# 여기에 gradW1 줄",
      "answer": "gradW1 = 1/N*xx.T@dEduh",
      "blocks": [
        "gradW1",
        "=",
        "1/N*",
        "xx.T@dEduh"
      ],
      "distractors": [
        "dEduh@xx.T",
        "+=",
        "zz.T"
      ],
      "explanation": "(D,N)@(N,L)=(D,L). 행렬곱이 N개 샘플 합을 대신한다.",
      "concept": "\\(\\dfrac{\\partial E}{\\partial W_1}=\\dfrac{1}{N}X^{\\top}\\dfrac{\\partial E}{\\partial U}\\)",
      "lang": "python",
      "check": "text",
      "id": "AI.1-3c61dd"
    }
  ]
};
