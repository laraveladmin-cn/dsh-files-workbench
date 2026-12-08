<!--LANG_SWITCH--> **简体中文** · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![两个标签页：工作区文件树与代码预览](images/split.zh.png)

**工作区文件工作台** 在 DSH 右侧栏固定一个「工作区文件」树标签页，文件内容放在旁边的「代码预览」标签页里。点击树里的文件只更新预览内容，文件树永远不被替换；点标题上的图钉会自动分栏，树和预览并排常驻。只读、无额外依赖，支持 19 种界面语言。

## 功能

- **固定文件树**：标签页形态的原生工作区目录树，点文件不会替换它。
- **原位预览**：连续点多个文件，同一预览标签原位更新，不会越开越多。
- **图钉分栏**：一键拆出第二栏并放入空白预览；取消固定后预览留在原栏继续复用。
- **只读安全**：不写文件、不重命名、不删除；读取走宿主 `workspaceFiles` 能力，限定在工作区内。
- **跟随界面语言**：19 种界面语言文案；阿拉伯语等 RTL 语言按从右到左排版。

## 使用

1. 打开右侧栏，点顶部的「+」；引导页里出现「工作区文件」「代码预览」两张卡片。
2. 点「工作区文件」打开目录树，点任意文件即可在预览标签中查看。
3. 想并排：点文件树标签标题左侧的图钉，右侧栏自动分栏，之后点文件都在预览栏打开。

## 安全与隐私

- 只读：插件不提供任何写入能力，也不修改宿主文件权限。
- 读取使用会话绑定的宿主能力，不读取工作区之外的文件内容。
- 不采集、不上传任何内容；固定状态只存本机 `localStorage`。

## 兼容性

- 需要 DSH `>= 0.2.2-rc.5`。
- 仅使用宿主公开的右侧栏 API，不替换宿主界面，不影响其它插件。

## 交流与支持

交流 QQ 群：**391528810**（反馈与讨论）。

[![LaravelAdmin QQ 群二维码](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

如果这个插件帮到了你，README 的「支持项目」一节有作者的赞助二维码；插件文件树标签页标题栏的 ♥ 按钮也会打开同样的信息。
