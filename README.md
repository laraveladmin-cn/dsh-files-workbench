# 工作区文件工作台 · dsh-files-workbench

**不重画 DeepSeek Harness 的「文件」页，只在它的标题栏加两个图标：📌 固定、♥ 支持。打开即固定并自动分栏，点击文件交给 DSH 原生预览渲染，再点另一个文件在原标签内替换——树始终不挪位，Markdown 渲染、代码高亮、图片 / PDF / Office 预览全部沿用宿主能力。**

<!--LANG_SWITCH-->
**简体中文** · [繁體中文](docs/readme/zh-Hant.md) · [English](docs/readme/en.md) · [العربية](docs/readme/ar.md) · [Deutsch](docs/readme/de.md) · [Español](docs/readme/es.md) · [Français](docs/readme/fr.md) · [हिन्दी](docs/readme/hi.md) · [Bahasa Indonesia](docs/readme/id.md) · [Italiano](docs/readme/it.md) · [日本語](docs/readme/ja.md) · [한국어](docs/readme/ko.md) · [Nederlands](docs/readme/nl.md) · [Polski](docs/readme/pl.md) · [Português](docs/readme/pt.md) · [Русский](docs/readme/ru.md) · [ไทย](docs/readme/th.md) · [Türkçe](docs/readme/tr.md) · [Tiếng Việt](docs/readme/vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## 它解决什么

原生「文件」页点开一个文件后，文件树会退到预览旁边，换文件时当前预览又被替换；想「树固定在一栏、预览在另一栏跟着换」只能手动拖、还会被下一次点击打回原形。

本插件给原生页面补上这块拼图：

- **原生页增强，不重画**：路径、刷新、搜索、VS Code 下拉等原生按钮一个不少，只在标题栏右侧多出 **📌 固定**（当前状态）与 **♥ 关于与支持** 两个图标。
- **打开即固定**：文件树标签一出现就自动点亮图钉，并把右侧栏拆成两栏——左边树、右边预览；图钉状态按会话记忆。
- **原生预览**：文件内容交给 DSH 自己的预览类型渲染（Markdown、代码高亮、图片、PDF、Office……），插件不读取文件、不转换内容、没有任何写入权限。
- **原位替换**：同一栏里始终只有一个预览标签，再点另一个文件就地下换内容，不会堆出一串标签，树保持不动。
- **一键定位**：固定态下预览标题栏多一个瞄准器按钮，点一下就把固定树展开到该文件、滚动到可见并高亮整行；折叠的目录会逐级展开，点别的文件再点定位会跟着移动；取消固定后按钮消失。
- **关于与支持**：♥ 打开内置对话框——插件说明（工作区文件工作台）、QQ 群 **391528810**、作者收款码、插件版本与 GitHub / Gitee 仓库；底部 **插件详情 ›** 直达 DSH 插件管理页，方便启用/停用/配置；点二维码会在 DSH 内放大，不跳浏览器。
- **19 种界面语言**：文案随 DSH 语言实时切换；**无构建、无额外依赖**，纯 JavaScript。

## 截图

![红框标注：原生文件页标题栏新增固定图钉与支持按钮，右栏是 DSH 原生预览](docs/images/window.zh.png)

> 图注：① 原生页标题栏新增的两个图标（📌 固定 / ♥ 关于与支持）；② 原生「工作区文件」页——打开即固定在左栏；③ DeepSeek Harness 原生预览——点文件在此栏原位替换。

| 关于与支持 | 二维码应用内放大 |
| --- | --- |
| ![关于与支持对话框](docs/images/support.zh.png) | ![放大预览二维码](docs/images/zoom.zh.png) |

**打开流程**

| ① 先打开右侧边栏 | ② 再选择「工作区文件」 |
| --- | --- |
| ![点会话右上角的「打开右侧边栏」图标](docs/images/open.zh.png) | ![在「开始」页选「工作区文件」，树随即固定并自动分栏](docs/images/guide.zh.png) |

## 安装

- **插件市场**：搜索 `dsh-files-workbench`，安装并启用（若市场尚未收录，用下面的本地安装）。
- **本地目录**：DSH 的 **插件**（Plugins）→ **添加插件** → 选择本仓库目录；或由 Agent 执行 `plugin_manager` 的 `install_bundle`，target 填本目录绝对路径。
- 安装后**重启 DSH**（macOS `Cmd+Q` 再打开）或刷新页面（`Cmd+R`）让新的客户端 bundle 生效。

卸载：**插件**列表里移除本插件，或 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 打开右侧栏，点栏顶的「+」，在引导页里点 **固定文件树**。
2. 文件树打开的同时图钉自动点亮，右侧栏分成两栏（右边若已两栏或空间不足，则按宿主规则放置并保持固定）。
3. 点树里的文件 → 右栏用 DSH 原生预览打开。
4. 再点另一个文件 → 预览在原标签内替换，树保持固定。
5. 固定态下预览标题栏有瞄准器按钮：点它，文件树会展开到当前预览的文件，滚动到可见并高亮整行（折叠的目录逐级展开）。
6. 想交还给宿主：点标题上的图钉取消固定，之后点文件恢复原生行为；想恢复固定再点一次图钉。
7. 反馈、赞助或拿二维码：点标题栏的 ♥。

## 与原生「文件」页的关系

- **不替换页面，只做增强**：插件没有自己的页面类型、没有自绘预览器，也没有自己的文件读取逻辑。
- 唯一的视觉新增是原生文件页标题栏右侧的两个图标；固定/取消固定只是布局编排，取消后完全交还宿主。
- 不接管其它标签、不读写其它插件的 DOM、不改变宿主权限与工作区边界。

## 怎么实现的（给想改的人）

- 通过 `ctx.slots.inject('sidebar.right.tab.files.actions', …)` 把两个按钮注入原生文件页标题栏——这个 slot 由原生 files 包在 `FilesBody` 中声明，并按会话提供 `absolutePath`。
- 固定状态只存在 `localStorage`（按会话/sessionId），默认不固定；图标用 `aria-pressed` 表达状态。
- 点文件时插件不拦原生行为：等宿主把文件 tab 打开后，用 `ctx.sidebarRight.openTabs` 快照找到它，再 `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` 把它放进固定栏、并关闭宿主刚开的那份（放在 `setTimeout` 中，避免在同一次通知里改动布局导致崩溃）。
- 拆栏用 `ctx.sidebarRight.split()`，再用 `openTabs` 差集清理新栏的种子标签；宿主最多两栏，空间不足时插件放弃拆栏、交还原生放置。
- 全程只用宿主公开 API（`slot` 注入、`openResource` / `split` / `close` / `openTabs` / `mounted`），不读取文件内容，不依赖 `remote.workspaceFiles`。

## 文档

- [文档索引](docs/README.md)：所有需求、实现与发布文档的入口
- [需求文档](docs/需求文档.md) · [实现记录](docs/实现记录.md)：行为约定、验收标准与实测记录
- [多语言 README](docs/readme/en.md) · [插件详情页](docs/DETAIL.zh.md) · [变更记录](CHANGELOG.md) · [LICENSE](LICENSE)

## 加入讨论

QQ 群：**391528810**，扫码加入，有问题、建议或者只是想聊聊 DSH 插件都欢迎。

[![LaravelAdmin QQ 群二维码](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## 支持项目

如果「工作区文件工作台」帮到了你，可以请作者喝杯咖啡。赞助完全自愿，不影响开源许可、功能与更新。

| 支付宝 | 微信支付 |
| --- | --- |
| [![支付宝收款码](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![微信支付收款码](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

插件内也有同一个入口：文件页标题栏的 ♥ →「关于与支持」，版本、QQ 群二维码与收款码都在里面；二维码点一下在 DSH 内放大，不跳浏览器。

## License

MIT © 2026 zhangshiping
