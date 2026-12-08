# 交互图解组件（Interactive）

用于分步推导算法原理、张量映射、哈希分桶、注意力机制与硬件流水线调度。基于 React 19 + Motion（`motion/react`），采用画布优先（canvas-first）的纯语义 SVG 原语与直接操控积木，以 Astro island 的形式嵌入 MDX。

**主题只提供通用积木**（`astro-wisp/interactive`），不内置具体图解。文章私有的交互组件直接放在文章目录的 `interactive/` 或就近目录下，跨文章复用的领域原语留在站点公共目录，这样文章自包含，不用的图解也不会进入其他页面包。React、react-dom、motion 是主题的可选 peer 依赖。

## 1. 分层与目录约定

```text
packages/astro-wisp/src/interactive/
├─ index.ts                     # astro-wisp/interactive（core + React）
├─ core/                        # astro-wisp/interactive/core：纯 TS，不依赖 React 或 DOM
│  ├─ step.ts                   # Step<S> = { label?; caption; state }
│  ├─ format.ts                 # 数字、矩阵格式化
│  ├─ tones.ts                  # Tone（语义色 | hue）→ var(--wisp-sem-*) / var(--wisp-hue-*)
│  ├─ tones.generated.ts        # 由调色板生成（pnpm tokens）
│  └─ math.ts                   # 行内公式切分 parseInlineMath / plainInlineMath / splitFigureLabel
├─ react/
│  ├─ InteractiveFigure.tsx     # 外壳：header 工具条 + 舞台 + 直接操控区 + 图注 + 原生 dialog 全屏
│  ├─ Controls.tsx              # Segmented 分段切换、Slider 滑块
│  ├─ SvgPrimitives.tsx         # SvgStage、FlowPath、VisualBar、SvgScrubber、SvgLegend、InteractiveCell、SvgTex
│  ├─ useTimeline.ts            # useTimeline 连续时间轴、usePhaseSequence 阶段因果节拍控制器
│  ├─ tokens.ts                 # toneStrokeVar / toneFillVar / assertMaxHues / useIsClient
│  ├─ InteractiveIcon.tsx       # Lucide 内联控制图标
│  ├─ labels.ts                 # 界面文字（中文 / 英文，随站点语言；可逐项覆盖）
│  └─ RichText.tsx              # KaTeX 行内公式渲染与 SSR 采集缓存
└─ interactive.css              # 由交互组件引入，只在用到交互图解的页面加载

文章私有目录（例：src/content/posts/<slug>/）
├─ MatMul.tsx                   # 组装 <InteractiveFigure>、<SvgStage>、<Slider>、<Segmented>
├─ matmul.ts + matmul.test.ts   # 纯数据与步进状态生成 + vitest 校验
└─ matmul.css                   # 文章局部样式（@layer utilities）
```

## 2. 编排与设计规范

1. **算法与状态是纯函数**：通过 `(input) => Step<S>[]` 预生成全部步骤，渲染逻辑只依赖当前 `state` 与交互参数（滑块、分段模式、点击单元）。
2. **画布优先 SVG 原语**：用 `<SvgStage>` 固定坐标系画布配合 `<FlowPath>`、`<VisualBar>`、`<SvgScrubber>`、`<SvgLegend>`、`<InteractiveCell>`、`<SvgTex>` 构建交互图解；直接操控控件（`<Slider>`、`<Segmented>`、`.wisp-play-btn`）紧贴舞台下方放置于 `.wisp-canvas-controls`。
3. **时间轴与因果节拍**：连续动画使用 `useTimeline`（SSR 输出 `initialT`，客户端由 `requestAnimationFrame` 驱动，遵循 `prefers-reduced-motion` 与离屏暂停）；分阶段因果播放使用 `usePhaseSequence`（SSR 输出终态 `beat = beats - 1`，透传 `demo={seq.demo}` 到 `<InteractiveFigure>`）。
4. **颜色与几何硬约束**：只能使用 `Tone`（`toneStrokeVar` / `toneFillVar`）或 `var(--wisp-*)` 语义令牌，单图非中性（slate）色调最多 3 种（可用 `assertMaxHues` 校验）；禁止十六进制颜色、渐变、阴影、毛玻璃、胶囊圆角及 `rx="2"`；所有圆角只用 `3px` 或 `4px`。
5. **原生全屏推演**：外壳自带 `<dialog>` 全屏按钮（`F` 键触发，`Esc` 关闭并归还焦点），`children` 支持 render prop `({ expanded }) => …` 在宽画布下展开布局，且保持当前状态不断开。

## 3. 交互与无障碍约定

| 操作            | 鼠标 / 触控                    | 键盘（InteractiveFigure 获得焦点时） |
| --------------- | ------------------------------ | ------------------------------------ |
| 切换模式 / 选项 | 点击 `<Segmented>` 按钮        | Tab / Enter / Space                  |
| 调节参数 / 步骤 | 拖动 `<Slider>` 或时间轴游标   | ← / →（控件内或图解定义的方向键）    |
| 重置 / 重播     | 标题栏重播按钮（rotate-ccw）   | R                                    |
| 自动演示 / 停止 | 标题栏演示按钮（play / stop）  | Space                                |
| 全屏查看 / 退出 | 标题栏全屏按钮 / 遮罩 / × 按钮 | F / Esc                              |

- 说明区 `.wisp-canvas-caption` 置于 `aria-live="polite"` 容器中（播放态自动切为 `off` 避免朗读干扰）。
- `<MotionConfig reducedMotion="user">` 自动尊重系统的 `prefers-reduced-motion: reduce` 设置。
- **SSR 兜底**：无 JS 时依然静态呈现完整的 SVG 舞台、KaTeX 公式与图注说明。推荐使用 `client:visible`。
