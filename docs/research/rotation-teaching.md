# 3D 旋轉怎麼教給初學者：各家順序調查

查詢日期：2026-12-24。只採一手來源（書、講義、投影片、影片逐字稿的原文）。沒能核對的標「未驗證」。

名詞一句話：
- SO(3)（special orthogonal group，特殊正交群）：所有 3D 旋轉矩陣的集合。
- so(3)（它的 Lie algebra，李代數）：3×3 反對稱矩陣的集合，一一對應到 3 維向量，用來描述「旋轉的微小變化／角速度」。
- Exp／Log：3 維向量與旋轉矩陣互換的函數。
- ⊕／⊖：把小增量加到旋轉上／算兩個旋轉的差。

## 總表

| 來源 | 從 2D 開始？ | 章／講數 | SO(3) 首次出現 | so(3)／Lie 首次出現 |
|---|---|---|---|---|
| 高翔《十四講》 | 否 | 2 章（ch3、ch4） | ch3 旋轉矩陣末尾，只給名字 | ch4 |
| 高翔《自駕 SLAM》 | 否 | ch2 內的幾節（假設讀過十四講） | 座標變換之後 | 旋轉向量小節第一句 |
| Solà 等 micro Lie theory | 是（單位圓 S¹） | 1 篇論文 | §I 導言就提到，正式例子在 S¹、S³ 之後 | 摘要；正文 II 節 |
| Barfoot | 否 | 2 章（ch7、ch8） | §7.2.4 順帶提到，§8.1 正式定義 | ch8 |
| MIT VNAV | 是（2D 旋轉矩陣） | 幾何 2 講 + Lie 2 講 | 第 4 講 Lie Groups（幾何講義中沒搜到） | 第 4 講 |
| Stachniss | 是（2D 旋轉矩陣） | 1 講 | 投影片文字中沒搜到 | 沒有（只列出「反對稱矩陣的矩陣指數」） |
| 3Blue1Brown 四元數 | 是（甚至 1D→2D） | 2 支影片 + 互動網站 | 不在範圍 | 不在範圍 |
| Modern Robotics | 是（整節平面剛體運動） | ch3 內的幾節 | §3.2.1 | §3.2.2（角速度） |

## 各來源

### 1. 高翔《視覺 SLAM 十四講》英文版 ch3、ch4

出處：<https://github.com/gaoxiang12/slambook-en>（`chapters/rigidBody.tex`、`chapters/lieGroup.tex`）。中文版未取得，中英章節是否完全一致未驗證。

順序：
- ch3：點、向量、座標系 → 旋轉矩陣 → 齊次座標與 SE(3) → Eigen 實作 → 旋轉向量（含 Rodrigues 公式，不推導）→ Euler 角與 gimbal lock → 四元數。
- ch4：群 → 對 R(t)R(t)ᵀ=I 微分引出反對稱矩陣 → Lie algebra 定義、so(3)、se(3) → 指數／對數映射 → BCH 與擾動模型 → Sophus 實作。

起手例子：「相機在原點、朝前」這句話要怎麼用數學說；接著是把手機拋到空中，位置和朝向變了、形狀沒變。圖：世界座標系與相機座標系看同一個點。

正式名詞：
- ch3 寫出 SO(n) 定義後明說「group 的內容留到下一講」。
- ch4 開頭先給動機：估位姿是最佳化問題，旋轉矩陣有約束不好優化；接著指出「兩個旋轉矩陣相加不是旋轉矩陣，相乘才是」，然後才定義 group。
- 作者明說：直接丟出 Lie algebra 讀者會覺得是憑空冒出的符號，所以先從旋轉矩陣的時間導數推出來（ch4 §4.1）。

其他圖像與比喻：Euler 角用機體的 yaw／pitch／roll 圖，下半張畫 pitch=90° 時第三軸和第一軸重合；「三個數表示旋轉必有奇異點」類比經緯度在兩極失效；四元數從「單位複數乘法 = 2D 旋轉」類比進入。

### 2. 高翔《自動駕駛與機器人中的 SLAM 技術》英文版 ch2

出處：<https://github.com/gaoxiang12/slam-in-ad-en>（`chapters/math-basics.tex`）。

順序：世界／車體座標系 → 向量運算與 ∧ 符號 → p_w = R p_b + t → SO(3) → 旋轉向量（so(3)、Rodrigues、Exp、Log）→ 四元數 → Lie group／algebra 摘要 → BCH → 運動學（角速度、Poisson 方程 Ṙ=Rω^）→ 圓周運動範例。沒有 Euler 角小節。

起手例子：自駕車上的 IMU、LiDAR、相機各有座標系（配圖）。

定位：這是複習章，開頭就說假設讀者已懂《十四講》的幾何，不適合當「第一次學」的順序範本。比較有用的是最後的圓周運動：固定角速度、固定前進速度的車會畫出圓，分別用矩陣和四元數寫。

### 3. Solà、Deray、Atchuthan〈A micro Lie theory for state estimation in robotics〉

出處：<https://arxiv.org/abs/1812.01537>（v9）。

順序：Lie group（manifold + group）→ group action → 切空間與 Lie algebra → 指數映射 → ⊕／⊖ → adjoint → 微分與 Jacobian → 應用（定位與建圖）。

起手：Fig. 1 是彎曲曲面加切平面的示意圖；第一個例子就是**複數平面上的單位圓 S¹**（切空間是一條直線，Exp 把直線纏到圓上），第二個是單位四元數 S³，SO(3) 排在後面（Ex. 3、4）。指數映射的比喻是「把繩子纏到球上」。

正式名詞：讀者設定是熟悉 Kalman filter、圖優化的人，不是零基礎。作者刻意不介紹 Lie bracket，盡量用 3 維向量取代 Lie algebra 矩陣（§I）。全文沒有 Euler 角、gimbal lock。

### 4. Barfoot《State Estimation for Robotics》第 2 版

出處：<http://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf>（2026-09-02 編譯的草稿）。

順序：
- ch7 三維幾何入門：向量與參考系 → 旋轉矩陣 → 主軸旋轉 → 其他表示（Euler 角 → 無限小旋轉 → Euler parameters → 四元數 → Gibbs 向量）→ 旋轉運動學 → 擾動旋轉 → 位姿 → 感測器模型。
- ch8 matrix Lie groups：SO(3)／SE(3) → Lie algebra → 指數映射 → adjoint、BCH、距離、內插、微積分與最佳化 → 運動學 → 機率。

起手：兩個原點相同的參考系看同一個向量（vectrix 圖），得到旋轉矩陣。

正式名詞：ch8 先說「SO(3) 對加法不封閉，零矩陣也不是旋轉，所以不是向量空間」，再引入 matrix Lie group。書中動機是旋轉不是一般向量，現成的估計工具不能直接用（Introduction）。

### 5. MIT 16.485 VNAV 講義（Luca Carlone，Fall 2023）

出處：<https://vnav.mit.edu/lectures.html>；[第 2–3 講 Basic 3D Geometry](https://vnav.mit.edu/material/02-03-basic3Dgeometry-notes.pdf)、[第 4 講起 Lie Groups](https://vnav.mit.edu/material/04-05-LieGroups-notes.pdf)。

順序：
- 2–3 講：座標系 → 點與平移（向量加法）→ 旋轉矩陣（**先 2D 例子再 3D**：把新座標軸尖端的座標當成矩陣的欄）→ 旋轉運算 → 基本旋轉與 Euler 角、奇異點 → axis-angle 與 Rodrigues → 四元數 → 位姿。
- 4 講起：group → manifold、切空間 → Lie group → Lie algebra → Exp／Log → 旋轉與位姿的距離。

起手：機器人座標系與相機座標系的軸向慣例，附右手定則三種記法。

正式名詞：Lie 那講開頭先回答「為什麼要用 group 觀點重看一次」：旋轉和位姿可以統一處理（之後做 manifold 上最佳化），並能正式定義「兩個旋轉的距離」。Exp 公式寫完後才指出它就是 Rodrigues 公式。axis-angle 一節結尾只預告「和 Lie group 有關（下一講）」。

### 6. Cyrill Stachniss（Uni Bonn）

出處：[投影片 Coordinate Transformations & Representations for Rotations](https://www.ipb.uni-bonn.de/html/teaching/3dcs-ge-2021/stachniss/2020-3dcs-01-trans-rot-4.pdf)、[課程頁（含 YouTube 播放清單）](https://www.ipb.uni-bonn.de/3dcs-ge/)。只讀了投影片，影片沒看（口頭講法未驗證）。

順序：2D／3D 的點 → 平移、旋轉、縮放 → 2D 旋轉矩陣 → 3D 旋轉矩陣 → 繞 X／Y／Z → 列出所有表示法 → 旋轉矩陣性質 → Euler 角（順序有差、gimbal lock、角度跳變）→ axis-angle（Euler 定理、Rodrigues）→ 四元數 → 比較表。

起手：機器人的位置是一個點，機器人移動就是變換這個點。

每種表示法結尾都有一頁優缺點，最後一張表比較參數數目、奇異點等。四元數結尾推薦 3Blue1Brown 影片與 Ben Eater 互動網站。

### 7. 3Blue1Brown 四元數影片與 Ben Eater 互動網站

出處：[Visualizing quaternions](https://www.3blue1brown.com/lessons/quaternions)、[Quaternions and 3d rotation](https://www.3blue1brown.com/lessons/quaternions-and-3d-rotation)，逐字稿取自官方 <https://github.com/3b1b/captions>（`2018/quaternions*/english/transcript.txt`）；互動網站 <https://eater.net/quaternions>。

第一支順序：Hamilton 的故事 → 向只懂一維的 Linus 解釋複數（單位圓用立體投影壓到直線上）→ 向只懂二維的 Felix 解釋球面旋轉（球投影到平面）→ 同樣手法看四維超球面。

第二支：為什麼在意（Euler 角有 gimbal lock、內插麻煩）→ **暖身：用複數把點 (4,1) 轉 30°** → 四元數的 q p q⁻¹ 三明治與半角 → 導向互動網站。

特點：每升一維之前，先讓觀眾扮演「少一維的人」。互動網站由 JavaScript 產生，內部章節內容沒讀到（未驗證）。

### 8. Lynch & Park《Modern Robotics》ch3

出處：<http://hades.mech.northwestern.edu/images/7/7f/MR.pdf>（2017 May preprint）。

順序：§3.1 平面剛體運動（2D 旋轉、平移、平面上的 twist）→ §3.2.1 旋轉矩陣（性質、SO(3)、SO(2)、group 四條件、三種用途）→ §3.2.2 角速度（反對稱矩陣、so(3)）→ §3.2.3 指數座標（線性微分方程 → 矩陣指數 → Rodrigues → 矩陣對數）→ §3.3 剛體運動與 twist。Euler 角、四元數移到附錄 B。

起手：同一個點在兩個不同座標系裡數字不同（Fig. 3.1），接著平面上一塊灰色物體加上身上的座標系（Fig. 3.3）。

正式名詞：SO(3) 一出現就定義，group 四條件緊跟著，「Lie」只在腳註。so(3) 定義為「所有 3×3 反對稱矩陣」，腳註說它是 SO(3) 的 Lie algebra，也就是 R=I 時所有可能的 Ṙ。指數映射先複習 ẋ=ax → e^{at}，再換成向量、矩陣。

## 對我們的啟示

### 事實（多數來源的共同點）

1. **先旋轉矩陣，後 Exp／so(3)**：十四講、Barfoot、VNAV、Modern Robotics 都如此。例外是 Solà（先單位圓與四元數），但它的讀者是已會狀態估計的人。
2. **Lie 理論和旋轉表示法分開**：十四講分兩章、Barfoot 分兩章、VNAV 分不同講次。自駕 SLAM 書併在一起，但它是複習章。
3. **很多從 2D 起手**：Modern Robotics、VNAV、Stachniss、Solà、3Blue1Brown。十四講與 Barfoot 直接 3D（十四講只在四元數處借 2D 複數類比）。
4. **名字和理論分開給**：十四講先給 SO(3) 這個名字、延後解釋 group；Modern Robotics 把 Lie algebra 放腳註。
5. **引出 so(3)／Lie 前會先給理由**：加法不封閉、無法直接最佳化（十四講、Barfoot）；統一處理與定義距離（VNAV）；角速度（Modern Robotics、十四講的時間導數）。
6. **Euler 角與四元數不是通往 Exp 的必經之路**：Modern Robotics 放附錄，Solà 不講 Euler 角，自駕 SLAM 書不設 Euler 角小節。
7. 這批來源裡，⊕／⊖ 由 Solà 明確定義，且排在 group、切空間、Exp 全部講完之後。

### 意見（我們的建議，未經學習者測試）

**建議拆成兩講，四元數做成選讀。**

第一講「怎麼把朝向寫下來」（不出現 Exp、so(3)、Lie）：
1. 平面上的機器人：朝向就是一個角度。故意展示麻煩：359° 和 1° 平均得 180°。
2. 把角度換成兩支小箭頭（機器人的前方和左方），寫成 2×2 矩陣；用 LiDAR 的一個點實際轉一次。
3. 3D：三支箭頭當三欄。用手機示範旋轉順序不能交換。此時才說「這些矩陣的集合叫 SO(3)」，一句帶過。
4. Euler 角與 gimbal lock（用飛機或雲台動畫）。
5. 任何旋轉都是「繞一根軸轉一個角度」→ 旋轉向量（先看圖與滑桿，Rodrigues 公式可摺疊）。

第二講「怎麼對旋轉做加減」（為 scan matching／最佳化鋪路）：
1. 先演示問題：兩個旋轉矩陣相加，方塊被壓扁。
2. 回到 2D 單位圓：小變化是切線上的一段，「把直線纏回圓上」就是 Exp，反過來是 Log。
3. 3D：切線變成切平面的概念圖（要註明實際是 3 維），增量就是第一講的旋轉向量。
4. ⊕／⊖：先用文字「從這個朝向再多轉一點」「兩個朝向差多少」，再給式子。
5. 最後才命名：這個放增量的空間叫 so(3)，整套叫 Lie group／Lie algebra。反對稱矩陣可摺疊。

其他：
- 標題不要放「SO(3) 與 so(3)」，改用問題句（例如「旋轉怎麼相加？」）。
- 四元數：LiDAR SLAM 初學只需知道「程式與 ROS 訊息裡用 4 個數存旋轉」，想懂原理連到 3Blue1Brown。
- 若第二講仍太快，再切成「小變化與角速度」和「Exp／Log／⊕／⊖」。
- 依專案慣例，參考到的來源（上面各項）要列進頁面致謝與 reference；SO(3)、so(3) 等縮寫首次出現前先寫全名。

## 未驗證清單

- 《十四講》中文版章節與圖。
- Stachniss 影片的口頭講法與片長。
- Ben Eater 互動網站內部的章節與例子。
- 3Blue1Brown 只讀逐字稿與課程頁，畫面細節依逐字稿描述。
- VNAV 投影片以外的實際授課方式（只讀公開講義）。
- 「第一次出現」以該章／講義文字搜尋與閱讀相關段落判定，全書前言或目錄中更早的提及不算。
- Stuelpnagel 1964 原文與摘要：SIAM 頁面回 403，只核對到書目資料（Crossref），它「證明了什麼」未驗證。
- 「Log 在 $\theta=\pi$ 不連續」：沒有任何一本來源明說，是我的數學推論。
- 十四講英文版 L474 腳註（旋轉向量在 $\theta>2\pi$ 奇異）與 Barfoot、Modern Robotics、Stachniss 不一致，中文版是否相同未驗證。
- Solà micro Lie、Barfoot、Modern Robotics 只做全文關鍵字搜尋加讀關鍵頁，沒有整本讀完；沒搜到的字樣（如 Solà micro Lie 的 singular／gimbal）不排除用別的措辭出現。
- 自駕 SLAM 英文版 `slam-in-ad-en` 的 commit 沒取到，行號只供搜尋。
- 3Blue1Brown 兩支影片只讀逐字稿；Stachniss 影片未看。

## 座標系的上下標寫法

各家寫法不同，意思相同：把向量從 frame b 換到 frame a。

| 來源 | 寫法 | 出處 |
|---|---|---|
| FAST-LIO | ${}^{G}\mathbf{p} = {}^{G}R_{I}\,{}^{I}\mathbf{p}$，左上標是 frame | arXiv 2010.08196 式 (1) 下方說明、式 (21) |
| Modern Robotics | $p_a = R_{ab}\,p_b$，「subscript cancellation rule」 | MR.pdf 第 3.2.1 節 |
| MIT VNAV 講義 | $p^w = R^w_r\,p^r$，R 的下標要對上向量的上標；式 (2.16) 推導 R 的 column 是 r 的軸寫在 w 裡 | 02-03-basic3Dgeometry-notes.pdf 式 (2.15)–(2.16) |
| 十四講（英文版） | $a_1 = R_{12}\,a_2 + t_{12}$，下標由右往左讀 | slambook-en 式 (2.10) |
| Solà ESKF note | $x_G = R_{GL}\,x_L$ | arXiv 1711.02508 式 (151) |

課程採 FAST-LIO 的寫法，因為終點是讀懂 FAST-LIO。frame 名稱用 ROS 的 map、base_link（REP 105），軸向 x 前、y 左、z 上（REP 103）。


## Euler 角、三參數奇異點與旋轉向量的死角：各家怎麼安排

查詢日期：2026-12-25。只採一手來源，全文自行下載後搜尋、閱讀相關頁（PDF 以文字抽取加關鍵頁目視確認；Stachniss 投影片的公式是圖，已轉成圖片逐張看過）。沒找到的寫「沒找到」，沒驗證的寫「未驗證」。

符號：本節自己的敘述沿用課程記法，旋轉矩陣 $R$、旋轉向量 $\theta\mathbf{u}$（角度 $\theta$、單位軸 $\mathbf{u}$）、小增量 $\boldsymbol{\tau}$、$\operatorname{Exp}$／$\operatorname{Log}$、$\oplus$。引文內保留原書符號（十四講 $\mathbf{n}$、Barfoot $\phi\,\mathbf{a}$、Solà $\boldsymbol{\phi}$、Modern Robotics $\hat\omega\theta$），不改寫。

PDF 頁碼與書頁碼不同時兩者都標：Barfoot 書頁 = PDF 頁 − 20；Modern Robotics 書頁 = PDF 頁 − 18。十四講與自駕 SLAM 讀的是 GitHub 上 LaTeX 原始碼，行號為 2026-12-25 取得的 master（`slambook-en` commit `434f78d09c`；`slam-in-ad-en` 的 commit 取不到，行號僅供搜尋）。

四個問題：
- Q1：有沒有教 Euler 角與 gimbal lock？理由是什麼？
- Q2：有沒有明說「任何三參數表示都有奇異點」？
- Q3：有沒有談旋轉向量（exponential coordinates）自己的死角（非唯一、$\theta=\pi$、軸在 $\theta=0$ 無定義、Log 的角度範圍）？
- Q4：有沒有把「最小三參數形式只用在名義旋轉附近的小增量，名義值留在矩陣／四元數」當成擾動模型、誤差狀態或 $\oplus$ 的動機？

### 總表

| 來源 | Q1 Euler／gimbal | Q2 三參數必有奇異點 | Q3 旋轉向量的死角 | Q4 小增量動機 |
|---|---|---|---|---|
| 十四講 ch3–4 | ✔ 一小節＋圖；理由：不適合內插與迭代 | ✔ 兩處，引 Stuelpnagel 1964 | 部分：腳註說 $\theta>2\pi$ 才奇異（與他書不一致）；ch4 講非單射、限 $\pm\pi$ 一對一 | 部分：ch4 開頭動機是「旋轉矩陣有約束」；BCH 與擾動模型只用「小量」，沒講奇異點 |
| 自駕 SLAM ch2 | ✘ 沒有 Euler 小節 | ✘ | ✘ | 部分：擾動模型「較簡潔」；說 manifold 做法比 Euler 角簡潔，沒說原因 |
| Solà micro Lie | ✘ | ✘ | ✘（只有 $\theta=\cos^{-1}(\cdot)$ 與四元數 $q,-q$） | 部分：Lie algebra 用來表示「不確定度或（小）狀態增量」；$X=\bar X\oplus\boldsymbol\tau$；沒提奇異點 |
| Solà ESKF note | ✘ 沒有教學；只在 §5.1 當理由順帶提到 gimbal lock | ✘（沒說定理） | 部分：⊖ 的定義在 $\theta<\pi$ 內成立 | ✔ §5.1、§5.2、§4.4.1，最明確 |
| Barfoot 第 2 版 | ✔ §7.2.3，含 1-2-3 在 $\theta_2=\pi/2$ 的奇異點 | ✔ 引 Stuelpnagel 1964，在 Euler 角之前 | ✔ §8.1.3 非單射、限 $\lvert\phi\rvert<\pi$；腳註 9 | ✔ §8.1.9、§8.3.1，明說名義值留在群、小量放 Lie algebra |
| MIT VNAV | ✔ 第 2–3 講，含證明 | ✔ 一句，引 Stuelpnagel 1964 | 部分：只講 $\theta+2k\pi$；第 4 講「surjective-only」 | ✘ 只給「統一處理、流形上最佳化」 |
| Stachniss | ✔ 投影片 38–40、42 | ✘ 沒有定理；只有比較表 | ✔ 投影片 48–49：$\theta=0$ 軸奇異、$\theta=\pi$ 軸正負無關、範圍 $(-\pi,\pi]$ | ✘ 只說「對狀態估計不理想」 |
| Modern Robotics | ✔ 附錄 B.1；本文只在 §2.3 用經緯度講奇異點 | ✔ §2.3 與 §3.2.3.3 腳註 5（無引文） | ✔ §3.2.3.3：$\theta=\pi$ 時 $\pm\hat\omega$ 都是解；$\theta\in[0,\pi]$、實心球 | ✘（但 §2.3 說「不靠近奇異點就可忽略」） |
| 3Blue1Brown | 部分：第二支開頭兩三句 | ✘ | ✘ | ✘ |

### 各來源筆記

#### 1. 高翔《視覺 SLAM 十四講》英文版 ch3、ch4

出處：<https://github.com/gaoxiang12/slambook-en>，`chapters/rigidBody.tex`、`chapters/lieGroup.tex`。中文版未取得。

Q1 ✔。ch3 第二大節「Rotation Vectors and the Euler Angles」，旋轉向量小節（L413）在前，Euler 角小節（L452–474）在後。
- 先說動機：「Whether it is a rotation matrix or a rotation vector, … it is hard to imagine what this rotation is like only with those numbers」（L455），Euler 角的價值是直覺。
- 例子：yaw-pitch-roll（ZYX），圖 `eulerAngles.pdf`，下半張畫 pitch = 90° 時第三軸與第一軸同軸：「causing the system to lose a degree of freedom」（L468）。
- 讀者為什麼要在意（L474）：「Euler angles are not suitable for interpolation or iterations, and are often only used in human-computer interaction. We rarely use Euler angles to express poses directly in the SLAM program, nor do we use Euler angles to describe rotation in filtering or optimization (because it has singularity).」
- 用途：驗證結果，以及以 2D 運動為主時取 yaw。

Q2 ✔，出現兩次：
- L474：「In theory, it can be proved that as long as you want to use three real numbers to express the three-dimensional rotation, you will inevitably encounter the singularity problem.」沒引文。
- L477（Quaternions 小節第一段）：「we *cannot* find a three-dimensional vector description without singularity~\cite{Stuelpnagel1964}」，並類比經緯度「longitude is meaningless when the latitude is $\pm 90^\circ$」。書的 `ref.bib`（<https://raw.githubusercontent.com/gaoxiang12/slambook-en/master/ref.bib>）：Stuelpnagel, *On the parametrization of the three-dimensional rotation group*, SIAM Review 6(4):422–430, 1964。

Q3 部分，而且與其他書不一致：
- L474 腳註：「The rotation vector also has a singularity, which occurs when the angle $\theta$ exceeds $2\pi$. Obviously, rotating $2\pi$ is the same with no rotation.」這是週期性（非唯一），不是 $\theta=\pi$ 的邊界；跟 Barfoot、Modern Robotics、Stachniss 把重點放在 $\pi$ 的講法不同。
- `lieGroup.tex` L265（ch4 指數映射一節）：「the exponential map is just a surjective map, not injective … if we fix the rotation angle between $\pm\pi$, then the Lie group and the Lie algebra elements are one-to-one correspondence.」沒講 $\theta=\pi$ 邊界兩端同一個旋轉，也沒講 Log 在那裡不連續。

Q4 部分：
- ch4 開頭（L16）：「the rotation matrix itself is a constrained … matrix. When used as optimization variables, it introduces additional constraints … Through the transformation relationship between Lie group and Lie algebra, we can turn the pose estimation into an unconstrained optimization problem」。動機是「約束」，不是「奇異點」。
- BCH（L339）：「left multiplying a tiny rotation matrix $\mathbf{R}_1$ on a rotation matrix $\mathbf{R}_2$ … can be approximated by adding …」；擾動模型（L426–439）左乘小擾動，說可省掉 $\mathbf{J}_l$。
- 沒有一處說「名義值留矩陣、只有小增量用三個數字，因為三個數字有奇異點」。

Q5 順序：旋轉矩陣 → 旋轉向量 → Euler 角與 gimbal lock（含旋轉向量腳註）→ 四元數開頭給出 Q2 的定理與引文 → ch4（Q3 的非單射在指數映射、Q4 的擾動在後半）。

#### 2. 高翔《自動駕駛與機器人中的 SLAM 技術》英文版 ch2

出處：<https://github.com/gaoxiang12/slam-in-ad-en>，`chapters/math-basics.tex`。

- Q1 ✘：整章沒有 Euler 角小節、沒有 gimbal lock 或 singularity 字樣。唯一提到 Euler 角是 L1011：「this manifold-based approach is more concise than methods based on Euler angles or raw quaternion components」，沒說為什麼。
- Q2 ✘、Q3 ✘：旋轉向量小節（L131 起）給 $\mathbf{w}=\theta\mathbf{n}$ 與 Rodrigues，沒討論範圍或非唯一。
- Q4 部分：L399「addition of small quantities in the Lie algebra and the multiplication of small quantities in the Lie group」；L777 起「Perturbation and Jacobian Matrices」：「In most cases, differentiating with respect to perturbations is a more concise and clear approach.」理由是簡潔，不是奇異點。
- 定位：複習章，假設讀者讀過十四講；不適合當「為何如此安排」的依據。

#### 3. Solà、Deray、Atchuthan〈A micro Lie theory for state estimation in robotics〉

出處：<https://arxiv.org/abs/1812.01537>（v9）。全文搜尋 `Euler`、`gimbal`、`singular`、`minimal`：只有「Euler formula」。

- Q1、Q2 ✘。
- Q3 ✘：附錄 B（p.15）給 $\theta=\cos^{-1}\!\big(\tfrac{\operatorname{trace}(R)-1}{2}\big)$ 與 Log 公式，以及「$q$ and $-q$ represent the same rotation $R$」，未討論 $\theta=\pi$。
- Q4 部分：§I（p.2）「we … prefer instead to work on its isomorphic tangent vector space $\mathbb{R}^n$, which is where we ultimately represent uncertainty or (small) state increments」；§III-H（p.9）「We define local perturbations $\tau$ around a point $\bar X\in\mathcal M$ in the tangent vector space … $X=\bar X\oplus\tau$」；圖 11 的運動積分「Each motion data produces a step … wrapped to a local motion increment」。有「小增量放切空間」的做法，但沒把奇異點當理由。

#### 4. Solà〈Quaternion kinematics for the error-state Kalman filter〉

出處：<https://arxiv.org/abs/1711.02508>（PDF 頁碼＝印刷頁碼）。沒有 Euler 角教學。

- Q4 ✔ 最明確：
  - §5.1 Motivation（p.52），列出 ESKF 的優點（引 Madyastha et al., 2011）：「The orientation error-state is minimal (i.e., it has the same number of parameters as degrees of freedom), avoiding issues related to over-parametrization … 」「The error-state system is always operating close to the origin, and therefore far from possible parameter singularities, gimbal lock issues, or the like, providing a guarantee that the linearization validity holds at all times.」「The error-state is always small, meaning that all second-order products are negligible.」
  - §5.2（p.53）：「The idea is to consider the nominal-state as large-signal (integrable in non-linear fashion) and the error-state as small signal (thus linearly integrable and suitable for linear-Gaussian filtering).」
  - §4.4.1（p.44）：局部擾動 $\tilde R = R\,\Delta R_L$，$\Delta\boldsymbol\phi_L=\operatorname{Log}(R_L^\top\tilde R_L)$。
  - 表 4（p.54）標出 quaternion／rotation matrix 是 non-minimal，error 的角度向量 $\delta\boldsymbol\theta$ 是 minimal。
- Q3 部分：§4.1（p.39）：「even though the vector difference $\theta$ is typically supposed to be small, the definitions above hold for any value of $\theta$ (up to the first coverage of the SO(3) manifold, that is, for angles $\theta<\pi$)」。
- Q2 ✘：沒有「任何三參數」的陳述，只說誤差狀態遠離奇異點。
- 注意：這是回答「為什麼小增量用三個數字、名義值另存」最直接的一手出處，但它只用一句帶過 gimbal lock，沒解釋。

#### 5. Barfoot《State Estimation for Robotics》第 2 版

出處：<http://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf>（2026-09-02 編譯草稿）。

Q2 ✔（§7.2.3，書頁 242，PDF p.262，在 Euler 角小節之前）：「The representations that have more than three parameters must have associated constraints … The representations that have exactly three parameters have associated singularities. There is no perfect representation that is minimal (i.e., having only three parameters) and that is also free of singularities (Stuelpnagel, 1964).」腳註 9（§8.1.3，書頁 284）再說一次：「every three-parameter representation of a rotation cannot represent orientation both globally and uniquely.」

Q1 ✔：§7.2.3（書頁 242–243）依序是 3-1-3 與 1-2-3 兩種 Euler 序列。「All Euler sequences have singularities.」1-2-3 在 $\theta_2=\pi/2$ 時 $C_{21}$ 只剩 $\theta_1+\theta_3$，「However, this is only a problem if we want to recover the rotation angles from the rotation matrix.」§7.2.4（書頁 252，式 7.53）：$S^{-1}$ 在 $\theta_2=\pi/2$ 不存在（角速度換 Euler 角速率會爆）。沒有 gimbal 圖，沒有「gimbal lock」一詞。

Q3 ✔：§8.1.3（書頁 285，PDF p.305）：「if we add a multiple of $2\pi$ to the angle of rotation, we will generate the same $C$ … If we limit the angle of rotation, $\lvert\phi\rvert<\pi$, of the input, then each $C$ can only be generated by one $\phi$.」§8.3.1 腳註 29（書頁 340）：限制 $\lvert\phi\rvert<\pi$ 則 exp 為雙射。Gibbs 向量在 $\phi=\pi$ 奇異（§7.2.3，書頁 246）。沒有明講「$\theta=\pi$ 兩個 $\theta\mathbf{u}$ 同一旋轉」。

Q4 ✔，有兩層：
- §7.2.5（書頁 252–255）：「The trouble with carrying out the same process with rotations is that most of the representations involve constraints … The notable exceptions are the Euler angle sets. These contain exactly three parameters, and thus each can be varied independently.」於是用 Euler 角導出 $C(\bar\theta+\delta\theta)\approx(1-\delta\varphi^\times)C(\bar\theta)$：名義值在、擾動是小旋轉。這代表「Euler 角在小擾動時沒問題」。
- §8.1.9（書頁 313）：「this is not the most streamlined way … because it requires that we store our rotation as a rotation vector, $\phi$, which has singularities associated with it … A cleaner way … is to find an update step for $C$ in the form of a small rotation on the left」；書頁 317–318 條列優點「We are storing our rotation or pose in a singularity-free format」。
- §8.3.1（書頁 340）最像我們要的句子：「in the middle option, we must keep the nominal component of the variable in the Lie algebra as well as the perturbation, which means we will have to contend with the associated singularities. On the other hand, both the left and right perturbation approaches allow us to keep the nominal component of the variable in the Lie group.」「We can avoid singularities for the large, nominal part by keeping it in the Lie group, but we can exploit the constraint-free, vector space character of the Lie algebra for the small, noisy part. Since the noisy part is assumed to be small, it will tend to stay away from the singularities associated with the rotation-vector parameterization.」腳註 30：「works reasonably well as long as the perturbation is small.」

Q5 順序：Q2 的陳述先出現（§7.2.3 開頭），其後 Euler 角；Q3 在 ch8 指數映射；Q4 在 ch8 最佳化與機率。

#### 6. MIT 16.485 VNAV（Carlone，Fall 2023）

出處：[第 2–3 講](https://vnav.mit.edu/material/02-03-basic3Dgeometry-notes.pdf)、[第 4–5 講](https://vnav.mit.edu/material/04-05-LieGroups-notes.pdf)。

- Q1 ✔（2–3 講 §2.3.2，p.2-7–2-8）：Euler 角有三個缺點——conventions、operations、singularities。singularities 的例子：「the following product produces the same rotation matrix for any choice of the angle $\delta$: $R=R_z(\delta)R_y(\pi/2)R_x(\alpha+\delta)$」（式 2.24），後面有逐項乘開的證明；「This singularity is also called Gimbal lock」；建議用 Peter Corke 的 `tripleangle` 互動工具。
- Q2 ✔（p.2-8）：「It is known that any 3 parameter representation cannot be free of singularities [4].」[4] = Stuelpnagel, SIAM Review 6(4):422–430, 1964（p.2-14）。§2.3.4 開頭與 p.2-12 再提一次，用來引出四元數。
- Q3 部分：§2.3.3（p.2-9）axis-angle 的缺點只有「the representation is not unique, e.g., $R(u,\theta)=R(u,\theta+2k\pi)$」與 $R(u,\theta)^{-1}=R(u,-\theta)=R(-u,\theta)$。第 4 講 §4.3（p.4-4）：「The exponential maps for SO(3) and SE(3) are surjective-only in the sense that there exist many Lie algebra elements that produce the same Lie group element.」式 4.9 的 Log 分母含 $\sin\theta$，講義沒提 $\theta=\pi$（這是我的觀察，不是講義的話）。
- Q4 ✘：第 4 講開頭只給理由「the Lie group perspective allows for a unified treatment of rotations and poses (e.g., useful later on when we discuss optimization on-manifold)」；p.4-3 說 Lie group「admit a local parametrization」，沒展開。
- Q5：Euler 角（含 Q2）→ axis-angle（Q3 的一部分）→ 四元數 → 第 4 講 Lie（Q3 的 surjective-only）。

#### 7. Cyrill Stachniss 投影片

出處：<https://www.ipb.uni-bonn.de/html/teaching/3dcs-ge-2021/stachniss/2020-3dcs-01-trans-rot-4.pdf>。影片沒看。

- Q1 ✔：投影片 28（Euler 角：用途與「Minimal representation」）、36–38（由矩陣算 Euler 角，$\cos\beta=0$ 時矩陣只剩 $\gamma-\alpha$）、39「Singularity (“Gimbal Lock”)」：「$\beta=\pm 90^\circ$ but $\alpha,\gamma$ cannot be determined」、40「Discontinuity」：「Rotation angles limited to $[0,2\pi)$ … Values at the borders … can lead to jumps in the parameters. Problematic in state estimation」、42 總結「Suboptimal for general state estimation problems」。
- Q2 ✘：沒有定理；投影片 74 的比較表把 Euler 角與 axis-angle 的 Singularities 欄標 yes。
- Q3 ✔：投影片 48：「$\theta=0\leftrightarrow R=I$: singularity」「$\theta=\pi$: sign of the axis is irrelevant」；投影片 49 小結：「Singularity for $\theta=0$」「Rotations limited to $(-\pi,\pi]$」。（公式在投影片是圖，已看圖確認。）
- Q4 ✘：投影片 26、42「Suboptimal for state estimation」，75「State estimation often relies on quaternions」，沒有小增量的講法。

#### 8. Lynch & Park《Modern Robotics》

出處：<http://hades.mech.northwestern.edu/images/7/7f/MR.pdf>（2017 May preprint）。

- Q2 ✔（無引文）：
  - §2.3（書頁 27–28，PDF p.45–46）用經緯度：「The latitude–longitude representation of a sphere is unsatisfactory if you are walking near the North Pole … where taking a very small step can result in a large change in the coordinates … the existence of singularities is a result of the fact that a sphere does not have the same topology as a plane」「The location of these singularities has nothing to do with the sphere itself … and everything to do with the chosen representation of it.」解法二選一：多張 chart，或隱式表示（「we use nine numbers, subject to six constraints … singularity-free (unlike three-parameter representations such as roll–pitch–yaw angles)」）。
  - §3.2.3.3 腳註 5（書頁 86）：「Singularities such as this are unavoidable for any three-parameter representation of rotation. Euler angles and roll–pitch–yaw angles suffer from similar singularities.」
- Q1 ✔ 但放附錄：附錄 B.1（書頁 575–577）ZYX Euler 角；「In the event that $\beta=\pm90^\circ$, there exists a one-parameter family of solutions for $\alpha$ and $\gamma$」，圖 B.3。沒有 gimbal lock 一詞。
- Q3 ✔：§3.2.3.3（書頁 86–88）：因分母 $\sin\theta$，「$[\hat\omega]$ is not well defined if $\theta$ is an integer multiple of $\pi$」；$R=I$ 時「$\hat\omega$ is undefined」；$\theta=\pi$ 時「(Note that if $\hat\omega$ is a solution, then so is $-\hat\omega$.)」；限制 $\theta\in[0,\pi]$，把 SO(3) 畫成半徑 $\pi$ 的實心球（圖 3.13）。附錄 B.3（書頁 581）：「The necessary singularity of the three-parameter representation occurs at $R=I$」，四元數可緩解。
- Q4 ✘：沒有把小增量當動機。§2.3 只說「If you can assume that the configuration never approaches a singularity of the representation, you can ignore this issue.」
- Q5：Q2 的講法在第 2 章（旋轉矩陣之前）；Q3 在 §3.2.3；Euler 角放最後的附錄。

#### 9. 3Blue1Brown 四元數

出處：[Quaternions and 3d rotation](https://www.3blue1brown.com/lessons/quaternions-and-3d-rotation)，逐字稿 <https://github.com/3b1b/captions>（`2018/quaternions-and-3d-rotation/english/transcript.txt`）。

- Q1 部分：只有兩三句：「imagine rotating an object around three easy-to-think-about axes … commonly called Euler angles … it's vulnerable to something called gimbal lock, where when two of your axes of rotation get lined up, you lose a degree of freedom. And it can also cause difficulties and ambiguities when trying to interpolate between two separate orientations.」理由是 gimbal lock 與內插。沒有例子、圖（畫面未看）。
- Q2–Q4 ✘。第一支影片（`quaternions`）講的 Hamilton 找三維數系的故事，與 Stuelpnagel 的定理不是同一件事；影片沒這樣說。

### Stuelpnagel 1964 本身

- 書目資料 ✔（Crossref 登錄的出版社資料，<https://api.crossref.org/works/10.1137/1006093>；DOI <https://doi.org/10.1137/1006093>）：John Stuelpnagel, “On the Parametrization of the Three-Dimensional Rotation Group”, *SIAM Review* 6(4), 422–430, 1964 年 10 月。與十四講 `ref.bib`、VNAV 參考文獻 [4] 一致。
- 它證明了什麼：**未驗證**。SIAM 頁面（<https://epubs.siam.org/doi/10.1137/1006093>）回 403，Crossref 沒有摘要，沒讀到原文。目前只有 Barfoot、VNAV、十四講三本書把它當成「沒有不含奇異點的三參數表示」的出處（上面引文）。「拓撲上 SO(3) 不同胚於 $\mathbb{R}^3$ 所以沒有全域三參數」是常見解釋，但本節沒有一手來源核對，視為推測。

### 對第 2 講第 4、6 節的啟示

#### 事實（多數來源怎麼做）

1. **「三參數必有奇異點」幾乎總是在 Euler 角附近或之前就說**，不是在旋轉向量之後：Barfoot（§7.2.3 一開頭）、VNAV（Euler 角一節結尾）、十四講（Euler 角段與四元數開頭）、Modern Robotics（第 2 章，旋轉矩陣之前）。引 Stuelpnagel 的是這三本：Barfoot、VNAV、十四講；Modern Robotics 與 Stachniss 沒引。
2. **說這件事的理由是為了推出「為何需要別的表示」**：Barfoot 與 Modern Robotics 推向矩陣／四元數，VNAV 與十四講推向四元數。這與提案 (a) 的位置（第 4 節結尾）相同。
3. **旋轉向量的死角在多數來源有講，但寫法不一**：$\theta=\pi$ 軸正負無關（Stachniss 投影片 48、Modern Robotics 書頁 88）；$\theta=0$ 軸無定義（Stachniss、Modern Robotics）；角度限制在 $(-\pi,\pi]$ 或 $[0,\pi]$（Barfoot、Stachniss、Modern Robotics、十四講 ch4）；$2k\pi$ 週期（VNAV、Barfoot）。**沒有任何一本**明說 Log 在 $\theta=\pi$ 不連續（那是數學上成立的推論，但不是來源的話）。
4. **十四講的旋轉向量腳註（$\theta>2\pi$ 才奇異）與其他來源不一致**，不要當依據。
5. **「名義值留在矩陣、只用三個數字表示小增量」有明確出處的只有兩個**：Barfoot §8.3.1（書頁 340）與 Solà ESKF §5.1–5.2（p.52–53）。Solà micro Lie 與十四講做同樣的事，但沒把奇異點當理由；VNAV、Stachniss、Modern Robotics、自駕 SLAM 沒講。
6. **Barfoot 的 §7.2.5 指出一個提案要小心的地方**：Euler 角在小擾動時完全可用（三個獨立參數、沒有約束）。所以「Euler 角不適合估計器」的準確說法是「不能當名義值長期存放，且接近奇異點時小轉動對應大的角度變化」，而不是「Euler 角本身不能用於估計」。Modern Robotics §2.3 的「a very small step can result in a large change in the coordinates」可以直接支撐第 4 節現有那句話。
7. 第 3 講的 $\oplus$ 與 $R\operatorname{Exp}(\boldsymbol\tau)$ 在 Solà micro Lie 與 ESKF 是同一個記法，這部分與來源一致。

#### 意見（我的建議，未經學習者測試）

- **(a) 建議加，但一句話就好**，放在第 4 節結尾，措辭用「任何只用三個數字描述 3D 旋轉的方法，在某處都會有這種卡住的地方；不是 Euler 角特有，換個序列只是把位置搬走」，可加經緯度類比（十四講與 Modern Robotics 都用）。引 Barfoot §7.2.3 與 VNAV 第 2–3 講 §2.3.2；Stuelpnagel 只放進 reference，因為我沒讀到原文。
- **(b) 建議加，但範圍要比提案窄**：第 6 節說「旋轉向量也是三個數字，所以也有這種地方」，具體舉 $\theta=\pi$（$\theta\mathbf{u}$ 與 $-\theta\mathbf{u}$ 是同一個旋轉）就夠；$\theta=0$ 的軸無定義可省，或留到第 3 講。「Log 在 $\theta=\pi$ 不連續」我建議說成「會在兩個答案之間跳」，並標明這是我的推論，來源沒這樣寫。
- **接到第 3 講的句子**最好直接對應 Barfoot §8.3.1：「大的名義旋轉留在矩陣，小的修正用三個數字（$\boldsymbol\tau$）」；這句比「因為旋轉向量也有奇異點」更完整，因為它同時回答了第 2 講第 4 節結尾那句「小步修正」。
- **不要寫**「所以 Euler 角絕對不能用在估計器」：Barfoot §7.2.5 反例，且十四講也說 2D 運動時可取 yaw。
- 這些都沒有對學習者測過。第 4 節現有「a small turn of the robot can need a large change of the angles」是對的，但它講的是「接近」奇異點的行為，而 (a) 講的是「必然存在」，兩者別混成同一個理由。
