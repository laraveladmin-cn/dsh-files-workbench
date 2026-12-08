# 工作區檔案工作台 · dsh-files-workbench

**DeepSeek Harness 右側邊欄外掛：釘選一個「工作區檔案」目錄樹分頁，檔案內容只在旁邊的「程式碼預覽」分頁裡切換，不會把檔案樹整頁替換掉；點標題上的圖釘還能一鍵分欄，樹和預覽並排常駐。**

<!--LANG_SWITCH--> [简体中文](../README.md) · **繁體中文** · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![工作區檔案樹與程式碼預覽分欄](../images/window.zh.png)

## 它解決什麼

DSH 原生的「檔案」頁確實會開啟**一個新的預覽分頁**，但在預覽分頁裡的樹點檔案時，會用新檔案**原位替換目前預覽分頁**；而且沒有「把樹固定住、旁邊一直開著一個預覽」的版面。想對照原始碼、連續翻閱幾個檔案時，分頁會被反覆替換，或者越開越多。

本外掛只做兩件事：

- **工作區檔案**：一個頁面分頁，直接呈現原生工作區目錄樹（延遲載入、圖示、依工作階段定位全部沿用宿主能力）。
- **程式碼預覽**：一個頁面分頁，以唯讀方式顯示文字。點樹裡的檔案時只更新這個預覽分頁的內容，檔案樹分頁永遠留在原處。

想要並排檢視？點檔案樹分頁標題左側的**圖釘**：外掛會自動分割右側邊欄，另一邊放空白預覽，之後點檔案都在那一欄裡預覽。

| 引導頁入口 | 分欄效果 |
| --- | --- |
| ![右側邊欄引導頁裡的兩張卡片](../images/guide.zh.png) | ![樹與預覽並排](../images/split.zh.png) |

## 功能

- **固定檔案樹**：樹是一個真正的頁面分頁，點檔案、點預覽、點其它分頁都不會替換它。
- **原位預覽**：再點一個檔案，預覽分頁會在同一位置換內容，不會堆疊出一串預覽分頁。
- **圖釘分欄**：一鍵自動拆出第二欄並放入空白預覽；取消釘選後預覽仍留在那一欄，繼續沿用。
- **唯讀安全**：不做寫入、重新命名、刪除；讀取走宿主 `workspaceFiles` 能力，唯讀、不越界。
- **19 種介面語言**：文案隨 DSH 語言切換，包含簡體中文、繁體中文、英文、日文、韓文、德文、法文、西班牙文、葡萄牙文、俄文、義大利文、荷蘭文、波蘭文、土耳其文、印尼文、越南文、泰文、印地文、阿拉伯文（RTL 方向正確）。
- **無建置、無額外相依套件**：純 JavaScript，`client.js` 直接由宿主載入。

## 安裝

- **外掛市集**：搜尋 `dsh-files-workbench`，安裝並啟用（若市集尚未收錄，用下面的本機安裝）。
- **本機目錄**：DSH 的 **外掛**（Plugins）→ **新增外掛** → 選擇本儲存庫目錄；或由 Agent 執行 `plugin_manager` 的 `install_bundle`，target 填本目錄絕對路徑。
- 安裝後**重新啟動 DSH**（macOS `Cmd+Q` 再開啟）或重新整理頁面（`Cmd+R`），讓新的用戶端 bundle 生效。

解除安裝：在**外掛**清單中移除本外掛，或使用 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 開啟右側邊欄，點欄頂的「+」（或空白欄的引導頁）。
2. 引導頁裡出現 **工作區檔案**、**程式碼預覽** 兩張卡片；點「工作區檔案」開啟目錄樹。
3. 點樹裡的檔案 → 「程式碼預覽」分頁開啟並顯示內容；再點其它檔案，同一分頁原位更新，檔案樹分頁仍在。
4. 想並排：點檔案樹分頁標題左側的圖釘；右側邊欄自動拆成兩欄，各放樹與空白預覽，之後點檔案都在預覽那一欄顯示。
5. 取消釘選：再點一次圖釘；預覽留在原欄，後續點選繼續沿用它。

## 怎麼實作的（給想改的人）

- 兩個分頁類型透過宿主公開的 `ctx.sidebarRightTabs.register()` 註冊成 **page 類型**（不認領資源位址），入口是右側邊欄「+」的引導卡片。
- 樹不是重畫的：頁面裡 `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`，直接沿用原生檔案樹工廠，只接管「點檔案」的回呼。
- 預覽用 `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` 唯讀讀取（宿主能力，結果帶 `ok/error` 信封），逐行呈現為純文字；非 UTF-8、超限、越界等錯誤依錯誤碼提示。
- 分欄、分頁、工作階段綁定全部走宿主公開 API（`openTab` / `split` / `close` / `openTabs` / `mounted`），不替換宿主介面、不讀寫其它外掛的 DOM。
- 釘選狀態依工作階段存在 `localStorage`；分頁的導覽參數宿主不持久化，所以重新啟動後預覽回到空白，再點一次檔案即可。

## 相容性

- 需要 DSH `>= 0.2.2-rc.5`（目前版本基線）。
- 只在 DSH Web / 桌面端的右側邊欄運作；不改動左側邊欄、對話區和檔案讀寫權限。

## 文件

- [文件索引](../README.md)
- [需求文件 v0.5](../需求文档.md)：使用者故事、功能需求 FR-01…FR-07、驗收標準 AC-01…AC-18、待驗證風險、骨架程式碼。
- [實作紀錄](../实现记录.md)：實作與需求的逐條對應、靜態/端對端/真實 UI 驗證過程（M1–M8）。
- 外掛詳情頁（19 種語言）：[簡體中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · 其它語言見 `docs/DETAIL.<locale>.md`
- 多語言 README：[English](en.md) 等 18 份譯文

## 已知限制

- 唯讀、純文字：不編輯/儲存/新建/刪除，無語法高亮，不預覽圖片與二進位檔。
- 分欄是 DSH 原生能力：**每個工作階段最多兩欄**，分割閾值和欄寬沿用宿主規則，外掛不做自己的寬度拖曳。
- 釘選狀態依工作階段記住，但預覽目前檔案不跨重新啟動還原（宿主不持久化分頁導覽參數）。
- 宿主不提供「關閉本欄其它分頁」的 API，釘選操作只清理本外掛自己的預覽分頁，不動其它原生分頁。

## 加入討論

有問題、建議，或者只是想聊聊 DSH 外掛？歡迎加入 LaravelAdmin QQ 群：**391528810**。

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ 群二維碼"></a>

## 支持專案

如果「工作區檔案工作台」幫到了你，可以請作者喝杯咖啡。贊助完全出於自願，**不影響開源授權、功能與更新**，也不會解鎖任何特權。

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="支付寶收款碼"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="微信支付收款碼"></a>
</p>

> 外掛內也有同一個入口：檔案樹分頁標題列上的 ♥ 按鈕 →「關於與支援」。

## License

[MIT](../LICENSE) © 2026 zhangshiping
