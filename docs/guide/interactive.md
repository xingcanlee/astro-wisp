# 交互图解组件

交互图解用于逐步演示算法和数学过程，例如矩阵乘法乘加、哈希分桶寻址、注意力权重演化或硬件流水线重叠。主题提供**通用积木**（`astro-wisp/interactive`）：`Step` 协议、`InteractiveFigure` 外壳、直接操控控件、纯语义 SVG 画布与公式原语。具体图解由站点组合这些积木实现，**随文章目录就近存放**（如 `src/content/posts/<slug>/`）。

它们是 React 19 组件，以 Astro island 的形式嵌入 MDX，只在用到的文章中加载（包含样式与按需 KaTeX）。

## 一、准备

```bash
pnpm astro add react   # Astro 官方 React 集成
pnpm add motion        # Motion 对象连续性与平滑控件过渡（≥ 14）
```

只有 `.mdx` 文件可以使用组件，`.md` 文件请改名为 `.mdx`。

## 二、积木

| 导出                                                                      | 层    | 用途                                                                                |
| ------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------- |
| `Step<S>`                                                                 | core  | 一帧 `{ label?, caption, state }`                                                   |
| `formatNumber`、`formatMatrix`                                            | core  | 数字格式化（真正的减号、去掉多余的 0）                                              |
| `Tone`、`toneStroke`、`toneFill`                                          | core  | 色调：调色板中的语义色（`q`、`k`、`v`、`active`、`done`、`highlight`…）或 hue       |
| `parseInlineMath`、`plainInlineMath`、`splitFigureLabel`                  | core  | 行内公式切分与图号提取                                                              |
| `InteractiveFigure`                                                       | react | 外壳：`<figure>` + 标题工具条（演示/重播/全屏 `<dialog>`）+ 舞台 + 操控区 + 图注    |
| `Segmented`、`Slider`                                                     | react | 直接操控控件：分段切换器（Motion 滑动底块）与参数调节滑块                           |
| `SvgStage`、`FlowPath`、`VisualBar`、`SvgScrubber`、`SvgLegend`、`SvgTex` | react | 纯语义 SVG 画布原语：作用域斜线纹理与箭头、数据流连线、视觉比例尺、可拖拽甘特时间轴 |
| `InteractiveCell`                                                         | react | 可点击、键盘可聚焦的 SVG 交互单元                                                   |
| `useTimeline`、`usePhaseSequence`                                         | react | 连续时间轴时钟与分阶段因果节拍控制器                                                |
| `toneStrokeVar`、`toneFillVar`、`assertMaxHues`、`useIsClient`            | react | CSS 变量辅助、色相数量上限校验（≤ 3）与 SSR 安全水合检测                            |
| `RichText`、`Tex`、`loadKatex`                                            | react | 行内公式：说明与舞台里的 `$…$` 自动排版（KaTeX 按需与 SSR 采集缓存）                |
| `labelsFor`、`ZH`、`EN`、`InteractiveIcon`                                | react | 多语言界面标签与 Lucide 内联图标                                                    |

`core` 层是纯 TypeScript（`astro-wisp/interactive/core`），不依赖 React / DOM，可以在 vitest 中直接单测。

## 三、写一个交互图解

- 简单演示（如 `src/content/posts/matrix-multiplication/`）可由 `matmul.ts`（纯算法 `Step<S>[]`）+ `MatMul.tsx`（`<InteractiveFigure>` + `<SvgStage>` + `<Slider>` + `<Segmented>` + `usePhaseSequence`）组成。
- 复杂机理图解建议拆分：
  - `steps.ts` + `steps.test.ts`：定义纯状态与 `caption`（含 `$…$`）。
  - 画布组件：使用 `<SvgStage>` 与 `FlowPath`、`VisualBar`、`SvgScrubber`、`SvgTex` 渲染固定坐标 SVG 舞台，使用 `toneStrokeVar` / `toneFillVar` 保持明暗主题自适应。
  - 外壳组装：`<InteractiveFigure title="图 1：…" demo={seq.demo} controls={...} caption={...}>`；交互 state 放在 `InteractiveFigure` 外层，切换 `<dialog>` 全屏时不丢失。

### 在文章中使用

```mdx
import MatMul from './MatMul';

<MatMul
  client:visible
  title="图 1：$C = AB$ 的逐元素计算"
  a={[
    [1, 2],
    [3, 4],
  ]}
  b={[
    [5, 6],
    [7, 8],
  ]}
/>
```

## 四、交互方式

| 操作            | 鼠标 / 触控                | 键盘（组件聚焦时）  |
| --------------- | -------------------------- | ------------------- |
| 模式切换        | 点击 `<Segmented>` 按钮    | Tab / Enter / Space |
| 拖动进度 / 参数 | 拖动 `<Slider>` 或游标轨道 | ← / →               |
| 重置 / 重播     | 标题栏重播按钮             | R                   |
| 自动演示 / 停止 | 标题栏演示按钮             | Space               |
| 全屏放大 / 关闭 | 标题栏展开按钮 / 遮罩 / ×  | F / Esc             |

## 五、规范边界

| 层            | 允许                                               | 禁止                                                        |
| ------------- | -------------------------------------------------- | ----------------------------------------------------------- |
| 算法（core）  | 纯 TS、类型、算术                                  | React、DOM、颜色、Motion                                    |
| 画面（React） | 原生 Motion、SVG 原语、令牌（`Tone` / `--wisp-*`） | 硬编码十六进制颜色、渐变、阴影、Tailwind 色阶、`dark:` 变体 |
| 样式（CSS）   | `@layer utilities { … }`                           | 未分层覆盖 `.prose`、圆角 > `4px`、负字距                   |

- SSR 阶段保持初始渲染确定（`useIsClient` / `usePhaseSequence` 自动保证 SSR 与水合零偏差）。
- 颜色限制：单张图非中性（slate）色相最多 3 种，可通过 `assertMaxHues(...)` 在测试中校验。
