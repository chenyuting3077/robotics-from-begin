# SLAM／LiDAR SLAM 的 survey、review、tutorial 論文

查詢日期：2026-12-25。只採一手來源（論文本身：出版社頁、arXiv、作者 PDF）。搜尋引擎與網頁摘要只用來找線索，每個結論都回到論文本身核對。

接續 [lidar-slam.md](lidar-slam.md)（第 1、2 節已列 Cadena、Durrant-Whyte & Bailey Part I、Grisetti、Lee 等、Zhang 等、Yue 等、Jonnavithula 等的書目）與 [slam-course-outlines.md](slam-course-outlines.md)。這份不重複那兩份已寫的書目，補的是：**每篇怎麼切分這個領域**、被引次數、讀者對象，以及兩份筆記沒收的 survey。

## 讀了多少（標記）

- **全文／PDF 讀過章節標題與相關段落**：Durrant-Whyte & Bailey Part I、Part II（只讀摘要與導言）、Grisetti 2010、Cadena 2016、Dellaert & Kaess 2017（目錄、摘要、Roadmap）、Rosen 等 2021（目錄、Sec. 1.2）、Stachniss 等 Handbook 章（2013 草稿，目錄、Sec. 2.3）、Thrun 2002（目錄）、Lee 等 2024、Yue 等 2024、Jonnavithula 等 2021、Shi 等 LiDAR place recognition survey、Yin 等 global LiDAR localization survey、Xu 等 2022（MDPI 頁面前 100,000 字元）、Muhammed & Shaker 2026（MDPI 頁面前 100,000 字元，約全文 28%）。
- **只讀摘要**：Pomerleau 等 2015、Zhang 等 2024（Wiley 擋 403）、Debeunne & Vivet 2020、Luo 等 2024、Tiozzo Fasiolo 等 2023。
- **只核對書目，沒讀內容**：Huang 2021（出版社 IEEE，封閉取用）、Bresson 等 2017、Thrun & Leonard 2008。

## 引用次數的來源

引用次數一律取自 **Crossref REST API**（`api.crossref.org/works/<DOI>` 的 `is-referenced-by-count`），讀取日 **2026-12-25**。Semantic Scholar API 當天連續回 HTTP 429（沒有 API key），Google Scholar 未嘗試，所以**沒有這兩個來源的數字**。Crossref 只算有 DOI 且參考文獻列表有登記的引用，數字通常比 Google Scholar 小（推測；驗證方式：同一篇對照 Google Scholar 頁面的 Cited by）。因此下表的數字只適合同一來源內互相比較，不要當作絕對值。arXiv-only 的論文沒有 DOI，標「無」。

---

## 1. 一覽表

範圍標記：通用 = 通用 SLAM；LiDAR；LIO = LiDAR-inertial；配準 = point cloud registration；回環 = place recognition／loop closure／global localization；融合 = 多感測器；評測 = benchmark；教學 = pedagogy。

| # | 作者（年） | 標題 | 出處 | 範圍 | Crossref 被引（2026-12-25） | 設定的讀者 |
|---|---|---|---|---|---|---|
| 1 | Durrant-Whyte & Bailey（2006） | SLAM: Part I The Essential Algorithms | IEEE RAM 13(2):99–110 | 通用 | 3531 | 入門 tutorial |
| 2 | Bailey & Durrant-Whyte（2006） | SLAM: Part II | IEEE RAM 13(3):108–117 | 通用 | 2045 | 接 Part I 的 tutorial／survey |
| 3 | Grisetti, Kümmerle, Stachniss, Burgard（2010） | A Tutorial on Graph-Based SLAM | IEEE ITS Magazine 2(4):31–43 | 通用（後端） | 1177 | 要「從零實作」的初學者 |
| 4 | Cadena 等（2016） | Past, Present, and Future of SLAM | IEEE T-RO 32(6):1309–1332 | 通用 | 3811 | 「position paper and tutorial to those who are users of SLAM」；非專家先讀 #1、#2 |
| 5 | Dellaert & Kaess（2017） | Factor Graphs for Robot Perception | Found. Trends Robot. 6(1–2):1–139 | 通用（因子圖、最佳化） | 447 | 學過機率的研究生程度（推測；原文未明說） |
| 6 | Rosen, Doherty, Terán Espinoza, Leonard（2021） | Advances in Inference and Representation for SLAM | Annu. Rev. Control Robot. Auton. Syst. 4:215–242 | 通用（2016 之後） | 83 | 已熟悉 SLAM 的研究者 |
| 7 | Stachniss, Leonard, Thrun（2016，本次讀 2013 草稿） | Simultaneous Localization and Mapping（Handbook of Robotics 2nd ed. 第 46 章） | Springer Handbooks | 通用 | 109 | 手冊章節 |
| 8 | Thrun（2002） | Robotic Mapping: A Survey | CMU-CS-02-111 技術報告 | 通用（建圖） | 無（技術報告，無 DOI） | 「comprehensive introduction」 |
| 9 | Pomerleau, Colas, Siegwart（2015） | A Review of Point Cloud Registration Algorithms for Mobile Robotics | Found. Trends Robot. 4(1):1–104 | 配準 | 655 | 設計配準「配置」的人 |
| 10 | Lee, Jung, Yang, Kim（2024） | LiDAR Odometry Survey | Intell. Serv. Robot. 17(2):95–118 | LiDAR／LIO（只含 odometry） | 160 | 未明說 |
| 11 | Zhang, Shi, Li（2024） | 3D LiDAR SLAM: A survey | Photogramm. Rec. 39(186):457–517 | LiDAR／融合 | 106 | 「讓讀者更理解 LiDAR SLAM」 |
| 12 | Yue, Zhang, Chen, Chen, Zhou, He（2024） | LiDAR-based SLAM for robotic mapping | Industrial Robot 51(2):196–205 | LiDAR（依 LiDAR 型態） | 83 | 「researchers and engineers」 |
| 13 | Jonnavithula, Lyu, Zhang（2021） | LiDAR Odometry Methodologies for Autonomous Driving | arXiv 2109.06120 | LiDAR odometry／配準 | 無（沒查到期刊版） | 未明說 |
| 14 | Xu 等（2022） | A Review of Multi-Sensor Fusion SLAM Systems Based on 3D LIDAR | Remote Sens. 14(12):2835 | LIO／融合 | 307 | 未明說 |
| 15 | Muhammed & Shaker（2026） | LiDAR-Based SLAM: A Review of Algorithmic Modules and LiDAR-Inertial Integration Architectures | Sensors 26(19):6141 | LiDAR／LIO | 2 | 「new readers who need to choose」系統的人 |
| 16 | Huang（2021） | Review on LiDAR-based SLAM Techniques | CONF-SPML 2021 | LiDAR | 129 | 未讀 |
| 17 | Debeunne & Vivet（2020） | A Review of Visual-LiDAR Fusion based SLAM | Sensors 20(7):2068 | 融合 | 367 | 未讀全文 |
| 18 | Zhang, Shi, Li（2024／2025） | LiDAR-Based Place Recognition For Autonomous Driving: A Survey | ACM Comput. Surv.（DOI 10.1145/3707446） | 回環 | 50 | 「tutorial for newcomers」 |
| 19 | Yin 等（2024） | A Survey on Global LiDAR Localization | IJCV（DOI 10.1007/s11263-024-02019-5） | 回環 | 157 | 研究者 |
| 20 | Luo 等（2024） | 3D point cloud-based place recognition: a survey | Artif. Intell. Rev.（DOI 10.1007/s10462-024-10713-6） | 回環 | 46 | 未讀全文 |
| 21 | Carlone 等（2022） | Visual Navigation for Autonomous Vehicles: An Open-source Hands-on Robotics Course at MIT | IEEE ISEC 2022（arXiv 2206.00777） | 教學 | 未查 | — |
| 22 | Baek（2026） | A Progressive Three-Course Robotics Curriculum | ASEE 2026（Paper ID #52982） | 教學 | 未查 | — |

評測類比較（Matos 等 2026、Tiozzo Fasiolo 等 2023）放在 2.5 節。

---

## 2. 逐篇筆記

### 2.1 通用 SLAM：教學型與經典 survey

**#1 Durrant-Whyte & Bailey Part I（2006）**
- 連結：[作者版 PDF](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf)（Berkeley 課程頁；非 IEEE 正式版）；[DOI](https://doi.org/10.1109/mra.2006.1638022)。
- 章節（PDF 標題）：I Introduction；II History of the SLAM Problem；III Formulation and Structure of SLAM（A Preliminaries、B Probabilistic SLAM、C Structure of Probabilistic SLAM）；IV Solutions to the SLAM Problem（A EKF-SLAM、B Rao-Blackwellised Filter）；V Implementation of SLAM；VI Conclusions。
- 切分方式：**依「機率形式 → 兩種濾波解法」**。核心軸是濾波（EKF、粒子），沒有最小平方／因子圖，沒有 LiDAR 特定內容。
- 自述定位，Sec. I：「This two-part tutorial and survey of SLAM aims to provide a broad introduction to this rapidly growing field.」Part II 預告處理 "computation, convergence and data association"。
- 對我們：它是**濾波世代**的地圖；本課「先濾波、後因子圖」的順序與它相符，但它的 landmark 地圖假設與點雲不同（已在 lidar-slam.md 7.1 記載）。

**#2 Bailey & Durrant-Whyte Part II（2006）**
- 連結：[Bailey 個人頁（作者修訂版 PDF）](https://www-personal.acfr.usyd.edu.au/tbailey/publications/slamtutorial2.htm)；本次讀的是 [MIT 課程頁上的出版版面 PDF](https://web.mit.edu/2.166/www/handouts/SLAM_tutorial2.pdf)（授權不明）；[DOI](https://doi.org/10.1109/mra.2006.1678144)。
- 章節：只有三大塊，**Computational Complexity、Data Association、Environment Representation**。摘要原文：「surveys the current state of the art in SLAM research with a focus on three key areas: computational complexity, data association, and environment representation.」
- 切分方式：**依「實務上卡住的三個問題」**，而不是依方法或感測器。Computational Complexity 下分 state augmentation、partitioned updates、sparsification（information form）、submaps（global／relative）；Data Association 下有 batch validation、appearance signatures、multihypothesis。
- 我只讀到摘要、導言與小標題，沒逐段讀。

**#3 Grisetti 等，Graph-Based SLAM tutorial（2010）**
- 連結：[Bonn PDF](https://www.ipb.uni-bonn.de/pdfs/grisetti10titsmag.pdf)；[DOI](https://doi.org/10.1109/mits.2010.939925)。
- 章節：I Introduction；II Probabilistic Formulation of SLAM；III Related Work；IV Graph-Based SLAM（A Error Minimization via Iterative Local Linearizations、…、C Least Squares on a Manifold）；V Practical Applications（A 2D Laser Based Mapping、B 3D Laser Based Mapping）；VI Conclusions。
- 切分方式：**一條線：機率式 → 圖 → 最小平方 → 流形上的最小平方 → 雷射建圖例子**。Related Work 一節只放 graph 路線（"Throughout this tutorial we focus on graph-based approaches"）。
- 自述定位，Abstract：「The goal of this tutorial is to enable the reader to implement the proposed methods from scratch.」
- 對我們：Sec. V 有 2D、3D 雷射建圖的實例，是少數同時教最小平方與 LiDAR 的 tutorial；與本課第 5 講「MAP 即最小平方」的主軸一致。

**#4 Cadena 等（2016）**
- 連結：[arXiv 1606.05830](https://arxiv.org/abs/1606.05830)；T-RO 32(6):1309–1332。
- 章節（PDF）：I Introduction；II Anatomy of a Modern SLAM System；III Long-term Autonomy I: Robustness；IV Long-term Autonomy II: Scalability；V Representation I: Metric Map Models；VI Representation II: Semantic Map Models；VII New Theoretical Tools for SLAM；VIII Active SLAM；IX New Frontiers: Sensors and Learning；X Conclusion。
- 切分方式：Sec. II 給出**前端／後端**：「The front-end abstracts sensor data into models that are amenable for estimation, while the back-end performs inference on the abstracted data produced by the front-end.」後端 = MAP 估計（常用 factor graph）。之後各節依**問題面向**（魯棒性、可擴展性、表示、理論、主動、新感測器與學習）而不是依感測器或方法。沒有專門的 LiDAR 節。
- **Table I "Surveying the surveys and tutorials"**（Sec. I）：Cadena 自己列的前人 survey 地圖，列有：2006 Durrant-Whyte & Bailey（機率方法與資料關聯）；2008 Aulinas 等（濾波方法）；2011 Grisetti 等（SLAM 後端）；2011 Dissanayake 等（可觀測性、一致性、收斂）；2012 Scaramuzza & Fraundorfer（視覺里程計）；2016 Saeedi 等（多機器人 SLAM）；2016 Lowry 等（視覺 place recognition）；2016 Stachniss 等 Handbook 第 46 章；2016 Huang & Dissanayake（理論面）。（PDF 表格版面被抽壞，列的順序與年份對應以 PDF 抽出的文字為準；表格圖本身我沒有目視核對。）
- 自述定位，Abstract：「This paper simultaneously serves as a position paper and tutorial to those who are users of SLAM.」Sec. I：「For the non-expert reader, we recommend to read Durrant-Whyte and Bailey's SLAM tutorials [7, 69] before delving in this position paper.」
- 另有 Sec. I 的原文「if we sacrifice loop closures, SLAM reduces to odometry」，已在 lidar-slam.md 7.2 引用，不重複。

**#5 Dellaert & Kaess（2017）**
- 連結：[作者 PDF（Kaess 個人頁，24 MB）](https://www.cs.cmu.edu/~kaess/pub/Dellaert17fnt.pdf)；[DOI](https://doi.org/10.1561/2300000043)。
- 章節：1 Introduction（Bayes net、MAP、factor graph、1.9 Roadmap）；2 Smoothing and Mapping（Factor graphs in SLAM、MAP 推論、線性化、Gauss-Newton／LM／Dogleg）；3 Exploiting Sparsity（elimination algorithm）；4 Elimination Ordering；5 Incremental Smoothing and Mapping（iSAM、**5.3 Kalman Filtering and Smoothing**、Bayes tree）；6 Optimization on Manifolds（attitude、PoseSLAM、Lie group）；7 Applications。
- 切分方式：**從機率圖模型 → 非線性最小平方 → 稀疏線性代數 → 增量 → 流形**，以「因子圖」一個抽象統一全部。Roadmap 說明：Sec. 2 的 graph-based 方法「are now the most popular methods for the SLAM problem, at least when solved offline or in batch」，且濾波與 fixed-lag smoothing 是「只保留最新狀態估計」的變體。
- 對我們：它在 5.3 把 Kalman filter 放在因子圖框架下，正是本課規劃的「濾波器 = 只留最新一刻的因子圖」伏筆的一手出處（對照 lidar-slam-course.md「先濾波、後因子圖」）。是**研究生級**教材，不是入門：先備知識包括機率與線性代數，原文沒有明說讀者程度（我的判讀）。MIT VNAV 課程把它列為部分講義的靈感來源（見 #21）。

**#6 Rosen 等（2021）**
- 連結：[arXiv 2103.05041](https://arxiv.org/abs/2103.05041)；[DOI](https://doi.org/10.1146/annurev-control-072720-082553)。
- 章節：1 Introduction（1.1 Problem Formulation、1.2 Relation to prior surveys and scope）；**2 Advances in Estimation and Inference for SLAM**（2.1 計算困難與非凸、2.2 Certifiably Correct SLAM、2.3 Robust Estimation、2.4 Information-Theoretic Limits、2.5 Open Questions）；**3 Representation: Beyond Points and Planes**（3.1 幾何、3.2 語意與幾何、3.3 非靜態世界、3.4 抽象與階層、3.5 學習式表示、3.6 Open Questions）；4 Discussion。
- 切分方式：**兩軸 —— inference（演算法）與 representation（環境模型）**。摘要：「advances in the expressive capacity of the environmental models used in SLAM systems (representation) and the performance of the algorithms used to estimate these models from data (inference)」。
- Sec. 1.2 把前人 tutorial 列成閱讀清單：「Readers are encouraged to consult the standard reference by Thrun et al. (1) for an elementary exposition of the SLAM problem, and the tutorials by Durrant-Whyte & Bailey (2, 3), Stachniss et al. (4), Dellaert & Kaess (9), and Grisetti et al. (16) for an overview of prior algorithmic progress in SLAM.」它自己說只聚焦 2016 之後的進展，不是入門。
- 沒有 LiDAR 專節。

**#7 Stachniss, Leonard, Thrun，Handbook of Robotics 2nd ed. 第 46 章（2016）**
- 連結：[Bonn 的作者草稿 PDF](https://www.ipb.uni-bonn.de/wp-content/papercite-data/pdf/springerbook-slamchapter.pdf)（封面寫 Draft: July 17, 2013；出版版 2016，章節內容有無差異**未比對**）；Crossref 記錄 DOI 10.1007/978-3-319-32552-1_46。
- 章節（草稿）：1 Introduction；2 SLAM: Problem Definition（2.1 Mathematical Basis、2.2 Example: SLAM in Landmark Worlds、**2.3 Taxonomy of the SLAM Problem**）；3 The Three Main SLAM Paradigms（3.1 Extended Kalman Filters、3.2 Particle Methods、3.3 Graph-Based Optimization Techniques、3.4 Relation of Paradigms）；4 Visual and RGB-D SLAM；5 Conclusion and Future Challenges。
- 切分方式有**兩套**：(a) 依「演算法範式」三分（EKF／粒子／圖最佳化）；(b) Sec. 2.3 依「問題假設」列出七組二分：Volumetric vs feature-based；Topological vs metric；Known vs unknown correspondence；Static vs dynamic；Small vs large uncertainty；Active vs passive；Single-robot vs multi-robot。
- Sec. 2.3 原文：「The ability to close loops is a key characteristic of modern-day SLAM algorithms.」

**#8 Thrun，Robotic Mapping: A Survey（2002）**
- 連結：[CMU 技術報告 PDF](https://www.cs.cmu.edu/~thrun/papers/thrun.mapping-tr.pdf)（CMU-CS-02-111）。
- 章節：1 Introduction；2 Historical Overview；3 The Robotic Mapping Problem；4 Why Probabilities?；5 Kalman Filter Approaches；6 Expectation Maximization Algorithms；7 Hybrid Approaches；8 Occupancy Grid Maps；9 Object Maps；10 Mapping Dynamic Environments；11 Summary and Open Problems。
- 切分方式：**依演算法家族**（Kalman、EM、hybrid），地圖型態（occupancy grid、object）另外一組。Abstract：「a comprehensive introduction into the field of robotic mapping, with a focus on indoor mapping.」
- 是 SLAM 前期的 survey，沒有 graph-based 最小平方（章節標題沒有）；歷史價值為主。

### 2.2 配準

**#9 Pomerleau, Colas, Siegwart（2015）**
- 連結：[DOI](https://doi.org/10.1561/2300000035)；[出版社頁](https://www.nowpublishers.com/article/Details/ROB-035)（本次直接抓取回 403，沒讀到全文）。
- 能驗證的：Crossref 記錄的摘要：「we give a historical perspective of the registration problem and show that the plethora of solutions can be organized and differentiated according to a few elements. Accordingly, we present a formalization of geometric registration and cast algorithms proposed in the literature into this framework. Finally, we review a few applications … Ultimately, the objective of this review is to provide guidelines for the choice of geometric registration configuration.」
- 切分方式：**用一個「ICP 解法家族的形式化」把所有變體放進同一個框架**（摘要）。章節標題「Twenty years of ICP: The Legacy／Formalization of the ICP Solution Family／Registration Use Cases」只來自搜尋引擎對出版社目錄的轉述，**未直接開啟，未驗證**。
- 讀者：設計「配準配置」的人，不是從零入門（摘要原話是 guidelines for the choice）。

### 2.3 LiDAR／LiDAR-inertial：整體性 survey

**#10 Lee 等（2024）**
- 連結：[arXiv 2312.17487](https://arxiv.org/abs/2312.17487)；[DOI](https://doi.org/10.1007/s11370-024-00515-8)。
- 章節（PDF）：1 Introduction；2 LiDAR Preliminary（2.1 Light Detection And Ranging、2.2 LiDAR Categorization：Imaging Mechanisms／Measurement Principles）；**3 LiDAR-Only Odometry**（3.1 Direct Matching、3.2 Feature-based Matching、3.3 Deep Learning-based Matching）；**4 LiDAR-Inertial Odometry**（4.1 Loosely-coupled、4.2 Tightly-coupled）；5 Multiple LiDAR（章名我只從 Fig. 1 與導言確認為多 LiDAR 里程計）；6 Fusion with Other Sensors；7 Remaining Challenges（LiDAR Inherent Problems、Heterogeneous LiDARs、Degenerative Environment、Degraded Environment、Multi-Modal Sensors）；8 Datasets & Evaluation（8.1 Public Datasets、8.2 Evaluation、8.3 Benchmark Results）；9 Conclusion。
- 切分方式：**第一軸：感測器組合**（LiDAR-only／+IMU／多 LiDAR／+其他感測器）；LiDAR-only 內再依**對應方式**（direct／feature／deep）；LIO 內依**耦合方式**（loosely／tightly）。Fig. 1 圖說：「Structure of LiDAR Odometry Survey. Section §2 explores the intricacies of LiDAR technology. Section §3 – §6 investigate the LiDAR odometry under different sensor modalities. …」Table 1（LiDAR-only）、Table 2（LIO，標 L／T = loosely／tightly）把方法逐篇列表。
- Sec. 4 導言對耦合的定義：loosely-coupled 是「independently estimates the state of each sensor, combines these states with weights」，tightly-coupled 是「utilizes measurements from all sensors concurrently」，並說明各自的優缺點（鬆耦合彈性高；緊耦合約束多、可能更準但算更重）。
- **範圍只有 odometry**：章節標題裡沒有 loop closure／pose graph／place recognition。Table 2 列有 FAST-LIO、FAST-LIO2；導言歷史段把 ICP、range-sensor odometry 與 visual odometry 並列為兩條源流。
- 範圍限制：Sec. 8.3 自己做了 benchmark（HeLiPR、ConSLAM 資料集）；文字寫「six LiDAR-only」但我抽出的方法名只有 LOAM、LeGO-LOAM、KISS-ICP、CT-ICP、DLO 五個，可能是文字抽取遺漏，未核對。
- 讀者：原文與 arXiv 摘要都沒有講明（我的判讀是研究者與實作者，非入門）。

**#11 Zhang, Shi, Li（2024）**
- 連結：[DOI](https://doi.org/10.1111/phor.12497)（Wiley 擋自動存取，**我沒讀到內文**）。**沒有找到 arXiv 版**（Bohrium 鏡像頁把它掛在 arXiv 2310.13256，我直接抓 arXiv 該編號，是另一篇無關論文《Higher or Lower: Challenges in Object based SLAM》，所以那個對應是錯的）。
- 只能驗證的摘要（Crossref 記錄）：「summarizes the contents and characteristics of the main steps of LiDAR SLAM, introduces the key difficulties it faces, and gives the relationship with existing reviews; it provides an overview of current research hotspots, including LiDAR-only methods and multi-sensor fusion methods, and gives milestone algorithms and open-source tools in each category; it summarizes common datasets, evaluation metrics and representative commercial SLAM solutions …」，並稱「almost all existing surveys focus on visual SLAM methods」。
- 切分方式（僅摘要層級）：**主要步驟 → 難點 → 方法（LiDAR-only／多感測器融合，各列 milestone 與開源工具）→ 資料集、指標、商用方案 → 趨勢**。章節標題、taxonomy 圖表**未驗證**。Muhammed & Shaker 2026 的 Sec. 1.2 對它的描述是「a broad account of the 3D LiDAR SLAM framework, challenges, taxonomy, and benchmarks」（二手轉述，但來自另一篇論文本身）。

**#12 Yue 等（2024）**
- 連結：[arXiv 2311.00276](https://arxiv.org/abs/2311.00276)；[DOI](https://doi.org/10.1108/ir-09-2023-0225)。
- 章節：1 Introduction；2 Anatomy of a LiDAR-based SLAM system（2.1 Historical perspective、2.2 LiDAR odometry、2.3 Loop closure detection、2.4 Graph optimization）；3 LiDAR-based SLAM systems for robotic mapping（**3.1 2D LiDAR-based、3.2 3D LiDAR-based**〔3.2.1 Filter-based、3.2.2 Graph optimization-based〕、**3.3 Spinning-actuated LiDAR-based**）；4 Challenges；5 Conclusions。圖表：Fig. 1 發展史、Fig. 2 系統總覽、Table 1–3 分別列 2D／3D／spinning-actuated 的代表系統。
- 切分方式：**第一軸 LiDAR 型態與配置**（2D／3D／旋轉致動），3D 內再依**濾波 vs 圖最佳化**。Sec. 2 的「系統解剖」是 LiDAR odometry → loop closure → graph optimization（前端／後端）。
- 自述（Abstract）：這是「the first thorough survey of robotic mapping from the perspective of various LiDAR types and configurations」；目的「to provide a significant reference for researchers and engineers」。
- 導言提到的前人：Tee & Han 2021（2D LiDAR 開源實作比較）、Bresson 等 2017（自駕 SLAM）、Xu 等 2022（多感測器融合）。

**#13 Jonnavithula, Lyu, Zhang（2021）**
- 連結：[arXiv 2109.06120](https://arxiv.org/abs/2109.06120)（沒查到期刊版）。
- 章節：I Introduction；II Pipeline of LiDAR Odometry（A Problem setting、B Pipeline）；III Method and Algorithm（A Point correspondence based、B Distribution correspondence based、C Network correspondence based）；IV Performance Comparison；V Conclusion。
- 切分方式：**先定義 pipeline（前處理、特徵抽取、對應搜尋、轉換估計、後處理），再依「對應（correspondence）的種類」分三類**：點對應（ICP 家族）、分佈對應（NDT 家族）、網路特徵對應（學習式）。導言寫「divided into four steps」但接著列出五項（原文自相矛盾，內文以五項為準）。
- 範圍：以 KITTI 比較；全文文字裡沒有 IMU 專節（只在文獻引用中出現），所以不是 LIO survey。對本課有用的是它的「分類軸 = 對應」，與本課「點到點／點到面／分佈」的切法同源。

**#14 Xu 等（2022）**
- 連結：[MDPI 頁面](https://mdpi.com/2072-4292/14/12/2835)；[DOI](https://doi.org/10.3390/rs14122835)。
- 章節：1 Introduction；2 SLAM System；**3 Multi-Sensor Loosely Coupled System Based on LIDAR**（3.1 LIDAR-IMU、3.2 LIDAR-Visual-IMU）；**4 Multi-Sensor Tightly Coupled System Based on LIDAR**（4.1 LIDAR-IMU、4.2 LIDAR-Visual-IMU）；5 Performance Evaluation（5.1 SLAM Datasets、5.2 Performance Comparison）；6 Conclusions and Future Outlook。
- 切分方式：**耦合方式為第一軸，感測器組合為第二軸**（與 Lee 等相反）。表格：Table 2–5 依 LI／LVI × loosely／tightly 四格列系統；Fig. 3 圖說「Classification of parts of the work and the relationship between them.」
- 評測：Sec. 5.2 比較 A-LOAM、LeGO-LOAM、SC-LeGO-LOAM、LIO-SAM、F-LOAM，用 UrbanNav（Hong Kong 兩段序列）。
- 作者順序：MDPI 頁面第一作者為 Xiaobin Xu；搜尋引擎給的 BibBase 記錄排成 Jiang 開頭、OpenAlex 排成 Xiaobin Xu 開頭，**三處不一致**，我以 MDPI 論文頁與 Crossref（作者列表 Xu, Zhang, Yang, Cao, …）為準。讀者：未明說。

**#15 Muhammed & Shaker（2026）**
- 連結：[MDPI 頁面](https://www.mdpi.com/1424-8220/26/19/6141)；Sensors 26(19):6141，2026-09-28。**只讀到頁面前 100,000 字元（約全文 28%）**，Sec. 5.2.2 之後只看到標題。
- 章節：1 Introduction（1.1 Sensor Modalities、1.2 Scope, Terminology, and Taxonomic Contribution）；2 Materials and Methods（2.1 文獻搜尋與選擇、2.2 分類與比較）；3 Technical Background and Review Framework（3.1 SLAM Fundamentals and Front-End/Back-End Architecture、3.2 LiDAR Sensors and Point-Cloud Processing、3.3 Limitations of LiDAR-Only SLAM、3.4 LiDAR-Inertial Integration and Coupling Strategies）；4 LiDAR-Only SLAM Methods（4.1 Feature-Based、4.2 Direct／Learning-Based／Semantic、4.3 Taxonomic Synthesis of Scan Registration Paradigms）；5 LiDAR-Inertial SLAM Architectures（5.1 Loosely Coupled、5.2 Tightly Coupled：5.2.1 Filter-Based、5.2.2 Graph-Based）；6 Global SLAM Functions and Benchmarking Context；7 Discussion；8 Conclusions。
- 切分方式：**雙軸、以架構為中心**。Fig. 1 圖說「Architecture-centered taxonomy and organization of the review.」Sec. 1.2：第一軸分 LiDAR-only 與 LiDAR-inertial；第二軸「uses the dominant architectural discriminator within each branch」：LiDAR-only 依 registration 與 representation（feature／direct），LiDAR-inertial 依 coupling 與 estimator（loosely／tightly；tightly 再分 filter／graph）。Table 2：前端 scan registration 範式的比較（原理、主要運算、地圖表示、典型失效）。
- **把 loop closure、back-end 放在 Sec. 6 的「Global SLAM Functions」**，與 odometry 分開 —— 這是目前我找到唯一把「里程計層」與「全域 SLAM 層」明確分章的 LiDAR survey（其他 LiDAR survey 或只講 odometry，或把它並列在 pipeline）。Sec. 6 內容我沒讀到。
- 自述讀者，Sec. 1.2／摘要旁的貢獻說明：面向「new readers who need to choose a LiDAR-only or LiDAR-inertial system, or a development baseline」；涵蓋「more than 100 representative methods published from 2014 to 2026」。**注意：這是 2026-09 才出刊的論文，被引僅 2 次，尚無任何外部評價，使用時當作「最新的分類法」而非「已被驗證的標準」**。文獻搜尋方式（Sec. 2.1）：「iterative keyword-based searches in Google Scholar」、2014–2026，沒有說明納入數量。
- Sec. 1.2 / Table 1 把前人 survey 歸類，其轉述：Zhu 等（融合）、Zhang 等（框架與 benchmark）、Xu 等（依感測器組成與耦合）、Yue 等（依 LiDAR 型態）。Table 1 本身是圖片，格內文字沒讀到。

**#16、#17**
- Huang（2021），CONF-SPML：只核對到 Crossref 書目（作者欄只有 Huang；OpenAlex 記錄為 Leyao Huang，第三方資料）。IEEE 封閉取用，**內容未驗證**。
- Debeunne & Vivet（2020），[Sensors 20(7):2068](https://doi.org/10.3390/s20072068)：摘要自述「LiDAR-SLAM techniques seem to be relatively the same as ten or twenty years ago」，並指出 vision-LiDAR 融合研究少。範圍是 **Visual-LiDAR 融合**，不是純 LiDAR；內文未讀。

### 2.4 回環／全域定位

**#18 Zhang, Shi, Li，LiDAR place recognition survey**
- 連結：[arXiv 2306.10561 v3](https://arxiv.org/abs/2306.10561)；[DOI](https://doi.org/10.1145/3707446)。
- 章節：1 Introduction；2 Definition and Challenges；**3 Local Descriptor、4 Global Descriptor、5 Segments、6 Semantics、7 Trajectory（odometry-based／sequence-based）、8 Map、9 Other Methods**（標題皆為 "LPR TECHNIQUES: …"）；10 Datasets and Metrics；11 Future Directions；12 Conclusions。每種技術下再分 handcrafted vs learning-based（Fig. 3 "Proposed taxonomy of LPR methods"）。
- 切分方式：**依「用什麼當輸入表示」**（局部描述子、全域描述子、segment、語意、軌跡、地圖），每項再分手工與學習。它把 place recognition 定義成同時包含「implicit loop closure detection」與「explicit global localization」。
- 自述讀者，Abstract：「This paper can serve as a valuable tutorial for newcomers entering the field of place recognition.」並維護 [GitHub 專頁](https://github.com/ShiPC-AI/LPR-Survey)。

**#19 Yin 等，Global LiDAR localization survey**
- 連結：[arXiv 2302.07433](https://arxiv.org/abs/2302.07433)；[DOI](https://doi.org/10.1007/s11263-024-02019-5)。
- 章節：1 Introduction（1.1 Problem Formulation and Paper Organization、1.2 Typical Situations：Loop Closure Detection／Re-localization／Cross-robot Localization、1.3 Relationship to Previous Surveys）；2 Maps for Global Localization（keyframe submap／global feature map／global metric map）；3 Single-shot Global Localization（3.1 Place Recognition Only、3.2 Place Recognition Followed by Local Pose Estimation、3.3 …Coupled、3.4 One-stage Global Pose Estimation）；4 Sequential Global Localization；5 LiDAR-aided Cross-robot Localization；6 Open Problems；7 Conclusion。
- 切分方式：**依「已有的先驗地圖形態」與「單張 vs 序列」**，以 Bayes 式 `argmax p(X | D, M)` 為起點，區分 local tracking 與 global localization。與 #18 不同：#18 依輸入表示分；#19 依問題設定（地圖、單次／序列、單機／多機）分。

**#20 Luo 等（2024）**：[Artif. Intell. Rev.](https://doi.org/10.1007/s10462-024-10713-6)，3D 點雲 place recognition survey。**只看到 Crossref 摘要與搜尋結果轉述，章節未驗證。**

### 2.5 評測型比較（benchmark-style）

這些不是 survey，但本課若要「在 FAST-LIO 之後放比較」可參考。**共同限制：沒有找到獨立、標準化、被廣泛引用的 LiDAR-inertial benchmark 論文**（只做了少量搜尋，不代表不存在）。

- **Lee 等 2024 Sec. 8.3 Benchmark Results**：在 HeLiPR 與 ConSLAM 資料集上比較 LiDAR-only 與 LIO（LIO 列有 LIO-SAM、FAST-LIO2 等），結果表是 Table 4。
- **Xu 等 2022 Sec. 5.2**：五個系統、UrbanNav 兩段序列（見 #14）。
- **Tiozzo Fasiolo, Scalera, Maset（2023）**，[Robotica 41:2588–2604](https://doi.org/10.1017/S026357472300053X)：Crossref 摘要說比較「open-source LiDAR and IMU-based SLAM approaches for 3D robotic mapping」，以點雲的密度、精度、雜訊評價，兩個移動平台、室內外三個情境；被引 53。具體系統清單與排名**我只有搜尋引擎轉述，未讀全文**。
- **Matos 等（2026）**，[Sensors 26(20):6568](https://www.mdpi.com/1424-8220/26/20/6568)：六個系統（F-LOAM、KISS-ICP、FAST-LIO2、Faster-LIO、liorf、DLIO），UAV 在工作站與嵌入式電腦上跑同一批資料。其結論之一「Accuracy transfers, cost does not」；KISS-ICP 在嵌入式平台「silently discarded」大量輸入。作者自述限制：精度只在實驗室一處有 metric reference，只有五段記錄、單一倉庫。被引 0（剛出刊）。
- **FAST-LIO2 論文自己的 19 序列比較**是作者自評（比較對象 LILI-OM、LIO-SAM、LINS，且關掉對方的 loop closure），不是獨立 benchmark。

### 2.6 教學論文（pedagogy）

**沒有找到專門討論「怎麼教 SLAM／LiDAR SLAM」的教育研究論文**（搜尋兩輪，只找到兩篇課程報告，皆非以 SLAM 為主題）。

- **#21 Carlone 等（2022）**，[arXiv 2206.00777](https://arxiv.org/abs/2206.00777)（IEEE ISEC 2022）：MIT VNAV 課程報告，2018–2021 秋季開課，面向「first-year graduate students and senior undergraduates with prior exposure to robotics」。課程順序（Fig. 內的週次表）：線性代數與 3D 幾何、**流形與 Lie group 的務實介紹**（先講）→ 幾何控制、軌跡最佳化 → 2D／3D 視覺 → **流形上最佳化** → 視覺與視覺慣性里程計 → place recognition → **SLAM** → 進階（robust estimation、稠密重建、深度學習）。Lab 7 GTSAM、Lab 9 SLAM。講義採用 Barfoot《State Estimation for Robotics》與 Yi 等《An Invitation to 3-D Vision》，部分「inspired by」Dellaert & Kaess。教學工具：用 g2o GUI 在課堂視覺化各種最佳化方法解 SLAM，學生回饋「helped them grasp and internalize key concepts quickly」。**視覺，不是 LiDAR**。
- **#22 Baek（2026）**，[ASEE PDF](https://peer.asee.org/a-progressive-robotics-curriculum-from-foundations-to-machine-learning-enabled-autonomous-systems.pdf)：美國空軍官校三門機器人課程。SLAM 只是第二門課的一個單元（「LiDAR-based perception, and SLAM concepts」）。與我們相關的是 Lessons Learned：「Mathematical prerequisite gaps manifest most clearly in Kalman filtering content requiring fluent manipulation of multivariate Gaussian distributions and matrix operations」；建議「concrete numerical examples before abstract formulations」，以及「Students who implement algorithms from scratch develop significantly deeper understanding than those who merely apply library functions」。這是單一學校的經驗報告，不是實驗比較。論文頁首作者欄只看到 Stanley Baek 一人（PDF 抽取，可能漏列共同作者）。

---

## 3. 各篇怎麼切分這個領域

把各篇的第一層與第二層切分軸攤開，反覆出現的軸有六條：

| 軸 | 在哪些篇出現 | 切成什麼 |
|---|---|---|
| **A. 前端／後端**（odometry 層 vs 全域一致層） | Cadena Sec. II；Yue Sec. 2；Muhammed & Shaker Sec. 3.1 與 Sec. 6；Zhang 等（摘要）「main steps」；Grisetti（後端為主） | 前端：把感測資料抽成可估計的模型、局部運動；後端：MAP 推論，用 loop closure 消除漂移 |
| **B. 估計器：濾波 vs 最佳化（圖）** | Durrant-Whyte & Bailey I（EKF／粒子）；Stachniss 等 Sec. 3（EKF／粒子／圖）；Yue Sec. 3.2.1／3.2.2；Muhammed & Shaker Sec. 5.2.1／5.2.2；Dellaert & Kaess（圖為主、濾波為特例） | 遞迴更新、邊緣化舊狀態 vs 保留歷史約束、做全域修正；Muhammed & Shaker Sec. 3.1 的描述是濾波「marginalizing previous states」，圖「preserve a history of poses and constraints」 |
| **C. 感測器組合與耦合方式** | Lee Sec. 3–6；Xu 全文（耦合為第一軸）；Muhammed & Shaker 第一軸（LiDAR-only／LiDAR-inertial）、Sec. 5.1／5.2 | LiDAR-only／+IMU／多 LiDAR／+視覺；loosely vs tightly coupled |
| **D. 配準的「對應」與地圖表示：feature vs direct** | Lee Sec. 3（direct／feature／deep）；Jonnavithula（點對應／分佈對應／網路對應）；Muhammed & Shaker Sec. 4（feature／direct／learning）；Pomerleau（ICP 家族的形式化）；Stachniss 等 Sec. 2.3（volumetric vs feature-based） | 直接用點 vs 抽特徵；點 vs 分佈（NDT）；手工 vs 學習 |
| **E. LiDAR 型態** | Yue（2D／3D／旋轉致動）；Lee Sec. 2（成像機制、測距原理）；Muhammed & Shaker Sec. 3.2（LiDAR 特性） | 2D vs 3D；旋轉式 vs solid-state |
| **F. 實務卡關的問題面向（而非方法）** | Bailey & Durrant-Whyte II（計算複雜度、資料關聯、環境表示）；Cadena（魯棒、可擴展、表示、理論、主動）；Rosen（inference vs representation）；Lee Sec. 7（degenerative／degraded 環境、異質 LiDAR） | 以「問題」切；不同於 A–E 的「以方法／系統」切 |

觀察（都能從上列章節標題直接對回去）：

1. **LiDAR 專門的 survey 幾乎都以軸 C（感測器與耦合）與軸 D（feature／direct）為主**；通用 SLAM 的 survey 以軸 A、B、F 為主。兩邊的軸**幾乎不重疊**，沒有哪篇同時把 LiDAR 的耦合與全域一致性放在同一張分類圖，Muhammed & Shaker 2026 是最接近的一篇（軸 C 加軸 D 加軸 B，且另開 Sec. 6 處理全域功能），但太新，尚無外部評價。
2. **沒有任何一篇依年代或歷史順序切章**（歷史只出現在導言或單獨一小節，如 Yue 2.1、Thrun 2002 Sec. 2、Durrant-Whyte & Bailey Sec. II），與本課第二部分「照年份講方法」的做法不同。這與 slam-course-outlines.md 第一節「查到的來源沒有一個照年份或歷史編排」的結論一致：survey 與課程都不照年份。本課照年份講方法時，建議像現有「方法分類」表那樣用軸 B、C、D 回填，這正是 survey 的分類語言。
3. **濾波／最佳化的關係**有兩種說法：Dellaert & Kaess 說濾波是 fixed-lag smoothing 的特例（因子圖是母框架）；Stachniss 等 Sec. 3.4 另列「Relation of Paradigms」；Muhammed & Shaker 把它當作 tightly-coupled 內的兩個分支。本課「濾波器 = 只留最新一刻的因子圖」與第一種一致。
4. **LiDAR odometry 與 LiDAR SLAM 的邊界不一致**：Lee 的範圍是 odometry，沒有 loop closure 專章；Yue 把 loop closure、graph optimization 放進系統解剖；place recognition 另有專門 survey（#18、#19，各自有不同分類法）。
5. **place recognition 的兩種分類**不能混：#18 依輸入表示（局部／全域描述子、segment、語意、軌跡、地圖），#19 依問題設定（地圖型態、單次／序列、多機）。

---

## 4. 適合給初學者的（依各篇自己的說法）

| 篇 | 自述原文 | 備註 |
|---|---|---|
| Durrant-Whyte & Bailey I、II | 「aims to provide a broad introduction to this rapidly growing field」（Part I Sec. I） | 濾波時代；無 LiDAR |
| Grisetti 2010 | 「The goal of this tutorial is to enable the reader to implement the proposed methods from scratch.」 | 唯一明說「從零實作」；含 2D／3D 雷射建圖例 |
| Cadena 2016 | 「position paper and tutorial to those who are users of SLAM」；「For the non-expert reader, we recommend to read Durrant-Whyte and Bailey's SLAM tutorials」 | **自己說非專家要先讀 D-W & B**，所以不算入門 |
| Zhang, Shi, Li 的 LPR survey | 「a valuable tutorial for newcomers entering the field of place recognition」 | 只限 place recognition |
| Muhammed & Shaker 2026 | 面向「new readers who need to choose」LiDAR 系統 | 是「選型」的新手，不是學理論的新手；太新、尚無評價 |
| Thrun 2002 | 「a comprehensive introduction into the field of robotic mapping」 | 年代早；章節沒有圖最佳化 |
| Rosen 2021 | 在 Sec. 1.2 自己說要先讀 Thrun 等的書「for an elementary exposition」與上述 tutorial | 明確不是入門 |

沒有任何一篇 LiDAR 專門的 survey（Lee、Zhang 等、Yue、Jonnavithula、Xu、Pomerleau）自述是給初學者的（摘要或導言沒有這類語句；Lee、Xu、Jonnavithula 連讀者對象都沒寫）。

---

## 5. 沒找到或沒查證的

- **Semantic Scholar、Google Scholar 的引用數**：Semantic Scholar API 連續 HTTP 429，Google Scholar 未嘗試；表內數字全是 Crossref（2026-12-25）。#21、#22 的被引沒查；#8、#13 無 DOI。
- **Zhang, Shi, Li（2024）3D LiDAR SLAM survey**：Wiley 回 403，章節與分類圖只有摘要層級；找不到 arXiv 版。
- **Pomerleau 等 2015** 的章節標題：出版社頁 403，只讀到 Crossref 摘要；章名來自搜尋引擎轉述。
- **Muhammed & Shaker 2026**：只讀前約 28%，Sec. 5.2.2 與 Sec. 6–8 內容、Table 1（圖片）內容未讀。
- **Huang 2021**（IEEE 封閉）、**Bresson 等 2017**、**Thrun & Leonard 2008**、**Luo 等 2024**、**Debeunne & Vivet 2020**：只核對書目或摘要。
- **Durrant-Whyte & Bailey Part II**：只讀摘要、導言、小標題；我讀的 MIT 課程頁 PDF 授權不明，作者版是 Bailey 個人頁，內容與出版版略有不同（該頁自述）。
- **Stachniss 等 Handbook 章**：讀的是 2013 草稿，沒比對 2016 出版版。
- **Cadena Table I**：PDF 文字抽取後表格版面亂，列出的 survey 與年份由文字重組，**未目視核對圖像**。
- **作者順序衝突**：Xu 等 2022，見 #14。
- **其他可能存在但沒查的**：Huang & Dissanayake 2016 的理論章節、Dissanayake 等 2011 的 SLAM review（只在 Cadena Table I 中看到）；Cattaneo 等的 LiDAR 全域定位／loop closure 深度學習 survey；2025 之後專門的 LIO survey（搜尋只找到 Muhammed & Shaker 2026，另有 2026 年 LNEE 一篇《LiDAR-Based SLAM for Autonomous Driving: A Survey》只在 Crossref 搜尋看到書目，未讀）。
- **教學論文**：只做了兩輪搜尋，沒找到以教 SLAM 為主題的教育研究；不代表沒有。
- **Table 1／Fig.**：本檔提到的分類圖，除 Lee Fig. 1（圖說文字）、Yue 的 Fig. 1–2 與 Table 1–3、Shi 的 Fig. 3 與 Xu 的 Fig. 3 外，都沒有目視看圖。

---

## 6. 對我們的啟示

### 事實（可回到上面的章節對證）

1. 通用 SLAM 的經典 tutorial 以「濾波 → 最小平方／因子圖」的順序鋪陳：Durrant-Whyte & Bailey（濾波）→ Grisetti（圖與最小平方）→ Dellaert & Kaess（因子圖，把濾波收為 fixed-lag smoothing 的特例）。本課第 7、9 講（KF、ESKF）在前，第 5、10 講（最小平方、因子圖）夾在中間，與 Dellaert & Kaess 的母框架說法相容。
2. 現有 LiDAR survey 的主要分類軸是 **感測器組合／耦合（loosely vs tightly）** 與 **feature vs direct**；tightly coupled 再分 **filter vs graph**（Lee、Xu、Muhammed & Shaker）。本課第二部分表格「特徵／濾波或最佳化／IMU」三欄恰好是這三軸。
3. Lee 等的範圍只到 odometry（章節標題無 loop closure）；place recognition 有兩篇專門 survey，且用不同分類法（輸入表示 vs 問題設定）。
4. 通用 survey 都把 **loop closure** 當作 SLAM 與 odometry 的分界（Cadena Sec. I；Stachniss 等 Sec. 2.3；Yue Sec. 2.3）。
5. 沒有一篇 LiDAR survey 自述為初學者用；自述適合新手的是 Grisetti（從零實作）、Durrant-Whyte & Bailey（broad introduction）、LPR survey（newcomers，僅限 place recognition）。
6. 教學面唯一可引的經驗：MIT VNAV 先講流形與 Lie group 再講最佳化與 SLAM，並用 g2o GUI 在課堂視覺化；ASEE 報告說 Kalman filter 是數學先備最容易卡的單元，建議先用數值例子再抽象化。兩者都是單一課程的經驗，沒有對照實驗。
7. 沒有任何 survey 照年份編排主體章節。

### 意見（我的判斷，非論文所述）

1. **課程骨架**：建議保持「理論 → 方法」兩部分。survey 的第二層分類（軸 B、C、D）正好可以當第二部分的「方法分類」表欄位；每講結束回填一格。第二部分前面可加一張「回環不屬 odometry」的小圖（軸 A），說明 LOAM～FAST-LIO2 全是前端，pose graph 與 loop closure 在第 10、19 講。
2. **要不要補內容**：survey 反覆出現、而目前大綱沒有獨立一講的主題是 **資料關聯／outlier**（Bailey Part II、Thrun 2002 的 correspondence、Cadena 的 robustness）。第 5 講已有穩健核函數一節，可以在該節或第 6 講點名「這就是 survey 說的 data association／robustness」，不必新開一講。
3. **課程對外的進階閱讀**（挑 2–4 篇，理由是自述定位或分類軸直接對得上本課）：
   - **Grisetti 等 2010**：自述可從零實作，含 2D／3D 雷射例，對應第 5、10 講。
   - **Cadena 等 2016**：前端／後端與 MAP 的標準說法，也有 Table I 當 survey 地圖；但它自己叫非專家先讀 Durrant-Whyte & Bailey（已在第 1 講引用）。
   - **Lee 等 2024**：本課第二部分所有方法（LOAM、LeGO-LOAM、LIO-SAM、FAST-LIO 系列、KISS-ICP）分類軸最接近，且是 odometry 範圍，與本課第二部分的範圍一致；開放全文（arXiv）。缺 loop closure。
   - **Dellaert & Kaess 2017**：第 7、9、10 講「濾波是因子圖特例」的一手出處（Sec. 5.3）；但它是研究生級，只建議當進階。
   - 候補：**Pomerleau 等 2015**（配準，第 6 講）——但我只讀到摘要，且是付費專書，**引用前須自己確認章節**；**LPR survey（#18）**——若第 10 講回環偵測想延伸，它自述為 newcomers 的 tutorial。
   - 若想引一篇「最新分類」，**Muhammed & Shaker 2026** 的架構式 taxonomy 與本課最貼近，但太新（被引 2、我只讀 28%），建議等外部評價或自己通讀後再放。
4. 不建議把 Zhang, Shi, Li 2024 放進推薦清單，除非有辦法取得內文確認章節（目前只讀到摘要）。
