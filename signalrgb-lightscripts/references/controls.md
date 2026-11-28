# 控件与汉化

新效果可使用以下形状，按需要选用字段和控件类型。中文界面文案使用简体中文，用户明确指定其他中文用字时遵从用户。

```html
<meta charset="utf-8">
<title>潮汐流光</title>
<meta description="冷暖光晕沿画布缓慢流动。">
<meta property="flowMode" label="流动方向" type="list" values="向右,向左" default="向右">
<meta property="flowSpeed" label="流动速度" type="number" min="0" max="100" default="45" tooltip="数值越大，流动越快">
<meta property="baseHue" label="基础色相" type="hue" min="0" max="360" default="185">
<meta property="accentGlow" label="显示高光" type="boolean" default="1">
<meta property="flowColor" label="高光颜色" type="color" min="0" max="360" default="#55f1e4">
<meta property="bannerText" label="画面文字" type="textfield" default="极光">
```

- 当前 Lightscripts 文档的下拉类型是 `list`。本地已有灯效大量使用 `combobox`，例如《线条：霓虹网格》。改旧灯效时可沿用已知适用的原类型。HTML 的两种下拉样本都用半角英文逗号分隔 `values`。每项应单独显示为中文，`default` 必须精确命中一项。设备插件的 `ControllableParameters()` 和数组写法属于另一套接口。 [Lightscripts 控件文档](https://docs.signalrgb.com/developer/lightscripts/meta-tags-/)
- 下拉值同时传给 JS。可让逻辑直接比较 `flowMode === '向左'`，也可在读取后将中文值集中映射到内部英文状态。汉化旧效果前全文查找原选项，检查 `if`、`switch`、映射表、初始化、回退值和条件组。需要继续读已有预设时，映射可接受旧英文值，面板仍只列中文。
- 本地传感器样本出现 `group="color_mode_1=基于传感器"`，以及 `group="split_mode=左右分屏,color_mode_2=基于传感器"`。汉化时，等号左侧保留 `property`，右侧同步替换为中文选项。按目标版本验证条件组显示，因为这里的依据是本地样本。
- `number` 与 `hue` 的默认值应在范围内。`boolean` 的 meta 默认值优先使用 `0` 或 `1`。预览或兼容旧值时用明确的比较归一化，`Boolean('0')` 会得到 `true`。颜色默认值用 `#RRGGBB`。传感器列表内的实际标识由宿主提供，显示标题可写“温度传感器”，`CPU Package` 等实际标识保持原值。
- 在 `update` 中读取宿主值，或在需要重建缓存时复用样本里的顶层 `on<property>Changed()`。名字逐字符对应，例如 `flowMode` 对应 `onflowModeChanged`。初始化与更新应共用同一套计算，避免只实现参数改变时的路径。

在独立浏览器容错时，可以这样读取全局。类型和范围仍按控件语义处理。

```js
const direction = typeof flowMode === 'undefined' ? '向右' : flowMode;
const speedValue = typeof flowSpeed === 'undefined' ? 45 : Number(flowSpeed);
const highlight = typeof accentGlow === 'undefined' || accentGlow === 1 ||
  accentGlow === '1' || accentGlow === true || accentGlow === 'true';
```
