<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · **繁體中文** · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![兩個分頁：工作區檔案樹與程式碼預覽](images/split.zh.png)

**工作區檔案工作台** 在 DSH 右側邊欄釘選一個「工作區檔案」目錄樹分頁，檔案內容放在旁邊的「程式碼預覽」分頁裡。點選目錄樹中的檔案只會更新預覽內容，檔案樹永遠不會被取代；點選標題上的圖釘會自動分欄，樹和預覽並排常駐。唯讀、無額外相依套件，支援 19 種介面語言。

## 功能

- **固定檔案樹**：以分頁形式呈現的原生工作區目錄樹，點選檔案不會替換它。
- **原位預覽**：連續點選多個檔案，同一預覽分頁原位更新，不會越開越多。
- **圖釘分欄**：一鍵拆出第二欄並放入空白預覽；取消釘選後預覽留在原欄繼續沿用。
- **唯讀安全**：不寫入檔案、不重新命名、不刪除；讀取走宿主 `workspaceFiles` 能力，限定在工作區內。
- **跟隨介面語言**：19 種介面語言文案；阿拉伯文等 RTL 語言依從右到左排版。

## 使用

1. 開啟右側邊欄，點選頂部的「+」；引導頁裡會出現「工作區檔案」「程式碼預覽」兩張卡片。
2. 點選「工作區檔案」開啟目錄樹，點選任意檔案即可在預覽分頁中檢視。
3. 想並排：點選檔案樹分頁標題左側的圖釘，右側邊欄會自動分欄，之後點選檔案都在預覽欄開啟。

## 安全與隱私

- 唯讀：外掛不提供任何寫入能力，也不修改宿主檔案權限。
- 讀取使用綁定工作階段的宿主能力，不讀取工作區以外的檔案內容。
- 不蒐集、不上傳任何內容；釘選狀態只存在本機 `localStorage`。

## 相容性

- 需要 DSH `>= 0.2.2-rc.5`。
- 僅使用宿主公開的右側邊欄 API，不替換宿主介面，不影響其它外掛。

## 交流與支援

交流 QQ 群：**391528810**（回饋與討論）。

[![LaravelAdmin QQ 群二維碼](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

如果這個外掛幫到了你，README 的「支持專案」一節有作者的贊助二維碼；外掛檔案樹分頁標題列的 ♥ 按鈕也會開啟同樣的資訊。
