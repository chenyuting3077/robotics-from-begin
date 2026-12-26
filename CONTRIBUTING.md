# 貢獻

講義的 PR 由 CI 的 Check lectures 跑機械檢查（[scripts/check-changed.mjs](scripts/check-changed.mjs)：型別、公式、漏翻、粗體、水平溢出、中文排版、頁面錯誤），只檢查改到的檔案影響得到的頁。

審查講義 PR 時，先讀完下面這些檔案，當作規範的依據；CI 已經檢查的項目不用再審：

- [docs/lecture-guidelines.md](docs/lecture-guidelines.md)：講義製作規範
- [docs/lecture-pipeline.md](docs/lecture-pipeline.md)：寫一講的步驟
- [docs/zh-glossary.md](docs/zh-glossary.md)：中文術語只能用表裡的詞，表裡沒有的就是自創
- `docs/research/<論文>-terms.md`：英文用語與論文說法以論文原文為準
