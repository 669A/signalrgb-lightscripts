# SignalRGB 灯效制作 Skill

![SignalRGB 灯效制作 Skill 概览，展示从需求到 HTML 和 PNG 的流程及深海潮汐实拍画布](./signalrgb-skill-overview.png)

把一句描述或一份参考素材做成 SignalRGB 灯效。Skill 固定使用 **320×200** 画布，支持纯视觉动画、音频律动、传感器和按键响应，并生成中文名称、简介及面板控件。每个灯效交付一个 **HTML** 和一张从实际画布截取的同名 **PNG**。

**作者**　译呈　　**版本**　1.1.0　　**协议**　[GPL-3.0-only](./LICENSE)

## 安装与调用

1. 下载 [Skill 压缩包](./signalrgb-lightscripts.zip)，解压后将整个 `signalrgb-lightscripts` 目录放入 Codex 技能目录。
2. 在 Codex 中输入 Skill 名称和需求，例如下面这句话。

```text
用 $signalrgb-lightscripts 做一个蓝绿色极光灯效。提供中文的速度、方向和颜色控件，速度为 0 时暂停。输出 HTML 和运行画面的 PNG 封面。
```

如果你在意某个键盘、风扇或灯带区域，可以一并提供布局图或坐标。相同的 320×200 画布会按你在 SignalRGB 中的布局映射到设备。

## 源码与参考

| 内容 | 用途 |
| --- | --- |
| [SKILL.md](./signalrgb-lightscripts/SKILL.md) | Skill 入口、画布规范和交付流程 |
| [控件与汉化](./signalrgb-lightscripts/references/controls.md) | 中文下拉、数值与颜色控件、条件组 |
| [宿主接口](./signalrgb-lightscripts/references/host-interfaces.md) | 音频、传感器、按键与屏幕事件 |
| [需求示例](./signalrgb-lightscripts/references/examples.md) | 四类灯效的需求与验收方式 |
| [样本索引](./signalrgb-lightscripts/references/corpus.md) | 按主题查找 347 份本地样本中的相关证据 |
| [预览与交付](./signalrgb-lightscripts/references/preview.md) | 截图工具、测试输入和成品验收 |

## 示例 · 深海潮汐

幽蓝海底浮起青色潮汐，光带之间散落细小浮光。可调节流动方向、速度、潮光颜色与浮光开关。

作者已在 SignalRGB 中实测，示例动画和四项控件均正常。

- [HTML 灯效](./%E6%B7%B1%E6%B5%B7%E6%BD%AE%E6%B1%90.html)
- [PNG 封面](./%E6%B7%B1%E6%B5%B7%E6%BD%AE%E6%B1%90.png)

![深海潮汐运行画面](./%E6%B7%B1%E6%B5%B7%E6%BD%AE%E6%B1%90.png)
