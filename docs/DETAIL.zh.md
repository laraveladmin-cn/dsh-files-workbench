<!--LANG_SWITCH-->
**简体中文** · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![原生「工作区文件」页标题栏只多一个「工作区树」图标，点开是固定、预览方式、显示隐藏文件等选项的菜单，右栏是 DSH 原生预览的两个文件标签](images/window.zh.png)

**工作区文件工作台**不是一个新的文件浏览器：它增强 DeepSeek Harness 自带的「工作区文件」页。插件只在该页标题栏右侧加**一个**「工作区树」图标——点开是「固定 / 新标签预览 / 原位预览 / 显示隐藏文件 / 关于与支持」五项菜单（预览方式两项仅在固定后出现）；打开树时图钉自动点亮并把右侧栏分成两栏，点文件交给 DSH 原生预览渲染；默认像编辑器一样每个文件一个新标签，也可以一键切回单标签原位替换。路径、刷新、搜索、VS Code 下拉等原生按钮一个不少。

## 功能

- **原生页增强**：不替换、不重画「工作区文件」页，只注入一个入口图标及其菜单；固定行稳定显示「固定」，右侧附带「已固定 / 未固定」状态。
- **打开即固定**：树标签出现时自动点亮图钉并分栏（树在左、预览在右），图钉状态按会话记忆，手动取消固定后不会被自动重开。
- **原生预览**：Markdown 渲染、代码高亮、图片 / PDF / Office 预览全部用宿主原生能力；插件不读取文件、不转换内容。
- **默认新标签（编辑器式）**：每个文件开一个新预览标签，已开的保留；点已打开的文件只聚焦。拆栏的宿主默认页只被第一个预览接管。
- **原位替换可选**：菜单里的「原位预览」一行可切回单标签替换（两项独立、勾选即当前方式；固定后才有意义），该方式下 ⌘/Ctrl 点击仍会新开标签。预览方式按会话记住。
- **刷新后依旧生效**：重载或重启后宿主会恢复两栏，插件先采用页面上已经画出的预览栏（不读写宿主布局存储），点击文件照样进入该栏；两栏被合并时重新拆栏。
- **对话链接直达预览栏**：固定后从 AI 对话等宿主入口点文件链接（含行号定位）时，文件直接在右侧预览栏打开，不会先在文件树栏闪一下再被搬走；没有分栏时会先拆栏再直接落入预览栏。
- **显示隐藏文件/目录**：菜单里勾选后，文件树立即把 `.git`、`.trae`、`.DS_Store` 这类以点开头的隐藏文件与目录一并列出，取消勾选立即隐藏；这份选择和宿主搜索栏里的眼睛按钮是同一份（按工作区记忆），刷新/重启后保持，菜单勾选态与宿主开关永远一致。
- **一键定位**：固定态下预览标题栏有瞄准器按钮，点击后固定树展开到该文件、滚动到可见并高亮整行；折叠的目录会逐级展开，取消固定后按钮消失。
- **关于与支持**：菜单最后一项打开对话框，顶部说明当前插件，含 QQ 群、支付宝 / 微信收款码、插件版本与 GitHub / Gitee 仓库；底部 **插件详情 ›** 直达 DSH 插件管理页，可启用/停用或配置；二维码按原图比例在 DSH 内放大，不跳浏览器。
- **19 种界面语言**：跟随 DSH 语言切换，含阿拉伯语 RTL；发布物是单个 `client.js`，安装无需构建、无额外运行时依赖。

## 安装

- **插件市场**：在 DSH 插件市场搜索 `dsh-files-workbench`，安装后在插件列表启用。
- **命令行**：`dsh plugin --profile <profile> add dsh-files-workbench`（任意 profile，装完重启 DSH）。
- **本地目录**：DSH 的「插件」→「添加插件」选择本仓库目录；或让 Agent 用 `plugin_manager` 的 `install_bundle` 指向该目录。
- 安装或更新后重启 DSH（macOS `Cmd+Q` 再打开）或刷新页面（`Cmd+R`）让新的客户端 bundle 生效。

## 使用

1. 打开右侧栏，点栏顶「+」，在引导页点原生页面 **工作区文件**（本插件没有自己的新增卡片）。
2. 树打开时图钉自动点亮、右侧栏自动分成两栏（右栏已两栏或空间不足时按宿主规则放置）。
3. 点树里的文件 → 右栏用 DSH 原生预览打开（默认新增预览标签）。
4. 再点另一个文件 → 再新增一个标签，之前打开的保留；点已打开的文件只聚焦。想恢复单标签原位替换：点标题栏的「工作区树」图标，在菜单里点「原位预览」（该方式下 ⌘/Ctrl 点击仍会新开标签）；改回多标签点「新标签预览」。
5. 固定态下点预览标题栏的瞄准器按钮，固定树会展开到该文件并高亮整行（折叠目录逐级展开）。
6. 想让隐藏文件也出现：打开「工作区树」图标菜单，勾选「显示隐藏文件/目录」，树立即列出以点开头的隐藏文件与目录；取消勾选即恢复过滤。
7. 想交还给宿主：在菜单里点「固定」这一行（此时右侧显示「已固定」）取消固定，之后点文件恢复原生行为；想恢复再点一次。菜单最后一项「关于与支持」打开反馈对话框。

## 安全与隐私

- 只读：插件没有任何写入能力，也不修改宿主文件权限。
- 插件完全不读取工作区文件内容：只把文件地址交给原生预览，由宿主沿用原有的工作区与权限检查。
- 不收集、不上传数据；固定状态与预览方式记忆只存在本地 `localStorage`。

## 兼容性

- 需要 DSH `>= 0.2.2-rc.5`。
- **平台**：macOS / Windows / Linux 上只要能跑 DSH 就能用。插件是纯客户端 JavaScript——没有原生模块、没有操作系统相关代码、没有额外运行时依赖（快捷键：macOS 用 ⌘，Windows / Linux 用 Ctrl）。
- 只用宿主公开的右侧栏 API；不替换宿主 UI，不干扰其它插件。

## 加入讨论

QQ 群：**391528810**，扫码加入。

[![LaravelAdmin QQ 群二维码](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

版本 0.9.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README 的「支持项目」一节有作者收款码；文件页标题栏图标菜单里的「关于与支持」在 DSH 内打开同一个对话框，二维码可在应用内放大；对话框底部的「插件详情 ›」会跳到 DSH 插件管理里本插件的页面，方便随时启用/停用或配置。
