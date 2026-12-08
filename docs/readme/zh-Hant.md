# 工作區檔案工作台 · dsh-files-workbench

**DeepSeek Harness 右側邊欄外掛：一個固定常駐的「工作區檔案」樹分頁。打開它就會自動點亮圖釘、把右側邊欄分成兩欄，點樹裡的檔案由 DeepSeek Harness 自己的檔案預覽打開——Markdown 渲染、程式碼高亮、圖片 / PDF / Office 預覽都用宿主原生能力；再點另一個檔案，預覽在原分頁內替換，樹始終不挪位。**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · **繁體中文** · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![左側固定檔案樹，右側用 DSH 原生預覽開啟程式碼檔案](../images/window.zh.png)

## 它解決什麼

DSH 原生的「檔案」頁點開一個檔案後，檔案樹會退到預覽旁邊、並在換檔案時被替換掉；想「樹一直固定、預覽在另一欄跟著換」並不順手。

本外掛只做一件事，但把這件事做完整：

- **「工作區檔案」頁面分頁**：直接渲染原生工作區目錄樹（延遲載入、圖示、依工作階段定位全部沿用宿主能力）。
- **打開即固定**：分頁一出現就自動點亮標題上的圖釘，並把右側邊欄拆成兩欄——左邊樹、右邊留給預覽。
- **點選即預覽**：點樹裡的檔案，交給 DSH 原生檔案預覽打開（Markdown、程式碼高亮、圖片、PDF、Office 等都支援），**不自己畫預覽器**。
- **原位替換**：再點另一個檔案，原生預覽分頁原地換內容，不會堆出一串分頁，樹也不動。

| 引導頁入口 | 關於與支援 |
| --- | --- |
| ![右側邊欄引導頁裡的「固定檔案樹」卡片](../images/guide.zh.png) | ![關於與支援對話框：QQ 群、贊助二維碼、版本與儲存庫](../images/support.zh.png) |

## 功能

- **固定檔案樹**：樹是一個真正的頁面分頁，點檔案、點預覽、點其它分頁都不會替換它。
- **自動固定 + 自動分欄**：打開分頁即點亮圖釘並拆欄；圖釘狀態依工作階段記憶，重新打開工作階段會恢復分欄。
- **原生預覽**：檔案內容交給 DSH 自己的預覽類型，支援 Markdown 渲染、程式碼語法高亮、圖片 / PDF / Office 等；外掛不讀取檔案、不碰寫入權限。
- **原位更新**：同一欄裡始終只有一個預覽分頁，換檔案時替換內容。
- **關於與支援**：樹分頁標籤列的 ♥ 打開對話框，含 QQ 群、贊助二維碼、外掛版本與 GitHub / Gitee 儲存庫位址；二維碼點一下在 DSH 內放大檢視，不跳瀏覽器。
- **19 種介面語言**：文案隨 DSH 語言切換，含簡體中文、繁體中文、英文、日文、韓文、德文、法文、西班牙文、葡萄牙文、俄文、義大利文、荷蘭文、波蘭文、土耳其文、印尼文、越南文、泰文、印地文、阿拉伯文（RTL 方向正確）。
- **無建置、無額外相依套件**：純 JavaScript，`client.js` 直接由宿主載入。

## 安裝

- **外掛市集**：搜尋 `dsh-files-workbench`，安裝並啟用（若市集尚未收錄，用下面的本機安裝）。
- **本機目錄**：DSH 的 **外掛**（Plugins）→ **新增外掛** → 選擇本儲存庫目錄；或由 Agent 執行 `plugin_manager` 的 `install_bundle`，target 填本目錄絕對路徑。
- 安裝後**重新啟動 DSH**（macOS `Cmd+Q` 再打開）或重新整理頁面（`Cmd+R`）讓新的用戶端 bundle 生效。

解除安裝：**外掛**清單裡移除本外掛，或 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 打開右側邊欄，點欄頂的「+」。
2. 引導頁裡點 **固定檔案樹**：分頁打開的同時圖釘自動點亮，右側邊欄分成兩欄。
3. 點樹裡的檔案 → 右邊用 DSH 原生預覽打開（Markdown 渲染、程式碼高亮等）。
4. 再點另一個檔案 → 預覽在原分頁內替換，樹保持固定。
5. 取消固定：點標題上的圖釘；想恢復再點一次（或重新打開外掛分頁）。
6. 需要回饋或贊助：點樹分頁標籤列的 ♥。

## 怎麼實作的（給想改的人）

- 分頁類型透過宿主公開的 `ctx.sidebarRightTabs.register()` 註冊成 **page 類型**（不認領資源位址），入口是右側邊欄「+」的引導卡片。
- 樹不是重畫的：頁面裡 `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`，直接沿用原生檔案樹工廠，只接管「點檔案」的回呼。
- 預覽也不是重畫的：回呼裡把 `dsh-resource://file/...` 位址交給 `ctx.sidebarRight.openResource()`，由原生預覽類型渲染；預覽分頁用 `replaceTab` 原位替換。
- 自動固定：分頁掛載時 `ctx.sidebarRight.split()` 拆欄，並用 `openTabs` 快照記下新欄的種子分頁；之後點檔案時自然落到那一欄。
- 分欄、分頁、工作階段綁定全部走宿主公開 API（`openResource` / `split` / `close` / `openTabs` / `mounted`），不替換宿主介面、不讀寫其它外掛的 DOM、不直接讀取檔案內容。
- 固定狀態與預覽欄記憶依工作階段存在 `localStorage`；分頁的導覽參數宿主不持久化，所以重新啟動後預覽是空的，再點一次檔案即可。

## 相容性

- 需要 DSH `>= 0.2.2-rc.5`（目前版本基線）。
- 只在 DSH Web / 桌面端的右側邊欄運作；不改動左側邊欄、對話區和檔案讀寫權限。

## 文件

- [文件索引](../README.md)
- [需求文件 v0.7](../需求文档.md)：使用者故事、功能需求 FR-01…FR-09、驗收標準 AC-01…AC-22、待驗證風險、骨架程式碼。
- [實作紀錄 v1.6](../实现记录.md)：實作與需求的逐條對應、靜態/端對端/真實 UI 驗證過程（M1–M9）。
- 外掛詳情頁（19 種語言）：[简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · 其它語言見 `docs/DETAIL.<locale>.md`
- 多語言 README：[English](en.md) 等 18 份譯文

## 已知限制

- 唯讀：外掛不提供編輯/儲存/新建/刪除；能預覽哪些檔案類型由 DSH 原生預覽決定。
- 分欄是 DSH 原生能力：**每個工作階段最多兩欄**，拆分閾值和欄寬沿用宿主規則，外掛不做自己的寬度拖曳。
- 固定狀態依工作階段記憶，但預覽目前檔案不跨重新啟動還原（宿主不持久化分頁導覽參數）。
- 從舊版（0.3.x，自帶「程式碼預覽」分頁）升級時，舊的預覽分頁會被自動關閉一次。

## 加入討論

有問題、建議，或者只是想聊聊 DSH 外掛？歡迎加入 LaravelAdmin QQ 群：**391528810**。

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ 群二維碼"></a>

## 支持專案

如果「工作區檔案工作台」幫到了你，可以請作者喝杯咖啡。贊助完全出於自願，**不影響開源授權、功能與更新**，也不會解鎖任何特權。

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="支付寶收款碼"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="微信支付收款碼"></a>
</p>

> 外掛內也有同一個入口：樹分頁標籤列的 ♥ 按鈕 →「關於與支援」，版本、GitHub / Gitee 儲存庫都列在裡面；二維碼點一下會在 DSH 內放大顯示。

## License

[MIT](../LICENSE) © 2026 zhangshiping
