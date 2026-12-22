<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · **繁體中文** · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![預覽截圖：左側固定目錄樹，右側 DSH 原生程式碼預覽，預設每個檔案一個分頁](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② 目錄樹選單 | ③ 選取內容後右鍵 |
| --- | --- |
| ![預覽截圖：選單包含固定、新分頁/原位預覽、顯示隱藏檔案、七個功能開關與關於與支援](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![預覽截圖：選取程式碼後右鍵，選單三項「複製選取內容 / 貼到新對話 / 貼到最近對話」](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ 引用進入對話輸入框 | ⑤ 超限檔案分段預覽 |
| --- | --- |
| ![預覽截圖：程式碼引用以膠囊出現在對話輸入框，只填草稿不自動送出](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![預覽截圖：超限檔案分段預覽，每段只讀 256 KiB，可上一段 / 下一段 / 跳到位元組 / 複製本段](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**工作區檔案工作台** 不是另一個檔案瀏覽器：它增強 DeepSeek Harness 自帶的「工作區檔案」頁。外掛只在該頁標題列加上**一個**工作區目錄樹圖示，其選單有五項：固定、新分頁預覽、原位預覽、顯示隱藏檔案/資料夾與關於與支援（兩項預覽方式僅在固定後出現）。打開樹時圖釘點亮、右側欄分成兩欄，點擊檔案交給 DSH 原生預覽。預設像編輯器一樣每個檔案開一個新預覽分頁，一鍵即可切回單一分頁原位替換。路徑、重新整理、搜尋與 VS Code 選單全都不動。

## 功能

- **JSON 預覽（摺疊與 JSON5，預設開啟）**：`.json`/`.jsonc`/`.json5` 預設顯示可摺疊 JSON 樹（根展開、嵌套摺疊、全部展開/摺疊）；可切換原始碼檢視查看 JSON5 語法高亮；嚴格 `.json` 失敗時按 JSON5 重新解析；支援搜尋、選取入對話與自動刷新；選單可回退宿主預覽。
- **設定檔高亮（預設開啟）**：`.env.example`、`.env.local`、`.env.production` 等 `.env.*` 範本與 `.gitignore` / `.gitignore.example` 預設顯示唯讀語法高亮（註解、鍵、`=`、值、引號、`export`；註解、否定 `!`、目錄 `/`、glob、跳脫字元）；`.env` 仍走宿主原生預覽，`config.example` 等未知 `.example` 保持純文字；選單裡的「設定檔高亮」開關可回退純文字。
- **檔案管理（預設開啟）**：工作區檔案樹的檔案/目錄右鍵選單新增「在檔案中尋找…」「在檔案中取代…」（目錄）與「重新命名…」「刪除…」（檔案/目錄）。尋找會遞迴所選目錄並預設略過常見相依/建置目錄與 `.gitignore`（可切換顯示被忽略與隱藏項目），支援大小寫/全字/正規表示式與包含排除 glob，結果依檔案分組並可點擊跳到預覽行；取代先預覽影響範圍、逐檔案版本守衛並保留換行/BOM；刪除預設移至系統垃圾桶，不可用時才要求勾選確認後永久刪除；重新命名/刪除後同步開啟中的預覽分頁。選單中的「檔案管理」開關可整體關閉。
- **程式碼摺疊預覽（預設開啟）**：JS/TS/JSX/TSX、Python、Java、C/C++、Go、Rust、PHP、Blade 模板（`.blade.php`/`.blade`）、CSS/SCSS/Sass/Less、HTML/HTM/XHTML、YAML、SQL、XML、Vue 等程式碼檔案會在原有預覽標籤直接帶摺疊/展開；HTML 的網頁渲染預覽仍可在「開啟方式」中切回；Blade 支援 `@if`、`@foreach`、`@section` 等區塊指令摺疊。可從選單的「程式碼摺疊預覽」開關關閉。
- **原生頁增強**：不替換、不重畫「工作區檔案」頁，只注入一個入口圖示及其選單；固定列顯示「固定」，右側附「已固定 / 未固定」狀態。
- **開啟即固定**：樹分頁出現時圖釘點亮並分欄（樹在左、預覽在右）；圖釘狀態依工作階段記憶，手動取消固定後不會被悄悄重新啟用。
- **原生預覽**：Markdown 渲染、程式碼語法高亮、圖片 / PDF / Office 全部用宿主自己的預覽類型；外掛從不讀取或轉換檔案內容。
- **預設新分頁（編輯器式）**：每個點擊的檔案都開一個新預覽分頁並保留已開分頁；點已開啟的檔案只聚焦它。宿主植入的預設頁只被第一個預覽接管。
- **需要時才原位替換**：在圖示選單裡選擇**原位預覽**，即回到單一預覽分頁替換內容的行為（兩列彼此獨立、勾選表示目前模式，僅固定時有意義）；該模式下 ⌘/Ctrl 點擊仍會開新分頁。模式依工作階段記憶。
- **重新載入後依然可用**：重新整理或重新啟動後，宿主會還原兩欄，而外掛記憶是空的；外掛會採用頁面上已畫出的預覽欄（只讀取頁面結構，絕不碰宿主版面儲存），因此點擊仍落在該欄，若兩欄被合併則再次拆欄。
- **對話連結直達預覽欄**：固定狀態下，從 AI 對話等宿主入口開啟檔案連結（含行號定位）時，檔案直接在右側預覽欄開啟，不會先在檔案樹欄閃一下再被搬走；若只有一欄，外掛會先拆欄，再把檔案直接開在新欄裡。聊天裡的網頁連結（HTTP/HTTPS，宿主以瀏覽器分頁開啟）也落在右側預覽欄，不會蓋住左側固定樹。
- **顯示隱藏檔案/資料夾**：選單裡勾選後，檔案樹立即把 `.git`、`.trae`、`.DS_Store` 這類以點開頭的隱藏檔案與目錄一併列出，取消勾選立即隱藏；這份選擇和宿主搜尋列裡的眼睛按鈕是同一份（依工作區記憶），重新整理/重新啟動後仍然保持，選單勾選狀態與宿主開關永遠一致。
- **一鍵定位**：固定狀態下，預覽標題列提供瞄準器按鈕；點擊後把固定樹展開到該檔案、捲動到可見位置並高亮整列。摺疊的資料夾會逐層展開，取消固定後按鈕消失。
- **選取文字操作**：在預覽裡選取文字後按右鍵，選單是「複製選取內容」「貼到新對話」「貼到最近對話」一級三項、沒有子選單（只填草稿、不自動傳送）；程式碼與純文字預覽帶精確行列，Markdown、PDF 與 Office 預覽引用檔案路徑（PDF/Office 另帶頁碼），不編造行列；超限檔案的**分段預覽**只取正文、不含行號邊欄，硬切續行之間不插假換行。**Excel / CSV / TSV** 畫在畫布上沒有 DOM 選取區：先在表格選取儲存格、按 **⌘/Ctrl+C** 複製，再從標題列動作群組把複製的範圍以 `tsv` 圍欄引用貼進對話；沒有新複製時只引用檔案路徑。HTML（隔離 iframe）與圖片仍只提供「僅路徑」引用，而預設 HTML 預覽無法把選取帶進對話；網頁場景建議安裝社群外掛 **`dsh-builtin-browser`**（`dsh plugin --profile desktop add dsh-builtin-browser`），本機 `.html` 檔可切「開啟方式 › 程式碼/純文字」取得精確引用。
- **關於與支援**：圖示選單的最後一項開啟對話框，說明它屬於哪個外掛，並附上 QQ 群、支付寶 / 微信收款碼、外掛版本與 GitHub / Gitee 儲存庫；底部 **外掛詳情 ›** 會在 DSH 外掛管理面板中開啟本 bundle 的頁面，可啟用、停用或設定；二維碼會在 DSH 內按比例放大，不會開啟瀏覽器。
- **19 種介面語言**：跟隨 DSH 語言，含由右至左書寫的阿拉伯語；發布物是單一 `dist/client.js`——無建置步驟、無額外執行期相依。

## 安裝

- **外掛市集**：在 DSH 的外掛市集搜尋 `dsh-files-workbench`，然後在外掛清單中啟用。
- **CLI**：`dsh plugin --profile <profile> add dsh-files-workbench`（任何 profile 皆可；執行後請重新啟動 DSH）。
- **本機資料夾**：DSH → Plugins → 新增外掛 → 選擇此儲存庫；或讓 Agent 以 `plugin_manager` 的 `install_bundle` 指向此資料夾。
- 安裝或升級後請重新啟動 DSH（macOS 按 `Cmd+Q` 後重新開啟）或重新整理（`Cmd+R`），以便載入新的用戶端 bundle。

## 使用

1. 開啟右側欄，點 **+**，在引導頁選擇原生 **工作區檔案** 卡片（本外掛不新增自己的卡片）。
2. 圖釘自動點亮，右側欄分成兩欄（若已有兩欄或空間不足，依宿主的放置規則處理）。
3. 點樹裡的檔案 → 以 DSH 原生預覽開啟（預設新增預覽分頁）。
4. 再點另一個檔案 → 再新增一個分頁，先前分頁保留；點已開啟的檔案只聚焦它。想恢復單一分頁原位替換：開啟**工作區目錄樹圖示**選單，選擇**原位預覽**（該模式下 ⌘/Ctrl 點擊仍會開新分頁）。想改回，選擇**新分頁預覽**。
5. 固定狀態下，點預覽標題列的瞄準器按鈕，即可把固定樹展開到該檔案並高亮整列（摺疊的資料夾逐層展開）。
6. 想讓隱藏檔案也出現：打開「工作區目錄樹圖示」選單，勾選「顯示隱藏檔案/資料夾」，樹立即列出以點開頭的隱藏檔案與目錄；取消勾選即恢復過濾。
7. 在選單裡選擇**固定**（右側顯示「已固定」）把控制權交還宿主；再選一次即可恢復固定。選單最後一項 **關於與支援** 開啟意見回饋對話框。

## 安全與隱私

- 唯讀：外掛沒有任何寫入能力，也不修改宿主檔案權限。
- 從不讀取檔案內容：只把檔案位址交給原生預覽，工作區與權限檢查仍由宿主執行。
- 不收集、不上傳任何資料；圖釘狀態與預覽模式記憶只存在本機 `localStorage`。

## 相容性

- 需要 DSH `>= 0.2.2-rc.5`。
- **平台**：在 DSH 能執行的 macOS、Windows 與 Linux 上皆可運作。本外掛是純用戶端 JavaScript：沒有原生模組、沒有作業系統特定程式碼，也沒有額外執行期相依（快速鍵：macOS 為 ⌘，Windows 與 Linux 為 Ctrl）。
- 只用公開的右側欄 API；不替換宿主 UI，也不干擾其它外掛。

## 加入討論

QQ 群：**391528810**，掃碼加入。

版本 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README 的「支持專案」一節有作者收款碼；檔案頁標題列圖示選單裡的「關於與支援」在 DSH 內開啟同一個對話框，二維碼可在該處放大；對話框底部的「外掛詳情 ›」會跳到 DSH 外掛管理裡本外掛的頁面，可隨時啟用、停用或設定。

## 支持

| 關於與支援 | 二維碼在應用程式內放大 |
| --- | --- |
| ![關於與支援對話框](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![放大顯示的二維碼](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![LaravelAdmin QQ 群二維碼](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| 支付寶 | 微信支付 |
| --- | --- |
| [![支付寶收款碼](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![微信支付收款碼](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
