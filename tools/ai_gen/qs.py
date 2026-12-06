"""AI.1 문제 — 바뀌는 줄마다 빈칸(____) 채우기 중심.
텍스트의 $...$ / $$...$$ 는 build.py 에서 KaTeX 구분자로 바뀜. code/answer 는 그대로.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ml_gen"))
from common import mcq, predict, tf, fill, order, code  # noqa: E402

Q = []
PROMPT = "빈칸 ____ 에 들어갈 코드를 쓰세요."

GRADV = "$\\dfrac{\\partial E}{\\partial V}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial v}\\,z^{\\top}$"
GRADW = "$\\dfrac{\\partial E}{\\partial W}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}\\,x^{\\top}$"
BACK = "$\\dfrac{\\partial E}{\\partial u}=\\varphi'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)$"
DV = "$\\dfrac{\\partial E}{\\partial v}$"
DU = "$\\dfrac{\\partial E}{\\partial u}$"


def F(tag, code_, answer, explanation, concept, accept=None, prompt=PROMPT):
    Q.append(fill(prompt, code_.strip("\n"), answer, explanation, concept, accept=accept, tag=tag))


def C(tag, prompt, choices, answer, explanation, concept, code_=None):
    Q.append(mcq(prompt, choices, answer, explanation, concept, code=code_.strip("\n") if code_ else None, tag=tag))


def T(tag, prompt, answer, explanation, concept, code_=None):
    Q.append(tf(prompt, answer, explanation, concept, code=code_.strip("\n") if code_ else None, tag=tag))


def O(tag, prompt, lines, explanation, concept):
    Q.append(order(prompt, lines, explanation, concept, tag=tag))


# =====================================================================
# PART 0 — 기준 코드 (11/04~11/09: 바이어스 분리 · 은닉 1개 · 열 레이아웃)
# =====================================================================
BASE = """
for i in range(N):
    ti = t[:, i:i+1]
    xi = x[:, i:i+1]
    uh = {uh}
    zi = {zi}
    ui = {ui}

    dEdu = {dEdu}
    gradbV += {gbv}
    gradV  += {gv}

    dEduh = {dEduh}
    gradbW += {gbw}
    gradW  += {gw}
"""
FULL = dict(uh="bW + oW@xi", zi="phi(uh)", ui="bV + oV@zi", dEdu="(phi(ui)-ti)*dphi(ui)",
            gbv="1/N*dEdu", gv="1/N*dEdu@zi.T", dEduh="dphi(uh)*(oV.T@dEdu)",
            gbw="1/N*dEduh", gw="1/N*dEduh@xi.T")


def base(**blank):
    d = dict(FULL)
    d.update(blank)
    return BASE.format(**d)


P0 = "PART 0 골격"
F(P0, base(uh="____ + oW@xi"), "bW",
  "은닉층 입력은 바이어스 + 가중치×입력. 바이어스를 분리한 코드라 bW 를 따로 더한다.",
  "$u=b_W+Wx$ · bW 는 (L,1)")
F(P0, base(zi="____(uh)"), "phi",
  "은닉층 출력은 은닉층 입력에 활성함수(시그모이드)를 씌운 것.",
  "$z=\\varphi(u)$")
F(P0, base(ui="bV + ____"), "oV@zi",
  "출력층 입력은 출력 가중치 oV 와 은닉 출력 zi 의 행렬곱 + 바이어스. (M,L)@(L,1)=(M,1).",
  "$v=b_V+Vz$", accept=["np.dot(oV,zi)", "oV.dot(zi)"])
F(P0, base(dEdu="(phi(ui)-ti)*____"), "dphi(ui)",
  "제곱오차 $\\frac12(y-t)^2$ 를 미분하면 $(y-t)$, 연쇄법칙으로 출력함수 미분 $\\varphi'(v)$ 를 곱한다. 미분 대상은 출력층 입력 ui.",
  f"{DV}$=(y-t)*\\varphi'(v)$ — φ 출력 + 제곱오차 조합")
F(P0, base(dEdu="(____)*dphi(ui)"), "phi(ui)-ti",
  "$y-t$ 에서 $y$ 는 출력 phi(ui), $t$ 는 정답 ti.",
  f"{DV}$=(y-t)*\\varphi'(v)$")
F(P0, base(gbv="____"), "1/N*dEdu",
  "바이어스 그래디언트는 그 층의 dE/du 를 평균 낸 것. 뒤에 아무것도 곱하지 않는다 ($b$ 로 미분하면 계수가 1).",
  "$\\dfrac{\\partial E}{\\partial b_V}=\\dfrac{1}{N}\\sum$" + DV + " · for i 루프 + += 가 Σ",
  accept=["dEdu/N", "(1/N)*dEdu", "dEdu*1/N"])
F(P0, base(gv="1/N*____"), "dEdu@zi.T",
  "가중치 그래디언트 = (그 층 dE/du) @ (그 층 입력).T. 출력층의 입력은 zi. (M,1)@(1,L)=(M,L) 로 oV 와 같은 shape.",
  GRADV)
F(P0, base(dEduh="____*(oV.T@dEdu)"), "dphi(uh)",
  "한 층 뒤로 넘길 때는 은닉층 활성함수의 미분을 성분별로 곱한다. 대상은 은닉층 입력 uh.",
  BACK)
F(P0, base(dEduh="dphi(uh)*(____)"), "oV.T@dEdu",
  "은닉 노드 k 는 출력 노드 M개로 퍼져 나가므로 $\\sum_j \\frac{\\partial E}{\\partial v_j}V_{jk}$ 를 모아야 한다. 그게 $V^{\\top}\\frac{\\partial E}{\\partial v}$. (L,M)@(M,1)=(L,1).",
  BACK, accept=["np.dot(oV.T,dEdu)", "oV.T.dot(dEdu)"])
F(P0, base(gbw="____"), "1/N*dEduh",
  "은닉층 바이어스도 같은 규칙: 그 층 dE/du 평균. 은닉층의 dE/du 는 dEduh.",
  "$\\dfrac{\\partial E}{\\partial b_W}=\\dfrac{1}{N}\\sum$" + DU,
  accept=["dEduh/N", "(1/N)*dEduh"])
F(P0, base(gw="1/N*____"), "dEduh@xi.T",
  "은닉층 가중치의 입력은 xi. (L,1)@(1,D)=(L,D) 로 oW 와 같은 shape.",
  GRADW)
F(P0, """
for n in range(MaxIter):
    gradbW, gradW = np.zeros((L,1)), np.zeros((L,D))
    gradbV, gradV = np.zeros((M,1)), np.zeros((M,L))
    for i in range(N):
        ...
    bW, oW = bW - ____, oW - alpha*gradW
    bV, oV = bV - alpha*gradbV, oV - alpha*gradV
""", "alpha*gradbW",
  "경사하강: 파라미터에서 학습률 × 그래디언트를 뺀다. bW 의 그래디언트는 gradbW.",
  "$b_W\\leftarrow b_W-\\alpha\\dfrac{\\partial E}{\\partial b_W}$", accept=["gradbW*alpha"])
F(P0, """
L, D, M = 7, 2, 3
bW, oW = np.random.rand(L,1), np.random.rand(L,D)
bV, oV = np.random.rand(M,1), np.random.rand(M,L)

for n in range(MaxIter):
    gradbW, gradW = np.zeros((L,1)), np.zeros((____))
    gradbV, gradV = np.zeros((M,1)), np.zeros((M,L))
""", "L,D",
  "그래디언트는 항상 해당 파라미터와 같은 shape. gradW 는 oW 와 같은 (L,D).",
  "shape 규칙: (그 층 노드 수, 앞 층 노드 수)", accept=["L, D"])
F(P0, """
bV, oV = np.random.rand(M,1), np.random.rand(____)
""", "M,L",
  "출력 가중치 V 는 (출력 노드 수, 은닉 노드 수) = (M,L). 그래야 oV@zi 가 (M,L)@(L,1)=(M,1).",
  "$V:(M,L)$")
O(P0, "샘플 하나에 대한 역전파 코드를 올바른 순서로 놓으세요.",
  ["dEdu = (phi(ui)-ti)*dphi(ui)", "gradbV += 1/N*dEdu", "gradV  += 1/N*dEdu@zi.T",
   "dEduh = dphi(uh)*(oV.T@dEdu)", "gradbW += 1/N*dEduh", "gradW  += 1/N*dEduh@xi.T"],
  "출력층 dE/dv 를 먼저 구하고 → 출력층 그래디언트 → 한 층 뒤로(dEduh) → 은닉층 그래디언트. 뒤에서 앞으로 간다. (gradbV·gradV 끼리, gradbW·gradW 끼리는 순서를 바꿔도 결과는 같다)",
  "역전파 = 출력층 → 은닉층 순서")
C(P0, "gradbW, gradW 를 np.zeros 로 초기화하는 위치로 맞는 것은?",
  ["for n 루프 안, for i 루프 밖", "for n 루프 밖 (맨 처음 한 번)", "for i 루프 안", "업데이트 줄 바로 뒤"],
  "for n 루프 안, for i 루프 밖",
  "한 번의 경사하강마다 N개 샘플의 그래디언트를 새로 합쳐야 한다. 그래서 반복(n)이 시작될 때 0으로 만들고, 샘플 루프(i) 안에서 += 로 누적한다. for i 안에서 초기화하면 마지막 샘플 것만 남는다.",
  "for i 루프 + += = $\\dfrac{1}{N}\\sum_{i=1}^{N}$")
T(P0, "for i 루프 안에서 dEduh 를 계산할 때 쓰는 oV 는 이번 반복에서 아직 업데이트되지 않은 값이다.", True,
  "업데이트(oV - alpha*gradV)는 for i 루프가 끝난 뒤 한 번만 한다. 그래서 모든 샘플이 같은 (업데이트 전) oV 로 역전파한다.",
  "그래디언트를 다 모은 뒤 한꺼번에 업데이트")
C(P0, "바이어스 그래디언트와 가중치 그래디언트 식의 차이는?",
  ["가중치 식에만 뒤에 (그 층 입력).T 가 곱해진다", "바이어스 식에만 1/N 이 붙는다",
   "바이어스 식은 dphi 를 한 번 더 곱한다", "가중치 식은 Σ 가 없다"],
  "가중치 식에만 뒤에 (그 층 입력).T 가 곱해진다",
  "$v=b_V+Vz$ 를 $b_V$ 로 미분하면 1, $V$ 로 미분하면 $z$ 가 나온다. 그래서 가중치 그래디언트에만 $z^{\\top}$ (은닉층은 $x^{\\top}$) 가 붙는다.",
  "gradbV += 1/N*dEdu  vs  gradV += 1/N*dEdu@zi.T")

# ---------------- shape ----------------
SH = "shape"
C(SH, "열 레이아웃(11/04)에서 dEdu 의 shape 은?", ["(M,1)", "(L,1)", "(M,L)", "(1,M)"], "(M,1)",
  "dEdu 는 $\\partial E/\\partial v$ 이므로 출력층 입력 ui 와 같은 shape. (phi(ui)-ti) 와 dphi(ui) 모두 (M,1) 이고 성분별 곱이라 (M,1).",
  "dEdu 는 v(ui) 와 같은 shape")
C(SH, "oV.T@dEdu 의 shape 은? (oV: (M,L), dEdu: (M,1))", ["(L,1)", "(M,1)", "(L,M)", "(M,L)"], "(L,1)",
  "(L,M)@(M,1) → 가운데 M 이 지워지고 (L,1). 은닉층 입력 uh 와 같은 shape 이라 dphi(uh) 와 성분별로 곱할 수 있다.",
  "dEduh 는 u(uh) 와 같은 shape")
C(SH, "dEdu@zi.T 의 shape 은? (dEdu: (M,1), zi: (L,1))", ["(M,L)", "(L,M)", "(M,1)", "(1,1)"], "(M,L)",
  "(M,1)@(1,L)=(M,L). 열벡터 × 행벡터 = 외적. oV 와 같은 shape 이어야 gradV 에 더할 수 있다.",
  "$(j,k)$ 성분 $=\\dfrac{\\partial E}{\\partial v_j}z_k$")
C(SH, "dEduh 를 oV@dEdu 로 쓰면 어떻게 되나? (oV: (M,L), dEdu: (M,1))",
  ["(M,L)@(M,1) 이라 가운데 숫자가 달라 곱이 안 된다", "같은 결과가 나온다", "(M,1) 이 나와 shape 만 다르다", "전치가 자동으로 된다"],
  "(M,L)@(M,1) 이라 가운데 숫자가 달라 곱이 안 된다",
  "행렬곱은 앞 행렬의 열 수와 뒤 행렬의 행 수가 같아야 한다. L ≠ M 이라 오류. 전치를 붙여 (L,M)@(M,1) 로 만들어야 한다 — 전치는 외우는 게 아니라 shape 이 시키는 것.",
  BACK)
C(SH, "dphi(uh)*(oV.T@dEdu) 에서 * 를 쓰는 이유는?",
  ["z_k = φ(u_k) 는 u_k 하나에만 달려 있어 노드끼리 섞이지 않기 때문", "행렬곱보다 빠르기 때문",
   "dphi(uh) 가 (L,L) 행렬이기 때문", "shape 을 맞추려고 아무거나 쓴 것"],
  "z_k = φ(u_k) 는 u_k 하나에만 달려 있어 노드끼리 섞이지 않기 때문",
  "$\\dfrac{\\partial z_k}{\\partial u_k}=\\varphi'(u_k)$ 하나만 곱하면 된다. 다른 노드의 $u$ 와 무관하므로 성분별 곱.",
  "$\\dfrac{\\partial E}{\\partial u_k}=\\dfrac{\\partial E}{\\partial z_k}\\cdot\\varphi'(u_k)$")
C(SH, "$E=\\dfrac{1}{N}\\sum_i E_i$ 인데 $\\dfrac{\\partial E}{\\partial v_i}$ 에 Σ 가 없는 이유는?",
  ["v_i 는 샘플 i 에서만 나온 값이라 다른 E_k 를 미분하면 0이기 때문", "Σ 를 1/N 이 상쇄하기 때문",
   "제곱의 2 가 Σ 와 약분되기 때문", "코드에서 for 문을 쓰지 않기 때문"],
  "v_i 는 샘플 i 에서만 나온 값이라 다른 E_k 를 미분하면 0이기 때문",
  "$\\dfrac{\\partial E}{\\partial v_i}=\\dfrac{1}{N}\\dfrac{\\partial E_i}{\\partial v_i}$. 반면 W, V, b 는 모든 샘플이 공유해서 Σ 가 남는다 — 그게 for i 루프와 += 다.",
  "샘플별 변수(u, v) → Σ 없음 / 공유 파라미터(W, V, b) → Σ 있음")

# =====================================================================
# CH1 — 11/02 확장행렬
# =====================================================================
EXT = """
oW, oV = np.random.rand(3,3), np.random.rand(4,3)

for n in range(MaxIter):
    gradW, gradV = np.zeros((3,3)), np.zeros((4,3))
    for i in range(N):
        ti = t[1:, i:i+1]
        tx = x[:, i:i+1]
        uh = {uh}

        tz = np.ones((3,1))
        tz[1:,:] = {tz}
        ui = {ui}

        dEdu = (phi(ui)-ti)*dphi(ui)
        gradV[1:,:] += {gv}
        dEduh = {dEduh}
        gradW[1:,:] += {gw}

    oW, oV = oW - alpha*gradW, oV - alpha*gradV
"""
EXTF = dict(uh="oW[1:,:]@tx", tz="phi(uh)", ui="oV[1:,:]@tz", gv="1/N*dEdu@tz.T",
            dEduh="dphi(uh)*(oV[1:,1:].T@dEdu)", gw="1/N*dEduh@tx.T")


def ext(**b):
    d = dict(EXTF)
    d.update(b)
    return EXT.format(**d)


C1 = "CH1 확장행렬"
F(C1, ext(uh="oW[____]@tx"), "1:,:",
  "oW 의 0행은 '바이어스 노드(상수 1)'의 자리라 쓰지 않는다. 1행부터 = 실제 은닉 노드들. 0열(바이어스)은 tx 맨 위의 1과 곱해져 그대로 포함된다.",
  "$u=\\tilde W_{1:}\\tilde x$ · [1:,:] 는 행을 자른다", accept=["1:, :", "1:"])
F(C1, ext(tz="____"), "phi(uh)",
  "tz 는 맨 위에 1, 그 아래에 은닉 출력을 넣은 (L+1,1) 벡터. 1은 출력층 바이어스와 곱해질 자리.",
  "$\\tilde z=\\begin{pmatrix}1\\\\\\varphi(u)\\end{pmatrix}$")
F(C1, ext(ui="oV[1:,:]@____"), "tz",
  "출력층도 1이 끼워진 tz 와 곱해야 oV 의 0열(바이어스)이 더해진다.",
  "$v=\\tilde V_{1:}\\tilde z$")
F(C1, ext(gv="1/N*dEdu@____"), "tz.T",
  "출력층의 입력은 tz (1 포함). (M,1)@(1,L+1)=(M,L+1). 결과의 0열이 그대로 바이어스 그래디언트가 된다.",
  "$\\dfrac{\\partial E}{\\partial \\tilde V_{1:}}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial v}\\tilde z^{\\top}$")
F(C1, ext(dEduh="dphi(uh)*(oV[____].T@dEdu)"), "1:,1:",
  "0행(더미)과 0열(바이어스)을 둘 다 뺀다. 바이어스는 앞 층 출력과 무관한 상수라 앞 층으로 역전파되지 않는다. (L,M)@(M,1)=(L,1).",
  BACK + " · V 는 $\\tilde V$ 에서 0행·0열을 뺀 부분", accept=["1:, 1:"])
F(C1, ext(gw="1/N*dEduh@____"), "tx.T",
  "은닉층 입력은 1이 포함된 tx. (L,1)@(1,D+1)=(L,D+1). 0열이 은닉층 바이어스 그래디언트.",
  "$\\dfrac{\\partial E}{\\partial \\tilde W_{1:}}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}\\tilde x^{\\top}$")
F(C1, """
oW, oV = np.random.rand(3,3), np.random.rand(4,3)
#        (L+1,D+1)            (M+1,L+1)
for n in range(MaxIter):
    gradW, gradV = np.zeros((3,3)), np.zeros((____))
""", "4,3",
  "gradV 는 oV 와 같은 (M+1, L+1) = (4,3). 그래서 계산 결과 (3,3) 은 gradV[1:,:] 에 넣는다.",
  "그래디언트 shape = 파라미터 shape", accept=["4, 3"])
C(C1, "11/02 코드에서 gradV[1:,:] 로 1행부터 채우는 이유는?",
  ["gradV 가 (M+1,L+1) 인데 dEdu@tz.T 는 (M,L+1) 이라 0행(더미)을 건너뛰어야 해서",
   "0행에 바이어스가 있어서 바이어스를 빼려고", "1행부터가 바이어스라서", "속도를 높이려고"],
  "gradV 가 (M+1,L+1) 인데 dEdu@tz.T 는 (M,L+1) 이라 0행(더미)을 건너뛰어야 해서",
  "0행은 계속 0으로 남아서 oV - alpha*gradV 로 전체를 빼도 0행 값은 변하지 않는다. 바이어스는 0'열'에 있다.",
  "gradV: np.zeros((4,3)) · dEdu (3,1) @ tz.T (1,3) = (3,3)")
C(C1, "dEdu@tz.T 결과에서 0열(첫 번째 열)이 뜻하는 것은?",
  ["출력층 바이어스 그래디언트", "더미라서 버리는 값", "은닉층 바이어스 그래디언트", "출력층 첫 번째 가중치 그래디언트"],
  "출력층 바이어스 그래디언트",
  "tz 맨 위가 1 이라 0열 = $\\frac{\\partial E}{\\partial v_j}\\cdot 1$. $v_j=b_j\\cdot1+\\dots$ 를 $b_j$ 로 미분하면 1 이므로 정확히 바이어스 그래디언트다.",
  "$\\begin{pmatrix}d_1\\\\d_2\\end{pmatrix}\\begin{pmatrix}1&z_1&z_2\\end{pmatrix}$ 의 0열 $=d_j$ ($d_j$ = dEdu 성분)")
T(C1, "uh = oW[1:,:]@tx 에서 [1:,:] 때문에 은닉층 바이어스 w10, w20 이 계산에서 빠진다.", False,
  "[1:,:] 는 '0행'을 뺀다. 바이어스 w10, w20 은 '0열'에 있고 tx 의 맨 위 1과 곱해져 그대로 들어간다. 빠지는 건 0행 (w00, w01, w02, 쓰지 않는 더미).",
  "$u_1=w_{10}\\cdot1+w_{11}x_1+w_{12}x_2$")
C(C1, "tz = np.ones((3,1)) 로 1을 채운 뒤 tz[1:,:] 만 덮어쓰는 이유는?",
  ["맨 위(0행)를 1로 남겨 출력층 바이어스와 곱하려고", "나머지를 0으로 만들려고", "shape 을 (3,3) 으로 만들려고", "시그모이드 값이 1을 넘지 않게 하려고"],
  "맨 위(0행)를 1로 남겨 출력층 바이어스와 곱하려고",
  "확장행렬 방식은 '입력 맨 위에 1' 이 있어야 바이어스가 행렬곱 하나로 처리된다. 은닉층 출력에도 같은 처리를 해 준다.",
  "$\\tilde z=(1,\\ z_1,\\ z_2)^{\\top}$")

# =====================================================================
# CH2 — 11/04 바이어스 분리 + 결정경계
# =====================================================================
C2 = "CH2 바이어스 분리"
C(C2, "확장행렬(11/02) → 바이어스 분리(11/04)로 바꿀 때 새로 생기는 코드 줄은?",
  ["gradbV += 1/N*dEdu 와 gradbW += 1/N*dEduh", "dEdu = (phi(ui)-ti)*dphi(ui)", "gradV += 1/N*dEdu@zi.T", "tz = np.ones((L+1,1))"],
  "gradbV += 1/N*dEdu 와 gradbW += 1/N*dEduh",
  "확장행렬에선 바이어스 그래디언트가 가중치 그래디언트의 0열에 자동으로 들어 있었다. 분리하면 따로 계산해야 한다.",
  "$\\dfrac{\\partial E}{\\partial b_V}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial v},\\ \\dfrac{\\partial E}{\\partial b_W}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u}$")
C(C2, "바이어스를 분리하면 역전파 줄 dEduh 는 어떻게 바뀌나?",
  ["oV[1:,1:].T 의 슬라이싱이 사라지고 oV.T 가 된다", "oV.T 가 oV 로 바뀐다", "dphi 가 phi 로 바뀐다", "바뀌지 않는다"],
  "oV[1:,1:].T 의 슬라이싱이 사라지고 oV.T 가 된다",
  "oV 에 더미 행·바이어스 열이 없어졌으니 그대로 전치하면 된다.",
  BACK)
DB = """
uuh = [0 for k in range(L)]
for k in range(L):
    uuh[k] = {a} + oW[k,0]*xx1 + oW[k,1]*xx2

yy = [0 for j in range(M)]
for j in range(M):
    uu = bV[j,0]
    for k in range(L):
        uu += oV[j,k]*{b}
    yy[j] = phi(uu)

for j in range(M):
    ax.contour(xx1, xx2, yy[j], [{c}])
"""
F(C2, DB.format(a="____", b="phi(uuh[k])", c="0.5"), "bW[k,0]",
  "격자 위 은닉층 입력 $u_k=b_{W,k}+W_{k1}x_1+W_{k2}x_2$. bW 는 (L,1) 이라 k번째 원소는 bW[k,0].",
  "$u_k=b_{W,k}+W_{k1}x_1+W_{k2}x_2$")
F(C2, DB.format(a="bW[k,0]", b="____", c="0.5"), "phi(uuh[k])",
  "출력층 입력은 은닉 '출력' $\\varphi(u_k)$ 에 가중치를 곱해 더한다. uuh[k] 그대로가 아니라 phi 를 씌워야 한다.",
  "$v_j=b_{V,j}+\\sum_k V_{jk}\\varphi(u_k)$")
F(C2, DB.format(a="bW[k,0]", b="phi(uuh[k])", c="____"), "0.5",
  "시그모이드 출력 0.5 가 '이 클래스다/아니다'의 경계. 그래서 yy[j] = 0.5 인 등고선이 결정경계.",
  "$y_j=0.5\\iff v_j=0$")

# =====================================================================
# CH3 — 11/11 은닉층 2개
# =====================================================================
H2 = """
for i in range(N):
    ti = t[:, i:i+1]
    xi = x[:, i:i+1]
    uh1 = b1 + W1@xi
    z1  = phi(uh1)
    uh2 = {uh2}
    z2  = phi(uh2)
    ui  = b3 + W3@z2

    dEdu = (phi(ui)-ti)*dphi(ui)
    gradb3 += 1/N*dEdu
    gradW3 += 1/N*dEdu@z2.T

    dEduh2 = {d2}
    gradb2 += 1/N*dEduh2
    gradW2 += {g2}

    dEduh1 = {d1}
    gradb1 += 1/N*dEduh1
    gradW1 += {g1}
"""
H2F = dict(uh2="b2 + W2@z1", d2="dphi(uh2)*(W3.T@dEdu)", g2="1/N*dEduh2@z1.T",
           d1="dphi(uh1)*(W2.T@dEduh2)", g1="1/N*dEduh1@xi.T")


def h2(**b):
    d = dict(H2F)
    d.update(b)
    return H2.format(**d)


C3 = "CH3 은닉 2개"
F(C3, h2(uh2="b2 + ____"), "W2@z1",
  "두 번째 은닉층의 입력은 첫 번째 은닉층의 출력 z1. (L2,L1)@(L1,1)=(L2,1).",
  "$u_2=b_2+W_2z_1$")
F(C3, h2(d2="dphi(uh2)*(____)"), "W3.T@dEdu",
  "uh2 바로 뒤 층은 출력층. 그래서 출력층 가중치 W3 의 전치와 출력층 dE/dv(dEdu)를 곱한다.",
  "$\\dfrac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)$")
F(C3, h2(g2="1/N*dEduh2@____"), "z1.T",
  "W2 에 들어가는 입력은 z1. 가중치 그래디언트 = (그 층 dE/du) @ (그 층 입력).T.",
  "$\\dfrac{\\partial E}{\\partial W_2}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_2}z_1^{\\top}$")
F(C3, h2(d1="dphi(uh1)*(W2.T@____)"), "dEduh2",
  "uh1 바로 뒤 층은 두 번째 은닉층. 방금 계산한 dEduh2 를 이어받는다.",
  "$\\dfrac{\\partial E}{\\partial u_1}=\\varphi'(u_1)*\\left(W_2^{\\top}\\dfrac{\\partial E}{\\partial u_2}\\right)$")
F(C3, h2(d1="dphi(uh1)*(____@dEduh2)"), "W2.T",
  "dEduh2 를 앞 층(uh1)으로 넘기려면 그 사이 가중치 W2 의 전치를 곱한다. (L1,L2)@(L2,1)=(L1,1).",
  "괄호 안 = (바로 뒤 층 가중치).T @ (바로 뒤 층 dE/du)")
F(C3, h2(g1="1/N*dEduh1@____"), "xi.T",
  "첫 번째 은닉층 W1 의 입력은 xi.",
  "$\\dfrac{\\partial E}{\\partial W_1}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_1}x^{\\top}$")
F(C3, """
b1, W1 = np.random.rand(L1,1), np.random.rand(L1,D)
b2, W2 = np.random.rand(L2,1), np.random.rand(____)
b3, W3 = np.random.rand(M,1),  np.random.rand(M,L2)
""", "L2,L1",
  "W2 는 (그 층 노드 수, 앞 층 노드 수) = (L2, L1).",
  "shape 규칙: (그 층, 앞 층)", accept=["L2, L1"])
F(C3, """
uuh2 = [0 for k in range(L2)]
for k in range(L2):
    uuh2[k] = b2[k,0]
    for l in range(L1):
        uuh2[k] += W2[k,l]*____
""", "phi(uuh1[l])",
  "격자 위 두 번째 은닉층 입력은 첫 번째 은닉층 '출력' φ(u1) 의 가중합.",
  "$u_{2,k}=b_{2,k}+\\sum_l W_{2,kl}\\varphi(u_{1,l})$")
O(C3, "은닉층 2개 코드의 역전파 부분을 순서대로 놓으세요.",
  ["dEdu = (phi(ui)-ti)*dphi(ui)", "gradW3 += 1/N*dEdu@z2.T", "dEduh2 = dphi(uh2)*(W3.T@dEdu)",
   "gradW2 += 1/N*dEduh2@z1.T", "dEduh1 = dphi(uh1)*(W2.T@dEduh2)", "gradW1 += 1/N*dEduh1@xi.T"],
  "뒤(출력층)에서 앞으로. dEduh2 는 dEdu 를, dEduh1 은 dEduh2 를 이어받으므로 이 순서가 강제된다.",
  "출력층 → 은닉2 → 은닉1")

# =====================================================================
# CH4 — 11/16 은닉층 3개
# =====================================================================
H3 = """
    uh3 = b3 + W3@z2
    z3  = phi(uh3)
    ui  = b4 + W4@z3

    dEdu = (phi(ui)-ti)*dphi(ui)
    gradb4 += 1/N*dEdu
    gradW4 += 1/N*dEdu@z3.T

    dEduh3 = {d3}
    gradb3 += 1/N*dEduh3
    gradW3 += {g3}

    dEduh2 = {d2}
    gradb2 += 1/N*dEduh2
    gradW2 += 1/N*dEduh2@z1.T
"""
C4 = "CH4 은닉 3개"
F(C4, H3.format(d3="dphi(uh3)*(____)", g3="1/N*dEduh3@z2.T", d2="dphi(uh2)*(W3.T@dEduh3)"), "W4.T@dEdu",
  "uh3 바로 뒤가 출력층이므로 출력층 가중치 W4 의 전치와 dEdu.",
  "$\\dfrac{\\partial E}{\\partial u_3}=\\varphi'(u_3)*\\left(W_4^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)$")
F(C4, H3.format(d3="dphi(uh3)*(W4.T@dEdu)", g3="1/N*dEduh3@____", d2="dphi(uh2)*(W3.T@dEduh3)"), "z2.T",
  "W3 의 입력은 z2 (두 번째 은닉층 출력).",
  "$\\dfrac{\\partial E}{\\partial W_k}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_k}z_{k-1}^{\\top}$")
F(C4, H3.format(d3="dphi(uh3)*(W4.T@dEdu)", g3="1/N*dEduh3@z2.T", d2="dphi(uh2)*(W3.T@____)"), "dEduh3",
  "층이 하나 늘었으니 uh2 바로 뒤는 이제 출력층이 아니라 세 번째 은닉층. dEdu 가 아니라 dEduh3 를 이어받아야 한다 — 가장 많이 틀리는 곳.",
  "$\\dfrac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\dfrac{\\partial E}{\\partial u_3}\\right)$")
C(C4, "은닉층 2개 코드를 3개로 늘릴 때, 새 블록 추가 말고 '기존 줄'에서 반드시 고쳐야 하는 것은?",
  ["dEduh2 줄의 W3.T@dEdu 를 W3.T@dEduh3 으로", "gradW1 줄의 xi.T 를 z1.T 로", "dEdu 줄의 dphi 를 phi 로", "고칠 것이 없다"],
  "dEduh2 줄의 W3.T@dEdu 를 W3.T@dEduh3 으로",
  "역전파는 반드시 바로 뒤 층에서 계산한 값을 받는다. 사이에 층이 끼었으니 이어받는 대상이 한 칸 밀린다. (기호도 W3→W4 처럼 번호가 밀린다)",
  "$\\dfrac{\\partial E}{\\partial u_k}=\\varphi'(u_k)*\\left(W_{k+1}^{\\top}\\dfrac{\\partial E}{\\partial u_{k+1}}\\right)$")
C(C4, "일반식에서 k번째 층 가중치 그래디언트 $\\dfrac{\\partial E}{\\partial W_k}$ 의 뒤에 곱해지는 것은? ($z_0=x$)",
  ["$z_{k-1}^{\\top}$", "$z_k^{\\top}$", "$z_{k+1}^{\\top}$", "$x^{\\top}$ (항상)"], "$z_{k-1}^{\\top}$",
  "$W_k$ 에 들어가는 입력은 앞 층 출력 $z_{k-1}$. 첫 층이면 $z_0=x$.",
  "$\\dfrac{\\partial E}{\\partial W_k}=\\dfrac{1}{N}\\sum\\dfrac{\\partial E}{\\partial u_k}z_{k-1}^{\\top}$")

# =====================================================================
# CH5 — 11/18 softmax
# =====================================================================
C5 = "CH5 softmax"
F(C5, """
soft  = lambda u: np.exp(u)/____
dsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T
""", "np.sum(np.exp(u))",
  "softmax 는 $e^{v_j}$ 를 전체 합 $\\sum_m e^{v_m}$ 으로 나눈다. u 가 (M,1) 이라 np.sum 이 M개 전부를 더한다.",
  "$\\mathrm{soft}(v)_j=\\dfrac{e^{v_j}}{\\sum_{m}e^{v_m}}$", accept=["sum(np.exp(u))", "np.exp(u).sum()"])
F(C5, """
soft  = lambda u: np.exp(u)/np.sum(np.exp(u))
dsoft = lambda u: np.diag((soft(u).T)[0]) - ____
""", "soft(u)@soft(u).T",
  "야코비안 $\\mathrm{diag}(y)-yy^{\\top}$. 열벡터 y (M,1) 기준으로 $yy^{\\top}$ 은 (M,1)@(1,M)=(M,M).",
  "$\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y\\,y^{\\top}$")
F(C5, """
soft  = lambda u: np.exp(u)/np.sum(np.exp(u))
dsoft = lambda u: ____ - soft(u)@soft(u).T
""", "np.diag((soft(u).T)[0])",
  "np.diag 는 1차원 배열을 받아 대각행렬을 만든다. soft(u) 는 (M,1) 이라 .T 로 (1,M) 을 만들고 [0] 으로 1차원 (M,) 을 꺼낸다.",
  "$\\mathrm{diag}(y)$ — 대각에 $y_1,\\dots,y_M$", accept=["np.diag(soft(u).T[0])", "np.diag(soft(u)[:,0])", "np.diag(soft(u).flatten())", "np.diag(soft(u).ravel())", "np.diag(soft(u).reshape(-1))"])
F(C5, """
uh = bW + oW@xi
zi = phi(uh)
ui = bV + oV@zi

dEdu = ____@(soft(ui)-ti)
gradbV += 1/N*dEdu
""", "dsoft(ui).T",
  "softmax 의 미분은 (M,M) 야코비안이라 성분별 곱이 아니라 행렬곱. (M,M)@(M,1)=(M,1).",
  "$\\dfrac{\\partial E}{\\partial v}=\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)$", accept=["dsoft(ui)"])
F(C5, """
dEdu = dsoft(ui).T@(____)
""", "soft(ui)-ti",
  "출력이 softmax 이므로 $y$ = soft(ui). 제곱오차라 $(y-t)$.",
  "softmax + 제곱오차")
C(C5, "dsoft(ui) 의 shape 은? (열 레이아웃, 출력 노드 M개)", ["(M,M)", "(M,1)", "(1,M)", "(L,M)"], "(M,M)",
  "softmax 는 M개 출력이 M개 입력 전부에 얽혀 있어서 미분이 M×M 행렬(야코비안).",
  "$\\dfrac{\\partial y_j}{\\partial v_m}$ 가 $(j,m)$ 성분")
C(C5, "φ 출력에서는 * 였던 것이 softmax 에서는 @ 가 되는 이유는?",
  ["softmax 의 미분이 (M,M) 야코비안 행렬이라서", "softmax 값이 더 커서", "M 이 바뀌어서", "제곱오차가 행렬이라서"],
  "softmax 의 미분이 (M,M) 야코비안 행렬이라서",
  "φ 는 성분별 함수라 미분이 벡터 → 성분별 곱. softmax 는 $y_j$ 가 모든 $v_m$ 에 의존 → 미분이 행렬 → 행렬곱.",
  "$(y-t)*\\varphi'(v)\\;\\Rightarrow\\;\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)$")
C(C5, "야코비안 $\\dfrac{\\partial y_j}{\\partial v_m}$ 의 대각 성분 (j = m) 은?",
  ["$y_j(1-y_j)$", "$-y_jy_m$", "$y_j-t_j$", "$1$"], "$y_j(1-y_j)$",
  "$\\mathrm{diag}(y)-yy^{\\top}$ 의 대각은 $y_j-y_j^2=y_j(1-y_j)$. 비대각은 $-y_jy_m$.",
  "$\\dfrac{\\partial y_j}{\\partial v_m}=y_j([j{=}m]-y_m)$")
SM = """
uu = [0 for j in range(M)]
for j in range(M):
    uu[j] = bV[j,0]
    for k in range(L):
        uu[j] += oV[j,k]*phi(uuh[k])

sigma = 0
for j in range(M):
    sigma += {a}

yy = [0 for j in range(M)]
for j in range(M):
    yy[j] = {b} / sigma
"""
F(C5, SM.format(a="____", b="np.exp(uu[j])"), "np.exp(uu[j])",
  "격자 위에서 softmax 를 계산하려면 분모 $\\sum_j e^{v_j}$ 부터 만든다.",
  "분모 $=\\sum_{j=1}^{M}e^{v_j}$")
F(C5, SM.format(a="np.exp(uu[j])", b="____"), "np.exp(uu[j])",
  "softmax 의 분자는 $e^{v_j}$. 시그모이드 버전에서는 yy[j] = phi(uu) 였던 자리.",
  "$y_j=\\dfrac{e^{v_j}}{\\sum_m e^{v_m}}$")
T(C5, "11/18 (20-2) 코드의 학습 루프는 softmax + 제곱오차로 dEdu 를 계산한다.", False,
  "20-2 는 soft/dsoft 를 정의해 놓고 학습 루프에서는 dEdu = (phi(ui)-ti)*dphi(ui) (시그모이드 + 제곱)를 쓴다. 그림만 softmax. 그날 의도는 20-1(주석).",
  "조합표에서 어느 행인지 항상 확인")

# =====================================================================
# CH6 — 11/23 ReLU
# =====================================================================
C6 = "CH6 ReLU"
F(C6, """
ReLU  = lambda u: ____
dReLU = lambda u: u>0
""", "(u>0)*u",
  "u>0 은 True/False 배열이고 u 와 곱하면 양수는 그대로, 음수는 0. 즉 max(0,u).",
  "$\\mathrm{ReLU}(u)=\\max(0,u)$", accept=["np.maximum(0,u)", "np.maximum(u,0)", "u*(u>0)"])
F(C6, """
ReLU  = lambda u: (u>0)*u
dReLU = lambda u: ____
""", "u>0",
  "미분은 u>0 이면 1, 아니면 0. True/False 를 숫자와 곱하면 1/0 으로 계산되므로 비교식 그대로 둔다.",
  "$\\mathrm{ReLU}'(u)=\\mathbf{1}[u>0]$", accept=["(u>0)", "(u>0)*1", "(u>0).astype(float)", "1*(u>0)"])
F(C6, """
uh = bW + oW@xi
zi = ____
ui = bV + oV@zi
""", "ReLU(uh)",
  "은닉층 활성함수가 ReLU 로 바뀌었다.",
  "$z=\\mathrm{ReLU}(u)$")
F(C6, """
dEdu = dsoft(ui).T@(soft(ui)-ti)
gradbV += 1/N*dEdu
gradV  += 1/N*dEdu@zi.T

dEduh = ____*(oV.T@dEdu)
""", "dReLU(uh)",
  "한 층 뒤로 넘길 때는 은닉 활성함수의 '미분'. ReLU 가 아니라 dReLU — 21-2 코드가 여기서 틀렸다.",
  "$\\dfrac{\\partial E}{\\partial u}=\\mathrm{ReLU}'(u)*\\left(V^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)$")
F(C6, """
uu = [0 for j in range(M)]
for j in range(M):
    uu[j] = bV[j,0]
    for k in range(L):
        uu[j] += oV[j,k]*____
""", "ReLU(uuh[k])",
  "등고선도 학습과 같은 은닉 활성함수를 써야 한다. phi 가 아니라 ReLU.",
  "$v_j=b_{V,j}+\\sum_k V_{jk}\\mathrm{ReLU}(u_k)$")
C(C6, "다음 11/23 (21-2) 코드에서 틀린 줄은?",
  ["dEduh = ReLU(uh)*(oV.T@dEdu)", "zi = ReLU(uh)", "dEdu = dsoft(ui).T@(soft(ui)-ti)", "gradW += 1/N*dEduh@xi.T"],
  "dEduh = ReLU(uh)*(oV.T@dEdu)",
  "역전파 줄에는 프라임(미분) 함수가 들어가야 한다. ReLU(uh) → dReLU(uh). 순전파엔 φ, 역전파엔 φ'.",
  "순전파: ReLU / 역전파: dReLU",
  code_="""
zi = ReLU(uh)
ui = bV + oV@zi
dEdu = dsoft(ui).T@(soft(ui)-ti)
gradV  += 1/N*dEdu@zi.T
dEduh = ReLU(uh)*(oV.T@dEdu)
gradW  += 1/N*dEduh@xi.T""")
T(C6, "은닉 활성함수를 φ → ReLU 로 바꾸면 dEdu 줄도 함께 바뀐다.", False,
  "dEdu 는 출력함수 × 손실함수로만 정해진다. 은닉 활성은 dEduh 의 φ' 자리만 바꾼다. 두 축은 독립.",
  "은닉 활성 → φ' 자리 / 출력·손실 → dEdu 줄")

# =====================================================================
# CH7 — 11/25 교차엔트로피
# =====================================================================
C7 = "CH7 교차엔트로피"
F(C7, """
soft = lambda u: np.exp(u)/np.sum(np.exp(u))

uh = bW + oW@xi
zi = phi(uh)
ui = bV + oV@zi

dEdu = ____
gradbV += 1/N*dEdu
gradV  += 1/N*dEdu@zi.T
""", "soft(ui)-ti",
  "softmax + 교차엔트로피는 야코비안이 소거되어 $\\frac{\\partial E}{\\partial v}=y-t$. dsoft 가 필요 없다.",
  "$E=-\\dfrac{1}{N}\\sum_i\\sum_j t_{ij}\\log y_{ij}$ → $\\dfrac{\\partial E}{\\partial v}=y-t$")
C(C7, "11/23 → 11/25 (제곱오차 → 교차엔트로피)에서 코드에서 사라지는 것은?",
  ["dsoft 정의와 dEdu 줄의 야코비안 곱", "soft 정의", "dphi 정의", "gradbV 줄"],
  "dsoft 정의와 dEdu 줄의 야코비안 곱",
  "교차엔트로피를 softmax 로 미분하면 $y_j$ 가 약분되어 야코비안이 사라진다. 그래서 dsoft 를 쓸 일이 없다. (은닉층 φ 는 그대로 쓰므로 dphi 는 남는다)",
  "dEdu = soft(ui) - ti")
C(C7, "교차엔트로피 유도의 마지막에 $-t_m+y_m\\sum_j t_j=y_m-t_m$ 이 되는 이유는?",
  ["정답이 원핫이라 $\\sum_j t_j=1$ 이라서", "softmax 출력의 합이 1이라서", "$t_m=0$ 이라서", "1/N 때문에"],
  "정답이 원핫이라 $\\sum_j t_j=1$ 이라서",
  "원핫 벡터는 정답 칸만 1, 나머지 0 → 합이 1. (softmax 출력 합이 1인 건 맞지만 여기서 쓰이는 건 t 의 합)",
  "$\\dfrac{\\partial E}{\\partial v_m}=-\\sum_j t_j([j{=}m]-y_m)$")
T(C7, "손실을 교차엔트로피로 바꿔도 gradbV, gradV, dEduh, gradbW, gradW 줄은 그대로다.", True,
  "dEdu 한 줄만 바뀌면 나머지는 자동. 이 5줄은 11/04 부터 한 글자도 안 바뀌었다.",
  "PART 0 골격은 안 바뀐다")

# =====================================================================
# CH8 — 11/30 행 레이아웃
# =====================================================================
ROW = """
x = np.column_stack((x1, x2))          # (N,D)
bW, oW = np.random.rand(1,L), np.random.rand(D,L)
bV, oV = np.random.rand(1,M), np.random.rand(L,M)

for i in range(N):
    ti = t[i:i+1, :]
    xi = {xi}
    uh = {uh}
    zi = phi(uh)
    ui = {ui}

    dEdu = (soft(ui) - ti) @ dsoft(ui)
    gradbV += 1/N*dEdu
    gradV  += {gv}

    dEduh = {dEduh}
    gradbW += 1/N*dEduh
    gradW  += {gw}
"""
ROWF = dict(xi="x[i:i+1, :]", uh="bW + xi@oW", ui="bV + zi@oV", gv="1/N*zi.T@dEdu",
            dEduh="(dEdu@oV.T)*dphi(uh)", gw="1/N*xi.T@dEduh")


def row(**b):
    d = dict(ROWF)
    d.update(b)
    return ROW.format(**d)


C8 = "CH8 행 레이아웃"
F(C8, row(xi="x[____]"), "i:i+1,:",
  "x 가 (N,D) 라 샘플은 '행'. i번째 행을 2차원 (1,D) 로 꺼내려면 x[i:i+1, :].",
  "열 방식 x[:, i:i+1] ↔ 행 방식 x[i:i+1, :]", accept=["i:i+1, :", "i:i+1"])
F(C8, row(uh="bW + ____"), "xi@oW",
  "행벡터 xi (1,D) 에 oW (D,L) 를 오른쪽에서 곱한다. (1,D)@(D,L)=(1,L).",
  "$u=b_W+xW$ (열 방식은 $Wx$)", accept=["np.dot(xi,oW)", "xi.dot(oW)"])
F(C8, row(ui="bV + ____"), "zi@oV",
  "(1,L)@(L,M)=(1,M). 곱하는 순서가 열 방식과 반대.",
  "$v=b_V+zV$")
F(C8, row(gv="1/N*____"), "zi.T@dEdu",
  "열 방식 dEdu@zi.T 의 순서를 뒤집고 전치를 반대쪽으로. (L,1)@(1,M)=(L,M) 로 oV 와 같은 shape.",
  "$\\dfrac{\\partial E}{\\partial V}=\\dfrac{1}{N}\\sum z^{\\top}\\dfrac{\\partial E}{\\partial v}$")
F(C8, row(dEduh="(____)*dphi(uh)"), "dEdu@oV.T",
  "(1,M)@(M,L)=(1,L). 열 방식 oV.T@dEdu 의 순서를 뒤집은 것.",
  "$\\dfrac{\\partial E}{\\partial u}=\\left(\\dfrac{\\partial E}{\\partial v}V^{\\top}\\right)*\\varphi'(u)$")
F(C8, row(gw="1/N*____"), "xi.T@dEduh",
  "(D,1)@(1,L)=(D,L) 로 oW 와 같은 shape.",
  "$\\dfrac{\\partial E}{\\partial W}=\\dfrac{1}{N}\\sum x^{\\top}\\dfrac{\\partial E}{\\partial u}$")
F(C8, """
x = np.column_stack((x1, x2))          # (N,D)
bW, oW = np.random.rand(1,L), np.random.rand(____)
""", "D,L",
  "행 레이아웃에서 가중치는 (입력 차원, 출력 차원). xi@oW 가 (1,D)@(D,L) 이 되려면 (D,L).",
  "열 방식 (L,D) ↔ 행 방식 (D,L)", accept=["D, L"])
F(C8, """
soft  = lambda u: np.exp(u) / np.sum(np.exp(u))     # u: (1, M)
dsoft = lambda u: np.diag(soft(u)[0]) - ____
""", "soft(u).T@soft(u)",
  "행벡터 y (1,M) 기준으로 $y^{\\top}y$ 가 (M,1)@(1,M)=(M,M). 열 방식의 soft(u)@soft(u).T 와 전치 위치가 반대.",
  "$\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}=\\mathrm{diag}(y)-y^{\\top}y$")
F(C8, """
dEdu = (soft(ui) - ti) @ ____     # (1,M)
""", "dsoft(ui)",
  "행벡터 (1,M) 에 야코비안 (M,M) 을 오른쪽에서 곱한다. 열 방식 dsoft(ui).T@(...) 를 뒤집은 것.",
  "$\\dfrac{\\partial E}{\\partial v}=(y-t)\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}$", accept=["dsoft(ui).T"])
ROWDB = """
for k in range(L):
    uuh[k] = bW[0,k] + oW[{a}]*xx1 + oW[1,k]*xx2
for j in range(M):
    uu[j] = bV[0,j]
    for k in range(L):
        uu[j] += oV[{b}]*phi(uuh[k])
"""
F(C8, ROWDB.format(a="____", b="k,j"), "0,k",
  "oW 가 (D,L) 이라 '입력 0번 → 은닉 k번' 가중치는 oW[0,k]. 열 방식이면 oW[k,0].",
  "가중치가 전치되었으니 인덱스도 전치", accept=["0, k"])
F(C8, ROWDB.format(a="0,k", b="____"), "k,j",
  "oV 가 (L,M) 이라 '은닉 k → 출력 j' 가중치는 oV[k,j]. 열 방식이면 oV[j,k].",
  "열 oV[j,k] ↔ 행 oV[k,j]", accept=["k, j"])
C(C8, "열 레이아웃 → 행 레이아웃으로 바꿀 때의 규칙으로 맞는 것은?",
  ["모든 곱의 순서를 뒤집고 전치를 반대쪽으로 옮긴다", "모든 * 를 @ 로 바꾼다", "바이어스 식에도 .T 를 붙인다", "dphi 를 앞으로 보낸다"],
  "모든 곱의 순서를 뒤집고 전치를 반대쪽으로 옮긴다",
  "$Wx\\to xW$, $\\frac{\\partial E}{\\partial v}z^{\\top}\\to z^{\\top}\\frac{\\partial E}{\\partial v}$, $V^{\\top}\\frac{\\partial E}{\\partial v}\\to\\frac{\\partial E}{\\partial v}V^{\\top}$. 바이어스 줄은 전치가 없어서 그대로.",
  "$(AB)^{\\top}=B^{\\top}A^{\\top}$")

# =====================================================================
# CH9 — 12/02 배치 완전벡터화
# =====================================================================
BAT = """
xx = np.column_stack((x1, x2))                     # (N,2)
L = 5
b1, W1 = np.random.rand(L), np.random.rand(2,L)
b2, W2 = np.random.rand(1), np.random.rand(L,1)

for n in range(MaxIter):
    uh = {uh}
    zz = phi(uh)
    uu = b2 + zz@W2

    dEdu = (phi(uu) - tt)*dphi(uu)
    gradb2 = {gb2}
    gradW2 = {gw2}

    dEduh = {dEduh}
    gradb1 = 1/N*np.sum(dEduh, axis={ax})
    gradW1 = {gw1}

    b1, W1 = b1 - alpha*gradb1, W1 - alpha*gradW1
    b2, W2 = b2 - alpha*gradb2, W2 - alpha*gradW2
"""
BATF = dict(uh="b1 + xx@W1", gb2="1/N*np.sum(dEdu, axis=0)", gw2="1/N*zz.T@dEdu",
            dEduh="(dEdu@W2.T)*dphi(uh)", ax="0", gw1="1/N*xx.T@dEduh")


def bat(**b):
    d = dict(BATF)
    d.update(b)
    return BAT.format(**d)


C9 = "CH9 배치 벡터화"
F(C9, bat(uh="b1 + ____"), "xx@W1",
  "N개 샘플을 행으로 쌓은 xx (N,D) 에 W1 (D,L) 을 곱해 한 번에 (N,L).",
  "$U=b_1+XW_1$", accept=["np.dot(xx,W1)", "xx.dot(W1)"])
F(C9, bat(gb2="1/N*____"), "np.sum(dEdu,axis=0)",
  "루프가 없으니 Σ 를 직접 계산해야 한다. 샘플 축(행 방향 = axis=0)으로 더한다.",
  "$\\dfrac{1}{N}\\sum_{i=1}^{N}\\dfrac{\\partial E}{\\partial v_i}$ → np.sum(dEdu, axis=0)",
  accept=["dEdu.sum(axis=0)", "np.sum(dEdu,0)", "dEdu.sum(0)"])
F(C9, bat(gw2="1/N*____"), "zz.T@dEdu",
  "(L,N)@(N,M)=(L,M). 행렬곱 $(Z^{\\top}A)_{kj}=\\sum_i Z_{ik}A_{ij}$ 이 이미 샘플 합이라 Σ 가 필요 없다.",
  "$\\dfrac{\\partial E}{\\partial W_2}=\\dfrac{1}{N}Z^{\\top}\\dfrac{\\partial E}{\\partial V_{\\text{out}}}$")
F(C9, bat(dEduh="(____)*dphi(uh)"), "dEdu@W2.T",
  "(N,M)@(M,L)=(N,L). 행 레이아웃과 같은 모양, 행이 N개로 늘었을 뿐.",
  "$\\dfrac{\\partial E}{\\partial U}=\\left(\\dfrac{\\partial E}{\\partial V_{\\text{out}}}W_2^{\\top}\\right)*\\varphi'(U)$")
F(C9, bat(ax="____"), "0",
  "dEduh 는 (N,L). 샘플(N)이 행 방향이므로 axis=0 으로 더해 (L,).",
  "axis=0 = 행들을 위아래로 합침 = 샘플 합")
F(C9, bat(gw1="1/N*____"), "xx.T@dEduh",
  "(D,N)@(N,L)=(D,L) 로 W1 과 같은 shape.",
  "$\\dfrac{\\partial E}{\\partial W_1}=\\dfrac{1}{N}X^{\\top}\\dfrac{\\partial E}{\\partial U}$")
C(C9, "12/02 코드에서 gradW2 를 += 가 아니라 = 로 쓰는 이유는?",
  ["for i 루프가 없어 누적할 게 없고, 행렬곱 한 번에 N개 합이 끝나서", "+= 가 numpy 에서 오류라서", "W2 가 1차원이라서", "학습률이 1이라서"],
  "for i 루프가 없어 누적할 게 없고, 행렬곱 한 번에 N개 합이 끝나서",
  "샘플 루프 + += 가 하던 Σ 를 zz.T@dEdu 행렬곱이 대신한다. 그래서 np.zeros 초기화도 필요 없다.",
  "Σ → 행렬곱 / np.sum(axis=0)")
C(C9, "zz.T@dEdu 의 shape 은? (zz: (N,L), dEdu: (N,M))", ["(L,M)", "(N,N)", "(M,L)", "(N,M)"], "(L,M)",
  "(L,N)@(N,M)=(L,M). 가운데 N 이 사라지는 게 곧 N개 샘플을 더한 것.",
  "W2 와 같은 (L,M)")
F(C9, """
xx1, xx2 = np.meshgrid(x1, x2)                       # (50,50)
XX = np.column_stack((xx1.reshape(____), xx2.reshape(-1)))   # (2500,2)
UH = b1 + XX@W1
UU = b2 + phi(UH)@W2
YY = phi(UU)
yy = YY.reshape(xx1.shape)
""", "-1",
  "격자 (50,50) 을 1차원 (2500,) 으로 펴서 열로 세운다. -1 은 '나머지는 알아서'.",
  "reshape(-1) → 1차원")
F(C9, """
XX = np.column_stack((xx1.reshape(-1), xx2.reshape(-1)))     # (2500,2)
UH = b1 + XX@W1
UU = b2 + phi(UH)@W2
YY = phi(UU)                                                 # (2500,1)
yy = YY.reshape(____)
""", "xx1.shape",
  "등고선을 그리려면 다시 격자 모양 (50,50) 으로 되돌려야 한다.",
  "reshape(xx1.shape) = reshape(50,50)", accept=["50,50", "(50,50)", "xx2.shape"])
Q.append(predict("[CH9 배치 벡터화] 출력은?", """gg = np.array([[1,2], [3,4]])
print(gg.reshape(1,-1))""",
  ["[[1 2 3 4]]", "[1 2 3 4]", "[[1]\n [2]\n [3]\n [4]]", "[[1 2]\n [3 4]]"], "[[1 2 3 4]]",
  "reshape(1,-1) 은 행 1개, 열은 알아서 → (1,4) 2차원 행벡터. reshape(-1) 이면 1차원 [1 2 3 4], reshape(-1,1) 이면 열벡터.",
  "reshape(1,-1) → 행벡터 (1,n)"))
T(C9, "12/02 코드는 원 안/밖 2분류라 출력 노드가 1개(M=1)이고, 출력은 시그모이드다.", True,
  "tt 가 (N,1) 한 열이고 W2 가 (L,1). 출력 φ + 제곱오차 조합이라 dEdu = (phi(uu)-tt)*dphi(uu).",
  "12/02: M=1 · 출력 φ · 제곱오차")

# =====================================================================
# PART 3 — 조합표
# =====================================================================
P3 = "PART 3 조합표"
COMBO = ["(phi(ui)-ti)*dphi(ui)", "dsoft(ui).T@(soft(ui)-ti)", "soft(ui) - ti", "dphi(uh)*(oV.T@dEdu)"]
C(P3, "출력 softmax + 교차엔트로피일 때 dEdu 줄은?", COMBO, "soft(ui) - ti",
  "야코비안이 소거되어 $y-t$.", "$\\dfrac{\\partial E}{\\partial v}=y-t$")
C(P3, "출력 시그모이드 + 제곱오차일 때 dEdu 줄은?", COMBO, "(phi(ui)-ti)*dphi(ui)",
  "제곱오차 미분 $(y-t)$ × 출력함수 미분 $\\varphi'(v)$. 성분별 곱.", "$\\dfrac{\\partial E}{\\partial v}=(y-t)*\\varphi'(v)$")
C(P3, "출력 softmax + 제곱오차일 때 dEdu 줄은?", COMBO, "dsoft(ui).T@(soft(ui)-ti)",
  "제곱오차 미분 $(y-t)$ 에 softmax 야코비안을 행렬곱.",
  "$\\dfrac{\\partial E}{\\partial v}=\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)$")
C(P3, "다음 중 출력함수·손실함수를 바꿔도 절대 바뀌지 않는 줄은?",
  ["gradV += 1/N*dEdu@zi.T", "dEdu = ...", "soft = lambda u: ...", "dsoft = lambda u: ..."],
  "gradV += 1/N*dEdu@zi.T",
  "출력×손실은 dEdu 줄만 결정한다. 그 아래 그래디언트 줄은 dEdu 를 받아 쓸 뿐이라 그대로.",
  "PART 0 골격")

# =====================================================================
# 직접 입력 (한 줄 통째로) — 항상 단원 맨 뒤
# =====================================================================
D = "직접 쓰기"
Q.append(code("[직접 쓰기] 열 레이아웃(11/04)에서 은닉층으로 한 층 뒤로 넘기는 dEduh 줄을 쓰세요.",
    "dEduh = dphi(uh)*(oV.T@dEdu)", ["phi(uh)", "(oV@dEdu)", "(dEdu@oV.T)"],
    "은닉 활성 미분 × (출력 가중치 전치 @ 출력층 dE/dv). (L,1)*[(L,M)@(M,1)].", BACK,
    blocks=["dEduh =", "dphi(uh)", "*", "(oV.T@dEdu)"],
    context="ui = bV + oV@zi\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradbV += 1/N*dEdu\ngradV  += 1/N*dEdu@zi.T\n# 여기에 dEduh 줄"))
Q.append(code("[직접 쓰기] 열 레이아웃에서 은닉층 가중치 그래디언트를 누적하는 줄을 쓰세요.",
    "gradW += 1/N*dEduh@xi.T", ["dEdu", "zi.T", "xi.T@dEduh"],
    "가중치 그래디언트 = 1/N × (그 층 dE/du) @ (그 층 입력).T. 은닉층 입력은 xi.", GRADW,
    blocks=["gradW", "+=", "1/N*", "dEduh", "@xi.T"],
    context="dEduh = dphi(uh)*(oV.T@dEdu)\ngradbW += 1/N*dEduh\n# 여기에 gradW 줄"))
Q.append(code("[직접 쓰기] 은닉층 2개(11/11)에서 두 번째 은닉층의 dEduh2 줄을 쓰세요.",
    "dEduh2 = dphi(uh2)*(W3.T@dEdu)", ["dphi(uh1)", "(W2.T@dEdu)", "(W3.T@dEduh1)"],
    "uh2 바로 뒤는 출력층 → 출력층 가중치 W3 와 dEdu 를 이어받는다.",
    "$\\dfrac{\\partial E}{\\partial u_2}=\\varphi'(u_2)*\\left(W_3^{\\top}\\dfrac{\\partial E}{\\partial v}\\right)$",
    blocks=["dEduh2 =", "dphi(uh2)", "*", "(W3.T@dEdu)"],
    context="ui  = b3 + W3@z2\ndEdu = (phi(ui)-ti)*dphi(ui)\ngradW3 += 1/N*dEdu@z2.T\n# 여기에 dEduh2 줄"))
Q.append(code("[직접 쓰기] 출력 softmax + 제곱오차(11/18)의 dEdu 줄을 쓰세요.",
    "dEdu = dsoft(ui).T@(soft(ui)-ti)", ["(phi(ui)-ti)", "*dphi(ui)", "soft(ui)@soft(ui).T"],
    "softmax 야코비안(M,M)의 전치 @ (y-t)(M,1).",
    "$\\dfrac{\\partial E}{\\partial v}=\\left(\\dfrac{\\partial\\,\\mathrm{soft}}{\\partial v}\\right)^{\\top}(y-t)$",
    blocks=["dEdu =", "dsoft(ui).T", "@", "(soft(ui)-ti)"], accept=["dEdu = dsoft(ui)@(soft(ui)-ti)"],
    context="soft  = lambda u: np.exp(u)/np.sum(np.exp(u))\ndsoft = lambda u: np.diag((soft(u).T)[0]) - soft(u)@soft(u).T\n# 여기에 dEdu 줄"))
Q.append(code("[직접 쓰기] 행 레이아웃(11/30)에서 dEduh 줄을 쓰세요.",
    "dEduh = (dEdu@oV.T)*dphi(uh)", ["(oV.T@dEdu)", "phi(uh)", "(oV@dEdu)"],
    "행벡터라 곱 순서가 뒤집힌다: (1,M)@(M,L)=(1,L) 에 dphi(uh) (1,L) 을 성분별로.",
    "$\\dfrac{\\partial E}{\\partial u}=\\left(\\dfrac{\\partial E}{\\partial v}V^{\\top}\\right)*\\varphi'(u)$",
    blocks=["dEduh =", "(dEdu@oV.T)", "*", "dphi(uh)"], accept=["dEduh = dphi(uh)*(dEdu@oV.T)"],
    context="uh = bW + xi@oW\nzi = phi(uh)\nui = bV + zi@oV\ndEdu = (soft(ui) - ti) @ dsoft(ui)\ngradV  += 1/N*zi.T@dEdu\n# 여기에 dEduh 줄"))
Q.append(code("[직접 쓰기] 행 레이아웃(11/30)에서 출력층 가중치 그래디언트 누적 줄을 쓰세요.",
    "gradV += 1/N*zi.T@dEdu", ["dEdu@zi.T", "xi.T@dEdu", "dEduh"],
    "열 방식 dEdu@zi.T 의 순서를 뒤집고 전치를 반대로. (L,1)@(1,M)=(L,M).",
    "$\\dfrac{\\partial E}{\\partial V}=\\dfrac{1}{N}\\sum z^{\\top}\\dfrac{\\partial E}{\\partial v}$",
    blocks=["gradV", "+=", "1/N*", "zi.T@dEdu"],
    context="dEdu = (soft(ui) - ti) @ dsoft(ui)\ngradbV += 1/N*dEdu\n# 여기에 gradV 줄"))
Q.append(code("[직접 쓰기] 배치 벡터화(12/02)에서 gradb2 줄을 쓰세요. (루프 없음)",
    "gradb2 = 1/N*np.sum(dEdu, axis=0)", ["axis=1", "+=", "zz.T@dEdu"],
    "샘플 축(axis=0)으로 더해 Σ 를 직접 계산. 누적이 아니라 = .",
    "$\\dfrac{\\partial E}{\\partial b_2}=\\dfrac{1}{N}\\sum_{i=1}^{N}\\dfrac{\\partial E}{\\partial V_{\\text{out}}}$",
    blocks=["gradb2", "=", "1/N*", "np.sum(", "dEdu", ",", "axis=0", ")"],
    accept=["gradb2 = 1/N*dEdu.sum(axis=0)", "gradb2 = np.sum(dEdu, axis=0)/N"],
    context="uh = b1 + xx@W1\nzz = phi(uh)\nuu = b2 + zz@W2\ndEdu = (phi(uu) - tt)*dphi(uu)\n# 여기에 gradb2 줄"))
Q.append(code("[직접 쓰기] 배치 벡터화(12/02)에서 gradW1 줄을 쓰세요.",
    "gradW1 = 1/N*xx.T@dEduh", ["dEduh@xx.T", "+=", "zz.T"],
    "(D,N)@(N,L)=(D,L). 행렬곱이 N개 샘플 합을 대신한다.",
    "$\\dfrac{\\partial E}{\\partial W_1}=\\dfrac{1}{N}X^{\\top}\\dfrac{\\partial E}{\\partial U}$",
    blocks=["gradW1", "=", "1/N*", "xx.T@dEduh"],
    context="dEduh = (dEdu@W2.T)*dphi(uh)\ngradb1 = 1/N*np.sum(dEduh, axis=0)\n# 여기에 gradW1 줄"))
