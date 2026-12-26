# Kalman filter 與 EKF 怎麼教給初學者：各家安排調查

查詢日期：2026-12-26。只採一手來源（書、講義、投影片、論文、官方網站、作者自己的文章與原始碼）。沒能核對的標「未驗證」。

名詞一句話：
- Bayes filter（貝氏濾波器）：用「預測、再用量測修正」遞迴更新狀態的機率分布。
- KF（Kalman filter，卡爾曼濾波器）：模型是線性、雜訊是高斯時的 Bayes filter。
- EKF（extended Kalman filter，延伸卡爾曼濾波器）：非線性模型在目前估計處線性化，再套 KF。
- IEKF（iterated EKF，迭代 EKF）：更新步驟反覆在新的估計處重新線性化。注意 Barfoot 書中提醒，invariant EKF 也常縮寫成 IEKF，是另一個東西。
- ESKF（error-state Kalman filter，誤差狀態卡爾曼濾波器）：濾波器估計的是誤差，名義值另外存。
- UKF（unscented Kalman filter）：用少數代表點（sigma points）通過非線性函數，代替線性化。
- MAP（maximum a posteriori，最大後驗）：取後驗機率最高的點。
- Gauss-Newton：反覆線性化、解最小平方的最佳化方法。

## 總表

| 來源 | 起點 | 順序 | 起手例子 | MAP／最佳化觀點 | IEKF 與 Gauss-Newton |
|---|---|---|---|---|---|
| Thrun 等（作者投影片） | Bayes filter | 高斯性質 → 1D → KF → EKF → UKF | 1D 信念、地標定位 | 投影片沒有 | 投影片沒有 |
| Barfoot 第 2 版 | 批次最小平方／MAP | 批次 → smoother → KF → Bayes filter → EKF → IEKF → 其他 | 1D 雙目相機距離 | 一開始就有 | 有：IEKF 收斂到 MAP |
| Stachniss 投影片 | Bayes filter | 高斯性質 → KF → 1D 例子 → EKF | 1D、地標定位 | 只說線性高斯時等於最小平方 | 沒有 |
| MIT VNAV 公開講義 | 沒有專門的 KF 講 | MAP、最小平方 → SLAM → 一頁提到濾波 | 無 | 主軸 | 沒有 |
| Labbe（Python 書） | g-h filter 直覺 | g-h → 離散 Bayes → 高斯 → 1D KF → 多維高斯 → 多維 KF → 非線性 → UKF → EKF | 走廊裡的狗 | 沒有 | 搜尋 06、07、08、11 章沒找到 |
| bzarg（Tim Babb） | 高斯雲 | 狀態與共變異數 → 預測 → 量測 → 1D 相乘 | 森林裡的小機器人（位置＋速度） | 沒有 | 沒有 |
| kalmanfilter.net | α-β-γ filter | α-β-γ → 1D KF → 多維 KF → 非線性（要買書） | 秤金條、雷達追飛機 | 免費頁面沒看到（用最小化變異數推導） | 免費頁面沒有 |
| 高翔《自駕 SLAM》 | IMU 積分會發散 | IMU → RTK → ESKF；後面章節 IEKF | 車輛 IMU＋RTK | ch8：每次迭代是帶先驗的最小平方 | 有 |
| 高翔《十四講》後端 1 | Bayes 法則 | Bayes → Markov → KF → EKF → 討論缺點 → 圖優化 | 蒙眼走路、路標 | KF 用 MAP 推導 | EKF 約等於一次迭代 |
| Bell & Cathey 1993 | 論文 | IEKF 更新 | 摘要只說有一個例子 | 最大似然 | 本論文就在證這件事 |
| Dellaert & Kaess 2017 | 因子圖 | 消去 → 增量 → 濾波 | 鏈狀因子圖 | 主軸 | 沒講 IEKF；EKF 是 iSAM2 的特例 |

## 各來源

### 1. Thrun、Burgard、Fox《Probabilistic Robotics》第 3 章

出處：[作者網站](https://robots.stanford.edu/probabilistic-robotics/)的教學投影片 [kalman.ppt](https://robots.stanford.edu/probabilistic-robotics/ppt/kalman.ppt)。**書的內文沒有讀**（沒有找到合法的公開全文），下面是投影片的內容，書中章節的敘述方式未驗證。

- 順序：Bayes filter 複習 → 高斯與多維高斯性質 → KF 組成 → 1D 更新圖 → 線性高斯系統的動態與量測 → KF 演算法 → 預測修正循環 → 非線性系統 → EKF 線性化 → EKF 演算法 → 地標定位 → UKF → 多假設追蹤。
- 圖（依投影片標題）：1D 更新的鐘形曲線、「線性假設」與非線性函數、三張 EKF 線性化圖、定位的預測與修正步驟、估計序列與真值比較。圖的畫面細節未驗證。
- 互動圖：沒有。
- 點破的事：KF 只在線性高斯下最佳；機器人系統多半非線性；EKF 不是最佳，非線性大時會發散。
- **記號陷阱**：投影片裡 $R_t$ 是**運動**雜訊、$Q_t$ 是**量測**雜訊，和 FAST-LIO 相反。
- IEKF、MAP：投影片沒有。

### 2. Barfoot《State Estimation for Robotics》第 2 版

出處：<http://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf>。下列頁碼是書頁（PDF 頁 = 書頁 + 20）。

- 順序：§3.1 批次線性高斯估計 → §3.2 smoother → §3.3 濾波：先用 MAP 推出 KF（§3.3.2，p.72），再用 Bayes 推一次（§3.3.3）→ §4.2.2 Bayes filter（p.111）→ §4.2.3 EKF → §4.2.5 IEKF（p.119）→ §4.2.6 IEKF 是 MAP（p.120）→ §4.2.7 之後是其他傳遞分布的方法（Monte Carlo、sigma points）→ §4.3 批次最佳化。
- 起手例子：雙目相機量一個距離（1D、非線性量測）。
- 圖：Figure 3.5（p.75）用四條 1D 高斯畫舊估計、預測（變寬）、量測、新估計（變窄）；Figure 4.6 Bayes filter 資訊流；**Figure 4.7（p.121）把先驗、真實後驗、EKF、IEKF、MAP 畫在同一張 1D 圖**；Figure 4.9 切線傳遞高斯；Figure 4.17 比較批次、滑動視窗、IEKF 各自迭代哪幾個時刻。
- 互動圖：沒有。
- 點破的事：
  - 共變異數的遞迴可以和平均分開算，有時直接用穩態增益（§3.3.5，p.79）。
  - EKF 的主要問題是線性化點是估計值而非真值，可能嚴重發散、偏差或不一致（p.117）。
  - 用內部感測器讀值當輸入 $u$，會混合兩種不確定性，要記得把 $Q$ 放大（第 3 章腳註 3，p.44）。
  - 高斯通過非線性函數後不再是高斯；$y=x^2$ 的例子中線性化的平均有偏、變異數太小（§4.2.7 的 Example 4.1）。
- IEKF、Gauss-Newton、MAP：
  - IEKF 更新是 $\hat x = \check x + K\,(y - y_{op} - G(\check x - x_{op}))$（式 4.45c），$x_{op}$ 換成上一輪結果，第一輪取 $\check x$ 時就是 EKF。共變異數只要在收斂後算一次。
  - IEKF 收斂到後驗的局部最大值（mode，不是 mean）；**只限單一時刻的更新步驟**。EKF 沒迭代，和完整後驗很難扯上關係。
  - 濾波只在一個時刻迭代，Gauss-Newton 批次是整條軌跡迭代；Markov 假設在線性化之後值得懷疑（§4.3.4）。
  - 增益另有 $K = \hat P\,C^\top R^{-1}$ 與反共變異數形式 $\hat P^{-1} = \check P^{-1} + C^\top R^{-1}C$（式 3.128–3.129）。

### 3. Cyrill Stachniss（Uni Bonn）

出處：[Kalman Filter and Extended Kalman Filter 投影片](https://www.ipb.uni-bonn.de/html/teaching/photo12-2021/2021-pho2-14-ekf.pptx.pdf)（58 頁）。影片沒看，口頭講法未驗證。

- 順序：KF 是 Bayes filter（p.3–6）→ 邊際化與條件化（p.9–12）→ 線性模型（p.13–21）→「為什麼一直是高斯」（p.22–29）→ 演算法（p.32）→ 1D 例子（p.33–34）→ 假設（p.35）→ 非線性與 EKF（p.36–52）→ 定位例子（p.53–56）→ 總結（p.57）。
- 圖：p.33–34 的 1D 加權平均；p.37–38、p.46–49 線性／非線性函數與三種線性化情形（圖取自 Thrun）；p.54–56 定位橢圓，感測器雜訊變大時較相信預測。圖面只靠投影片文字與標題判讀，未目視。
- 互動圖：沒有。
- 點破的事：非線性讓分布不再高斯；EKF 在中度非線性下實務可用，不確定性大時近似誤差變大。
- MAP：p.6 只說線性高斯下結果等同最小平方。IEKF：沒有。

### 4. MIT 16.485 VNAV（Luca Carlone）

出處：[公開講義清單](https://vnav.mit.edu/lectures.html)（講次表裡沒有 Kalman filter 專講）、[第 16 講](https://vnav.mit.edu/material/16-optimizationAndEstimation-notes.pdf)、[第 24 講投影片](https://vnav.mit.edu/material/24-SLAM2-FactorGraphsAndMarginalization-slides.pdf)。

- 走法是「最佳化 → MAP／最大似然 → 非線性最小平方 → SLAM 因子圖」。
- 第 24 講 p.25 一頁比較：完整 smoothing、fixed-lag、filtering；濾波就是用 Schur complement 把所有舊狀態邊際化掉，KF／EKF 屬於這類；資訊矩陣因此通常變稠密。
- 圖、互動、IEKF：沒有相關內容。抽查了第 16、17–18、20、23、24 講的文字，未逐頁讀完整門課。

### 5. Roger Labbe《Kalman and Bayesian Filters in Python》

出處：<https://github.com/rlabbe/Kalman-and-Bayesian-Filters-in-Python>（各章 `.ipynb`）。以文字與程式碼讀取，沒有執行，圖面未目視。

- 順序：01 g-h filter → 02 離散 Bayes（走廊裡的狗）→ 03 高斯與貝氏 → 04 1D KF → 05 多維高斯 → 06 多維 KF → 07 數學 → 08 設計 → 09 非線性 → **10 UKF → 11 EKF** → 12 粒子濾波 → 13 smoothing。
- 起手例子：先用秤重建立直覺，再來是走廊裡的狗、火車。
- 圖：兩個高斯相乘；預測前後的橢圓（06 章：不加 $Q$，橢圓也被拉長、出現相關項）；05 章用傾斜橢圓和位置量測相交，說明**隱藏變數**速度如何被修正；09 章把幾十萬個取樣點丟進非線性函數看輸出直方圖；11 章曲線加切線。
- **互動圖**（Jupyter ipywidgets）：g、h 增益滑桿；離散 Bayes 走廊逐步播放；高斯的平均與變異數滑桿；兩個相乘高斯的滑桿；1D KF 逐步播放；共變異數矩陣滑桿；**$FPF^\top$ 的 $F$ 各元素滑桿**。做得好的地方：一個滑桿只對應一個符號，拖動就看到形狀變化。
- 點破的事：
  - $R$、$Q$ 不反映現實時濾波器表現很差；分別示範雜訊極大、$Q$ 設錯、初值很差。
  - 雜訊固定時 1D 的變異數與增益會收斂，可直接寫死增益（04 章 Fixed Gain Filters）。
  - 位置與速度相關，所以只量位置也能推速度；和狀態無相關、也量不到的量放進狀態只會得到無意義的值（05 章）。
  - 作者偏好 UKF，認為 EKF 難用且可能很不穩定（09 章）。這是作者的意見。
- MAP、IEKF：查到的章節沒有。

### 6. Tim Babb（bzarg）〈How a Kalman filter works, in pictures〉

出處：<https://www.bzarg.com/p/how-a-kalman-filter-works-in-pictures/>。以網頁抽取工具讀文章本文，圖的內容依該工具描述。

- 順序：森林裡的小機器人（位置＋速度、GPS 約 10 m 誤差）→ 高斯雲、相關與不相關 → 共變異數矩陣 → 預測矩陣 $F$ → 控制 $B u$ → 外部雜訊 $Q$ → 用 $H$ 把狀態投到量測空間 → 預測量測和實際讀值兩團分布重疊 → **這時才出現 1D 高斯相乘** → 完整方程與流程圖。
- 圖：相關的橢圓、點被 $F$ 搬移、橢圓因 $Q$ 變胖、狀態空間到感測器空間、兩團分布的重疊、1D 曲線乘積。
- 互動圖：沒有。
- 適用範圍：只能準確處理線性系統；非線性交給 EKF（在平均處線性化），文中沒展開。
- MAP、IEKF：沒有。

### 7. kalmanfilter.net（Alex Becker）

出處：<https://kalmanfilter.net/kalman-filter-tutorial.html> 與其連結頁。非線性部分的完整內容要買書，**沒有讀**。

- 順序：[α-β-γ filter](https://kalmanfilter.net/alphabeta.html)（秤金條、等速飛機、加速飛機）→ [1D KF](https://kalmanfilter.net/kalman1d.html)（先不加 process noise，[下一頁](https://kalmanfilter.net/kalman1d_pn.html)才加）→ [多維](https://kalmanfilter.net/kalmanmulti.html) → [非線性](https://kalmanfilter.net/nonlinearkf.html)。
- 特色：每個例子逐次列出數字（第 0 次、第 1 次……）；增益分「大」「小」兩種情形解釋；[多維增益頁](https://kalmanfilter.net/kalmanGain.html)用顏色標出 $HPH^\top$ 是「預測量測的不確定性」。
- 多維例子是車輛定位（95% 信賴橢圓）與火箭高度。
- 互動圖：抽查的頁面沒有看到滑桿。
- 點破的事：$P=(I-KH)P$ 好記但數值不穩定，捨入誤差會讓 $P$ 失去對稱（[出處](https://kalmanfilter.net/simpCovUpdate.html)）；建議用 $(I-KH)P(I-KH)^\top + KRK^\top$（Joseph form）。$q$ 太小會落後，太大會跟著量測抖。

### 8. 高翔《自動駕駛與機器人中的 SLAM 技術》第 3、8 章

出處：英文版 LaTeX [inertial-navigation.tex](https://github.com/gaoxiang12/slam-in-ad-en/blob/master/chapters/inertial-navigation.tex)、[tightly-lio.tex](https://github.com/gaoxiang12/slam-in-ad-en/blob/master/chapters/tightly-lio.tex)；程式 [src/ch3](https://github.com/gaoxiang12/slam_in_autonomous_driving/tree/master/src/ch3)。中文版未取得，中英是否一致未驗證。

- ch3 順序：IMU 量測與雜訊模型 → **只用 IMU 積分，畫面上車子很快飛出去** → 衛星定位 → ESKF 推導（預測 $P=FPF^\top+Q$、更新、併回名義值並重置）→ 程式 → 加輪速。假設讀者已會 KF，不從頭推。
- 起手例子：車輛 IMU＋RTK。圖：積分軌跡、GNSS 軌跡、ESKF 估計曲線。
- 點破的事：RTK 不好時位置快速發散、恢復後拉回；沒有處理 outlier，錯的量測會汙染狀態；ESKF 更新等於把過去的量測邊際化成目前狀態的先驗。
- ch8（IEKF）：LiDAR 配準本來就要反覆找最近點，所以濾波器也要迭代；每次迭代解一個「量測殘差＋先驗」的最小平方；$P$ 只在最後一次更新；量測維度很大時用 SMW（Sherman-Morrison-Woodbury）恆等式改寫。
- 互動圖：沒有。

### 9. 高翔《視覺 SLAM 十四講》後端 1

出處：英文版 [backend1.tex](https://github.com/gaoxiang12/slambook-en/blob/master/chapters/backend1.tex)。中文版未取得。

- 順序：狀態估計的機率觀點 → Bayes 法則（似然乘先驗）→ 分岔：Markov 假設得到濾波，保留全部歷史得到最佳化 → KF（以 MAP 推導，比較指數的二次式）→ EKF → KF／EKF 的缺點 → BA 與圖優化。
- 起手例子與圖：蒙眼走路不確定性越來越大、看到路標變小（一張橢圓沿軌跡的示意圖）。
- 點破的事：EKF 只在預測處線性化一次；強非線性時誤差大；要存整個共變異數；沒有 outlier 偵測；Markov 假設難處理迴環。
- MAP 與 Gauss-Newton：線性高斯下 KF 就是 MAP；EKF 大致相當於最佳化的一次迭代（作者腳註說嚴格說比一次好一點）。**沒有**推 IEKF。
- 記號：$R$ 是運動雜訊、$Q$ 是量測雜訊，和 FAST-LIO 相反。

### 10. Bell & Cathey 1993

出處：B. M. Bell, F. W. Cathey, "The iterated Kalman filter update as a Gauss-Newton method", IEEE TAC 38(2):294–297，DOI <https://doi.org/10.1109/9.250476>（[Crossref 書目](https://api.crossref.org/works/10.1109/9.250476)、[OpenAlex 摘要](https://api.openalex.org/works/doi:10.1109/9.250476)）。

- 只確認到摘要：IEKF 更新是用 Gauss-Newton 近似**最大似然**估計；文中例子顯示量測越準時，IEKF 更新與最大似然估計收斂行為正確，EKF 更新則否。
- 全文是付費的，未讀。作者自己的[說明頁](https://www.seanet.com/~bradbell/update.html)有機器人驗證，沒有讀取。
- 用詞：摘要說的是最大似然，不是 MAP。把先驗當成一筆資料時兩者是同一個目標函數（這是我的解讀，論文內文未驗證）。

### 11. Dellaert & Kaess《Factor Graphs for Robot Perception》§5.3

出處：<https://www.cs.cmu.edu/~kaess/pub/Dellaert17fnt.pdf>。

- §5.3：KF 與 smoother 是「增量更新一個線性系統」的特例。在鏈狀因子圖上，加量測、消去、邊際化；KF 就是 fixed-lag 長度為 1（約 p.71）。
- 點破的事：**直接把舊 pose 從因子圖刪掉不等於邊際化**，會丟掉過去量測的資訊。
- §5.4：EKF 可看成 iSAM2 在 Bayes tree 退化成鏈時的特例（約 p.79）。
- 圖：鏈狀因子圖逐步消去（Figure 5.4）。互動圖：沒有。

### 12. 對第 16 講直接有用：FAST-LIO

出處：<https://arxiv.org/abs/2010.08196> §III-C.4。

- 先寫 MAP 目標 $\min \|x_k \boxminus \hat x_k\|^2_{P^{-1}} + \sum_j \|z_j + H_j \tilde x\|^2_{R_j^{-1}}$（式 17），再得到迭代更新（式 18）：除了 $-Kz$，還有一項 $-(I-KH)J^{-1}(\hat x^\kappa \boxminus \hat x)$，把估計拉回預測值。
- 量測上千個、狀態只有 18 維，所以改用 $K = (H^\top R^{-1}H + P^{-1})^{-1}H^\top R^{-1}$（式 20），和 $PH^\top(HPH^\top+R)^{-1}$ 等價。
- 向量狀態時 $J=I$，式 18 和 Barfoot 式 4.45c 是同一件事（我的代數比對）。

### 互動圖參考（非教科書）

- [Alec Vercruysse 的融合視覺化](https://alecvercruysse.github.io/tools/sensor-fusion/visualize.html)：**直接拖兩個 2D 信賴橢圓的中心**、用滑桿改不確定性，即時看融合結果；附 covariance intersection 對照，提醒 KF 假設兩個來源不相關。只讀頁面文字，未操作。
- [Dan McCreary 的 KF MicroSim](https://dmccreary.github.io/linear-algebra/sims/kalman-filter/main.html)：原始碼中有 $Q$、$R$ 滑桿、Step／Run／Reset、顯示真值的勾選框。未操作。
- Labbe 的 notebook 滑桿見第 5 節。

## 來源之間的差異與矛盾

1. **$Q$、$R$ 對調**：Thrun 投影片與《十四講》用 $R$ 表示運動雜訊、$Q$ 表示量測雜訊；Barfoot、Labbe、kalmanfilter.net、FAST-LIO 用 $Q$ 表示運動雜訊、$R$ 表示量測雜訊。
2. **EKF 算不算 MAP**：《十四講》說非線性系統中它是「單次線性化下」的 MAP；Barfoot 說沒迭代的 EKF 可能離後驗的局部最大值很遠。兩者可並存（前者指線性化後那個問題的 MAP），但講義不能直接寫「EKF 是 MAP」。
3. **EKF 和 UKF 誰先教**：Thrun、Barfoot 先 EKF；Labbe 先 UKF，理由是他認為 EKF 較難。
4. **$P=(I-KH)P$**：多數教材直接用；kalmanfilter.net 警告數值不穩定。數學上相等，差在浮點誤差。
5. **最大似然／MAP**：Bell & Cathey 摘要用最大似然，Barfoot 用 MAP，見第 10 節。

## 對第 9 講故事線的建議

以下是建議（意見），沒有對學習者測試過。

### 必改：第 5 步的量測例子

草案的狀態沒有旋轉。**到一面平牆的距離是位置的線性函數**（$h(p) = n^\top p - d$），Jacobian 是常數，沒有切線偏差可看（這是我的數學判斷，不需要來源）。改成非線性的量測：

- 到走廊上一根**柱子或反光標記**的距離 $h(p)=\|p-m\|$。Labbe 11 章的雷達斜距、Thrun／Stachniss 的地標定位是同一類。
- 或一開始就用 1D：感測器在牆上高處，量斜距 $\sqrt{x^2+h^2}$。

可順手埋一句：FAST-LIO 的點到平面殘差，非線性主要來自旋轉（推測，第 16 講前用它的式 12、14 核對）。

### 順序

草案的大順序（直覺 → 1D → 預測 → 更新 → EKF → MAP → 整體）和 Thrun、Stachniss、Labbe、高翔一致，不用重排。調整：

1. 第 1 步後面先放「**只用 IMU 推算的軌跡飛出走廊**」的動畫。高翔 ch3 就是先讓讀者看到發散。
2. Bayes filter 只需要一張「預測、修正」的循環圖和兩個詞（先驗、似然），不寫積分式。Thrun、Stachniss、十四講都從它起步，Barfoot 指出它除線性高斯外無法直接實作。
3. 第 6 步拆成兩小步：先在**線性**情形說「KF 更新剛好是這個最小化的解」（Barfoot §3.3.2），再到非線性說「解一次 = EKF，反覆解 = IEKF」。這樣不會讓人以為 EKF 就是 MAP。

### 值得借的圖和例子

| 借什麼 | 來源 | 用在 |
|---|---|---|
| 舊估計、預測、量測、新估計四條鐘形曲線，切換鈕逐步出現 | Barfoot Figure 3.5 | 第 2 步 |
| 一個滑桿只管一個符號（$F$ 的 $\Delta t$、$Q$、$R$） | Labbe 06 章 | 第 3、4 步 |
| 不加 $Q$ 時橢圓也會被拉斜，再加 $Q$ 變胖，分成兩個動作 | Labbe 06 章、bzarg | 第 3 步 |
| 位置量測畫成一條直帶（很扁長的分布），切過斜橢圓，交集同時把速度收窄 | Labbe 05 章 | 第 4 步，這是「量位置也修正速度」最清楚的畫法 |
| 可直接拖量測的橢圓／帶子看估計跟著走 | Vercruysse 工具 | 第 4 步（拖比滑桿直覺） |
| 狀態空間和量測空間並排，$HPH^\top$ 是「預期會量到的範圍」 | bzarg、kalmanfilter.net | 第 4 步解釋 $K$ |
| 取樣點通過曲線後歪掉，和切線算出的高斯疊在一起 | Labbe 09 章、Barfoot Figure 4.9 | 第 5 步 |
| **先驗、真實後驗、EKF、IEKF、MAP 同一張 1D 圖**，加「迭代一次」按鈕 | Barfoot Figure 4.7 | 第 6 步，全講最值得做的互動 |
| 鏈狀圖逐步把舊節點收掉，對比「直接刪掉」 | Dellaert §5.3 | 第 6 步最後 |

### 草案漏掉、第 16 講會用到的

1. **$F_w Q F_w^\top$**：草案只有 $+Q$。用加速度雜訊當例子：$F_w=[\Delta t^2/2,\ \Delta t]^\top$，一維雜訊也會同時影響位置和速度（Barfoot 式 4.25b；kalmanfilter.net 的離散雜訊模型）。
2. **IMU 當輸入 $u$** 時，它的雜訊要算進 $Q$（Barfoot p.44 腳註）。
3. **更新的三個式子要完整**：innovation $z-h(\check x)$、$S=HPH^\top+R$、$P=(I-KH)P$。草案沒寫 $P$ 的更新。
4. **迭代更新的式子**：$x^{\kappa+1} = \check x + K\,(z - h(x^\kappa) - H(\check x - x^\kappa))$，$H$ 在 $x^\kappa$ 取。多出的項是初學者最容易漏的（寫成只用 $z-h(x^\kappa)$ 是錯的）。$P$ 收斂後才更新一次（Barfoot、高翔 ch8、FAST-LIO 一致）。
5. **另一種增益** $K=(H^\top R^{-1}H+P^{-1})^{-1}H^\top R^{-1}$：FAST-LIO 靠它處理上千個量測。第 6 步的最小平方解剛好就是它，順手寫出，第 16 講就不用從頭解釋。
6. **記號提醒**：本課 $Q$ 是運動雜訊、$R$ 是量測雜訊；有些書相反。

### 該點破的誤解

- $K$ 不是常數，是由 $P$、$R$ 算出來的；雜訊固定的線性系統它會收斂到穩定值（Labbe 04 章、Barfoot §3.3.5）。
- 線性 KF 的 $P$ 不看量測值就能算（Barfoot §3.3.5）。所以**量測和預測差很遠時 $P$ 照樣變小**。EKF 的 $H$ 跟著估計走，就不完全如此（推論）。
- 相乘的是兩個**機率密度**，不是兩個隨機變數。
- EKF 在估計值線性化，不是在真值；離真值遠就會偏或發散，而且 $P$ 可能仍然很小（Barfoot p.117）。第 5 步放一個「初值故意給很差」的切換。
- IEKF 找到的是 mode，不是 mean，而且只迭代最新一刻（Barfoot p.120–121）。
- 濾波器沒有內建 outlier 防護（十四講、高翔 ch3）。一句話就好，指向後面的講次。

### 可以刪或延後

- $Bu$ 的 $B$ 矩陣推導：寫出 $x=Fx+Bu$ 即可。
- UKF、粒子濾波、smoother：第 16 講用不到，一行帶過。
- Bayes filter 的積分推導、KF 的矩陣求逆推導：放摺疊區或連到 Barfoot。
- Joseph form、可觀測性、Markov 假設的批評：各一句或不提。
- ESKF 與旋轉上的 $\boxplus$、$J$：留到第 16 講。

## 未驗證清單

- 《Probabilistic Robotics》書的內文與圖（只讀作者投影片）。
- Stachniss 影片；投影片的圖面沒有目視。
- Labbe、十四講、自駕 SLAM 只讀原始檔文字與程式碼，沒有執行或看圖。
- 高翔兩本書的中文版。
- Bell & Cathey 全文。
- kalmanfilter.net 付費的非線性章節與書。
- bzarg 的圖依網頁抽取工具的描述，沒有目視。
- 三個互動網頁沒有實際操作。
- VNAV 只抽查部分講義；MIT 校內版投影片看不到。
- 「哪種講法學生比較懂」：沒有任何來源提供實測。
