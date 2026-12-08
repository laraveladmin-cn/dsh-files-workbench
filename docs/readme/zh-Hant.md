# 工作區檔案工作台 · dsh-files-workbench

**不重畫 DeepSeek Harness 的「檔案」頁，只在它的標題列加兩個圖示：📌 固定、♥ 支援。打開即固定並自動分欄，點擊檔案交給 DSH 原生預覽渲染，再點另一個檔案就在原分頁內替換——樹始終不挪位，Markdown 渲染、程式碼語法高亮、圖片 / PDF / Office 預覽全部沿用宿主能力。**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · **繁體中文** · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## 它解決什麼

原生「檔案」頁點開一個檔案後，檔案樹會退到預覽旁邊，換檔案時目前預覽又被替換；想「樹固定在一欄、預覽在另一欄跟著換」只能手動拖曳，還會被下一次點擊打回原形。

本外掛替原生頁面補上這塊拼圖：

- **原生頁增強，不重畫**：路徑、重新整理、搜尋、VS Code 下拉等原生按鈕一個不少，只在標題列右側多出 **📌 固定**（顯示目前狀態）與 **♥ 關於與支援** 兩個圖示。
- **開啟即固定**：檔案樹分頁一出現就自動點亮圖釘，並把右側欄拆成兩欄——左邊樹、右邊預覽；圖釘狀態依工作階段記憶。
- **原生預覽**：檔案內容交給 DSH 自己的預覽類型渲染（Markdown、程式碼語法高亮、圖片、PDF、Office……），外掛不讀取檔案、不轉換內容、沒有任何寫入權限。
- **原位替換**：同一欄始終只有一個預覽分頁，再點另一個檔案就原地換內容，不會堆出一串分頁，樹保持不動。
- **一鍵定位**：固定狀態下預覽標題列多一個瞄準器按鈕，點一下就把固定樹展開到該檔案、捲動到可見範圍並高亮整列；摺疊的資料夾會逐層展開，預覽其他檔案時高亮會跟著移動；取消固定後按鈕消失。
- **關於與支援**：♥ 開啟內建對話框——外掛說明（工作區檔案工作台）、QQ 群 **391528810**、作者收款碼、外掛版本與 GitHub / Gitee 儲存庫；底部 **外掛詳情 ›** 直達 DSH 外掛管理頁，方便啟用/停用/設定；點二維碼會在 DSH 內放大，不跳瀏覽器。
- **19 種介面語言**：文案隨 DSH 語言即時切換；**無建置、無額外相依**，純 JavaScript。

## 截圖

![紅框標註：原生檔案頁標題列新增固定圖釘與支援按鈕，右欄是 DSH 原生預覽](../images/window.en.png)

> 圖說：① 原生頁標題列新增的兩個圖示（📌 固定 / ♥ 關於與支援）；② 原生「工作區檔案」頁——打開即固定在左欄；③ DeepSeek Harness 原生預覽——點檔案在此欄原位替換。

| 關於與支援 | 二維碼在應用程式內放大 |
| --- | --- |
| ![關於與支援對話框](../images/support.en.png) | ![放大顯示的二維碼](../images/zoom.en.png) |

**開啟流程**

| ① 先開啟右側欄 | ② 再選擇「工作區檔案」 |
| --- | --- |
| ![點工作階段右上角的「開啟右側欄」圖示](../images/open.en.png) | ![在「開始」頁選「工作區檔案」，樹隨即固定並自動分欄](../images/guide.en.png) |

## 安裝

- **外掛市集**：搜尋 `dsh-files-workbench`，安裝並啟用（若市集尚未收錄，用下面的本機安裝）。
- **本機目錄**：DSH 的 **外掛**（Plugins）→ **新增外掛** → 選擇本儲存庫目錄；或由 Agent 執行 `plugin_manager` 的 `install_bundle`，target 填本目錄絕對路徑。
- 安裝後**重新啟動 DSH**（macOS `Cmd+Q` 再開啟）或重新整理頁面（`Cmd+R`），讓新的用戶端 bundle 生效。

解除安裝：從 **外掛** 清單移除本外掛，或執行 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 打開右側欄，點欄頂的「+」，在引導頁點 **固定檔案樹**。
2. 檔案樹開啟的同時圖釘自動點亮，右側欄分成兩欄（右欄若已兩欄或空間不足，則依宿主規則放置並保持固定）。
3. 點樹裡的檔案 → 右欄以 DSH 原生預覽開啟。
4. 再點另一個檔案 → 預覽在原分頁內替換，樹保持固定。
5. 固定狀態下預覽標題列有瞄準器按鈕：點它，檔案樹會展開到目前預覽的檔案，捲動到可見範圍並高亮整列（摺疊的資料夾逐層展開）。
6. 想交還給宿主：點標題上的圖釘取消固定，之後點檔案恢復原生行為；想恢復固定再點一次圖釘。
7. 回饋、贊助或取得二維碼：點標題列的 ♥。

## 與原生「檔案」頁的關係

- **不替換頁面，只做增強**：外掛沒有自己的頁面類型、沒有自繪預覽器，也沒有自己的檔案讀取邏輯。
- 唯一的視覺新增是原生檔案頁標題列右側的兩個圖示；固定／取消固定只是版面編排，取消後完全交還宿主。
- 不接管其它分頁、不讀寫其它外掛的 DOM、不改變宿主權限與工作區邊界。

## 怎麼實作的（給想改的人）

- 透過 `ctx.slots.inject('sidebar.right.tab.files.actions', …)` 把兩個按鈕注入原生檔案頁標題列——這個 slot 由原生 files 套件在 `FilesBody` 中宣告，並依工作階段提供 `absolutePath`。
- 固定狀態只存在 `localStorage`（依工作階段／sessionId），預設不固定；圖示以 `aria-pressed` 表達狀態。
- 點檔案時外掛不攔原生行為：等宿主把檔案分頁開啟後，用 `ctx.sidebarRight.openTabs` 快照找到它，再以 `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` 放進固定欄，並關閉宿主剛開的那份（放在 `setTimeout` 中，避免在同一次通知裡改動版面導致當機）。
- 拆欄用 `ctx.sidebarRight.split()`，再用 `openTabs` 差集清理新欄的種子分頁；宿主最多兩欄，空間不足時外掛放棄拆欄、交還原生放置。
- 全程只用宿主公開 API（`slot` 注入、`openResource` / `split` / `close` / `openTabs` / `mounted`），不讀取檔案內容，不依賴 `remote.workspaceFiles`。

## 文件

- [文件索引](../README.md)：所有需求、實作與發布文件的入口
- [需求文件](../需求文档.md) · [實作紀錄](../实现记录.md)：行為約定、驗收標準與實測紀錄
- [多語言 README](en.md) · [外掛詳情頁](../DETAIL.zh-Hant.md) · [简体中文](../DETAIL.zh.md) · [變更紀錄](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## 加入討論

QQ 群：**391528810**，掃碼加入；有問題、建議，或者只是想聊聊 DSH 外掛都歡迎。

[![LaravelAdmin QQ 群二維碼](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## 支持專案

如果「工作區檔案工作台」幫到了你，可以請作者喝杯咖啡。贊助完全出於自願，不影響開源授權、功能與更新。

| 支付寶 | 微信支付 |
| --- | --- |
| [![支付寶收款碼](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![微信支付收款碼](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

外掛內也有同一個入口：檔案頁標題列的 ♥ →「關於與支援」，版本、QQ 群二維碼與收款碼都在裡面；二維碼點一下會在 DSH 內放大，不跳瀏覽器。

## License

MIT © 2026 zhangshiping
