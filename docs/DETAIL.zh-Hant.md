<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · **繁體中文** · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![原生「工作區檔案」頁標題列只多一個工作區目錄樹圖示，點開是「釘選 / 捐贈與支援 / 預覽方式」選單，右欄是 DSH 原生預覽的兩個檔案分頁](images/window.en.png)

**工作區檔案工作台** 不是另一個檔案瀏覽器：它增強 DeepSeek Harness 自帶的「工作區檔案」頁。外掛只在該頁標題列右側加**一個**「工作區目錄樹」圖示——點開是「釘選／取消釘選、捐贈與支援、預覽方式」選單；打開樹時圖釘自動點亮並把右側欄分成兩欄，點檔案交給 DSH 原生預覽。預設像編輯器一樣每個檔案開一個新預覽分頁，一鍵即可切回單一分頁原位替換。路徑、重新整理、搜尋、VS Code 下拉等原生按鈕一個不少。

## 功能

- **原生頁增強**：不替換、不重畫「工作區檔案」頁，只注入一個入口圖示及其選單。
- **開啟即固定**：樹分頁出現時自動點亮圖釘並分欄（樹在左、預覽在右），圖釘狀態依工作階段記憶。
- **原生預覽**：Markdown 渲染、程式碼語法高亮、圖片 / PDF / Office 預覽全部用宿主原生能力；外掛不讀取檔案、不轉換內容。
- **預設新分頁（編輯器式）**：每個檔案都開一個新預覽分頁，已開的保留；點已開啟的檔案只會聚焦。拆欄的宿主預設頁只由第一個預覽接管。
- **原位替換可選**：點圖示選單裡的預覽方式一行切到「原位預覽」，即回到單一分頁替換；該模式下 ⌘/Ctrl 點擊仍會新開分頁。預覽方式依工作階段記憶。
- **一鍵定位**：固定狀態下預覽標題列有瞄準器按鈕，點擊後固定樹展開到該檔案、捲動到可見並高亮整列；收合的資料夾會逐級展開，取消固定後按鈕消失。
- **捐贈與支援**：圖示選單裡的第二項「捐贈與支援」開啟對話框，頂部說明當前外掛，含 QQ 群、支付寶 / 微信收款碼、外掛版本與 GitHub / Gitee 儲存庫；底部 **外掛詳情 ›** 直達 DSH 外掛管理頁，可啟用/停用或設定；二維碼在 DSH 內放大，不跳瀏覽器。
- **19 種介面語言**：跟隨 DSH 語言切換，含阿拉伯語 RTL；無建置、無額外相依。

## 使用

1. 打開右側欄，點「+」，在引導頁選擇 **固定檔案樹**。
2. 圖釘自動點亮、右側欄分成兩欄（右欄若已兩欄或空間不足，依宿主規則放置）。
3. 點樹裡的檔案 → 右欄以 DSH 原生預覽開啟（預設新增預覽分頁）。
4. 再點另一個檔案 → 再新增一個分頁，之前打開的保留；點已開啟的檔案只會聚焦。想恢復單一分頁原位替換：點標題列的**工作區目錄樹圖示**，在選單裡點「預覽方式」一行切到「原位預覽」（該模式下 ⌘/Ctrl 點擊仍會新開分頁）。
5. 固定狀態下點預覽標題列的瞄準器按鈕，固定樹會展開到該檔案並高亮整列（收合的資料夾逐級展開）。
6. 在圖示選單裡取消勾選「釘選目錄樹」交還原生行為；想恢復再勾選一次。選單第二項「捐贈與支援」開啟回饋對話框。

## 安全與隱私

- 唯讀：外掛沒有任何寫入能力，也不修改宿主檔案權限。
- 外掛完全不讀取工作區檔案內容：只把檔案位址交給原生預覽，由宿主沿用原有的工作區與權限檢查。
- 不蒐集、不上傳資料；固定狀態與預覽欄記憶只存在本機 `localStorage`。

## 相容性

- 需要 DSH `>= 0.2.2-rc.5`。
- 只用宿主公開的右側欄 API；不替換宿主 UI，不干擾其它外掛。

## 加入討論

QQ 群：**391528810**，掃碼加入。

[![LaravelAdmin QQ 群二維碼](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

版本 0.8.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README 的「支持專案」一節有作者收款碼；檔案頁標題列圖示選單裡的「捐贈與支援」在 DSH 內開啟同一個對話框，二維碼可在應用程式內放大；對話框底部的「外掛詳情 ›」會跳到 DSH 外掛管理裡本外掛的頁面，方便隨時啟用/停用或設定。
