"""AI.1 요약노트 — PDF 'AI수학_역전파_코드변경추적' 내용을 PyStreak 노트 페이지로 옮김.

텍스트 안의 $...$ 는 인라인 수식, $$...$$ 는 가운데 수식 (build.py가 \\( \\) / \\[ \\] 로 변환).
math 블록과 cm 블록의 tex 는 $ 없이 KaTeX 문법 그대로 쓴다.
코드 줄 앞의 '>>' 는 그 챕터에서 바뀐 줄(노란 강조).
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ml_gen"))
from common import h, p, ul, tip, warn, codeblk, table, page  # noqa: E402


def m(tex):
    return {"type": "math", "tex": tex}


def key(text):
    return {"type": "key", "text": text}


def diff(before_label, before, after_label, after):
    return {"type": "diff", "beforeLabel": before_label, "before": before.strip("\n"),
            "afterLabel": after_label, "after": after.strip("\n"), "lang": "python"}


def cm(*rows):
    """rows: (code, [tex, ...], note|None)"""
    return {"type": "cm", "lang": "python",
            "rows": [{"code": c.strip("\n"), "tex": t, **({"note": n} if n else {})} for c, t, n in rows]}


D = r"\dfrac"  # 분수 짧게

NOTE = [
    # ------------------------------------------------------------------ 0
    page("쓰는 법·기호",
        h("이 단원 쓰는 법"),
        ul("노트 → PART 0 골격을 먼저 외운다. 10개 코드에 전부 똑같이 들어 있다.",
           "CH 1~9 → 직전 날짜 코드에서 바뀐 줄만 본다. 노란 줄이 바뀐 줄이다.",
           "각 CH는 ① BEFORE/AFTER 비교 ② 계산식이 어떻게 바뀌나 ③ 코드 + 바로 아래 대응 계산식 순서.",
           "문제는 코드블록의 ____ 빈칸에 들어갈 코드를 직접 입력하는 방식이 대부분이다. 띄어쓰기는 상관없다."),
        h("기호 약속"),
        table("코드 이름 ↔ 수식 기호",
              ["코드", "수식", "뜻"],
              [["oW, bW", "$W,\\ b_W$", "은닉층 가중치 · 바이어스"],
               ["oV, bV", "$V,\\ b_V$", "출력층 가중치 · 바이어스"],
               ["uh", "$u$", "은닉층 입력"],
               ["zi", "$z=\\varphi(u)$", "은닉층 출력"],
               ["ui", "$v$", "출력층 입력"],
               ["phi(ui)", "$y$", "출력"],
               ["ti", "$t$", "정답 (원핫)"],
               ["dEdu", f"${D}{{\\partial E}}{{\\partial v}}$", "출력층 입력에 대한 미분"],
               ["dEduh", f"${D}{{\\partial E}}{{\\partial u}}$", "은닉층 입력에 대한 미분"],
               ["*", "$*$", "성분별 곱"],
               ["@", "행렬곱", "(L,M)@(M,1) → (L,1)"],
               [".T", "$^{\\top}$", "전치"]]),
        p("$N$ = 샘플 수, $D$ = 입력 차원, $L$ = 은닉 노드 수, $M$ = 출력 노드 수. φ 는 시그모이드."),
        tip("코드 이름을 보면 수식이 보이게 연습하는 게 목표. dEdu 는 '∂E/∂u(출력층)', dEduh 는 '∂E/∂u(hidden)' 라는 뜻으로 지어진 이름이다."),
    ),
    # ------------------------------------------------------------------ PART 0
    page("PART 0 골격",
        h("절대 안 바뀌는 5단계"),
        m(r"\text{순전파}\to E\to\frac{\partial E}{\partial v}\to\text{그래디언트}\to\frac{\partial E}{\partial u}\text{ 로 역전파}\to\text{경사하강}"),
        p("시험에서 바뀌는 자리는 딱 두 곳 — $\\dfrac{\\partial E}{\\partial v}$ (dEdu 줄)와 $\\varphi'$ (dphi 자리)."),
        h("기준 코드 (11/04 ~ 11/09) — 한 줄씩 대응"),
        cm(("uh = bW + oW@xi      # (L,1)\nzi = phi(uh)         # (L,1)\nui = bV + oV@zi      # (M,1)",
            [r"u=b_W+Wx,\qquad z=\varphi(u),\qquad v=b_V+Vz"], "순전파"),
           ("dEdu = (phi(ui)-ti)*dphi(ui)     # (M,1)",
            [r"\frac{\partial E}{\partial v}=(y-t)*\varphi'(v)"], "출력×손실 조합마다 바뀌는 유일한 줄"),
           ("gradbV += 1/N*dEdu              # (M,1)\ngradV  += 1/N*dEdu@zi.T         # (M,L)",
            [r"\frac{\partial E}{\partial b_V}=\frac{1}{N}\sum_{i=1}^{N}\frac{\partial E}{\partial v}",
             r"\frac{\partial E}{\partial V}=\frac{1}{N}\sum_{i=1}^{N}\frac{\partial E}{\partial v}\,z^{\top}"],
            "바이어스는 뒤에 아무것도 안 붙고, 가중치는 (그 층 입력)ᵀ 가 붙는다"),
           ("dEduh = dphi(uh)*(oV.T@dEdu)    # (L,1)",
            [r"\frac{\partial E}{\partial u}=\varphi'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)"],
            "한 층 뒤로 넘기는 핵심 1줄. 층이 늘면 이 줄을 복사"),
           ("gradbW += 1/N*dEduh             # (L,1)\ngradW  += 1/N*dEduh@xi.T        # (L,D)",
            [r"\frac{\partial E}{\partial b_W}=\frac{1}{N}\sum_{i=1}^{N}\frac{\partial E}{\partial u}",
             r"\frac{\partial E}{\partial W}=\frac{1}{N}\sum_{i=1}^{N}\frac{\partial E}{\partial u}\,x^{\top}"], None),
           ("bW, oW = bW - alpha*gradbW, oW - alpha*gradW\nbV, oV = bV - alpha*gradbV, oV - alpha*gradV",
            [r"W\leftarrow W-\alpha\frac{\partial E}{\partial W}"], "업데이트는 for i 루프가 끝난 뒤 한 번")),
        key("그래디언트 공식은 딱 두 종류\n· 바이어스 → 1/N · Σ (그 층 dE/du)\n· 가중치 → 1/N · Σ (그 층 dE/du) @ (그 층 입력).T\n어느 층이든, 몇 층이든 이 두 줄로 다 쓴다."),
        h("루프 구조 — 어디서 0으로 초기화하나"),
        codeblk("""for n in range(MaxIter):                      # 학습 반복
    gradbW, gradW = np.zeros((L,1)), np.zeros((L,D))   # 매 반복마다 0으로
    gradbV, gradV = np.zeros((M,1)), np.zeros((M,L))
    for i in range(N):                        # 샘플 하나씩 = Σ
        ...                                   # 순전파 → 역전파 → += 누적
    bW, oW = bW - alpha*gradbW, oW - alpha*gradW   # 루프 끝나고 한 번 업데이트
    bV, oV = bV - alpha*gradbV, oV - alpha*gradV"""),
        tip("np.zeros 의 shape 은 항상 그 파라미터와 같다. gradW 는 oW 와, gradV 는 oV 와 같은 shape."),
    ),
    # ------------------------------------------------------------------ PART 1
    page("PART 1 변동축",
        h("날짜별로 무엇이 바뀌었나"),
        table("노란 칸 대신 ★ = 직전 날짜에서 바뀐 것",
              ["날짜", "바이어스", "레이아웃", "은닉층", "은닉 활성", "출력", "손실", "M"],
              [["11/02", "확장행렬", "열·루프", "1", "φ", "φ", "제곱", "3"],
               ["11/04", "★분리", "열·루프", "1", "φ", "φ", "제곱", "★3/4"],
               ["11/09", "분리", "열·루프", "1", "φ", "φ", "제곱", "3"],
               ["11/11", "분리", "열·루프", "★2", "φ", "φ", "제곱", "3"],
               ["11/16", "분리", "열·루프", "★3", "φ", "φ", "제곱", "3"],
               ["11/18", "분리", "열·루프", "1", "φ", "★softmax", "제곱", "3/4"],
               ["11/23", "분리", "열·루프", "1", "★ReLU", "softmax", "제곱", "3/4"],
               ["11/25", "분리", "열·루프", "1", "★φ", "softmax", "★CE", "3/4"],
               ["11/30", "분리", "★행·루프", "1", "φ", "softmax", "★제곱", "3"],
               ["12/02", "분리", "★행·배치", "1", "φ", "★φ", "제곱", "★1"]]),
        h("각 축이 코드 어디를 건드리나"),
        table("변동축 → 바뀌는 코드 줄",
              ["변동축", "바뀌는 코드", "바뀌는 계산식"],
              [["바이어스 분리", "uh = bW + oW@xi, gradbW·gradbV 신설", "$\\tilde W\\tilde x\\Rightarrow b_W+Wx$"],
               ["은닉층 수", "순전파 2줄 + 역전파 3줄 복사", "한 층 뒤로 줄 반복"],
               ["은닉 활성", "zi = phi(uh), dEduh의 dphi, 등고선 phi", "$\\varphi'$ 자리만"],
               ["출력×손실", "dEdu = ... 한 줄", "$\\partial E/\\partial v$ 전체"],
               ["열→행", "모든 @ 순서와 .T 위치", "$Wx\\Leftrightarrow xW$"],
               ["배치", "for i 삭제, += → =", "$\\sum$ → np.sum(axis=0) / 행렬곱"]]),
        key("9번의 변경 중 PART 0 뼈대를 건드리는 것은 하나도 없다.\n바뀌는 건 늘 ① dEdu 줄 ② φ' 자리 ③ 블록 반복 횟수 ④ 곱 순서·전치 위치 중 하나."),
        h("데이터 생성 (시험엔 거의 안 나옴, 한 번만 보기)"),
        codeblk("""np.random.seed(78)
N = 100
x1, x2 = 2*np.random.rand(N)-1, 2*np.random.rand(N)-1   # [-1,1] 균등
x = np.row_stack((x1, x2))                               # (D,N) = (2,100)
tf1, tf2 = x1**2+x2**2 < 0.5, x1+x2 < 0                  # 원 안 / 직선 아래
t2 = np.logical_and(np.logical_not(tf1), tf2)
t3 = np.logical_and(np.logical_not(tf1), np.logical_not(tf2))
t  = np.float64(np.row_stack((tf1, t2, t3)))             # (M,N) = (3,100) 원핫"""),
        p("row_stack 과 vstack 은 같은 함수다 (11/09만 vstack)."),
    ),
    # ------------------------------------------------------------------ CH1
    page("CH1 확장행렬",
        h("11/02 (17-1) — 출발점"),
        p("N=4 · D=2 · L=2 · M=3 · 은닉 φ · 출력 φ · 제곱오차 · 바이어스를 가중치 행렬 0열에 흡수"),
        m(r"\tilde x=\begin{pmatrix}1\\x_1\\x_2\end{pmatrix},\qquad u=\tilde W_{1:}\,\tilde x=b_W+Wx"),
        m(r"E=\frac{1}{N}\sum_{i=1}^{N}\frac{1}{2}\left\|y_i-t_i\right\|^{2}"),
        h("코드 ↔ 계산식"),
        cm(("oW, oV = np.random.rand(3,3), np.random.rand(4,3)\n#          (L+1,D+1)          (M+1,L+1)\ngradW, gradV = np.zeros((3,3)), np.zeros((4,3))",
            [r"\tilde W:(L{+}1)\times(D{+}1),\qquad \tilde V:(M{+}1)\times(L{+}1)"],
            "0행은 쓰지 않는 더미, 0열이 바이어스. grad도 같은 shape으로 선언"),
           ("ti = t[1:, i:i+1]        # (M,1)  t의 0행도 더미\ntx = x[:, i:i+1]         # (D+1,1) 0행이 1\nuh = oW[1:,:]@tx         # (L,1)",
            [r"u=\tilde W_{1:}\,\tilde x"], "tx 맨 위의 1과 0열이 곱해져 바이어스가 자동으로 더해짐"),
           ("tz = np.ones((3,1))\ntz[1:,:] = phi(uh)       # (L+1,1) 0행=1\nui = oV[1:,:]@tz         # (M,1)",
            [r"\tilde z=\begin{pmatrix}1\\\varphi(u)\end{pmatrix},\qquad v=\tilde V_{1:}\,\tilde z"],
            "은닉 출력에도 1을 다시 끼워넣어야 출력층 바이어스가 들어감"),
           ("dEdu = (phi(ui)-ti)*dphi(ui)",
            [r"\frac{\partial E}{\partial v}=(y-t)*\varphi'(v)"], None),
           ("gradV[1:,:] += 1/N*dEdu@tz.T",
            [r"\frac{\partial E}{\partial \tilde V_{1:}}=\frac{1}{N}\sum\frac{\partial E}{\partial v}\,\tilde z^{\top}"],
            "(M,1)@(1,L+1)=(M,L+1). 결과의 0열이 곧 바이어스 그래디언트"),
           ("dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)",
            [r"\frac{\partial E}{\partial u}=\varphi'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)"],
            "[1:,1:] — 0행(더미)과 0열(바이어스)을 둘 다 뺀다. 바이어스는 앞 층으로 역전파되지 않음"),
           ("gradW[1:,:] += 1/N*dEduh@tx.T\noW, oV = oW - alpha*gradW, oV - alpha*gradV",
            [r"\frac{\partial E}{\partial \tilde W_{1:}}=\frac{1}{N}\sum\frac{\partial E}{\partial u}\,\tilde x^{\top}"], None)),
        key("[1:,:] 는 '행'을 자른다 = 0행(더미)을 뺀다.\n바이어스는 '0열'에 있어서 그대로 계산된다. 바이어스를 버리는 게 아니다!"),
        m(r"\begin{pmatrix}d_1\d_2\end{pmatrix}\begin{pmatrix}1&x_1&x_2\end{pmatrix}=\begin{pmatrix}\boxed{d_1}&d_1x_1&d_1x_2\\\boxed{d_2}&d_2x_1&d_2x_2\end{pmatrix}"),
        p("박스 친 0열 = 바이어스 그래디언트. $\\dfrac{\\partial u_k}{\\partial w_{k0}}=1$ 이라서 1이 곱해져도 값이 그대로다. (여기서 $d_k$ 는 dEduh 의 $k$번째 성분)"),
    ),
    # ------------------------------------------------------------------ CH2
    page("CH2 바이어스 분리",
        h("11/04 (18-1, 18-2) · 11/09 동일"),
        p("N=100 · D=2 · L=7 · M=3 (18-2는 L=11, M=4) · 은닉 φ · 출력 φ · 제곱오차"),
        h("① 바뀐 부분"),
        diff("11/02 확장행렬", """
oW = np.random.rand(L+1,D+1)
oV = np.random.rand(M+1,L+1)
tx = x[:, i:i+1]                 # 0행이 1
uh = oW[1:,:]@tx
tz = np.ones((L+1,1)); tz[1:,:] = phi(uh)
ui = oV[1:,:]@tz
dEdu = (phi(ui)-ti)*dphi(ui)
gradV[1:,:] += 1/N*dEdu@tz.T
dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)
gradW[1:,:] += 1/N*dEduh@tx.T""", "11/04 분리", """
>>bW, oW = np.random.rand(L,1), np.random.rand(L,D)
>>bV, oV = np.random.rand(M,1), np.random.rand(M,L)
xi = x[:, i:i+1]
>>uh = bW + oW@xi
>>zi = phi(uh)
>>ui = bV + oV@zi
dEdu = (phi(ui)-ti)*dphi(ui)
>>gradbV += 1/N*dEdu
gradV  += 1/N*dEdu@zi.T
>>dEduh = dphi(uh)*(oV.T@dEdu)
>>gradbW += 1/N*dEduh
gradW  += 1/N*dEduh@xi.T"""),
        h("② 계산식 변화"),
        m(r"\tilde W_{1:}\tilde x\;\Longrightarrow\;b_W+Wx"),
        m(r"\text{새로 생김: }\frac{\partial E}{\partial b_V}=\frac{1}{N}\sum\frac{\partial E}{\partial v},\qquad\frac{\partial E}{\partial b_W}=\frac{1}{N}\sum\frac{\partial E}{\partial u}"),
        m(r"\varphi'(u)*\left(\tilde V_{1:,1:}^{\top}\frac{\partial E}{\partial v}\right)\;\Longrightarrow\;\varphi'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)"),
        p("바이어스 식은 가중치 식에서 뒤의 $(\\cdot)^{\\top}$ 만 없는 모양. $b$ 로 미분하면 계수가 1이기 때문."),
        h("③ 코드 ↔ 계산식"),
        cm(("gradbW, gradW = np.zeros((L,1)), np.zeros((L,D))\ngradbV, gradV = np.zeros((M,1)), np.zeros((M,L))",
            [r"b_W:(L,1)\quad W:(L,D)\quad b_V:(M,1)\quad V:(M,L)"], "shape 규칙: (그 층 노드 수, 앞 층 노드 수)"),
           ("ti = t[:, i:i+1]      # (M,1)\nxi = x[:, i:i+1]      # (D,1)\nuh = bW + oW@xi       # (L,1)\nzi = phi(uh)\nui = bV + oV@zi       # (M,1)",
            [r"u=b_W+Wx,\quad z=\varphi(u),\quad v=b_V+Vz"], "t 도 더미 행이 없어져 t[:, ...] 그대로"),
           ("gradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T",
            [r"\frac{\partial E}{\partial b_V}=\frac{1}{N}\sum\frac{\partial E}{\partial v},\quad\frac{\partial E}{\partial V}=\frac{1}{N}\sum\frac{\partial E}{\partial v}z^{\top}"], None),
           ("dEduh = dphi(uh)*(oV.T@dEdu)\ngradbW += 1/N*dEduh\ngradW  += 1/N*dEduh@xi.T",
            [r"\frac{\partial E}{\partial u}=\varphi'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)"],
            "(L,M)@(M,1)=(L,1) 로 shape 확인")),
        h("결정경계 그리기도 바뀜"),
        codeblk("""uuh = [0 for k in range(L)]
for k in range(L):
>>    uuh[k] = bW[k,0] + oW[k,0]*xx1 + oW[k,1]*xx2
yy = [0 for j in range(M)]
for j in range(M):
>>    uu = bV[j,0]
    for k in range(L):
        uu += oV[j,k]*phi(uuh[k])
    yy[j] = phi(uu)
for j in range(M):
    ax.contour(xx1, xx2, yy[j], [0.5])     # y = 0.5 인 선이 결정경계"""),
        m(r"u_k=b_{W,k}+W_{k1}x_1+W_{k2}x_2,\qquad y_j=\varphi\!\left(b_{V,j}+\sum_{k=1}^{L}V_{jk}\varphi(u_k)\right)"),
    ),
    # ------------------------------------------------------------------ CH3
    page("CH3 은닉층 2개",
        h("11/11 — 블록 복사"),
        p("L1=4 · L2=3 · M=3 · 기호가 b1,W1 / b2,W2 / b3,W3 으로 바뀜 (내용은 같음)"),
        h("① 바뀐 부분"),
        diff("11/04 은닉 1개", """
uh = bW + oW@xi
zi = phi(uh)
ui = bV + oV@zi
dEdu = (phi(ui)-ti)*dphi(ui)
gradbV += 1/N*dEdu
gradV  += 1/N*dEdu@zi.T
dEduh = dphi(uh)*(oV.T@dEdu)
gradbW += 1/N*dEduh
gradW  += 1/N*dEduh@xi.T""", "11/11 은닉 2개", """
uh1 = b1 + W1@xi
z1  = phi(uh1)
>>uh2 = b2 + W2@z1
>>z2  = phi(uh2)
ui  = b3 + W3@z2
dEdu = (phi(ui)-ti)*dphi(ui)
gradb3 += 1/N*dEdu
gradW3 += 1/N*dEdu@z2.T
>>dEduh2 = dphi(uh2)*(W3.T@dEdu)
>>gradb2 += 1/N*dEduh2
>>gradW2 += 1/N*dEduh2@z1.T
dEduh1 = dphi(uh1)*(W2.T@dEduh2)
gradb1 += 1/N*dEduh1
gradW1 += 1/N*dEduh1@xi.T"""),
        h("② 계산식 변화"),
        m(r"u_1=b_1+W_1x,\quad\boxed{u_2=b_2+W_2z_1},\quad v=b_3+W_3z_2"),
        m(r"\frac{\partial E}{\partial u_2}=\varphi'(u_2)*\left(W_3^{\top}\frac{\partial E}{\partial v}\right)\;\to\;\frac{\partial E}{\partial u_1}=\varphi'(u_1)*\left(W_2^{\top}\frac{\partial E}{\partial u_2}\right)"),
        key("괄호 안은 항상 '바로 뒤 층에서 방금 계산한 값'. 가중치 그래디언트 뒤에는 '그 층 입력'.T"),
        h("③ 코드 ↔ 계산식"),
        cm(("b1, W1 = np.random.rand(L1,1), np.random.rand(L1,D)\nb2, W2 = np.random.rand(L2,1), np.random.rand(L2,L1)\nb3, W3 = np.random.rand(M,1),  np.random.rand(M,L2)",
            [r"W_1:(L_1,D),\quad W_2:(L_2,L_1),\quad W_3:(M,L_2)"], None),
           ("dEdu = (phi(ui)-ti)*dphi(ui)\ngradb3 += 1/N*dEdu\ngradW3 += 1/N*dEdu@z2.T",
            [r"\frac{\partial E}{\partial W_3}=\frac{1}{N}\sum\frac{\partial E}{\partial v}\,z_2^{\top}"], "W3 의 입력은 z2"),
           (">>dEduh2 = dphi(uh2)*(W3.T@dEdu)\n>>gradb2 += 1/N*dEduh2\n>>gradW2 += 1/N*dEduh2@z1.T",
            [r"\frac{\partial E}{\partial W_2}=\frac{1}{N}\sum\frac{\partial E}{\partial u_2}\,z_1^{\top}"], "새 블록. W2 의 입력은 z1"),
           ("dEduh1 = dphi(uh1)*(W2.T@dEduh2)\ngradb1 += 1/N*dEduh1\ngradW1 += 1/N*dEduh1@xi.T",
            [r"\frac{\partial E}{\partial W_1}=\frac{1}{N}\sum\frac{\partial E}{\partial u_1}\,x^{\top}"], "W1 의 입력은 x")),
        h("결정경계도 한 층 더 중첩"),
        codeblk("""uuh1 = [0 for l in range(L1)]
for l in range(L1):
    uuh1[l] = b1[l,0] + W1[l,0]*xx1 + W1[l,1]*xx2
>>uuh2 = [0 for k in range(L2)]
>>for k in range(L2):
>>    uuh2[k] = b2[k,0]
>>    for l in range(L1):
>>        uuh2[k] += W2[k,l]*phi(uuh1[l])
yy = [0 for j in range(M)]
for j in range(M):
    uu = b3[j,0]
    for k in range(L2):
        uu += W3[j,k]*phi(uuh2[k])
    yy[j] = phi(uu)"""),
    ),
    # ------------------------------------------------------------------ CH4
    page("CH4 은닉층 3개",
        h("11/16 (19-2) — 일반화"),
        p("L1=6 · L2=5 · L3=4 · M=3"),
        h("① 바뀐 부분"),
        diff("11/11 은닉 2개", """
uh2 = b2 + W2@z1
z2  = phi(uh2)
ui  = b3 + W3@z2
dEduh2 = dphi(uh2)*(W3.T@dEdu)
gradb2 += 1/N*dEduh2
gradW2 += 1/N*dEduh2@z1.T""", "11/16 은닉 3개", """
uh2 = b2 + W2@z1
z2  = phi(uh2)
>>uh3 = b3 + W3@z2
>>z3  = phi(uh3)
>>ui  = b4 + W4@z3
>>dEduh3 = dphi(uh3)*(W4.T@dEdu)
>>gradb3 += 1/N*dEduh3
>>gradW3 += 1/N*dEduh3@z2.T
>>dEduh2 = dphi(uh2)*(W3.T@dEduh3)
gradb2 += 1/N*dEduh2
gradW2 += 1/N*dEduh2@z1.T"""),
        h("② 몇 층이든 쓰는 일반식"),
        m(r"u_k=b_k+W_kz_{k-1},\qquad z_k=\varphi(u_k),\qquad z_0=x"),
        m(r"\frac{\partial E}{\partial u_k}=\varphi'(u_k)*\left(W_{k+1}^{\top}\frac{\partial E}{\partial u_{k+1}}\right)"),
        m(r"\frac{\partial E}{\partial b_k}=\frac{1}{N}\sum\frac{\partial E}{\partial u_k},\qquad\frac{\partial E}{\partial W_k}=\frac{1}{N}\sum\frac{\partial E}{\partial u_k}\,z_{k-1}^{\top}"),
        p("마지막 층은 $\\partial E/\\partial u_{K+1}$ 대신 $\\partial E/\\partial v$ (dEdu)."),
        warn("층을 늘릴 때 가장 많이 틀리는 곳: 기존 dEduh2 줄의 W3.T@dEdu 를 W3.T@dEduh3 으로 고치는 것을 잊는 것. 역전파는 반드시 바로 뒤 층 값을 받는다."),
        h("③ 코드 ↔ 계산식"),
        cm(("dEdu = (phi(ui)-ti)*dphi(ui)\ngradb4 += 1/N*dEdu\ngradW4 += 1/N*dEdu@z3.T",
            [r"\frac{\partial E}{\partial W_4}=\frac{1}{N}\sum\frac{\partial E}{\partial v}\,z_3^{\top}"], None),
           (">>dEduh3 = dphi(uh3)*(W4.T@dEdu)\n>>gradb3 += 1/N*dEduh3\n>>gradW3 += 1/N*dEduh3@z2.T",
            [r"\frac{\partial E}{\partial u_3}=\varphi'(u_3)*\left(W_4^{\top}\frac{\partial E}{\partial v}\right)"], "새 블록"),
           ("dEduh2 = dphi(uh2)*(W3.T@dEduh3)\ndEduh1 = dphi(uh1)*(W2.T@dEduh2)",
            [r"\frac{\partial E}{\partial u_2}=\varphi'(u_2)*\left(W_3^{\top}\frac{\partial E}{\partial u_3}\right)"], "이어받는 대상이 한 칸씩 밀림")),
    ),
    # ------------------------------------------------------------------ CH5
    page("CH5 softmax",
        h("11/18 (20-1, 20-2) — 야코비안 등장"),
        p("은닉 1개로 복귀 · L=7 · M=3 (20-2는 L=11, M=4) · 은닉 φ · 출력 softmax · 손실은 여전히 제곱오차"),
        h("① 바뀐 부분"),
        diff("11/16 출력 φ", """
dEdu = (phi(ui)-ti)*dphi(ui)""", "11/18 출력 softmax", """
>>soft  = lambda u: np.exp(u)/np.sum(np.exp(u))
>>dsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T
>>dEdu = dsoft(ui).T@(soft(ui)-ti)"""),
        h("② 계산식 변화"),
        m(r"y_j=\mathrm{soft}(v)_j=\frac{e^{v_j}}{\sum_{m=1}^{M}e^{v_m}},\qquad\sum_j y_j=1"),
        m(r"\frac{\partial\,\mathrm{soft}}{\partial v}=\mathrm{diag}(y)-y\,y^{\top}\qquad\frac{\partial y_j}{\partial v_m}=\begin{cases}y_j(1-y_j)&j=m\\-y_jy_m&j\neq m\end{cases}"),
        key("φ 는 성분별 함수라 미분이 벡터 → 성분별 곱 *\nsoftmax 는 M개가 얽혀 미분이 (M,M) 행렬 → 행렬곱 @"),
        m(r"(y-t)*\varphi'(v)\;\Longrightarrow\;\left(\frac{\partial\,\mathrm{soft}}{\partial v}\right)^{\!\top}(y-t)"),
        h("③ 코드 ↔ 계산식"),
        cm(("soft = lambda u: np.exp(u)/np.sum(np.exp(u))",
            [r"\mathrm{soft}(v)_j=\frac{e^{v_j}}{\sum_{m}e^{v_m}}"], "ui 가 (M,1) 이라 np.sum 이 M개 전부를 더함"),
           ("dsoft = lambda u: np.diag((soft(u).T)[0]) \\\n                  - soft(u)@soft(u).T",
            [r"\frac{\partial\,\mathrm{soft}}{\partial v}=\mathrm{diag}(y)-y\,y^{\top}"],
            "(soft(u).T)[0]: (M,1)을 1차원으로 편 것 → np.diag 로 (M,M). soft(u)@soft(u).T 는 (M,1)@(1,M)=(M,M)"),
           ("dEdu = dsoft(ui).T@(soft(ui)-ti)     # (M,M)@(M,1)=(M,1)",
            [r"\frac{\partial E}{\partial v}=\left(\frac{\partial\,\mathrm{soft}}{\partial v}\right)^{\!\top}(y-t)"],
            "야코비안은 대칭이라 .T 가 없어도 값은 같지만 코드는 명시"),
           ("gradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\ndEduh = dphi(uh)*(oV.T@dEdu)",
            [r"\text{그대로}"], "dEdu 만 바뀌면 아래 줄은 하나도 안 바뀜")),
        h("결정경계: φ 대신 softmax"),
        codeblk("""uu = [0 for j in range(M)]
for j in range(M):
    uu[j] = bV[j,0]
    for k in range(L):
        uu[j] += oV[j,k]*phi(uuh[k])
>>sigma = 0
>>for j in range(M):
>>    sigma += np.exp(uu[j])          # 분모 먼저
>>yy = [0 for j in range(M)]
>>for j in range(M):
>>    yy[j] = np.exp(uu[j]) / sigma   # phi(uu) 였던 자리"""),
        warn("20-2 코드는 soft/dsoft 를 정의해 놓고 학습 루프는 (phi(ui)-ti)*dphi(ui) 를 쓴다. 그림만 softmax. 그날 의도는 20-1(주석) 쪽."),
    ),
    # ------------------------------------------------------------------ CH6
    page("CH6 ReLU",
        h("11/23 (21-1, 21-2) — 은닉 활성함수 교체"),
        p("L=7 · M=3 (21-2는 L=10, M=4) · 은닉 ReLU · 출력 softmax · 제곱오차"),
        h("① 바뀐 부분"),
        diff("11/18 은닉 φ", """
zi = phi(uh)
dEduh = dphi(uh)*(oV.T@dEdu)
uu[j] += oV[j,k]*phi(uuh[k])      # 등고선""", "11/23 은닉 ReLU", """
>>ReLU  = lambda u: (u>0)*u
>>dReLU = lambda u: u>0
>>zi = ReLU(uh)
>>dEduh = dReLU(uh)*(oV.T@dEdu)
>>uu[j] += oV[j,k]*ReLU(uuh[k])   # 등고선"""),
        h("② 계산식 변화"),
        m(r"\mathrm{ReLU}(u)=\max(0,u),\qquad\mathrm{ReLU}'(u)=\begin{cases}1&u>0\\0&u\le0\end{cases}"),
        m(r"\varphi'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)\;\Longrightarrow\;\mathrm{ReLU}'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)"),
        key("바뀌는 건 φ' 자리 하나. 출력층(dEdu 줄)은 11/18과 완전히 같다.\nu ≤ 0 인 노드는 ReLU' = 0 이라 역전파가 끊긴다."),
        p("(u>0) 은 True/False 배열이고 숫자와 곱하면 1/0 으로 계산된다. 그래서 dReLU 는 비교식 그대로 둬도 된다."),
        warn("21-2 코드 139행 dEduh = ReLU(uh)*(oV.T@dEdu) 는 오타. dReLU(uh) 여야 한다. 역전파 줄에는 반드시 프라임 붙은 함수."),
    ),
    # ------------------------------------------------------------------ CH7
    page("CH7 교차엔트로피",
        h("11/25 (22-1, 22-2) — 식이 확 줄어든다"),
        p("L=7 · M=3 (22-2는 L=11, M=4) · 은닉 φ (ReLU에서 복귀) · 출력 softmax · 교차엔트로피"),
        h("① 바뀐 부분"),
        diff("11/23 제곱오차", """
dsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T
dEdu = dsoft(ui).T@(soft(ui)-ti)""", "11/25 교차엔트로피", """
>>#  dsoft 자체가 필요 없어짐
>>dEdu = soft(ui) - ti"""),
        h("② 계산식 변화"),
        m(r"E_{\text{CE}}=-\frac{1}{N}\sum_{i=1}^{N}\sum_{j=1}^{M}t_{ij}\log y_{ij}"),
        m(r"\frac{\partial E}{\partial v}=y-t"),
        h("왜 야코비안이 사라지나 (유도)"),
        m(r"\frac{\partial E}{\partial v_m}=-\sum_{j}\frac{t_j}{y_j}\cdot\frac{\partial y_j}{\partial v_m}=-\sum_j\frac{t_j}{y_j}\cdot y_j([j{=}m]-y_m)"),
        m(r"=-\sum_j t_j([j{=}m]-y_m)=-t_m+y_m\sum_j t_j=y_m-t_m"),
        p("마지막에 원핫이라 $\\sum_j t_j=1$ 을 쓴다. ($[j{=}m]$ 은 j=m 이면 1, 아니면 0)"),
        key("dEdu = soft(ui) - ti\n코드 한 줄, 수식 한 줄. 10개 코드 중 가장 간단한 출력층.\n아래 5줄(gradbV ~ gradW)은 11/04부터 한 글자도 안 바뀌었다."),
    ),
    # ------------------------------------------------------------------ CH8
    page("CH8 행 레이아웃",
        h("11/30 (23-2) — 전치가 전부 뒤집힌다"),
        p("L=7 · M=3 · 출력 softmax · 제곱오차 · 샘플 하나 = 행벡터 (1,D)"),
        h("① 바뀐 부분"),
        diff("열 — 샘플 (D,1)", """
x = np.row_stack((x1, x2))       # (D,N)
bW, oW = np.random.rand(L,1), np.random.rand(L,D)
bV, oV = np.random.rand(M,1), np.random.rand(M,L)
xi = x[:, i:i+1]                 # (D,1)
uh = bW + oW@xi
ui = bV + oV@zi
gradV  += 1/N*dEdu@zi.T
dEduh  = dphi(uh)*(oV.T@dEdu)
gradW  += 1/N*dEduh@xi.T""", "행 — 샘플 (1,D)", """
>>x = np.column_stack((x1, x2))    # (N,D)
>>bW, oW = np.random.rand(1,L), np.random.rand(D,L)
>>bV, oV = np.random.rand(1,M), np.random.rand(L,M)
>>xi = x[i:i+1, :]                # (1,D)
>>uh = bW + xi@oW
>>ui = bV + zi@oV
>>gradV  += 1/N*zi.T@dEdu
>>dEduh  = (dEdu@oV.T)*dphi(uh)
>>gradW  += 1/N*xi.T@dEduh"""),
        h("② 규칙 한 줄"),
        key("행 레이아웃은 모든 곱의 순서를 뒤집고 전치를 반대쪽으로 옮긴다.\n가중치 shape 은 (입력 차원, 출력 차원)."),
        m(r"Wx\;\Longleftrightarrow\;xW,\qquad\frac{\partial E}{\partial v}z^{\top}\;\Longleftrightarrow\;z^{\top}\frac{\partial E}{\partial v}"),
        m(r"\varphi'(u)*\left(V^{\top}\frac{\partial E}{\partial v}\right)\;\Longleftrightarrow\;\left(\frac{\partial E}{\partial v}V^{\top}\right)*\varphi'(u)"),
        h("③ 코드 ↔ 계산식"),
        cm(("dsoft = lambda u: np.diag(soft(u)[0]) - soft(u).T@soft(u)\ndEdu = (soft(ui) - ti)@dsoft(ui)        # (1,M)",
            [r"\frac{\partial\,\mathrm{soft}}{\partial v}=\mathrm{diag}(y)-y^{\top}y,\qquad\frac{\partial E}{\partial v}=(y-t)\frac{\partial\,\mathrm{soft}}{\partial v}"],
            "행벡터라 soft(u)[0] 로 펴고, yᵀy 가 (M,1)@(1,M)=(M,M)"),
           ("gradbV += 1/N*dEdu             # (1,M)\ngradV  += 1/N*zi.T@dEdu       # (L,M)",
            [r"\frac{\partial E}{\partial V}=\frac{1}{N}\sum z^{\top}\frac{\partial E}{\partial v}"], "바이어스 줄은 전치가 없어서 그대로"),
           ("dEduh = (dEdu@oV.T)*dphi(uh)  # (1,L)\ngradW  += 1/N*xi.T@dEduh      # (D,L)",
            [r"\frac{\partial E}{\partial u}=\left(\frac{\partial E}{\partial v}V^{\top}\right)*\varphi'(u),\quad\frac{\partial E}{\partial W}=\frac{1}{N}\sum x^{\top}\frac{\partial E}{\partial u}"],
            "(1,M)@(M,L)=(1,L), (D,1)@(1,L)=(D,L)")),
        h("등고선 인덱스도 전치"),
        codeblk("""for k in range(L):
>>    uuh[k] = bW[0,k] + oW[0,k]*xx1 + oW[1,k]*xx2   # 열 방식: bW[k,0], oW[k,0], oW[k,1]
for j in range(M):
>>    uu[j] = bV[0,j]
    for k in range(L):
>>        uu[j] += oV[k,j]*phi(uuh[k])               # 열 방식: oV[j,k]"""),
    ),
    # ------------------------------------------------------------------ CH9
    page("CH9 배치 벡터화",
        h("12/02 (24-1) — for 루프 제거"),
        p("N=100 · D=2 · L=5 · M=1 (원 안/밖 2분류) · 은닉 φ · 출력 φ · 제곱오차"),
        h("① 바뀐 부분"),
        diff("11/30 샘플 1개씩", """
for i in range(N):
    xi = x[i:i+1, :]          # (1,D)
    uh = bW + xi@oW           # (1,L)
    zi = phi(uh)
    ui = bV + zi@oV           # (1,M)
    dEdu = (phi(ui)-ti)*dphi(ui)
    gradbV += 1/N*dEdu        # 누적
    gradV  += 1/N*zi.T@dEdu
    dEduh  = (dEdu@oV.T)*dphi(uh)
    gradbW += 1/N*dEduh
    gradW  += 1/N*xi.T@dEduh""", "12/02 N개 한꺼번에", """
>># for 루프 없음
>>uh = b1 + xx@W1                       # (N,L)
>>zz = phi(uh)                          # (N,L)
>>uu = b2 + zz@W2                       # (N,M)
>>dEdu = (phi(uu)-tt)*dphi(uu)          # (N,M)
>>gradb2 = 1/N*np.sum(dEdu, axis=0)     # = (누적 아님)
>>gradW2 = 1/N*zz.T@dEdu
>>dEduh  = (dEdu@W2.T)*dphi(uh)         # (N,L)
>>gradb1 = 1/N*np.sum(dEduh, axis=0)
>>gradW1 = 1/N*xx.T@dEduh"""),
        h("② Σ 가 사라진 자리"),
        m(r"\frac{1}{N}\sum_{i=1}^{N}\frac{\partial E}{\partial v_i}\;\Longrightarrow\;\texttt{np.sum(dEdu, axis=0)}"),
        m(r"\frac{1}{N}\sum_{i=1}^{N}z_i^{\top}\frac{\partial E}{\partial v_i}\;\Longrightarrow\;\frac{1}{N}Z^{\top}\frac{\partial E}{\partial V_{\text{out}}}"),
        key("바이어스 → 샘플 축(axis=0)으로 더한다.\n가중치 → 행렬곱이 합을 대신한다. (Zᵀ A)ₖⱼ 가 이미 Σᵢ Zᵢₖ Aᵢⱼ 이기 때문.\n누적할 게 없으니 += 가 아니라 = 이다."),
        h("③ 코드 ↔ 계산식"),
        cm(("xx = np.column_stack((x1, x2))                      # (N,2)\ntt = np.column_stack((np.float64(x1**2+x2**2 < 0.5),))   # (N,1)\nb1, W1 = np.random.rand(L), np.random.rand(2,L)\nb2, W2 = np.random.rand(1), np.random.rand(L,1)",
            [r"X:(N,D),\quad W_1:(D,L),\quad W_2:(L,M)"], "b1 은 (L,) 1차원 — (N,L) 에 더하면 모든 행에 자동 복사(브로드캐스팅)"),
           ("uh = b1 + xx@W1\nzz = phi(uh)\nuu = b2 + zz@W2",
            [r"U=b_1+XW_1,\quad Z=\varphi(U),\quad V_{\text{out}}=b_2+ZW_2"], None),
           ("gradb2 = 1/N*np.sum(dEdu, axis=0)\ngradW2 = 1/N*zz.T@dEdu          # (L,N)@(N,M)=(L,M)",
            [r"\frac{\partial E}{\partial W_2}=\frac{1}{N}Z^{\top}\frac{\partial E}{\partial V_{\text{out}}}"], None),
           ("dEduh  = (dEdu@W2.T)*dphi(uh)   # (N,L)\ngradb1 = 1/N*np.sum(dEduh, axis=0)\ngradW1 = 1/N*xx.T@dEduh         # (D,N)@(N,L)=(D,L)",
            [r"\frac{\partial E}{\partial U}=\left(\frac{\partial E}{\partial V_{\text{out}}}W_2^{\top}\right)*\varphi'(U)"], None)),
        h("등고선도 벡터화 — 그래서 reshape 연습을 했던 것"),
        codeblk("""xx1, xx2 = np.meshgrid(x1, x2)                              # (50,50)
>>XX = np.column_stack((xx1.reshape(-1), xx2.reshape(-1)))  # (2500,2)
>>UH = b1 + XX@W1                                           # (2500,L)
>>UU = b2 + phi(UH)@W2                                      # (2500,1)
>>YY = phi(UU)
>>yy = YY.reshape(xx1.shape)                                 # (50,50)
ax.contour(xx1, xx2, yy, [0.5])"""),
        table("reshape 정리", ["코드", "의미", "결과"],
              [["a.reshape(2,3)", "지정한 모양", "(2,3)"],
               ["a.reshape(-1)", "1차원으로 펴기", "(6,)"],
               ["a.reshape(1,-1)", "행벡터", "(1,6)"],
               ["a.reshape(-1,1)", "열벡터", "(6,1)"]]),
        p("-1 은 '나머지는 알아서 계산' 이라는 뜻."),
    ),
    # ------------------------------------------------------------------ PART 3
    page("PART 3 조합표",
        h("dEdu 는 출력함수 × 손실함수로만 정해진다"),
        table("출력층 조합표 (시험 핵심)",
              ["출력", "손실", "∂E/∂v", "코드", "등장"],
              [["φ", "제곱", "$(y-t)*\\varphi'(v)$", "(phi(ui)-ti)*dphi(ui)", "11/02~16, 12/02"],
               ["softmax", "제곱", "$\\left(\\frac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)$", "dsoft(ui).T@(soft(ui)-ti)", "11/18, 23, 30"],
               ["softmax", "CE", "$y-t$", "soft(ui) - ti", "11/25"]]),
        m(r"\varphi'(v)=\frac{e^{-v}}{\left(1+e^{-v}\right)^{2}}\qquad\frac{\partial\,\mathrm{soft}}{\partial v}=\mathrm{diag}(y)-y\,y^{\top}"),
        h("은닉 활성함수 비교"),
        table("φ 자리에 들어가는 것", ["활성함수", "함수", "미분", "코드"],
              [["시그모이드", "$\\frac{1}{1+e^{-u}}$", "$\\frac{e^{-u}}{(1+e^{-u})^2}$", "phi / dphi"],
               ["ReLU", "$\\max(0,u)$", "$\\mathbf{1}[u>0]$", "(u>0)*u / u>0"]]),
        key("은닉 활성을 바꿔도 dEdu 줄은 안 바뀐다.\n출력·손실을 바꿔도 dEduh 줄 구조는 안 바뀐다.\n두 축은 완전히 독립."),
    ),
    # ------------------------------------------------------------------ PART 4
    page("PART 4 함정 노트",
        h("1. 역전파 줄에는 프라임 함수 — 11/23 (21-2)"),
        diff("파일에 적힌 코드", "dEduh = ReLU(uh)*(oV.T@dEdu)", "맞는 코드", ">>dEduh = dReLU(uh)*(oV.T@dEdu)"),
        h("2. 출력·손실이 안 맞는 코드 — 11/18 (20-2)"),
        p("soft/dsoft 를 정의해 놓고 학습은 (phi(ui)-ti)*dphi(ui). 조합표의 어느 행인지 항상 확인."),
        h("3. 확장행렬에서 0열 빼기 — 11/02"),
        codeblk("dEduh = dphi(uh)*(oV[1:,1:].T@dEdu)       # [1:,1:] 둘 다 필요"),
        p("바이어스 열은 앞 층으로 역전파되지 않는다. 바이어스는 앞 층 출력과 무관한 상수이기 때문."),
        h("4. 층을 늘릴 때 이어받는 대상 밀기 — 11/11 → 11/16"),
        diff("은닉 2개", "dEduh2 = dphi(uh2)*(W3.T@dEdu)", "은닉 3개", ">>dEduh2 = dphi(uh2)*(W3.T@dEduh3)"),
        h("5. 행 레이아웃 등고선 인덱스 — 11/30"),
        table("열 방식 vs 행 방식 인덱스", ["항목", "열", "행"],
              [["은닉 바이어스", "bW[k,0]", "bW[0,k]"],
               ["은닉 가중치", "oW[k,0], oW[k,1]", "oW[0,k], oW[1,k]"],
               ["출력 가중치", "oV[j,k]", "oV[k,j]"]]),
        key("shape 검산 습관: 곱하는 두 행렬의 가운데 숫자가 같아야 한다.\n(L,M)@(M,1)=(L,1)   (1,D)@(D,L)=(1,L)   (D,N)@(N,L)=(D,L)\n그래디언트는 항상 해당 파라미터와 같은 shape."),
    ),
    # ------------------------------------------------------------------ shape
    page("shape·numpy",
        h("shape 빠른 참조"),
        table("레이아웃별 shape", ["항목", "열 (11/02~25)", "행 (11/30)", "배치 (12/02)"],
              [["입력 x", "(D,1)", "(1,D)", "(N,D)"],
               ["W (은닉)", "(L,D)", "(D,L)", "(D,L)"],
               ["b_W", "(L,1)", "(1,L)", "(L,)"],
               ["u, z", "(L,1)", "(1,L)", "(N,L)"],
               ["V (출력)", "(M,L)", "(L,M)", "(L,M)"],
               ["b_V", "(M,1)", "(1,M)", "(M,)"],
               ["v, t, dEdu", "(M,1)", "(1,M)", "(N,M)"],
               ["dEduh", "(L,1)", "(1,L)", "(N,L)"]]),
        tip("dEdu 는 v(ui) 와, dEduh 는 u(uh) 와 항상 같은 shape."),
        h("자주 쓰는 numpy"),
        table("코드 ↔ 수식", ["코드", "의미", "수식"],
              [["A@B", "행렬곱", "$AB$"],
               ["A*B", "성분별 곱 (shape 같아야)", "$A*B$"],
               ["A.T", "전치", "$A^{\\top}$"],
               ["np.sum(A, axis=0)", "샘플 축(행 방향)으로 더하기", "$\\sum_{i=1}^{N}$"],
               ["x[:, i:i+1]", "i번째 열을 2차원으로", "열벡터 $x_i$"],
               ["x[i:i+1, :]", "i번째 행을 2차원으로", "행벡터 $x_i$"],
               ["np.diag(a)", "1차원 → 대각행렬", "$\\mathrm{diag}(a)$"]]),
    ),
    # ------------------------------------------------------------------ Q&A
    page("질문했던 것들",
        h("Q1. E 에는 Σ 가 있는데 왜 dE/du 에는 Σ 가 없나"),
        m(r"E=\frac{1}{N}\sum_{i=1}^{N}E_i,\qquad E_i=\frac{1}{2}(y_i-t_i)^2"),
        p("$v_i$ 는 샘플 $i$ 에서만 나온 값이라, 다른 항 $E_k\\ (k\\neq i)$ 를 $v_i$ 로 미분하면 0이다. 그래서 $E_i$ 항 하나만 남는다."),
        m(r"\frac{\partial E}{\partial v_i}=\frac{1}{N}\frac{\partial E_i}{\partial v_i}"),
        p("반대로 $W, V, b$ 는 모든 샘플이 공유하므로 모든 $E_i$ 에 들어 있어 Σ 가 남는다. 코드에선 for i 루프 + += 가 그 Σ 다. $\\frac{1}{2}$ 은 제곱의 지수 2가 내려와 약분된다."),
        h("Q2. gradV += 1/N*dEdu@zi.T 는 행렬로 어떤 모양인가"),
        p("dEdu (M,1) 열벡터 × zi.T (1,L) 행벡터 = (M,L) 행렬 (외적). M=3, L=2 예시 ($d_j$ = dEdu 의 $j$번째 성분):"),
        m(r"\begin{pmatrix}d_1\d_2\d_3\end{pmatrix}\begin{pmatrix}z_1&z_2\end{pmatrix}=\begin{pmatrix}d_1z_1&d_1z_2\d_2z_1&d_2z_2\d_3z_1&d_3z_2\end{pmatrix}"),
        p("$(j,k)$ 성분이 $\\dfrac{\\partial E}{\\partial V_{jk}}=\\dfrac{\\partial E}{\\partial v_j}z_k$ 인 이유: $v_j=b_j+\\sum_k V_{jk}z_k$ 를 $V_{jk}$ 로 미분하면 $z_k$ 만 남는다."),
        h("Q3. 11/02 에서 gradV 를 어떻게 선언했길래 gradV[1:,:] 인가"),
        codeblk("gradW, gradV = np.zeros((3,3)), np.zeros((4,3))   # oV 와 같은 (M+1, L+1)\ngradV[1:,:] += 1/N*dEdu@tz.T                      # (3,1)@(1,3) = (3,3)"),
        p("gradV 는 (4,3) 인데 계산 결과는 (3,3). 그래서 0행(더미)을 건너뛰고 1행부터 채운다. 0행은 계속 0이라 oV - alpha*gradV 로 전체를 빼도 0행 값은 안 바뀐다."),
        h("Q4. 확장행렬에서 tz 의 1 이 곱해지면 바이어스 칸까지 곱해지는 것 아닌가"),
        p("맞다, 그게 의도다. $v_j=b_j\\cdot 1+V_{j1}z_1+V_{j2}z_2$ 이므로 $\\dfrac{\\partial E}{\\partial b_j}=d_j\\cdot 1$ 이다. 0열이 정확히 바이어스 그래디언트가 된다. 11/04 부터는 zi 에 1이 없고 바이어스는 gradbV 가 따로 담당."),
        h("Q5. dEduh 의 shape 은 왜 그렇게 맞아떨어지나"),
        m(r"\underbrace{\varphi'(u)}_{(L,1)}*\Big(\underbrace{V^{\top}}_{(L,M)}\underbrace{\tfrac{\partial E}{\partial v}}_{(M,1)}\Big)=\underbrace{\tfrac{\partial E}{\partial u}}_{(L,1)}"),
        p("은닉 노드 $k$ 는 출력 노드 M개 전부로 퍼져 나가므로 $\\dfrac{\\partial E}{\\partial z_k}=\\sum_j\\dfrac{\\partial E}{\\partial v_j}V_{jk}$ — V 의 k번째 '열'과의 내적이다. 열을 행으로 세운 게 $V^{\\top}$. oV@dEdu 는 (M,L)@(M,1) 이라 곱 자체가 안 된다."),
    ),
]
