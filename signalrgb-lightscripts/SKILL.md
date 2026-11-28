---
name: signalrgb-lightscripts
description: 为 SignalRGB 制作、改写或汉化 HTML Lightscript 灯效。适用于把用户描述、素材或已有灯效做成 320×200 画布动画，也适用于音频律动、硬件传感器和按键响应灯效。按已验证的 SignalRGB 接口实现，交付中文灯效 HTML 和从实际运行画面生成的 PNG 封面。
license: GPL-3.0-only
metadata:
  author: 译呈
  version: "1.1.0"
---

# 制作 SignalRGB 灯效

1. 从用户提供的描述、素材或旧灯效确定画面的主体、颜色、运动、触发来源和需要开放的设置。用户只描述氛围时，自行选定合理的视觉方案。用户给了设备布局时，以布局坐标安排视觉重点。
2. 使用单个 UTF-8 HTML，含 `<head>`、`<body>`、经典 `<script>`。主画布默认用 `<canvas id="exCanvas" width="320" height="200"></canvas>`，绘制坐标和像素尺寸均为 320×200。CSS 只负责显示，保持主画布尺寸固定。用 Canvas 2D 和 `requestAnimationFrame` 实现一条渲染循环，复杂视觉可由普通 HTML、CSS、JavaScript 和 Canvas 动画自由实现，以主画布为灯效输出。脚本、样式和必要素材随 HTML 一起交付，可程序绘制或内嵌素材。
3. 在 `<title>` 和 `<meta description="…">` 写中文名称和简介。用 SignalRGB 的 `<meta property="…">` 提供设置，中文显示 `label`、`tooltip` 和下拉选项。用英文内部标识符，保留宿主协议指定的属性、类型、回调大小写及硬件选项标识。先读[控件与汉化](references/controls.md)，编辑旧灯效时同步检查下拉默认值、分支、条件组和已有设置。
4. 纯动画直接绘制。有音频、设备温度、其他监测数据、按键或游戏事件时，先查[宿主接口](references/host-interfaces.md)，逐项核对接口拼写、参数和返回值。需要已有灯效参考时，从[样本索引](references/corpus.md)按主题查看 `E:\Effects` 或用户指定的参考目录。已有样本和官方 Lightscripts 文档提供接口依据。接口无依据时，明确说明缺失的宿主能力，保留可验证的部分或合适的无输入表现。模拟输入只放在预览环境。
5. 运行成品，检查控制项、动画和关键输入状态。从实际绘制的非空白画面选一帧，导出同名的 320×200 PNG。按[预览与交付](references/preview.md)验证，最终只交一个 HTML 和一张 PNG，并如实注明验证环境。

[需求示例](references/examples.md)展示普通动画、音频律动、温度和按键效果应实现并验证的行为。

## 编写时检查

- SignalRGB 会注入控件值。避免在全局用同名 `let`、`const`、无条件初始化或 setter 接管它们。为独立浏览器预览提供读取时的默认值，确保宿主修改后仍生效，且预览默认值与 meta 一致。
- 需要平滑运动时用动画帧时间戳，长时间切后台后限制过大的时间步。限制粒子或事件队列数量，局部混合、透明度和变换用 `save()` / `restore()` 隔离。需要拖尾时，让画布第一帧先有不透明底色。
- 选项和滑块应改变用户能看到的行为。依赖宿主数据时处理未选择、缺失、静音、合法零值和结束状态；零温度、零负载或零分贝按各接口的实际含义处理。
