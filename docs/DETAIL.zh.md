<!--LANG_SWITCH-->
**简体中文** · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![预览截图：左侧固定目录树，右侧 DSH 原生代码预览，默认每个文件一个标签](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.zh.webp)

| ② 「工作区树」菜单 | ③ 选中内容后右键 |
| --- | --- |
| ![预览截图：菜单包含固定、新标签/原位预览、显示隐藏文件、十七个功能开关、关闭所有标签与关于与支持](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.zh.webp) | ![预览截图：选中代码后右键，菜单三项「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.zh.webp) |

| ④ 引用进入对话输入框 | ⑤ 超限文件分段预览 |
| --- | --- |
| ![预览截图：代码引用以胶囊出现在会话输入框，只填草稿不自动发送](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.zh.webp) | ![预览截图：分段预览每段只读 256 KiB，可上一段 / 下一段 / 跳转字节 / 复制本段](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.zh.webp) |

**工作区文件工作台**不是一个新的文件浏览器：它增强 DeepSeek Harness 自带的「工作区文件」页。插件只在该页标题栏右侧加**一个**「工作区树」图标——点开是「固定 / 新标签预览 / 原位预览 / 显示隐藏文件 / 十七个功能开关、关闭所有标签 / 关于与支持」菜单（预览方式两项仅在固定后出现）；打开树时图钉自动点亮并把右侧栏分成两栏，点文件交给 DSH 原生预览渲染；默认像编辑器一样每个文件一个新标签，也可以一键切回单标签原位替换。路径、刷新、搜索、VS Code 下拉等原生按钮一个不少。

## 功能

- **JSON 预览（折叠与 JSON5，默认开）**：`.json`/`.jsonc`/`.json5` 默认显示可折叠 JSON 树（根展开、嵌套折叠、全部展开/折叠）；「工作区树」菜单有全局「自动换行」开关（默认开、持久化），统一切换 JSON 树/源码与代码折叠预览等可换行预览；预览标题栏的「自动换行」按钮仍可按标签页单独切换。树视图里过长的键、值和注释会在栏内折行完整显示，关闭后回到单行横向滚动；「全部展开 / 全部折叠」按当前视图实际状态禁用（已全部展开后禁用展开、已全部折叠后禁用折叠，无折叠内容时两者禁用并说明）；可切源码视图查看 JSON5 语法高亮；源码视图共用代码预览的 CodeMirror 行号旁折叠图标，可按当前视图全部折叠/展开，并提供只读「格式化显示 / 显示原文」处理未格式化或单行 JSON（不写回文件）；支持搜索、选中入对话、自动刷新与错误行列回退，菜单可回退宿主预览。
- **预览内编辑与保存（0.36.0，进入编辑态才可写）**：代码折叠/纯文本/配置高亮/JSON 原文等预览的工具栏新增「编辑」；**Markdown 渲染预览为纯预览，已移除「编辑」按钮**（0.37.0 用户要求）；编辑 Markdown 请切「打开方式 → 代码 / 纯文本」，此时自动显示**左编辑、右实时 Markdown 预览**（50/50）；工具栏「预览」按钮可隐藏/恢复右侧预览（关闭后编辑器占满全宽），右侧内容有 16/20px 留白，编辑与预览双向平滑滚动同步；进入后用 CodeMirror 输入、粘贴、选中、撤销/重做，空白/新建文件也可编辑。支持保存按钮与 ⌘/Ctrl+S；第 16 个全局开关「自动保存」默认开启并持久化，关闭后只能手动保存；**自动保存按钮不在单个预览的编辑工具栏，只在「工作区树」菜单里**。有未保存修改时对应文件页签标题前显示状态点，保存/放弃后消失。有 dirty、保存中、已保存、失败和 stale 冲突反馈，失败/冲突保留本地草稿且不覆盖磁盘，可复制草稿或重新加载磁盘版本；关闭/替换标签与刷新保护未保存修改。1 MiB 编辑上限，保留 UTF-8 BOM 与主 LF/CRLF/CR 风格，仅经既有受控文件写路径（`replaceIfVersion`）写回；只读会话/越界/符号链接/二进制由现有围栏拒绝，不新增 Host 路由、不走 shell。PDF/Office/Excel/图片等仍只读；Markdown 渲染视图已直接支持「编辑」源码（阅读态继续用宿主 Markdown 渲染，编辑态是纯文本 CodeMirror）；宿主「打开方式→代码」的通用 Code 视图也有编辑入口并可被 IDE 模式直接打开；HTML 仍可经「打开方式→纯文本」编辑原文。第 17 个开关「IDE 模式（打开即可编辑）」默认关闭：开启后重新打开**代码/源码/纯文本视图**会直接进入编辑态，**Markdown 渲染视图与 JSON 树仍保持预览**（点「编辑」或切到代码/源码再编辑）；点「完成」返回只读阅读视图；超过 1 MiB/二进制自动回退只读。19 语言；详见 [DOC-34](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/需求-31-文档预览编辑与保存.md)。
- **配置文件高亮（默认开）**：`.env.example`、`.env.local`、`.env.production` 等 `.env.*` 模板与 `.gitignore` / `.gitignore.example` 默认显示只读语法高亮（注释、键、`=`、值、引号、`export`；注释、否定 `!`、目录 `/`、glob、转义）；`.dockerignore` 等常见忽略规则文件与 `.gitattributes` 属性语义词法也已支持；高亮正文沿用 DSH 原生代码字体/行高和主题配色，`.env.*` 的 dotenv token 色与宿主 `.env` 对齐；`.env` 仍走宿主原生预览，`config.example` 等未知 `.example` 保持纯文本；菜单里的「配置文件高亮」开关可回退纯文本。
- **文件管理（默认开）**：工作区文件树的文件/目录右键菜单新增「在文件中查找…」「在文件中替换…」（目录）与「重命名…」「删除…」（文件/目录）。空项目根或树空白区右键打开同一套共享目录菜单，宿主已有的「在 Finder 中显示」「复制文件夹路径」与「新建文件」「新建文件夹」一起可达（根目录不显示不可用的重命名/删除/剪切/复制）。查找递归所选目录并默认跳过常见依赖/构建目录与 `.gitignore`（可切换显示被忽略与隐藏项），支持大小写/全词/正则与包含排除 glob，结果按文件分组并可点击跳到预览行；替换先预览影响范围、逐文件版本守卫并保留换行/BOM；删除默认移到系统废纸篓，不可用才要求勾选确认后永久删除；目录右键还提供「新建文件」「新建文件夹」（名称校验、工作区围栏、不覆盖，新文件自动打开预览）；重命名/删除后同步打开中的预览标签。**文件树支持单选/多选**：普通单击仍打开/展开并只选中该项，⌘/Ctrl+单击切换多选（macOS Ctrl+单击仍为系统右键），Shift+单击按可见行连选，⌘/Ctrl+A 全选可见项，空白/Esc 清除；多选右键提供**剪切 N 项 / 复制 N 项 / 删除 N 项**（去重、排除根与被选中目录包含的子项，单次上限 100；部分失败保留剪贴板）。文件/目录菜单还支持窗口内**剪切 / 复制 / 粘贴**（同 Session、⌘/Ctrl+C/X/V、多条目内存剪贴板；冲突自动编号、不覆盖，剪切项浅色标出且整批成功才清空；批量删除任一项废纸篓不可用时不擅自永久删除、需勾选确认后继续），以及在 DSH 桌面版把系统文件/文件夹拖到目录行、空目录或根空白导入副本（保留源、递归目录/隐藏项、不跟随符号链接、逐项报告失败；Web 无桌面桥时明确提示）。工作区文件/目录加入对话使用 **DSH 原生原子引用**：文件图标+文件名、目录为文件夹图标+`文件夹名/`（旧宿主缺少 `addReferences` 时回退 `File:` / `Directory:` quote）；多选右键时插件自己的会话行隐藏，宿主原生文件「添加到对话」仍只作用于被右键的单文件。**已固定分栏时**，右侧栏内的外部拖动由插件接管：不出现宿主全窗「拖动到此处即可添加」遮罩、不加入对话；文件树与预览保持清晰（右侧栏临时高于宿主遮罩），预览等非树区只提示「请拖到文件夹上」，拖到对话主区域时才恢复宿主对话拖入与遮罩，且遮罩插画、标题和说明自动居中到剩余对话区，不会被抬起的右侧栏盖住。剪贴板不是系统文件剪贴板；关闭菜单里的「文件管理」开关会同时移除右键/快捷键/选择/拖拽监听并清空剪贴板。**双击文件树页顶部的路径**（或预览头部可见路径）可直接复制完整绝对路径并提示「已复制路径 / 复制路径失败」；沿用既有「复制路径按钮」开关，关闭后不拦截双击、恢复原生文本选择。
- **代码折叠预览（默认开）**：JS/TS/JSX/TSX、Python、Java、C/C++、Go、Rust、PHP、Blade 模板（`.blade.php`/`.blade`）、CSS/SCSS/Sass/Less、HTML/HTM/XHTML、YAML、SQL、XML（含 `.iml`/`.csproj`/`.pom` 等 XML 变体）、Vue 等代码文件在原有预览标签里直接带折叠/展开；HTML 的网页渲染预览仍可在「打开方式」中切回；Blade 支持 `@if`、`@foreach`、`@section` 等块指令折叠；**`.sh`/`.bash`/`.zsh`** 以及 **`.gitmodules`/`.gitconfig`** 在宿主原生预览标签中获得 shell / Git config 语法高亮与折叠（复用宿主工具栏）；**Dockerfile/Containerfile**（`Dockerfile`、`Dockerfile.*`、`Containerfile`、`Containerfile.*`）在宿主原生 `text` 预览内获得 Dockerfile 语法高亮（保留原生工具栏；不含折叠）；**nginx 配置**（`nginx.conf`、`*.nginx.conf`、`.docker/nginx/**` 等路径 `.conf`）在宿主原生 `text` 预览中恢复 nginx 语法高亮与 `{}` 块折叠（复用宿主工具栏；`conf` 后缀路径判定，普通 `.conf` 仍用宿主 INI `CodeBlock` 视图）；**`.git/config`、`.git/config.worktree`、`.git/worktrees/*/config` 等路径与无后缀 `gitconfig`** 在宿主原生 `text` 预览内获得 Git config 语法高亮（复用宿主工具栏；与 Dockerfile 共享 plain-body 阴影；该路径不含 `[section]` 折叠，普通 `config` 不误高亮）；**无扩展名/`.sample` shebang hook 脚本**（如 `.githooks/post-commit`）在宿主原生 `text` 预览内通过共享 plain-body 阴影获得 shell 语法高亮与 `if/for/while/case/函数` 折叠（保留原生工具栏；宿主「打开方式」仍显示为宿主纯文本；`#!/usr/bin/env php` 等非 shell 解释器保持纯文本；见上游提案-07）。**含 `<?php` 开标签的非 `.php` / 无扩展名文件**（如 `.php_cs`）也在宿主原生 `text` 预览内获得 PHP 高亮与折叠（只认文件开头的开标签，正文中提及不误判）。菜单里的「代码折叠预览」开关可一键回退宿主原生预览。
- **原生页增强**：不替换、不重画「工作区文件」页，只注入一个入口图标及其菜单；固定行稳定显示「固定」，右侧附带「已固定 / 未固定」状态。
- **打开即固定**：树标签出现时自动点亮图钉并分栏（树在左、预览在右），图钉状态按会话记忆，手动取消固定后不会被自动重开。
- **原生预览**：Markdown 渲染、代码高亮、图片 / PDF / Office 预览全部用宿主原生能力；普通预览不由插件读取或转换，唯一例外是下面的超限分段兜底。
- **超限文件分段预览**：单行超过 2 MB 的文本（压缩 JSON、单行 SQL/CSV、base64 等）在原生预览里会显示「单页内容超过 2 MB 上限，无法读取」；此时空态的「打开」控件右侧同排多一个 **分段预览** 按钮，点击后用独立分段标签替换失败标签，每次只读 256 KiB、最多 2,000 个显示行，超长单行硬切成多个显示行；可上一段 / 下一段 / 跳转字节 / 从头重读 / 复制本段，不把整个文件读进内存。入口与宿主空态的「打开」按钮同高、同圆角并左右并排，亮/暗主题自动适配；普通文件仍完全交给宿主原生预览。
- **预览内容搜索**：预览打开时按 **⌘F**（Windows / Linux 用 **Ctrl+F**；被宿主占用时用 **Ctrl+Shift+F**）呼出查找条：输入即查并显示「3 / 17」计数，**Enter / ⇧Enter**（或 **F3 / ⇧F3**）循环跳到下一处并高亮，**Aa** 切换大小写，**Esc** 关闭。预览标题栏复制图标旁有 **搜索** 图标、超限文件的分段预览控制行有 **搜索** 按钮，快捷键不可用时点它同样可用。代码、纯文本、Markdown、PDF/Office（仅已加载页）、超限分段文件都支持；Excel/HTML/图片不支持，CSV/TSV/HTML 可切「打开方式 › 代码/纯文本」后再搜。超限大文件会后台全文扫描并显示进度、可取消，命中最多保留 5,000 条，不把整个文件读进内存。
- **默认新标签（编辑器式）**：每个文件开一个新预览标签，已开的保留；点已打开的文件只聚焦。拆栏的宿主默认页只被第一个预览接管。
- **原位替换可选**：菜单里的「原位预览」一行可切回单标签替换（两项独立、勾选即当前方式；固定后才有意义），该方式下 ⌘/Ctrl 点击仍会新开标签。预览方式按会话记住。
- **刷新后依旧生效**：重载或重启后宿主会恢复两栏，插件先采用页面上已经画出的预览栏（不读写宿主布局存储），点击文件照样进入该栏；两栏被合并时重新拆栏。
- **对话链接直达预览栏**：固定后从 AI 对话等宿主入口点文件链接（含行号定位）时，文件直接在右侧预览栏打开，不会先在文件树栏闪一下再被搬走；没有分栏时会先拆栏再直接落入预览栏。聊天里的网页链接（HTTP/HTTPS，宿主以浏览器标签打开）也落在右侧预览栏，不会盖住左侧固定树。
- **显示隐藏文件/目录**：菜单里勾选后，文件树立即把 `.git`、`.trae`、`.DS_Store` 这类以点开头的隐藏文件与目录一并列出，取消勾选立即隐藏；这份选择和宿主搜索栏里的眼睛按钮是同一份（按工作区记忆），刷新/重启后保持，菜单勾选态与宿主开关永远一致。
- **一键定位**：固定态下预览标题栏有瞄准器按钮，点击后固定树展开到该文件、滚动到可见并高亮整行；折叠的目录会逐级展开，取消固定后按钮消失。
- **选中代码操作 / 粘贴到对话**：预览里选中文字后右键，菜单有「复制选中内容」「粘贴到新会话」「粘贴到最近会话」（一级三项，无子菜单）；添加时把文件路径 + 选中行列起止 + 代码写进目标会话输入框（不自动发送）并切到该会话。预览标题栏最左侧的「复制路径」聚合为一个操作组（一级三项：复制路径 / 粘贴到新会话 / 粘贴到最近会话）。 在工作区文件树里右键文件或目录也可以直接「粘贴到新会话 / 粘贴到最近会话」（引用 `File:` / `Directory:` + 绝对路径）。Markdown 渲染预览、PDF 与 Office 预览、以及超限文件的**分段预览**里的选中文字也支持同样三项（引用带文件路径、PDF/Office 另带页码，不编造源码行列；分段预览只取正文、不含行号）。**Excel / CSV / TSV** 画在 canvas 上没有 DOM 选区：先在表格里选中单元格或区域并按 **⌘/Ctrl+C** 复制，再点操作组的「粘贴到新会话 / 粘贴到最近会话」，引用会带上文件路径与 `tsv` 围栏的表格文本；没复制时会提示并只引用路径。图片 / 二进制预览仍只有「仅路径」引用。
- **文件/目录右键粘贴到对话**：在工作区文件树里右键一个文件或目录，菜单末尾有 **粘贴到新会话 / 粘贴到最近会话** 两行——文件写 `File: <绝对路径>`、目录写 `Directory: <绝对路径>`（目录名带 `/`），只填目标会话草稿、不自动发送并切到该会话；与预览选区、预览操作组共用「粘贴到对话」开关。
- **跨会话关闭所有标签**：菜单里新增「关闭所有标签」，先统计当前 DSH 窗口内所有会话/标签，再按类型清理；默认勾选文件/网页/树/引导页/改动审查，保留当前会话的树，只关其它会话的树（可取消保留）。含终端休眠会话默认全关，活会话后台关闭、休眠会话逐个短暂激活后恢复原会话；引导页先关、终端最后关。唯一停靠引导页默认受宿主保护，可勾选「强制关闭唯一引导页」先临时打开工作区文件标签再关闭；会话列表每行有「查看」，点一下切到该会话并关闭对话框。
- **右键关闭当前分栏所有标签**：右侧栏标签右键菜单在宿主「关闭 / 关闭其它标签页」后新增「关闭所有」，只关闭右键所在分栏的全部标签（含锚点），不关另一分栏、浮窗或其它会话；菜单里第十个开关「关闭所有（右键菜单）」默认开，关闭后右键项立即消失。
- **网页预览建议装 `dsh-builtin-browser`**：HTML 预览由宿主用 sandbox 隔离子 iframe 渲染，插件读不到里面的选区；浏览网页并引用选区，推荐安装社区插件 **`dsh-builtin-browser`**（`dsh plugin --profile desktop add dsh-builtin-browser`，Web profile 把 `desktop` 换成 `web`），它提供侧栏浏览器并支持划选网页内容加入对话。本插件不依赖它；本地 `.html` 文件可切「打开方式 › 代码/纯文本」后用精确行号引用。
- **代码跳转**：在原生预览里按住 **⌘**（Windows / Linux 用 **Ctrl**）点击函数名、类名或方法名，跳到它的定义——同文件滚动定位，跨文件按当前预览方式打开（**新标签预览**新开标签 / **原位预览**替换当前标签）并定位；**⇧ + 点击**始终另开标签保留当前文件；预览标题栏的 **← / →** 回到跳转前的位置；多个定义会弹出选择列表。插件不内置语言服务器，能否跳转取决于 profile 是否装了对应 LSP。
- **软链接文件预览**：工作区里指向真实文件的软链接（如 `docker-compose.yml -> .docker/docker-compose-local.yml`、`server/.env -> ../.env`）在打开前自动解析目标路径，交给 DSH 原生预览渲染，不再出现"无法预览"；悬空链接会提示目标不存在。预览标题与复制路径显示目标真实路径。
- **预览功能开关**：「工作区树」菜单里可分别关闭「复制路径按钮 / 定位图标 / 代码点击跳转 / 选中右键菜单 / 粘贴到对话 / 打开软链接目标 / 分段预览超限文件 / 预览搜索 / 预览自动刷新 / 关闭所有（右键菜单）/ 代码折叠预览 / JSON 预览（折叠与 JSON5）/ 自动换行 / 配置文件高亮 / 文件管理 / 自动保存 / IDE 模式（打开即可编辑）」十七个开关（IDE 模式默认关闭，其余默认开启，全局保存）：关掉「选中右键菜单」后预览里右键恢复宿主默认菜单，关掉「粘贴到对话」后预览右键只剩「复制选中内容」、头部组只剩「复制路径」、文件/目录右键去掉两行粘贴项，关掉「分段预览超限文件」后超限空态不再出现分段按钮、普通打开回到宿主原生预览；关掉「预览搜索」后头部搜索图标与分段控制行按钮一并消失、快捷键失效、搜索条与高亮全部清理；关掉「代码折叠预览」后支持的文件回到宿主原生代码/HTML 预览并注销折叠渲染器；关掉「配置文件高亮」后 `.env.*` 模板与 `.gitignore` 回到宿主纯文本预览。DSH 后续原生提供同类能力、或其它插件已有同名功能时，关掉插件这一份即可避免重复按钮或双重响应。
- **关于与支持**：菜单最后一项打开对话框，顶部说明当前插件，含 QQ 群、支付宝 / 微信收款码、插件版本与 GitHub / Gitee 仓库；底部 **插件详情 ›** 直达 DSH 插件管理页，可启用/停用或配置；二维码按原图比例在 DSH 内放大，不跳浏览器。
- **0.35.0 新增**：外部文件拖入右栏「开始」/预览窗口直接只读打开原位置文件（不复制/不进树/不加入对话）；`composer.lock` 现与 composer.json 一样使用 JSON 预览（树/折叠/搜索）；`.txt` 文本行号 + requirements/constraints 家族、robots、CMakeLists、conanfile、ads/app-ads、security、llms、humans、sitemap 语法高亮；客户端构建产物已归入 `dist/`。
- **19 种界面语言**：跟随 DSH 语言切换，含阿拉伯语 RTL；发布物是 `dist/client.js` + 首次使用代码折叠时按需加载的 `dist/client.fold-core.js` 与语言分块 `dist/client.fold-<group>.js`，安装无需构建、无额外运行时依赖。

## 安装

- **插件市场**：在 DSH 插件市场搜索 `dsh-files-workbench`，安装后在插件列表启用。
- **命令行**：`dsh plugin --profile <profile> add dsh-files-workbench`（任意 profile，装完重启 DSH）。
- **本地目录**：DSH 的「插件」→「添加插件」选择本仓库目录；或让 Agent 用 `plugin_manager` 的 `install_bundle` 指向该目录。
- 安装或更新后重启 DSH（macOS `Cmd+Q` 再打开）或刷新页面（`Cmd+R`）让新的客户端 bundle 生效。

## 使用

1. 打开右侧栏，点栏顶「+」，在引导页点原生页面 **工作区文件**（本插件没有自己的新增卡片）。
2. 树打开时图钉自动点亮、右侧栏自动分成两栏（右栏已两栏或空间不足时按宿主规则放置）。
3. 点树里的文件 → 右栏用 DSH 原生预览打开（默认新增预览标签）。若文件单行超过 2 MB，原生预览会提示「单页内容超过 2 MB 上限，无法读取」；点同一行的 **分段预览** 继续查看。
4. 再点另一个文件 → 再新增一个标签，之前打开的保留；点已打开的文件只聚焦。想恢复单标签原位替换：点标题栏的「工作区树」图标，在菜单里点「原位预览」（该方式下 ⌘/Ctrl 点击仍会新开标签）；改回多标签点「新标签预览」。
5. 固定态下点预览标题栏的瞄准器按钮，固定树会展开到该文件并高亮整行（折叠目录逐级展开）。
6. 想让隐藏文件也出现：打开「工作区树」图标菜单，勾选「显示隐藏文件/目录」，树立即列出以点开头的隐藏文件与目录；取消勾选即恢复过滤。
7. 选中代码后右键：「复制选中内容」进剪贴板；「粘贴到新会话 / 粘贴到最近会话」可把引用放进目标会话（引用带文件路径 + 行列起止 + 代码，只填草稿不发送）；预览标题栏最左侧的组控件也能复制路径或粘贴到对话。
8. 看代码时按住 **⌘**（Windows / Linux 用 **Ctrl**）点击函数名 / 类名 / 方法名即可跳到定义；同文件滚动定位，跨文件在预览栏原位打开，**⇧ + 点击**另开标签；标题栏 **← / →** 可回退。
9. 想交还给宿主：在菜单里点「固定」这一行（此时右侧显示「已固定」）取消固定，之后点文件恢复原生行为；想恢复再点一次。菜单最后一项「关于与支持」打开反馈对话框。

## 安全与隐私

- 只读/写边界：预览默认只读；只有用户显式进入 0.36.0 文档编辑态，或主动触发文件管理动作时，才经既有的受准入围栏 Host 写路由写文件（不直接 fs/不调用 shell、不修改宿主文件权限）。
- 普通预览不读取工作区文件内容：只把文件地址交给原生预览，由宿主沿用原有的工作区与权限检查。显式编辑态用宿主既有 `readBytes` 读取 ≤1 MiB + 1 原始字节，经既有 `/files-workbench/files` 的 `write`（`replaceIfVersion`）写回；超限分段兜底只通过 `readBytes` 读取 256 KiB 窗口；不新增 Host 路由、不缓存整文件。
- 不收集、不上传数据；固定状态与预览方式记忆只存在本地 `localStorage`。
- 代码跳转的 Host 半只有两条只读路由：查询前校验会话与 `cwd` 范围，只返回定义的文件路径与行号，不返回文件内容，不写任何文件；客户端只读原生预览渲染出的文本用于定位，不修改宿主节点。

## 兼容性

- 需要 DSH `>= 0.2.2-rc.5`。
- **平台**：macOS / Windows / Linux 上只要能跑 DSH 就能用。插件是纯客户端 JavaScript——没有原生模块、没有操作系统相关代码、没有额外运行时依赖（快捷键：macOS 用 ⌘，Windows / Linux 用 Ctrl）。
- **代码跳转前提**：profile 需安装语言服务（`@deepseek-ai/dsh-lsp` + `@deepseek-ai/dsh-lsp-stdio`，再加对应语言的服务器，如 `dsh-lsp-php`、`typescript-language-server`；Vue 需安装兼容版本 @vue/language-server@1.8.27（插件会一键引导并提示重启））；未配置的扩展名点击时，插件会先**自动探测并注册本机已装的服务器**（当前会话免重启，配置同时写入 profile）；没装服务器的语言弹「缺少语言服务」对话框，可**一键安装并启用**，失败才退回复制安装提示交给 AI 助手。配置模板见仓库 `docs/语言服务.md`。
- 只用宿主公开的右侧栏 API；不替换宿主 UI，不干扰其它插件。

## 加入讨论

QQ 群：**391528810**，扫码加入。


版本 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README 的「支持项目」一节有作者收款码；文件页标题栏图标菜单里的「关于与支持」在 DSH 内打开同一个对话框，二维码可在应用内放大；对话框底部的「插件详情 ›」会跳到 DSH 插件管理里本插件的页面，方便随时启用/停用或配置。

## 支持

| 关于与支持 | 二维码应用内放大 |
| --- | --- |
| ![关于与支持对话框](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.zh.png) | ![放大预览二维码](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.zh.png) |

[![LaravelAdmin QQ 群二维码](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| 支付宝 | 微信支付 |
| --- | --- |
| [![支付宝收款码](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![微信支付收款码](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
