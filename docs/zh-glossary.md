# 中英對照術語表（FAST-LIO 課程）

> 用途：第 16 講中文版（FAST-LIO）的術語翻譯依據。查詢順序如下；第 1、2、4 項出自黃敬群 [it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary) 的「參考資訊」，第 3 項是本課程加的：
> 1. 國家教育研究院 [樂詞網](https://terms.naer.edu.tw/)，選最接近狀態估計的領域；
> 2. [L10N TW 詞彙對照表](https://hackmd.io/@l10n-tw/glossaries)，偏軟體用語；
> 3. 前兩者都查無的 SLAM 專業詞，參考高翔《視覺 SLAM 十四講》（雷射 SLAM 的詞參考同作者的《自動駕駛與機器人中的 SLAM 技術》）的用詞，但**有台灣用語就用台灣用語**：簡體轉正體之外，詞也要換成台灣說法（噪声→雜訊、扩展卡尔曼→延伸型卡爾曼、数据→資料）。出處註明章節；
> 4. 都查無時，用教育部[《重編國語辭典修訂本》](https://dict.revised.moe.edu.tw/)辨析字義，改用白話描述，不自創術語。

## 本講採用

第 16 講中文版實際用的譯名；理由與出處見下方各表。

| English | 中文 | 依據 |
|---|---|---|
| LiDAR | 光達 | 樂詞網（電子工程、一般性常見術語） |
| solid-state / spinning LiDAR | 固態光達／旋轉式光達 | 組合詞 |
| IMU (inertial measurement unit) | 慣性量測單元 | 樂詞網（電子、航空太空、機械） |
| odometry | 里程計 | 樂詞網 visual odometry＝視覺里程計 |
| pose | 位姿（位置與姿態） | 官方「姿態」也是 attitude，改用位姿；12-26 定案 |
| field of view | 視野 | 樂詞網 |
| extrinsics | 外部參數 | 樂詞網查無 |
| bias | 偏差 | 樂詞網（航空太空、測量學） |
| state / prior / guess | 狀態／先驗／估計 | prior：樂詞網先驗機率（數學）；guess 在本講指目前的估計值 |
| covariance | 共變異數 | 樂詞網（數學、統計學） |
| noise | 雜訊 | 樂詞網；避免「噪聲」 |
| Kalman filter / gain | 卡爾曼濾波器／增益 | 樂詞網（電子工程等）；gain 整詞查無 |
| iterated | 迭代 | 樂詞網；避免「疊代」 |
| system architecture | 系統架構 | 樂詞網（電子計算機、電子工程等） |
| forward / backward propagation | 前向傳播／反向傳播 | 樂詞網（土木工程－測量及圖學） |
| degeneration | 退化 | 樂詞網（電子計算機、電子、機械） |
| loosely / tightly coupled | 鬆耦合／緊耦合 | 樂詞網 |
| feature point / extraction | 特徵點／特徵萃取 | 樂詞網 |
| fusion | 融合 | 樂詞網（資料融合：電機、電子、統計；感測器融合：測量及圖學） |
| reconstruction / insert | 重建／加入 | 重建：樂詞網（電子計算機）；insert 在圖上寫「加入」，和正文一致 |
| neighbour (point) | 鄰點 | 樂詞網 neighbor＝鄰（電子計算機）＋點，組合詞 |
| block (of the system figure) | 方塊 | 樂詞網 block diagram＝方塊圖（核能、工業工程等） |
| candidate | 候選 | 樂詞網（電子計算機「候選者」） |
| converge | 收斂 | 樂詞網（電機、電力） |
| prior / posterior / MAP | 先驗／後驗／最大後驗估計 | 樂詞網（a priori＝先驗：數學；maximum a posteriori＝最大後驗：電機） |
| accumulate / cancel out | 累加／抵消 | 累加：樂詞網（電機）；抵消為一般用語 |
| uncertainty | 不確定性 | 樂詞網（數學、工業工程） |
| rate of change | 變化率 | 樂詞網（電機、統計） |
| coordinate transformation | 座標轉換 | 樂詞網（測量學「坐標轉換」，台灣常用「座標」，和「座標系」一致） |
| component (of a vector) | 分量 | 樂詞網（氣象、通訊） |
| search / root (of a tree) | 搜尋／樹根 | 搜尋：樂詞網（電子計算機）；root＝根 |
| variance | 變異數 | 樂詞網（數學、工業工程） |
| depth / field of view | 深度／視野 | 樂詞網 |
| measure | 量測 | 本表 measurement；不寫口語的「量」 |
| white noise / drift | 白雜訊／漂移 | 樂詞網（白雜訊：天文、通訊；漂移：工業工程、通訊） |
| motion compensation | 運動補償 | 樂詞網（電機、電子、電子計算機）；論文 III-C2 標題用語 |
| scan registration | 掃描比對 | 本表 scan matching／registration；論文用 registration |
| loop (of the system) | 流程 | 樂詞網 loop＝迴路（指程式時為「程式迴路」）；這裡講的是系統流程，用白話 |
| fit (a scan fits the map) | 吻合 | 白話，和擬合平面的「擬合」區分 |
| planar point / edge point | 平面點／邊緣點 | 樂詞網查無，組合詞 |
| residual | 殘差 | 樂詞網 |
| outlier | 離群值 | 樂詞網 |
| KD-tree (k-d tree) | KD 樹 | 樂詞網 KD tree＝K 維樹（電子計算機）；12-26 使用者定案用「KD 樹」，和論文的 KD-tree 一致 |
| normal vector | 法向量 | 樂詞網 |
| matrix inversion lemma | 矩陣反轉引理 | 樂詞網查無 |
| inverse matrix / identity matrix | 反矩陣／單位矩陣 | 反矩陣：樂詞網電機、通訊、工業工程、數學（兩岸對照中台灣用字）；「逆矩陣」只見於電子計算機、力學，不採；12-26 定案 |
| maximum a posteriori | 最大後驗估計 | 樂詞網最大後驗機率 |
| Gauss-Newton | 高斯－牛頓法 | 樂詞網 |
| motion compensation (deskew) | 運動補償 | 樂詞網 |
| global-shutter camera | 全域快門相機 | 樂詞網為「全面曝光」，改用常見寫法（理由見感測器表）；12-26 定案 |
| inverse operation | 反運算 | 樂詞網（數學「逆運算；反運算」、測量學、電子計算機、電子工程） |
| scan line / scan pattern | 掃描線／掃描型樣 | 樂詞網（掃描線：電機、電子等；掃描型樣：電子計算機） |
| reading (of a sensor) | 讀數 | 樂詞網（物理、天文、氣象、核能） |
| sampling / sampling time | 取樣／取樣時間 | 樂詞網（取樣時間：電機、電子、機械） |
| correction | 修正 | 樂詞網（航空太空、核能）；不寫「修正量」 |
| computational complexity | 計算複雜度 | 樂詞網（電子工程「低計算複雜度」；電子計算機「計算複雜性」）；computational cost 查無 |
| constant velocity | 等速度 | 樂詞網（機械工程；電機工程為「恆速」） |
| weight / weighting | 權重／加權 | 樂詞網（數學、氣象、電子計算機） |
| cross product | 外積 | 樂詞網（數學「外積；叉積；向量積」） |
| unit vector / direction vector | 單位向量／方向向量 | 樂詞網（數學、電子計算機） |
| angular velocity / acceleration | 角速度／加速度 | 樂詞網 |
| time interval | 時間間隔 | 樂詞網（測量學、物理） |
| fit (a plane) | 擬合 | 樂詞網（氣象、海洋科技） |
| diagonal | 對角線 | 樂詞網（數學） |
| reciprocal | 倒數 | 樂詞網（數學） |
| laser / beam / mirror | 雷射／光束／反射鏡 | 樂詞網 |
| prediction / estimate / update | 預測／估計／更新 | 樂詞網（數學、電子計算機） |
| k-nearest neighbors (kNN) | k 最近鄰 | 樂詞網（電機工程「K 最近鄰」、統計學「k最近鄰」） |
| signed distance | 不用術語，寫「距離，帶正負號」 | 樂詞網查無 |
| frame | 座標系 | 樂詞網（航空太空、電子計算機用「座標」） |
| ⊞ / ⊟ | 不另取中文名，寫成符號 | 論文只用符號 |


查詢方式：樂詞網搜尋頁 `https://terms.naer.edu.tw/search/`（欄位：中英文名詞，片語比對）；「出處」欄連結到各筆條目頁。黃敬群筆記僅讀取 [it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary)（臺灣／大陸用語對照表），其他筆記與 blog.linux.org.tw/~jserv 無相關詞彙（見文末）。


## 感測器

| English | 中文（採用） | 樂詞網領域 | 其他譯名／說明 | 黃敬群筆記 | 出處 (URL) |
|---|---|---|---|---|---|
| LiDAR (light detection and ranging) | **光達** | 電子工程名詞、一般性常見術語 | 雷射雷達（航空太空、機械工程、電機工程）；光測距（海洋地質學，不採）。**衝突**：採「光達」——電子工程與一般性常見術語皆收，且為測繪／地圖領域通用；「雷射雷達」為並列備選。避免：激光雷達 | — | https://terms.naer.edu.tw/detail/3635f486e4d1603689e80480b38faae0/<br>https://terms.naer.edu.tw/detail/c20270227a059cd0e67062295effb3ec/ |
| solid-state LiDAR | **固態光達** | 電機工程名詞、電子工程名詞 | 組合詞（固態＋光達）；樂詞網無整詞 | — | https://terms.naer.edu.tw/detail/c6b0229d23f4919e026e6bf75f8be6db/<br>https://terms.naer.edu.tw/detail/3635f486e4d1603689e80480b38faae0/ |
| spinning (mechanical) LiDAR | **旋轉式（機械式）光達** | 電子工程名詞、電子工程名詞 | 組合詞；「旋轉式」為建議，樂詞網無整詞（見「樂詞網查無」） | — | https://terms.naer.edu.tw/detail/efd3b9d6cc966156998d18b5861da551/<br>https://terms.naer.edu.tw/detail/3635f486e4d1603689e80480b38faae0/ |
| field of view (FOV) | **視野** | 航空太空名詞、電機工程名詞 | 視域（電子工程）；視場，視野（通訊工程）；視場；視野（測量學）；視角（兩岸對照名詞-航天）；可見區；視界（電子計算機）。**衝突**：採「視野」——航空太空、電機工程、通訊工程皆收，字面最直覺 | — | https://terms.naer.edu.tw/detail/e484786a8c2fa437db6f23dec93d52ce/<br>https://terms.naer.edu.tw/detail/2d5323349da970d1d712fe693649e717/ |
| scan (one LiDAR sweep) | **掃描** | 電機工程名詞、電子工程名詞、機械工程名詞 | 掃瞄（兩岸對照名詞-計算機、測量學，異體）。名詞「一次掃描」可說「一幀掃描」，見查無清單 | — | https://terms.naer.edu.tw/detail/f36d0a604f4585155100e0709316ab46/<br>https://terms.naer.edu.tw/detail/7015b1a5868aa573fc09816980d3e3e0/<br>https://terms.naer.edu.tw/detail/48417ca2411df49fd013dc4b1fd1f9ad/ |
| point cloud | **點雲** | 電機工程名詞、電子工程名詞、機械工程名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/ffa885f8c0b15ac85eac0ebb67a21695/<br>https://terms.naer.edu.tw/detail/50e0031cc50e239c07d194bf3fa7c1b1/<br>https://terms.naer.edu.tw/detail/caeac8ca278b2f4f69fd04dc7b37c080/ |
| IMU / inertial measurement unit | **慣性量測單元** | 電子工程名詞、航空太空名詞、機械工程名詞 | 慣性量測元件（兩岸對照名詞-航天）；慣性量測裝置（電子計算機）；慣性量測組（力學名詞）；慣性測量單元（土木工程、海洋科技）。**衝突**：採「慣性量測單元」——電子、航空太空、機械三領域一致；「測量」寫法見於土木／海洋，不採 | — | https://terms.naer.edu.tw/detail/0a57d03c8a46df1daabcddb90cdd73a6/<br>https://terms.naer.edu.tw/detail/9431372b34a78cd5e443019cdc334e67/<br>https://terms.naer.edu.tw/detail/339ce437a4ab98e077a27ee4da5eedd7/ |
| gyroscope | **陀螺儀** | 力學名詞、一般性常見術語 | 迴轉儀（電機工程）；迴轉儀；陀螺儀（電子工程）；速率迴轉儀（航空太空、機械工程）。**衝突**：採「陀螺儀」——力學名詞與一般性常見術語收錄，台灣日常與 MEMS 規格書常見（推測，未逐一驗證） | — | https://terms.naer.edu.tw/detail/9f9d7147941fefcc5c3631b1cea92bee/<br>https://terms.naer.edu.tw/detail/c9e8831a2867d8c0d9ed66905847fd3b/ |
| accelerometer | **加速度計** | 航空太空名詞 | 加速儀；加速錶（力學名詞）；加速表；加速儀（兩岸對照名詞-航空）；加速計（生產自動化）。**衝突**：採「加速度計」，與「陀螺儀」同為「～計／儀」；航空太空名詞列有此寫法 | — | https://terms.naer.edu.tw/detail/b0422c6ce08c638ce9a3461befda7073/ |
| bias (sensor bias) | **偏差** | 航空太空名詞、測量學 | 偏壓（電子電路的 bias voltage，不用於感測器）；偏移（兩岸對照名詞-計算機）。**衝突**：感測器零偏採「偏差」；「sensor bias」整詞樂詞網查無，「零偏」為建議（無官方出處） | — | https://terms.naer.edu.tw/detail/1e55cc95ea225e5948974bc16f44fcc9/<br>https://terms.naer.edu.tw/detail/f0d460f0af78c616a85dd9efc0b56495/ |
| global-shutter camera | **全域快門相機** | 電子工程名詞、電子工程名詞 | 樂詞網：global shutter＝全面曝光（電子工程名詞）。改用「全域快門」：「全面曝光」描述的是曝光方式，讀者查相機規格時看到的多是「全域快門」（推測，可抽查台灣廠商的中文規格頁驗證）；對照 rolling shutter＝滾動式快門（電子工程） | — | https://terms.naer.edu.tw/detail/8d61049a7159f3a1ef0bd6f61342f487/<br>https://terms.naer.edu.tw/detail/918a91b6a3e3be61c3adad8617fb03ac/ |
| rolling shutter（對照用） | **滾動式快門** | 電子工程名詞、電機工程名詞 | 滾動快門（機械工程） | — | https://terms.naer.edu.tw/detail/07774395996941af6a3f0501513410be/<br>https://terms.naer.edu.tw/detail/dfee7efbea27622c60852dc4453edb51/ |
| MEMS / micro-electro-mechanical system | **微機電系統（MEMS）** | 電子工程名詞、資訊與通訊術語大辭典 | 無衝突；縮寫 MEMS 保留英文 | — | https://terms.naer.edu.tw/detail/612b4a89b032cb029547e5f50bcba78e/<br>https://terms.naer.edu.tw/detail/ee898f34db8f209f3ea6de281bdd16c7/ |
| prism (rotating prism) | **稜鏡** | 電子工程名詞、機械工程名詞、電機工程名詞 | 棱鏡（電子計算機，異體字）；稜柱（數學名詞，指幾何柱體，不用）。**衝突**：光學元件採「稜鏡」 | — | https://terms.naer.edu.tw/detail/fca3aa81f82f14bf3f5ee433b09ccbbe/<br>https://terms.naer.edu.tw/detail/19da3b54fd894bf1adde440c4b543b8c/<br>https://terms.naer.edu.tw/detail/fdb02a21beb60cdb931324eab0db8517/ |
| drone / unmanned aerial vehicle (UAV) | **無人機** | 電子工程名詞、電機工程名詞、一般性常見術語 | 無人航空載具（兩岸對照名詞-航空，UAV）；無人飛行載具（電子計算機）；空拍機（電機工程，drone）；無人靶機（航空太空，drone 的軍用靶機義，不用）。**衝突**：採「無人機」——電子、電機、一般性常見術語皆收；正式文件可寫「無人航空載具」 | —（他的筆記未涵蓋） | https://terms.naer.edu.tw/detail/f848225aa45f73c88d95ee930467f572/<br>https://terms.naer.edu.tw/detail/8b44269c99ea3c75e5d57b0631c0fa88/<br>https://terms.naer.edu.tw/detail/8e16099f9ba00ab031684a4b36774db3/ |

## 狀態估計與濾波

| English | 中文（採用） | 樂詞網領域 | 其他譯名／說明 | 黃敬群筆記 | 出處 (URL) |
|---|---|---|---|---|---|
| odometry | **里程計** | 電子工程名詞、電子工程名詞 | 「odometry」單詞樂詞網查無；以 visual odometry＝視覺里程計（電子工程）推得「里程計」；視覺里程表（電機工程）。**衝突**：採「里程計」——電子工程「視覺里程計」與一般性常見術語 odometer 的「里程計」皆有；「odometry」整詞為建議 | — | https://terms.naer.edu.tw/detail/de11416d069a834b68ffc80aa137e3ee/<br>https://terms.naer.edu.tw/detail/40dbe7065e525da13baa72ee2fe0bab0/ |
| LiDAR-inertial odometry | **光達慣性里程計** | 電子工程名詞、電子工程名詞 | 組合詞，樂詞網查無整詞；建議（無官方出處） | — | https://terms.naer.edu.tw/detail/3635f486e4d1603689e80480b38faae0/<br>https://terms.naer.edu.tw/detail/de11416d069a834b68ffc80aa137e3ee/ |
| SLAM / simultaneous localization and mapping | **同時定位與地圖建構（SLAM）** | 電子工程名詞 | 即時定位與地圖建構（電機工程）；同步定位與映射（電子計算機）；同步定位與地圖構建；同步定位與製圖；同步定位與測繪（土木工程-測量及圖學）。**衝突**：採「同時定位與地圖建構」——電子工程直接收錄 SLAM 並列「建圖」簡稱；「同步／即時」不採 | — | https://terms.naer.edu.tw/detail/f269698a04a4bd8ff1f5e31a59d87cd7/ |
| state estimation | **狀態估計** | 電機工程名詞、機械工程名詞、電子工程名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/9147aaeec606115c99fd5a5de37831ca/<br>https://terms.naer.edu.tw/detail/6c7e8c24720955aa2961161291458e8e/<br>https://terms.naer.edu.tw/detail/91590d6643351e3a97521915c258af00/ |
| Kalman filter | **卡爾曼濾波器** | 電子工程名詞、統計學名詞 | 卡門濾波器（通訊工程、兩岸對照名詞-計算機）；卡耳曼濾波器（電子計算機）；卡爾曼濾波法（氣象學名詞）。**衝突**：採「卡爾曼濾波器」——電子工程、統計學、地球物理、海洋等多領域一致 | — | https://terms.naer.edu.tw/detail/5a870fb00fb9c8469a162b188b3dd36e/<br>https://terms.naer.edu.tw/detail/8dd21de8151fd0c193c0d056be9e69cb/ |
| extended Kalman filter (EKF) | **延伸型卡爾曼濾波器** | 電子工程名詞 | 增廣型卡爾曼濾波器（電機工程）。**衝突**：兩領域譯法不同；暫採電子工程「延伸型」（與 extended 字面一致）。「擴展式」為坊間常見寫法但樂詞網未收。電機領域慣用何者未驗證，建議交由使用者定奪 | — | https://terms.naer.edu.tw/detail/a9f42e639d5f14f9c76502a429d9ce2c/ |
| iterated extended Kalman filter (IEKF) | **迭代延伸型卡爾曼濾波器** | 電子工程名詞、電子工程名詞 | 整詞樂詞網查無；由 iteration＝迭代＋EKF 組合，建議（無官方出處）。避免：疊代（「疊」≠「迭」，見黃敬群筆記） | iterate 一節：依樂詞網採「迭代」，並說明「疊」與「迭」語意不同 → [[it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary)] | https://terms.naer.edu.tw/detail/ddb3f1c5d9497d4d03a8139a8e440173/<br>https://terms.naer.edu.tw/detail/a9f42e639d5f14f9c76502a429d9ce2c/ |
| error state | **誤差狀態** | 航空太空名詞、航空太空名詞 | 樂詞網僅有 error state{=ERST}＝錯誤狀態（電子計算機名詞，指錯誤狀態碼，語意不同，不採）。「誤差狀態」為建議（無官方出處） | — | https://terms.naer.edu.tw/detail/81ae3ea9688be3ee037abfb9fc56da1b/<br>https://terms.naer.edu.tw/detail/e673f6faa57ecd88ff6a032c2cf8e7ea/ |
| Kalman gain | **卡爾曼增益** | 電機工程名詞、航空太空名詞、電子工程名詞 | 樂詞網僅有 suboptimal Kalman gain＝次最佳卡門增益（電機工程名詞）。整詞建議「卡爾曼增益」（無官方出處，與上列濾波器用字一致）；卡門增益（電機工程） | — | https://terms.naer.edu.tw/detail/f2c8fdec4e89ded0cd95e0f0a8051834/<br>https://terms.naer.edu.tw/detail/3b72cf29240ed1985630ea0cb9c974f1/<br>https://terms.naer.edu.tw/detail/5a870fb00fb9c8469a162b188b3dd36e/ |
| covariance | **共變異數** | 數學名詞、統計學名詞 | 協方差（測量學、電機工程）；共方差（電子工程）；協變性（機械工程、力學）。**衝突**：採「共變異數」——數學名詞、統計學名詞（含兩岸數學名詞）。避免：協方差（大陸「协方差」，雖樂詞網電機／測量學有收） | — | https://terms.naer.edu.tw/detail/80b1663879f55e88a7b043d514798095/<br>https://terms.naer.edu.tw/detail/66c4d7ad84a42fdf5e476aa361a2bb4f/ |
| covariance matrix | **共變異數矩陣** | 電機工程名詞、電子工程名詞、統計學名詞 | 共變異方陣（數學名詞）；協方差矩陣（測量學）。**衝突**：採「共變異數矩陣」——電機、電子、統計學一致；數學名詞的「方陣」亦可，但本課程統一用「矩陣」 | — | https://terms.naer.edu.tw/detail/7aab3b211a74fa833895183847ef4fb7/<br>https://terms.naer.edu.tw/detail/877ec3ec5bd6967dc71fbbb358f389eb/<br>https://terms.naer.edu.tw/detail/86d54596c22e7df9931a55eec8e2d19c/ |
| prior / prior estimate | **先驗／先驗估計** | 數學名詞、電子工程名詞 | 樂詞網僅有 prior probability＝事前機率；先驗機率（數學名詞）；prior distribution＝事前分布（兩岸數學名詞）。**衝突**：「事前」vs「先驗」——採「先驗」，與「後驗」、「最大後驗」成對；「先驗估計」整詞為建議 | — | https://terms.naer.edu.tw/detail/ade34a81e4cba6ac366916bac834e997/<br>https://terms.naer.edu.tw/detail/df734d17f784a00fe506d5aed06ae52d/ |
| posterior | **後驗** | 數學名詞、電機工程名詞 | 事後機率（統計學；數學名詞同列）。**衝突**：採「後驗」——數學名詞、電機工程；與 MAP「最大後驗」一致 | — | https://terms.naer.edu.tw/detail/054b6bd4ae8844ea3ad9511947aa4849/<br>https://terms.naer.edu.tw/detail/739637fdbc7af0933e56661bada13f9b/ |
| maximum a posteriori (MAP) estimate | **最大後驗估計** | 電機工程名詞、電子工程名詞 | 最大後驗機率（電機、電子、電子計算機）；最大後置機率（判定）法則（通訊工程）。「估計」二字為補上（建議） | — | https://terms.naer.edu.tw/detail/62e4746f01452577f7452edc3557172c/<br>https://terms.naer.edu.tw/detail/c669fb09d3bcc60329fa52c57c7ffe5f/ |
| measurement | **量測** | 力學名詞、數學名詞 | 度量；衡量；測定；測量（兩岸機械名詞）。**衝突**：感測器讀數採「量測」（力學名詞、與 IMU「慣性量測單元」一致）；「測量」偏測繪（measuring／surveying） | — | https://terms.naer.edu.tw/detail/67c61ba6afb9f157949d276c0b84a857/<br>https://terms.naer.edu.tw/detail/c18841d120e2a24e73a4d8bebcbf4641/ |
| measurement noise | **量測雜訊** | 電子工程名詞 | noise＝雜訊（數學名詞、兩岸數學名詞、電子計算機）；噪音（航空太空、兩岸機械，偏聲學）。避免：噪聲（大陸，見樂詞網兩岸電力學名詞） | — | https://terms.naer.edu.tw/detail/73dfccc1698dfc1cccb58ddaca68db92/ |
| process noise | **過程雜訊** | 數學名詞 | 「process noise」樂詞網查無；system noise＝系統雜訊（通訊工程、電子計算機）可作別名。「過程雜訊」為建議（無官方出處）；黃敬群筆記對 process：行程（作業系統）、程序／過程（procedure） | process 一節：作業系統語境→「行程」；procedure→臺灣「程序」大陸「過程」。控制領域的 process 語意不同，此為推測，見查無清單 → [[it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary)] | https://terms.naer.edu.tw/detail/3bf17783eea7465b84821f6c51ae20cf/ |
| white noise | **白雜訊** | 航空太空名詞、力學名詞、統計學名詞 | 白噪音（數學名詞、兩岸機械、電子計算機）；白色雜訊（電子工程）。**衝突**：採「白雜訊」——航空太空、力學、統計學；與「量測雜訊」用字一致 | — | https://terms.naer.edu.tw/detail/c441b350f7c33c995c84ba3aa2cf4bc9/<br>https://terms.naer.edu.tw/detail/d5530f2104955106a5c20f2118f73af8/<br>https://terms.naer.edu.tw/detail/040587b56422fecbfa4fadb068bb7346/ |
| random walk | **隨機漫步** | 數學名詞、電機工程名詞、統計學名詞 | 隨機走步（電子計算機、資訊與通訊術語大辭典）；漫步（力學名詞）。**衝突**：採「隨機漫步」——數學、統計、電機、通訊 | — | https://terms.naer.edu.tw/detail/53548fa5af2c074815f9f4e6cb5e793b/<br>https://terms.naer.edu.tw/detail/49d1ffd5c4927f17b7b576eb50ae3480/<br>https://terms.naer.edu.tw/detail/e2930d32037d0a8f9ea19c095977fd4f/ |
| propagation / prediction (filter step) | **預測（傳播）** | 電機工程名詞、數學名詞、數學名詞 | propagation＝傳播（電機、電子、機械、力學、數學）；error propagation＝誤差傳播（數學、測量學等九個領域）。濾波的「預測步」採「預測」，propagation 本身採「傳播」 | — | https://terms.naer.edu.tw/detail/ab4f962948442f299e822f4f045d33c1/<br>https://terms.naer.edu.tw/detail/17ce40a77449737a2f65db781ee5f06e/<br>https://terms.naer.edu.tw/detail/b2796bab59e3f1babf4ca3167a3463a8/ |
| forward propagation | **前向傳播** | 土木工程名詞-測量及圖學 | 正向傳播（電子計算機名詞，指類神經網路）。採測量及圖學的譯名，和「反向傳播」同一領域成對，也和「誤差傳播」（數學、測量學等）一致；「正向傳遞」無官方出處，不採 | — | https://terms.naer.edu.tw/detail/a7b371a254602db89a1c5fcc861e08fc/<br>https://terms.naer.edu.tw/detail/b630b38661e7ad0e545fa9b0e4ee5316/ |
| backward propagation | **反向傳播** | 土木工程名詞-測量及圖學 | 倒傳遞；反向傳播（同一條目）。不採「倒傳遞」：台灣多指類神經網路的倒傳遞，易混淆；「反向傳遞」無官方出處，不採 | — | https://terms.naer.edu.tw/detail/23956da3087aefeee5b662acbc1e6e31/ |
| motion distortion | **運動畸變** | 電機工程名詞 | 樂詞網查無 motion distortion；見查無清單。「運動畸變」為建議（無官方出處）。避免：運動失真（偏大陸影像用語，推測） | — | https://terms.naer.edu.tw/detail/73de6d01dfe9c5e042a4b91937c05427/ |
| deskew / motion compensation | **運動補償** | 電機工程名詞、電子計算機名詞、電子工程名詞 | 動作補償（電子工程）；移動補償（電機工程 global motion compensation）。deskew 無樂詞網條目，意譯為「去畸變」（建議）。**衝突**：採「運動補償」——電機、電子、電子計算機皆收 | — | https://terms.naer.edu.tw/detail/73de6d01dfe9c5e042a4b91937c05427/<br>https://terms.naer.edu.tw/detail/f7658199aa563fc6f5f1de17e582f570/<br>https://terms.naer.edu.tw/detail/87c4c1ff999ccb970ef7779d4827ed30/ |
| tightly coupled | **緊耦合** | 電子計算機名詞、資訊與通訊術語大辭典 | 緊固耦合慣性（tightly coupled inertial，電子／機械／電機工程名詞，語意為導航領域，譯文不通順，不採）。「緊耦合」見於電子計算機、資訊與通訊術語大辭典 | — | https://terms.naer.edu.tw/detail/21690f253ebdacb28feca557b5e52fd1/<br>https://terms.naer.edu.tw/detail/8d34571442ee6315db10de2a49679a88/ |
| loosely coupled | **鬆耦合** | 電子計算機名詞、電子工程名詞、資訊與通訊術語大辭典 | 疏藕合系統（通訊工程，疑為「疏耦合」之誤植，不採） | — | https://terms.naer.edu.tw/detail/1a75172d432eed4a565e75f20725426e/<br>https://terms.naer.edu.tw/detail/c6c9e6129e4ca15c91bc9ad8abd4a8d7/<br>https://terms.naer.edu.tw/detail/c7cd18951cbc668d823e00b1dee12b4b/ |
| degeneration / degenerate | **退化** | 電子計算機名詞、電子工程名詞、機械工程名詞 | 簡併（力學、電機，物理的能階簡併義）；退化性（一般性常見術語）。**衝突**：估計問題採「退化」（數學名詞：退化矩陣） | — | https://terms.naer.edu.tw/detail/70634e17dc3fac9d909889fc318252f9/<br>https://terms.naer.edu.tw/detail/adc780803bb971961bf534de42fbc261/<br>https://terms.naer.edu.tw/detail/d415838ee75ad23be1fa817c4a01a94a/ |
| residual | **殘差** | 數學名詞、統計學名詞 | 殘餘（電子工程）；剩餘（數學名詞）。**衝突**：採「殘差」——統計學、數學名詞 | — | https://terms.naer.edu.tw/detail/529aa49dd28298e8d82e37fb6c659e2b/<br>https://terms.naer.edu.tw/detail/18ca41f2bb66b45e8fe7d1eeb524335a/ |
| outlier | **離群值** | 數學名詞、電子計算機名詞、統計學名詞 | 異常值（一般性常見術語、地理資訊系統）；寬限的（電子工程，financial 義，不用）。**衝突**：採「離群值」——數學、統計、電子計算機 | — | https://terms.naer.edu.tw/detail/be201552407328e43c472ab4e90af2b3/<br>https://terms.naer.edu.tw/detail/4782fdf9e4c2d8a55d76a0270f6a56fa/<br>https://terms.naer.edu.tw/detail/edc8d18bd349563dd7687a7acb164daf/ |
| iteration | **迭代** | 數學名詞、電子工程名詞、統計學名詞 | 疊代（電子計算機、資訊與通訊術語大辭典、兩岸對照名詞-計算機）；迭代；疊代（一般性常見術語）。**衝突**：採「迭代」——數學、電子、統計；黃敬群筆記同。避免：疊代 | iterate 一節：依樂詞網採「迭代」；「疊」＝堆聚，「迭」＝輪流更替，語意不同 → [[it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary)] | https://terms.naer.edu.tw/detail/0773ed91e95975eea914b4b860686b24/<br>https://terms.naer.edu.tw/detail/ddb3f1c5d9497d4d03a8139a8e440173/<br>https://terms.naer.edu.tw/detail/4aa1685f270ae6dd63b73d48caaa5a73/ |
| convergence | **收斂** | 數學名詞、數學名詞-兩岸數學名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/73f5d1078fdbfd82823f17bfa51ff378/<br>https://terms.naer.edu.tw/detail/226574c7245e22375b51e94ef48ec1aa/ |

## 幾何與座標

| English | 中文（採用） | 樂詞網領域 | 其他譯名／說明 | 黃敬群筆記 | 出處 (URL) |
|---|---|---|---|---|---|
| feature point | **特徵點** | 電機工程名詞、電子工程名詞、機械工程名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/c0f0f900a85700153bed9a85e6e55588/<br>https://terms.naer.edu.tw/detail/bebe8c0946db1427c151b429191b9f4a/<br>https://terms.naer.edu.tw/detail/e0e4a618fbbaf23570480d9d64a033c6/ |
| feature extraction | **特徵萃取** | 機械工程名詞、統計學名詞、電機工程名詞 | 特徵抽取（電子計算機）；特徵參數擷取（電子工程）；特徵擷取（ORB，電子／電機）。**衝突**：採「特徵萃取」——機械、統計學、地理資訊系統。避免：特徵提取（偏大陸） | — | https://terms.naer.edu.tw/detail/00f31f26aae9cf734ba803b04b0cd0bb/<br>https://terms.naer.edu.tw/detail/e8f00bc196c9b0732622682c524d5700/<br>https://terms.naer.edu.tw/detail/522d1c99673898587eaeea1d37a64609/ |
| planar point / plane feature | **平面特徵點** | 電子工程名詞、電機工程名詞 | 「plane feature」樂詞網查無；plane＝平面（數學、電子計算機、電子工程）。整詞建議（無官方出處） | — | https://terms.naer.edu.tw/detail/42ff6586de0e472004d2c921ffcd4635/<br>https://terms.naer.edu.tw/detail/c0f0f900a85700153bed9a85e6e55588/ |
| edge point / edge feature | **邊緣特徵（邊緣點）** | 電機工程名詞、電子工程名詞、機械工程名詞 | 「邊緣點」為建議（無官方出處）；edge＝邊緣（電子計算機、生產自動化）；稜；邊（數學名詞，幾何邊，不用） | — | https://terms.naer.edu.tw/detail/3811ca244968697a38d26519cfee8df9/<br>https://terms.naer.edu.tw/detail/09b14a9ce03f7c031c8023e54a363bed/<br>https://terms.naer.edu.tw/detail/18edd496dc4f1aac436a657683577011/ |
| scan matching / scan registration | **掃描比對** | 電機工程名詞、電機工程名詞 | 樂詞網：point cloud registration＝點雲比對（電機工程）／點雲註冊（電子工程）。registration 單詞＝註冊；登記（機械、電子工程）。**衝突**：採「比對」（電機工程）；scan matching 整詞查無，「掃描比對」為建議 | — | https://terms.naer.edu.tw/detail/18a30be3427356bea9c33df6d35af5d3/<br>https://terms.naer.edu.tw/detail/f36d0a604f4585155100e0709316ab46/ |
| extrinsic parameters / extrinsics | **外部參數** | 電機工程名詞 | 樂詞網 extrinsic＝非固有的…（電機工程，物理義），不適用。「外部參數」為建議（無官方出處）；相機領域常見「外參」 | — | https://terms.naer.edu.tw/detail/acc88a6a2b33322eb76751e710e6f6e8/ |
| extrinsic calibration | **外部參數校正** | 電機工程名詞、電子工程名詞 | calibration：校準（數學名詞、測量學、力學名詞）；校正（電子／電機工程、生產自動化）；攝影機校準（電子計算機）。**衝突**：採「校正」（電機、電子工程「相機校正」）；整詞建議 | — | https://terms.naer.edu.tw/detail/154e6164003241e3c85058fcb89b6027/<br>https://terms.naer.edu.tw/detail/8dffef972cb2fbb1dd78020be46941f1/ |
| coordinate frame | **座標系** | 數學名詞、航空太空名詞 | 坐標系（數學、力學）；座標系統（航空太空、測量學、電子計算機）；參考坐標系（電機工程 reference frame）。**衝突**：「坐標／座標」——樂詞網數學、力學用「坐標」，航空太空、電子計算機用「座標」；採「座標系」（工程與日常用字），縮寫為「系」 | — | https://terms.naer.edu.tw/detail/e2ba5872c4ef10515be165c2d4b75853/<br>https://terms.naer.edu.tw/detail/ee73e419dddaf70c0c3a0cbe7301dfdc/ |
| global frame (world frame) | **全域座標系** | 力學名詞、機械工程名詞 | 大域座標系（力學名詞辭典）；大域坐標系（力學名詞）；世界坐標系（電子計算機、地理資訊系統）；大地坐標系（機械工程）。**衝突**：採「全域座標系」為建議；樂詞網用「大域」 | — | https://terms.naer.edu.tw/detail/8085f9ce48c095bbf4af83494c792027/<br>https://terms.naer.edu.tw/detail/85db758f7ccc6e6cf51bd99d8d4eb1a7/ |
| body frame | **機體座標系** | 電機工程名詞、電機工程名詞 | 樂詞網 body frame＝體架／骨架（結構義，不適用）。「機體座標系」為建議（無官方出處）；航空太空領域慣用 | — | https://terms.naer.edu.tw/detail/36adbbe6168c781a44b8d6ae63e955e4/<br>https://terms.naer.edu.tw/detail/badd648de468d33ad8fcf27508481a20/ |
| pose | **位姿** | 電機工程名詞、測量學 | 姿勢（電子計算機、機械工程 pose）；姿態（電機工程 pose estimation、電子工程 head pose）。**衝突**：樂詞網的「姿態」也是 attitude 的譯名，只指朝向；本課的 pose 含位置，所以改採「位姿」（建議，無官方出處），第一次出現時寫「位姿（位置與姿態）」 | — | https://terms.naer.edu.tw/detail/dad2ec3934f5052cfcb0dc5ebdb795f7/<br>https://terms.naer.edu.tw/detail/39dbce0cb6b06d8e72cda0d650da1fd5/ |
| rotation | **旋轉** | 數學名詞、電子計算機名詞 | 轉動；旋轉（力學名詞） | — | https://terms.naer.edu.tw/detail/79a432ff0e90db0884eb679ee571e2f3/<br>https://terms.naer.edu.tw/detail/2547e49619105b1cad4db183b19b1090/ |
| rotation matrix | **旋轉矩陣** | 電機工程名詞、電子工程名詞、機械工程名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/2ff6a2b5dfe6de0878945fed4582128d/<br>https://terms.naer.edu.tw/detail/6afb6556dc9e748597702fdf2b2aa681/<br>https://terms.naer.edu.tw/detail/1eb427e51eb547473f281f8b277231fd/ |
| translation | **平移** | 數學名詞、力學名詞 | 翻譯（電子計算機，語言義，不用） | — | https://terms.naer.edu.tw/detail/d1e964f0e69698c62addbffcae053e4e/<br>https://terms.naer.edu.tw/detail/856daa584fb580afb0c9ef968118ef3f/ |
| velocity | **速度** | 數學名詞、航空太空名詞、力學名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/de783ffb1e13993b323a62c8b4273770/<br>https://terms.naer.edu.tw/detail/a3dcca34db818e9be382045cf61c9e30/<br>https://terms.naer.edu.tw/detail/7f067d07b83839d764121b10784b29c1/ |
| gravity | **重力** | 航空太空名詞、力學名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/b005936c35e8f317ff5917861c709f6a/<br>https://terms.naer.edu.tw/detail/cf2523906eba83d91a831db51c43c429/ |
| skew-symmetric matrix | **斜對稱矩陣** | 電機工程名詞 | 斜對稱方陣（統計學名詞） | — | https://terms.naer.edu.tw/detail/ff9d7a8edaf9e97b426e6634e43c186a/ |
| normal vector | **法向量** | 數學名詞、數學名詞-兩岸中小學教科書名詞 | 法向向量（電機工程） | — | https://terms.naer.edu.tw/detail/d5bfae0d8192b1bf5025ed9a05e711bd/<br>https://terms.naer.edu.tw/detail/80c2847da0f3eb8e4af7f096b6a5edce/ |
| rotation vector（補充） | **旋轉向量** | 電機工程名詞、電子工程名詞 | — | — | https://terms.naer.edu.tw/detail/f2609245bd0525f4eafb6015c169f9d7/<br>https://terms.naer.edu.tw/detail/f6c50773c66a7271d403fb8fa3cb1b2a/ |
| quaternion（補充） | **四元數** | 數學名詞、電子計算機名詞 | — | — | https://terms.naer.edu.tw/detail/50096f5bdeb31926279c08e5ef35ff16/<br>https://terms.naer.edu.tw/detail/903f4a2d0f772ba29fb525280be4c9ab/ |

## 地圖與搜尋

| English | 中文（採用） | 樂詞網領域 | 其他譯名／說明 | 黃敬群筆記 | 出處 (URL) |
|---|---|---|---|---|---|
| k-d tree | **k-d 樹** | 電子計算機名詞、電子計算機名詞 | 樂詞網無單獨 k-d tree 條目；KD tree＝K 維樹（電子計算機名詞）。**衝突**：採「k-d 樹」（延續電子計算機名詞中 k-d 的寫法） | — | https://terms.naer.edu.tw/detail/8a554d794fa50a8ce81a145a522064e6/<br>https://terms.naer.edu.tw/detail/45254628852d17ca1732ed0ea7057af7/ |
| k-nearest neighbors (kNN) | **k 最近鄰** | 電機工程名詞「K 最近鄰」、統計學名詞「k最近鄰」 | 先前寫的「最近鄰搜尋」是自創縮略，已撤回（12-26） |
| incremental k-d tree | **增量 k-d 樹** | 電子計算機名詞 | incremental＝遞增；增量（電子計算機）；增加的（一般性常見術語）。整詞建議（無官方出處）。避免：增量信息（大陸，見兩岸電力學名詞「增量信息」） | information 在電腦科學語境：臺灣「資訊」，大陸「信息」 → [[it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary)] | https://terms.naer.edu.tw/detail/8f8220f7c88e94112e47b51b33d9f08b/ |
| map update | **地圖更新** | 測量學、電機工程名詞 | 整詞樂詞網查無；map＝地圖（測量學、圖書館學）；映射（數學，函數義，不用）；update＝更新（電子、電機工程） | — | https://terms.naer.edu.tw/detail/b21168087a7c041d695c45a76b6b4750/<br>https://terms.naer.edu.tw/detail/b56cf4ce29d699ac1bc40da50a00f626/ |
| loop closure | **迴路封閉** | 電子工程名詞、電機工程名詞 | 環線閉合差（測量學，閉合誤差義）。**衝突**：電子工程「迴路封閉」vs 電機工程「環路閉合」，皆為電路語意，非 SLAM 回環義。採「迴路封閉」；SLAM 慣稱「迴環偵測」未驗證，建議交由使用者定奪 | — | https://terms.naer.edu.tw/detail/14849930c1cfa61c5d7b8f9bfb326403/<br>https://terms.naer.edu.tw/detail/cd57d401f25ff6e28d082c2d00b3e243/ |
| odometry drift | **里程計漂移** | 電子計算機名詞、通訊工程 | 飄移；偏移；偏流（航空太空）；漂移；飄移（生產自動化）。**衝突**：採「漂移」——通訊工程、電子計算機；整詞建議 | — | https://terms.naer.edu.tw/detail/a8b9f682f55f96aeedd995bd8899157a/<br>https://terms.naer.edu.tw/detail/2d98be3df272e6090f9a51358c199648/ |
| solid-state（補充） | **固態** | 電機工程名詞、電子工程名詞 | — | — | https://terms.naer.edu.tw/detail/c6b0229d23f4919e026e6bf75f8be6db/<br>https://terms.naer.edu.tw/detail/3261f94ed4aa15072f408b6a4c77b376/ |

## 數學

| English | 中文（採用） | 樂詞網領域 | 其他譯名／說明 | 黃敬群筆記 | 出處 (URL) |
|---|---|---|---|---|---|
| matrix inversion lemma | **矩陣反轉引理** | 樂詞網查無 | 樂詞網查無；見查無清單 | — | — |
| Jacobian matrix | **賈可比矩陣** | 力學名詞、電子計算機名詞 | Jacobi矩陣（數學名詞）；亞可比矩陣（電機工程）；捷可比矩陣（通訊工程）。**衝突**：五種音譯。採「賈可比矩陣」（力學名詞），數學名詞作「Jacobi矩陣」可於首次出現時並註 | — | https://terms.naer.edu.tw/detail/162821bf2925b12fc5ff993da1bbea49/<br>https://terms.naer.edu.tw/detail/6a02f3aecf6476060143e35e3395f7e9/ |
| linearization | **線性化** | 數學名詞、電子工程名詞、機械工程名詞 | 直線化（電機工程）。**衝突**：採「線性化」——數學、電子、機械 | — | https://terms.naer.edu.tw/detail/d75ac529c5523b5136e74ec39a9841b7/<br>https://terms.naer.edu.tw/detail/da431e612a42d6dc0aeeff6a8a18b2da/<br>https://terms.naer.edu.tw/detail/b1e8d30fde00db63fdd1f1dff3a94b99/ |
| first-order approximation | **一階近似** | 數學名詞、電子計算機名詞 | 整詞樂詞網查無；approximation＝逼近；近似（數學名詞）。「一階近似」為建議 | — | https://terms.naer.edu.tw/detail/f30230230cc355b8aa58be2e277335a5/<br>https://terms.naer.edu.tw/detail/cad102622a7db4e069874714100048c5/ |
| Gauss-Newton method | **高斯－牛頓法** | 統計學名詞 | 無衝突（僅統計學名詞一領域有收） | — | https://terms.naer.edu.tw/detail/e1847654d9e83d8d2ceac8a6bd591d12/ |
| diagonal matrix | **對角矩陣** | 電子工程名詞、統計學名詞、電機工程名詞 | 對角方陣（數學名詞）。**衝突**：採「對角矩陣」——電子、電機、統計、電子計算機 | — | https://terms.naer.edu.tw/detail/6bbbbfbebfc5b2bcba822bd98bb44fb8/<br>https://terms.naer.edu.tw/detail/033eba1bb43019dc33262623dcbda14e/<br>https://terms.naer.edu.tw/detail/bcc924d1ea60ea310ac2a06aeeb222bf/ |
| transpose | **轉置** | 電子計算機名詞、電子工程名詞、數學名詞 | 無衝突（名詞：轉置矩陣） | — | https://terms.naer.edu.tw/detail/500bd679c31fb757a48b52b66305b515/<br>https://terms.naer.edu.tw/detail/c97a77335b6c6dc5c038eb56895f8a2a/<br>https://terms.naer.edu.tw/detail/f680da77a5e72aba91dea76520e6f94c/ |
| inverse matrix | **逆矩陣** | 電子計算機名詞、機械工程名詞、力學名詞 | 反矩陣（電機工程、通訊工程）；逆方陣；反矩陣（數學名詞）。**衝突**：採「逆矩陣」——電子計算機、機械、力學 | — | https://terms.naer.edu.tw/detail/8ed31e1df9a20b9a175d13d37bda970b/<br>https://terms.naer.edu.tw/detail/6e09f046095111c2f913a8d39f715217/<br>https://terms.naer.edu.tw/detail/73045e6ba86716b8967181b514fdd9da/ |
| identity matrix | **單位矩陣** | 電子工程名詞、機械工程名詞、統計學名詞 | 單位方陣；單位矩陣（數學名詞）；恆等矩陣（電子計算機）。**衝突**：採「單位矩陣」 | — | https://terms.naer.edu.tw/detail/b3b009d5e7452d2e86c1d74bbf549383/<br>https://terms.naer.edu.tw/detail/8ce1a0ae15521f8d9ccd1a765f630aa1/<br>https://terms.naer.edu.tw/detail/77370d0f592b4257ad6b3ad32b652c8d/ |
| kinematics | **運動學** | 電機工程名詞、機械工程名詞、力學名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/546406991fa0108125b9b46cd10ecf4d/<br>https://terms.naer.edu.tw/detail/143435f6c0dd436918a3b1ff60742b75/<br>https://terms.naer.edu.tw/detail/60caa895de3537ede9c8c96e596ce728/ |
| kinematic model | **運動學模型** | 電機工程名詞 | 整詞樂詞網查無；建議（無官方出處） | — | https://terms.naer.edu.tw/detail/546406991fa0108125b9b46cd10ecf4d/ |
| discretization | **離散化** | 數學名詞、電機工程名詞、電子計算機名詞 | 空間斷續化（電機工程 spatial discretization，別義） | — | https://terms.naer.edu.tw/detail/4417660e61773cf8861b9e6c3000a53d/<br>https://terms.naer.edu.tw/detail/9cb36f9c7215cc3c199cc5a329c6b928/<br>https://terms.naer.edu.tw/detail/9cd0ad435956a21021d387ae33c28bee/ |
| zero-order hold | **零階保持** | 電子計算機名詞、通訊工程 | 樂詞網作「零階保值」。**衝突**：控制領域常寫「零階保持」未驗證；採樂詞網「零階保值」為宜，hold＝保持（電子計算機）。待使用者定奪 | — | https://terms.naer.edu.tw/detail/3438b3433b5e549776996146df985f15/<br>https://terms.naer.edu.tw/detail/e7fb3c2fc5530ae4b8400864891a6b2f/ |
| manifold | **流形** | 數學名詞、一般性常見術語 | 歧管（機械、電機、電子工程，流體管路義，不用）。**衝突**：採「流形」——數學名詞 | — | https://terms.naer.edu.tw/detail/db960d66961e22b6078c400b4d520912/<br>https://terms.naer.edu.tw/detail/06d8a7a3875e37aaf8f09fe4fb623a1b/ |
| tangent space | **切空間** | 數學名詞、數學名詞-兩岸數學名詞 | 無衝突 | — | https://terms.naer.edu.tw/detail/9e2dbaaddf78efd73774b3055cce66e0/<br>https://terms.naer.edu.tw/detail/221b6007d479da48a10bcee50379caa9/ |
| exponential map | **指數映射** | 電機工程名詞 | 整詞查無；exponential＝指數（電機工程、電子計算機）；mapping＝映射（數學名詞）；建議 | — | https://terms.naer.edu.tw/detail/bcd09799fd00239ab1b0844f9e0490a2/ |
| logarithm map | **對數映射** | 數學名詞 | 整詞查無；logarithm＝對數（數學名詞等多領域）；建議 | — | https://terms.naer.edu.tw/detail/40338a0c9bc84c0475b105e6d6774cd5/ |
| dimension (of the state) | **維度** | 數學名詞 | 維；尺度（電子計算機）；維；度；量度；因次（力學）。**衝突**：狀態維度採「維度」（數學名詞：維[度]、維數）。避免：維數以外的「量綱」僅用於物理量綱 | — | https://terms.naer.edu.tw/detail/9e794f7230ab892d7360bba72637c001/ |
| quadratic cost / cost function | **二次成本函數** | 數學名詞、統計學名詞 | 價值函數（電子工程、電機工程）；quadratic cost 樂詞網查無。**衝突**：採「成本函數」——數學、統計、電子計算機；電機慣用「價值函數」。「二次」為建議 | — | https://terms.naer.edu.tw/detail/ad86d0b4c4ff7441491d4b0faa0ad460/<br>https://terms.naer.edu.tw/detail/cae144b0a95e860fd55d46e85096e65d/ |
| least squares | **最小平方法** | 電機工程名詞、數學名詞 | 最小二乘法（機械工程、土木工程-測量及圖學）。**衝突**：採「最小平方法」——電機工程、數學名詞。避免：最小二乘（大陸常見，樂詞網機械／土木亦收） | — | https://terms.naer.edu.tw/detail/5f9159b4c11b7cca2b0830773db8ba31/<br>https://terms.naer.edu.tw/detail/d24868893ebf793c585bcc8d256c99de/ |
| state vector（補充） | **狀態向量** | 數學名詞、電子工程名詞 | — | — | https://terms.naer.edu.tw/detail/6247e83534638bb9a103bc88db6001c1/<br>https://terms.naer.edu.tw/detail/0f7439b760abbaef141a66a7b63d021b/ |
| state transition matrix（補充） | **狀態轉移矩陣** | 數學名詞 | 轉移矩陣（數學名詞） | — | https://terms.naer.edu.tw/detail/5ea47137221f15b3dded2944e3195d2d/ |
| optimization（補充） | **最佳化** | 數學名詞、航空太空名詞、電子工程名詞 | 優還化；最適化（力學）。避免：優化、最優化（大陸；黃敬群筆記亦列為避免） | optimize 一節：「最佳化」；「優化」與 improve 難區隔，建議用「改善、提升」 → [[it-vocabulary](https://hackmd.io/@sysprog/it-vocabulary)] | https://terms.naer.edu.tw/detail/513736af7f43e89302cf9b09248dcb82/<br>https://terms.naer.edu.tw/detail/daa7e7030effd032b0a044991cb07dae/<br>https://terms.naer.edu.tw/detail/df01da373725dbac83678705e5283b1f/ |

> 欄位說明：標「組合詞」「整詞樂詞網查無」「建議（無官方出處）」的列，「樂詞網領域」與「出處」指組成詞的條目，不是整詞。

## 樂詞網查無

以下整詞在樂詞網（搜尋「中英文名詞」、片語比對，並試過單數與變體，如 odometry／odometer、extrinsic／extrinsic parameter、kd tree／k-d tree、plane feature／planar）皆無對應條目。黃敬群筆記亦未涵蓋。我只找得到組成詞的官方譯名，整詞皆標「建議（無官方出處）」；沒有再去臺灣博碩士論文系統查（該站需瀏覽器互動，本次未試），建議使用者必要時補查。

| English | 建議譯名 | 依據 |
|---|---|---|
| iterated extended Kalman filter | 迭代延伸型卡爾曼濾波器 | 迭代（數學名詞）＋延伸型卡爾曼濾波器（電子工程名詞） |
| error state | 誤差狀態 | 誤差、狀態（航空太空名詞）；樂詞網的 error state＝錯誤狀態語意不同 |
| Kalman gain | 卡爾曼增益 | 僅查到 suboptimal Kalman gain（電機工程，作「卡門」） |
| process noise | 過程雜訊 | 備選：系統雜訊（樂詞網 system noise，通訊工程）；製程雜訊 |
| motion distortion | 運動畸變 | — |
| deskew | 去畸變（運動補償） | — |
| plane feature / planar point | 平面特徵（點） | plane＝平面 |
| edge point | 邊緣點 | edge feature＝邊緣特徵 |
| scan matching / scan registration | 掃描比對 | 點雲比對（電機工程） |
| extrinsic parameters / extrinsics | 外部參數 | 樂詞網 extrinsic 僅有物理義 |
| extrinsic calibration | 外部參數校正 | 相機校正（電子／電機工程） |
| global frame / body frame | 全域座標系／機體座標系 | 樂詞網 body frame＝體架（結構義） |
| incremental k-d tree | 增量 k-d 樹 | incremental＝遞增；增量 |
| matrix inversion lemma | 矩陣反轉引理（又稱 Woodbury 恆等式） | inverse matrix＝逆矩陣；lemma 未查 |
| first-order approximation | 一階近似 | approximation＝近似（數學名詞） |
| exponential map / logarithm map | 指數映射／對數映射 | 指數、對數、映射 |
| quadratic cost | 二次成本函數 | 成本函數 |
| map update | 地圖更新 | — |
| LiDAR-inertial odometry | 光達慣性里程計 | — |
| odometry | 里程計 | visual odometry＝視覺里程計 |
| solid-state / spinning LiDAR | 固態光達／旋轉式光達 | — |
| global-shutter camera | 全域快門相機 | 樂詞網 global shutter＝全面曝光（電子工程），可考慮改用 |
| sensor bias | 零偏／偏差 | bias＝偏差 |

## 保留英文

專有名詞與縮寫保留英文，首次出現附中文全名：

| 保留 | 中文全名 | 說明 |
|---|---|---|
| FAST-LIO | — | 演算法名 |
| LOAM、LOAM-Livox、LINS | — | 演算法／專案名 |
| Livox | — | 廠牌 |
| LiDAR | 光達 | 縮寫保留亦可 |
| IMU | 慣性量測單元 | 樂詞網：電子工程、航空太空、機械工程 |
| MEMS | 微機電系統 | 樂詞網：電子工程名詞 |
| SLAM | 同時定位與地圖建構 | 樂詞網：電子工程名詞 |
| EKF／IEKF | （延伸型）卡爾曼濾波器 | 縮寫保留 |
| MAP | 最大後驗 | 樂詞網：電機、電子工程 |
| UAV | 無人機（無人航空載具） | 樂詞網：電子、電機工程；兩岸對照名詞-航空 |
| k-d tree | k-d 樹 | 資料結構名 |
| Jacobian | 賈可比 | 人名音譯，見上表 |

## 避免（大陸用語）

| 避免 | 改用 | 依據 |
|---|---|---|
| 信息 | 資訊 | 黃敬群筆記：information（電腦科學）臺灣「資訊」、大陸「信息」 |
| 數據（指 data） | 資料 | 黃敬群筆記：data（電腦科學）臺灣「資料」、統計學才用「數據」 |
| 信號 | 訊號 | 黃敬群筆記：signal 臺灣「訊號」 |
| 程序（指 program） | 程式 | 黃敬群筆記：program 臺灣「程式」、大陸「程序」 |
| 優化、最優化 | 最佳化 | 黃敬群筆記；樂詞網 optimization＝最佳化 |
| 疊代 | 迭代 | 黃敬群筆記引樂詞網：iterative＝迭代，「疊」「迭」語意不同 |
| 實時 | 即時 | 黃敬群筆記：real-time 臺灣「即時」，大陸「實時」 |
| 魯棒性 | 穩健性（建議；依領域） | 黃敬群筆記指出 robustness 應依領域翻譯，未給單一譯名；「穩健」為建議（無官方出處） |
| 激光雷達 | 光達 | 樂詞網作光達／雷射雷達；「激光」為大陸用語（非樂詞網條目，依常識判斷） |
| 協方差 | 共變異數 | 樂詞網電機／測量學雖收，但數學名詞、統計學名詞用「共變異數」 |
| 最小二乘 | 最小平方法 | 樂詞網電機工程作最小平方法；機械、土木亦收「最小二乘法」 |
| 噪聲 | 雜訊 | 樂詞網兩岸電力學名詞列「噪聲」；採「雜訊」 |
| 視頻 | 視訊、影片 | 黃敬群筆記 |

## 黃敬群筆記（reference）

- [資訊科技詞彙翻譯 (it-vocabulary)](https://hackmd.io/@sysprog/it-vocabulary)：讀取成功。內容為「臺灣／香港澳門／大陸」用語對照表，涵蓋 video、cache、program、process、optimization、iterate、real-time、function、row／column、operator、hash、data、information、message、signal 等，僅少數與本課程重疊（迭代、最佳化、資訊、訊號、行／列）。其中 iterate 與 optimization 兩節明確引用或呼應樂詞網，與樂詞網無衝突。
- row／column（線性代數）：筆記列為臺灣「列」＝row、「行」＝column（香港／大陸相反）；本課程矩陣用語遵循此。
- [blog.linux.org.tw/~jserv](https://blog.linux.org.tw/~jserv/)：讀取成功（HTTP 200），首頁無與本課程詞彙相關的條目。
- [hackmd.io/@sysprog](https://hackmd.io/@sysprog)：首頁讀取成功，但條目清單由 JavaScript 載入，無法列出其他筆記，因此未找到更多相關筆記；其餘 sysprog 筆記**未讀**。

## 樂詞網使用方式

- 條目頁：`https://terms.naer.edu.tw/detail/<id>/`；每列「出處」即為此格式。
- 搜尋頁要先拿 session cookie：先 `curl -c jar -b jar -L https://terms.naer.edu.tw/`，再查 `https://terms.naer.edu.tw/search/?query_term=<詞>&query_field=title&filter_bool=and&match_type=phrase`；不帶 cookie 的條目頁會轉回首頁。
- 本表資料取自 2026-12-26 以腳本批次查詢搜尋結果（每詞前 3 頁，已去重），再由人工挑選；樂詞網另有「兩岸對照名詞」等類別，含大陸用語，只做為對照，不採用。
