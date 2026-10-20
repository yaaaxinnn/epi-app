# Epi_Yaxin 測試

給 Claude 用的回歸測試（jsdom＋Playwright Chromium）。測試會讀 `/home/claude/index.html`，要在 `/home/claude` 執行。

```bash
# epi-app 在 /home/claude/epi-app；epi-data 唯讀 clone 在 /home/claude/epi-data（nbtest 與 lshot 素材要用，fetch --depth 200）
cp tests/*.js tests/runall.sh /home/claude/ && cp index.html /home/claude/index.html
cd /home/claude && npm i jsdom playwright fake-indexeddb marked@12.0.2 dompurify@3.1.6 katex@0.16.9
./runall.sh            # 每支印出「通過 N/N」或 ✓ 全部合格
# 實機測試的 server 目錄
mkdir -p serve/templates && cp epi-app/index.html serve/ && cp epi-app/templates/notebook.html serve/templates/
git -C epi-data show f25a554:library/epm7110/causal-prep.html > serve/causal-prep.html
(cd serve && python3 -m http.server 8766 & echo $! > /tmp/hs.pid)   # 結束時 kill $(cat /tmp/hs.pid)，不要 pkill -f
node lshot.js; node nshot.js; node kshot.js   # 要 server
node nbtest.js; node rshot.js; node xshot.js  # 不用 server
```
截圖輸出位置用環境變數 `OUT=/某個資料夾/` 指定。

- `lshot.js` 是 Library 兩台裝置實測，需要另外開 http.server（/home/claude/serve/，放 index.html 與 causal-prep.html；測試圖片會自動產生），見交接文件。
- `rshot.js` 是 1.1 的 Chromium 截圖檢查（Review 開關、Notes 酒紅 ●、使用說明表格不超寬），單獨跑 `node rshot.js`。
- `nshot.js` 是 1.2 的筆記頁實機（兩台裝置）：app 裡「＋ 空白筆記頁」→ 頁面裡加卡片 → 同步 → 另一台還原 → 重新上傳同檔名不掉資料。和 lshot 一樣開 http.server（/home/claude/serve/ 要有 index.html 與 templates/notebook.html），CDN 的 marked／dompurify／katex 從 node_modules 供應（`npm i marked@12.0.2 dompurify@3.1.6 katex@0.16.9`）。
- `nbtest.js` 是筆記頁模板本身的實機測試（電腦拖曳、手機長按選單、移到…與位置、摘要、seed.moves、用 epi-data 上的 causal-prep 資料讀一次），不用開 server；會讀 `/home/claude/epi-data`（唯讀）。
- `kshot.js` 是 1.5 的 Library 網頁連結實機（電腦、手機）：表單 🔗附件、卡片上的 🔗 小標籤、點了開新分頁；和 lshot 一樣開 http.server。
- 最新一支版本測試是 `t37.js`（1.5），會讀 repo 的 `templates/notebook.html`。
- Chromium 用預裝的，不要跑 `playwright install`。
