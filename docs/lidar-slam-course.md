# LiDAR SLAM 課程規劃

參考資料與出處見 [research/lidar-slam.md](research/lidar-slam.md)。

## 取捨

- **先理論、再照年份講方法（2026-12-24 改）**：原本主線一路往 FAST-LIO 收斂，理論為它而教、其他方法當附錄。改成第一部分把理論講完，第二部分照發表年份一個方法一講，每講只說它解決了前一個的什麼問題。好處是每個方法都有「為什麼出現」；代價是讀者要上完理論才看到第一個完整系統，所以每講理論最後預告它在哪個方法用到。
- **理論連貫而不求完整**：用「MAP = 最小平方」當主軸，讓 ICP、Kalman filter、iterated EKF、因子圖看起來是同一招。完整理論交給免費的 Barfoot 第二版。
- **旋轉拆成兩講（2026-12-24 改）**：原本一講塞完矩陣、Euler 角、旋轉向量、Exp、⊕／⊖ 和四元數，學習者看不懂。對照十四講、Modern Robotics、MIT VNAV 等（[research/rotation-teaching.md](research/rotation-teaching.md)）後，改成先從 2D 講起、名詞放最後，拆成「朝向怎麼寫」與「旋轉怎麼加減」兩講，標題不放 SO(3)。
- **旋轉向量放第 2 講結尾（2026-12-25 改）**：原本在第 3 講，第 3 講要一次教 Exp／Log、旋轉向量、⊕／⊖、so(3)，比第 2 講重很多；VNAV、Stachniss、十四講也把 axis-angle 和其他表示法放一起。第 3 講只說「上一講的旋轉向量就是那一步」。Euler 角仍排在 3D 矩陣之前，用它的失效引出矩陣，所以那節不寫 $R = R_z R_y R_x$，免得用到還沒定義的 3×3 矩陣。
- **KF 拆成兩講，IMU 夾在中間**：EKF 與 ESKF 都常用，所以第 7 講 KF、EKF，第 9 講 ESKF、IEKF。IMU 放在兩者之間的第 8 講，因為 ESKF 的預測步驟就是 IMU 運動學，先講 IMU 讀者才有具體例子（高翔《自動駕駛與機器人中的 SLAM 技術》也把 IMU 和 ESKF 放同一章）。
- **補四節而不另開講**：穩健核函數（第 5 講）、最近鄰搜尋（第 6 講）、deskew（第 8 講）、回環偵測（第 10 講）；都是別人的講義有教、原本大綱漏掉的，比對見 [research/slam-course-outlines.md](research/slam-course-outlines.md)。
- **先濾波、後因子圖**：Kalman filter 那兩講埋伏筆（濾波器 = 只留最新一刻的因子圖；IEKF = Gauss-Newton），因子圖那講回扣。
- **ICP、NDT 放在理論**：它們是點雲對齊的方法而不是完整系統；第二部分從第一個完整的 3D LiDAR 系統 LOAM（2014）開始。
- **不教**：2D SLAM（Cartographer、gmapping）、粒子濾波、FastSLAM、EKF-SLAM、視覺 SLAM；第 1 講一句帶過粒子濾波。
- **狀態維度照 FAST-LIO2 論文的 24 維**，講到程式碼再說明官方實作是 23 維（重力在 S2）。
- **程式自己寫**：FAST_LIO、ikd-Tree、IKFoM 都是 GPL-2.0，不改寫其程式碼。
- **版面用面板與滑桿（2026-12-24 定）**：和 3DGS 的捲動播放寫法並排比較後，使用者選了每節一個面板、滑桿與讀數的版面；滑桿先自己播放，讀者拖動或按暫停就接手，按播放再交還。捲動版在 commit `03ced23` 之前。
- **圖畫成 3D（2026-12-24 定）**：用 three.js 畫有牆、柱子、箱子和小車的場景，讀者可拖曳轉視角；標題和圖例放在 3D 畫面外，不壓在場景上，文字太長就縮短而不是換行。
- **縮寫先給全名**：每個縮寫第一次出現前（含標題、頂端流程圖）先寫全名；查不到一手來源的展開不自己猜。
- **頂端流程圖**：用各方法共通的方塊（Deskew、Registration、Map、State Estimation、IMU Propagation；後端 Loop Closure、Pose Graph Optimization），前後端各用虛線框起來。原本用 FAST-LIO2 論文用語，但 LOAM、KISS-ICP 等講和理論篇對不上；各方法的叫法改在該講寫成方塊下的小字（尚未實作）。圖上不寫講次，免得規劃一改就過時。

## 第一部分：理論

| 講 | 內容 | 之後用在 | 狀態 |
|---|---|---|---|
| 1 | LiDAR 量到什麼、SLAM 在解什麼、odometry 和 SLAM 差在哪 | 全部 | 已上線（[頁面](../src/pages/lidar-slam/1-what-is-slam.astro)） |
| 2 | 朝向怎麼寫下來：2D 航向角 → 2D 矩陣 → 3D 轉動順序有差 → Euler 角與 gimbal lock → 旋轉矩陣，命名 SO(3) → 旋轉向量 | 所有方法的姿態 | 已完成（[頁面](../src/pages/lidar-slam/2-orientation.astro)） |
| 3 | 旋轉怎麼加減：矩陣不能直接相加 → 2D 單位圓上的 Exp／Log（359° 和 1° 的平均）→ Exp 把旋轉向量變成矩陣 → ⊕／⊖ → 命名 so(3)、Rodrigues；四元數選讀 | 每個估計器修正旋轉的方式 | 已完成（[頁面](../src/pages/lidar-slam/3-exp-and-log.astro)） |
| 4 | 位姿與流形：SE(3)、se(3)、流形上的 ⊞／⊟ | FAST-LIO 的 IKFoM | 未開始 |
| 5 | MAP 即最小平方：Gauss-Newton、流形上的最佳化；一節穩健核函數（讓錯配的點影響變小） | 點雲對齊、IEKF、因子圖 | 未開始 |
| 6 | 點雲對齊：ICP、點到平面、GICP、NDT；一節最近鄰搜尋（k-d tree、體素） | LOAM、KISS-ICP；ikd-Tree、iVox 的鋪墊 | 未開始 |
| 7 | Bayes 到 KF、EKF | LOAM 之後所有用濾波的方法 | 未開始 |
| 8 | IMU：運動學、bias、往前推算；一節 deskew（用推出的位姿把每個點挪回同一時刻） | ESKF 的預測步驟、FAST-LIO 的 Backward Propagation | 未開始 |
| 9 | ESKF、IEKF：誤差狀態放在流形上，迭代就是 Gauss-Newton；在這講引 Solà 說 ESKF 遠離 gimbal lock（第 2 講刪掉了這句引文，因為讀者還不認識 ESKF） | FAST-LIO 系列 | 未開始 |
| 10 | 系統架構：前端與後端、因子圖、pose graph、loop closure；一節回環偵測（怎麼認出來過這裡） | LIO-SAM、最後一講 | 未開始 |

## 第二部分：照年份講方法

每講只講和前一個方法的差別。出處見 [research/lidar-slam.md](research/lidar-slam.md) 第 3、4、8 節。

| 講 | 年 | 方法 | 解決了什麼 | 狀態 |
|---|---|---|---|---|
| 11 | 2014 | LOAM | 掃描中感測器在動又要即時：抽 edge／planar 特徵，分成快的 odometry 與慢的 mapping | 未開始 |
| 12 | 2018 | LeGO-LOAM | 地面車的嵌入式平台算不動：地面分割，6-DoF 分兩步解 | 未開始 |
| 13 | 2020 | LIO-SAM | 加入 IMU 與 loop closure：因子圖緊耦合；IMU 預積分在這講才教，因為它是為圖最佳化而生 | 未開始 |
| 14 | 2021 | FAST-LIO（里程碑 1） | 用濾波器做緊耦合：iterated ESKF、反向傳播去失真、省計算的 Kalman gain | 未開始 |
| 15 | 2022 | FAST-LIO2（里程碑 2） | 不抽特徵直接用點；ikd-Tree 讓變大的地圖仍能快速找最近點 | 未開始 |
| 16 | 2022 | Faster-LIO | 把 ikd-Tree 換成增量體素 iVox，平行近似最近鄰，更快 | 未開始 |
| 17 | 2023 | KISS-ICP | 反向走簡單路線：只用 point-to-point ICP，不需 IMU，同一組參數跨感測器 | 未開始 |
| 18 | 2023 | Point-LIO | 不再累積成一幀，每個點到就更新狀態；IMU 飽和時仍能跟上劇烈轉動 | 未開始 |
| 19 | — | 收尾：把 FAST-LIO2 接上 pose graph 與 loop closure | 回到第 10 講，讓 odometry 變成 SLAM | 未開始 |

### 方法分類

照年份講會看不出方法屬於哪一類，所以第二部分開頭放這張表，每講結束再回來填一格。打問號的是還沒讀全文、不能確定的。

| 方法 | 用特徵還是直接用點 | 濾波還是最佳化 | IMU |
|---|---|---|---|
| LOAM | 特徵（edge、planar） | 最佳化 | ? |
| LeGO-LOAM | ? | 最佳化（兩步 Levenberg-Marquardt） | ? |
| LIO-SAM | ? | 因子圖 | 緊耦合 |
| FAST-LIO | 特徵（edge、plane） | iterated ESKF | 緊耦合 |
| FAST-LIO2 | 直接用點 | iterated ESKF | 緊耦合 |
| Faster-LIO | ?（以 FAST-LIO2 為基礎） | ?（以 FAST-LIO2 為基礎） | 緊耦合 |
| KISS-ICP | 直接用點 | point-to-point ICP | 不用 |
| Point-LIO | 直接用點，逐點更新 | ? | ? |

年份用正式發表年：FAST-LIO 的 arXiv 是 2020、RA-L 是 2021；KISS-ICP 與 Point-LIO 同為 2023，暫把 KISS-ICP 排前（它的 arXiv 是 2022-09；Point-LIO 的 arXiv 日期未查）。
