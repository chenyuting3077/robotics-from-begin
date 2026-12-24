# LiDAR SLAM：從理論到 FAST-LIO2 的參考資料

查詢日期：2026-12-24。出版資訊用 Crossref／arXiv 核對。

標記說明：**讀過** = 讀了論文或原始碼的相關段落；**摘要** = 只看摘要或首頁；**書目** = 只核對了作者、年份、出處。

## 1. 經典教材與教學

| 資料 | 作者／年份／出處 | 免費取得 | 深度 |
|---|---|---|---|
| Simultaneous Localisation and Mapping: Part I（貝氏濾波形式的 SLAM 問題與基本解法） | Durrant-Whyte & Bailey，2006，IEEE RAM 13(2):99–110，[DOI](https://doi.org/10.1109/mra.2006.1638022) | [Berkeley 課程頁的 PDF](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf)（非出版社正式版） | 摘要 |
| 同上 Part II（計算複雜度、資料關聯、環境表示） | Bailey & Durrant-Whyte，2006，IEEE RAM 13(3):108–117，[DOI](https://doi.org/10.1109/mra.2006.1678144) | 未找到可確認的官方免費版 | 摘要 |
| Past, Present, and Future of SLAM: Toward the Robust-Perception Age | Cadena, Carlone, Carrillo, Latif, Scaramuzza, Neira, Reid, Leonard，2016，T-RO 32(6):1309–1332 | [arXiv 1606.05830](https://arxiv.org/abs/1606.05830) | 摘要 |
| A Tutorial on Graph-Based SLAM | Grisetti, Kümmerle, Stachniss, Burgard，2010，IEEE ITS Magazine 2(4):31–43，[DOI](https://doi.org/10.1109/mits.2010.939925) | [Bonn IPB 的 PDF](https://www.ipb.uni-bonn.de/pdfs/grisetti10titsmag.pdf) | 摘要 |
| 《Probabilistic Robotics》 | Thrun, Burgard, Fox，2005，MIT Press，[出版社頁](https://mitpress.mit.edu/9780262201629/probabilistic-robotics/) | 否（付費書；出版社頁擋自動查詢，本次未能開啟驗證） | 未開啟 |
| 《State Estimation for Robotics》第二版 | Barfoot，2024 由 Cambridge University Press 出版 | 是：[作者官網 PDF](https://asrl.utias.utoronto.ca/~tdb/bib/barfoot_ser24.pdf)（封面寫 Draft of the Second Edition，2026-09-02 編譯） | 首頁 |
| SLAM Handbook: From Localization and Mapping to Spatial Intelligence | Carlone, Kim, Barfoot, Cremers, Dellaert 編，Cambridge University Press（repo 的 BibTeX 寫 2026） | 是：[官方 GitHub](https://github.com/SLAM-Handbook-contributors/slam-handbook-public-release)、[專頁](https://asrl.utias.utoronto.ca/~tdb/slam/) | README |
| 《視覺 SLAM 十四講》／英文版 | 高翔、張濤等；中文初版 2017（電子工業出版社），英譯本 Springer 2021（[DOI](https://doi.org/10.1007/978-981-16-4939-4)） | 英文版：作者的 [slambook-en repo](https://github.com/gaoxiang12/slambook-en) 有 PDF。中文版需購買；[程式碼](https://github.com/gaoxiang12/slambook2) 免費 | README |
| Stachniss 的 SLAM 課程影片 | Cyrill Stachniss（Uni Bonn） | 是：[Online Training – Mobile Robotics](https://www.ipb.uni-bonn.de/online-training-robotics/)、[MSR2 2021](https://www.ipb.uni-bonn.de/msr2-2021)、[Robot Mapping 2013/14](https://www.ipb.uni-bonn.de/robot-mapping/) | 搜尋結果與連線檢查 |
| A micro Lie theory for state estimation in robotics | Solà, Deray, Atchuthan，2018 起（v9 為 2021） | [arXiv 1812.01537](https://arxiv.org/abs/1812.01537) | 摘要 |
| Quaternion kinematics for the error-state Kalman filter | Solà，2017 | [arXiv 1711.02508](https://arxiv.org/abs/1711.02508) | 目錄 |

十四講是**視覺** SLAM；可借它的李群、非線性最佳化章節，不能當 LiDAR 教材。

## 2. LiDAR SLAM／odometry survey（2020 之後）

| 論文 | 出處 | 用途 | 深度 |
|---|---|---|---|
| Lee, Jung, Yang, Kim, *LiDAR Odometry Survey: Recent Advancements and Remaining Challenges* | Intelligent Service Robotics 17(2):95–118，2024；[arXiv 2312.17487](https://arxiv.org/abs/2312.17487)，[DOI](https://doi.org/10.1007/s11370-024-00515-8) | 依 LiDAR-only／LIO／多 LiDAR／多感測器分類，有列 FAST-LIO、FAST-LIO2。**建議當主要 survey** | 摘要 |
| Zhang, Shi, Li, *3D LiDAR SLAM: A survey* | The Photogrammetric Record 39(186):457–517，2024；[DOI](https://doi.org/10.1111/phor.12497)。未找到 arXiv 版 | 步驟、難點、開源工具、資料集、評估指標 | 摘要 |
| Yue, Zhang, Chen 等, *LiDAR-based SLAM for robotic mapping: state of the art and new frontiers* | Industrial Robot 51(2):196–205，2024；[arXiv 2311.00276](https://arxiv.org/abs/2311.00276)，[DOI](https://doi.org/10.1108/ir-09-2023-0225) | 依 LiDAR 型態（2D、3D、旋轉致動）分類 | 摘要 |
| Jonnavithula, Lyu, Zhang, *LiDAR Odometry Methodologies for Autonomous Driving: A Survey* | [arXiv 2109.06120](https://arxiv.org/abs/2109.06120)，2021；未查到期刊版 | 依 correspondence 類型分類，KITTI 比較 | 摘要 |

## 3. 通往 FAST-LIO 的方法脈絡

| 方法 | 解決什麼問題／核心想法 | 出處 | 深度 |
|---|---|---|---|
| ICP（point-to-point） | 對齊兩組 3D 形狀：反覆「找最近點 → 解剛體變換」；單調收斂到**局部**最小，所以需要初值 | Besl & McKay, 1992, TPAMI 14(2):239–256，[DOI](https://doi.org/10.1109/34.121791)（付費） | 摘要 |
| point-to-plane ICP | 不要求點對點對應：最小化點到對方表面切平面的距離 | Chen & Medioni，ICRA 1991（[PDF](https://graphics.stanford.edu/courses/cs164-10-spring/Handouts/paper_chenmedioni.pdf)）；期刊版 Image and Vision Computing 10(3):145–155, 1992，[DOI](https://doi.org/10.1016/0262-8856(92)90066-c) | 讀過（相關段） |
| GICP | 把 ICP 與 point-to-plane 放進同一個機率框架，兩邊都建局部平面（plane-to-plane） | Segal, Haehnel, Thrun, RSS 2009，[PDF](https://www.roboticsproceedings.org/rss05/p21.pdf) | 摘要 |
| NDT | 不找對應點：把空間切格、每格配一個常態分佈，用 Newton 法最佳化。原論文是 **2D** scan matching | Biber & Straßer, IROS 2003，[DOI](https://doi.org/10.1109/iros.2003.1249285) | 摘要 |
| LOAM | 掃描期間感測器在動、又要即時：抽 edge／planar 特徵，分成高頻粗略的 odometry 與低頻精細的 mapping 兩個演算法 | Zhang & Singh, RSS 2014，[PDF](https://www.roboticsproceedings.org/rss10/p07.pdf)；期刊版 Autonomous Robots 41:401–416，[DOI](https://doi.org/10.1007/s10514-016-9548-2) | 摘要與引言 |
| LeGO-LOAM | 地面車在嵌入式平台要即時：利用地面分割，兩步 Levenberg-Marquardt 分別解 6-DoF 的不同分量 | Shan & Englot, IROS 2018，[DOI](https://doi.org/10.1109/iros.2018.8594299)；[repo](https://github.com/RobustFieldAutonomyLab/LeGO-LOAM)（BSD-3-Clause） | 摘要 |
| IMU preintegration | 圖最佳化時 IMU 頻率太高：把兩個 keyframe 間的 IMU 量測在 SO(3) 流形上積成一個相對運動約束 | Forster, Carlone, Dellaert, Scaramuzza, T-RO 33(1):1–21, 2017，[arXiv 1512.02363](https://arxiv.org/abs/1512.02363) | 摘要 |
| LIO-SAM | 緊耦合 LIO 加上 loop closure 等因子：factor graph，IMU preintegration 做 de-skew 與初值，只和局部 sub-keyframes 配準 | Shan 等, IROS 2020，[arXiv 2007.00258](https://arxiv.org/abs/2007.00258)；[repo](https://github.com/TixiaoShan/LIO-SAM)（BSD-3-Clause） | 摘要 |
| KISS-ICP | 系統太複雜、參數難調：point-to-point ICP 加自適應對應門檻，不需 IMU，跨感測器用同一組參數。發表在 FAST-LIO2 **之後**，是對照組而非前身 | Vizzo 等, RA-L 8(2):1029–1036, 2023，[arXiv 2209.15397](https://arxiv.org/abs/2209.15397)；[repo](https://github.com/PRBonn/kiss-icp)（MIT） | 摘要與引言 |

## 4. FAST-LIO 與 FAST-LIO2

來源：FAST-LIO [arXiv 2010.08196v3](https://arxiv.org/abs/2010.08196)（RA-L 6(2):3317–3324, 2021，[DOI](https://doi.org/10.1109/lra.2021.3064227)）；FAST-LIO2 [arXiv 2107.06829v1](https://arxiv.org/abs/2107.06829)（T-RO 38(4):2053–2073, 2022，[DOI](https://doi.org/10.1109/tro.2022.3141876)）。以下公式與章節號依 arXiv 版；T-RO 正式版未比對。

### 4.1 系統流程（論文用的名稱）

**FAST-LIO**（Sec. III，Fig. 2）：

1. Points Accumulation：原始點累積成一個 *scan*（最短 20 ms，即最高 50 Hz）。
2. Feature Extraction：抽 planar 與 edge 特徵。
3. Forward Propagation：每來一筆 IMU 就推進狀態與共變異數。
4. Backward Propagation & Motion Compensation：從 scan 結束時間往回推，把每個點投影到 scan-end 時刻。
5. Residual Computation：點到 map 上最近平面或邊的距離。
6. State Update（iterated Kalman filter），反覆 5–6 直到收斂。
7. Map Update：特徵點轉到 global frame 併入特徵地圖（每次用 KD-tree 查最近鄰）。

初始化：靜止數秒（論文用 2 秒）估 IMU bias 與重力向量。

**FAST-LIO2**（Sec. III，Fig. 1）：Points Accumulation（10–100 ms，即 100–10 Hz）→ State Estimation（Forward Propagation、Backward Propagation、Residual Computation、State Update、Converged?）→ Mapping（On-Tree Downsampling、Point-wise Insert、Map Move? → Box-wise Delete、kNN Search、Tree Rebuild）。沒有 Feature Extraction。章節名稱另有 *Map Management*（Sec. V-A）。

### 4.2 狀態向量

`⊞`／`⊟`：在流形上「加一個小向量」與「兩狀態相減成小向量」。

| 版本 | 定義 | 流形與維度 |
|---|---|---|
| FAST-LIO 論文 | x = [ᴳR_I, ᴳp_I, ᴳv_I, b_ω, b_a, ᴳg]；LiDAR–IMU 外參 ᴵT_L 視為**已知** | SO(3) × ℝ¹⁵，18 |
| FAST-LIO2 論文 | 再加外參 ᴵR_L, ᴵp_L（線上校正） | SO(3) × ℝ¹⁵ × SO(3) × ℝ³，24 |
| 官方程式碼（[`use-ikfom.hpp`](https://github.com/hku-mars/FAST_LIO/blob/main/include/use-ikfom.hpp)） | pos, rot, offset_R_L_I, offset_T_L_I, vel, bg, ba, grav；重力用 **S2**（固定長度、只有方向 2 DoF） | **23**（和論文的 24 不同） |

IMU 運動模型（FAST-LIO2 eq. 1）：Ṙ = R⌊ω_m − b_ω − n_ω⌋∧，ṗ = v，v̇ = R(a_m − b_a − n_a) + g，bias 為 random walk，g 與外參導數為 0。
離散化：x_{i+1} = x_i ⊞ (Δt·f(x_i, u_i, w_i))，u = [ω_m, a_m]。

### 4.3 Iterated error-state Kalman filter

傳播（FAST-LIO2 eq. 6）：
- x̂_{i+1} = x̂_i ⊞ (Δt·f(x̂_i, u_i, 0))
- P̂_{i+1} = F_x̃ P̂_i F_x̃ᵀ + F_w Q_i F_wᵀ

量測模型（eq. 4、8、9）：去掉雜訊的點轉到世界座標後應落在地圖的小平面上。第 j 點、第 κ 次迭代的殘差
z_j^κ = u_jᵀ(ᴳT̂_I^κ · ᴵT̂_L^κ · ᴸp_j − q_j)，線性化為 0 ≃ z_j^κ + H_j^κ x̃^κ + v_j，v_j ~ N(0, R_j)。
u_j、q_j 是用 map 中最近 5 點擬合平面的法向量與中心。FAST-LIO（eq. 12）另有 edge 殘差（G_j = ⌊u_j⌋∧）。

MAP 問題（eq. 13）：min ‖x_k ⊟ x̂_k‖²（以 P̂_k 加權）+ Σ_j ‖z_j^κ + H_j^κ x̃^κ‖²（以 R_j 加權）。
流形修正：P = (J^κ)⁻¹ P̂_k (J^κ)⁻ᵀ，J^κ 是切空間換點的 Jacobian（eq. 11）。

更新（eq. 14、15；H、R、z 為全部點堆疊）：
- K = (Hᵀ R⁻¹ H + P⁻¹)⁻¹ Hᵀ R⁻¹
- x̂^{κ+1} = x̂^κ ⊞ ( −K z^κ − (I − KH)(J^κ)⁻¹ (x̂^κ ⊟ x̂_k) )
- 直到 ‖x̂^{κ+1} ⊟ x̂^κ‖ < ε；P̄_k = (I − KH) P

**新的 Kalman gain 為何省**（FAST-LIO Sec. III-C.4、Appendix B）：傳統式 K = P Hᵀ (H P Hᵀ + R)⁻¹ 要反矩陣的大小是 m×m（m = 量測數，上千）。新式用 matrix inverse lemma 改寫，結果相同，只需反兩個「狀態維度」n×n 的矩陣（P 與 HᵀR⁻¹H + P⁻¹）；R 因各點獨立是（區塊）對角，R⁻¹ 很便宜。直觀理由：MAP 代價函數的未知數本來就是狀態。
論文 Table II：1802 個特徵時舊式 1621 ms、新式 1.16 ms。

補充（本筆記的推導，非論文原句）：組 HᵀR⁻¹H 仍要 O(m n²)，所以整體成本對 m 是**線性**而非無關；「取決於狀態維度」指的是反矩陣。

程式碼對照（[`esekfom.hpp`](https://github.com/hku-mars/FAST_LIO/blob/main/include/IKFoM_toolkit/esekfom/esekfom.hpp) 的 `update_iterated_dyn_share_modified`）：m > n 時走新式，m < n 時走傳統式；所有點共用一個純量共變異數 `LASER_POINT_COV = 0.001`；H 只有 12 個非零欄（位置、姿態、外參），所以只算 12×12 的 HᵀH。

### 4.4 FAST-LIO2 相對 FAST-LIO 改了什麼

| 項目 | 內容 |
|---|---|
| 直接 point-to-map 註冊 | 原始點（預設 1:4 時間降採樣）直接配準到地圖的局部平面，保留細微特徵 |
| 取消 feature extraction | 不再依賴掃描型態，旋轉式與 solid-state LiDAR 都能用。官方 repo 仍保留開關 `feature_extract_enable`（預設 false） |
| ikd-Tree | 增量 k-d tree 取代地圖的 k-d tree：逐點插入、樹上降採樣、box-wise lazy delete、部分子樹重建（大子樹在第二執行緒） |
| Map Management | 只保留 LiDAR 周圍邊長 L 的立方體（預設 1000 m）；偵測球碰到邊界就平移並刪除區塊 |
| 線上外參校正 | 狀態由 18 → 24 維 |
| IKFoM | 濾波器改用 on-manifold 工具箱實作 |
| 效能 | 論文宣稱大型室外可到 100 Hz，並支援 ARM |

實驗預設值（Sec. VI 的 Implementation）：地圖解析度 0.5 m、α_bal = 0.6、α_del = 0.5、N_max = 1500。

讀程式碼會看到、論文沒寫或不同的地方（[`laserMapping.cpp`](https://github.com/hku-mars/FAST_LIO/blob/main/src/laserMapping.cpp)，commit `7cc4175`）：
- 第 5 近鄰距離平方 > 5 的點丟棄；平面擬合門檻 0.1 m；再用 `s = 1 − 0.9·|d|/√‖p‖ > 0.9` 篩選。
- 最近鄰只在上一次迭代已收斂（`converge` 旗標）時重搜，其他迭代沿用舊對應、只重算殘差。
- 迭代上限參數 `max_iteration`（程式預設 4；越大越準越慢，後半為常識推測）。
- 程式參數 `cube_side_length`、`det_range` 的預設值是 200、300，與論文的 L = 1000 m 不同；以 launch／config 為準（`mapping_avia.launch` 是 `cube_side_length` 1000、`max_iteration` 3）。

### 4.5 IKFoM 與 ikd-Tree

- **IKFoM**：He, Xu, Zhang, *Kalman Filters on Differentiable Manifolds*，[arXiv 2102.03804](https://arxiv.org/abs/2102.03804)（摘要與引言）。用 ⊞／⊟ 加上 ⊕ 定義流形上系統的標準形式，把「流形限制」和「系統行為」分開；使用者只提供系統模型，工具箱支援 ℝᵐ × SO(3)… × S2… 的 iterated Kalman filter。[repo](https://github.com/hku-mars/IKFoM)。
- **ikd-Tree**：Cai, Xu, Zhang，[arXiv 2102.10808](https://arxiv.org/abs/2102.10808)（摘要與引言）。只用新點增量更新 k-d tree 並監控平衡；摘要稱耗時僅靜態 k-d tree 的 4%。細節另見 FAST-LIO2 Sec. V。[repo](https://github.com/hku-mars/ikd-Tree)。

### 4.6 授權

[FAST_LIO](https://github.com/hku-mars/FAST_LIO)、[ikd-Tree](https://github.com/hku-mars/ikd-Tree)、[IKFoM](https://github.com/hku-mars/IKFoM) 三個 repo 的 LICENSE 皆為 **GPL-2.0**（GitHub API 與 LICENSE 檔確認）。網站若直接引用、改寫它們的程式碼需遵守 GPL-2.0；自己重寫示意程式較單純（非法律意見）。

## 5. 建議的教學順序

順序是本筆記的編排建議。

| # | 要回答的問題 | 前置 | 最適合引用 |
|---|---|---|---|
| 1 | LiDAR 量到什麼？為什麼一個 scan 裡的點時間不同？ | 無 | Lee 等 survey 的 LiDAR 章；LOAM 引言 |
| 2 | SLAM 在解什麼？odometry 和 SLAM（有 loop closure）差在哪？ | 1 | Durrant-Whyte & Bailey Part I；Cadena 2016 |
| 3 | 3D 的位置與旋轉怎麼表示、怎麼「加減」？ | 向量、矩陣 | Solà micro Lie theory |
| 4 | 兩團點雲怎麼對齊？ | 3、最小平方法 | Besl & McKay |
| 5 | 為什麼點到平面比點到點好用？ | 4、法向量 | Chen & Medioni；GICP（NDT 作另一條路） |
| 6 | 沒有完美量測時，怎麼合併「預測」和「觀測」？ | 高斯分佈 | 《Probabilistic Robotics》；Barfoot |
| 7 | 旋轉不能直接相加時 Kalman filter 怎麼做？為什麼要迭代？ | 3、6 | Solà ESKF；IKFoM |
| 8 | IMU 量什麼、bias 與重力怎麼處理、怎麼往前推？ | 3、7 | Solà ESKF；FAST-LIO Sec. III-B |
| 9 | 怎麼即時做 LiDAR odometry？特徵法的取捨？ | 1、5 | LOAM；LeGO-LOAM |
| 10 | 鬆耦合、緊耦合、濾波、圖最佳化差在哪？ | 7–9 | Grisetti tutorial；Forster；LIO-SAM |
| 11 | 掃描中的運動失真怎麼用 IMU 倒推修正？ | 8 | FAST-LIO Sec. III-C.1–2 |
| 12 | 一個點怎麼變成殘差與 Jacobian？ | 5、7、11 | FAST-LIO2 Sec. IV-A、IV-B |
| 13 | 上千個量測怎麼算得動？ | 12、矩陣反矩陣 | FAST-LIO Sec. III-C.4、Appendix B |
| 14 | 完整的 FAST-LIO 一個週期長什麼樣？（**里程碑 1**） | 9–13 | FAST-LIO Fig. 2、Algorithm 1 |
| 15 | 為什麼可以不抽特徵？ | 14 | FAST-LIO2 Sec. I、IV |
| 16 | 地圖一直長大，最近鄰怎麼維持快速？ | k-d tree | ikd-Tree；FAST-LIO2 Sec. V |
| 17 | FAST-LIO2 整體與限制：沒有 loop closure，漂移怎麼辦？（**里程碑 2**） | 15、16 | FAST-LIO2；Cadena 2016；Lee 等 survey |

單元 17 的「沒有 loop closure」是依兩篇論文的系統流程（無該方塊）判斷。

## 6. 查不到與互相矛盾之處

- **狀態維度**：FAST-LIO2 論文 24 維（g ∈ ℝ³），官方程式碼 23 維（g ∈ S2）。教學時要講明用哪一個。
- **FAST-LIO 內文**：Sec. III-B 定義的狀態沒有外參，但 backward propagation 段落說 f(x_j, u_j, 0) 最後三個區塊是 gyro bias、accelerometer bias、**extrinsic**；依 eq. 3 應是重力之類的項（推測筆誤，對照 eq. 3 即可驗證）。
- **FAST-LIO 的複雜度說法**：related work 寫 Kalman filter 對量測維度是 O(m²)，但同篇 Table II 的舊式耗時成長快於平方；教學時說「反 m×m 矩陣」即可。
- **‖·‖_M 記號**：FAST-LIO 定義為 xᵀMx（配 P⁻¹），FAST-LIO2 定義為 xᵀM⁻¹x（配 P）；意思相同，抄公式時別混用。
- **版本**：FAST-LIO2 只讀 arXiv v1 與 repo 內的 `doc/Fast_LIO_2.pdf`（同樣寫 24 維），未比對 T-RO 正式版。
- **ikd-Tree、IKFoM 論文**：只確認 arXiv 版，未查到期刊／會議版本。
- **未取得全文**：Besl & McKay、NDT、LeGO-LOAM、Durrant-Whyte Part II 只看摘要。Grisetti 的 Freiburg 舊連結連不上，改用 Bonn 版。《Probabilistic Robotics》出版社頁回 403；網路上的大學伺服器掃描檔授權不明，不引用。
- **survey 缺口**：沒找到 2025–2026 年專門的 LiDAR-inertial odometry survey（只做了少量搜尋，不代表不存在）。

## 7. 第 1 講查證

查證日期：2026-12-24。只採一手來源。頁碼是所連 PDF 檔的頁次（arXiv／作者版，不是期刊頁碼）。

### 7.1 Durrant-Whyte & Bailey 2006 Part I

出處：[作者版 PDF](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/Durrant-Whyte_Bailey_SLAM-tutorial-I.pdf)（讀過 Sec. I–III）。

**(a) 定義句：成立。** Abstract，p.1（`it's` 是原文筆誤）：

> "SLAM is the process by which a mobile robot can build a map of an environment and at the same time use this map to compute it's own location."

Sec. I 另有 "placed at an unknown location in an unknown environment and for the robot to incrementally build a consistent map of this environment while simultaneously determining its location within this map"。

**(b) P(x_k, m | Z_{0:k}, U_{0:k}, x_0)：成立。** Sec. III-B eq. (1)，p.3。符號（Sec. III-A，pp.2–3）：

- x_k：k 時刻載具的狀態（位置與朝向）。
- m：所有 landmark 的位置集合，假設不隨時間改變。
- Z_{0:k}：到 k 為止的所有 landmark 觀測。
- U_{0:k}：到 k 為止的所有控制輸入。
- x_0：初始狀態。

論文稱它是 "the joint posterior density of the landmark locations and vehicle state (at time k)"。注意它是針對 landmark 地圖寫的，不是點雲地圖。

**(c) 雞生蛋問題：需修正。** 全文沒有 "chicken"／"egg" 字樣，不能說這篇用了雞生蛋比喻。它的相近說法是 Fig. 1 圖說（p.2）"A simultaneous estimate of both robot and landmark locations is required."，以及 Sec. III-B／C 說：已知位置才能單獨建圖、已知地圖才能單獨定位，而聯合 posterior 不能拆成兩者相乘。

若要引一句「互相依賴」的原文，用 gmapping 論文 Sec. I（[PDF](https://www.ipb.uni-bonn.de/wp-content/papercite-data/pdf/grisetti07tro.pdf)，p.1）：

> "for localization a robot needs a consistent map and for acquiring a map a robot requires a good estimate of its location. This mutual dependency between the pose and the map estimates makes the SLAM problem hard"

### 7.2 Cadena et al. 2016

出處：[arXiv 1606.05830](https://arxiv.org/abs/1606.05830)（讀過 Sec. I 與 Sec. II 開頭）。

**(a) odometry vs SLAM：成立。** Sec. I，pp.2–3：

> "if we sacrifice loop closures, SLAM reduces to odometry."

> "In the absence of a map, dead-reckoning would quickly drift over time; on the other hand, using a map […] the robot can “reset” its localization error by re-visiting known areas (so-called loop closure)."

補充：「幾公尺就不能用」那句講的是 wheel odometry；同段也說近年的 visual-inertial odometry 漂移很小（"< 0.5% of the trajectory length"）。網頁寫「odometry 會累積漂移」即可，不要寫成「odometry 很快就不能用」。

**(b) front-end／back-end：成立。** Sec. II，p.4：

> "The front-end abstracts sensor data into models that are amenable for estimation, while the back-end performs inference on the abstracted data produced by the front-end."

**(c) MAP／factor graph 是標準框架：成立（措辭要準）。** Sec. II，p.5："The current de-facto standard formulation of SLAM has its origins in the seminal paper of Lu and Milios […] All these approaches formulate SLAM as a maximum a posteriori estimation problem, and often use the formalism of factor graphs"。標準的是 MAP；factor graph 是「常用」的表示法。FAST-LIO 系列走的是濾波器路線。

### 7.3 Time-of-flight：d = c·t/2

**成立**（t 是來回時間）。TI application report [SNOAA63](https://www.ti.com/lit/an/snoaa63/snoaa63.pdf)（2020-10），p.2 eq. (1)：

> "Dividing this value by two gives the time it takes for the light to reach just the target object. The equation for distance can then be defined as: d=(c*t)/2"

這是晶片商講光學測距的通用原理，不是某一台 LiDAR 的文件。旋轉式 LiDAR 端，VLP-16 datasheet 寫 UDP 封包含 "Time of Flight Distance Measurement"。

### 7.4 旋轉式多線 LiDAR：Velodyne VLP-16

**成立。** 官方 datasheet 63-9229 Rev-K（Ouster 官網的 [Puck Datasheets.zip](https://data.ouster.io/downloads/datasheets/velodyne/Puck%20Datasheets.zip)；Velodyne 已併入 Ouster），Specifications 頁：

| 項目 | 原文 |
|---|---|
| 線數 | "16 Channels" |
| 轉速 | "Rotation Rate: 5 Hz – 20 Hz" |
| 點率 | "~300,000 points per second"（single return）、"~600,000"（dual return） |
| 量測距離 | "Measurement Range: 100 m" |

FoV 為水平 360°、垂直 ±15°。

### 7.5 Livox Avia

**FAST-LIO 用 Avia：成立，但不是唯一。** [FAST-LIO](https://arxiv.org/abs/2010.08196) Sec. IV，p.6："a small-scale quadrotor that can carry a Livox Avia LiDAR with 70° FoV"。同篇與 LINS 的比較用的是 Velodyne VLP-16 資料（p.7），網頁別寫成「FAST-LIO 實驗只用 Avia」。

**規格：成立。** [官方規格頁](https://www.livoxtech.com/avia/specs)與[官方 User Manual v1.0（2020.10）](https://terra-1-g.djicdn.com/65c028cd298f4669a7f0e40e50ba1131/demo/avia/Livox%20AVIA%20User%20Manual_EN.pdf)：

- 掃描：支援 non-repetitive 與 repetitive 兩種（手冊 "Alternative Scanning Patterns"）。「Avia 是非重複掃描」要改成「Avia 可選非重複掃描」。
- 點率：240,000 points/s（first or strongest return）、480,000（dual）、720,000（triple）。
- FoV：非重複 70.4°（水平）× 77.2°（垂直）；重複 70.4° × 4.5°。
- IMU：手冊 p.4 "The model of the built-in inertial measurement unit (IMU) is BMI088 and the push frequency is 200 Hz."

### 7.6 Motion distortion

**成立。**

- LOAM（[RSS 2014 PDF](https://www.roboticsproceedings.org/rss10/p07.pdf)）Fig. 1 圖說，p.1："Since the laser points are received at different times, distortion is present in the point cloud due to motion of the lidar"。Abstract："The problem is hard because the range measurements are received at different times, and errors in motion estimation can cause mis-registration of the resulting point cloud."
- [FAST-LIO](https://arxiv.org/abs/2010.08196) Sec. I，p.1："laser points in a scan are always sampled at different times, resulting in motion distortion that will significantly degrade a scan registration"。
- [FAST-LIO2](https://arxiv.org/abs/2107.06829) Sec. I，p.1："LiDAR points are usually sampled sequentially while the sensor undergoes continuous motion. This procedure creates significant motion distortion"。

**官方程式碼的每點時間欄位**（commit `7cc4175`，只記欄位名稱）：

| 來源 | 輸入欄位 | 位置 |
|---|---|---|
| Livox | `offset_time`，除以 1e6 存進 `curvature` | [preprocess.cpp L122](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.cpp#L122)、[L174](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.cpp#L174) |
| Ouster | `t` × `time_unit_scale` | [L226](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.cpp#L226)、[L275](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.cpp#L275) |
| Velodyne | `time` × `time_unit_scale` | [L344](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.cpp#L344)、[L413](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.cpp#L413)；欄位定義 [preprocess.h L45](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/preprocess.h#L45) |

- 內部一律借用點型別的 `curvature` 欄位存時間，單位 ms（L174 註解 "curvature unit: ms"）；它不是曲率。
- 去畸變時在 [IMU_Processing.hpp L323–325](https://github.com/hku-mars/FAST_LIO/blob/7cc4175/src/IMU_Processing.hpp#L323-L325) 除以 1000 轉成秒。
- Velodyne 資料沒有逐點時間時，程式改用方位角與轉速推算。
- Livox [`CustomPoint.msg`](https://github.com/Livox-SDK/livox_ros_driver/blob/master/livox_ros_driver/msg/CustomPoint.msg) 寫 `offset_time` 是 "offset time relative to the base time"，沒寫單位；由「除以 1e6 得 ms」判斷是 ns。

### 7.7 FAST-LIO／FAST-LIO2 有沒有 loop closure

兩者的系統流程都沒有 loop closure，但**明說的只有 FAST-LIO2**。

- FAST-LIO2：**成立。** Sec. VI（Accuracy Evaluation），p.12："Since FAST-LIO2 is an odometry without any loop detection or correction […] the loop closure module of LILI-OM and LIO-SAM was deactivated"。
- FAST-LIO：**需修正。** arXiv v3 全文沒有 "loop" 字樣，結論也沒有 limitations／future work 提到它。只能寫「論文的系統流程沒有 loop closure」（本筆記判斷），不能寫「論文明說沒有」。
- 第 5 節註記的「依兩篇論文的系統流程（無該方塊）判斷」，對 FAST-LIO2 現在有明文可引。

附帶：LOAM 也明說沒有（p.8："Since the current method does not recognize loop closure, our future work involves developing a method to fix motion estimation drift by closing the loop."）。

### 7.8 粒子濾波 SLAM

**FastSLAM：成立。** M. Montemerlo, S. Thrun, D. Koller, B. Wegbreit, "FastSLAM: A Factored Solution to the Simultaneous Localization and Mapping Problem," AAAI 2002, pp. 593–598（頁碼來自 DBLP 書目；[全文](http://robots.stanford.edu/papers/montemerlo.fastslam-tr.pdf)是作者版）。核心想法：把 posterior 分解成「機器人路徑」與「給定路徑後的各 landmark」，前者用粒子、後者各自獨立估計。Abstract："an exact factorization of the posterior into a product of conditional landmark distributions and a distribution over robot paths"。

**gmapping：成立。** G. Grisetti, C. Stachniss, W. Burgard, "Improved Techniques for Grid Mapping With Rao-Blackwellized Particle Filters," IEEE T-RO 23(1):34–46, 2007，[DOI](https://doi.org/10.1109/tro.2006.889486)（Crossref 核對；[作者版 PDF](https://www.ipb.uni-bonn.de/wp-content/papercite-data/pdf/grisetti07tro.pdf)）。每個粒子帶一張自己的 grid map。論文本身是講 RBPF grid mapping，gmapping 是其實作的通稱（本次未查 repo）。

## 8. Faster-LIO 與 Point-LIO

查詢日期：2026-12-24。只讀摘要與官方 repo README，未讀全文。

| 方法 | 改進什麼 | 出處 | 讀到哪 |
|---|---|---|---|
| Faster-LIO | 以 FAST-LIO2 為基礎，把地圖的 ikd-Tree 換成增量體素 iVox（linear 與 PHC 兩種），支援增量插入與平行的近似 k 近鄰查詢；摘要稱固態 LiDAR 每個 scan 1000–2000 Hz、32 線旋轉式超過 200 Hz，精度同級 | Bai, Xiao, Chen, Wang, Zhang, Gao，RA-L 7(2):4861–4868，2022，[DOI](https://doi.org/10.1109/LRA.2022.3152830)；[IEEE 頁](https://ieeexplore.ieee.org/document/9718203) | 摘要（搜尋摘要提到 README 說比 FAST-LIO2 快約 1.5–2 倍，未開官方 repo 核對） |
| Point-LIO | 不再把點累積成一幀，每個點到就更新一次狀態（point-by-point）；摘要稱 odometry 輸出 4–8 kHz，IMU 量測飽和時仍可處理到 75 rad/s 的角速度，在競速無人機與自轉無人機上測試 | He, Xu, Chen, Kong, Yuan, Zhang，Advanced Intelligent Systems，2023 年 7 月，文章 2200459，[DOI](https://doi.org/10.1002/aisy.202200459)（開放取用）；[repo](https://github.com/hku-mars/Point-LIO) | 摘要與 README |

- **Faster-LIO 速度數字有出入**：論文摘要說 32 線旋轉式 LiDAR 超過 200 Hz，搜尋到的某個 repo README 寫超過 100 Hz（未確認是不是官方 repo）；教學引用論文摘要的數字。
- 兩者的授權、狀態維度與演算法細節尚未查，寫那一講前要讀全文。
