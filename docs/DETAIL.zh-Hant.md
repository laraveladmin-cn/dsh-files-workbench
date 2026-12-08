<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · **繁體中文** · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![左側固定檔案樹，右側用 DSH 原生預覽開啟檔案](images/window.zh.png)

**工作區檔案工作台** 在 DeepSeek Harness 右側邊欄放一個常駐的「工作區檔案」樹分頁：打開它就自動點亮圖釘，並把右側邊欄分成兩欄；點樹裡的檔案交給 DSH 自己的檔案預覽打開（Markdown 渲染、程式碼高亮、圖片、PDF、Office 都支援），再點另一個檔案時預覽在原分頁內替換。樹始終不挪位，外掛不自己畫預覽器，每個工作階段最多兩欄。

## 功能

- **固定檔案樹**：把原生工作區目錄樹做成頁面分頁，點檔案、點預覽都不會替換樹。
- **打開即固定**：分頁一出現就點亮圖釘並分欄；圖釘狀態依工作階段記憶。
- **原生預覽**：檔案內容由 DeepSeek Harness 原生預覽類型轉譯，Markdown、程式碼高亮、圖片、PDF、Office 都能用，外掛不讀取、不轉換檔案。
- **原位更新**：每個欄只有一個預覽分頁，換檔案時替換內容，不會堆出一串分頁。
- **關於與支援**：樹分頁標籤列的 ♥ 顯示 QQ 群、贊助二維碼、外掛版本與 GitHub / Gitee 儲存庫；二維碼在 DSH 內放大，不跳瀏覽器。
- **跟隨介面語言**：19 種介面語言，含阿拉伯語 RTL 方向。

## 使用

1. 打開右側邊欄，點欄頂的「+」；引導頁出現 **固定檔案樹** 卡片。
2. 點它：分頁開啟、圖釘自動點亮、右側邊欄分成兩欄。
3. 點樹裡的檔案 → 右邊的 DSH 原生預覽打開檔案。
4. 再點另一個檔案 → 預覽在原分頁內替換，樹保持固定。
5. 點標題上的圖釘取消固定；再點一次（或重新打開外掛分頁）恢復。♥ 打開「關於與支援」。

## 安全與隱私

- 唯讀：外掛沒有任何寫入能力，也不修改宿主檔案權限。
- 外掛完全不讀取工作區檔案：只把檔案位址交給宿主原生預覽，由宿主沿用原有的工作區與權限檢查。
- 不蒐集、不上傳任何資料；固定狀態、預覽欄記憶與對話框狀態只存在本機 `localStorage`。

## 相容性

- 需要 DSH `>= 0.2.2-rc.5`。
- 只用宿主公開的右側邊欄 API；不替換宿主介面，不干擾其它外掛。

## 加入討論

QQ 群：**391528810**，掃碼加入。

[![LaravelAdmin QQ 群二維碼](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

版本 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README 的「支持專案」一節有作者收款碼；樹分頁標籤列的 ♥ 在 DSH 內打開同一個對話框，二維碼可在應用程式內放大。
