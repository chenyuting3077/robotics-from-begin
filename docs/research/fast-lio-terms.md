# FAST-LIO 論文用語

出處：Xu、Zhang，[FAST-LIO](https://arxiv.org/html/2010.08196v3)（arXiv HTML v3，2026-12-26 讀）。圖裡的文字讀不到（例如 Fig. 2 方塊上的字）；PDF 抓下來是圖檔，沒有文字。

| 概念 | 論文用詞 | 出處 |
|---|---|---|
| 迭代中的估計值 | estimate（不用 guess） | III-C3「the corresponding state estimate is x̂_k^κ」 |
| 先驗 | prior（distribution）；預測叫 state prediction | III-C4、III-C1 |
| 最大後驗 | maximum a-posteriori estimate (MAP) | III-C4 |
| 誤差狀態 | error state x̃ | III-C |
| IMU 模型 | kinematic model | III-B2 |
| 過程雜訊 | white noises w，共變異數 Q | III-C1 |
| 量測雜訊 | raw measurement noise；v_j ∈ N(0, R_j) | III-C4 |
| 鬆／緊耦合 | Loosely-coupled、Tightly-coupled（有連字號） | II-B、II-C |
| 鬆耦合的作法 | 「process the LiDAR and IMU measurements separately and fuse their results later」 | II-B |
| 掃描比對 | scan registration | I |
| 反向傳播的目的 | Backward Propagation and Motion Compensation；「compensate the motion distortion」 | III-C2 |
| 特徵點 | planar points（局部平滑度高）、edge points（局部平滑度低），引 LOAM、LOAM-Livox | III-B4 |
| 殘差 | 特徵點到地圖中最近平面（或 edge）的距離；edge 特徵也用 | III-C3 |
| 地圖與搜尋 | 「building a KD-tree of the points in the most recent map」；原文沒寫每次掃描都重建 | III-C3 |
| 座標系 | global frame（the first IMU frame，記為 G）、IMU body frame、LiDAR body frame；外參 known extrinsic ^I T_L | Table I、III-B |
| 重力 | unknown gravity vector，^G ġ = 0；原文沒說為何估計 | III-B2 |
| 固態光達 | MEMS scanning、rotating prisms；「in a cost range similar to global shutter cameras」；Livox Avia，70° FoV；non-repetitive scanning | I、IV-B、III-E |

## 難題與貢獻

- 引言列三點，原文沒有替它們命名；「退化、計算量、運動畸變」是依內容歸納的：
  - 「the LiDAR-based solution easily degenerates」，FoV 小時更明顯；
  - 「requires tremendous computational resources」；
  - 「motion distortion that will significantly degrade a scan registration」。
- 貢獻：
  1. 「a formal back-propagation process to compensate for the motion distortion」；
  2. 「To lower the computation load caused by a large number of LiDAR feature points」，新的增益公式，並「prove its equivalence to the conventional Kalman gain formula」；
  3. 軟體套件；
  4. 實驗。

## 增益

- 一般式 K = P Hᵀ (H P Hᵀ + R)⁻¹，要求反矩陣的矩陣「is in the dimension of the measurements」。
- 新式只需「invert two matrices both in the dimension of state」。
- II-C：卡爾曼濾波器「has a time complexity O(m²) where m is the measurement dimension」。
- 兩式等價「based on the matrix inverse lemma」，附錄 B 有完整推導。
- R 是「(block) diagonal」，理由是各點量測獨立。
- 成本函數：論文稱「the resultant quadratic cost」；原文沒有出現 Gauss-Newton 這個詞。
- J^κ：「the partial differentiation of (x̂^κ ⊞ x̃^κ) ⊟ x̂_k with respect to x̃^κ evaluated at zero」，第一次迭代時為 I。

## 濾波器名稱與章節標題（arXiv HTML v3，2026-12-26 核對）

- 濾波器：標題與貢獻第 1 點寫 "tightly-coupled iterated Kalman filter"；摘要寫 "tightly-coupled iterated extended Kalman filter" 與 "iEKF"；III-A 符號表寫 "iterated Kalman filter"；III-C 正文寫 "iterated extended Kalman filter"。
- 引言描述問題用 "solid-state LiDARs bring new challenges to SLAM"，沒有用 "existing methods"。
- 章節：III-A Framework Overview；III-B System Description（⊞/⊟ operator、Continuous model、Discrete model、Preprocessing of LiDAR measurements）；III-C State Estimation（Forward Propagation、Backward Propagation and Motion Compensation、Residual computation、Iterated state update、The algorithm）；III-D Map Update；III-E Initialization。
- Fig. 2 的方塊名是圖片，文字版讀不到；圖說是 "System overview of FAST-LIO. (a): the overall pipeline; (b): the forward and backward propagation."
