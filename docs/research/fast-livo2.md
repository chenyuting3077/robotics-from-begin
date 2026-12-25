# FAST-LIVO2 研究筆記（供由上而下的課程講義使用）

## 0. 來源與引用方式

| 代號 | 來源 | 版本 |
|---|---|---|
| **Paper** | Zheng et al., "FAST-LIVO2: Fast, Direct LiDAR-Inertial-Visual Odometry", arXiv 2408.14035（IEEE T-RO）的 LaTeX 原始碼 `paper.tex` | arXiv e-print（檔案日期 2024-08-29） |
| **Code** | https://github.com/hku-mars/FAST-LIVO2 ，shallow clone | commit `0d2c0346107b75b59934975adec9a6eeeb913c64` |
| **LIVO-1** | Zheng et al., FAST-LIVO, arXiv 2203.00893 的 `root.tex` | 只用來對照「前作」 |
| **LIO2** | Xu et al., FAST-LIO2, arXiv 2107.06829 的 `main.tex` | 只用來對照「前前作」 |

引用格式：

- `Paper §X`＝論文章節；`Paper Eq.(N)`＝公式編號；`Paper Fig.N`＝圖編號；`Paper Alg.1`＝Algorithm 1。
- 公式與圖的編號是我**從 LaTeX 原始碼依出現順序數出來的**（IEEEtran 連續編號；封面圖 `\setcounter{figure}{0}` 後算 Fig.1），**沒有和 PDF 版面逐一核對**（環境沒有 pdftotext / pdftoppm）。引用編號前請用 PDF 抽查。
- `Code path:line`＝上述 commit 的檔案與行號（相對於 repo 根目錄）。
- 凡標「推測」者是我讀 code 或論文後的推論，沒有實際執行驗證；標「未找到」者是我 grep 或通讀後沒找到。
- **LICENSE**：repo 根目錄 `LICENSE` 是完整的 **GNU GENERAL PUBLIC LICENSE Version 2, June 1991**（339 行，內文是標準 GPLv2，我 grep 沒看到額外條款）。`README.md` §5 License 寫：「The source code of this package is released under the GPLv2 license. For commercial use, please contact me at <zhengcr@connect.hku.hk> and Prof. Fu Zhang at <fuzhang@hku.hk> to discuss an alternative license.」各 `.h/.cpp` 檔頭另有一段 "For commercial use, please contact me…"（例：`include/LIVMapper.h:1-12`）。要在課程中貼 code 片段或改寫，需遵守 GPLv2。
- **本筆記沒讀的材料**：repo 內 `Supplementary/LIVO2_supplementary.pdf`（論文多處指向 Supplementary，例如 Table `tab:fast_livo_times`、資料集表）、以及 README 列的另一篇 arXiv 2501.13876 "FAST-LIVO2 on Resource-Constrained Platforms"（需要 PDF 工具，環境沒有）。

---

## 1. 整條 pipeline（由上而下的主幹）

### 1.1 論文版（Paper §III + Fig.2 + Alg.1）

Paper §III System Overview 說系統由四塊組成：ESIKF（§IV）、Local Mapping（§V）、LiDAR Measurement Model（§VI）、Visual Measurement Model（§VII）（Paper §III 第一段）。Fig.2（`Framework7.png`）畫出方塊與資料流，輸入頻率標註：LiDAR 10~100 Hz、Camera 10~50 Hz。

依序（Alg.1 ＋ §III 文字）：

| # | 方塊 | 輸入 | 輸出 | 出處 |
|---|---|---|---|---|
| 1 | **Scan recombination** | 高頻、依序取樣的 LiDAR raw points；相機取樣時刻 | 在每個相機取樣時刻切開的 LiDAR scan（LiDAR 與影像同頻，例如 10 Hz） | Paper §IV-B, Fig.3 |
| 2 | **Forward propagation** | 上一次更新後的 $\bar{\mathbf x}_{k-1},\bar{\mathbf P}_{k-1}$；$t_{k-1}\to t_k$ 之間每筆 IMU | 先驗 $\widehat{\mathbf x},\widehat{\mathbf P}$；每筆 IMU 時刻的位姿 | Paper §IV-C, Eq.(1)(2), Alg.1 line 2 |
| 3 | **Backward propagation** | 步驟 2 的各 IMU 時刻位姿；scan 內每點的時間戳 | 把每點「重新量測」到 scan 結束時刻 $t_k$ 的去畸變點 $\{{}^L\mathbf p_j\}$ | Paper §IV-C（"as in [FAST-LIO]"）, Alg.1 line 3 |
| 4 | **LiDAR 量測模型**（point-to-plane） | 去畸變點、目前迭代的狀態 $\widehat{\mathbf x}^\kappa$、voxel map 中的平面 | 殘差 $\mathbf z_l^\kappa$、Jacobian $\mathbf H_l^\kappa$、雜訊 $\mathbf R$ | Paper §VI, Eq.(17)-(19) |
| 5 | **LiDAR 更新（ESIKF 迭代）** | 先驗 + 步驟 4 | 收斂後的 $\widehat{\mathbf x},\widehat{\mathbf P}$ | Paper §IV-D, Eq.(11), Alg.1 lines 5-10 |
| 6 | **地圖幾何更新** | LiDAR 更新後的位姿、scan 點 | 把 scan 點轉到 $G$ 系、放入 voxel、建/更新平面 $(\mathbf q,\mathbf n,\boldsymbol\Sigma_{\mathbf n,\mathbf q})$ | Paper §V-B；§IV-D 末段「used to update the geometry of the map」 |
| 7 | **視覺地圖點選取** | LiDAR 更新後的位姿、voxel map | 可見 voxel 查詢 → （必要時）raycasting → outlier rejection，得到 visual submap | Paper §VII-A |
| 8 | **Affine warp reference patch** | visual submap 的點、各點的 reference patch + 法向 | 每點一個 warp 到目前視角的 patch | Paper §V-D Eq.(13)；§VII-B |
| 9 | **視覺量測模型 + 視覺更新** | 步驟 8、目前影像（影像金字塔） | 殘差（光度誤差）、$\mathbf H_c$；由粗到細 3 層迭代；輸出最終 $\bar{\mathbf x},\bar{\mathbf P}$（含曝光 $\tau$） | Paper §VII-B Eq.(21)-(23), Alg.1 lines 11-23 |
| 10 | **視覺地圖更新** | 視覺更新後的位姿與曝光 | 新增 visual map point、新增 patch、更新 reference patch；（可選）另一執行緒做法向 refine | Paper §V-C/D/E |
| 11 | **輸出** | — | odometry $\bar{\mathbf x}$，供下一輪 IMU 傳播；地圖 | Paper Fig.2 "Odometry" |

一句話：**IMU 先預測 → LiDAR 對 voxel map 的平面修正 → 用修正後的位姿把地圖點投到影像、比對光度 → 再修正 → 把新資訊寫回同一張 voxel map。**

### 1.2 程式碼版（實際呼叫順序）

主迴圈 `LIVMapper::run()`（`src/LIVMapper.cpp:534-553`）：`sync_packages` → `processImu`（傳播＋去畸變）→ `stateEstimationAndMapping`（依 `lio_vio_flg` 走 `handleLIO` 或 `handleVIO`）。

**與論文的差別（重要）**：論文的「LiDAR 更新→視覺更新」在 code 裡是**兩次獨立的處理回合**，由 `sync_packages` 的狀態機切換：

1. `case WAIT/VIO`：算 `img_capture_time = img_time_buffer.front() + exposure_time_init`（`LIVMapper.cpp:953`）；把 LiDAR 點依時間切成「≤ 影像時刻」與「之後」兩段（scan recombination 實作，`LIVMapper.cpp:1015-1030`），旗標設為 `LIO`（`:1036`）→ 這回合做 IMU 傳播＋去畸變＋LiDAR 更新（`handleLIO`，`LIVMapper.cpp:336-`）。
2. `case LIO`：旗標改 `VIO`，取出該張影像 → 這回合做視覺更新（`handleVIO`，`LIVMapper.cpp:281-`，內部呼叫 `vio_manager->processFrame`，`:305`）。

兩回合之間 `state_propagat = _state`（`LIVMapper.cpp:256`），所以視覺更新的「先驗」是 LiDAR 更新後的狀態與共變異數——這正是論文 Eq.(8)-(10) 的 sequential update。兩回合的 `prop_end_time` 都等於 `img_capture_time`（`IMU_Processing.cpp` 中 `prop_end_time = lio_vio_flg == LIO ? meas.lio_time : meas.vio_time`），所以視覺回合的 IMU 傳播時間差應為 0（推測，未實測）。

`handleLIO` 內容（`LIVMapper.cpp:336-`）：voxel-grid 下採樣 → 第一幀 `BuildVoxelMap` → `voxelmap_manager->StateEstimation`（`:370`，LiDAR ESIKF）→ 以更新後位姿重算各點世界座標與共變異數 → `UpdateVoxelMap`（`:424`，地圖幾何更新）→（選用）`mapSliding`（`:432`）。

`VIOManager::processFrame`（`src/vio.cpp:1786-`）的順序：`retrieveFromVisualSparseMap`（取 visual submap、outlier rejection、算 warp patch）→ `computeJacobianAndUpdateEKF`（由粗到細的視覺更新）→ `generateVisualMapPoints`（新增視覺地圖點）→ `updateVisualMapPoints`（加新 patch）→ `updateReferencePatch`（換 reference patch、更新法向）。

> 論文與 code 的細節差異集中整理在 §11。

---

## 2. 座標系、符號、狀態向量、⊞/⊟

### 2.1 座標系與符號（Paper §IV-A, Table I "Some Important Notations"）

- **G**（global）：「the first body frame as the global frame」（Paper §IV-A）。
- **I**（IMU）：「We take IMU frame (denoted as $I$) as the body frame」（同上）。
- **L**（LiDAR）、**C**（camera）：感測器座標系；三者剛性固定，外參預先標定，感測器之間時間偏移已知（Paper §IV-A）。
- 記法：左上標＝向量所在座標系，如 ${}^G(\cdot)$、${}^C(\cdot)$（Table I）。旋轉/位姿用「左上標＝目標系，右下標＝來源系」：${}^G\mathbf R_I$（IMU 姿態，I→G）、${}^G\mathbf p_I$、${}^G\mathbf v_I$、${}^G\mathbf T_I$（Table I：「The pose of IMU frame at time $k$ w.r.t. the global frame」）。
- 外參：${}^I\mathbf T_L$（LiDAR 相對 IMU）、${}^C\mathbf T_I$（IMU 相對相機）（Table I）。
- 其餘：$\mathbf x,\widehat{\mathbf x},\bar{\mathbf x}$＝真值、預測、更新後估計；$\widehat{\mathbf x}^\kappa$＝第 $\kappa$ 次迭代；$\boldsymbol\delta\mathbf x$＝誤差狀態（Table I）。
- 視覺章另用：${}^{C_r}\mathbf T_G$（global 相對 reference 相機）、${}^{I_r}\mathbf n,{}^{I_r}\mathbf p$（reference frame 下的平面法向與地圖點）、$\mathbf A_r^i$（affine warp 矩陣）（Paper Eq.(13)(21)）。
- Code 對應：`extrinsic_T/R`＝${}^I\mathbf T_L$（`config/avia.yaml` 的 `extrin_calib`；`point_I = extR*p_L + extT`，見 `src/voxel_map.cpp` `TransformLidar`）；`Rcl/Pcl`＝${}^C\mathbf T_L$；`Rci = Rcl*Rli`、`Pci = Rcl*Pli + Pcl`（`src/vio.cpp:57-58` 附近）即 ${}^C\mathbf T_I$。

### 2.2 狀態向量與維度（Paper §IV-A, Eq.(2)）

$$\mathcal M \triangleq SO(3)\times\mathbb R^{16},\ \dim\mathcal M = 19,\quad
\mathbf x \triangleq [\,{}^G\mathbf R_I^T\ \ {}^G\mathbf p_I^T\ \ {}^G\mathbf v_I^T\ \ \mathbf b_g^T\ \ \mathbf b_a^T\ \ {}^G\mathbf g^T\ \ \tau\,]^T$$

- 3（旋轉，流形維度）+3+3+3+3+3+1＝19。$\tau$＝「inverse camera exposure time relative to the first frame」（Paper §IV-A），以隨機漫步建模（雜訊 $n_\tau$）。
- 輸入 $\mathbf u=[\boldsymbol\omega_m;\mathbf a_m]$，雜訊 $\mathbf w=[\mathbf n_g;\mathbf n_a;\mathbf n_{b_g};\mathbf n_{b_a};n_\tau]$（Eq.(2)）。
- **外參不在狀態裡**（和 LIO2 不同，見 §8）。
- Code：`#define DIM_STATE (19)`（`include/common_lib.h:30`）。**但 code 的元素排列順序與論文不同**：`StatesGroup` 的誤差向量依序是 rot(0-2)、pos(3-5)、**inv_expo_time(6)**、vel(7-9)、bias_g(10-12)、bias_a(13-15)、gravity(16-18)（`common_lib.h:167-180`）。講義若畫共變異數矩陣的分塊，要說明這點。

### 2.3 ⊞ / ⊟（Paper Table I 只說是 "encapsulated boxplus and boxminus operations on the state manifold"）

- **FAST-LIVO2 論文本身沒有寫出 ⊞/⊟ 的定義式**，只引用 ESIKF 文獻（`he2023symbolic`，Paper §IV-D）。
- 定義式在前作 LIVO-1 §IV-B："for $\mathcal M=SO(3)\times\mathbb R^n$：$[\mathbf R;\mathbf a]\boxplus[\mathbf r;\mathbf b]=[\mathbf R\cdot\mathrm{Exp}(\mathbf r);\ \mathbf a+\mathbf b]$，$[\mathbf R_1;\mathbf a]\boxminus[\mathbf R_2;\mathbf b]=[\mathrm{Log}(\mathbf R_2^T\mathbf R_1);\ \mathbf a-\mathbf b]$"（LIVO-1 `root.tex` 小節 "The boxplus and boxminus operator"）。
- Code 實作與此一致：右乘 `rot_end * Exp(δ)`（`common_lib.h:170`）；⊟ 為 `Log(b.rot^T * this->rot)`（`common_lib.h:197-198`）。
- 運動模型離散化：$\mathbf x_{i+1}=\mathbf x_i\boxplus(\Delta t\,\mathbf f(\mathbf x_i,\mathbf u_i,\mathbf w_i))$（Paper Eq.(1)）。

---

## 3. IMU 傳播、backward propagation 與時間戳

### 3.1 Forward propagation（Paper §IV-C）

- 狀態從 $t_{k-1}$（上一次 LiDAR scan 與影像收到的時刻）傳到 $t_k$，每筆 IMU $\mathbf u_i$ 預測一次，傳播時把過程雜訊 $\mathbf w_i$ 設為 0；得到 $\widehat{\mathbf x},\widehat{\mathbf P}$，當作後續更新的先驗（Paper §IV-C）。
- 運動函數 $\mathbf f$（Paper Eq.(2)）：旋轉率 $\boldsymbol\omega_m-\mathbf b_g-\mathbf n_g$；位置列 ${}^G\mathbf v_I+\tfrac12({}^G\mathbf R_I(\mathbf a_m-\mathbf b_a-\mathbf n_a)+{}^G\mathbf g)\Delta t$；速度列 ${}^G\mathbf R_I(\mathbf a_m-\mathbf b_a-\mathbf n_a)+{}^G\mathbf g$；偏差為隨機漫步；重力與外參為常數；$\tau$ 為隨機漫步。
- **共變異數傳播的公式論文沒寫**。LIVO-1 §IV-C（Eq. `cov_prop`）寫 $\widehat{\mathbf P}_{i+1}=\mathbf F_{\delta x}\widehat{\mathbf P}_i\mathbf F_{\delta x}^T+\mathbf F_w\mathbf Q\mathbf F_w^T$，具體 $\mathbf F$ 則指向 R2LIVE、FAST-LIO。LIVO2 論文只說「as in [FAST-LIO]」。
- Code 實作（`src/IMU_Processing.cpp`，`UndistortPcl`）：
  - 取相鄰兩筆 IMU 的**中點平均**角速度與加速度（`:334`），加速度依 `G_m_s2 / mean_acc.norm()` 縮放後再減偏差（`:353`）。
  - $\mathbf F_x$ 的旋轉區塊為 `Exp(angvel_avr, -dt)`（`:385`），速度對旋轉 `-R_imu*acc_skew*dt`（`:389`），位置對速度 `I*dt`；$\mathbf Q$ 區塊包含 `cov_inv_expo*dt*dt`（曝光，`:395`）、`R_imu*cov_acc*R_imu^T*dt*dt`（`:397`）。`state.cov = F_x*cov*F_x^T + cov_w`（`:~405`）。
  - 狀態更新：`R_imu = R_imu*Exp_f`（`:412`）→ 用**更新後**的 `R_imu` 算 `acc_imu` → `pos += v*dt + 0.5*a*dt²`（`:418`）→ `vel += a*dt`（`:421`）。此順序與 Eq.(2) 的字面寫法（用 $\mathbf R_i$）略有不同，屬離散化細節（推測影響很小，未量測）。

### 3.2 Scan recombination（Paper §IV-B, Fig.3）

- 「segment the high-frequency, sequentially-sampled LiDAR raw points into distinct LiDAR scans at the camera sampling moments」，讓相機與 LiDAR 同頻（例如 10 Hz），能在同一時刻更新狀態。
- Code：`sync_packages` 的 `LIVO` 分支，以 `max_offs_time_ms = (m.lio_time - frame_header_time)*1000`（`LIVMapper.cpp:1015`）判斷每點是屬於目前 scan（`curvature < max_offs_time_ms`）還是下一個（`pcl_proc_next`），並把每點的時間偏移（存在 `curvature` 欄位，單位 ms）改成相對新 scan 起點/終點。
- 影像時間戳＝`img_time + exposure_time_init`（`LIVMapper.cpp:953`；`config/avia.yaml` 的 `exposure_time_init: 0.0`），另有 `img_time_offset`（`avia.yaml`：0.1）加在 header 時間上（`LIVMapper.cpp` `img_cbk`）。論文只說時間偏移「已知、事先標定或同步」，**沒有討論曝光中點修正**；code 只有一個固定的 `exposure_time_init` 參數。

### 3.3 Backward propagation（運動補償）

- Paper §IV-C：「we conduct a backward propagation as in [FAST-LIO], ensuring points in a LiDAR scan are "measured" at the scan-end time $t_k$」；Fig.3 畫出 scan recombination、forward、backward 三者的時間關係。公式論文**沒有寫**，指向 FAST-LIO。
- Code（`IMU_Processing.cpp:492-535`）：把傳播中每個 IMU 時刻的位姿存進 `IMUpose`，由後往前，對每個點取其時間 `it_pcl->curvature/1000` 所屬區間的前一筆位姿，做 $\mathbf R_i=\mathbf R_{imu}\mathrm{Exp}(\boldsymbol\omega\,dt)$、$\mathbf T_{ei}=\mathbf p+\mathbf v\,dt+\tfrac12\mathbf a\,dt^2-\mathbf p_{end}$，再
  `P_comp = Lid_rot^T·R_end^T·(R_i·(Lid_rot·P + Lid_off) + T_ei) − Lid_rot^T·Lid_off`（`:526`）——即 LiDAR 點→IMU 系→在其時刻轉到世界→回到 scan 末端的 IMU 系→回到 LiDAR 系。
- **只有 LIO 回合做去畸變**（`if (lidar_meas.lio_vio_flg == LIO)`，`:~492`）。
- **影像本身不做運動補償**：論文與 code 都沒有對影像（rolling shutter 等）補償；影像只是用一個時間戳對齊到 scan 末端，狀態傳到該時刻。（我沒找到相關處理；這是「沒有」而非「有但沒看到」，但僅依 grep 與通讀確認。）

---

## 4. Error-state iterated Kalman filter 與 sequential update

### 4.1 為什麼要 sequential（Paper §IV-D）

- 原文：「A standard ESIKF would update the state using all the current measurements, including both LiDAR measurement $\mathbf y_l$ and image measurements $\mathbf y_c$. However, LiDAR and image measurements are two different sensing modalities, whose data **dimensions do not match**. Furthermore, the fusion of image measurement may be performed at **various levels of the image pyramid**.」→「To address the dimension mismatch and give more flexibility for each module, we propose a sequential update strategy.」
- 理論等價條件：「theoretically equivalent to the standard update using all measurements, assuming statistical independence of LiDAR measurements $\mathbf y_l$ and image measurements $\mathbf y_c$ given the state vector」（同上）。
- 與前作對比（Paper §I contribution 1）：「improving the robustness of FAST-LIVO that uses **asynchronous updates**」。LIVO-1 是「LiDAR scan 或影像任一到達就單獨更新」（LIVO-1 §IV-C 末段：「we do not assume LiDAR scans and images are received at the same time. The arrival of either … will cause an update」）。LIVO2 靠 scan recombination 讓兩者同時到達，再「LiDAR 先、影像後」。

### 4.2 推導（Paper Eq.(3)-(11)）

- 先驗：$\mathbf x\boxminus\widehat{\mathbf x}\sim\mathcal N(\mathbf 0,\widehat{\mathbf P})$（Eq.(3)）。
- 量測：$[\mathbf y_l;\mathbf y_c]=[\mathbf h_l(\mathbf x,\mathbf v_l);\mathbf h_c(\mathbf x,\mathbf v_c)]$（Eq.(4)），$\mathbf v_l,\mathbf v_c$ 為高斯雜訊。
- 貝氏分解：$p(\mathbf x|\mathbf y_l,\mathbf y_c)\propto p(\mathbf y_c|\mathbf x)\,p(\mathbf y_l|\mathbf x)p(\mathbf x)$（Eq.(5)）→ 第一步 $p(\mathbf x|\mathbf y_l)\propto p(\mathbf y_l|\mathbf x)p(\mathbf x)$（Eq.(6)），第二步 $p(\mathbf x|\mathbf y_l,\mathbf y_c)\propto p(\mathbf y_c|\mathbf x)p(\mathbf x|\mathbf y_l)$（Eq.(7)）；兩步形式相同 $q(\mathbf x|\mathbf y)\propto q(\mathbf y|\mathbf x)q(\mathbf x)$（Eq.(8)）。
- 第一步的 $(\widehat{\mathbf x},\widehat{\mathbf P})$ 是 IMU 傳播結果；第二步是 LiDAR 更新**收斂後**的狀態與共變異數（Paper §IV-D）。
- 一階展開（Eq.(9)-(10)）：$\mathbf y|\mathbf x\simeq\mathbf h(\widehat{\mathbf x}^\kappa,\mathbf 0)+\mathbf H^\kappa\boldsymbol\delta\mathbf x^\kappa+\mathbf L^\kappa\mathbf v$，其中 $\boldsymbol\delta\mathbf x^\kappa=\mathbf x\boxminus\widehat{\mathbf x}^\kappa$，$\mathbf z^\kappa=\mathbf h(\widehat{\mathbf x}^\kappa,\mathbf 0)$ 為殘差，$\mathbf L^\kappa\mathbf v\sim\mathcal N(\mathbf 0,\mathbf R)$ 為集總量測雜訊。

### 4.3 Kalman gain 形式與更新式（Paper Eq.(11)）

$$\mathbf K=\big((\mathbf H^\kappa)^T\mathbf R^{-1}\mathbf H^\kappa+\widehat{\mathbf P}^{-1}\big)^{-1}(\mathbf H^\kappa)^T\mathbf R^{-1}$$
$$\widehat{\mathbf x}^{\kappa+1}=\widehat{\mathbf x}^\kappa\boxplus\big(-\mathbf K\mathbf z^\kappa-(\mathbf I-\mathbf K\mathbf H^\kappa)(\widehat{\mathbf x}^\kappa\boxminus\widehat{\mathbf x})\big)$$

- 這是「**狀態維度**（19×19）求逆、而非量測維度求逆」的 information-form 增益，與 LIO2 Eq.(`e:kalman_gain`) 相同，LIO2 原文：「the Kalman gain $\mathbf K$ computation needs to invert a matrix of the state dimension instead of the measurement dimension used in previous works」。
- **與 LIO2 的差異**：LIO2 的式子帶 $(\mathbf J^\kappa)^{-1}$ 且 $\mathbf P=(\mathbf J^\kappa)^{-1}\widehat{\mathbf P}(\mathbf J^\kappa)^{-T}$；LIVO2 Eq.(11) 沒有 $\mathbf J$。Code 也沒有（`voxel_map.cpp:468` 直接用 `state_.cov`）。論文沒說明為什麼省略（我沒找到理由；常見做法是近似 $\mathbf J\approx\mathbf I$，**推測**，可對照 Alg.1 早期被註解掉的 `J` 行驗證）。
- 收斂後共變異數：$\bar{\mathbf P}=(\mathbf I-\mathbf K\mathbf H)\widehat{\mathbf P}$（Alg.1 lines 11、24）。

### 4.4 迭代流程與收斂準則（Paper Alg.1）

- LiDAR：`repeat { 算 z_l, H_l；算更新 } until ‖x̂^{κ+1} ⊟ x̂^κ‖ < ε`；收斂後 $\widehat{\mathbf P}=(\mathbf I-\mathbf K\mathbf H)\widehat{\mathbf P}$。
- 視覺：外層 `level` 迴圈（共 3 層，「until level ≥ 2」），每層內再 `repeat … until ‖…‖<ε`；最後 $\bar{\mathbf x}=\widehat{\mathbf x}^{\kappa+1}$，$\bar{\mathbf P}=(\mathbf I-\mathbf K\mathbf H)\widehat{\mathbf P}$。
- Code 的實際準則：
  - LiDAR（`voxel_map.cpp:338-505`）：最多 `max_iterations`（預設 5，`config/*.yaml` `lio/max_iterations: 5`）；每次迭代**重新做平面關聯**；收斂判定 $\|\delta\mathbf r\|<0.01°$ 且 $\|\delta\mathbf t\|<0.015\,\text{cm}$（`:477`：`rot_add.norm()*57.3<0.01 && t_add.norm()*100<0.015`）；收斂一次後做一次「rematch」，`rematch_num>=2` 或已到最後一輪才結束並更新共變異數（`:485`）。
  - 視覺（`vio.cpp:1520-1688` `updateState`）：最多 `vio/max_iterations`（config 為 5；論文 §IX-E 寫「reduces the number of iterations per pyramid level from 10 to 3」，與 config 預設 5 不一致，見 §11）；收斂判定 $\|\delta\mathbf r\|<0.001°$ 且 $\|\delta\mathbf t\|<0.001\,\text{cm}$（`vio.cpp:1506`）；若本輪平均誤差**變大**（`error <= last_error` 不成立，`:1488`）就**還原上一輪狀態並結束該層**。

---

## 5. LiDAR 量測模型

### 5.1 殘差（Paper §VI-A, Eq.(17)-(19)）

- 去畸變點轉到 $G$：${}^G\widehat{\mathbf p}_j^\kappa={}^G\widehat{\mathbf T}_I^\kappa\,{}^I\mathbf T_L\,{}^L\mathbf p_j$（Eq.(17)）。
- 找到該點所在的 root/sub voxel；「If no voxel is found or the voxel does not contain a plane, the point is discarded」。
- 理想條件：真值點在平面上，$0=(\mathbf n_j^{gt})^T({}^G\mathbf T_I{}^I\mathbf T_L\,{}^L\mathbf p_j^{gt}-\mathbf q_j^{gt})$（Eq.(18)）；代入雜訊 ${}^L\mathbf p^{gt}={}^L\mathbf p-\boldsymbol\delta{}^L\mathbf p$、$\mathbf n^{gt}=\mathbf n\boxminus\boldsymbol\delta\mathbf n$、$\mathbf q^{gt}=\mathbf q-\boldsymbol\delta\mathbf q$，得
  $0=\mathbf h_l(\mathbf x,\mathbf v_l)=(\mathbf n_j\boxminus\boldsymbol\delta\mathbf n_j)^T\big({}^G\mathbf T_I{}^I\mathbf T_L({}^L\mathbf p_j-\boldsymbol\delta{}^L\mathbf p_j)-(\mathbf q_j-\boldsymbol\delta\mathbf q_j)\big)$（Eq.(19)），$\mathbf v_l=(\boldsymbol\delta{}^L\mathbf p_j,\boldsymbol\delta\mathbf n_j,\boldsymbol\delta\mathbf q_j)$。
- **論文沒有寫 Jacobian $\mathbf H_l$ 的展開式**。Code（`voxel_map.cpp:~430-460`）：每點一列，$\mathbf H$ 的前 6 欄（旋轉、位置）為 $[\,[\mathbf p_I]_\times\mathbf R^T\mathbf n\ \ \mathbf n^T\,]$，其餘欄為 0（LiDAR 對速度、偏差、重力、$\tau$ 無直接約束）。殘差 `meas_vec = -dis_to_plane`。

### 5.2 平面怎麼來（voxel map 內，Paper §V-B）

- 見 §7。重點：**不是**像 FAST-LIO2 用最近 5 點即時擬合（LIO2/LIVO-1："search for the nearest 5 points … to fit a plane"），而是**事先**在 voxel 中擬合並維護平面 $(\mathbf q,\mathbf n,\boldsymbol\Sigma_{\mathbf n,\mathbf q})$，量測時直接查表。
- 平面判定與不確定性推導不在本論文，論文指向 VoxelMap（`yuan2022efficient`）：「The detailed plane criteria and calculation of the plane parameters and uncertainties can be referred to our previous work」（Paper §V-B）。
- Code：中心＝點的平均；共變異數 $\frac1N\sum\mathbf p\mathbf p^T-\mathbf q\mathbf q^T$ 做特徵分解（`voxel_map.cpp:55-135`，`EigenSolver`，`:70`），最小特徵值 `< planner_threshold`（`config` 的 `lio/min_eigen_value`，avia 為 0.0025；`:86`）即視為平面，法向＝最小特徵值對應的特徵向量；$\boldsymbol\Sigma_{\mathbf n,\mathbf q}$（6×6，`plane_var_`）以特徵值/特徵向量的微分 `J` 與各點共變異數 `pv.var` 累加算出（`:92-120`）。論文寫「based on the singular value decomposition」，code 是對 3×3 共變異數做特徵分解——數學上等價於對去中心資料矩陣做 SVD（我的判斷，非論文所述）。

### 5.3 關聯與雜訊（code 才有的細節）

- 關聯（`build_single_residual`，`voxel_map.cpp:713-785`）：點所在 root voxel 的八分樹遞迴下降到平面節點；要求 (a) 點到平面中心的**平面內距離** `range_dis ≤ 3 × plane.radius`（`:719` `radius_k = 3`）；(b) 點到平面距離 `< sigma_num × sqrt(σ_l)`，`sigma_num` 預設 3（`:737`），$\sigma_l=\mathbf J_{nq}\boldsymbol\Sigma_{\mathbf n,\mathbf q}\mathbf J_{nq}^T+\mathbf n^T\boldsymbol\Sigma_{p}\mathbf n$；多個候選取機率最大者。失敗則試相鄰 voxel（`:682` 附近 `near_position`）。**這個 3σ 門檻在論文正文沒出現**（Paper §VI 內只有被註解掉的段落：「If the measured distance falls within $3\sigma$…」）。
- 量測雜訊（`voxel_map.cpp:449`）：$R^{-1}_j=1/(0.001+\sigma_l+\mathbf n^T\mathbf\Sigma_{body}\mathbf n)$，其中 `0.001` 是 code 加的下限，論文沒提。
- 點雜訊 $\boldsymbol\delta{}^L\mathbf p$（`calcBodyCov`，`voxel_map.cpp:15-34`）：沿視線方向的距離變異 `dept_err²` + 垂直視線方向 2 維的角度變異 `sin²(beam_err)`，此分解即論文 §VI-B 所述 VoxelMap 的「ranging uncertainty $\delta d$ + bearing direction uncertainty $\boldsymbol\delta\boldsymbol\omega$」。

### 5.4 Beam divergence 雜訊（Paper §VI-B, Eq.(20)，Fig.6）

- 論文新增：除了 TOF 測距誤差與編碼器角度誤差，再考慮雷射光束發散角 $\theta$。夾角 $\varphi$（視線與法向）越大，測距不確定性越大，方位不確定性不變：
  $\delta d=L_2-L_1=d\big(\frac{\cos\varphi}{\cos(\theta+\varphi)}-\frac{\cos\varphi}{\cos(\theta-\varphi)}\big)$（Eq.(20)）。
- 論文實驗設定：LiDAR 深度/方位誤差 Avia 與 OS1-16 為 0.02 m / 0.05°，PandarXT-32 為 0.001 m / 0.001°，Robosense BPearl 為 0.008 m / 0.01°；發散角 Avia、OS1-16 為 0.15°，PandarXT-32、BPearl 為 0.001°（Paper §IX-A）；視覺光度雜訊固定為 100。
- **Code 中我沒找到 Eq.(20)**：grep `diverg|cos(theta` 全無命中；`calcBodyCov` 只有 `range_inc`、`degree_inc` 兩個參數；`LIVMapper.cpp` 與 `config/*.yaml` 也沒有發散角參數。`voxel_map.cpp:~418-440` 有被註解掉的 `cos_theta`（`1/cos²θ` 放大 `body_cov_`）區塊，但未啟用。結論：**公開 code 沒有實作論文宣稱的 beam divergence 項**（或我漏看；驗證方式：在 `calcBodyCov` 呼叫處加 log，看是否有帶入入射角）。

---

## 6. 視覺量測模型

### 6.1 光度誤差（Paper §VII-B, Eq.(21)(22)）

- 原則：把地圖點 ${}^G\mathbf p_i$ 以真值狀態投到目前影像，與 reference patch 的光度誤差應為 0（Eq.(21)）：
  $0=\tau_k\mathbf I_k^{gt}(\mathbf u_i+\Delta\mathbf u)-\tau_r\mathbf I_r^{gt}(\mathbf u_i'+\mathbf A_i^r\Delta\mathbf u)$，$\mathbf u_i=\boldsymbol\pi({}^C\mathbf T_I({}^G\mathbf T_I)^{-1}{}^G\mathbf p_i)$，$\mathbf u_i'=\boldsymbol\pi({}^{C_r}\mathbf T_G{}^G\mathbf p_i)$。
  - $\boldsymbol\pi(\cdot)$：通用相機投影模型，「Pinhole, MEI, ATAN, Scaramuzza, Equidistant」；$\Delta\mathbf u$＝patch 內相對中心像素的偏移；$\mathbf A_i^r$＝affine warp 矩陣。
- 雜訊：$\mathbf v_c=(\boldsymbol\delta\mathbf I_k,\boldsymbol\delta\mathbf I_r)$，源自 shot noise 與 ADC 雜訊 → Eq.(22) 把量測值代入。
- 影像視為灰階；patch 大小 8×8（對齊用）、11×11（法向 refine 用）（Paper §IX-A）。

### 6.2 Inverse compositional（Paper Eq.(23)）

- 「To enhance computational efficiency, we employ an inverse compositional formulation [Baker 2004; SVO]」：位姿增量 $\boldsymbol\delta\mathbf T\in\mathbb R^6$（${}^G\mathbf T_I={}^G\widehat{\mathbf T}_I^\kappa\mathrm{Exp}(\boldsymbol\delta\mathbf T)$）從 $\mathbf u_i$ 搬到 $\mathbf u_i'$（reference 側）。因 reference 側的 $\mathbf u_i'$ 每次迭代不變，「we only require a one-time computation of the Jacobian matrices … rather than re-calculating them for every iteration」。論文結論也把速度提升歸因於它（§IX-E：「The primary enhancement stems from our application of inverse compositional formulation」）。
- **Code 預設沒有開**：所有 `config/*.yaml` 都是 `inverse_composition_en: false`（`avia.yaml:37` 等），預設走 `updateState`（前向加法式，Jacobian 取目前影像梯度，`vio.cpp:1520`）；`updateStateInverse`（`vio.cpp:1398`）存在，用 `precomputeReferencePatches` 預先算好 reference 梯度。更重要的是 **`updateStateInverse` 的 $\mathbf H$ 只有 6 欄、殘差沒乘 $\tau$（`res = 當前像素 − warp patch`）→ 反向版本不估曝光**；曝光 Jacobian 只在 `updateState` 中出現（`H_sub` 第 7 欄 `= cur_value`）。

### 6.3 曝光時間估計（Paper §VII-B 末，Eq.(2)(22)）

- $\tau$ 在狀態裡，隨機漫步（Eq.(2)）；量測式 Eq.(22) 同時含 $\tau_k$、$\tau_r$（每個 patch 附帶拍攝當時估計的曝光，Paper §V-C）。
- 退化問題：「we fix the initial inverse exposure time $\tau_0=1$ to eliminate the degeneration of equation (22) when all inverse exposure time are zeros. The estimated inverse exposure times of subsequent frames are therefore the exposure time relative to the first frame」。
- 論文動機（Paper §I contribution 4）：「FAST-LIVO did not address this issue, leading to poor convergence in image alignment under significant lighting changes」。
- Code：`state.inv_expo_time`；IMU 傳播時 `cov_w(6,6)=cov_inv_expo·dt²`（`IMU_Processing.cpp:395`；`inv_expo_cov: 0.1`）；視覺更新殘差 `res = τ_cur·I_cur − τ_ref·P_warp`（`vio.cpp` `updateState` 內），Jacobian 對 $\tau$ 的欄＝`cur_value`（即影像像素值）。

### 6.4 影像金字塔與 patch

- Paper：視覺更新「across three levels」，「starts from the coarsest level, after the convergence of a level, it proceeds to the next finer level」（§VII-B 末）。每個 visual map point 帶「three layers of the same size (e.g., 11×11)，each layer is half sampled from the previous layer」的 patch 金字塔（§V-C）；另一處（§V-A）寫「three-level image patches (8×8 patch size)」。**論文內部對 patch 大小有 8×8 與「e.g., 11×11」兩種說法**；§IX-A 說明為 8×8 用於對齊、11×11 用於法向 refine，但 §V-C 的敘述沒有區分。
- 記號不一致：Alg.1 用 `level = 0,1,2` 遞增，但 Eq.(12) 說明「0-th pyramid level (the level with the highest resolution)」，而文字說「starts from the coarsest」。兩者只有在 Alg.1 的 `level` 指「迭代順序」而非「解析度層」時才相容；講義要畫時用文字敘述（粗→細）。
- Code：`for (level = patch_pyrimid_level-1; level >= 0; level--)`（`vio.cpp:790`）＝由粗到細；層數由 `patch_pyrimid_level` 決定，config 為 **4**（avia、HILTI22、MARS）或 **3**（NTU_VIRAL），不是論文的 3。patch 不是真的預先縮圖，而是以 `scale = 2^level` 的步幅在原圖上雙線性取樣（`getImagePatch`，`vio.cpp:203-225`）；每層都是 8×8（`patch_size`）。
- 搜尋層級修正（SVO 作法）：`getBestSearchLevel`：當 warp 行列式 `D > 3` 就把搜尋層加一、`D *= 0.25`，最多 2（`vio.cpp:320-331`）；LIVO-1 的註解掉的段落有同樣的推導（$\det(\mathbf A)\le3$）。論文 LIVO2 正文沒寫這點。

### 6.5 Visual map point 選取（Paper §VII-A）

1. **Visible voxel query**（§VII-A-1）：用目前 scan 的點去查 voxel hash（便宜），並加上「上一張影像可見點所在的 voxel」，兩者的聯集再做 FoV 檢查。
   - Code：`sub_feat_map.clear()`（`vio.cpp:159`）後，只以本回合的 `pg`（目前 scan 點）建立 `sub_feat_map`；**我沒看到把上一幀可見 voxel 帶入的邏輯**（該行旁註解寫 "Controls whether to include the visual submap from the previous frame"，但它被無條件清掉）。
2. **Raycasting on demand**（§VII-A-2, Fig.7）：影像切成 30×30 px 格；對**沒有被投影佔據的格子**，從中心像素往後打射線，在深度 $d_{min}\sim d_{max}$ 間均勻取樣（取樣點在相機系預先算好），每個取樣點查所在 voxel 是否有投影落在該格的地圖點，有就收入並停止該射線。解決：LiDAR「close proximity blind zones」無回波，以及相機視野沒被 LiDAR 視野完全涵蓋時，visual submap 會缺點（Paper §VII-A-2、Contribution 5）。
   - Code：`vio.cpp:75-122`、`retrieveFromVisualSparseMap` 內 `if (raycast_en)`；$d_{min}=0.1$、$d_{max}=3.0$、step $0.2$ **寫死**（`vio.cpp:91-93`）；**`raycast_en` 在所有 config 都是 `false`**。格子大小由 `grid_size` / `grid_n_height`（預設 17）決定（`vio.cpp:84-90` 的 `else` 分支：`grid_size = height / grid_n_height`），並非固定 30 px。
3. **Outlier rejection**（§VII-A-3, Fig.8）：(i) 把 submap 投影到目前影像，每個 30×30 格只留深度最小者（處理遮擋）；(ii) 把目前 scan 點投成深度圖，與 9×9 鄰域深度比較，判定遮擋/深度不連續者剔除；(iii) reference patch 或目前 patch 的視角過大（例如 > 80°）剔除。
   - Code：每格只留最近的點（`map_dist`，`vio.cpp:~498`）；深度圖鄰域比較在 `vio.cpp:~610-640`，**判準是 `|Δdepth| > 0.5 m` 即判為深度不連續**（`:632`），鄰域為 `patch_size_half`＝4 → 9×9；視角檢查的程式碼存在但**被註解掉**（`// if (dir.dot(norm_vec) <= 0.17) continue;`，`vio.cpp:~500` 附近）。

### 6.6 Affine warp 與法向（Paper §V-E, Eq.(13), Fig.5）

- 假設 patch 內所有像素在同一個局部平面（法向 ${}^{I_r}\mathbf n$，地圖點 ${}^{I_r}\mathbf p$ 對應中心像素）：
  $\mathbf u_i^j=\mathbf A_r^i\mathbf u_r^j$，$\mathbf A_r^i=\mathbf P\big({}^{I_i}\mathbf R_{I_r}+{}^{I_i}\mathbf t_{I_r}\frac{1}{{}^{I_r}\mathbf n^T\cdot{}^{I_r}\mathbf p}{}^{I_r}\mathbf n^T\big)\mathbf P^{-1}$（Eq.(13)）；即「平面誘導的 homography」，$\mathbf P$ 是投影、$\mathbf P^{-1}$ 是反投影（針孔時為內參矩陣；魚眼用對應模型，故不需先去畸變）。
- 對比：「Existing works [SVO, DSO, FAST-LIVO] assumed that all pixels in a patch have the same depth, a wild assumption that does not hold in general」（Paper §V-E 開頭、§I contribution 2）。
- Code（`getWarpMatrixAffineHomography`，`vio.cpp:252-273`）：先算 homography $\mathbf H=\mathbf R(\mathbf n\!\cdot\!\mathbf x\,\mathbf I-\mathbf t\mathbf n^T)$，再把 patch 中心偏移 `kHalfPatchSize=4` 像素的兩個點經 $\mathbf H$ 投到目前影像，用有限差分得到 2×2 的 $\mathbf A$（`:268-272`）；`normal_en=false` 時改用舊版「同深度」的 `getWarpMatrixAffine`（`vio.cpp:275-290`）。所有 config 預設 `normal_en: true`。**注意：code 的 `normal_en` 是「用 LiDAR 平面法向做 homography warp」的開關，不是論文的「法向 refine」。**

### 6.7 法向 refine（Paper §V-E-2、§V-E-3, Eq.(14)-(16)）

- 在 reference 座標下，最小化 reference patch 與其他所有 patch（0 層、解析度最高）的光度誤差：
  ${}^{I_r}\mathbf n^*=\arg\min_{{}^{I_r}\mathbf n\in\mathbb S^2}\sum_{i\in S}\sum_{j=1}^{N^2}\|\tau_i\mathbf I_i(\mathbf A_r^i\mathbf u_r^j)-\tau_r\mathbf I_r(\mathbf u_r^j)\|_2$（Eq.(14)）。
- 變數變換（Eq.(15), Fig.5b）：$\mathbf A$ 只透過 $\mathbf M=\frac{{}^{I_r}\mathbf n}{{}^{I_r}\mathbf n^T{}^{I_r}\mathbf p}$ 依賴法向，且 ${}^{I_r}\mathbf p\cdot\mathbf M=1$，故 $\mathbf M=\mathbf B\mathbf m+\mathbf b$，$\mathbf m\in\mathbb R^2$ 為無約束變數（$\mathbf B,\mathbf b$ 由 ${}^{I_r}\mathbf p$ 決定）；解出後 ${}^{I_r}\mathbf n^*=\mathbf M^*/\|\mathbf M^*\|$（Eq.(16)）。可在**另一執行緒**執行，不阻塞 odometry。法向收斂後，reference patch 與法向固定，其餘 patch 刪除。
- 預設：「the exposure time estimation is enabled, while normal vector refinement is turned off」（Paper §IX-A）。消融表中 "Ours (w normal)" 平均 ATE 0.044 vs 預設 0.045（`tab:ate_dataset`，表號未核對），所以預設關閉是為了效率/穩定而非因為它有害（推測；論文未明說原因）。
- **Code 中我沒找到 Eq.(14)-(16) 的實作**：搜尋 `optimi|refine|thread` 只有除錯繪圖與 OpenMP；`vio.cpp:969-1100` 的 `updateReferencePatch` 做的是「把 point 的法向重設為 voxel map 中**最新的 LiDAR 平面法向**（符號對齊 `previous_normal_`），當法向變化 `< 1e-4` 且觀測數 `> 10` 時標記 `is_converged_`」（`vio.cpp:1008-1030`），並非光度最佳化。`vio.h` 的 `class VIOManager` 也沒有對應函式。

### 6.8 Reference patch 選擇（Paper §V-D, Eq.(12)）

- 評分（Eq.(12)）：$S=(1-\omega_1)\cdot\frac1n\sum_i\mathrm{NCC}(\mathbf f,\mathbf g_i)+\omega_1\cdot c$，$c=\frac{\mathbf n\cdot\mathbf p}{\|\mathbf p\|}$（法向與視線夾角餘弦，正對平面為 1），$\omega_1=\frac1{1+e^{\mathrm{tr}(\boldsymbol\Sigma_{\mathbf n})}}$（法向越不確定，越看重 NCC）；NCC 在第 0 層、去均值。
- 論文意圖：選「(1) 與其餘 patch 外觀相似（借 MVS 的作法避開動態物體）、(2) 視線接近垂直於平面（紋理解析度高）」的 patch；對比 LIVO-1 與 SVO「directly select the patch with the smallest view direction difference from the current frame」→ reference 離目前幀太近，對位姿約束弱（Paper §V-D 末段）。
- 新增 patch 的條件（Paper §V-C）：該格已有 visual map point 時，若「(1) more than 20 frames have passed since its last patch addition, or (2) its pixel position … deviates by more than 40 pixels」就加入新 patch（3 層全部）。
- Code 差異（見 §11 表）：評分為 `score = mean|NCC| + cos_angle`（`vio.cpp:1087`，**無 $\omega_1$ 權重、NCC 取絕對值**）；新增 patch 條件為「與上次 patch 的位姿差 `Δp>0.5 m` 或 `Δθ>0.3 rad` 或像素距離 `>40`」（`vio.cpp:939-944`，20 幀條件被註解掉）；每點最多保留 30 個 patch（`:947`）；只有 `obs_.size()>5` 且本幀有新增時才重選（`:~985`）；首次選 reference（`normal_en` 分支）用「與其他 patch 的平均 SSD 最小」（`vio.cpp:~683`），不是 Eq.(12)。

---

## 7. 統一 voxel map

### 7.1 結構（Paper §V-A, Fig.2 右側）

- 「adaptive voxel structure presented in [VoxelMap, Yuan 2022], organized by a **Hash table and an octree for each Hash entry**」。Hash 管理 root voxel，每個固定 0.5×0.5×0.5 m；每個 root 內含八分樹，葉節點大小不等；葉 voxel 代表一個局部平面，存「plane feature (plane center, normal vector, uncertainty) along with a set of LiDAR raw points situated on this plane」；其中部分點附帶 3 層 8×8 的影像 patch，即 visual map point。已收斂的 visual map point 只保留 reference patch；未收斂的另存其他可見 patch（§V-A）。
- 最大層數：論文預設 3（§IX-A）；config 為 `max_layer: 2`（`avia.yaml:55`；`loadVoxelConfig` 的預設值為 1，`voxel_map.cpp:~39`）。root 邊長 `voxel_size: 0.5`。
- Code 結構（`include/voxel_map.h`）：`std::unordered_map<VOXEL_LOCATION, VoxelOctoTree*> voxel_map_`（`:194`）；hash 為 `((z·116101 % 1e10 + y)·116101 % 1e10) + x`（`:~100`）。`VoxelOctoTree` 持有 `temp_points_`、`plane_ptr_`、`leaves_[8]`、`layer_` 等；`VoxelPlane` 存 center、normal、`plane_var_`（6×6）、`radius_`、三個特徵值等（`:~60-85`）。
- **重要：visual map point 在 code 裡不是存在這棵八分樹裡，而是另一個 hash**：`VIOManager::feat_map`＝`unordered_map<VOXEL_LOCATION, VOXEL_POINTS*>`（`include/vio.h:126`），同樣以 0.5 m 為 voxel（`vio.cpp:230` 寫死 `voxel_size = 0.5`），每個 `VOXEL_POINTS` 持有 `std::vector<VisualPoint*>`；`VisualPoint` 持有 `list<Feature*> obs_`（`include/visual_point.h:32`）。兩張表以**相同的 voxel 索引**對應，但資料結構是分開的；論文 Fig.2 與 §III 的「single unified voxel map」是概念上的統一（共用 voxel 索引與平面法向），不是單一 C++ 容器。（這是我讀 code 的判斷；驗證方式：在 `vio.cpp:894` `insertPointIntoVoxelMap` 檢查它只寫入 `feat_map`。）

### 7.2 幾何建立與更新（Paper §V-B）

流程（LiDAR 更新後）：
1. 把 scan 點用更新後位姿轉到 $G$；找所屬 root voxel；不存在就建立並放入 hash，存在就把點附加進去（Paper §V-B 第一段）。
2. **新 voxel**：檢查是否整體為平面（SVD / 特徵分解）。是→算 $\mathbf q=\bar{\mathbf p}$、$\mathbf n$、$\boldsymbol\Sigma_{\mathbf n,\mathbf q}$。否→**細分成 8 個子 voxel**，重複，直到子 voxel 成為平面或達最大層數；「In the latter case, the points in the leaf voxel will be discarded. As a result, the map only contains voxels (either root or sub) identified as planes.」
3. **既有 voxel 加新點**：檢查新點是否仍與舊點共平面；否→細分；是→更新 $(\mathbf q,\mathbf n,\boldsymbol\Sigma)$。「Once the plane parameters converge, the plane will be considered as mature and new points on this plane will be discarded. … mature planes will have their estimated plane parameters fixed.」
4. 平面上的 LiDAR 點是 visual map point 的候選：成熟平面取「50 most recent LiDAR points」，未成熟平面取全部點（§V-B 末）。

Code 差異：
- 觸發：每個 root voxel 累積 `> layer_init_num[0]`（5）點才首次擬合（`init_octo_tree`，`voxel_map.cpp:137-160`）；已是平面時每新增 `> update_size_threshold_`（5）點重新擬合一次（`:235`）。
- **「成熟」＝點數達 `max_points_num`（config 50）**，此時 `update_enable_=false` 並把 `temp_points_` 清空（`:~145-155, 241-247`），而非論文的「參數收斂」。
- 達最大層數仍非平面時，`octo_state_=0` 並**保留點**（`cut_octo_tree`，`:163-167`），不是論文所說的丟棄（推測：因後續 `build_single_residual` 看到 `is_plane_==false` 即不使用，效果相近）。
- 候選點：code 的 `generateVisualMapPoints` 候選來自**目前 scan 中成功關聯到平面的點**（`pg[i].normal != 0` 才用，`vio.cpp:~808`；`normal` 在 `build_single_residual` 設定，`voxel_map.cpp:~742`），並非「平面上最近 50 點」。

### 7.3 視覺地圖點的產生與更新（Paper §V-C）

- 候選：(1) 目前影像可見（§VII-A）、(2) 目前影像上有明顯灰階梯度。投影後每個平面（voxel）保留深度最小者；影像切成 30×30 格，**沒有 visual map point 的格子**，用梯度最大的候選生成新 visual map point，附上「目前影像 patch、估計狀態（位姿與曝光）、LiDAR 平面法向」。
- Code：以 Shi-Tomasi score 取格內最大者（`vk::shiTomasiScore`，`vio.cpp:822`）而非原始梯度；新點存 `covariance_ = pt_var.var`、`normal_`、`inv_expo_time_`（`vio.cpp:~870-895`）。
- 地圖維護：Paper §V-A 的 local map 為「ring-buffer hash map」（引用 ROG-Map，`ren2023rog`），LiDAR 移動到偵測球碰到地圖邊界時把地圖平移距離 $d$，移出範圍的記憶體被重置給新進區域，使記憶體固定（Fig.4）；移動檢查在每次 ESIKF 更新後。
  - Code：`mapSliding()`（`voxel_map.cpp:924-948`）只是在 `map_sliding_en` 為真時，**遍歷 `unordered_map` 刪除超出 `±half_map_size`（100）voxel 的項目**（`clearMemOutOfMap`），**不是環形緩衝**；且 **所有 config 預設 `map_sliding_en: false`**（`avia.yaml:60`），預設地圖不會被截斷。另外 `feat_map`（visual 點）**沒有**對應的刪除（我沒找到；推測會持續增長，未驗證）。

### 7.4 On-demand raycast 解決什麼

見 §6.5-2。要點：**voxel 查詢靠「目前 scan 打到的 voxel」是便宜的，但近距離盲區與相機視野超出 LiDAR 視野時會漏點；raycast 只對「沒被覆蓋的影像格」補救，成本與缺口成正比。**

---

## 8. 與 FAST-LIO2、FAST-LIVO（2022）的差異

### 8.1 相對 FAST-LIVO（LIVO-1）——論文自己列的（Paper §I 五點貢獻）及理由

| # | 項目 | FAST-LIVO（LIVO-1） | FAST-LIVO2 | 論文給的理由 |
|---|---|---|---|---|
| 1 | 更新方式 | LiDAR 或影像到達就各自單獨更新（asynchronous；LIVO-1 §IV-C） | scan recombination 後 **LiDAR→影像 sequential ESIKF**（Paper §IV-B/D） | 「address the dimension mismatch between LiDAR and visual measurements, improving the robustness」（§I c.1）|
| 2 | Warp 假設 | patch 內像素同深度 | 用 LiDAR 平面法向做 homography/affine warp，並可 refine 法向（§V-E） | 「a wild assumption significantly reducing the accuracy of affine warping」（§I c.2）|
| 3 | Reference patch | 選與目前視角最近者 | 依 NCC＋視角分數選，動態更新（§V-D） | 「often resulting in low-quality reference patches」；近視角 reference 對位姿約束弱（§I c.3、§V-D）|
| 4 | 曝光 | 沒處理 | $\tau$ 入狀態，線上估計（§IV-A, §VII-B） | 「leading to poor convergence in image alignment under significant lighting changes」（§I c.4）|
| 5 | 近距盲區 | 沒考慮 | on-demand voxel raycasting（§VII-A-2） | 「LiDAR close proximity blind zones, an issue not considered in FAST-LIVO」（§I c.5）|
| 6 | 地圖 | **兩張**：LiDAR 的 ikd-Tree＋視覺 voxel hash（LIVO-1 §V「Our map consists of a point cloud map … and a point map attached with patches」）| 單一 voxel map（hash＋八分樹），LiDAR 點、平面、patch 共用（§V-A）| 「a unified map is essential to manage sparse points and the observed high-resolution image measurements simultaneously」（§I 挑戰 3）|
| 7 | LiDAR 關聯 | 查 ikd-Tree 最近 5 點擬合平面 | 查預先擬合、帶不確定度的平面（§VI）| 論文未明說替換理由；把平面先驗同時給視覺使用是間接好處（推測）|
| 8 | 影像求解 | 預設 10 次迭代/層（論文 §IX-E 敘述）| inverse compositional＋平面 warp，3 次/層 | 「primary enhancement stems from … inverse compositional formulation」（§IX-E）|
| 9 | 視覺格/去除 | 40×40 格（LIVO-1 §V-B-2）| 30×30 格；另加深度不連續與視角檢查（§VII-A-3）| 論文未解釋格子縮小的理由 |
| 10 | 光度雜訊/patch 加入 | 「選高光度誤差的點」才加 patch，20 幀或 40 px | 20 幀或 40 px（論文）；視覺點生成改為每格補點 | 論文未逐項說明 |

### 8.2 相對 FAST-LIO2

論文本身只說「FAST-LIO2, a direct LiDAR-inertial odometry system」作為 baseline，並說系統的 LIO 子系統「Our LIO」（Paper 的 ATE 表（tex label `tab:ate_dataset`，表號未核對） 欄名）；**沒有逐條列出與 FAST-LIO2 的差異**。以下為對照兩篇論文所得（非 LIVO2 論文自己列的）：

| 項目 | FAST-LIO2（LIO2 §IV, §V） | FAST-LIVO2 |
|---|---|---|
| 狀態 | $SO(3)\times\mathbb R^{15}\times SO(3)\times\mathbb R^3$，**24 維**，含 LiDAR-IMU 外參（LIO2 `dim(M)=24`）| **19 維**，外參固定、加 $\tau$（Paper Eq.(2)）|
| 地圖 | ikd-Tree，點地圖，逐點最近鄰搜尋 | voxel hash＋八分樹平面（Paper §V-A）|
| 量測 | 點到最近 5 點擬合平面的距離 | 點到 voxel 平面的距離，帶平面與點的雜訊傳遞（Eq.(19)）|
| 感測器 | LiDAR＋IMU | LiDAR＋IMU＋相機（光度）|
| 增益公式 | information form，含 $(\mathbf J^\kappa)^{-1}$ | 同形式、不含 $\mathbf J$（Eq.(11)）|
| 繼承 | backward propagation、狀態維度求逆、iterated 更新 | 同（Paper §IV-C）|
| 運行時間 | — | 論文：FAST-LIO2 每幀比 FAST-LIVO2 少約 10.35 ms（因不處理影像；Paper §IX-E）|

### 8.3 效能（一行，依規定）

Hilti'22/'23＋NTU-VIRAL 共 25 條序列，平均 ATE RMSE：FAST-LIVO2 0.044~0.045 m、FAST-LIVO 0.137 m、FAST-LIO2 0.151 m（Paper 的 ATE 表（tex label `tab:ate_dataset`，表號未核對））；單 CPU 每幀平均 30.03 ms（LiDAR 17.13 + 影像 12.90，Paper §IX-E）。

---

## 9. 各部分的先備概念（反向建課用）

| 講義主題 | 先備概念 | 備註（對應本文章節）|
|---|---|---|
| 整條 pipeline | 座標系與剛體變換 ${}^A\mathbf T_B$；ROS 時間戳；感測器外參 | §1, §2 |
| 狀態表示 | $SO(3)$、$\mathrm{Exp}/\mathrm{Log}$、Rodrigues、skew-symmetric；流形上的 ⊞/⊟；error-state 的想法 | §2；Code `Exp`/`Log` 在 `include/utils/so3_math.h` |
| IMU 傳播 | IMU 量測模型（偏差、雜訊、重力）；離散積分；**共變異數傳播** $\mathbf F\mathbf P\mathbf F^T+\mathbf Q$；右 Jacobian（$\mathbf F_x$ 的旋轉區塊 $\mathrm{Exp}(-\boldsymbol\omega dt)$ 與 $\mathbf A(\cdot)$）| §3；論文未給公式，需補 FAST-LIO/ESIKF 文獻 |
| 運動補償 | 連續時間運動中 per-point 時間戳；插值/重傳播；座標鏈 L→I→G→I_end→L | §3.3 |
| ESIKF | 高斯貝氏推論、MAP＝Gauss-Newton；EKF → IEKF；information form 增益 $(\mathbf H^T\mathbf R^{-1}\mathbf H+\mathbf P^{-1})^{-1}\mathbf H^T\mathbf R^{-1}$（與 $\mathbf P\mathbf H^T(\mathbf H\mathbf P\mathbf H^T+\mathbf R)^{-1}$ 的等價，矩陣反轉引理）；條件獨立假設下的 sequential update | §4 |
| LiDAR 量測 | 點到平面距離；平面擬合（共變異數矩陣的特徵分解/SVD、最小特徵值＝厚度）；**不確定度傳遞**（一階泰勒）；LiDAR 量測雜訊（距離＋角度）；卡方/3σ 門檻 | §5 |
| Voxel map | 空間 hash；八分樹；增量式平面擬合（累加 $\sum\mathbf p$、$\sum\mathbf p\mathbf p^T$）| §7 |
| 視覺量測 | 針孔相機（內參、投影 $\boldsymbol\pi$）；魚眼模型；影像雙線性插值與梯度；**直接法/光度誤差**（vs. 特徵點重投影）；影像金字塔、coarse-to-fine；Lucas-Kanade 與 **inverse compositional**（Baker & Matthews）；affine warp 與平面誘導 homography $\mathbf R+\mathbf t\mathbf n^T/d$ | §6 |
| 曝光 | 相機光度模型（像素 ≈ 曝光×輻照度）、自動曝光、為何需固定 $\tau_0=1$ 去除尺度不定 | §6.3 |
| Patch 管理 | NCC、MVS 的 patch 一致性、視角餘弦、Shi-Tomasi 角點分數 | §6.8 |
| 法向 refine | 球面上的無約束重參數化（Eq.(15)）；非線性最小二乘 | §6.7 |
| 遮擋處理 | 深度圖、z-buffer、深度不連續 | §6.5 |
| Raycasting | 沿射線的離散取樣、voxel traversal | §6.5 |

建課順序（反向）建議：先講「sequential ESIKF 的外殼」（§4）→ 再分別填入兩個量測模型（§5、§6）→ 再講它們共同依賴的地圖（§7）→ 最後補 IMU 傳播與去畸變（§3）與流形/SO(3)（§2）。

---

## 10. 論文中「畫機制」的圖（不含 benchmark）

編號為從 LaTeX 數出（封面為 Fig.1）；PDF 版面未核對。`figures/` 檔名為 arXiv 源碼內的檔名。

| 圖 | 檔案 | 內容（依 caption＋我實際看過的影像）| 講義可重畫的重點 |
|---|---|---|---|
| Fig.2 System overview | `Framework7.png`（我看過）| 左：IMU（forward propagation）、LiDAR 10~100 Hz（scan recombination→backward propagation→point-to-plane residual→LiDAR update）、Camera 10~50 Hz（sparse direct photometric error→visual update）；中下：local mapping（visual map point generation/update、reference patch update、normal refine 獨立執行緒（虛線））；下排：visible voxel query→raycasting on demand→outlier rejection→affine warp reference patch；右：voxel map（hash→八分樹、平面＋LiDAR 點＋reference patch、「Normal initialized from LiDAR points」橘箭頭 vs「Normal refined from image patches」藍箭頭）| 整張就是講義的目錄骨架；顏色區分 LIO（藍）、VIO（紅）、IMU（橘）|
| Fig.3 Scan recombination | `time_sequence.pdf`（只讀了 caption）| caption：「Illustration of scan recombination, forward propagation and backward propagation applied to input data」| 時間軸上 LiDAR 連續點流如何在相機時刻切段，IMU 先前向再把點「拉回」scan 末端 |
| Fig.4 Local map slide | `local_map.pdf`（caption）| 2D 示意：初始地圖方塊 $L$、偵測圓；圓碰到邊界時地圖整體移動 $d$；記憶體區 A 重置為新區域 C，B 不動 | ring buffer 概念（但注意 code 未實作，§7.3）|
| Fig.5 Affine warping | `affine_warping.jpg`（我看過）| (a) reference frame 與兩個 target frame 之間，同一個 visual map point 與其平面法向 $\mathbf n$，patch 像素 $\mathbf u_r^j\to\mathbf u_1^j,\mathbf u_2^j$ 由 $\mathbf A_r^1,\mathbf A_r^2$ 映射；(b) 單位半球上的法向 $\mathbf n$ → 平面 ${}^{I_r}\mathbf p^T\mathbf M=1$ 上的 $\mathbf M$ → xy 平面上的 $\mathbf m$，球面擾動 $\boldsymbol\delta\mathbf n$ 對應平面擾動 $\boldsymbol\delta\mathbf m$ | (a) 平面誘導 warp 的直覺；(b) 為何能把受約束的法向變成 2 維無約束變數 |
| Fig.6 Beam divergence | `variance2.jpg`（caption）| (a)(b) 光束發散角模型的 3D 與側視剖面；(c)(d) 同一 scan 的點位置不確定度著色，(d) 加入 $\delta d$ 後地面點不確定度變大 | 入射角越斜、光斑越長、測距越不準 |
| Fig.7 Raycasting | `Raycasting3.pdf`（caption）| 「The illustration of on-demand voxel raycasting」 | 影像格→射線→沿深度採樣→命中 voxel |
| Fig.8 Outlier rejection | `outlier.pdf`（caption）| (a) 被遮擋與深度不連續的地圖點示意；(b) 真實場景：紅＝剔除、綠＝保留 | 為何只留每格最近點、為何看 9×9 鄰域深度 |
| 其他（機制輔助）| `reference_update2.pdf`/`reference_update.jpg`、`normal_optimize.pdf`、`test_expo*.pdf`、`raycasting_exp2.pdf`、`WarpCloud2.jpg`、`WarpProjection*.jpg` 等 | **這些在主文被註解掉或移到 Supplementary**（我只在 `figures/` 目錄看到檔名，主文 `\includegraphics` 沒引用），內容我沒看 | 若要補「reference 更新後 patch 變清晰」「曝光估計曲線」類機制圖，需查 Supplementary |

Fig.1 封面、Fig.9-15（資料集裝置、退化場景、UAV、mesh、NeRF）是應用/實驗圖，不在此列。

---

## 11. 論文與 code 的差異／矛盾清單

（以下皆以我讀到的 commit `0d2c034` 為準；論文依據 arXiv 源碼。）

| # | 項目 | 論文 | Code | 備註 |
|---|---|---|---|---|
| 1 | 更新時序 | 同一時刻先 LiDAR 後影像（Alg.1）| 兩個獨立處理回合，狀態與共變異數接力（`LIVMapper.cpp:940-1090`, `:256`）| 數學上等價於 sequential |
| 2 | 狀態排列 | $[\mathbf R,\mathbf p,\mathbf v,\mathbf b_g,\mathbf b_a,\mathbf g,\tau]$ | rot, pos, **τ**, vel, bg, ba, g（`common_lib.h:167-180`）| 只影響矩陣分塊 |
| 3 | Beam divergence Eq.(20) | 有 | 未找到 | §5.4 |
| 4 | 平面擬合 | SVD | 3×3 共變異數特徵分解 | §5.2 |
| 5 | 3σ 關聯門檻、`0.001` 雜訊下限 | 正文未提 | 有（`voxel_map.cpp:737, 449`）| §5.3 |
| 6 | 「成熟平面」 | 平面參數收斂 | 點數 ≥ `max_points_num`（50）| §7.2 |
| 7 | 地圖移動 | ring-buffer hash，每次更新後檢查 | `unordered_map` 刪除遠處 voxel；預設關閉 | §7.3 |
| 8 | 單一統一地圖 | 是 | LiDAR 平面八分樹與 visual point 為兩個 hash（`voxel_map.h:194` vs `vio.h:126`）| §7.1 |
| 9 | 上一幀可見 voxel | 納入 visible voxel query | `sub_feat_map.clear()`（`vio.cpp:159`），未見納入 | §6.5 |
| 10 | Raycasting | 預設貢獻之一 | `raycast_en: false`（所有 config）；$d$ 範圍寫死 0.1–3 m | §6.5 |
| 11 | Inverse compositional | 核心加速手段 | `inverse_composition_en: false`（所有 config）；且該分支不估曝光 | §6.2 |
| 12 | 金字塔層數 | 3 | config 4（avia/HILTI22/MARS）或 3（NTU）| §6.4 |
| 13 | 迭代次數 | 3 次/層（§IX-E）| `max_iterations: 5`，另有誤差上升即停 | §4.4 |
| 14 | 視覺候選點 | 平面上最近 50 點中依梯度挑 | 當前 scan 關聯到平面的點，依 Shi-Tomasi 挑 | §7.2-7.3 |
| 15 | Reference patch 評分 | Eq.(12)：含 $\omega_1$ 權重 | `mean\|NCC\| + cos`；首次用平均 SSD | §6.8 |
| 16 | 新增 patch 條件 | >20 幀或 >40 px | Δp>0.5 m 或 Δθ>0.3 rad 或 >40 px | §6.8 |
| 17 | 法向 refine（Eq.(14)-(16)）| 提出，預設關 | 未找到實作；`updateReferencePatch` 只重讀 LiDAR 平面法向 | §6.7 |
| 18 | 深度不連續/視角檢查 | 9×9 鄰域；視角 > 80° 剔除 | 鄰域 `Δd>0.5 m`；視角檢查被註解 | §6.5 |
| 19 | 格子大小 | 30×30 px | 由 `grid_n_height`=17 推得（`vio.cpp:84-90`）| 實際像素數依影像解析度（含 `scale`）而定，我未計算 |
| 20 | Patch 大小 | §V-A「8×8」、§V-C「e.g., 11×11」| `patch_size: 8` | 論文內部不一致 |
| 21 | Alg.1 level 記號 | `level=0..2` 遞增，但 Eq.(12) 說 0 層為最高解析度 | 由粗到細 | 論文記號問題 |
| 22 | $\mathbf J^\kappa$ | LIO2 有，LIVO2 Eq.(11) 無 | 無 | 論文未說明 |

### 沒能驗證／沒找到的事項（清單）

1. 公式與圖編號未對照 PDF（無 PDF 工具）。
2. `Supplementary/LIVO2_supplementary.pdf` 與 arXiv 2501.13876 沒讀；Table `tab:fast_livo_times`、資料集表在其中。
3. `time_sequence.pdf`、`Raycasting3.pdf`、`outlier.pdf`、`local_map.pdf`、`variance2.pdf` 只能讀 caption（PDF 圖檔無法轉成影像）。
4. 論文未給的推導：IMU 共變異數傳播的 $\mathbf F_x,\mathbf F_w$、backward propagation 公式、LiDAR 與視覺的 $\mathbf H$ 展開、VoxelMap 平面不確定度公式（在 `yuan2022efficient`，我**沒有**去讀該篇）。
5. 論文為何省略 $\mathbf J^\kappa$、為何預設關閉法向 refine、為何縮小格子到 30 px：未找到明說的理由。
6. Beam divergence、法向光度 refine 的實作：在公開 code 中沒找到，無法判斷是遺漏、另有版本、或 grep 漏掉。
7. Code 是否在 raycast/法向相關路徑上被 launch 檔以 ROS param 覆蓋：我只看了 `config/*.yaml`，**沒有查 `launch/*.launch`**。
8. `vikit`（相機模型）不在 repo，格子實際像素大小與 `scale` 的互動沒有驗證。
9. 沒有編譯或執行任何程式；所有關於「code 行為」的陳述均來自靜讀。
