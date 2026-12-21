# 講義版面規範

適用於沒有固定右欄的講義（目前是 3DGS 第 1 講，`src/lectures/overview/`）。MuJoCo 各講仍用固定右欄，還沒套用。

## 規則

| 視窗寬度 | 排法 |
|---|---|
| ≥ 1440px | 每節分兩欄：左邊文字，右邊是圖和它的 Try it 說明（最寬 900px），讀這一節時圖固定不動 |
| 901–1439px | 單欄，圖排在該節文字之後，和文字同寬 |
| ≤ 900px | 單欄，橫的圖改用較高的比例 `--arn` |

- 文字欄寬 `--measure: 66ch`，實際每行約 87 個字元。
- 圖的高度由內容的長寬比 `--ar` 決定，不撐滿視窗高度。偏直的圖（`narrow`）最寬 620px。
- 每張圖的說明開頭是「Try it.」，不加「Figure N」編號，避免和內文提到的論文「Fig. 2」混淆。
- 頂部流程列只在讀到用得上它的那一節時才出現，並標出正在讀的方塊。

## 為什麼

**行長取每行 85–90 個字元。** 螢幕閱讀的研究裡，讀者偏好每行 45–72 個字元；但一行 95–100 個字元讀得最快，理解程度不變（Dyson & Kipping 1998、Dyson & Haselgrove 2001、Shaikh & Chaparro 2005，見 [Dyson 2004 的回顧](https://gwern.net/doc/design/typography/2004-dyson.pdf)）。這裡取兩者之間。

**圖放在它解釋的文字旁邊（空間鄰近原則）。** 把文字和圖放在一起，學習效果明顯較好：Ginns (2006) 統合 50 個研究，d = 0.85，教材越複雜效果越大；Cenkci & Schroeder (2018) 統合 58 組比較，g = 0.63（[Beege et al. 2019 的整理](https://doi.org/10.3389/feduc.2019.00086)）。3DGS 屬於複雜教材。同一篇也發現圖和文字的距離「中等」時遷移效果最好，所以兩欄之間留 48px，不貼在一起。Try it 說明放在滑桿正下方，同樣是為了不讓讀者在說明和操作之間來回找。

**捲動時圖固定在旁邊。** 這種 scrollytelling 版面和一般排法比，理解程度差不多，但參與度較高（[CHI '26 隱私政策研究，N = 454](https://arxiv.org/pdf/2603.04367)）。也有研究發現投影片式排版的理解比捲動式好（[Visual Narrative Flow](https://www.microsoft.com/en-us/research/publication/visual-narrative-flow-exploring-factors-shaping-data-visualization-story-reading-experiences/)），所以這部分的證據不一致。

## 實測

17px Archivo 的平均字元寬是 7.36px（用本講內文量）。

| `--measure` | 欄寬 | 每行字元 |
|---|---|---|
| 64ch | 623px | 約 85 |
| 66ch | 643px | 約 87 |
| 80ch | 779px | 約 106 |

用「段落字數 ÷ 行數」來估會低估：段落最後一行很短，KaTeX 和粗體的 inline 元素也會讓行數多算。
