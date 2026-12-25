# FAST-LIO2（及其所建立在其上的 FAST-LIO）研究筆記

用途：給「由上而下」講解 FAST-LIO2 的課程當素材。所有論述都標出處；找不到或兩個一手來源互相矛盾的地方，在 §11、§12 集中列出，內文也用 **【矛盾】**、**【未找到】**、**【推測】** 標記。

## 0. 來源與版本

只用一手來源。二手文章未使用。

| 代號 | 來源 | 取得方式 / 版本 |
|---|---|---|
| **L2** | Xu et al., "FAST-LIO2: Fast Direct LiDAR-Inertial Odometry", arXiv 2107.06829（IEEE T-RO 2022） | arXiv e-print LaTeX 原始碼（`main.tex`）；只有 v1（arXiv abs 頁：Submitted 14 Jul 2021）。章節與公式編號以 ar5iv 對 LaTeX 渲染的編號核對（§IV 共 Eq.(1)–(16)；§V 有 Eq.(17)–(19)）。**未**與 T-RO 正式出版版對照。 |
| **L1** | Xu & Zhang, "FAST-LIO: A Fast, Robust LiDAR-inertial Odometry Package by Tightly-Coupled Iterated Kalman Filter", arXiv 2010.08196（IEEE RA-L 2021） | arXiv e-print LaTeX（`IEKF_ICRAsubmission.tex`，即最新版，arXiv 有 v1–v3）。§III 共 Eq.(1)–(21)，附錄 Eq.(22)(23)。**未**與 RA-L 正式版對照。 |
| **code** | https://github.com/hku-mars/FAST_LIO，shallow clone，commit `7cc4175de6f8ba2edf34bab02a42195b141027e9`（2024-07-23）。只讀，未編譯未執行。 | 這是 FAST-LIO2 時代的程式（README「FAST-LIO 2.0 (2021-07-05 Update)」），**不是** FAST-LIO 第一版程式。第一版程式（舊 commit）未檢查。 |
| **ikd** | https://github.com/hku-mars/ikd-Tree，checkout 到 FAST_LIO 的 submodule 指定 commit `e2e3f4e9d3b95a9e66b1ba83dc98d4a05ed8a3c4`（branch `fast_lio`，2022-02-08） | FAST_LIO 的 `include/ikd-Tree` 在 clone 內是空資料夾（submodule 沒展開，`.gitmodules` 指向 branch `fast_lio`），所以另外 clone。 |
| **IKFoM**（vendored） | FAST_LIO 內的 `include/IKFoM_toolkit/` | 直接 vendored 在 FAST_LIO repo，版本即 FAST_LIO 該 commit。 |

引用格式：`[L2 §IV-B-3, Eq.(14)]`；程式 `[code laserMapping.cpp:960]`、`[ikd ikd_Tree.cpp:1335-1357]`、`[code esekfom.hpp:1715-1812]`（`esekfom.hpp` 指 `include/IKFoM_toolkit/esekfom/esekfom.hpp`）。程式路徑相對於 FAST_LIO repo 根目錄；`laserMapping.cpp`、`preprocess.cpp`、`IMU_Processing.hpp` 在 `src/`，`use-ikfom.hpp`、`common_lib.h` 在 `include/`。

### License（照原文記錄）

- **FAST_LIO**：`LICENSE` 是 FSF 的 "GNU GENERAL PUBLIC LICENSE Version 2, June 1991" 全文（339 行，無額外附註）；GitHub API 判定 `GPL-2.0`。README 沒有講 license。`package.xml:15` 寫 `<license>BSD</license>`，作者欄是 LOAM 的 Ji Zhang，maintainer 是 `claydergc`——**【矛盾】** 與 `LICENSE` 不一致，推測是從 LOAM 範本沿用的殘留（推測；無法從 repo 驗證）。
- **IKFoM**：有 vendored（`include/IKFoM_toolkit/`），**沒有**附獨立 LICENSE 檔，但檔頭各自帶 BSD 三條款式聲明：
  - `esekfom/esekfom.hpp`、`esekfom/util.hpp` 檔頭：「Copyright (c) 2019--2023, The University of Hong Kong. All rights reserved. Author: Dongjiao HE」，條款含「Neither the name of the Universitaet Bremen nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.」
  - `mtk/` 底下多數檔案同時有 HKU 的 2019–2023 聲明與「Copyright (c) 2008--2011, Universitaet Bremen」（Author: Christoph Hertzberg）；`mtk/types/wrapped_cv_mat.hpp` 是「Copyright (c) 2010--2011, Universitaet Bremen and DFKI GmbH」。
  - 上游 repo `hku-mars/IKFoM` 的根目錄有 `LICENSE`，GitHub API 判定 `GPL-2.0`（我沒有讀其全文）。vendored 檔頭（BSD 式）與上游 repo 整體 license（GPL-2.0）看起來不同，**不確定**兩者如何並存。
- **ikd-Tree**：在 FAST_LIO 指定的 commit `e2e3f4e`（branch `fast_lio`）只有 3 個檔案：`README.md`（2 行）、`ikd_Tree.cpp`、`ikd_Tree.h`；**沒有 LICENSE 檔，原始碼檔頭也沒有 license 聲明**（`ikd_Tree.cpp` 檔頭只有 "Description / Author: Yixi Cai"）。上游 `main` branch 有 `LICENSE`，GitHub API 判定 `GPL-2.0`。因此「FAST_LIO 實際使用的那版 ikd-Tree」沒有明文 license。
- 其他 vendored 檔（`matplotlibcpp.h`、`so3_math.h`、`Exp_mat.h`）的 license 未逐一檢查。

---

## 1. 整條管線（課程骨幹）

論文的系統圖是 **[L2 Fig. 1]**（紅色虛線框 = State Estimation，藍色虛線框 = Mapping）；FAST-LIO 的是 **[L1 Fig. 2(a)]**。文字描述：**[L2 §III]**。下面把兩者與程式對在一起，每一塊寫「吃什麼、吐什麼」。

| # | 區塊 | 輸入 | 輸出 | 出處 |
|---|---|---|---|---|
| 0 | **Preprocess** | LiDAR 原始點（driver 的一則訊息）；每點有時間戳 | 點雲，每點帶「相對 scan 起點的時間」（程式借用 `curvature` 欄位存，單位 ms）；做 blind 距離濾除與 `point_filter_num` 稀疏化 | `[code preprocess.cpp:112-180]`；論文只在 [L2 §VI-A] 提到「1:4 temporal downsampling」 |
| 1 | **Points accumulation** → scan | 連續取樣的原始點 | 一個 scan（10 ms–100 ms 累積，對應 100 Hz–10 Hz 更新） | `[L2 §III]`；FAST-LIO 最短 20 ms（最高 50 Hz）`[L1 §III-B-4]`。程式裡 scan 邊界由 driver 訊息決定，`lidar_end_time = lidar_beg_time + 最後一點的 offset time` `[code laserMapping.cpp:386-394]` |
| 2 | **Forward propagation** | 上一輪 x̄_{k-1}, P̄_{k-1}；scan 期間每個 IMU 量測 (ω_m, a_m) | scan 終點的預測 x̂_k, P̂_k（每個 IMU 量測做一步） | `[L2 §IV-B-1, Eq.(6)(7)]`、`[L1 §III-C-1, Eq.(4)(5)(8)]` |
| 3 | **Backward propagation**（motion compensation / 去畸變） | scan 內每點的取樣時間 ρ_j、IMU 量測、x̂_k | 每個點被投影到 scan 終點時刻的 LiDAR frame（所有點等同於「同時」在 t_k 取樣） | `[L1 §III-C-2, Eq.(9)(10)]`、`[L2 §IV-A-2]`（L2 只簡述並引 L1） |
| 4 | （僅程式）scan 內體素降採樣 | 去畸變後的點 | `feats_down_body`，VoxelGrid leaf = `filter_size_surf`（launch 預設 0.5 m） | `[code laserMapping.cpp:903-905]`，`[code launch/mapping_avia.launch:11]`。**論文沒提這一步**，見 §11 |
| 5 | **Iterated update**（紅框右半）：Residual computation → State update → Converged? | x̂_k, P̂_k；降採樣後的點；ikd-Tree（kNN 查詢） | x̄_k, P̄_k；有效點（通過平面檢查的點） | `[L2 §IV-B-2,3; Alg. 1]` |
| 5a | 　Residual computation | 當前迭代估計 x̂_k^κ、點 ^L p_j、map | 每個有效點的 z_j（點到平面距離）、H_j | `[L2 Eq.(9)]` |
| 5b | 　State update | z, H, P̂_k, R | x̂_k^{κ+1}（Kalman gain 用「新公式」） | `[L2 Eq.(14)]`；`[L1 Eq.(20)]` |
| 6 | **Odometry output** | 收斂後的 x̄_k, P̄_k | 里程計（10–100 Hz） | `[L2 Fig. 1]`、`[L2 Eq.(15)]` |
| 7 | **Mapping**（藍框）：Point-wise insert（含 on-tree downsampling）、Map move?→Box-wise delete、Unbalanced?→Tree rebuild | x̄_k 把整個 scan 轉到 G：^G p̄_j = ^G T̄_{I_k} ^I T̄_L ^L p_j | 更新後的 ikd-Tree（地圖） | `[L2 Eq.(16)]`、`[L2 §V]`；圖上 Odometry Output 箭頭同時送到 Mapping 與 Forward Propagation（回饋下一輪） |
| 8 | 地圖回饋給下一輪 residual 的 kNN | ikd-Tree | 5 個最近點 | `[L2 Fig. 1 "kNN Search"]`、`[L2 §IV-B-2]` |

**FAST-LIO（第一版）的差異** `[L1 Fig. 2(a), §III-A]`：LiDAR 先過 **Feature Extraction**（planar + edge，Pre-Processing 綠框），之後與 IMU 一起進 iterated Kalman filter；更新後的 feature points 加進 **Map (History Feature Points)**，並從中 **Retrieve Sub-Map** 給下一輪用。L2 描述 FAST-LIO 的子地圖做法：「retrieves map points in the current FoV to build a new static k-d tree for kNN search at every step」`[L2 §VII-B-1]`。

**程式裡的實際順序**（`main()` 迴圈，`[code laserMapping.cpp:865-976]`）與論文圖有兩處排列差異，講課時要留意：

1. 一個 scan 取到後：`p_imu->Process(...)`（內含 forward propagation + 去畸變）`:888` → 算 `pos_lid`（LiDAR 在 G 的位置）`:890` → **先做 `lasermap_fov_segment()`（map move 檢查與 box delete）`:901`** → 體素降採樣 `:904-905` → 若 ikd-Tree 尚空則用此 scan 建樹並跳過 `:909-921` → `kf.update_iterated_dyn_share_modified(...)`（iterated update）`:960` → `publish_odometry` `:972` → **`map_incremental()`（插入地圖）`:976`**。
   論文 Fig. 1 把 "Map Move?" 畫在 Mapping 方塊內、接在 odometry 之後；程式是在本輪 registration「之前」、用「預測狀態」的位置做 map move。**【與論文圖的次序不同】**
2. 第一個 scan 只記時間就 `continue`（`:871-877`）；IMU 初始化吃 `MAX_INI_COUNT=10` 個 IMU 量測 `[code IMU_Processing.hpp:30, 366]`，初始化期間 `UndistortPcl` 不執行；前 `INIT_TIME=0.1` s 內 `flg_EKF_inited=false` `[code laserMapping.cpp:63, 898-899]`。

---

## 2. 座標系、符號、狀態向量、⊞/⊟

### 2.1 座標系與符號

- **G**：global frame。「Take the first IMU frame (denoted as I) as the global frame (denoted as G)」`[L2 §IV-A-1]`；L1 同：「the first IMU frame, denoted as G」`[L1 §III-B-2]`。
- **I**：IMU body frame（兩篇都「Taking the IMU frame as the body frame of reference」`[L1 §III-B-2]`）。
- **L**：LiDAR frame。^I T_L = (^I R_L, ^I p_L)：LiDAR 到 IMU 的外參 `[L2 §IV-A-1]`。
- 下標：`I_k`/`L_k` = 時刻 t_k（scan 終點）的 IMU / LiDAR frame；`I_j`/`L_j` = 該點取樣時刻 ρ_j；`I_i` = IMU 取樣時刻 τ_i `[L1 Table I]`。
- 估計值記號 `[L1 Table I]`：x（真值）、x̂（propagated）、x̄（updated）、x̃（誤差，x̃ = x ⊟ x̄ 之類）、x̂^κ（iterated filter 第 κ 次）、ˇx_j（back propagation 中相對 x_k 的估計）。
- 慣例：^G R_I 把 I frame 的向量轉到 G；點的變換 ^G p = ^G T_{I_k} ^I T_L ^L p `[L2 Eq.(4)]`。
- 程式裡 global frame 在 ROS 發布時叫 `camera_init`、body 叫 `body` `[code laserMapping.cpp:619, 799]`。

### 2.2 狀態向量與維度

**FAST-LIO2**（外參在狀態內，可線上校正）`[L2 §IV-A-1，Eq.(2) 之後的未編號式]`：

- 流形：M ≜ SO(3) × R¹⁵ × SO(3) × R³，**dim(M) = 24**
- x ≜ [ ^G R_Iᵀ, ^G p_Iᵀ, ^G v_Iᵀ, b_ωᵀ, b_aᵀ, ^G gᵀ, ^I R_Lᵀ, ^I p_Lᵀ ]ᵀ
- 輸入 u = [ω_m; a_m]；雜訊 w = [n_ω; n_a; n_bω; n_ba]（12 維）

**FAST-LIO**（外參「已知」、不在狀態內）`[L1 Eq.(3)]`：M = SO(3) × R¹⁵，**dim(M) = 18**；x = [^G R_I, ^G p_I, ^G v_I, b_ω, b_a, ^G g]；外參 ^I T_L 當已知常數 `[L1 §III-B-2]`。

**程式的狀態**`[code use-ikfom.hpp:12-21]`，順序**與論文不同**：`pos(R³), rot(SO3), offset_R_L_I(SO3), offset_T_L_I(R³), vel, bg, ba, grav(S2)`。重點：**gravity 在程式裡是 S² 流形（2 DoF）**（`typedef MTK::S2<double, 98090, 10000, 1> S2`，`:8`），所以誤差狀態是 **23 維**，雜訊 12 維，`get_f` 回傳 24 維（ambient）、`df_dx` 是 24×23 `[code use-ikfom.hpp:47, 61]`。
**【矛盾】** 論文寫 ^G g ∈ R³、dim = 24，且全文（L1、L2 LaTeX 原始碼）搜不到 S² / sphere 的字樣；程式是 S²、23 維。IKFoM 論文（he2021embedding, arXiv 2102.03804，兩篇都引用）應該有 S² 的定義，但**我沒有讀它**（§12）。

初始共變異數 `[code IMU_Processing.hpp:204-211]`：pos、rot、vel 為單位陣（1）；外參 rot/trans 各 1e-5；bg 1e-4；ba 1e-3；g（2 維）1e-5。（程式索引：0-2 pos、3-5 rot、6-8 offset_R、9-11 offset_T、12-14 vel、15-17 bg、18-20 ba、21-22 grav。）

### 2.3 ⊞ / ⊟

定義 `[L1 §III-B-1]`（L2 只說「Based on the ⊞ operation defined in [L1]」`[L2 §IV-A-1]`）：

- ⊞ : M × Rⁿ → M；⊟ : M × M → Rⁿ（M 局部同胚於 Rⁿ，用它們在 tangent space 與流形間來回）
- M = SO(3)：**R ⊞ r = R Exp(r)**；**R₁ ⊟ R₂ = Log(R₂ᵀ R₁)**
- M = Rⁿ：a ⊞ b = a + b；a ⊟ b = a − b
- 複合流形 SO(3)×Rⁿ：逐分量施作
- 性質：(x ⊞ u) ⊟ x = u；x ⊞ (y ⊟ x) = y
- Exp(r) = I + (r/‖r‖) sin‖r‖ + (r²/‖r‖²)(1 − cos‖r‖)；其中 r 是以 ⌊r⌋∧ 理解（原文式子直接寫 r，是符號濫用；此為我的解讀）

誤差狀態：δθ = Log(^G R̄_Iᵀ ^G R_I)，其餘為加法誤差；好處是姿態不確定性可用 3×3 共變異數表示（最小表示）`[L1 §III-C 開頭]`。

離散模型：x_{i+1} = x_i ⊞ (Δt · f(x_i, u_i, w_i))，Δt 為 IMU 取樣週期 `[L1 Eq.(2)]`、`[L2 Eq.(2)]`；L1 明說用 **zero-order holder** 離散化 `[L1 §III-B-3]`。

**【矛盾】（f 的位置列）** L2 的 f 位置列是 ^G v_I + ½(R(a_m − b_a − n_a) + g)Δt `[L2 §IV-A-1，f 的定義]`；L1 的 f 位置列只有 ^G v_I `[L1 Eq.(3)]`；程式 `get_f` 也只有 `vel`（`res(i) = s.vel[i]`），沒有 ½ 項 `[code use-ikfom.hpp:47-59]`。L2 沒有說明這是新增或筆誤。

---

## 3. IMU 前向傳播與後向傳播（去畸變）

### 3.1 前向傳播

- 時機：每收到一個 IMU 量測就做一步 `[L1 §III-C-1]`、`[L2 §IV-B-1]`。
- 狀態：x̂_{i+1} = x̂_i ⊞ (Δt f(x̂_i, u_i, **0**))，x̂_0 = x̄_{k-1}（雜訊設為 0）`[L2 Eq.(6)]`、`[L1 Eq.(4)]`。
- 共變異數：P̂_{i+1} = F_x̃ P̂_i F_x̃ᵀ + F_w Q F_wᵀ，P̂_0 = P̄_{k-1} `[L2 Eq.(6)]`、`[L1 Eq.(8)]`。F_x̃、F_w 是 (x_{i+1} ⊟ x̂_{i+1}) 對 x̃_i、w_i 的 Jacobian（誤差狀態動態）`[L2 Eq.(7)]`、`[L1 Eq.(5)]`。
- L1 給了具體 18×18 的 F_x̃ 與 F_w `[L1 Eq.(7)]`（含 Exp(−ω̂Δt)、−A(ω̂Δt)ᵀΔt、−R̂⌊â⌋∧Δt、−R̂Δt 等），推導在 `[L1 附錄 A, Eq.(22)(23)]`；其中 A(u)⁻¹ = I − ½⌊u⌋∧ + (1 − α(‖u‖))⌊u⌋∧²/‖u‖²，α(m) = (m/2)cot(m/2) `[L1 Eq.(6)]`，引自 Bullo & Murray 1995。L2 **不重列**（「see more abstract derivation in [he2021embedding] and more concrete derivation in [L1]」）；24 維版本的 F 論文沒有寫出。
- 假設：IMU 量測在每個取樣區間內不變（ZOH）；偏差為隨機遊走；g 為常數；（L1）外參已知 / （L2）外參常數（外參視為常數：^I Ṙ_L = 0、^I ṗ_L = 0 `[L2 Eq.(1)]`）。

**程式的實作**（與論文的差異）：

- 每個區間用**前後兩筆 IMU 的平均**當輸入（`angvel_avr`、`acc_avr`，`[code IMU_Processing.hpp:257-262]`）；加速度再乘 `G_m_s2 / mean_acc.norm()` 把初始化量到的重力範數縮放成 9.81 `:266`。論文沒提中點平均與縮放。
- `kf_state.predict(dt, Q, in)` `:284`：x 以 `oplus(f, dt)` 更新、P 以「F_x1（SO3 區塊為 Exp(−ωdt)）+ f_x·dt」做一階近似 `[code esekfom.hpp:279-382]`。Q 的對角由 yaml 的 `gyr_cov / acc_cov / b_gyr_cov / b_acc_cov` 填入（`:280-283`；`use-ikfom.hpp:35-43` 內的常數會被覆蓋）。
- scan 終點若晚於最後一筆 IMU，再 `predict` 一小段，`dt = note·(pcl_end_time − imu_end_time)`，`note` 依兩者先後取 ±1，所以 `dt` 恆為非負值（絕對差）`:299-301`；也就是 scan 終點早於最後一筆 IMU 時，程式仍是「往前」多推一段而不是倒退（意圖未驗證，見 §12）。
- IMU 初始化：取前 `MAX_INI_COUNT=10` 筆 IMU 平均 → 重力方向 `grav = −mean_acc/‖mean_acc‖·9.81`、`bg = mean_gyr`、並估 acc/gyr 共變異數 `[code IMU_Processing.hpp:159-214]`。**【矛盾】** L1 §III-E 說「keeping the LiDAR static for several seconds (2 seconds for all the experiments in this paper)」；程式只吃 10 筆 IMU（200 Hz 約 0.05 s）。L2 沒有討論初始化。

### 3.2 後向傳播（motion compensation / deskew）

- 目的：scan 內各點的取樣時刻 ρ_j ≤ t_k，LiDAR 在動，因此每點的 frame 不同；要把它們都「搬」到 t_k 的 frame `[L1 §III-C-2]`。
- 做法 `[L1 Eq.(9)]`：從 ˇx_m（以 x̂_k 的速度、偏差、g 為起點，位姿設為零：p = 0、R = I）起，以 **−Δt** 反向傳播：ˇx_{j−1} = ˇx_j ⊞ (−Δt f(ˇx_j, u_j, 0))。因 f 最後三塊（bias、外參）為零，簡化為對 p, v, R 三條遞推（Eq.(9) 的三行）。
- 假設（皆見 `[L1 §III-C-2]`）：(1) 反向傳播以**特徵點頻率**執行（遠高於 IMU）；(2) 落在兩個 IMU 之間的點，用**左邊**那筆 IMU 當輸入；(3) bias 與 g 用 x̂_k 的值；(4) 外參已知。
- 結果：相對位姿 ^{I_k} ˇT_{I_j}；投影：^{L_k} p_{f_j} = ^I T_L⁻¹ · ^{I_k} ˇT_{I_j} · ^I T_L · ^{L_j} p_{f_j} `[L1 Eq.(10)]`。
- L2：「the back-propagation proposed in [L1], ... projects all points to the scan end-time」`[L2 §IV-A-2]`；L2 Eq.(3)(4) 的 ^L p_j 已是 scan 終點時刻的點。L2 在這節沒有講外參（現在在狀態裡）如何進入去畸變。**【未找到】**

**程式的實作**（與 L1 Eq.(9) 的數學形式不同）`[code IMU_Processing.hpp:216-346]`：

- 先把點依時間排序 `:233-234`；forward propagation 的每一步把「該區間結束的狀態（vel、pos、rot）」與「該區間的平均 acc/gyr」存進 `IMUpose` `:287-295`。
- 去畸變時，由 scan 尾端往前走 IMU 區間；對區間內的每個點，從**區間起點** (head) 的 R、v、p，用該區間的 acc/gyr 以等加速度模型向前外推 `dt = 點時間 − head 時間`：R_i = R_head·Exp(ω dt)，T_ei = p_head + v_head dt + ½ a dt² − p_end `:331-334`；再用 scan 終點狀態與外參轉到終點 LiDAR frame：
  `P_compensate = R_LI⁻¹ (R_end⁻¹ (R_i (R_LI P_i + t_LI) + T_ei) − t_LI)` `:335`。程式碼註解在同一行寫 `// not accurate!`。
- 也就是說程式是「forward 外推（相對 scan 終點）」，不是論文 Eq.(9) 那種從 x̂_k 起倒推的逐步遞推；兩者等價到什麼程度，我沒有驗證（【推測】：在區間內加速度/角速度為定值的假設下近似等價；驗證法：用同一份 IMU 資料分別實作兩者，比較每點的補償量）。
- 去畸變只用到 R、p（沒有用速度之外的狀態）；外參用的是當前 `imu_state.offset_*`。

---

## 4. Iterated error-state Kalman filter

### 4.1 量測模型與殘差

- 量測是**隱式**的：真點 ^L p_j^gt = ^L p_j + ^L n_j `[L2 Eq.(3)]`（**符號** L1 寫 p − n `[L1 Eq.(13)]`，兩篇相反，**【矛盾】** 純慣例差異），n_j 為測距與波束指向雜訊。
- 真點經 ^G T_{I_k} ^I T_L 後應該落在地圖的一小塊平面上：0 = ^G u_jᵀ (^G T_{I_k} ^I T_L (^L p_j + ^L n_j) − ^G q_j) `[L2 Eq.(4)]`，記為 0 = h_j(x_k, ^L p_j + ^L n_j) `[L2 Eq.(5)]`；^G u_j 平面法向量、^G q_j 平面上一點（圖：`[L2 Fig. 2]`）。
- 殘差（第 κ 次迭代）：z_j^κ = h_j(x̂_k^κ, 0) = u_jᵀ (^G T̂^κ_{I_k} ^I T̂^κ_{L_k} ^L p_j − ^G q_j) `[L2 Eq.(9)]`——純量。
- 線性化：0 ≈ z_j^κ + H_j^κ x̃_k^κ + v_j，x̃_k^κ = x_k ⊟ x̂_k^κ，v_j ~ N(0, R_j) `[L2 Eq.(8)]`；H_j^κ = ∂h_j(x̂^κ ⊞ x̃, n)/∂x̃ |₀。
- **H 的具體形式兩篇論文都沒有寫**（**【未找到】**）。程式 `[code laserMapping.cpp:723-752]`（`h_x` 為 `effct_feat_num × 12`，h_share_model 回傳；只有前 12 欄非零）：每個有效點一列
  `[ nᵀ,  ((R_LI p_L + t_LI)^∧ Rᵀ n)ᵀ,  (p_L^∧ R_LIᵀ Rᵀ n)ᵀ,  (Rᵀ n)ᵀ ]`（n 為世界座標法向量，R = ^G R_I，R_LI = ^I R_L，p_L 為 LiDAR frame 的點）
  對應位置（pos, 3）、姿態（rot, 3）、外參旋轉（3）、外參平移（3）；`extrinsic_est_en=false` 時外參兩段填 0 `:740-748`；`h(i) = −(點到平面有號距離)` `:751`。vel、bg、ba、g 對量測無直接影響，欄位為零——這是程式把 `H^T H` 只算 12×12 的依據（見 4.3）。

### 4.2 迭代更新

- 先驗：P̂_k 是 x_k ⊟ x̂_k 的共變異數；在第 κ 次迭代時 x_k ⊟ x̂_k = (x̂^κ ⊞ x̃^κ) ⊟ x̂_k = x̂^κ ⊟ x̂_k + J^κ x̃^κ `[L2 Eq.(10)]`，J^κ = diag(A(δ^G θ_{I_k})^{−T}, I₁₅, A(δ^I θ_{L_k})^{−T}, I₃) `[L2 Eq.(11)]`（L1 只有一個旋轉區塊 `[L1 Eq.(16)]`）。第一次迭代 x̂^κ = x̂ → J = I。
- 後驗 / MAP：min_{x̃} ( ‖x_k ⊟ x̂_k‖²_{P̂_k} + Σ_j ‖z_j^κ + H_j^κ x̃^κ‖²_{R_j} )，‖x‖²_M = xᵀ M⁻¹ x `[L2 Eq.(13)]`（L1 記號把 M⁻¹ 寫在括號裡：‖x‖²_M = xᵀ M x，式內放 P̂⁻¹、R⁻¹ `[L1 Eq.(17)]`，等價）。
- 疊起來：H = [H_1ᵀ … H_mᵀ]ᵀ、R = diag(R_1…R_m)、P = (J^κ)⁻¹ P̂_k (J^κ)⁻ᵀ、z = [z_1ᵀ …]ᵀ；
  **K = (Hᵀ R⁻¹ H + P⁻¹)⁻¹ Hᵀ R⁻¹**，
  **x̂^{κ+1} = x̂^κ ⊞ ( −K z^κ − (I − K H)(J^κ)⁻¹ (x̂^κ ⊟ x̂_k) )** `[L2 Eq.(14)]`。
- 收斂條件：‖x̂_k^{κ+1} ⊟ x̂_k^κ‖ < ε `[L2 §IV-B-3 文字、Alg. 1]`；**範數種類與 ε 數值論文沒給**（**【未找到】**）。
- 收斂後：x̄_k = x̂_k^{κ+1}，**P̄_k = (I − K H) P** `[L2 Eq.(15)]`、`[L1 Eq.(19)]`。
- 每次迭代內要重新算 J^κ、P、z_j、H_j `[L2 Alg. 1]`；迭代的流程圖 `[L2 Fig. 1]` 的 "Converged? N → Residual Computation"。
- **Gauss-Newton 的看法**：兩篇論文都**沒有**用 Gauss-Newton 這個詞；L1 的說法是「Substituting the linearization of the prior ... into (17) and optimizing the resultant quadratic cost leads to the standard iterated Kalman filter [LINS]」`[L1 §III-C-4]`。把每次迭代看成「在 x̂^κ 線性化 → 解一個二次問題 → ⊞ 更新」＝ Gauss-Newton，是我（課程）的補充詮釋，不是論文原文。

**程式的迭代與收斂**（`update_iterated_dyn_share_modified`，`[code esekfom.hpp:1619-1931]`）：

- 迴圈 `for i = −1 … maximum_iter−1`（共 maximum_iter+1 次 pass，第一次 i = −1 是在預測狀態算殘差）`:1633`；launch 的 `max_iteration = 3` `[code launch/mapping_avia.launch:10]`；`maximum_iter` 預設 4 `[code laserMapping.cpp:765]`。
- 收斂：**逐分量** `|dx_[i]| ≤ limit[i]` 全部成立才算這次收斂，`limit` 全為 **0.001**（`epsi[23]` `[code laserMapping.cpp:826-828]`），`dx_` 是這一次迭代的 tangent-space 增量 `[esekfom.hpp:1815-1826]`。累計收斂次數 `t`，**`t > 1`（第二次收斂）或到最後一次 pass 才結束** `:1834`。
- 最後兩次 pass 的特殊處理：`if(!t && i == maximum_iter-2) dyn_share.converge = true` `:1829-1832`。`converge` 這個旗標在 `h_share_model` 裡決定**要不要重新做 kNN 搜尋**：`if (ekfom_data.converge) { ikdtree.Nearest_Search(...) }` `[code laserMapping.cpp:667-672]`。所以程式的行為是：第一次 pass 搜尋；之後只在「上一次 pass 已收斂」（或倒數第二次仍未收斂）時才重新找對應點。**【與論文不同】** 論文 Alg. 1 與 §IV-B-2 的寫法是每次迭代都「project → 搜 5 近鄰 → 擬合平面」；這個「收斂後重新關聯」的設計理由程式沒寫（【推測】：避免每次迭代都重查 kNN 的成本，並在位姿穩定後才更新對應；驗證法：把 `converge` 條件拿掉比較時間與精度）。

### 4.3 「新」Kalman gain 與為什麼快

- 傳統式 `[L1 Eq.(18)]`：**K = P Hᵀ (H P Hᵀ + R)⁻¹** → 需要對 **(H P Hᵀ + R)** 求逆，這個矩陣是 **m × m**，m = 有效量測數（LiDAR 點數，L1 說「more than 1,000 effective feature points in a scan for 10 Hz」）`[L1 §III-C-4]`。
- 新式 `[L1 Eq.(20)]`、`[L2 Eq.(14)]`：**K = (Hᵀ R⁻¹ H + P⁻¹)⁻¹ Hᵀ R⁻¹**。要求逆的 (HᵀR⁻¹H + P⁻¹) 與 P 都是 **n × n**（n = 狀態維度：L1 18、L2 24）。因為量測互相獨立，R 為（區塊）對角，R⁻¹ 便宜：「the new formula only requires to invert two matrices both in the dimension of state instead of measurements」`[L1 §III-C-4]`。
- 等價性：用 matrix inversion lemma，(P⁻¹ + HᵀR⁻¹H)⁻¹ = P − P Hᵀ (H P Hᵀ + R)⁻¹ H P，代回即得傳統式 `[L1 附錄 B]`。
- 直覺：代價函數 Eq.(17) 本來就是對狀態的函數，解的複雜度應取決於狀態維度 `[L1 §III-C-4]`。
- 加速的量：L1 Table II 有實測（307–1802 個特徵點）；L2 §II-A 說「reduces the computation by several orders of magnitude」。（此處不引數字。）
- 補充（我的分析，非論文）：HᵀR⁻¹H 本身仍要掃過 m 列（對每列做 n×n 外積累加），所以總成本是 O(m n²) + O(n³)，相對於傳統式的 O(m³)（矩陣求逆的一般複雜度）；論文只說「依賴 state dimension 而不是 measurement dimension」，沒有寫這些 big-O。

**程式**（`[code esekfom.hpp:1715-1812]`）：

- 有兩條路：`if (n > dof_Measurement)`（量測數少於狀態維度 23）走**傳統式**，求逆 m×m（`:1738`）；否則走**新式**：`P_temp = (P_/R).inverse()`、`HTH = h_xᵀ h_x`（12×12）加到左上角、再 `P_inv = P_temp.inverse()`——兩次 23×23 求逆（`:1782-1809`）。K_x = P_inv[:, 0:12] · HTH，K_h = P_inv[:, 0:12] · h_xᵀ · h。論文沒提「量測數少時退回傳統式」。
- R 是純量：`LASER_POINT_COV = 0.001` `[code laserMapping.cpp:64, 960]`（R_j = 0.001·I，對所有點相同）。論文：v_j ~ N(0, R_j)，R_j 的值與如何由 LiDAR 雜訊得出**【未找到】**。
- 共變異數更新（`:1836-1924`）：程式在最後對 P 與 K_x 再套一次 A-matrix 轉換（以最終的 dx_），`P_ = L_ − K_x P_`。論文最終式只有 P̄ = (I − KH)P `[L2 Eq.(15)]`。收斂時 J ≈ I，兩者一致；**【註】** L1 的 LaTeX 原始碼裡有一段被註解掉的 P̄_k 公式，帶有額外的 J 轉換（`IEKF_ICRAsubmission.tex` 約第 456–465 行），顯示作者知道這個轉換，但已發表文字沒有。

---

## 5. 點到平面殘差：kNN、平面擬合、雜訊

- **kNN**：把每個點用當前估計投到 G，「search its nearest **5** points in the map represented by ikd-Tree」`[L2 §IV-B-2]`；實驗設定 k = 5 `[L2 §VI-B-1]`；程式 `NUM_MATCH_POINTS = 5` `[code common_lib.h:26]`，呼叫 `ikdtree.Nearest_Search(point_world, 5, points_near, pointSearchSqDis)` `[code laserMapping.cpp:670]`。查詢在 OpenMP `parallel for` 裡（編譯時 `MP_EN`，`[code laserMapping.cpp:646-649]`、`[code CMakeLists.txt:24-35]`）。
- **平面擬合**：論文只說「used to fit a local small plane patch with normal vector ^G u_j and centroid ^G q_j」`[L2 §IV-B-2]`；**方法與門檻論文沒寫**（**【未找到】**）。程式 `esti_plane(pabcd, points_near, 0.1f)` `[code laserMapping.cpp:678]`、實作 `[code common_lib.h:226-257]`：
  - 解最小平方 **A·n = −1**（A 是 5×3 的點座標）用 `colPivHouseholderQr`，平面 n·x + d = 0 中 n = n̂/‖n̂‖、d = 1/‖n̂‖（變數名叫 `pca_result`，但**不是 PCA**）。
  - 檢查：5 個點到平面距離 `|n·p + d|` 都要 ≤ **0.1**（m），否則此點不用。
  - 補充（我的分析）：這個參數化（平面寫成 ax+by+cz+1 = 0）無法表示通過原點的平面，原點是 G 的原點（第一個 IMU 位置）；程式沒處理這個情況（【推測】對實務影響小，因為點雲通常不貼近該奇異面；驗證法：在原點附近放一面牆測試）。
  - 殘差由 `pd2 = n·p_world + d` 給出，**沒有顯式算質心 q_j**；因 uᵀ(p − q) 對平面上任意 q 相同，與論文 Eq.(9) 等價。
- **有效點的篩選**（論文未寫，程式有）`[code laserMapping.cpp:671, 680-692]`：
  1. 找到的鄰居少於 5 個，或第 5 個鄰居的平方距離 > **5**（m²）→ 丟棄；
  2. 平面擬合失敗（門檻 0.1）→ 丟棄；
  3. 再檢查 `s = 1 − 0.9·|pd2| / sqrt(‖p_body‖) > 0.9`（即離平面太遠的點，且容許量隨量測距離放寬）→ 丟棄。
  殘差門檻另見 L1：「we only consider residuals whose norm is below certain threshold (e.g., 0.5 m)」`[L1 §III-C-3]`；L2 沒有重述，程式的規則（上面三條）與這個 0.5 m 不同。
- **雜訊**：論文的模型是 ^L p^gt = ^L p + ^L n，n 含 ranging 與 beam-directing noise `[L2 Eq.(3)]`、`[L1 §III-C-4]`；v_j ~ N(0, R_j) 由 n 而來 `[L2 Eq.(8)]`；R_j 的推導與數值**【未找到】**；程式用常數 0.001。
- `Nearest_Search` 有 `max_dist` 參數，預設 `INFINITY` `[ikd ikd_Tree.h:328]`；論文說「only when the neighbor points are within a given threshold ... this naturally provides a maximal search distance」`[L2 §V-E]`；但 FAST_LIO 呼叫時**沒有傳** max_dist `[code laserMapping.cpp:670]`，改用事後檢查（上面第 1 條）。

---

## 6. FAST-LIO2 直接法（raw points）vs FAST-LIO 特徵點

| | FAST-LIO | FAST-LIO2 |
|---|---|---|
| 進入濾波器的點 | 從原始點抽出的 **planar**（局部平滑度高）與 **edge**（平滑度低）特徵點 `[L1 §III-B-4]` | **原始點**（只做時間上 1:4 降採樣 `[L2 §VI-A]`；程式另有 0.5 m 體素降採樣，§1） |
| 殘差 | z = G_j (p − q)，G_j = uᵀ（平面）或 ⌊u⌋∧（edge）`[L1 Eq.(12)]` | 只有點到平面：z = uᵀ(p − q) `[L2 Eq.(9)]` |
| 地圖 | 特徵點累積；每步取子地圖、**重建 static k-d tree** `[L1 Fig. 2(a)]`、`[L2 §VII-B-1]` | 地圖點直接存在 **ikd-Tree**，每個 scan 增量更新 |
| 對應搜尋 | 在子地圖的 k-d tree 上找（沿用 LOAM-Livox 作法 `[L1 §III-C-3]`） | 在 ikd-Tree 上找 5 近鄰 |

**為什麼改（論文給的理由）**：

1. 特徵抽取在**無結構環境、小 FoV（固態 LiDAR）**下特徵太少而退化；且特徵抽取隨掃描型態（旋轉式、稜鏡式、MEMS）與點密度而異，換 LiDAR 要大量人工調參 `[L2 §I 第 2 點]`。
2. 直接用原始點「enables the exploitation of subtle features in the environment and hence increases the accuracy」`[L2 Abstract]`；移除手工特徵抽取模組讓系統「naturally adaptable to emerging LiDARs」`[L2 Abstract, §I, §VIII]`。
3. 能這樣做的前提：計算量夠低——Kalman gain 新公式（不隨點數膨脹）+ ikd-Tree（地圖更新與查詢便宜）`[L2 §I 貢獻 2]`。
4. 代價與取捨（論文自己的數字）：特徵點版本點數較少（447 vs 756）、state estimation 較快（0.99 vs 1.66 ms），但多 0.9 ms 特徵抽取；整體 odometry 時間相近（1.92 vs 1.69 ms）`[L2 §VII-B-1, Table VII]`。
5. 消融：在 FAST-LIO2 內換成 FAST-LIO / BALM 的特徵抽取（"FAST-LIO2 (Feature)"），direct 版在多數序列較準（唯二例外差異很小）`[L2 §VI-C-1]`。

程式仍保留特徵抽取路徑，預設關閉：`feature_extract_enable` 預設 `false` `[code laserMapping.cpp:787]`，各 launch 檔設 0。

---

## 7. ikd-Tree

論文章節 `[L2 §V]`；補充文件：L2 說 repo 內有 technical documents `[L2 §V-C]`——上游 `main` branch 的 `documents/` 有 3 個 PDF（含 "ikd-Tree - An incremental k-d tree for robotic applications.pdf"、`UserManual.pdf`）；L2 bib 引用的獨立論文是 arXiv 2102.10808（cai2021ikd）。**這些我都沒有讀**（沒有 PDF 轉文字工具；§12）。FAST_LIO 鎖定的 commit 的 README 只有 2 行。

### 7.1 資料結構 `[L2 §V-B-1, Algorithm 2 "Data Structure", Table I]`

- 二元搜尋樹；**內部節點與葉節點都存點**（不同於只在葉節點放 bucket 的 k-d tree），理由：利於動態插入與重平衡，且單棵 k-d tree 時 kNN 較有效率 `[L2 §V-B-1]`。
- 節點屬性：`point`、`leftchild/rightchild`、`axis`（分割軸）、`treesize`（含已刪除節點的子樹節點數）、`invalidnum`（子樹中被刪除的數量）、`deleted`、`treedeleted`（整棵子樹都被刪）、`range`（包住子樹所有點的 axis-aligned 長方體，以對角兩點表示）。
- 新節點初值：Table I（axis = father.axis + 1 mod k，treesize = 1，range = [p, p]）。
- 建樹：沿**最長維度**、以**中位數**點分割，遞迴到只剩一點 `[L2 §V-B-2]`；程式 `BuildTree`：先算區間內各軸 range、取最長軸、`nth_element` 取中位數 `[ikd ikd_Tree.cpp:679-733]`。

### 7.2 增量操作 `[L2 §V-C]`

- 兩類：點級（insert / delete / re-insert）、box 級（對整個 axis-aligned 長方體 insert / delete / re-insert）；每次操作後都做動態重平衡。論文只詳述 FAST-LIO2 用到的 **point insertion + on-tree downsampling** 與 **box-wise delete**。
- **Point insertion with on-tree downsampling** `[L2 Algorithm 3]`：把空間切成邊長 l 的立方體（l = 0.5 m）；找到包含新點 p 的立方體 C_D；box search 取出 C_D 內所有點，加上 p，**只留離 C_D 中心最近的那一點**；box delete 掉 C_D 內舊點，再 insert 那一點。插入本身：遞迴往下比較 axis 上的值，到空位附加新節點，回程更新沿途節點屬性並檢查平衡。
- **Box-wise delete（lazy label）** `[L2 §V-C-2, Algorithm 4]`：與 `range` 比較——無交集直接返回；C_T 完全包含於 C_O 內，整棵子樹設 `deleted = treedeleted = true`、`invalidnum = treesize`；部分相交則檢查本節點、遞迴左右，再 AttributeUpdate 與 Rebalance。被標「deleted」的點在重建時才真正移除。
  - **【論文內部不一致】** Algorithm 4 第 9 行寫 `T.treedelete = true`，文字說是「the current point p is firstly deleted」，推測應為 `T.deleted`（推測；程式 `point_deleted = true`，`[ikd ikd_Tree.cpp:796-802]`）。
- **Attribute update** `[L2 §V-C-3]`：treesize / invalidnum 由兩個子節點加自身；range 由子節點 range 合併自身；treedeleted 在兩子樹皆 treedeleted 且自身 deleted 時為真。

### 7.3 重平衡 `[L2 §V-D]`

- **α-balanced**：S(left) < α_bal (S(T) − 1)、S(right) < α_bal (S(T) − 1)，α_bal ∈ (0.5, 1) `[L2 Eq.(17)]`；最大高度 log_{1/α_bal}(n)。
- **α-deleted**：I(T) < α_del S(T)，α_del ∈ (0, 1) `[L2 Eq.(18)]`。違反任一個就**只重建那棵子樹**。
- 重建：把子樹 flatten 成點陣列 V（丟掉 deleted 的），再用 §7.1 的方式建一棵完全平衡的新樹 `[L2 §V-D-2, Fig. 4]`。
- **平行重建**（避免大子樹重建造成延遲）`[L2 Algorithm 5]`：子樹 treesize < N_max 在主執行緒重建；否則交給第二執行緒。第二執行緒鎖住該子樹的「更新」（不鎖查詢）→ 複製有效點到 V → 解鎖；主執行緒此後的更新請求被記進 **operation logger**；新樹建好後重放 logger 內的操作，再用 `LockAll`（只鎖一個指令）把根節點換成新樹，釋放舊樹。主執行緒全程維持 odometry 頻率（只是暫時用較不平衡的樹）。
- 論文參數：α_bal = 0.6、α_del = 0.5、N_max = 1500、l = 0.5 m `[L2 §VI-A]`。程式預設相同：建構子預設 `delete 0.5, balance 0.6, box 0.2`（FAST_LIO 另以 `filter_size_map` 設為 0.5）`[ikd ikd_Tree.h:309]`、`Multi_Thread_Rebuild_Point_Num 1500` `[ikd ikd_Tree.h:15]`、`[code laserMapping.cpp:773, 913]`。
- 程式的補充細節（論文未寫）：
  - `Criterion_Check`：節點數 ≤ `Minimal_Unbalanced_Tree_Size = 10` 不檢查；刪除比例 > α_del 或「左子樹比例」> α_bal 或 < 1 − α_bal 就重建 `[ikd ikd_Tree.cpp:1335-1357]`（以單邊比例等價論文的雙邊 Eq.(17)）。
  - 重建執行緒是建構子啟動的**常駐執行緒**（輪詢 `Rebuild_Ptr`），**一次只重建一棵子樹**（單一指標，保留最大者）`[ikd ikd_Tree.cpp:10-18, 230-367, 736-749]`；logger 是長度 `Q_LEN = 1,000,000` 的環形佇列 `[ikd ikd_Tree.h:18, 203-255]`。論文寫的是「ThreadSpawn」`[L2 Algorithm 5]`。
  - 刪除標記有兩套（`point_deleted` 與 `point_downsample_deleted`），並有 `need_push_down_to_left/right` 的 lazy push-down，把 `treedeleted` 往下傳 `[ikd ikd_Tree.h:59-82]`。
  - 程式的 `Add_Points` 降採樣只在「立方體內已有 > 1 個點，或新點本身就是離中心最近者」時才執行刪除 + 插入 `[ikd ikd_Tree.cpp:515-522]`。

### 7.4 kNN 查詢 `[L2 §V-E]`

用節點 `range` 做 bounds-overlap-ball 測試（Friedman 1977）；優先佇列保存目前最近的 k 點；先算目標點到節點長方體的最短距離 d_min，若 ≥ 佇列內最大距離就剪枝；可以給最大搜尋距離。程式：`Search` + `calc_box_dist`（點到 AABB 的距離）+ 手寫 max-heap `[ikd ikd_Tree.cpp:1062-1245, 1691-1709; ikd_Tree.h:111-201]`。論文說支援多執行緒 kNN；FAST_LIO 是在外面用 OpenMP 同時查多個點。

### 7.5 地圖維持（map move / box）`[L2 §V-A, Fig. 3]`

- 只保留 LiDAR 當前位置附近、邊長 **L** 的大立方體（預設 L = 1000 m `[L2 §VI-A]`；程式 `cube_side_length`，launch 設 1000）。
- 偵測球：以 LiDAR 當前位置（來自 Eq.(15)）為中心、半徑 r = γR（R 為 LiDAR FoV 範圍，γ > 1 為鬆弛參數）。偵測球碰到地圖邊界時，地圖區域朝「拉開偵測區與被碰邊界距離」的方向移動固定距離 **d = (γ − 1)R**；新舊區域相減（Fig. 3 橘色區）的點用 **box-wise delete** 刪掉。
- 地圖初始：以初始 LiDAR 位置 p₀ 為中心的立方體。
- **程式的實作與論文公式不同** `[code laserMapping.cpp:231-277]`：γ 被寫死為 `MOV_THRESHOLD = 1.5`（`:78`），R = `DET_RANGE`（yaml `det_range`，如 avia 450 m）；對三軸逐一檢查「到邊界距離 ≤ 1.5·DET_RANGE」就移動；移動距離 `mov_dist = max((L − 2·1.5·DET_RANGE)·0.5·0.9, DET_RANGE·(1.5−1))`（`:256`）——論文 d = (γ−1)R 只對應其中的第二項。刪除區域以最多三個 box 傳給 `Delete_Point_Boxes` `:275`。論文沒有交代 `det_range`、1.5 的來歷。

### 7.6 複雜度（論文給的結論，不展開推導）`[L2 §V-F]`

box-wise 操作 O(H(n))（Lemma, Eq.(19)；降採樣立方體很小時為 O(log n)）；插入含降採樣 O(log n)；重建：單執行緒 O(n log n)、平行時主執行緒看到的是 O(n)（flatten）；kNN 期望 O(log n)。

---

## 8. FAST-LIO2 相對 FAST-LIO 的改變（含論文給的理由）

| # | 改變 | 論文給的理由 | 出處 |
|---|---|---|---|
| 1 | **直接用原始點配準**，不抽特徵 | 特徵抽取在無結構/小 FoV 環境退化、因 LiDAR 而異需手調；直接法利用細微結構且適應各種掃描型態 | `[L2 Abstract, §I]` |
| 2 | **ikd-Tree 取代「每步重建 static k-d tree」** | FAST-LIO 每步重建 k-d tree（O(n log n)），建樹時間隨地圖增長，「the system can only work in small environments (e.g., hundreds of meters)」；ikd-Tree 支援增量更新、重平衡、on-tree 降採樣 | `[L2 §II-A, §VII-B-1]` |
| 3 | **外參進入狀態**（線上標定），維度 18 → 24 | 「further incorporates the online calibration of LiDAR-IMU extrinsic parameters」，未另說理由 | `[L2 §IV 開頭, §IV-A-1]` vs `[L1 Eq.(3)]` |
| 4 | **地圖大小固定的滑動立方體**（map move + box delete），而不是無限累積 | 避免地圖無限成長；只保留 L 大小的區域 | `[L2 §V-A]` |
| 5 | **更新頻率**：最高 100 Hz（累積 10 ms） vs 最高 50 Hz（20 ms） | 計算量降低後可達 | `[L2 §III]` vs `[L1 §III-B-4]` |
| 6 | **殘差只有點到平面**（無 edge） | 隨直接法而來 | `[L2 Eq.(9)]` vs `[L1 Eq.(12)]` |
| 7 | **地圖點存放時即降採樣**（l = 0.5 m，on-tree） | 地圖要維持固定解析度；其他資料結構需在外部降採樣再插入 | `[L2 §II-B, §V-C-1]` |
| 8 | 量測模型改寫成**隱式** 0 = h_j(x, p + n) | 論文沒有特別說明理由 | `[L2 Eq.(4)(5)]` |
| 9 | f 的位置列多了 ½(…)Δt 項 | 未說明；程式沒有該項 | `[L2 §IV-A-1]`（見 §2.3 【矛盾】） |

**沒有改變、直接沿用**：tightly-coupled iterated Kalman filter 框架、back-propagation 去畸變、Kalman gain 新公式（「inheriting the tight-coupled fusion framework, especially the back-propagation resolving motion distortion and fast Kalman gain computation」`[L2 §II-A]`）。

---

## 9. 各部分的先備概念（由後往前建課用）

下表是我整理的依賴關係（不是論文內容）；「出現位置」標出該概念在論文／程式哪裡被用到，方便對照。數學背景的一手教材：IKFoM 論文 arXiv 2102.03804（he2021embedding）、Hertzberg et al. 2013（⊞/⊟ 的原始來源）、Bullo & Murray 1995（A(u) 矩陣）——**這三份我都沒讀**，只確認兩篇 FAST-LIO 論文引用它們。

| 講解的部分 | 需要的先備概念 | 出現位置 |
|---|---|---|
| §1 管線全貌 | LiDAR 取樣方式（逐點、有時間戳）、IMU 量測、frame 與座標轉換、里程計 vs 建圖 | L2 Fig. 1 |
| §2 狀態與 ⊞/⊟ | **SO(3)**、Exp/Log（旋轉向量↔旋轉矩陣）、skew-symmetric ⌊·⌋∧、流形與 tangent space、⊞/⊟ 與其性質、誤差狀態的最小表示（為何姿態誤差用 3×3 共變異數）、S²（程式的重力） | L1 §III-B-1；use-ikfom.hpp |
| §3 前向傳播 | 連續→離散（ZOH）、IMU 運動學、**共變異數傳播** P⁺ = FPFᵀ + GQGᵀ、誤差狀態動態與 Jacobian、**right Jacobian A(u)**（Exp 的導數，J 與 F 都用到）、隨機遊走偏差 | L1 Eq.(5)–(8)、A(u)⁻¹ Eq.(6) |
| §3 後向傳播 | 剛體運動內插、座標轉換鏈、為何有「畸變」（取樣期間在動）、一階/等加速度近似 | L1 Eq.(9)(10) |
| §4 殘差與線性化 | 點到平面距離、隱式量測 h(x, n) = 0、一階泰勒展開與 Jacobian、鏈鎖律（含流形上） | L2 Eq.(4)–(9) |
| §4 迭代更新 | **KF → EKF → ESKF**（為什麼估誤差狀態）、Kalman gain 與 innovation、**MAP 觀點**（先驗 + 量測 = 加權最小平方）、**Gauss-Newton / 迭代重新線性化**（我的補充詮釋）、J^κ（先驗在不同線性化點的轉換）、收斂判準 | L2 Eq.(10)–(15) |
| §4.3 新 Kalman gain | 矩陣求逆引理（Woodbury）、矩陣維度與求逆成本、R 對角（量測獨立） | L1 附錄 B |
| §5 點到平面 | **k-d tree 與 kNN**、**平面擬合**（最小平方 vs PCA/SVD）、法向量與距離、離群值門檻 | common_lib.h:226 |
| §6 直接法 vs 特徵法 | LOAM 的特徵（edge/planar、曲率）、ICP / point-to-plane ICP、退化（degeneracy）與小 FoV | L2 §II-A, §I |
| §7 ikd-Tree | **k-d tree（建構、插入、kNN、範圍搜尋）**、平衡樹與重建（scapegoat tree 的 α 準則）、lazy deletion、分攤複雜度、多執行緒鎖（mutex）與操作日誌 | L2 §V |
| §7.5 地圖移動 | AABB / 長方體相交與包含、滑動視窗地圖 | L2 Fig. 3 |

建議的「由最後往前」講課順序（依賴最少的最後）：ikd-Tree（k-d tree 基礎）→ 點到平面殘差（kNN + 平面擬合）→ iterated update（KF/MAP/Gauss-Newton + 新 K）→ 傳播與去畸變（SO(3)、共變異數傳播）→ 流形與 ⊞/⊟。此為我的建議，非論文結構。

---

## 10. 論文中「說明機制」的圖（供課程自己重畫）

只列機制圖，不列 benchmark / 實驗結果圖。

| 圖 | 內容 | 重畫時要抓住的重點 |
|---|---|---|
| **L2 Fig. 1** System overview | 左：IMU Inputs→Forward Propagation；LiDAR Inputs→Points Accumulation→Backward Propagation→Residual Computation（紅色虛線框 State Estimation，內含 State Update 與 Converged? 判斷，N 回 Residual Computation，Y 輸出 Odometry 10–100 Hz）。右（藍框 Mapping，10–100 Hz）：Updated New Scan → Point-wise Insert（含 On-Tree Downsampling）→ ikd-Tree；Map Move? Y → Box-wise Delete；ikd-Tree → Unbalanced? Y → Tree Rebuild；ikd-Tree 以 kNN Search 回饋 Residual Computation；Odometry Output 回饋 Forward Propagation。 | 兩個迴圈：濾波器內的迭代迴圈、與地圖之間的「查詢↔更新」迴圈 |
| **L1 Fig. 2(a)** FAST-LIO framework | LiDAR(100k–500 kHz)→Pre-Processing（Points Accumulation→Feature Extraction: Planar/Edge）；IMU(100–250 Hz)；Forward Propagation + Backward Propagation & Motion Compensation → Iterated Kalman Filter（Residual Computation → State Update → Converged?）→ Odometry(10–50 Hz)；Updated Feature Points 加進 Map，Retrieve Sub-Map 供下一輪用 | 對照 L2 Fig. 1，看出「特徵抽取」與「子地圖」被取代 |
| **L1 Fig. 2(b)** forward/backward propagation | 時間軸 t_{k-1}→t_k；IMU（橘）逐筆做 forward propagation 得 x̂_k、P̂_k；特徵點（綠 ×）在各自 ρ_j，以 backward propagation 一路回溯到 t_k；藍色弧線把每點 ^{L_j}p 投影成 ^{L_k}p | 去畸變的核心圖：IMU 在 τ_i 離散、點在 ρ_j 連續且更密 |
| **L2 Fig. 2** measurement model | 一個 scan 點（紅）與其對應平面：地圖中 5 個點（1 個藍 ^G q_j、4 個青）構成平面；紅點到平面的垂直距離（直角標記）即殘差；箭頭示意 ^G q_j 與點的向量 | 殘差 = 點到平面距離 = u·(p − q) |
| **L2 Fig. 3** map management | (a) 邊長 L 的初始立方體、中心 p₀、偵測球半徑 r；(b) LiDAR 走到 p′ 讓偵測球碰到邊界，立方體（綠）平移距離 d，被移出的區域（橘）內的點被刪除 | 「地圖跟著機器人走」的 2D 示意 |
| **L2 Fig. 4** re-building | 左：不平衡子樹 𝒯（α = 0.75，圖上標示）；中：Flatten 成陣列 V；右：Build 成 𝒯′（α = 0.5，圖上標示） | 重建只動一棵子樹 |
| `ikdtree_intro.pdf`（在 L2 的 figures/ 內，但 LaTeX 內**沒有被引用**） | 兩個 thread：Thread 1 有 Pointwise Insert（Downsample）、Boxwise Re-insert、Boxwise Delete 與 ikd-Tree，Voxel Map 的 Move {P_now/P_last} 進出；Thread 2 做 Tree Rebuild；Unbalanced?/Finished? 判斷 | 平行重建的架構圖；**非論文正式圖**，僅供參考（來源可能是 ikd-Tree 論文，未驗證） |

（Fig. 5 以後與表格皆為 benchmark / 實驗，不列。）

---

## 11. 論文之間、論文與程式之間的矛盾 / 差異（彙整）

1. **狀態維度與重力**：論文 24（g ∈ R³）；程式 23（g ∈ S²）。§2.2。
2. **f 的位置列**：L2 有 ½ 項；L1 與程式沒有。§2.3。
3. **狀態排列順序**：論文 (R, p, v, b_ω, b_a, g, ^I R_L, ^I p_L)；程式 (pos, rot, offset_R, offset_T, vel, bg, ba, grav)。§2.2。
4. **n 的符號**：L1 p^gt = p − n；L2 p^gt = p + n。§4.1。
5. **去畸變實作**：論文 L1 Eq.(9) 為反向遞推；程式為由區間起點向前外推並以註解承認 "not accurate!"。§3.2。
6. **前向傳播輸入**：論文逐筆 IMU 零階保持；程式用前後兩筆平均並縮放加速度。§3.1。
7. **初始化**：L1 靜止數秒（實驗 2 s）；程式 10 筆 IMU。§3.1。
8. **kNN 重新搜尋時機**：論文每次迭代；程式僅在收斂後（及倒數第二次）重搜。§4.2。
9. **收斂判準**：論文 ‖Δx‖ < ε；程式逐分量 ≤ 0.001 且需收斂兩次。§4.2。
10. **Kalman gain**：論文只有新式；程式量測數少於狀態維度時退回傳統式；且只用 H 的前 12 欄。§4.3。
11. **共變異數更新**：論文 P̄ = (I − KH)P；程式最後多一次 A-matrix 轉換。§4.3。
12. **有效點篩選**：論文未寫；程式有 5 鄰居、第 5 近平方距離 ≤ 5、平面 0.1 m、`s > 0.9` 規則；L1 寫 0.5 m。§5。
13. **max_dist**：論文說有 ranged search；FAST_LIO 呼叫沒傳。§5。
14. **map move**：論文 d = (γ−1)R；程式 γ = 1.5 寫死、d 取兩式的最大值，且在 registration 之前執行（論文圖是在其後）。§1、§7.5。
15. **降採樣**：論文「1:4 temporal downsampling」且「l = 0.5 m」地圖降採樣；程式 launch 預設 `point_filter_num` Livox 3、Velodyne/Ouster 4；另有**論文未提**的 0.5 m 體素降採樣 `filter_size_surf`；`map_incremental` 在呼叫 `Add_Points` 前還有一層自己的預篩（用鄰居與立方體中心的距離比較決定是否要加）`[code laserMapping.cpp:427-474]`。
16. **ikd-Tree 平行重建**：論文每次 `ThreadSpawn`；程式常駐執行緒，一次只重建一棵。§7.3。
17. **論文內部**：Algorithm 4 第 9 行 `treedelete` 應為 `deleted`（推測）。§7.2。
18. **License**：FAST_LIO `LICENSE` = GPL-2.0，`package.xml` = BSD；ikd-Tree 該 commit 無 license 檔；IKFoM 檔頭 BSD 式、上游 repo GPL-2.0。§0。

---

## 12. 沒找到 / 沒驗證 / 沒讀的

**論文沒有寫、我也沒在一手來源找到：**

- 量測雜訊 R_j 的推導與數值（程式是 0.001 的常數）。
- 平面擬合的方法與門檻（程式有，論文無）。
- 收斂門檻 ε 與範數種類。
- 24 維版本的 F_x̃、F_w 與 H_j 的具體形式（L1 只有 18×18 的 F；H 兩篇都沒寫，只能從程式讀）。
- 外參在狀態內時，後向傳播如何使用它。
- L2 的 ½ 位置項是否為刻意修改。
- ikd-Tree 論文（arXiv 2102.10808）與 repo `documents/` 內的技術文件 / UserManual（**沒讀**，沒有 PDF 轉文字工具；Read 工具的 PDF 模式需要 poppler，環境未安裝）。
- IKFoM 論文（arXiv 2102.03804）與其「More derivations and explanations.pdf」（**沒讀**），因此 S² 的定義、A(u) 在程式中的 `MTK::A_matrix` 是否就是論文的 A(u)（我只是依程式使用方式假設 `A_matrix(seg).transpose()` 對應 J⁻¹）**未驗證**。

**沒驗證：**

- LaTeX 公式編號是透過 ar5iv 對照取得，沒有直接比對 PDF 版面；T-RO / RA-L 正式版可能與 arXiv 版文字、編號不同。
- 程式沒有編譯或執行；所有「程式行為」都是讀碼所得。尤其「收斂後才重新搜 kNN」是讀 `converge` 旗標的流向推得（`esekfom.hpp:1818-1832` 與 `laserMapping.cpp:667`），沒有實際跑 log 驗證。
- `UndistortPcl` 末段 `dt = note * (pcl_end_time − imu_end_time)`（`IMU_Processing.hpp:299-301`）的語意，以及等價性（§3.2）。
- FAST-LIO 第一版程式碼（舊 commit）未檢查，故「L1 的實作」只以 L1 論文為準。
- 論文所述「100 Hz」scan 在程式中由 driver 的訊息切分決定（`sync_packages`），程式本身沒有累積時間參數；driver 端行為未檢查。
- `ForceRebuildPercentage = 0.2`（`ikd_Tree.h:17`）有定義，我沒有確認有無使用。
- FAST_LIO repo `doc/Fast_LIO_2.pdf` 與 arXiv 版是否一致：未比對。

**一行 benchmark 摘要（僅此一行）：** L2 在 5 個公開資料集的 19 條序列上，與 LILI-OM、LIO-SAM、LINS 比較，報告 FAST-LIO2 精度較高、每個 scan 處理時間低很多 `[L2 §VI-C, Table IV–VI]`。
