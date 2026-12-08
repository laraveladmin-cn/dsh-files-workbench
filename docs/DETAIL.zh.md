<!--LANG_SWITCH-->
**简体中文** · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![左侧固定文件树，右侧用 DSH 原生预览打开文件](images/window.zh.png)

**工作区文件工作台**在 DeepSeek Harness 右侧栏放一个常驻的「工作区文件」树标签页：打开它就自动点亮图钉，并把右侧栏分成两栏；点树里的文件交给 DSH 自己的文件预览打开（Markdown 渲染、代码高亮、图片、PDF、Office 都支持），再点另一个文件时预览原标签内替换。树始终不挪位，插件不自己画预览器，每个会话最多两栏。

## 功能

- **固定文件树**：把原生工作区目录树做成页面标签，点文件、点预览都不会替换树。
- **打开即固定**：标签一出现就点亮图钉并拆栏；图钉状态按会话记忆。
- **原生预览**：文件内容由 DeepSeek Harness 原生预览类型渲染，Markdown、代码高亮、图片、PDF、Office 都能用，插件不读取、不转换文件。
- **原位更新**：每个栏只有一个预览标签，换文件时替换内容，不会堆出一串标签。
- **关于与支持**：树标签栏的 ♥ 显示 QQ 群、赞助二维码、插件版本与 GitHub / Gitee 仓库；二维码在 DSH 内放大，不跳浏览器。
- **跟随界面语言**：19 种界面语言，含阿拉伯语 RTL 方向。

## 使用

1. 打开右侧栏，点栏顶的「+」；引导页出现 **固定文件树** 卡片。
2. 点它：标签打开、图钉自动点亮、右侧栏分成两栏。
3. 点树里的文件 → 右边的 DSH 原生预览打开文件。
4. 再点另一个文件 → 预览原标签内替换，树保持固定。
5. 点标题上的图钉取消固定；再点一次（或重新打开插件标签）恢复。♥ 打开「关于与支持」。

## 安全与隐私

- 只读：插件没有任何写入能力，也不修改宿主文件权限。
- 插件完全不读取工作区文件：只把文件地址交给宿主原生预览，由宿主沿用原有的工作区与权限检查。
- 不收集、不上传任何数据；固定状态、预览栏记忆与对话框状态只存在本地 `localStorage`。

## 兼容性

- 需要 DSH `>= 0.2.2-rc.5`。
- 只用宿主公开的右侧栏 API；不替换宿主 UI，不干扰其它插件。

## 加入讨论

QQ 群：**391528810**，扫码加入。

[![LaravelAdmin QQ 群二维码](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

版本 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench)。README 的「支持项目」一节有作者收款码；树标签栏的 ♥ 在 DSH 内打开同一个对话框，二维码可在应用内放大。
