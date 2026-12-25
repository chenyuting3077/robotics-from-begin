# 高翔《自動駕駛與機器人中的 SLAM 技術》各章用到的基礎

用來決定課程第一部分要教什麼。讀的是官方英譯版的 LaTeX 原始碼 [gaoxiang12/slam-in-ad-en](https://github.com/gaoxiang12/slam-in-ad-en)（commit `b458ea8`，2025-07-14；MIT 授權，程式 repo `slam_in_autonomous_driving` 則沒有授權檔），下文的「第 N 章 L行號」都指 `chapters/` 下的檔案：第 2 章 `math-basics.tex`、第 3 章 `inertial-navigation.tex`、第 4 章 `pre-integration.tex`、第 5 章 `basic-point-cloud-algo.tex`、第 6 章 `2d-lidar-mapping.tex`、第 7 章 `3d-lidar-mapping.tex`、第 8 章 `tightly-lio.tex`、第 9 章 `mapping.tex`、第 10 章 `localization.tex`。三個 agent 各讀一組章節，關鍵說法再對原文核對過。

## 書的定位

- 第 2 章是複習，不是從零教：「we must assume that readers are already familiar with the basic geometric knowledge」（第 2 章 L8），指《視覺 SLAM 十四講》；BCH 與 Jacobian 的推導請讀者看十四講、Barfoot、Solà（L429）。
- 位姿用 SO(3) 加平移，不用 SE(3)：「We omit the introduction of SE(3) and se(3)」（第 2 章 L396）。求解器都把 R 右乘 Exp、t 直接相加（第 4 章 L824–825、第 7 章 L169–170）；SE(3) 只當 4×4 矩陣做組合與反運算，SE(3) 的 Log 只在第 9 章的 pose graph 殘差出現。
- 不用廣義加減：⊕、⊞ 這類寫法「sacrifices some readability」（第 3 章 L1107），全部逐分量寫。第 2 章的 $q^\oplus$ 是四元數右乘矩陣（L291–302），和我們第 3 講的 ⊕ 不同義。
- 全書沒有 Allan variance，也沒有 Schur complement 這個詞（grep 全部章節）。

## 各章用到、但沒有從頭推導的基礎

| 基礎 | 用在哪 | 書怎麼處理 |
|---|---|---|
| 座標系命名 $p_w = R_{wb}p_b + t_{wb}$，下標由右往左讀；機體前左上、世界 Z 向上、$g = (0,0,-9.8)$ | 全書；第 2 章 L99–120、第 3 章 L50 | 定義，附註說明另一派「基底變換」寫法 |
| SO(3) 的 adjoint：$R\,\mathrm{Exp}(\phi)R^\top = \mathrm{Exp}(R\phi)$ | ESKF 誤差方程（第 3 章 L875）、預積分把雜訊往右搬（第 4 章 L136–163）、預積分 Jacobian（L503–506） | 第 2 章 L835 出現一次，後面直接用 |
| 右擾動 Jacobian：$\partial(Ra)/\partial R = -Ra^\wedge$；$\partial \mathrm{Log}(R_1R_2)/\partial R_1 = J_r^{-1}R_2^\top$ | ESKF 更新、預積分、ICP、NDT | 第 2 章 L777–851 推導 |
| BCH 的小角度展開：$J_r^{-1} \approx I + \tfrac12\phi^\wedge$、二階項 | ESKF 的誤差重設（第 3 章 L1114–1148）、預積分對 $b_g$ 的 Jacobian（第 4 章 L524–558） | 第 2 章只給封閉式，沒有展開 |
| 運動學 $\dot R = R\omega^\wedge$、Euler 積分；機體速度與世界速度不同 | IMU 推算（第 3 章 L205–241）、輪速觀測（L1656–1734） | 第 2 章推導；Coriolis 等項第 3 章 L69 明說忽略 |
| 四元數：Hamilton、實部在前；與 R 互換；slerp | 輸出檔、位姿內插（第 9 章 L139–178） | 第 2 章完整介紹，但第 3 章 L241 起改用旋轉矩陣 |
| 共變異數的線性傳播 $A\Sigma A^\top$；樣本均值與共變異數 | ESKF 的 $P$、預積分雜訊遞推（第 4 章 L311–349）、NDT 體素（第 7 章 L377–386）、增量 NDT（L934–975） | 只給結果 |
| 連續時間白雜訊、隨機漫步、離散化（$\sigma/\sqrt{\Delta t}$、$\sigma_b\sqrt{\Delta t}$） | IMU 雜訊（第 3 章 L85–154） | 只給結論，指向 Barfoot §2.3、Crassidis |
| 資訊矩陣是共變異數的反矩陣 | g2o 邊（第 4 章 L899） | 只在程式；第 2 章 L1073 的 $\Omega$ 卻是共變異數 |
| Mahalanobis 距離與 χ² 門檻 | NDT 剔除離群點（第 7 章 L546–548） | 只點名 |
| 對稱矩陣的特徵分解、SVD；$\min\|A\mathbf{x}\|^2$ 且 $\|\mathbf{x}\|=1$ 的解 | 平面與直線擬合（第 5 章 L1600–1914）、點對線 ICP（第 6 章 L382）、NDT 共變異數正則化（第 7 章 L1099–1105） | 第 5 章推導，但「實對稱矩陣可對角化」直接當事實（L1649），SVD 指向教科書（L1684） |
| Gauss-Newton；Jacobian 的排列 | 第 6、7 章每種配準 | 第 6 章把 J 排成「變數 × 殘差」，$H = \sum JJ^\top$（L273–277），和多數教材相反 |
| LM、Huber | g2o 求解器（第 4 章 L1205、L1260） | 只設定參數，不解釋 |
| 先驗因子、邊緣化 | 預積分 LIO 把前一幀消掉當先驗（第 8 章 L592–651） | 只給程式，沒命名也沒推導 Schur complement |
| SE(2)：$(x, y, \theta)$、組合、反運算、Log | 第 6 章全章；回環殘差（L1259–1280） | 「no need to use manifold notation」（L177） |
| Sherman-Morrison-Woodbury 恆等式 | IEKF 把 m×m 的反矩陣換成 18×18（第 8 章 L117–142） | 只引用，不推導 |
| 複雜度、二分搜尋、樹、雜湊 | 最近鄰（第 5 章 L515、L840） | 「From data structure knowledge」，假設會 |

書自己在章內教、不算前置的：IMU 感測器模型（比力、bias）、GNSS／RTK、UTM 與 ENU、ESKF、預積分、k-d tree、似然場、佔據網格、Bresenham、NDT、IEKF、deskew。

## 我們草案裡、書用不到的

- Euler 角與 gimbal lock：只在第 2 章 L1011、第 3 章 L765 當「不好的選擇」帶過。
- se(3)、SE(3) 上的 ⊞ 與 Jacobian、so(3) 與 SE(3) 上的運動學（第 2 章 L619–723 寫了但說預設不用）。
- 四元數的 $q^+$、$q^\oplus$ 矩陣與推導。
- Coriolis、向心加速度、圓周運動範例。
- KF 的 Bayes 推導：「won't delve into the derivation」（第 2 章 L1002）。
- ML 到 MAP：書只假設「高斯雜訊 → 加權最小平方」（第 2 章 L1073）。

這些不是書需要的，但 Euler 角是第 2 講引出旋轉矩陣的動機，MAP 是課程主線，保不保留是課程自己的取捨。

## 幾個問題的答案

- **deskew**：原理只在第 7 章鬆耦合 LIO 講一次（「Motion Compensation Using IMU Predicted Poses」，L2048–2098），把每個點搬到掃描結束時刻；純 LiDAR 里程計沒做（L2050）。第 6 章只定性說明，延到 3D 章（L1428–1440）；第 8 章改用預積分預測的位姿（L444），第 10 章沿用不再解釋（L111）。
- **IEKF 與 Gauss-Newton**：散文沒有用 Gauss-Newton 這個詞，而是把 Kalman 增量和 NDT 的正規方程並排，說省略先驗時兩者相同（第 8 章 L130、L142），結論是緊耦合系統「can be viewed as a high-dimensional NDT or ICP with IMU predictions」（L184）。
- **IEKF 的版本**：書每次迭代把先驗重新以目前的點為中心（L84–92），所以沒有 $\mathbf{x}_{\text{pred}} \boxminus \mathbf{x}_k$ 項，並承認「differs slightly from similar works」（L115）。兩種版本的迭代結果差多少，未實測（推測會不同；驗證：同一組資料上比較兩者的迭代軌跡與最終 $P$）。

## 符號不一致與疑似筆誤

教的時候不要照抄：

- 6 維增量的順序：第 7、8 章是 [旋轉, 平移]（L169–170），第 9 章 SE(3) 邊是 [平移, 旋轉]（L257），第 2 章的 $\xi$ 是 [平移, 旋轉]（L685）。
- 過程雜訊與觀測雜訊：第 2 章是過程 $R$、觀測 $Q$（L963），第 3 章是過程 $Q$、觀測 $V$（L1004、L1047）。
- Gauss-Newton：第 2 章 L1088 寫 $J\Omega^{-1}J^\top$，第 7 章 L406 寫 $J^\top\Sigma^{-1}J$。
- 第 4 章 L93 的 $\Delta p_{ij}$ 定義少了 ½（L251、L477 有）。
- 第 4 章 L53 把離散化後的量測雜訊叫「random walk」，其實是白雜訊。
- 第 6 章 L388 說點到線距離的分母 $\sqrt{a^2+b^2}$「是常數可以忽略」，但 SVD 給的是 $\|(a,b,c)\| = 1$，分母隨線而變（推論，未驗證；拿兩條斜率不同的線算 $\sqrt{a^2+b^2}$ 即可確認）。
- 第 6 章 L533 說似然場可以是高斯，程式是截斷的歐氏距離（L595–604）。
- 第 10 章 L35 說回環偵測在第 8 章，其實在第 9 章。
