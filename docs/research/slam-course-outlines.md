# 現有 SLAM／LiDAR SLAM 課程與教科書的章節順序

查詢日期：2026-12-24。只採官方課程頁、作者或出版社的目錄、官方 GitHub；例外都有註明。「未列」表示查到的大綱標題裡沒有，不代表內文完全沒提。章節名稱有縮寫、翻譯。

項目代號：(a) 李群 SO(3)/SE(3)、(b) 最小平方／Gauss-Newton、(c) Kalman filter 家族、(d) IMU／預積分、(e) 點雲對齊 ICP/NDT、(f) 因子圖／後端／回環、(g) 具體系統。

## 一覽

| 來源 | 年 | LiDAR 比重 | 編排方式 |
|---|---|---|---|
| 高翔《自動駕駛與機器人中的 SLAM 技術》 | 2023 | 高 | 理論與實作交錯，由簡到繁，不照年份 |
| 高翔《視覺 SLAM 十四講》英文版 | 2021（英譯） | 無 | 理論 → 技術模組 → 實作系統 |
| Barfoot《State Estimation for Robotics》第 2 版 | 2024 | 低 | 純理論 → 應用問題 |
| SLAM Handbook | 2026 編譯版 | 一章 | 理論 → 依感測器 → 前沿 |
| Thrun 等《Probabilistic Robotics》 | 2005 | 2D 測距 | 濾波理論 → 定位／建圖 → 規劃 |
| Stachniss Robot Mapping | 2013/14 | 2D | 依方法家族：濾波 → 粒子 → 最小平方 |
| Stachniss MSR2 | 2021 | ICP | 最小平方 → ICP → pose graph → 視覺 |
| MIT 16.485 VNAV | 2018–2022 教材、2020 OCW | 少 | 幾何 → 控制 → 視覺 → 估計 → SLAM |
| 深藍《激光SLAM理論與實踐》（付費） | 第十期 2023 | 高（偏 2D） | 依系統流程，最後 3D |
| 深藍《自動駕駛與機器人中的SLAM技術》（付費） | 2025-02 | 高 | 同高翔的書 |
| 深藍《多傳感器融合定位》（付費） | 標籤 202502 | 高 | 先 LiDAR 里程計，再 IMU、濾波、圖優化 |
| 南科大 EEE5346 移動機器人自主導航 | 未標 | 中 | 概論 → 里程計 → 濾波 → 優化 → 視覺 → 回環 |

查到的來源**沒有一個照年份或歷史編排**。

## 1. 高翔《自動駕駛與機器人中的 SLAM 技術》（SAD）

高翔；電子工業出版社；2023。[官方程式庫與章節](https://github.com/gaoxiang12/slam_in_autonomous_driving)、[官方英譯原始碼（小節標題取自此）](https://github.com/gaoxiang12/slam-in-ad-en)

1. 概述
2. 數學基礎：幾何、運動學、Kalman filter、李群
3. ESKF、慣性導航、衛星導航、組合導航
4. 預積分、圖優化、以預積分做組合導航
5. 點雲基礎、最近鄰結構（K-d tree、體素、八叉樹）、直線與平面擬合
6. 2D LiDAR 建圖：scan matching、likelihood field、子地圖、回環、pose graph
7. 3D LiDAR：ICP 與變體、NDT、NDT 與類 LOAM 里程計、鬆耦合 LIO
8. 緊耦合 LIO：IEKF 版與預積分版
9. 離線建圖：前端、後端、批次回環、地圖匯出
10. 融合定位（EKF）

定位：(a) 第 2 章 (b) 第 2 章，第 6 章手寫 Gauss-Newton (c) 第 2 章 KF、第 3 章 ESKF、第 8 章 IEKF (d) 第 3、4 章 (e) 第 6、7 章，**在 IMU 之後** (f) 第 4、6、9 章 (g) 第 7 章類 LOAM；章節標題不以 FAST-LIO、LIO-SAM 命名（英譯第 7–9 章原始碼搜不到「FAST-LIO」字樣）。理論與實作交錯。

## 2. 高翔《視覺 SLAM 十四講》英文版

Xiang Gao、Tao Zhang 等；2021 年 6 月版 PDF。[官方 repo 與 PDF](https://github.com/gaoxiang12/slambook-en)

1. SLAM 導論；2. 3D 剛體運動；3. 李群與李代數；4. 相機與影像；5. 非線性優化；6–7. 視覺里程計（含 ICP）；8. 濾波與優化 I（KF、EKF、BA）；9. 濾波與優化 II（滑動窗口、pose graph）；10. 回環偵測；11. 稠密重建；12. 雙目 VO 實作；13. 開源系統與展望

定位：(a) 第 2–3 章 (b) 第 5 章 (c) 第 8 章，在最小平方之後，只到 KF/EKF (d) 章節未列 (e) 6.9 節 3D-3D ICP (f) 第 8–10 章 (g) 第 13 章。理論在前。

差異：英文版目錄是 13 章，與中文書名「十四講」對不上；中文版目錄本次沒有核對。

## 3. Barfoot《State Estimation for Robotics》第 2 版

Timothy D. Barfoot（多倫多大學）；Cambridge University Press；2024。[出版社目錄 PDF](https://assets.cambridge.org/97810092/99893/toc/9781009299893_toc.pdf)、[作者提供的 PDF](http://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf)（本次下載到 2026-09-02 編譯稿，頁碼與出版版不同）

- 第一部分估計方法：2 機率；3 線性高斯（batch → smoother → filter，含 KF）；4 非線性（Bayes filter、EKF、iterated EKF、粒子與 sigma-point、batch 最佳化）；5 偏差、資料關聯、離群值；6 變分推論
- 第二部分三維：7 三維幾何；8 矩陣李群
- 第三部分應用：9 點雲對齊、點雲追蹤、pose graph、慣性導航（含預積分 9.4.8）；10 BA 與 SLAM；11 連續時間
- 附錄含 Invariant EKF（C.4）

定位：(a) 第 7–8 章，**在估計理論之後** (b) 3.1、4.3 (c) 3.3、4.2；IEKF 是 MAP 估計（4.2.6）；章節未列 ESKF (d) 9.4 (e) 9.1–9.2（點雲對齊；章節未列 NDT） (f) 9.3、10；章節未列回環偵測 (g) 無。純理論。

## 4. SLAM Handbook

Carlone、Kim、Barfoot、Cremers、Dellaert 主編；Cambridge University Press。[官方 repo](https://github.com/SLAM-Handbook-contributors/slam-handbook-public-release)、[PDF（2026-04-21 編譯）](https://github.com/SLAM-Handbook-contributors/slam-handbook-public-release/blob/main/main.pdf)、[官方專案頁](https://asrl.utias.utoronto.ca/~tdb/slam/)

年份不一致：專案頁的 BibTeX 寫 2025 並說「預計 2026 年初出版」，repo 的章節 BibTeX 寫 2026。紙本是否已上市未確認。

- Part I 基礎：序章（SLAM 是什麼、系統解剖）；1 因子圖（MAP → 最小平方 → Gauss-Newton → 稀疏性、增量）；2 流形上最佳化、連續時間軌跡；3 離群值與穩健性；4 可微分優化；5 稠密地圖表示；6 可證最佳解
- Part II 實務：序章（前端、因子圖、評估）；7 視覺；8 **LiDAR**（8.2 里程計、8.3 place recognition、8.4 SLAM 與 pose graph）；9 radar；10 event；11 慣性里程計（預積分、可觀測性）；12 足式里程計
- Part III：深度學習、NeRF／3DGS、動態場景、語意、空間 AI

定位：(a) 2.1 (b) 1.2–1.4 (c) 目錄未列，內文以歷史背景與比較提到 EKF (d) 11.2 (e) 8.2.1 (f) 第 1、3 章、8.3–8.4 (g) 第 8 章依方法分類，提到 LOAM、KISS-ICP、Point-LIO。理論在前，**以因子圖開場**。

## 5. Thrun、Burgard、Fox《Probabilistic Robotics》

MIT Press；2005。[出版社頁面](https://mitpress.mit.edu/9780262201629/probabilistic-robotics/)、[出版社第 1 章樣章](http://mitp-content-server.mit.edu:18180/books/content/sectbyfn?collid=books_pres_0&id=5586&fn=9780262201629_sch_0001.pdf)、章節名稱取自 [Google Books 目錄](https://books.google.com/books?id=2Zn6AQAAQBAJ)

限制：出版社頁面直接抓取回 403（改看 Internet Archive 存檔，上面沒有目錄），章節清單是 Google Books 的，不是出版社或作者的一手目錄，可能缺章、章名被截短。

導論；遞迴狀態估計；Gaussian filters；非參數濾波；運動模型；感知模型；定位（Markov／Gaussian）；Grid／Monte Carlo 定位；occupancy grid；SLAM；GraphSLAM；SEIF；FastSLAM；MDP；POMDP；近似 POMDP；探索

定位：(a) 未列 (b) 目錄未列，位置推測在 GraphSLAM 章 (c) 第 3 章起，全書主軸 (d) 未列 (e) 目錄未列 (f) GraphSLAM 章 (g) 依演算法家族。理論在前。

## 6. Stachniss（波昂大學）

### Robot Mapping 2013/14

[課程頁](https://www.ipb.uni-bonn.de/robot-mapping/)、[官方播放清單](https://www.youtube.com/playlist?list=PLgnQpQtFTOGQrZ4O5QzbIHgl3b1JHimN_)（課程頁沒列講次，以下取自清單標題）

00 課程介紹；01 導論；02 齊次座標；03 Bayes filter；04 EKF；05 EKF SLAM；06 UKF；07 EIF；08 SEIF（兩部）；09 KF 小結；10 grid map；11 粒子濾波；12 FastSLAM；13 grid-based RBPF；14 最小平方；15 最小平方 SLAM；16 再論最小平方 SLAM；17 含 landmark；18 穩健最小平方；20 SLAM 前端；21 總結（清單中沒有 19）

定位：(a) 未列 (b) 14–18 (c) 03–09，最前面 (d) 未列 (e) 標題未列 (f) 15–18、20 (g) 依方法家族（EKF-SLAM、FastSLAM、graph）。理論。

### Mobile Sensing and Robotics 2（2021）

[課程頁](https://www.ipb.uni-bonn.de/msr2-2021/)（部分影片標 Spring 2020）

週 1 SLAM 導論；週 2–3 最小平方、ICP（SVD → 未知對應 → 非線性最小平方）；週 4–6 pose graph、階層 pose graph、landmark、BA、穩健最小平方；週 7–14 相機、特徵、RANSAC、校正、P3P、本質矩陣、8 點法

定位：(a) 未列 (b) 週 2 (c) 本課未列 (d) 未列 (e) 週 2–3 (f) 週 4–6 (g) 無。理論。

## 7. MIT 16.485 VNAV

Luca Carlone 等。[講次表](https://vnav.mit.edu/lectures.html)（頁面版權 2018–2022，沒標學期）、[OCW 2020 秋季行事曆](https://ocw.mit.edu/courses/16-485-visual-navigation-for-autonomous-vehicles-vnav-fall-2020/pages/calendar/)

講次表：1 導論；2–3 3D 幾何；4–5 李群；6–10 四旋翼模型、控制、軌跡最佳化；11–15 成像、特徵、雙視幾何、RANSAC；16–19 最佳化與估計理論、流形上最佳化；20 VO／VIO；21–22 place recognition、BoW；23–24 SLAM 稀疏性、因子圖與邊緣化；25–33 相機以外、稠密重建、研究方向、穩健估計、3D 深度學習

定位：(a) 第 4–5 講，很早 (b) 第 16–19 講 (c) 標題未列 (d) 第 20 講 VIO（標題未列預積分） (e) 標題未列 (f) 第 21–24 講 (g) 無。理論。

差異：OCW 2020 是 13 個單元（3D 幾何 → 控制 → 軌跡 → 2D 視覺 → 雙視幾何 → VO → place recognition → SLAM／VIO → 進階），與官網講次表的切法不同。

## 8. 深藍學院（付費）

### 《激光SLAM理論與實踐》第十期（2023，¥799）

[課程頁](https://www.shenlanxueyuan.com/course/523)（頁面未標講師；另有 [487](https://www.shenlanxueyuan.com/course/487)、[193](https://www.shenlanxueyuan.com/course/193) 等舊期，內容略有不同）

1 簡介、位姿變換；2 里程計模型與標定；3 雷達模型與運動畸變去除；4 ICP、PL-ICP、NICP、IMLS-ICP；5 高斯牛頓、NDT、分支定界；6 pose graph、回環、非線性最小平方；7 柵格與 TSDF 建圖；8 Cartographer；9 lifelong mapping；10 3D 激光 SLAM（ALOAM）

定位：(a) 章節未列李群 (b) 第 5–6 章 (c) 未列 (d) 未列 (e) 第 4–5 章 (f) 第 6、9 章 (g) Cartographer、ALOAM。依系統流程。

### 《自動駕駛與機器人中的SLAM技術》（高翔，2025-02，¥899）

[課程頁](https://www.shenlanxueyuan.com/course/650)

1 概述、數學回顧；2 IMU、GNSS、ESKF 組合導航；3 預積分；4 點雲處理、KNN、擬合；5 2D SLAM；6 3D：ICP、NDT、LO、鬆耦合 LIO；7 緊耦合 LIO（IEKF、預積分）；8 離線建圖與在線定位

定位同第 1 節的書。

### 《多傳感器融合定位》（任乾，頁面標籤 202502，¥999）

[課程頁](https://www.shenlanxueyuan.com/course/375)

1 概述；2 LiDAR 里程計 I（ICP、NDT、去畸變）；3 里程計 II（線面特徵、開源里程計）；4 點雲建圖與定位（回環、後端、LeGO-LOAM）；5 IMU 誤差與標定；6 三維運動、慣導解算；7–8 濾波融合；9 圖優化建圖（預積分、LIO-SAM）；10 圖優化定位（邊緣化、LIO-mapping）；11 時空標定

定位：(a) 第 6 章的三維運動（章節未列李群） (b) 第 2–3 章的優化式位姿估計 (c) 第 7–8 章 (d) 第 5–6、9 章 (e) 第 2 章，**最前面** (f) 第 4、9–10 章 (g) LeGO-LOAM、LIO-SAM、LIO-mapping，掛在對應的理論章裡。

## 9. 南方科技大學 EEE5346 移動機器人自主導航

授課 Zhang Hong；大綱未標學年。[官方大綱 PDF（南科大鏡像站）](https://mirrors.sustech.edu.cn/courses/syllabus/EEE5346.pdf)

1 導論；2 座標系、變換、運動學；3 感測器（LiDAR、相機、IMU）；4 里程計（輪式、視覺、LiDAR）；5 濾波式 SLAM；6 優化式 SLAM；7 電腦視覺；8 視覺 SLAM；9 place recognition 與回環；10 進階

定位：(a) 第 2 節（未列李群） (b)(f) 第 6、9 節 (c) 第 5 節 (d) 第 3 節 (e) 第 4 節 (g) 未列。理論。

## 沒找到或沒查證的

- 沒找到任何一門大學正式課程是專講 LiDAR SLAM 的（只做了幾次網路搜尋，不代表不存在）。
- Toronto ROB521 只找到 CliffsNotes 轉載的大綱，不採用。
- Thrun 一書的目錄沒有一手來源（見第 5 節）。
- 十四講中文版目錄沒核對。
- 深藍課程頁是經網頁擷取工具讀的摘要，沒有逐字比對；價格與期數以官網為準。
- SAD 中文紙本的小節目錄沒核對，小節資訊來自官方英譯。

## 對我們的啟示

我們的規劃（[lidar-slam-course.md](../lidar-slam-course.md)）：第一部分 1 SLAM 在解什麼 → 2 SO(3) → 3 SE(3)／流形 → 4 MAP／Gauss-Newton → 5 ICP／NDT → 6 Bayes／KF／EKF → 7 ESKF／IEKF → 8 IMU → 9 前後端／因子圖／回環；第二部分照年份講系統，最後把 pose graph 接上 FAST-LIO2。

### 順序的差異（事實）

| 主題 | 我們 | 別人 |
|---|---|---|
| 李群 | 第 2–3 講，最前面 | 十四講、SAD、VNAV 一樣在前；Barfoot 放在估計理論之後；Handbook 放第 2 章（因子圖之後） |
| 最小平方 vs Kalman | 最小平方（4）先於 KF（6） | 十四講、Barfoot（batch 先）、Handbook 一致；Thrun、Stachniss 2013、SAD（第 2 章先 KF）是濾波先 |
| ICP／NDT | 第 5 講，在 KF、IMU 之前 | Stachniss MSR2、深藍兩門（激光SLAM、多傳感器）一致；SAD 放在 ESKF、預積分之後 |
| IMU | 第 8 講，在 ESKF 之後 | SAD 把 IMU 運動學和 ESKF 放同一章（先 IMU 再濾波推導）；多傳感器課是 IMU → 濾波 |
| 因子圖 | 第 9 講，理論最後 | Handbook 第 1 章就講；SAD 第 4 章 |
| 系統編排 | 照發表年份 | 查到的來源都不是照年份 |

### 別人教、我們大綱沒寫的

| 主題 | 誰教 |
|---|---|
| 運動畸變去除（deskew） | Handbook 8.2.2、深藍激光SLAM 第 3 章、多傳感器第 2 章 |
| 最近鄰資料結構（K-d tree、體素） | SAD 第 5 章 |
| place recognition（回環怎麼偵測） | Handbook 8.3、VNAV、十四講第 10 章（視覺） |
| 離群值與穩健核函數 | Handbook 第 3 章、Barfoot 第 5 章、Stachniss 兩門、VNAV |
| 已知地圖定位 | SAD 第 10 章、深藍兩門 |
| 評估指標與資料集 | Handbook II.3 |
| 外參與時間標定 | 多傳感器第 11 章 |
| 2D SLAM、粒子濾波、EKF-SLAM（我們刻意不教） | SAD 第 6 章、Thrun、Stachniss 2013 |

### 意見（以下是判斷，不是查到的事實）

- 理論順序不必大改：李群在前、最小平方先於 Kalman、ICP 早講，都各有主流來源這樣排。
- IMU 建議考慮移到 ESKF 之前，或併進第 7 講開頭：ESKF 的預測步驟就是 IMU 運動學，先講濾波讀者沒有具體例子。預積分可留到第 12 講 LIO-SAM。
- 最值得補的三項，各一節即可、不用另開講：deskew（第 8 或 10 講）、最近鄰搜尋（第 5 講，否則第 14、15 講的 ikd-Tree、iVox 沒有鋪墊）、回環偵測（第 9 講或第 18 講，否則只會「接上 pose graph」卻不知道邊從哪來）。
- 穩健核函數可併進第 4 講。
- 照年份講系統是我們和這些來源最不同的地方，可當特色；缺點是讀者看不到分類（特徵法／直接法、濾波／圖優化、鬆／緊耦合）。建議第二部分開頭或結尾放一張分類表（Handbook 第 8 章就是按方法分類）。

## 各大學 SLAM 課的指定教材

查詢日期：2026-12-25。目的：用「幾門大學課程的官方頁面列了哪本書」來判斷哪些 SLAM／狀態估計教科書最常被指定。

### 方法與限制

- 只計各課自己的官方頁面（學校、講師、官方課程 repo）。搜尋引擎與部落格只用來找線索，沒有一門是靠二手摘要計入。
- 「必修／推薦」照頁面原文標籤。頁面只寫「Textbook」「will use」「draw heavily on」而沒分必修或推薦的，標「未標」。頁面寫「no textbook required」但列了參考書的，歸入「推薦／選讀」。
- 樣本是用英文搜尋加手動挑選找到的，不是隨機抽樣，中文與亞洲課程明顯偏少（見「沒找到或沒查證的」）。n 很小（有列書的 16 門），數字只能看趨勢，不能當統計。
- 統計只算學期在 2018 年以後的課；2018 前的 3 門另列，不進 tally。
- 同一門課的多個學期只算 1 門（UCSD ECE276A、Toronto CSC477）。
- 「頁面沒列書」不等於課堂沒用書：Bonn、Freiburg 等頁面把教材放在 ILIAS 或投影片，我看不到。
- LiDAR 欄：「有」＝頁面明列 LiDAR／雷射測距／點雲配準；「無」＝頁面有查但沒提；「—」＝頁面沒有足夠細節判斷。

### 1. 課程表

縮寫：PR＝Thrun、Burgard、Fox《Probabilistic Robotics》；SER＝Barfoot《State Estimation for Robotics》；AMR＝Siegwart、Nourbakhsh、Scaramuzza《Introduction to Autonomous Mobile Robots》；Ma＝Ma、Košecká、Soatto、Sastry《An Invitation to 3-D Vision》。

類型：S＝SLAM／建圖專門、E＝狀態估計、G＝一般（移動）機器人，含 SLAM 單元。

#### 有列書的課（16 門，進 tally）

| 學校、課號與名稱 | 學期 | 講師 | 類型 | 書與標示 | LiDAR | 來源 |
|---|---|---|---|---|---|---|
| UCSD ECE 276A Sensing & Estimation in Robotics | Winter 2022、Winter 2026 | Nikolay Atanasov | E | 「no reference is strictly required」，推薦：SER、PR、Ma、Särkkä《Bayesian Filtering and Smoothing》 | 有（Project 2 用 LiDAR 做 particle-filter SLAM／occupancy grid） | [2026](https://natanaso.github.io/ece276a/)、[2022](https://natanaso.github.io/ece276a2022) |
| Michigan ROB 530 / EECS 568 Mobile Robotics | Winter 2022 | 頁面未署名 | G（偏估計） | 「We will use the combination of the following two books」：PR、SER。頁面沒分必修或推薦，**未標** | 無（頁面沒提 LiDAR、ICP；HW7 是 SLAM） | [官方 repo](https://github.com/UMich-CURLY-teaching/UMich-ROB-530-public) |
| Penn ESE 650 Learning in Robotics | Spring 2022 | 頁面未署名 | G | Resources 頁分「primary references」與「advanced」，未標必修或推薦。primary：PR、SER、LaValle《Planning Algorithms》、Sutton & Barto、d2l.ai、AIMA；advanced：Bishop PRML、Ma、Bertsekas、Åström & Murray、Hespanha、Chirikjian | — | [Resources](https://sites.google.com/seas.upenn.edu/ese650spr2022/resources) |
| Georgia Tech AE 8803 Advanced Mobile Robotics | Fall 2026 | Lu Gan | G（含 SLAM） | 「Textbook」欄列三項，未分必修：Thrun 2002《Probabilistic robotics》CACM 短文（不是那本書）、SLAM Handbook、Dellaert & Roy〈Introduction to Robotics and Perception〉（roboticsbook.org）。**未標** | 有（2D scan matching、3D point cloud registration） | [syllabus PDF](https://syllabus.gatech.edu/sites/default/files/2026-04/Fall-2026-AE-8803-Gan-Advanced-Mobile-Robotics-Syllabus.pdf) |
| Georgia Tech ECE 4804 Autonomous Mobile Robots | Spring 2024 | Mick West | G（含 SLAM、FastSLAM、GTSAM） | 標題「Textbook (optional)」下列 PR、AMR、Correll《Introduction to Autonomous Robots》；其中 AMR 後面註記「(required)」，Correll 註記「(optional)」。**頁面自相矛盾**：AMR 視為必修（有疑義），其餘選讀 | 有（封面圖有 LiDAR；大綱列 Time of flight、Point clouds） | [syllabus PDF](https://specialtopics.ece.gatech.edu/files/2023/11/2024spring-ECE4804-Syllabus-Autonomous-Mobile-Robots.pdf) |
| UTEP MECH 4395/5395 State Estimation for Robotics and Autonomous Systems | Spring 2022 | John Bird | E | 「No textbooks are required」，內容「draw heavily on」：Simon《Optimal State Estimation》、SER、PR、Bishop PRML。進度表引用 SER §2.1 | 無（沒有 SLAM、LiDAR；到 Kalman／particle／ensemble filter） | [syllabus 列印版（2022-01-27）](https://digitalmeasures.utep.edu/ai/jjbird/schteach/Syllabus%20%20State%20Estimation%20for%20Robotics%20and%20Autonomous%20Systems-2.pdf)；原頁網址為 bird-group.github.io/estimation-course/syllabus/（我沒有直接開線上版） |
| UIUC CS 598 SHW Advanced Topics in Robot Perception | Fall 2021 | Shenlong Wang | S／G | 「We will not follow a specific textbook, but here are some recommended books」：PR、Szeliski《Computer Vision》2nd ed.、SER、Dellaert & Kaess《Factor Graphs for Robot Perception》、Goodfellow《Deep Learning》、Hauser《Robotic Systems》 | —（logistics 頁沒寫；課程頁寫 SLAM） | [logistics](https://shenlong.web.illinois.edu/teaching/cs598fall21/logistics/) |
| UIUC CS 498 Machine Perception | Spring 2023 | Shenlong Wang | G（含 SLAM） | 進度表引用：PR（ch. 2–4, 9）、Szeliski、SER（§6）、Goodfellow。未指定教科書，**未標** | 有（Lecture 13「RGBD and LiDAR SLAM」） | [lectures](https://courses.grainger.illinois.edu/cs498mp3/sp2023/lectures) |
| MIT 16.485 Visual Navigation for Autonomous Vehicles (VNAV) | Fall 2020（OCW） | Luca Carlone 等 | S／G | 「There is no required textbook. The following are recommended」：SER、Ma | 無 | [OCW syllabus](https://ocw.mit.edu/courses/16-485-visual-navigation-for-autonomous-vehicles-vnav-fall-2020/pages/syllabus/) |
| Toronto CSC 477 Introduction to Mobile Robotics | Fall 2019、Fall 2020 | Florian Shkurti | G（含 GraphSLAM、EKF-SLAM、FastSLAM） | 「Recommended, but optional, textbooks」：PR、LaValle、Corke《Robotics, Vision, and Control》、Dudek & Jenkin《Computational Principles of Mobile Robotics》2nd、SER、Särkkä、AMR、Prince《Computer Vision: Models, Learning, and Inference》（ch. 2、4） | 有（2019：Lecture 6 ICP／scan matching，車載 Hokuyo 2D LiDAR；2020：LiDAR 只在感測器清單） | [F2019](https://www.cs.toronto.edu/~florian/courses/csc477_fall19)、[F2020](https://www.cs.toronto.edu/~florian/courses/csc477_fall20) |
| McGill COMP 417 Intro to Robotics and Intelligent Systems | 頁面標題 Winter 2019（網址寫 fall2019，兩者不一致） | David Meger | G（含 Graph SLAM） | 「Recommended, but optional, textbooks」：Dudek & Jenkin、PR、LaValle、Corke、AMR、Prince | 無 | [課程頁](https://cim.mcgill.ca/~dmeger/comp417_fall2019/) |
| Western ECE 9516B/9156B Topics in Autonomous Robotics | 2023–2024 | 頁面未署名 | G（含 SLAM） | 「There is no required textbook」；「Optional course readings」：PR、AMR | 無 | [course outline PDF](https://www.eng.uwo.ca/Electrical/pdf/grad_course_outlines/ECE-9516-9156-Course-Outline_1241_Web-Version.pdf) |
| TUM Mobile Robotics（SRL，Leutenegger 組） | WS 2022/23 | Stefan Leutenegger | G（視覺／VI SLAM） | 文獻欄：Lecture slides、PR。**未標** | 無 | [課程頁](https://srl.cit.tum.de/teaching/w22/mobilerobotics) |
| TU Berlin State Estimation for Robotics | WiSe 2021/22 | Guillermo Gallego 等 | E | 「closely follows the book State Estimation for Robotics from Prof. T. Barfoot」，附 PDF 連結。實質是主教材，但頁面沒用「required」一詞，**未標** | — | [ISIS 課程頁](https://isis.tu-berlin.de/course/info.php?id=27170) |
| 南科大 SDM5002 移动机器人的智能感知系统 | 未標 | Xiaoping Hong | G（含 LiDAR、SLAM） | 「Textbook and Supplementary Readings」：Lecture Notes、PR。**未標** | 有（第 4 節 LiDAR／ToF，第 5 節 SLAM） | [大綱](https://mirrors.sustech.edu.cn/courses/syllabus/html/SDM5002.html) |
| 東海大學 5512 機器導航與探索 | 114 學年第 2 學期 | 胡敏君、賴俊鳴 | G（含 SLAM、深度學習 RGB 3D SLAM） | 列：Sutton & Barto、PR、Murphy《Machine Learning: A Probabilistic Perspective》、Koller & Friedman《Probabilistic Graphical Models》、Goodfellow《Deep Learning》。**未標** | 無 | [課程資訊](https://course.thu.edu.tw/view/114/2/5512) |

UIUC 兩門課是同一位講師的不同課，各算 1 門。

#### 頁面沒列書的課（7 門，不進書的 tally，但進「有 SLAM 的課」的分母）

| 學校、課程 | 學期 | 講師 | 類型 | 頁面內容 | LiDAR | 來源 |
|---|---|---|---|---|---|---|
| CMU 16-833 Robot Localization and Mapping | Spring 2024（另看過 Fall 2019，同樣沒列書） | Michael Kaess | S | 只有課程描述與日程，沒有書 | 無 | [S2024](https://www.cs.cmu.edu/~kaess/teaching/16833/Spring2024/) |
| Bonn Mobile Sensing and Robotics 2 | Spring 2021 | Cyrill Stachniss | S | 只有影片與投影片，沒有書 | 無（頁面沒提 LiDAR；我們既有章節整理寫有 ICP） | [MSR2](https://www.ipb.uni-bonn.de/msr2-2021/) |
| Freiburg Introduction to Mobile Robotics | SS 2024（SS 2022 頁面也沒有書） | Abhinav Valada | G | 日程有 SLAM、FastSLAM、Graph-based SLAM、3D mapping；教材在 ILIAS，頁面看不到 | 無 | [SS24](https://rl.uni-freiburg.de/teaching/ss24/mobile-robotics)、[SS22](https://rl.informatik.uni-freiburg.de/teaching/ss22/mobile-robotics) |
| Imperial CO433 Advanced Robotics | 日程為 2020–2021（頁面沒寫學期） | 頁面未署名（Smart Robotics Lab） | S | 沒有書；視覺、IMU SLAM | 無 | [課程頁](https://wp.doc.ic.ac.uk/sleutene/teaching/co433-advanced-robotics/) |
| Edinburgh MOB Introduction to Mobile Robotics | 頁面沒寫學期 | Mohan Sridharan | G | 沒有書；SLAM 只在客座講座與「Localization and mapping」單元提到 | 無 | [課程頁](https://opencourse.inf.ed.ac.uk/mob) |
| 南科大 EEE5346 移动机器人自主导航 | 未標 | Zhang Hong | S | 「Textbook and Supplementary Readings」只列：Freiburg ss20 robotics 課程網站、Grisetti 等 graph-based SLAM tutorial、Lowry 等 visual place recognition survey、Cadena 等 SLAM survey。**沒有書** | 有（LiDAR、LiDAR odometry） | [大綱](https://mirrors.sustech.edu.cn/courses/syllabus/html/EEE5346.html) |
| Cornell CS 5750 Foundations of Robotics | Fall 2022 | 頁面未署名 | G（無 SLAM） | 沒有書；只到 Bayes／Kalman／particle filter，不含 SLAM | 無 | [schedule](https://www.cs.cornell.edu/courses/cs5750/2022fa/schedule) |

#### 2018 年以前（不進 tally，供對照）

| 學校、課程 | 學期 | 講師 | 書與標示 | 來源 |
|---|---|---|---|---|
| Berkeley CS 287 Advanced Robotics | Fall 2011 | Pieter Abbeel | 「PR = Probabilistic Robotics」，頁面稱是前四週最相關的書；課程含 EKF-SLAM、GraphSLAM、FastSLAM、scan matching | [課程頁](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa11) |
| UvA Probabilistic Robotics | Fall 2017 | 頁面未署名（維護者 Arnoud Visser） | 「Literature」：PR，說「based on」該書，未標必修或推薦；SLAM 對應 ch. 10–13；頁面沒提 LiDAR | [課程頁](https://staff.fnwi.uva.nl/a.visser/education/ProbabilisticRobotics/2017) |
| CMU 16-761 Mobile Robotics | Spring（草稿，日期 2016-10-31） | Alonzo Kelly | Kelly《Mobile Robotics: Mathematics, Models, and Methods》，未標；日程有「Map 4: SLAM」 | [課程頁](https://www.cs.cmu.edu/~alonzo/teaching/16-761/16-761.html) |

Bonn Robot Mapping（2013/14）頁面也沒列書，同樣是 2018 前，沒進表。

### 2. 各書被列次數（2018 年後、有列書的 16 門）

「未標」＝頁面列了但沒分必修或推薦。排序先看合計。

| 書 | 必修 | 推薦／選讀 | 未標 | 合計 | 哪些課 |
|---|---|---|---|---|---|
| Thrun、Burgard、Fox《Probabilistic Robotics》 | 0 | 7 | 6 | **13** | 推薦／選讀：UCSD、GT ECE 4804、UTEP、UIUC 598、Toronto、McGill、Western。未標：Michigan、Penn、UIUC 498、TUM、南科大 SDM5002、東海 |
| Barfoot《State Estimation for Robotics》 | 0 | 5 | 4 | **9** | 推薦：UCSD、UTEP、UIUC 598、MIT、Toronto。未標：Michigan、Penn、UIUC 498、TU Berlin（「closely follows」） |
| Siegwart 等《Introduction to Autonomous Mobile Robots》 | 1（GT ECE 4804，頁面自相矛盾） | 3 | 0 | **4** | 推薦／選讀：Toronto、McGill、Western |
| Ma 等《An Invitation to 3-D Vision》 | 0 | 2 | 1 | **3** | 推薦：UCSD、MIT。未標：Penn（advanced） |
| LaValle《Planning Algorithms》（規劃，非 SLAM） | 0 | 2 | 1 | 3 | 推薦：Toronto、McGill。未標：Penn |
| Goodfellow《Deep Learning》（非 SLAM） | 0 | 1 | 2 | 3 | 推薦：UIUC 598。未標：UIUC 498、東海 |
| Särkkä《Bayesian Filtering and Smoothing》 | 0 | 2 | 0 | 2 | UCSD、Toronto |
| Corke《Robotics, Vision, and Control》 | 0 | 2 | 0 | 2 | Toronto、McGill |
| Dudek & Jenkin《Computational Principles of Mobile Robotics》 | 0 | 2 | 0 | 2 | Toronto、McGill |
| Prince《Computer Vision: Models, Learning, and Inference》 | 0 | 2 | 0 | 2 | Toronto、McGill |
| Szeliski《Computer Vision》 | 0 | 1 | 1 | 2 | UIUC 598、UIUC 498 |
| Sutton & Barto（強化學習，非 SLAM） | 0 | 0 | 2 | 2 | Penn、東海 |
| Bishop PRML | 0 | 1 | 1 | 2 | UTEP、Penn |
| SLAM Handbook | 0 | 0 | 1 | 1 | GT AE 8803（Fall 2026） |
| Dellaert & Kaess《Factor Graphs for Robot Perception》 | 0 | 1 | 0 | 1 | UIUC 598 |
| Dellaert & Roy《Introduction to Robotics and Perception》 | 0 | 0 | 1 | 1 | GT AE 8803 |
| Simon《Optimal State Estimation》 | 0 | 1 | 0 | 1 | UTEP |

另外只出現 1 次、與 SLAM 無關的書（Hauser、Murphy、Koller & Friedman、Correll、AIMA 等）沒列。

**這次沒有出現在任何官方課程頁的書**：高翔《視覺 SLAM 十四講》、高翔《自動駕駛與機器人中的 SLAM 技術》、Hartley & Zisserman《Multiple View Geometry》（只在搜尋摘要裡看到 UZH 舊版課程頁提到，沒能開頁驗證，見下節）。

### 3. 沒找到或沒查證的

頁面打不開、內容讀不出來、或搜尋摘要提過但我沒能自己驗證的，**都沒有進 tally**。

- **UZH／ETH Vision Algorithms for Mobile Robotics**（Scaramuzza，rpg.ifi.uzh.ch/teaching.html、teaching2022.html）：連線逾時，未驗證。搜尋摘要說 Fall 2024 頁面寫「沒有涵蓋全部內容的單一教科書」，指向 AMR ch. 4，舊版列 Hartley & Zisserman、Corke、Ma；以上都是二手摘要，不採用。
- **ETH Autonomous Mobile Robots（151-0854）**：沒找到官方課程頁。
- **NYU ROB-GY 6213（Spring 2021）**：syllabus PDF 抓回來讀不出文字，未驗證（搜尋摘要說列了 SER，不採用）。
- **HKUST ELEC3210（Fall 2023、Fall 2024）**：syllabus PDF 讀不出文字，未驗證。**HKUST ELEC5660**（Shaojie Shen）：官方頁面與搜尋結果裡沒有看到參考書清單，沒找到。
- **Georgia Tech CS 7638（OMSCS，含 SLAM project）**：官方課程頁沒列書；syllabus PDF 我沒讀。搜尋摘要說 PR 是補充讀物，未驗證。
- **清華大學（新竹）PME 525600、CS 562000 與機器導航與探索**：khub.nthu.edu.tw 的連結會被導到 scholars.nthu.edu.tw 首頁，打不開課程內容。搜尋摘要說 PME 525600 列 PR 為「指定用書」，未驗證，因此「必修」一欄沒有任何臺灣課程。
- **台大、陽明交大、成大**：搜尋沒找到官方課綱，沒找到。
- **Toronto ROB521、AER1515、ROB501**：只找到學校 calendar 的課程描述，沒有書；Quercus 課程頁進不去。先前檔案提過的 CliffsNotes 轉載不採用。
- **Zaragoza 69159／69156（guía docente）**：PDF 讀不出文字，未驗證。
- **Stanford AA 273／AA 275、CS 237；UMN CSCI 5552；Oxford、Cambridge、UCL；Waterloo、UBC**：沒找到含書單的官方頁面。
- **UW CSE 490R（2018）**：只抓到登入頁。UW CSE 571 只有搜尋摘要，是 2012 年舊版，沒開頁。
- **Freiburg ss20 robotics**（南科大 EEE5346 引用的課程網站）：連線逾時，未驗證。
- **MIT VNAV 2024 的 syllabus**：vnav.mit.edu 只連到外部 tinyurl，我沒打開；vnav.mit.edu 首頁與 syllabus 頁都沒列書。2020 OCW 版有，已採用。
- **ShanghaiTech CS283、HKU MaRS、KAIST、東京大學、NUS、清華、浙大、上海交大**：沒找到有書單的官方頁面。中文搜尋只找到部落格與教材本身，沒找到任何大學官方頁面指定十四講。沒找到不等於沒有課在用。
- **Michigan ROB 530 的講師**：repo 頁面沒署名，我沒有採用搜尋摘要裡的講師名。
- 先前檔案沒涵蓋但在本次看過、年代太早或沒書而沒進 tally：TUM CVG Visual Navigation（SS 2015，只有 lecture notes 與論文清單，沒有書）。

### 4. 對我們的啟示

#### 事實

- 有列書的 16 門裡，PR 出現在 13 門，SER 在 9 門，AMR 在 4 門，Ma 在 3 門。其他書都在 2 門以下。
- **沒有任何一本書在多數課裡被標成「必修」。** 唯一的「required」是 GT ECE 4804 的 AMR，而且同一頁的標題寫 optional。大多數課明說沒有指定教科書，書單是參考用。
- PR 的 13 次裡 6 次沒標必修或推薦，只是列在「Textbook」或文獻欄；Michigan 是少數明說「We will use」兩本書（PR 與 SER）的課。
- 查到的 23 門課裡，專門講 SLAM／建圖的（CMU 16-833、Bonn MSR2、Imperial CO433、南科大 EEE5346）**頁面一本書也沒列**，教材是投影片與論文。EEE5346 列的是 3 篇論文／survey 加一個 Freiburg 課程網站。
- 最近的課開始列 SLAM 專書：GT AE 8803（Fall 2026）列 SLAM Handbook 與 Dellaert & Roy 的線上書；UIUC 598（Fall 2021）列 Dellaert & Kaess《Factor Graphs for Robot Perception》。這 3 本合計只有 2 門課。
- 照課程類型看：
  - 狀態估計課（UCSD、UTEP、TU Berlin、Michigan）：SER 是主角，4 門裡 4 門都列；PR 次之。
  - 一般移動機器人課（Toronto、McGill、Western、GT ECE 4804）：PR 加 AMR，4 門都列 PR，AMR 也在這 4 門；書單偏長（Toronto、McGill 各 6–8 本），而且是「推薦但選讀」。
  - 視覺／感知導向（UIUC、MIT VNAV、TUM）：書單裡多一本視覺幾何（Ma、Szeliski），SER 與 PR 仍在。
- 照地區看（受樣本偏差影響大）：北美課最常在頁面列書；歐洲課（Bonn、Freiburg、Edinburgh、Imperial）頁面都沒列書，列書的只有 TUM、TU Berlin、UvA（2017）。亞洲有書單的 3 門裡 2 門列 PR（南科大 SDM5002、東海）；EEE5346 沒書。
- LiDAR：16 門有書的課裡，頁面明列 LiDAR 或點雲配準的有 UCSD、GT AE 8803、GT ECE 4804、UIUC 498、Toronto（2019）、南科大 SDM5002，共 6 門。這些課的書單裡沒有任何一本是 LiDAR 專書。
- 十四講與 SAD 在這次能到達的官方頁面中出現 0 次，這是樣本找不到，不是「沒有課用」的證據（中文高校課程多半在校內系統，搜尋引擎抓不到）。

#### 意見（以下是判斷，不是查到的事實）

- 如果「受歡迎」定義成「被大學課列入書單的次數」，答案很明確：PR 第一，SER 第二，其他差一大截。但兩本都是 2005／2017–2024 年的書，PR 沒有 LiDAR SLAM 以後的內容（沒有 ESKF、預積分、因子圖後端的現代寫法），SER 補上了李群與批次估計，但對 LiDAR 系統很少。所以「課堂指定」不等於「適合學 LiDAR SLAM」。
- 對我們的課，這代表：我們講的李群、最小平方、Kalman 家族、ESKF 的理論順序，剛好是 SER 加 PR 的聯集，讀者之後去翻這兩本書不會陌生；建議在課程頁放「延伸閱讀」，列 SER、PR，並註明對應講次。這是整理的建議，不是查到的結論。
- 「SLAM 專門課不指定書」這個事實，我的推測是因為 SLAM 發展太快，教授傾向用論文與自己的投影片；這是推測，驗證方式是看這幾位講師的投影片引用清單（我沒做）。如果推測成立，我們這種「系統式、照年份講系統」的路線和這些專門課的做法相近，不需要硬配一本書。
- 十四講與 SAD 的角色不同：它們是少數把「從零做出能跑的系統」寫進書裡的教材，而這次查到的大學課程書單裡都沒有這種書。這可以當成我們課程的定位空缺（一個可以對照的缺口），但也可能只是我的搜尋沒涵蓋中文高校。要下結論，需要先把「沒找到」那一節裡的亞洲課程補查。
- 樣本小且偏英文，結論只適用於「英文網路上找得到官方頁面的課」。在對外說「最多大學推薦」之前，最好補查臺灣與中國大陸各 3–5 門，並改用各校課程系統（如台大課程網、清大 CCXP）直接查詢。
