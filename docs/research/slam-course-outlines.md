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
