# 講義版面

## 現在的做法

- 兩欄：左邊文字，右邊一個固定的面板區，捲到哪一節就換成那一節的圖（`src/lib/stage.ts`）。
- 3DGS 第 1 講的面板高度依圖的長寬比 `--ar` 決定（`.panel.snug`），不撐滿視窗；橫的圖不會被塞進直的框而上下留白。
- 右欄預設佔 52%，可以拖曳調整。
- 文字照下面的研究筆記排：講義頁內容最寬 1450px（`--edge`），讓右欄 52% 時左欄剛好約 87 個字元；文字欄上限 66ch，字級跟著左欄寬度在 17–24px 之間縮放（container query），左欄變寬時字變大而不是行變長，每行維持約 87 個字元。行高 1.65，高於 WCAG 建議的 1.5。這條套用在所有講義，包括 MuJoCo 各講。

## 圖要能單獨看懂

不讀說明文字，也要看得出圖在說什麼：
- 圖裡的每種記號（點、圈、線、顏色）都在圖內附圖例，用 `legend()`。
- 可以拖曳的圖，在角落寫明拖了會怎樣，用 `hint()`。
- 每張小圖上方的標題寫結論或角色，例如「What the Camera sees: their splats」，不只寫名稱。
- 圖例不可蓋住資料；放不下就放到圖的下方（例：第 3 節）。
- 只有在「操作後會看到靜態圖看不到的因果」時才加互動，例如第 3 節調 Pixel error 和相機距離、第 6 節換誰在前面。只是轉視角或縮放、看不出新東西的，就畫成靜態圖（例：第 1 節點與 Gaussian 並排）。
- 不放 benchmark 數據圖（例如論文 Table 1 的 PSNR 與 fps）：讀者要先學新名詞，數字只能說服、不能幫助理解。比較就用畫面呈現機制。

## 試過但沒採用

2026-12-21 在 3DGS 第 1 講試過兩種排法，看過實際畫面後都退回兩欄：

1. **單欄，圖夾在段落之間**（像 arXiv HTML 版論文）：寬螢幕上左右留白太多。
2. **每節自己的兩欄**：圖只跟著它那一節，Try it 說明放在滑桿下方，讀這一節時圖固定不動。研究上較有依據（見下），但看過後仍覺得固定右欄比較好。

這兩版的程式在 commit `7bb261d` 到 `3b0f0b8` 之間，被 revert 掉，要重拾可以從那裡拿。

## 研究筆記

- **行長**：讀者偏好每行 45–72 個字元，但一行 95–100 個字元讀得最快，理解程度不變（Dyson & Kipping 1998、Dyson & Haselgrove 2001、Shaikh & Chaparro 2005，見 [Dyson 2004 的回顧](https://gwern.net/doc/design/typography/2004-dyson.pdf)）。
- **空間鄰近原則**：文字和它解釋的圖放在一起，學習效果較好。Ginns (2006) 統合 50 個研究得到 d = 0.85，教材越複雜效果越大；Cenkci & Schroeder (2018) 統合 58 組比較得到 g = 0.63；Beege et al. (2019) 發現距離「中等」最好（[整理](https://doi.org/10.3389/feduc.2019.00086)）。
- **字級**：螢幕上的字從小到約 18pt（約 24px）這段，主觀與客觀的可讀性、理解都持續變好；行距影響不顯著（Rello, Pielot & Marcos, CHI 2016，[簡報](https://www.slideshare.net/slideshow/make-it-big-the-effect-of-font-size-and-line-spacing-on-online-readability-62004998/62004998)）。所以左欄變寬時讓字變大，上限 24px。
- **Scrollytelling**：和一般排法比，理解程度差不多，參與度較高（[CHI '26，N = 454](https://arxiv.org/pdf/2603.04367)）；也有研究發現投影片式的理解較好（[Visual Narrative Flow](https://www.microsoft.com/en-us/research/publication/visual-narrative-flow-exploring-factors-shaping-data-visualization-story-reading-experiences/)），證據不一致。

## 實測

17px Archivo 的平均字元寬約 7.3px。左欄每行的字元數（右欄 52%）：

| 視窗寬度 | 內容最寬 1240px、文字上限 860px（改前） | 內容最寬 1450px、文字上限 66ch（現在） |
|---|---|---|
| 1960px | 543px，約 74 字 | 643px，約 88 字 |
| 1440px | 543px，約 74 字 | 570px，約 78 字 |
| 1100px | 423px，約 58 字 | 423px，約 58 字 |

視窗 1440px 以下時，左欄受限於右欄的 52%，每行字元數低於建議；可以把右欄拖窄。

字級縮放後，把右欄拖到 40% 或 32%，每行仍是 87–88 個字元，字級分別約 22px 和 24px（視窗 1960px）。

用「段落字數 ÷ 行數」估會偏低：段落最後一行短，KaTeX 和粗體的 inline 元素也會讓行數多算；這裡改用欄寬 ÷ 平均字元寬。

## 已知限制

`lecture.css` 沒有任何 `@media`，`body` 最小寬度 960px，手機上無法閱讀。
