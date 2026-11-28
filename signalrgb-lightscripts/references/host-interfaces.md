# 宿主接口

## 音频

- `engine.audio.freq` 提供 200 个频谱元素，官方示例用 `new Int8Array(engine.audio.freq)` 读取。`engine.audio.level` 是数值，范围 `-100..0`，越接近 `0` 越响。`engine.audio.density` 是 `0..1` 的音色粗糙度指标。读取路径区分大小写。可用 dB 归一化、频谱分桶、平滑上升与衰减，把这些数据映射到亮度和运动。 [SignalRGB 音频可视化文档](https://docs.signalrgb.com/developer/lightscripts/audio-visualizer/)
- `engine.audio.rawlevel` 和 `engine.audio.width` 在少数本地效果中出现。只有有对应需求和版本证据时才采用，同时处理缺失。`engine.audio.spectrum` 仅在本地单例出现，默认用已文档化的 `freq`。本地 `engine.audio.Level` 多出现在错误检查中，按官方的小写 `level` 读取。
- 优先使用宿主系统音频数据。先确认 `engine`、`audio` 和正在使用的字段存在，再读数据。`0` 是合法电平。无音频数据时保持适合题意的暗底或待机动画。频谱长度、采样值范围和临界电平都应覆盖预览测试。

```js
const audio = typeof engine === 'undefined' ? null : engine?.audio;
const bins = audio?.freq == null ? null : new Int8Array(audio.freq);
const db = Number.isFinite(audio?.level) ? audio.level : -100;
```

## 传感器

本地《点阵：传感器数据可视化》和 `Lighting/systemBouncer` 使用 `<meta type="sensor">` 与 `engine.getSensorValue(所选标识)`。两者接受带 `.value` 的对象，也兼容其代码预期的数值形式。《特殊动画：俄罗斯方块1》的实验段另有 `.min`、`.max`，其调用在示例主循环中被注释。需要使用范围时，先实测相应硬件返回，并确认上下限有限且 `max > min`，或用明确的用户设定阈值。

```html
<meta property="selectedSensor" label="温度传感器" type="sensor">
```

```js
function readSelectedSensor() {
  const selection = typeof selectedSensor === 'undefined' ? null : selectedSensor;
  if (!selection || typeof engine === 'undefined' ||
      typeof engine?.getSensorValue !== 'function') return null;
  const reading = engine.getSensorValue(selection);
  const value = typeof reading === 'number' ? reading : reading?.value;
  return Number.isFinite(value) ? value : null;
}
```

使用本地三份样本中实见的 `getSensorValue` 大小写。硬编码默认传感器只适用于用户已给出真实标识或目标环境明确的情况。`null` 表示无有效读数，画面用待机色，避免把缺失误显示为低温。

## 按键、初始化与屏幕事件

- 键盘分类的 42 份样本均定义顶层 `function onCanvasTapped(x, y)`，其他分类也有。以此回调接收画布坐标，把合法坐标加入波纹等本地事件队列。参考《键盘：波浪》的 `keypressEffect`。浏览器环境直接调用该回调可以测试绘制，宿主映射仍需实机确认。 [SignalRGB 按键灯效说明](https://docs.signalrgb.com/guides/effects-customization/how-to-customize-effects/#reactive-keytap-effects)
- 多份样本使用 `onEngineReady()` 做初始化，有些还手动调用它。沿用该入口时让启动幂等，确保自动调用和预览启动重叠时仍只有一条动画循环。许多样本直接从 `requestAnimationFrame(update)` 启动，纯视觉灯效可采用这个简单方式。
- 用户明确需要屏幕采样时，从官方 Smart Tags/Snippets 查对应的 `<meta meter="…">` 和 `engine.vision.<对应名称>`，名称与声明一致。需要游戏/App 发自定义事件时，按游戏集成文档核对接口与回调。 [屏幕采样示例](https://docs.signalrgb.com/developer/lightscripts/snippets/) · [游戏/App 集成](https://docs.signalrgb.com/developer/lightscripts/creating-dev-integrations/)
