# 工作区文件工作台 · dsh-files-workbench

**DeepSeek Harness 右侧栏插件：一个固定常驻的「工作区文件」树标签页。打开它就会自动点亮图钉、把右侧栏分成两栏，点树里的文件由 DeepSeek Harness 自己的文件预览打开——Markdown 渲染、代码高亮、图片 / PDF / Office 预览都用宿主原生能力；再点另一个文件，预览在原标签内替换，树始终不挪位。**

<!--LANG_SWITCH-->
**简体中文** · [繁體中文](docs/readme/zh-Hant.md) · [English](docs/readme/en.md) · [العربية](docs/readme/ar.md) · [Deutsch](docs/readme/de.md) · [Español](docs/readme/es.md) · [Français](docs/readme/fr.md) · [हिन्दी](docs/readme/hi.md) · [Bahasa Indonesia](docs/readme/id.md) · [Italiano](docs/readme/it.md) · [日本語](docs/readme/ja.md) · [한국어](docs/readme/ko.md) · [Nederlands](docs/readme/nl.md) · [Polski](docs/readme/pl.md) · [Português](docs/readme/pt.md) · [Русский](docs/readme/ru.md) · [ไทย](docs/readme/th.md) · [Türkçe](docs/readme/tr.md) · [Tiếng Việt](docs/readme/vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![左侧固定文件树，右侧用 DSH 原生预览打开代码文件](docs/images/window.zh.png)

## 它解决什么

DSH 原生的「文件」页点开一个文件后，文件树会退到预览旁边、并在换文件时被替换掉；想「树一直固定、预览在另一栏跟着换」并不顺手。

本插件只做一件事，但把这件事做完整：

- **「工作区文件」页面标签**：直接渲染原生工作区目录树（懒加载、图标、按会话定位全部复用宿主能力）。
- **打开即固定**：标签页一出现就自动点亮标题上的图钉，并把右侧栏拆成两栏——左边树、右边留给预览。
- **点击即预览**：点树里的文件，交给 DSH 原生文件预览打开（Markdown、代码高亮、图片、PDF、Office 等都支持），**不自己画预览器**。
- **原位替换**：再点另一个文件，原生预览标签原地换内容，不会堆出一串标签，树也不动。

| 引导页入口 | 关于与支持 |
| --- | --- |
| ![右侧栏引导页里的「固定文件树」卡片](docs/images/guide.zh.png) | ![关于与支持对话框：QQ 群、赞助二维码、版本与仓库](docs/images/support.zh.png) |

## 功能

- **固定文件树**：树是一个真正的页面标签，点文件、点预览、点其它标签都不会替换它。
- **自动固定 + 自动分栏**：打开标签即点亮图钉并拆栏；图钉状态按会话记忆，重新打开会话会恢复分栏。
- **原生预览**：文件内容交给 DSH 自己的预览类型，支持 Markdown 渲染、代码语法高亮、图片 / PDF / Office 等；插件不读取文件、不碰写入权限。
- **原位更新**：同一栏里始终只有一个预览标签，换文件时替换内容。
- **关于与支持**：树标签栏的 ♥ 打开对话框，含 QQ 群、赞助二维码、插件版本与 GitHub / Gitee 仓库地址；二维码点一下在 DSH 内放大查看，不跳浏览器。
- **19 种界面语言**：文案随 DSH 语言切换，含简体中文、繁体中文、英语、日语、韩语、德语、法语、西班牙语、葡萄牙语、俄语、意大利语、荷兰语、波兰语、土耳其语、印尼语、越南语、泰语、印地语、阿拉伯语（RTL 方向正确）。
- **无构建、无额外依赖**：纯 JavaScript，`client.js` 直接由宿主加载。

## 安装

- **插件市场**：搜索 `dsh-files-workbench`，安装并启用（若市场尚未收录，用下面的本地安装）。
- **本地目录**：DSH 的 **插件**（Plugins）→ **添加插件** → 选择本仓库目录；或由 Agent 执行 `plugin_manager` 的 `install_bundle`，target 填本目录绝对路径。
- 安装后**重启 DSH**（macOS `Cmd+Q` 再打开）或刷新页面（`Cmd+R`）让新的客户端 bundle 生效。

卸载：**插件**列表里移除本插件，或 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 打开右侧栏，点栏顶的「+」。
2. 引导页里点 **固定文件树**：标签打开的同时图钉自动点亮，右侧栏分成两栏。
3. 点树里的文件 → 右边用 DSH 原生预览打开（Markdown 渲染、代码高亮等）。
4. 再点另一个文件 → 预览在原标签内替换，树保持固定。
5. 取消固定：点标题上的图钉；想恢复再点一次（或重新打开插件标签）。
6. 需要反馈或赞助：点树标签栏的 ♥。

## 怎么实现的（给想改的人）

- 标签类型通过宿主公开的 `ctx.sidebarRightTabs.register()` 注册成 **page 类型**（不认领资源地址），入口是右侧栏「+」的引导卡片。
- 树不是重画的：页面里 `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`，直接复用原生文件树工厂，只接管「点文件」的回调。
- 预览也不是重画的：回调里把 `dsh-resource://file/...` 地址交给 `ctx.sidebarRight.openResource()`，由原生预览类型渲染；预览标签用 `replaceTab` 原位替换。
- 自动固定：标签挂载时 `ctx.sidebarRight.split()` 拆栏，并用 `openTabs` 快照记下新栏的种子标签；之后点文件时自然落到那一栏。
- 分栏、标签、会话绑定全部走宿主公开 API（`openResource` / `split` / `close` / `openTabs` / `mounted`），不替换宿主 UI、不读写其它插件的 DOM、不直接读取文件内容。
- 固定状态与预览栏记忆按会话存在 `localStorage`；标签的导航参数宿主不持久化，所以重启后预览是空的，再点一次文件即可。

## 兼容性

- 需要 DSH `>= 0.2.2-rc.5`（当前版本基线）。
- 只在 DSH Web / 桌面端的右侧栏工作；不改动左侧栏、对话区和文件读写权限。

## 文档

- [文档索引](docs/README.md)
- [需求文档 v0.7](docs/需求文档.md)：用户故事、功能需求 FR-01…FR-09、验收标准 AC-01…AC-22、待验证风险、骨架代码。
- [实现记录 v1.6](docs/实现记录.md)：实现与需求的逐条映射、静态/端到端/真实 UI 验证过程（M1–M9）。
- 插件详情页（19 种语言）：[简体中文](docs/DETAIL.zh.md) · [English](docs/DETAIL.en.md) · 其它语言见 `docs/DETAIL.<locale>.md`
- 多语言 README：[English](docs/readme/en.md) 等 18 份译文

## 已知限制

- 只读：插件不提供编辑/保存/新建/删除；能预览哪些文件类型由 DSH 原生预览决定。
- 分栏是 DSH 原生能力：**每个会话最多两栏**，拆分阈值和栏宽沿用宿主规则，插件不做自己的宽度拖拽。
- 固定状态按会话记忆，但预览当前文件不跨重启恢复（宿主不持久化标签导航参数）。
- 从旧版（0.3.x，自带「代码预览」标签）升级时，旧的预览标签会被自动关闭一次。

## 加入讨论

有问题、建议，或者只是想聊聊 DSH 插件？欢迎加入 LaravelAdmin QQ 群：**391528810**。

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ 群二维码"></a>

## 支持项目

如果「工作区文件工作台」帮到了你，可以请作者喝杯咖啡。赞助完全自愿，**不影响开源许可、功能与更新**，也不会解锁任何特权。

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="支付宝收款码"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="微信支付收款码"></a>
</p>

> 插件内也有同一个入口：树标签标题栏的 ♥ 按钮 →「关于与支持」，版本、GitHub / Gitee 仓库都列在里面；二维码点一下会在 DSH 内放大显示。

## License

[MIT](LICENSE) © 2026 zhangshiping
