# 工作区文件工作台 · dsh-files-workbench

**DeepSeek Harness 右侧栏插件：固定一个「工作区文件」树标签页，文件内容只在旁边的「代码预览」标签页里换，不会把文件树整页替换掉；点标题上的图钉还能一键分栏，树和预览并排常驻。**

<!--LANG_SWITCH-->
**简体中文** · [繁體中文](docs/readme/zh-Hant.md) · [English](docs/readme/en.md) · [العربية](docs/readme/ar.md) · [Deutsch](docs/readme/de.md) · [Español](docs/readme/es.md) · [Français](docs/readme/fr.md) · [हिन्दी](docs/readme/hi.md) · [Bahasa Indonesia](docs/readme/id.md) · [Italiano](docs/readme/it.md) · [日本語](docs/readme/ja.md) · [한국어](docs/readme/ko.md) · [Nederlands](docs/readme/nl.md) · [Polski](docs/readme/pl.md) · [Português](docs/readme/pt.md) · [Русский](docs/readme/ru.md) · [ไทย](docs/readme/th.md) · [Türkçe](docs/readme/tr.md) · [Tiếng Việt](docs/readme/vi.md)

`dsh-files-workbench` · v0.3.1 · DSH `>= 0.2.2-rc.5` · MIT

![工作区文件树与代码预览分栏](docs/images/window.zh.png)

## 它解决什么

DSH 原生的「文件」页确实会打开**一个新的预览标签**，但在预览标签里的树点文件时，会用新文件**原位替换当前预览标签**；而且没有「把树固定住、旁边一直开着一个预览」的布局。想对照源码、连续翻阅几个文件时，标签页会被反复替换，或者越开越多。

本插件只做两件事：

- **工作区文件**：一个页面标签，直接渲染原生工作区目录树（懒加载、图标、按会话定位全部复用宿主能力）。
- **代码预览**：一个页面标签，只读展示文本。点树里的文件时只更新这个预览标签的内容，文件树标签永远留在原处。

想要并排看？点文件树标签标题左侧的**图钉**：插件会自动拆分右侧栏，另一边放空白预览，之后点文件都在那一栏里预览。

| 引导页入口 | 分栏效果 |
| --- | --- |
| ![右侧栏引导页里的两张卡片](docs/images/guide.zh.png) | ![树与预览并排](docs/images/split.zh.png) |

## 功能

- **固定文件树**：树是一个真正的页面标签，点文件、点预览、点其它标签都不会替换它。
- **原位预览**：再点一个文件，预览标签在同一位置换内容，不会堆积一串预览标签。
- **图钉分栏**：一键自动拆出第二栏并放入空白预览；取消固定后预览仍留在那一栏，继续复用。
- **只读安全**：不做写入、重命名、删除；读取走宿主 `workspaceFiles` 能力，只读、不越界。
- **19 种界面语言**：文案随 DSH 语言切换，含简体中文、繁体中文、英语、日语、韩语、德语、法语、西班牙语、葡萄牙语、俄语、意大利语、荷兰语、波兰语、土耳其语、印尼语、越南语、泰语、印地语、阿拉伯语（RTL 方向正确）。
- **无构建、无额外依赖**：纯 JavaScript，`client.js` 直接由宿主加载。

## 安装

- **插件市场**：搜索 `dsh-files-workbench`，安装并启用（若市场尚未收录，用下面的本地安装）。
- **本地目录**：DSH 的 **插件**（Plugins）→ **添加插件** → 选择本仓库目录；或由 Agent 执行 `plugin_manager` 的 `install_bundle`，target 填本目录绝对路径。
- 安装后**重启 DSH**（macOS `Cmd+Q` 再打开）或刷新页面（`Cmd+R`）让新的客户端 bundle 生效。

卸载：**插件**列表里移除本插件，或 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 打开右侧栏，点栏顶的「+」（或空栏的引导页）。
2. 引导页里出现 **工作区文件**、**代码预览** 两张卡片；点「工作区文件」打开树。
3. 点树里的文件 → 「代码预览」标签打开并显示内容；再点其它文件，同一标签原位更新，文件树标签仍在。
4. 想并排：点文件树标签标题左侧的图钉；右侧栏自动拆成两栏，各放树与空白预览，之后点文件都在预览那栏里显示。
5. 取消固定：再点一次图钉；预览留在原栏，后续点击继续复用它。

## 怎么实现的（给想改的人）

- 两个标签类型通过宿主公开的 `ctx.sidebarRightTabs.register()` 注册成 **page 类型**（不认领资源地址），入口是右侧栏「+」的引导卡片。
- 树不是重画的：页面里 `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`，直接复用原生文件树工厂，只接管「点文件」的回调。
- 预览用 `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` 只读读取（宿主能力，结果带 `ok/error` 信封），按行渲染为纯文本；非 UTF-8、超限、越界等错误按错误码提示。
- 分栏、标签、会话绑定全部走宿主公开 API（`openTab` / `split` / `close` / `openTabs` / `mounted`），不替换宿主 UI、不读写其它插件的 DOM。
- 固定状态按会话存在 `localStorage`；标签的导航参数宿主不持久化，所以重启后预览回到空态，再点一次文件即可。

## 兼容性

- 需要 DSH `>= 0.2.2-rc.5`（当前版本基线）。
- 只在 DSH Web / 桌面端的右侧栏工作；不改动左侧栏、对话区和文件读写权限。

## 文档

- [文档索引](docs/README.md)
- [需求文档 v0.5](docs/需求文档.md)：用户故事、功能需求 FR-01…FR-07、验收标准 AC-01…AC-18、待验证风险、骨架代码。
- [实现记录](docs/实现记录.md)：实现与需求的逐条映射、静态/端到端/真实 UI 验证过程（M1–M8）。
- 插件详情页（19 种语言）：[简体中文](docs/DETAIL.zh.md) · [English](docs/DETAIL.en.md) · 其它语言见 `docs/DETAIL.<locale>.md`
- 多语言 README：[English](docs/readme/en.md) 等 18 份译文

## 已知限制

- 只读、纯文本：不做编辑/保存/新建/删除，无语法高亮，不预览图片与二进制文件。
- 分栏是 DSH 原生能力：**每个会话最多两栏**，拆分阈值和栏宽沿用宿主规则，插件不做自己的宽度拖拽。
- 固定状态按会话记忆，但预览当前文件不跨重启恢复（宿主不持久化标签导航参数）。
- 宿主不提供「关闭本栏其它标签」的 API，固定操作只清理本插件自己的预览标签，不动其它原生标签。

## 加入讨论

有问题、建议，或者只是想聊聊 DSH 插件？欢迎加入 LaravelAdmin QQ 群：**391528810**。

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ 群二维码"></a>

## 支持项目

如果「工作区文件工作台」帮到了你，可以请作者喝杯咖啡。赞助完全自愿，**不影响开源许可、功能与更新**，也不会解锁任何特权。

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="支付宝收款码"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="微信支付收款码"></a>
</p>

> 插件内也有同一个入口：文件树标签页标题栏的 ♥ 按钮 →「关于与支持」。


## License

[MIT](LICENSE) © 2026 zhangshiping
