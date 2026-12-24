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
