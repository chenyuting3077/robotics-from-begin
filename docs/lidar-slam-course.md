# LiDAR SLAM 課程規劃

參考資料與出處見 [research/lidar-slam.md](research/lidar-slam.md)。

## 取捨

- **以目標帶路，理論連貫而不求完整**：主線只教通往 FAST-LIO / FAST-LIO2 用得到的東西。完整理論交給免費的 Barfoot 第二版；這裡用「MAP = 最小平方」當主軸，讓 ICP、Kalman filter、iterated EKF、因子圖看起來是同一招。
- **先濾波、後因子圖**：與 Cadena 2016 以因子圖為標準框架的順序相反，因為目標 FAST-LIO 是濾波器。第 4、5 講埋伏筆（濾波器 = 只留最新一刻的因子圖；IEKF = Gauss-Newton），第 11 講回扣。
- **不教**：2D SLAM（Cartographer、gmapping）、粒子濾波、FastSLAM、EKF-SLAM、視覺 SLAM；第 1 講一句帶過粒子濾波。
- **狀態維度照 FAST-LIO2 論文的 24 維**，講到程式碼再說明官方實作是 23 維（重力在 S2）。
- **程式自己寫**：FAST_LIO、ikd-Tree、IKFoM 都是 GPL-2.0，不改寫其程式碼。
- **版面用面板與滑桿（2026-12-24 定）**：和 3DGS 的捲動播放寫法並排比較後，使用者選了每節一個面板、滑桿與讀數的版面；滑桿先自己播放，讀者拖動或按暫停就接手，按播放再交還。捲動版在 commit `03ced23` 之前。
- **圖畫成 3D（2026-12-24 定）**：用 three.js 畫有牆、柱子、箱子和小車的場景，讀者可拖曳轉視角；標題和圖例放在 3D 畫面外，不壓在場景上，文字太長就縮短而不是換行。
- **縮寫先給全名**：每個縮寫第一次出現前（含標題、頂端流程圖）先寫全名；查不到一手來源的展開不自己猜。
- **頂端流程圖**：一張 LiDAR SLAM 流程圖，前端方塊用 FAST-LIO2 論文用語，第 1–10 講逐步亮；後端（loop closure、pose graph optimization）第 11 講亮。

## 主線

| 講 | 內容 | 狀態 |
|---|---|---|
| 1 | LiDAR 量到什麼、SLAM 在解什麼、odometry 和 SLAM 差在哪 | 已上線（[頁面](../src/pages/lidar-slam/1-what-is-slam.astro)） |
| 2 | 3D 姿態與 Lie group | 未開始 |
| 3 | 點雲對齊（ICP、點到平面）與 Gauss-Newton | 未開始 |
| 4 | Bayes 法則到 Kalman filter | 未開始 |
| 5 | Iterated ESKF | 未開始 |
| 6 | IMU 運動學 | 未開始 |
| 7 | LiDAR odometry 與耦合方式（LOAM、鬆／緊耦合） | 未開始 |
| 8 | 運動失真修正與殘差 | 未開始 |
| 9 | FAST-LIO（里程碑 1） | 未開始 |
| 10 | FAST-LIO2（里程碑 2） | 未開始 |
| 11 | 因子圖與 loop closure：把 FAST-LIO2 接上 pose graph | 未開始 |

## 方法篇（主線做完再挑）

每篇只講與主線的差別。

| 接在 | 方法 |
|---|---|
| 第 3 講後 | KISS-ICP、NDT |
| 第 7 講後 | LeGO-LOAM |
| 第 10 講後 | Faster-LIO、Point-LIO |
| 第 11 講後 | LIO-SAM |
