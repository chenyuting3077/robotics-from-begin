# LiDAR SLAM 課程規劃

參考資料與出處見 [research/lidar-slam.md](research/lidar-slam.md)。

## 取捨

- **製作順序改成由後往前（2026-12-26）**：專案要先懂 FAST-LIO2 與 FAST-LIVO2，所以從第 22 講往回做，先假設讀者都會，再依提問補前面的講次。課程順序不變；FAST-LIO 與 FAST-LIO2 分成第 16、17 講（兩篇論文的貢獻切得開，各講第一節放各自的系統圖），之後的講次各加一。還沒做的講次在首頁標 coming，講次清單只在 `src/lib/lectures.ts` 維護。論文筆記見 [research/fast-livo2.md](research/fast-livo2.md)、[research/fast-lio2.md](research/fast-lio2.md)。
- **以高翔《自動駕駛與機器人中的 SLAM 技術》的章節順序為主（2026-12-25 改，草案）**：原本是先講完理論、再照發表年份一個方法一講；查到的教材與 survey 沒有一個照年份排（[research/slam-course-outlines.md](research/slam-course-outlines.md)、[research/slam-surveys.md](research/slam-surveys.md)）。改成第一部分從零打基礎，取代高翔第 2 章的快速複習（他假設讀者讀過十四講）；第二部分照高翔第 3–10 章一次加一種感測器，各方法拆進它的技術出現的那一講。使用者正在讀高翔的書，讀完再定。
- **明講 MAP 主線**：高翔在第 3、4 章（ESKF 與預積分圖最佳化解同一個組合導航）和第 8 章（IEKF 版與預積分版 LIO）兩次用濾波和最佳化解同一問題，但沒串成主線。這幾講明講兩者都是 MAP、濾波是只留最新一刻的因子圖（Dellaert & Kaess 2017 §5.3），IEKF 的迭代就是 Gauss-Newton（高翔第 8 章自己也把 Kalman 增量和 NDT 的正規方程並排）。完整理論交給 Barfoot 第二版。
- **第一部分照高翔各章實際用到的基礎排（2026-12-25）**：逐章讀過英譯原始碼盤點（[research/sad-prerequisites.md](research/sad-prerequisites.md)）。比原本的草案多了 SE(2)、adjoint、BCH 的小角度展開、共變異數傳播、特徵分解與 SVD、先驗與邊緣化；四元數放第 2 講最後一節，當作「沒有死角的寫法中數字最少的」接在 Euler 角、矩陣、旋轉向量之後；它不是為了解決萬向鎖而出場，因為矩陣已經解掉了。第 3 講第 5 節只講 slerp 和 ±q 造成的繞遠路，仍是選讀。書用不到的 Euler 角和 MAP 推導仍保留：前者是第 2 講引出旋轉矩陣的動機，後者是課程主線。
- **和高翔不同的寫法要明講**：書位姿用 SO(3) 加平移、不用 SE(3) 的 ⊞，也刻意不用 ⊕／⊞（它的 $q^\oplus$ 是四元數矩陣）；下標寫 $R_{wb}$，我們寫 ${}^{m}R_{b}$。第一部分照我們的寫法，第 4 講附一張和書的對照表；第二部分要不要改用書的寫法未定。
- **旋轉拆成兩講（2026-12-24 改）**：原本一講塞完矩陣、Euler 角、旋轉向量、Exp、⊕／⊖ 和四元數，學習者看不懂。對照十四講、Modern Robotics、MIT VNAV 等（[research/rotation-teaching.md](research/rotation-teaching.md)）後，改成先從 2D 講起、名詞放最後，拆成「朝向怎麼寫」與「旋轉怎麼加減」兩講，標題不放 SO(3)。
- **旋轉向量放第 2 講結尾（2026-12-25 改）**：原本在第 3 講，第 3 講要一次教 Exp／Log、旋轉向量、⊕／⊖、so(3)，比第 2 講重很多；VNAV、Stachniss、十四講也把 axis-angle 和其他表示法放一起。第 3 講只說「上一講的旋轉向量就是那一步」。Euler 角仍排在 3D 矩陣之前，用它的失效引出矩陣，所以那節不寫 $R = R_z R_y R_x$，免得用到還沒定義的 3×3 矩陣。
- **KF 分三處**：第 9 講 KF、EKF 當基礎；ESKF 和 IMU、GNSS 同在第 10–11 講，照高翔第 3 章，因為 ESKF 的預測步驟就是 IMU 運動學；IEKF 在第 16 講緊耦合 LIO。
- **補四節而不另開講**：穩健核函數（第 8 講）、最近鄰搜尋（第 13 講）、deskew（第 15 講，高翔只在第 7 章鬆耦合 LIO 講一次原理）、回環偵測（第 14、18 講）；都是別人的講義有教、原本大綱漏掉的，比對見 [research/slam-course-outlines.md](research/slam-course-outlines.md)。
- **ICP、NDT 跟 LiDAR 一起教**：原本放在理論；照高翔改到第 14 講（2D）與第 15 講（3D），先手寫 Gauss-Newton 再談現成工具。
- **不教**：粒子濾波、FastSLAM、EKF-SLAM、gmapping、視覺 SLAM；第 1 講一句帶過粒子濾波。2D SLAM 原本不教，照高翔第 6 章加回第 14 講。
- **狀態維度照 FAST-LIO2 論文的 24 維**，講到程式碼再說明官方實作是 23 維（重力在 S2）。
- **程式自己寫**：FAST_LIO、ikd-Tree、IKFoM 都是 GPL-2.0，不改寫其程式碼；高翔的 `slam_in_autonomous_driving` 沒有授權檔（預設保留所有權利），只參考章節結構。
- **實作環境未定**：網頁內 TypeScript 跑模擬世界、另開 repo 跑真實資料，或兩者都做；先拿第 1 講的世界寫 2D ICP 原型量每幀耗時再決定。
- **版面用面板與滑桿（2026-12-24 定）**：和 3DGS 的捲動播放寫法並排比較後，使用者選了每節一個面板、滑桿與讀數的版面；滑桿先自己播放，讀者拖動或按暫停就接手，按播放再交還。捲動版在 commit `03ced23` 之前。
- **圖畫成 3D（2026-12-24 定）**：用 three.js 畫有牆、柱子、箱子和小車的場景，讀者可拖曳轉視角；標題和圖例放在 3D 畫面外，不壓在場景上，文字太長就縮短而不是換行。
- **縮寫先給全名**：每個縮寫第一次出現前（含標題）先寫全名；查不到一手來源的展開不自己猜。
- **拿掉頂端流程圖（2026-12-25）**：它畫的是各方法共通的 pipeline（Deskew、Registration、State Estimation、Loop Closure 等），配合舊規劃「一個方法一講」；改照高翔一次加一種感測器之後，基礎篇大多亮不到方塊，主線改由第 1 講待補的 MAP 框架圖承擔。最後一版是 commit `898953b` 的 `src/components/SlamFlow.astro`。

## 第一部分：基礎

從零講，取代高翔第 2 章的快速複習。

| 講 | 內容 | 之後用在 | 狀態 |
|---|---|---|---|
| 1 | LiDAR 量到什麼、SLAM 在解什麼、odometry 和 SLAM 差在哪；待補 MAP 框架圖（狀態、量測、雜訊；前端／後端；濾波／最佳化）與前置知識（矩陣乘法與反矩陣、偏導數與鏈鎖律、複雜度與樹） | 全部 | 已上線（[頁面](../src/pages/lidar-slam/1-what-is-slam.astro)） |
| 2 | 朝向怎麼寫下來：2D 航向角 → 2D 矩陣 → 3D 轉動順序有差 → Euler 角與 gimbal lock → 旋轉矩陣，命名 SO(3) → 旋轉向量 | 所有姿態 | 已完成（[頁面](../src/pages/lidar-slam/2-orientation.astro)）；標題改成 Writing down a rotation，和第 3 講 Changing a rotation a little 成對 |
| 3 | 旋轉怎麼加減：矩陣不能直接相加 → 2D 單位圓上的 Exp／Log（359° 和 1° 的平均）→ Exp 把旋轉向量變成矩陣 → ⊕／⊖ → 命名 so(3)、Rodrigues | 每個估計器修正旋轉的方式 | 已完成（[頁面](../src/pages/lidar-slam/3-exp-and-log.astro)） |
| 4 | 位姿：加上位置 ${}^{m}\mathbf{p} = R\,{}^{b}\mathbf{p} + \mathbf{t}$ → 一個矩陣 $T$，命名 SE(2)、SE(3) → 座標系串接與外參 ${}^{m}T_{b}\,{}^{b}T_{l}$、反運算；和高翔寫法的對照表 → 相對位姿 ${}^{1}T_{2}$、旋轉和平移分開修正 → 兩個位姿之間的內插，用一次掃描的變形預告 deskew | 第 11–18 講 | 初版完成（[頁面](../src/pages/lidar-slam/4-pose.astro)）；SE(2)、SE(3) 的 Log 留到第 17 講的 pose graph |
| 5 | 運動學：$\dot R = R[\boldsymbol\omega]_\times$、Euler 積分（積分器連到 MuJoCo 第 2 講）、機體速度和世界速度不同 | 第 10–12 講 | 未開始 |
| 6 | 對旋轉求導：右擾動、$\partial(R\mathbf{a})/\partial R$、adjoint $R\,\mathrm{Exp}(\boldsymbol\phi)R^\top = \mathrm{Exp}(R\boldsymbol\phi)$、$J_r$ 與小角度展開、BCH 一階 | 第 11、12、15、16 講 | 未開始 |
| 7 | 機率與雜訊：高斯、共變異數的線性傳播、樣本均值與共變異數、Mahalanobis 距離與 χ² 門檻、資訊矩陣；高斯雜訊下 MAP 就是加權最小平方 | 第 10–18 講 | 未開始 |
| 8 | 最小平方：線性齊次（特徵分解、SVD，擬合用）→ Gauss-Newton（Jacobian 的排法對照高翔）→ LM、穩健核函數 → 先驗因子、邊緣化與 Schur complement | 第 12–18 講 | 未開始 |
| 9 | Bayes 到 KF、EKF；濾波是只留最新一刻的因子圖 | 第 11、16、17 講 | 未開始 |

## 第二部分：照高翔第 3–10 章

每講開頭標出在第 1 講框架圖上的位置。方法不再一講一個，拆進它的技術出現的那一講。

| 講 | 高翔 | 內容 | 拆進來的方法 | 狀態 |
|---|---|---|---|---|
| 10 | 第 3 章前半 | IMU：比力與 bias、連續時間白雜訊與隨機漫步的離散化、只用 IMU 推算軌跡 | — | 未開始 |
| 11 | 第 3 章後半 | GNSS、經緯度到 UTM 與 ENU；用 ESKF 做組合導航：推導、預測、更新、誤差重設；在這講引 Solà 說 ESKF 遠離 gimbal lock（第 2 講刪掉了這句引文，因為讀者還不認識 ESKF） | — | 未開始 |
| 12 | 第 4 章 | 預積分；把第 11 講同一個組合導航改用圖最佳化解；濾波是只留最新一刻的因子圖 | LIO-SAM 的預積分 | 未開始 |
| 13 | 第 5 章 | 點雲表示；最近鄰（暴力、體素、k-d tree、八元樹）；平面與直線擬合 | ikd-Tree（FAST-LIO2）、iVox（Faster-LIO） | 未開始 |
| 14 | 第 6 章 | 2D：點對點、點對線 ICP、likelihood field（先手寫 Gauss-Newton）；佔據網格；子地圖；多解析度回環 | Cartographer | 未開始 |
| 15 | 第 7 章 | 3D：多線 LiDAR；ICP 家族、NDT；直接法與特徵法里程計；退化；鬆耦合 LIO 與 deskew | LOAM、LeGO-LOAM、KISS-ICP | 未開始 |
| 16 | 第 8 章 | FAST-LIO：背景（機械式與固態 LiDAR）、論文的三個問題與貢獻、系統架構、特徵點、去畸變、點到平面與點到邊緣、狀態維度大小的 Kalman gain；書的預積分版 LIO 不放這講，LIO-SAM 的預積分留在第 12 講 | FAST-LIO | 初稿（2026-12-26，第二個做）；只讀論文，沒讀第一版程式 |
| 17 | 第 8 章 | FAST-LIO2：論文的四個問題與兩個新東西、改了哪幾塊、原始點取代特徵、只剩點到平面、ikd-Tree 與移動地圖、論文與程式差異 | FAST-LIO2 | 初稿（2026-12-26，從第 16 講拆出） |
| 18 | 第 9 章 | 離線建圖：前端、關鍵幀、後端 pose graph 與離群值、回環偵測、地圖匯出 | FAST-LIO2 接上 pose graph 與回環 | 未開始 |
| 19 | 第 10 章 | 在已知地圖上定位 | — | 未開始 |
| 20 | — | 收尾：方法分類表，各方法放回框架圖 | 全部 | 未開始 |

## 第三部分：加上相機

高翔這本書不談視覺，這部分參考十四講第 5 講（相機）、第 8 講（直接法）與 FAST-LIVO2 論文。

| 講 | 內容 | 狀態 |
|---|---|---|
| 21 | 針孔相機、光度誤差、不取特徵直接對齊影像 patch | 未開始 |
| 22 | FAST-LIVO2：LiDAR、IMU、相機在同一個迭代 ESKF 依序更新，共用一張 voxel 地圖 | 初稿（2026-12-26，第一個做） |

### 方法分類

方法拆進各講後看不出它們屬於哪一類，所以第 20 講用這張表收尾；各講講到一個方法時回來填一格。打問號的是還沒讀全文、不能確定的。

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
