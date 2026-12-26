# 第 9 講〈The Kalman filter〉用語表

2026-12-26 讀原文。第 9 講沒有對應論文；第 16 講 FAST-LIO 直接接這講，所以 FAST-LIO 有用詞的概念照它，其餘照 Barfoot。

## 來源

| 簡稱 | 原文 | 讀法與限制 |
|---|---|---|
| FL | Xu、Zhang，[FAST-LIO](https://arxiv.org/html/2010.08196v3) | arXiv HTML v3；圖內文字讀不到 |
| B | Barfoot，[State Estimation for Robotics 第 2 版](http://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf) | 作者網站 PDF；頁碼是書頁 |
| T | Thrun 等，[作者投影片 kalman.ppt](https://robots.stanford.edu/probabilistic-robotics/ppt/kalman.ppt) | 只抽得出文字框；公式是物件，式子裡的符號沒讀到。書的內文沒讀 |
| L | Labbe，[Kalman and Bayesian Filters in Python](https://github.com/rlabbe/Kalman-and-Bayesian-Filters-in-Python) | `.ipynb` 原始檔，章號即檔名 |

引文只留用語所在的短詞組，完整句子請照出處位置查。「未查到」指在上面讀過的範圍內搜尋不到。

## 用語

### 機率與狀態

| 概念 | FL | B | T | L | 建議本講用詞 |
|---|---|---|---|---|---|
| belief | 未查到 | "called the belief for xk"（p.111） | "Initial belief is normally distributed" | "express our belief"（04） | 正文用 prior / posterior；belief 只在 Bayes filter 圖介紹一次 |
| prior | "the prior distribution"（III-C4） | "prior belief"（式 4.20） | 未查到（文字框只有 belief） | "x̄ is the *prior*"（04） | **prior** |
| posterior | "the posteriori distribution from (14)"（III-C4，指量測那一項，見下方衝突） | "posterior belief"（式 4.20） | 未查到 | "posterior = likelihood * prior"（04） | **posterior**；第 16 講沒用這詞，改叫 estimate |
| likelihood | 未查到 | "the joint likelihood"（p.42） | 未查到 | "the *likelihood* of a measurement"（04） | **likelihood** |
| state | "state estimation"（III-C） | "system state"（p.43） | "the state x"（投影片） | "state variable"（04） | **state** |
| state estimate | "the corresponding state estimate"（III-C3） | "a state estimate"（p.44） | 未查到 | "the current state estimate"（06） | **estimate**（state estimate） |
| mean | 未查到（以 estimate 表示） | "x̂k is the mean"（p.115） | "Predicted mean"、"Updated mean" | "prior mean"（06） | **mean**，並說明濾波器輸出的 estimate 就是它（線性高斯時） |
| covariance | "covariance matrix P̄k−1"（III-C） | "P̂k the covariance"（p.115） | "Predicted covariance" | "state covariance"（06） | **covariance**（matrix）P |

### 兩個步驟

| 概念 | FL | B | T | L | 建議本講用詞 |
|---|---|---|---|---|---|
| 預測步 | "Forward Propagation"、"state prediction"、"covariance prediction"（III-C1、III-C5） | "prediction step"（p.113） | "Prediction" | "Predict"（04、06） | **prediction step**；動詞用 propagate。註明第 16 講叫 forward propagation |
| 更新步 | "Iterated state update"（III-C4） | "correction step"（p.113、p.118） | "Correction" | "Update Step"（06） | **update step**，首次寫 update (correction) step |

`correction` 在第 16 講另指「加到狀態上的那個修正量」（lio.mdx 第 3、7 節的 Δx）。本講的步驟名用 update，correction 留給修正量。

### 模型與雜訊

| 概念 | FL | B | T | L | 建議本講用詞 |
|---|---|---|---|---|---|
| 運動模型 | "kinematic model" f（III-B2） | "motion model" f（p.43、式 4.20） | 函數叫 g（"Jacobian of g"） | "process model"、"state transition function"（06） | **motion model f**；一句話接到 FL 的 kinematic model |
| F | F_x̃，在 "error state dynamic model"（式 5、7） | A（線性，"transition matrix"）、F（EKF 的 Jacobian，式 4.25a） | 符號未查到 | "state transition matrix" F（06） | **F**，註明第 16 講寫 F_x̃ |
| F_w | F_w（式 5、7） | 沒有獨立符號，併進 w′k（式 4.25b） | 未查到 | 未查到 | **F_w**：雜訊怎麼進狀態 |
| 量測模型 | "the measurement model"（III-C4），函數 h_j | "observation model" g（p.43）；也寫 "measurement model"（p.42、p.119） | h（"Jacobian of h"） | "measurement function" H、h（06、11） | **measurement model h** |
| H | H_j："Jacobin matrix"（原文拼字，式 14） | C（線性，"observation matrix"）、G（EKF，式 4.26a） | 符號未查到 | "measurement function" H（06） | **H** |
| 運動雜訊 | "process noise w"（III-C1）、"white noises" | "process noise" wk（p.43） | "Motion noise" | "process noise"（06） | **process noise w**，順帶一句有些書叫 motion noise |
| Q | "covariance of white noises w"（III-C1） | "process noise covariance, Qk"（p.44） | **R**t | "process noise covariance matrix Q"（06） | **Q** |
| 量測雜訊 | "measurement noise"（III-C4） | "measurement noise" nk（p.43） | "Measurement noise" | "measurement noise"（06） | **measurement noise v** |
| R | v_j 的共變異數 R_j（式 14 下方） | Rk，"measurement noise covariance"（p.193） | **Q**t | "measurement noise matrix"（06） | **R** |

### 更新式裡的量

| 概念 | FL | B | T | L | 建議本講用詞 |
|---|---|---|---|---|---|
| innovation / residual | "residual" z_j（III-C3） | "innovation"，量測減預期量測（p.76、式 4.32e） | 未查到 | "residual" y（04、06）；`innovation` 一詞見衝突 | **residual**；首次寫一句 also called the innovation |
| S = HPHᵀ+R | 只寫式子，沒有名稱（式 18） | S_y,k，innovation 的 covariance（p.175、p.194） | "Pred. measurement covariance" | "system uncertainty or innovation covariance"（06） | **innovation covariance S** |
| Kalman gain | "Kalman gain" K（式 18、20） | "Kalman gain"（p.75） | "Kalman gain" | "Kalman gain"（04） | **Kalman gain K** |

### 非線性與最佳化

| 概念 | FL | B | T | L | 建議本講用詞 |
|---|---|---|---|---|---|
| linearize | "linearize the measurement model"（III-C4） | "linearize the motion and observation models"（p.114） | "EKF Linearization" | "linearizing the system"（11） | **linearize** |
| Jacobian | "Jacobin matrix"（式 14；Algorithm 1 寫 "Jocobin"） | "Jacobian"（p.25） | "Jacobian of h" | "Jacobian"（11） | **Jacobian**（第 6 講） |
| operating point | 未查到（寫 "made at x̂ᵏ"） | "operating point of the linearization"（p.117） | 未查到 | 11 章寫 "at the point of the current estimate" | **operating point**，首次解釋成「在哪一點取切線」 |
| EKF | "extended Kalman filter"（II-C、III-C4） | "extended Kalman filter (EKF)"（§4.2.3） | "EKF" | "Extended Kalman filter (EKF)"（11） | **extended Kalman filter (EKF)** |
| 迭代版 | 四種寫法：標題 "iterated Kalman filter"、摘要 "iEKF"、III-C "iterated extended Kalman filter" | "Iterated Extended Kalman Filter"（IEKF，§4.2.5） | 未查到 | 未查到 | **iterated extended Kalman filter (iEKF)**，短稱 iterated Kalman filter，與 lio.mdx 第 7 節一致 |
| MAP | "maximum a-posteriori estimate (MAP)"（III-C4） | "Maximum A Posteriori (MAP)"（p.45、§4.3.1） | 未查到 | 未查到 | **maximum a-posteriori (MAP) estimate** |
| mode vs mean | 未查到 | "the mode of the posterior"，一般不等於 mean（p.108、p.121） | 未查到 | 未查到 | **mode** vs **mean**，照 B |
| Gauss-Newton | 未查到（寫 "quadratic cost"） | "Gauss-Newton method"（§4.3） | 未查到 | 未查到 | **Gauss-Newton**（第 8 講已教，lio.mdx 第 7 節也用） |
| information form / matrix | 名稱未查到（式 20 即此形式） | "information form"（p.20、p.75）、"information matrix"（p.20） | 未查到 | 未查到（04–08、11 章） | **information form**、**information matrix**（= inverse covariance） |
| Joseph form | 未查到（用 (I−KH)P） | "Joseph form of the covariance update"（p.78 腳註） | 未查到 | "Joseph equation"、"Joseph form"（07） | **Joseph form**，一句帶過 |
| marginalize | 未查到 | "marginalize out"（p.68、p.73）、"marginalization"（§2.2.5） | 未查到 | 只有 "marginal probability"（05） | **marginalize (out)** |

## 記號衝突

### Q 與 R

| 來源 | 運動雜訊 | 量測雜訊 |
|---|---|---|
| FL、B、L | Q | R |
| T | R_t | Q_t |

T 原文是 "covariance Rt and Qt respectively"（process、measurement 順序）。**本講採 Q = 運動、R = 量測**，並用一行提醒有些書相反。

FL 的 R 另有兩個細節：
- R_j 是殘差裡的雜訊 v_j 的共變異數，不是原始點雜訊 n_j 的。對應 B 的 R′k（式 4.26b、4.28）。
- R 同時是旋轉矩陣，lio.mdx 第 7 節已註明。本講沒有旋轉，不衝突。

同樣地，FL 的 F_w Q F_wᵀ 對應 B 的 Q′k（式 4.25b、4.27）。

### 殘差正負號

| 來源 | 定義 | 更新寫法 |
|---|---|---|
| B | y − g(x̌)（量測 − 預期） | x̂ = x̌ + K(…) |
| L | z − Hx̄（量測 − 預期） | x = x̄ + Ky |
| FL | z_j = G_j(p̂_j − q_j) = h_j(x̂, 0)（式 12、14） | x ⊞ (−Kz − …)（式 18） |

- FL 的 `z` **不是感測器讀值**，是把目前估計代進 h 算出的殘差。它的量測模型寫成 0 = h(x, n)，等於「量到的值恆為 0」，所以教科書的 innovation 是 0 − h(x̂) = −z，式 18 才會是 −Kz（這一步是我的代數整理，論文沒有這樣寫）。
- 本講建議：`z` 是量測，residual 寫成 z − h(x̂)。第 16 講開頭要點明「那裡的 z 是殘差本身，符號相反」。
- 迭代更新本講寫 x^{κ+1} = x̂ + K(z − h(x^κ) − H(x̂ − x^κ))（x̂ 是 prior；B 式 4.45c）。令 z = 0、J = I，和 FL 式 18 相同（我的代數比對）。

### 帽子、bar、check、tilde

| 記號 | FL（Table I、III-C） | B（p.44） | L（04、06） |
|---|---|---|---|
| x̂ | propagated（**prior**）；x̂^κ 是第 κ 次迭代 | **posterior** | 未查到 |
| x̄ | updated（**posterior**） | 平均（如 p.121 的後驗真平均） | **prior** |
| x̌ | back propagation 裡相對 scan 末的估計 | **prior** | 未查到 |
| x̃ | error state（真值 − 估計） | 未查到 | 未查到 |

三家對 x̂、x̄、x̌ 的用法互相打架。**本講照 FL**：x̂ = prior、x̄ = posterior、x̃ = error，x̌ 本講不用（留給第 16 講的 backward propagation）。讀 Barfoot 的學生要知道他的 x̂ 是我們的 x̄。

### 同一字母不同意思

| 字母 | 本講／FL | 別家 |
|---|---|---|
| H | 量測 Jacobian | B 批次章節另用 H 表示堆疊後的整個 Jacobian（p.148，式 4.142） |
| G | FL 的 global frame 與 G_j | B 的量測 Jacobian；T 的運動模型函數 g |
| h / g | h 量測 | T：g 運動、h 量測；B：f 運動、g 量測 |
| z | 本講是量測；FL 是殘差 | B 用 y 當量測 |
| y | 本講不用 | B 是量測；L 是 residual |
| u | 輸入（IMU） | B 用 v 當輸入；FL 的 u_j 另指平面法向量 |
| f | 本講：下一步的狀態 x_{k+1} = f(x_k, u, w) | FL：變化率，x_{i+1} = x_i ⊞ Δt f（式 2） |

最後一列要在第 16 講銜接時講清楚：FL 的 F_x̃ 是整個 x_i ⊞ Δt f 對誤差的 Jacobian，不是 f 的。

## 其他衝突

- **innovation 一詞**：L 第 06 章用它指**預測**這個動作（"to perform the *innovation*"、"innovation (prediction)"），和 B 的「量測減預期量測」完全不同；L 自己在第 06 章的 "innovation covariance" 與第 08 章的 `KalmanFilter.y` 又用後者的意思。本講以 residual 為主可避開。
- **FL 的 "posteriori distribution from (14)"**：式 14 是量測的線性化，在 B 式 4.20 的用法裡對應 likelihood（observation）那一項，不是 posterior。本講照 B：prior × likelihood → posterior。
- **IEKF 縮寫**：B（p.405）註明 invariant EKF 也有人寫 IEKF。本講寫 iEKF（FL 摘要的寫法），指 iterated。
- **EKF 與 MAP**：B（p.120）說 IEKF 收斂到後驗的局部最大值，沒迭代的 EKF 則不能這樣講，而且只限單一時刻的更新步。講義不要寫「EKF 是 MAP」。

## 查不到的

- T：公式裡的符號（F/G/H 對應字母、innovation 的正負號、bel 記號）沒讀到；文字框裡沒有 prior、posterior、likelihood、innovation。
- FL：belief、likelihood、operating point、mode、Gauss-Newton、Joseph form、marginalize、innovation 都沒有；S 沒有名稱；式 20 沒叫 information form。
- L：MAP、Gauss-Newton、iterated EKF、information filter、marginalize 在 02–08、11 章搜尋不到。
