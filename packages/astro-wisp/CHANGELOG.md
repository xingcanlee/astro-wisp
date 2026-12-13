# Changelog

版本遵循 [semver](https://semver.org/lang/zh-CN/)。配置项、可覆盖组件的名称与 props、`astro-wisp/*` 导出的不兼容改动只出现在主版本（0.x 期间为次版本）。

## 0.8.6 (2026-12-13)

- 新增可选的 `mermaid.adaptive`。在窄屏下提供消息、类关系、分支和紧凑流程图视图，保留原图、打印与放大入口。
- 改善混排段落、标题换行、图注操作、窄屏导航和页尾停靠。全屏表格保留可容纳的行名列，打印时释放滚动区域。
- 检查 draw.io 箭头终段和目标锚点，补充导出及复核说明。

## 0.8.5 (2026-12-13)

### 修复与调整

- 写作检查支持含嵌套方括号和转义方括号的图片描述，继续核对图片路径。单条列表过长改为编辑提示，不再阻断严格检查。
- 更新写作与图表指南，区分主题通用规则和站点约定。补充 Windows 图表文字度量样例，隔离浏览器测试与本地开发服务。

## 0.8.4 (2026-12-13)

### 修复与调整

- 对齐系列导航与文章目录，简化章节标题。调整搜索结果、标签和归档筛选，保留读者的筛选位置。
- 改进中文段尾标点、代码换行、引用与数学公式的排版。宽表格显示滚动提示和放大入口。
- 桌面和触屏上的放大、源文件与 draw.io 操作统一排在图注下方，避免遮挡图面。
- 将交互图参数集中在画布下方，按需显示重置操作，改善全屏缩放、键盘焦点与触控体验。

## 0.8.3 (2026-12-12)

### 修复与调整

- 改善窄屏长文阅读。章号与标题同行，小节标题均衡换行，公式编号单独排版。代码续行保留缩进，长文本对照表支持按列停靠。
- 修复交互图工具栏、长滑杆标签与全屏控件越界。全屏画布支持适应窗口、原始尺寸和两倍放大。触屏步进按钮增大到 44px，减少动态效果时默认停止自动推演。
- Mermaid 图按正文宽度保留自然高度。灯箱增加原始尺寸入口和拖动提示，触屏下的放大与下载操作并排显示。避免重复朗读已有整图说明的数学字形。
- 优化窄屏导航和返回顶部按钮，归档页增加紧凑的系列筛选。搜索优先展示标题命中并标出匹配词，系列总览和阅读进度分别计数。

## 0.8.2 (2026-12-08)

### 修复与调整

- **Mermaid（Pele）行内等比缩放与高度上限**：移除 `.wisp-pele-body` 的横向滚动与 `75%` 最小宽度下限，改为在正文栏宽内按比例完整缩放并限制最大高度（桌面 `min(68vh, 36rem)`，移动端 `55vh`），避免宽图横向截断或高图过度拉长页面；点击打开全屏 Lightbox 仍支持无约束缩放与拖拽；同步更新 `DESIGN.md` 与样式单元测试。
- **`wisp-writer` 校稿规则微调**：小标题允许简短行内代码符号（仍禁止纯文本 `O(...)` 公式），将粗体词头结构化列表单条上限由 80 字放宽至 180 字，并同步更新 `style-guide.md` 与单测。

## 0.8.1 (2026-12-08)

### 修复

- **SVG 交互画布无障碍层级与全屏尺度收敛**：将 `SvgStage` 的根元素角色由 `role="img"` 调整为 `role="group"`，避免包含可聚焦 `InteractiveCell` 子节点时触发 `nested-interactive` 无障碍告警；为全屏弹窗内的 `.wisp-svg-stage` 补充高度上限自适应，防止高纵横比 SVG 在大屏弹窗中触发舞台垂直溢出。

## 0.8.0 (2026-12-08)

### 破坏性变更

- **`astro-wisp/explainers` 全量更名升级为 `astro-wisp/interactive`**：导出子路径由 `astro-wisp/explainers` 与 `astro-wisp/explainers/core` 迁移为 `astro-wisp/interactive` 与 `astro-wisp/interactive/core`；移除旧版 `Explainer`、`Matrix`、`Cell`、`Stage`、`TexLabel` 与 `useExplainer`，同步更新 `Lightbox`、`Toc` 的选择器为 `.wisp-interactive` 以及全套文档、skills 与 E2E 测试。

### 新增与增强

- **统一画布优先交互组件套件**：提供 `InteractiveFigure`（单播放钮标题栏 + 全屏弹窗）、`Segmented`、`Slider`、`SvgStage`、`FlowPath`（流动粒子与脉冲高亮）、`VisualBar`、`SvgScrubber`、`SvgLegend`、`InteractiveCell`、`SvgTex`，以及连续/离散动画控制器 `useTimeline` 与 `usePhaseSequence`（支持 `jumpTo` 阶段跳拍、自动入屏循播与里程碑同步）。

## 0.7.12 (2026-12-08)

### 修复与增强

- **Pele 类图文字防溢出与层次着色**：移除 `genPele()` 中 `.pele-member` 的 `--wisp-font-mono` 覆写（改为保留比例字体 `--pele-font` 并微调至 `12.5px`），消除类图成员签名相对 Pele 盒宽计算偏宽造成的右边界溢出；同时为类图节点按序轮换蓝 / 青 / 紫 / 琥珀边框与标题色以强化模块层次。

## 0.7.11 (2026-12-08)

### 新增与变更

- **宽屏阅读与图表栏宽自适应**：`global.css` 在 `>= 80rem` 与 `>= 90rem` 断点分别将 `--wisp-measure` 放宽至 `45rem`（`720px`）与 `48rem`（`768px`）并重算 `--wisp-shell`；`diagram-figure.css` 允许带 `--wd-w` 的矢量图适度舒展至 `min(100%, calc(var(--wd-w) * 1.15))`；`wisp-diagram` `WIDE_PX` 对齐至 `760px`。
- **Pele（Mermaid）语义层级着色**：`genPele()` 为流程图、时序图、类图与状态图注入纯 `--wisp-*` 语义令牌配色（子图分区淡底、决策菱形与起止节点的物理区分、类图等宽签名与时序图控制帧层次），替代全灰单色块。
- **暗色模式配图纸背衬底与 `<details>` 折叠打磨**：`figure.css` 在暗色模式下为位图与独立论文 SVG 提供低亮度暖纸衬底（无硬编码 hex），避免白底贴片或黑线丢失；`prose.css` 为 `<details>` 补充悬停/展开边框提示与底部留白。

## 0.7.10 (2026-12-07)

### 修复

- **讲解组件全屏弹窗高度与舞台裁切修复**：将 `.wisp-explainer__dialog` 高度从 `height: auto` 改为 `height: fit-content`、打开态设为纵向 flex 容器（`.wisp-explainer__inner` 上限 `calc(92dvh - 2px)`），消除 `dialog:modal` 垂直拉伸造成的底部大块空白；移除宽屏下写死的 `.wisp-explainer__stage` 高度 `min(62dvh, 520px)`，让舞台随内容自然撑开并仅在超屏时滚动；全屏态禁用内联舞台高度棘轮 `useStageRatchet`，并为全屏舞台挂载 `data-wisp-vscroll` 细滚动条。

## 0.7.9 (2026-12-04)

### 新增与变更

- **全站静态检索与归档即时过滤**：新增 `search.json` 静态索引与原生 `<dialog closedby="any">` 检索面板 `<Search />`（支持 `/` 与 `Ctrl/Cmd+K` 快捷键、键盘方向键选择、IME 安全 `Enter` 及 `CommandEvent` / `closedBy` 渐进降级），新增 `features.search` 与 `routes.search` 配置开关（默认开启）及 `virtual:wisp/components/Search`；`Header.astro` 新增 44×44 检索入口；归档页（`archive.astro`）新增即时关键词过滤输入框。
- **现代 Web 平台特性与交互升级**：
  - `CopyButton.astro` 为 `command="--copy"` / `commandfor` 补充 `!('CommandEvent' in window)` 点击降级，保障 Safari 与旧版 Firefox 正常复制代码。
  - `lightbox.css`、`Citations.astro`、`prose.css`、`Toc.astro`、`SeriesNav.astro` 将 `transition-behavior: allow-discrete` 从 `transition` 简写拆出独立声明，防止旧浏览器整条丢弃过渡动画。
  - `Lightbox.astro` 支持表格全屏弹窗查看（配合 `rehype-a11y` `data-wisp-mid` 中等列宽保护）、打开时短暂显示底部缩放控制条提升可发现性、为矢量图新增 SVG 下载按钮，并将遮罩点击关闭改为 `!('closedBy' in HTMLDialogElement.prototype)` 边界检测。
  - `Explainer.tsx` 与 `explainers.css` 迁移至 `@container wisp-explainer` 容器查询、`@supports (anchor-name: --a)` CSS Anchor Positioning 阶段标签底线、`<dialog closedby="any">` + `@starting-style` 顶层出入场动画，并补充 `aria-keyshortcuts`。
  - `Toc.astro` 为折叠 `h3` 分组接入 `hidden="until-found"` + `beforematch` 支持页内查找自动展开；`SeriesNav.astro` 为系列标题增加 `text-wrap: balance`。
  - `Base.astro`、`Post.astro`、`routes/index.astro`、`global.css` 新增 `viewport-fit=cover`、`<link rel="expect" blocking="render">`、方向性跨文档过渡（`next` / `prev`）及 `speculationrules` 升级（`prefetch: moderate` + 章节/目录 `prerender: moderate`）；`code.css` 将触控加高断点收紧至 `<48rem`；`prose.css` 为文末 `.wisp-notes` 启用 `content-visibility: auto`；`routes/index.astro` 与 `utils/posts.ts` 升级为 ES2023 `toSorted()`。
- **文档同步**：同步更新 `packages/astro-wisp/DESIGN.md`。

## 0.7.8 (2026-12-03)

### 修复与调整

- **还原极简页脚**：移除 `Footer.astro` 中的系列与站点导览区（`.wisp-footer-nav`），恢复为与顶栏同一外框的单行版权 + GitHub/订阅图标收尾，并同步更新 `DESIGN.md` 与 E2E 视觉基线。

## 0.7.7 (2026-12-03)

### 新增与变更

- **首页扉页双栏导航与修订记录日期去重**：新增 `home.startLabel` 配置项；扉页支持右侧系列快速跳转栏与修订记录同日合并显示。
- **归档页与标签页组织升级**：新增 `taxonomy.tagGroups` 配置项，标签页支持显式分组或自动拆分为「核心主题 / 细分专题」；标签文章列表按系列顺序 + `series.order` 排序（新增 `sortPostsBySeries()`）；归档页支持按系列视图与按年份视图切换。
- **系列进度与总览篇对齐**：新增 `formatSeriesPosition()`，当首篇为无编号总览且后续为编号章节时，书眉、系列栏与上一篇/下一篇计数排除总览篇，使章节号与进度对齐；同时间文章排序新增按 `series.order` 升序。
- **页脚站内导览与分类路由联动**：`Footer.astro` 新增系列与站点导航栏；`Post.astro` 与 `PostMeta.astro` 仅在 `routes.categories` 启用时渲染分类链接。

### 修复与样式调整

- **正文表格与公式排版**：`rehype-a11y` 为短关系行内公式标 `data-wisp-math-short` 防断行，为长表头标 `data-wisp-wrap`、紧凑数值单元格标 `data-wisp-num`，并在表格多符号公式逗号后插 `<wbr>`；KaTeX 行内/块级字号微调至 `0.96em / 1.06em`；行内代码静态浅底令牌微调至 `6%/7%`（容器内 `5%/7%`）并收紧内边距。
- **标题锚点防孤立与组件交互细节**：`CopyButton.astro` 将标题末尾字符与锚点包裹在 `.wisp-heading-tail` 防锚点单独折行；`Toc.astro` 改用被动 `rAF` 滚动监听并兼容 `aria-current="location"`；`Lightbox.astro` 优化宽屏/触屏放大按钮定位与最小触控尺寸；`BackToTop.astro` 移除窄屏半透明降级；同步更新 `DESIGN.md`、`wisp-diagram/SKILL.md` 及 E2E 测试与视觉快照。

## 0.7.6 (2026-12-02)

### 修复

- **Mermaid 边标签背景遮罩**：将 `genPele()` 生成的 `--pele-bg` 由 `transparent` 修正为 `var(--wisp-bg)`（Callout / 引用块内部继承 `--wisp-surface`），消除边标签（`.pele-edge-label rect`）被连线贯穿形成的“删除线”视觉故障。
- **图表全屏按钮顶部右侧固定**：`Lightbox.astro` 改将图表与 Mermaid 的 `.wisp-lightbox-trigger` 直接挂载到外层不滚动的 `figure.wisp-figure`，并固定于图上方留白带右上角（`inset-block-start: -2rem`）；桌面端存在 `.wisp-fig-actions` 工具条时自动错开 `2.75rem` 并排显示，避免遮挡节点及随横向滚动条漂移。
- **表面容器内行内代码静默底色令牌 `--wisp-inline-code-surface-bg`**：由 `genTokens()` 预计算浅色 `rgb(... / 6%)` / 深色 `rgb(... / 10%)` 半透明墨色令牌，供 `details` / `blockquote` / `.wisp-callout` 内部行内代码使用，消除淡彩提示块上的纯白切块感与 LightningCSS `light-dark(color-mix(...))` 降级异常。

## 0.7.5 (2026-12-01)

### 修复

- **行内代码静态令牌 `--wisp-inline-code-bg`**：由 `genTokens()` 在编译期按 `7%`（浅色）/ `10%`（深色）将前景色混入纸底预算出 `--wisp-inline-code-bg`（默认 `light-dark(#ececec, #262729)`），替代 CSS 运行时 `light-dark(color-mix(...))`，消除 LightningCSS 生成的 `var(--wisp-fg)` 异常降级规则并统一脚注行内代码底色；`pnpm contrast` 新增行内代码对比度校验。
- **`wisp-diagram` 便携 SVG 导出快照**：将 `portable-excalidraw.svg` 与 `portable-drawio.svg` 快照同步至最新浅色表面/边框调色板。

## 0.7.4 (2026-12-01)

### 新增与变更

- **语义提示块 `<Callout>` 与 Markdown 指令**：新增 `Callout.astro` 与 `rehype-callout` 插件，支持 `> [!NOTE|INTUITION|WARNING|TAKEAWAY]` 语法及 `<Callout>` 组件，复用 Lucide 图标与主题语义色，并保持 `.md` / `.mdx` 管线输出一致。
- **可覆盖品牌标记 `BrandMark` 槽位**：从 `Header.astro` 抽离可由消费站点覆盖的 `BrandMark.astro`（并在 `virtual.d.ts` 声明类型）；页眉字标移除负字距，书眉系列切换按钮补全 `aria-expanded="true"`。
- **首页信息密度与版面收紧**：新增 `home.lead` 与 `home.colophonExtra` 配置项；桌面端首屏标题区垂直留白收紧至 `4.25rem / 3.25rem`；「最近更新 / 修订记录」与「关于」区放宽至与目录区对齐的完整 `.wisp-shell` 宽度。
- **标题直达锚点与分享元信息**：`CopyButton.astro` 为正文 `h2`/`h3` 自动注入复制直达链接的锚点按钮；`Base.astro` 新增 `imageWidth` / `imageHeight` props 以输出 `og:image:width` / `og:image:height`。
- **系列导览交互优化**：桌面端（`>= 80rem`）系列栏默认展开（并持久化到 `localStorage['wisp-series-open']`），`PrevNext` 补全 `系列名 · n / N` 位置信息。

### 修复与样式调整

- **浅色主题对比度与弱色修复**：抬升浅色默认 `surface`（`#f1f1ed`）、`surface-2`（`#e7e7e1`）与 `border`（`#dbdbd3`），同步更新 `tokens.css` 与 `wisp-diagram` 调色板/素材库资产；将讲解器步骤序号及脚注回跳链接从 `--wisp-subtle` 修正为 `--wisp-muted`。
- **正文细节打磨**：行内代码背景改为随正文字色混合的 `light-dark()` 高辨识浅底，代码块字号微调至 `0.84375rem`、桌面端工具栏常驻透明度提高至 `0.85`；补充 `blockquote` 署名（`footer`/`cite`）与 KaTeX `\tag` 公式编号样式。

## 0.7.3 (2026-11-26)

### 变更与修复

- **依赖升级**：升级 `astro` 至 `^7.4.13`（含可变字体 `<Font preload>` 修复、水合岛屿重复 CSS 修复与构建期内存优化）、`@astrojs/react` 至 `^7.1.9`、`@astrojs/markdown-remark` 至 `^7.3.10`（修复 `unified()` 标题 `{` 转义与 MDX 静态 SVG/样式优化）、`@astrojs/mdx` 至 `^8.1.6`、`@astrojs/sitemap` 至 `^3.7.6`。
- **文档与规范**：完善 `packages/astro-wisp/DESIGN.md` 硬不变量总表与验证核对清单，补充 `AGENTS.md` 协作规范入口。

## 0.7.2 (2026-11-26)

### 修复

- **表格 `scroll-state` 布局死循环与 KaTeX 单元格 `data-wisp-prose` 误判**：移除 `@container scroll-state(scrollable: ...)` 内对第 2 列 `padding-inline-start` 的几何修改，消除临界宽度下滚动溢出与折行的 60fps 振荡；`rehype-a11y` 在计算单元格视觉宽度时跳过 `<math>`、`<annotation>`、`.katex-mathml` 子树及零宽空格 `\u200B`，避免短公式列被误标 `data-wisp-prose` 强撑 `min-width: 11.5em`。
- **跨浏览器样式与交互降级**：将 `Toc` 的 `a[aria-current="location"]` 与 `:target-current` 拆分为独立规则（`:target-current` 包入 `@supports selector(:target-current)`）并保护 `querySelector`；为 `global.css` 滚动驱动渐隐遮罩与 `ReadingProgress` 增加 `@supports (animation-timeline: scroll())` 保护；为 `BackToTop` 增加 `@supports not (container-type: scroll-state)` 的被动 `rAF` 控显回落；为 `Citations` 增加非原生 `interestfor` 的悬停/键盘聚焦预览降级。
- **交互讲解器标签栏与窄屏图形排版**：`6–8` 步带标签的 `Explainer` 在正文 `42rem` 栏宽内自动切为 `3` / `4` 列双行网格（全屏对话框 `>= 60rem` 恢复单行），窄屏（`<= 40rem`）改为 `2` 列网格，避免标签文字截断；补齐 `.wisp-pele-body` 窄屏 `0.5rem` 外扩，与 `.wisp-diagram-body` 保持一致。
- **`wisp-diagram` 正交折线预设**：正交边默认 `jettySize` 改为 `10` 以收紧节点间距（`8b803b1`）。

## 0.7.1 (2026-11-25)

### 新增与变更

- **Pele 图表内联公式渲染**：`remark-pele` 新增 `mathjax-full` 渲染支持（受 `features.math` 控制），Mermaid 节点与边标签内的 `$$...$$` 行内公式在构建期转为与正文一致的矢量排版。
- **`astro dev` 图表产物热重载**：开发服务器自动监听 `.wisp.svg` 与 `diagrams.manifest.json` 的新增、修改和删除事件并触发模块图失效与全页刷新，运行 `pnpm diagram build` 后无需手动重启 `pnpm dev`。
- **`wisp-diagram` 论文级图元库与正交路由预设**：素材库与速查表新增降维/升维梯形、算子圆（`⊕` / `⊗` / `·`）、KV/HBM 存储圆柱、路由决策菱形、多头叠卡、微缩矩阵与 MoE 专家激活条带；正交折线模板默认补充 `orthogonalLoop=1;jettySize=auto;` 增益参数。

### 修复

- **内联 `.wisp.svg` CSS 级联优先级与令牌缺失**：`prepareSvg()` 内联 SVG 时剥离独立预览用的无层 `<style data-wisp-vars="1">` 块（磁盘上的独立 `.wisp.svg` 文件仍完整保留以便离线查看），并在 `diagram.css` 补全 `--wd-subtle`、`--wd-surface-2`、`--wd-accent` 与 `--wd-font-mono`，修复无层内联样式压过 `@layer utilities` 导致 Windows 图表汉字回落到微软雅黑及手动切换明暗主题时图表色板不跟随的问题。
- **draw.io 行内公式视觉放大补偿**：`diagram-figure.css` 与 `wisp-diagram` 导出器统一对 `svg.wisp-d mjx-container` 设 `font-size: 0.85em`，抵消 MathJax SVG `ex` 基准（`0.442em`）与 Inter x-height（`0.545em`）造成的视觉放大。

## 0.7.0 (2026-11-25)

### 破坏性变更

- `astro-wisp/explainers` 移除旧播放器导出 `Player`、`PlayerProps`、`usePlayer`、`PlayerApi`、`PlayerIcon`、`PlayerLabels`、`SPEEDS`、`BASE_INTERVAL_MS`、`stepDelay`、`nextSpeed`、`Speed`，统一收口到新版 `Explainer`、`useExplainer`、`ExplainerIcon` 与 `ExplainerLabels`。

### 新增与变更

- **舞台优先交互讲解器（`Explainer`）**：重构交互讲解器外壳为顶栏工具条 + 顶部语义阶段 Tab / 发丝线刻度进度条 + 正文舞台 + 原生 `<dialog>` 全屏视图，新增 `stageMinHeight`（消除跨步骤高度跳变）、`ExplainerStageContext`（暴露 `replayKey` / `expanded` / `reducedMotion` / `total`）、`MAX_TABS`、`Reserve`、`StepCount` 与 `useExplainer` 状态机。
- **步骤时间线协议扩展**：`Step<S>` 新增 `label?: string` 与 `duration?: number`，`record()` 第二个参数支持 `EmitOptions`（`focus` / `label` / `duration`），同步更新 `DESIGN.md`、讲解器文档与单元/E2E 测试。

## 0.6.4 (2026-11-24)

### 新增

- **全视口缩放与自由拖拽 Lightbox**：点击图片/图表或图角放大按钮打开全视口纸白画布检视器，内联 SVG 自动缩放至视口舒适区（上限 1.65×），支持光标锚点滚轮缩放、触控板捏合与平移、全类型图体（位图、Mermaid、draw.io/Excalidraw）开箱及缩放后 2D 自由拖拽（带安全留边防拖丢）、触屏双指捏合、双击/双触切换放大复位与键盘快捷键，SVG 交互结束后重算矢量尺寸保持文字与公式锐利；底部细线控制条与题注平时隐藏，仅在指针移动、聚焦或偏离初始视图时淡入。

### 修复与变更

- **版面宽度与对齐**：交互讲解组件 `Explainer` 默认改为 `wide = false`（按需显式开启 `wide`），移除单侧目录页 `.wisp-wide` 向左空栏的非对称外扩；桌面端代码块 `.wisp-code` 与表格 `.wisp-table` 与正文左右边线严格齐平。
- **中文段落折行**：移除正文段落与列表上的 `text-wrap: pretty`，恢复中文贪心占满行宽后按避头尾规则换行的自然排版。
- **设计规范文档**：`packages/astro-wisp/DESIGN.md` 全面改写为地道英文规范并同步最新 Lightbox 与版面约束。

## 0.6.3 (2026-11-24)

### 变更

- **`wisp-writer` 风格指南升级**：支持自然短问句与场景式 `h2`/`h3` 小标题（同时禁止标题放代码与纯文本复杂度 `O(...)`），增加屏幕阅读节奏建议、反论文直译腔与冗余副词约定，统一弯引号 `“”`、禁反引号包裹纯数字，并禁止 `- **黑话词头**：长段解释` 的 PPT 提纲列表体。
- **`check_post.py` 校验规则扩展**：新增 `heading-code`、`quote-mixed`、`ppt-bold-bullet` 与 `backtick-number` 四条告警规则及对应单测。

## 0.6.2 (2026-11-23)

### 修复与变更

- **桌面端无箭头圆角滚动条**：恢复桌面端悬停设备下 Chromium/WebKit 的 `::-webkit-scrollbar` 极细圆角悬浮滑块与 `--wisp-sb` 悬停/聚焦/拖拽渐显（不在 `html` 与容器上设 `scrollbar-color` 以免 Chromium 121+ 回退至带步进箭头的原生滚动条），同时保留 0.6.x 的高对比滑块变量与 `forced-colors` 回退，并将标准 `scrollbar-width: thin` / `scrollbar-color` 限定在 Firefox 与触屏设备（`@media (hover: none)`）。
- **`wisp-writer` 术语规范同步**：明确首次出现的英文缩写统一采用 `缩写（English Full Name，中文说明）`、非缩写英文术语采用 `English Term（中文说明）`，禁止倒写成“中文（缩写）”。

## 0.6.1 (2026-11-19)

### 修复

- 移除正文脚注、图表、交互讲解器与首页区块上的 `content-visibility: auto`，修复长文向下跳转目录或脚注时因高度延迟展开导致的滚动落点偏移及整页截图空白。
- 修复点击目录项后 `scrollend` 早于 `hashchange` 解锁导致的激活状态被覆盖问题。

## 0.6.0 (2026-11-19)

### 破坏性变更

- 主题配色机制从 `<html data-theme>` / `localStorage['wisp-theme']` / 三态按钮彻底迁移为原生 `<meta name="color-scheme" content="light dark">` + CSS `light-dark()` + `localStorage['color-scheme']` 与两态 `aria-pressed` 主题开关，移除历史兼容代码与回退分支。

### 新增与变更

- **原生交互与现代 CSS**：阅读进度条改用纯 CSS Scroll-Driven Animation（`animation-timeline: scroll(root block)`，零 JS）；灯箱改用 `<dialog closedby="any">` + `command="close"` / `commandfor` + `@starting-style`；引用预览改为构建期 `<div popover="hint" role="tooltip">` + `interestfor` + CSS Anchor Positioning（`position-area` / `position-try-fallbacks`）；接入 `<meta name="text-scale" content="scale">`、Speculation Rules 预取、`interpolate-size` 与 `::details-content` 折叠动画、View Transitions、`100dvh` 与 `@media (forced-colors: active)` 适配。
- **讲解器与主题工具**：`usePlayer` 新增 `pause()`；更新调色板令牌生成（`tokens.css` / `pele.css` / `diagram.css`）与 `DESIGN.md`。

### 无障碍与修复

- 移除首页冗余的 `section[role="region"]` 地标；`rehype-a11y` 自动为表头 `th` 补全 `scope="col" | "row"` 并为 `h2–h6` 补充 `tabindex="-1"`；灯箱隐藏标题改为 `<h2 class="wisp-sr-only">`；完善代码块折叠 `aria-controls` 与焦点管理；同步更新单元测试、E2E 与视觉回归快照。

## 0.5.6 (2026-11-18)

### 新增

- **中文字体加载策略**：新增 `fonts.cjkDisplay` 配置（`'swap' | 'fallback' | 'optional'`，默认 `'swap'`），通过 `virtual:wisp/cjk-font-url` 控制思源黑体分片的 `font-display`。
- **度量对齐回退字体**：内置本地 `@font-face` `Wisp CJK Fallback`（`ascent-override: 116%; descent-override: 28.8%; line-gap-override: 0%`），并在等宽字体栈补入 `Microsoft YaHei`，消除字体切换前后的行高跳变与中文代码注释回退中易宋体的问题。

### 变更

- **字体与样式性能**：预加载 `JetBrains Mono`、`KaTeX_AMS-Regular` 与 `KaTeX_Size1-Regular`；按调色板手写字体栈与页面实际手绘图按需注册并预加载 `Excalifont`；交互讲解组件 `RichText` 复用 SSR DOM 的 `data-tex` 公式缓存，免除客户端重复下载 `katex.js` 与重复引入 KaTeX 样式；流式加载长代码块在首帧即保持折叠高度。
- **级联层与打印样式**：令牌、Pele 与图表样式纳入 `@layer theme` / `@layer utilities` 并补齐 `@media print` 浅色令牌重置与页面外框隐藏规则；百行/千行代码块自动扩展行号列宽。

### 修复

- **中文排版细节**：标题末尾汉字注入 `\u2060` 防止目录、系列栏与归档页出现单字成行；行内公式后紧接中文闭标点时补充 `data-wisp-kinsoku` 防行首落单；正文紧邻汉字的非脚注链接补充 `data-cjk-start` / `data-cjk-end` 间距。
- **移动端表格与交互无障碍**：解除窄屏表格单元格换行及 `> table` 宽度与 `[data-wisp-overflow]` 的耦合，消除字体加载时机引发的布局振荡与宽度双稳态；`Lightbox` 放大入口改为原生 `<button>` + CSS `mask` 图标并支持键盘唤醒与焦点还原；返回顶部按钮自动避让底部讲解器控制栏；修复带 `base` 子路径站点 `rss.xml` 链接重复拼接前缀的问题。

## 0.5.5 (2026-11-18)

### 变更

- `wisp-writer` 移除 `check_post.py` 中机械的 `MAX_PARA = 300`（`long-paragraph`）与 `MAX_MERMAID_LABEL = 12`（`mermaid-label-long`）字数限制；更新 `style-guide.md` 补充正面判断、禁防御性套话与业界共识术语准则。

### 修复

- `wisp-writer` 收紧 `similar_names` 标签与分类相近判定为仅大小写、空白、下划线或连字符差异，修复 `DSA`、`CSA`、`NSA` 等独立短技术缩写被编辑距离误报 `tag-similar` 的问题。

## 0.5.4 (2026-11-15)

### 变更

- 图表操作栏（`源文件` / `draw.io`）在移动端与触屏设备上统一复用与桌面端一致的 `1px` 细边框、`4px` 圆角、实色底与 `1px` 竖向分隔线工具条外观，同时保留 `>= 44px` 链接触控热区。
- 窄屏折叠系列导航补齐当前篇左侧 `2px` 强调色短竖标；窄屏折叠目录补齐左侧连续 `1px` 导轨、当前节 `2px` 强调色激活条与 `500` 字重，以及 `h3`（`0.78125rem`）字号层级和对齐的编号列宽度。
- 首页「修订记录」拆出独立章节编号列，并在 `< 40rem` 窄屏保留首行「`日期 · 系列名`」+ 次行通栏标题展示；交互讲解进度条在触屏与无悬停设备上常显滑块并将滑轨热区扩展至 `36px`；`<= 40rem` 要点块（`blockquote`）与折叠块（`<details>`）左右内衬统一为 `1rem`。

### 修复

- 移除标题与列表上的强制 `text-wrap: balance` / `pretty` 及 `word-break: keep-all`，并为斜杠路径与长技术标识（`CamelCase`、`snake_case`、模块点号属性，含正文 `h1–h6` 及行内 `<code>`）注入语义子词 `<wbr>` 断点，修复移动端章节与小节标题未占满一行即提前换行的问题。

## 0.5.3 (2026-11-15)

### 变更

- `<details>` / `<summary>` 折叠块纳入主题默认排版样式，带 Lucide chevron 旋转指示、`var(--wisp-bg)` 嵌套行内代码底色与 `prefers-reduced-motion` 适配。
- 窄屏（`<= 40rem`）宽表格改为 `width: max-content` 横向滚动，首列 sticky 上限收紧并为非首列与 `[data-wisp-prose]` 列提供更合理宽度；正文图解画布在窄屏扩展 `-0.5rem` 横向边距。
- 窄屏归档页将系列副标题显示于文章标题下方并隐藏空副标题占位；紧缩窄屏首页与内页（`Page` / 分类 / 标签 / 404 / 页脚）的垂直节奏与 `<= 22.5rem` 超窄屏页眉及按钮换行，扩展移动端及粗指针设备上的链接触控热区（`>= 44px`）。
- `<figure>` 内的独立 `.svg` 图像与位图统一保留 `1px` 细边框。

### 修复

- 修复中文文章标题分词在日韩/中文标点（如 `）：`、`、`、`-`、`（`）前后插入 `<wbr>` 导致行首出现孤立标点的问题，并将标题单词容器 `overflow-wrap` 调整为 `break-word`。
- 修复窄屏 `PrevNext` 在缺少上一篇时下一篇顶部分隔线与外框叠加的双线问题。

## 0.5.2 (2026-11-14)

### 变更

- **图表题注与动作**：`<figcaption>` 独立全宽左对齐；桌面端（`≥40rem` 且有精细悬停指针）将「源文件 / draw.io」动作收进图表右上角微浮层（悬停或键盘聚焦显现），窄屏与触屏回退到题注下方左对齐。
- **侧栏（系列与目录）**：左侧系列栏去掉通高竖灰线，篇目与栏顶标题共用外框左轴，仅在当前篇左外侧悬挂 `2px` 强调色短竖标；右侧目录栏仅在当前活跃节保留 `2px` 强调色指示条；双侧栏 `[data-rail-scroll]` 隐藏滚动条轨道，仅靠上下边缘 `mask-image` 渐隐提示可滚。
- **参考与注释**：文末注释列表去掉左侧竖线，编号列与「参考与注释」标题同左轴对齐；同一条注释被多处引用时不再列出 `↑1 … ↑n` 序号尾巴，合并为单枚 `↑` 回链并按最近一次点击的文内引用精准原路返回；柔化注释内行内代码底色。
- **宽表格排版**：`≥48rem` 向两侧轻度外扩 `1rem`；长描述列（`data-wisp-prose`）保底阅读宽度避免被多列数字挤成窄条；横向溢出时首列吸左固定，三线表顶底与行分隔线连续不遮断。
- **全站四层滚动条**：滑块改用半透明前景色、无步进三角箭头；桌面端页面主滚动条统一为 `6px` 悬浮圆角滑块（消除 Windows 悬空 `▲/▼` 三角箭头）；全部内部滚动容器（`:where(body *)`）通过自定义属性 `--wisp-sb` 在悬停、聚焦或拖拽时即时重绘显现 `4px`（指向滑块 `6px`）悬浮圆角滑块；补齐 `overscroll-behavior`、窄屏折叠目录 `60vh` 限高、窄屏展开系列目录自动滚至当前篇、长引用预览浮层限高滚动，以及超宽容器与灯箱大图的 1D/2D 鼠标按住拖拽平移。

### 修复

- **draw.io 公式抗锯齿**：剥离 `drawio-cli` 导出 MathJax SVG 上关闭抗锯齿的 `shape-rendering="crispEdges"`，修复图表内公式锯齿与发虚。
- **中文页西文斜体与无障碍**：`rehype-a11y` 自动为纯拉丁文 `<em>` / `<i>` 补 `lang="en"`，中文文章里的英文论文标题与术语保持真斜体而不打中文着重号。
- **滚动条与溢出阴影缺陷**：修复 Chromium 下容器 `:hover::-webkit-scrollbar-thumb` 不触发重绘及 `html` 继承 `scrollbar-color` 退回原生灰条的问题；移除 Mermaid 容器残留的渐变滚动阴影与行内 `.katex` 无效滚动声明。

## 0.5.1 (2026-11-11)

### 修复

- **Mermaid 饼图与面积填充**：系列填充改为由 hue 描边色混入背景的中间明度，分隔线保持 1px 背景色，切换浅色 / 深色时标签仍满足对比度要求。
- **中文删除线**：加入 `remark-cjk-friendly-gfm-strikethrough@2.3.2`，`.md` 与 `.mdx` 中 `~~文字。~~后文` 均能正确闭合。
- **脚注升级说明**：更正 0.5.0 的表述；0.5.x 输出仍保留 `.footnotes`、`section[data-footnotes]`、`[data-footnote-ref]`、`[data-footnote-backref]` 与 `#footnote-label`，并在此基础上增加 `.wisp-notes`、`.wisp-cite` 等主题类。

### 测试与示例

- 演示站加入 4 篇系列示例文章，覆盖系列栏、书眉位置按钮、窄屏文首详情和无 JS 回落；系列图表源文件按颜色规范收敛到最多 3 种 hue。
- e2e 增加系列导航覆盖；本版也在 Firefox 与 WebKit 各完整运行一次测试套件，主题行为通过，浏览器专属的 KaTeX axe / clipboard permission 检查保留为测试环境差异。

## 0.5.0 (2026-11-11)

本版调整了图题 class、调色板的 8 个 hue、交互讲解的控制条和含公式标题的锚点 id，**自定义了样式、覆盖了组件或带有图表源文件的站点请先看文末「升级说明」**。

### 新增

- **引用**：GFM 脚注（`正文[^key]` + `[^key]: 出处`，作者语法不变）升级为引用。新增 `rehype-citations` 与 `Citations` 组件：文内标记是带方括号的 teal 上标 `[1]`，相邻引用合并成 `[1, 2]`，读屏名称为「参考 3」；文末是带可见标题「参考与注释」（英文「References」）的编号列表，回链用 Lucide 图标，同一条被引用多次时回链带序号；点击平滑跳转并短暂标记目标，有指针悬停的设备上悬停或聚焦标记会弹出该条注释的预览（Popover API）。
- **图题语法统一**：新增 `rehype-figure`，带标题的独立 Markdown 图片 `![alt](./x.webp '图 05-3：…')` 输出为 `<figure class="wisp-figure wisp-image">` + `<figcaption>`；Mermaid 围栏支持 `caption="…"`（也接受 `title=`）。图、图表、Mermaid、`<Figure>` 共用同一套题注：图号（「图 05-3：」「Figure 2.」「Fig. 2:」）拆成 `.wisp-fig-no`（墨色、600、表格数字），没有图号的不自动编号。位图加 1px 发丝线描边。
- **代码块自动换行**：题注行新增「自动换行」按钮，只出现在会横向溢出的代码块上；读者的选择存在 localStorage `wisp-code-wrap`，对整页代码块生效，首帧前写入，不闪动。新增配置 `features.codeWrap`（默认 `false`）决定站点默认是否换行。打印时一律换行。
- **统一的内部滚动条**：站点自己的滚动容器加 `class="wisp-scroll"` 即可使用主题的细滚动条（有指针的设备上滑块平时透明，指针移入或聚焦时出现）；加 `data-wisp-scroll` 属性还会参与横向溢出的边缘渐隐。
- **交互讲解**：说明和标题里可以写 `$…$` 行内公式（按需懒加载 KaTeX，首屏 SSR 即渲染）；标题开头的图号单独加粗。`astro-wisp/explainers` 新增导出 `RichText`、`Tex`、`loadKatex`、`TexLabel`、`nextSpeed`、`MAX_TICKS`，以及类型 `RichTextProps`、`TexProps`、`TexLabelProps`；`astro-wisp/explainers/core` 新增 `parseInlineMath`、`plainInlineMath`、`hasInlineMath`、`splitFigureLabel` 与类型 `RichSegment`。`usePlayer` 返回值新增 `cycleSpeed`；`PlayerLabels` 新增 `speedCycle`；`Player` 新增 `player` 与 `count` 两个可选 prop。
- **wisp-diagram**：新增 `migrate` 命令，调色板换代后按令牌名改写旧源文件的颜色、线宽和圆角（`migrate --from <旧 palette.json> <文件|glob>... [--check]`），也处理素材库（`.excalidrawlib`、`<mxlibrary>`）和 `drawio-config.json`；`lint` 新增 `hue-count` 警告（一张图超过 3 种 hue，`slate` 不计）；SKILL 新增「颜色怎么用」一节和「调色板换代（migrate）」一节。
- **`--wisp-block-gap`**：代码、表格、公式、图、要点块、讲解组件与前后段落之间共用的块级间距（默认 `1.75em`），可在站点样式里覆盖。
- **构建管线**：新增 `remark-cjk-friendly`，`**文字。**后文` 这类紧挨全角标点的强调也能闭合；主题版本或 Markdown 管线变化时，内容层缓存整体失效（见「修复」）。

### 变更

- **图表（Excalidraw / draw.io）**：题注与动作排在同一行，动作靠右、与题注第一行同基线，窄屏落到题注下一行（触控高度 ≥ 44px）。动作的可见文字缩短为「源文件」和「draw.io」，完整含义在 `aria-label` / `title`；容器由 `.wisp-diagram-actions` 改为 `.wisp-fig-actions`；有题注时 figure 的可访问名称只取题注文字；`.wisp-has-caption` 已删除。
- **调色板**：8 个 hue 的 stroke / fill 全部重调为「印刷油墨」风格（描边是低彩度的深色墨，填充是近纸色的淡洗，暗色同理），新旧对照见下方「升级说明」。图表的圆角由 8px 改为 4px（`diagram.corner-radius`，与页面 box 圆角一致；draw.io 用 `absoluteArcSize=1;arcSize=8`，Excalidraw 用 `roundness: {type: 3, value: 4}`），线宽由 1 / 1.5 / 2.5 改为 1 / 1.25 / 2。图表默认节点改为中性（`surface` 底 + `muted` 1px 描边 + `fg` 文字），颜色只给语义角色，一张图最多 3 种 hue。
- **文章页布局**：
  - 系列栏默认收起，栏顶只留一行吸顶的按钮「系列名 7 / 10 ⌄」，与右侧目录的标题行成对；状态在 `html[data-series="open|collapsed"]`，存 localStorage `wisp-series-open`，首帧前写入；页眉里的「7 / 23 篇」在 ≥80rem 时是同一个开关（按钮）。无 JS 时篇目表完整显示。
  - 目录栏顶改为带文字标签的标题按钮「目录 ⌄」，收起后仍是这一行；篇目在下方独立滚动的层里，标题行不随之滚动。
  - DOM 顺序改为系列 → 目录 → 正文，等于键盘顺序，各自的位置由网格决定；60–80rem 两栏时文首的系列 `<details>` 占正文列第一行。
  - 滚到页面底部时目录高亮最后一节；点击目录项立即高亮被点的那一项。
  - 侧栏标题行贴着外框边线；目录和系列栏的编号列改为 muted 色（编号是读者找位置用的文字，不再用 subtle）。
  - 中文章节标题在构建期按词切分并插入 `<wbr>`，配合 `word-break: keep-all`，只在词边界换行（不再出现「矩 / 阵」）。
- **主题切换**：三种偏好各一个 Lucide 图标（浅色 `sun`、深色 `moon`、跟随系统 `sun-moon`），显示的是当前偏好而不是当前明暗，不再叠「A」角标。
- **返回顶部**：按钮 44×44（原 40×40），右缘与外框内容边线对齐；页脚进入视口时按钮停在页脚上方，不再盖住页脚链接。
- **Lightbox**：关闭按钮改为 44×44 方形、固定在视口右上角；窄屏（≤40rem）按图的自然宽度显示（最多 2 倍视口宽）、可上下左右平移并在打开时居中；点图以外的空白处关闭。
- **正文**：
  - h2 / h3 的编号是标题第一行里的 inline-block，与标题文字同基线；≥80rem 悬挂在栏间距里，更窄时标题加同宽的左内边距，换行后续行悬挂对齐，列宽随编号位数变化。
  - 横向溢出提示由右缘内阴影改为边缘渐隐：哪一侧还有内容，哪一侧在 1.5rem 内渐隐到容器底色，滚到头消失；键盘聚焦时去掉渐隐。
  - 引用块在浅底之外加 1px 发丝线（暗色里单靠底色看不出是一个块）；后面不再需要额外的彩色竖条。
  - 表格单元格里的行内代码只在空格处换行（记号包进 `.wisp-tok`，复制出来的文字不变），不再在 `file.py:234-358` 的连字符处断开。
  - 正文段落加 `text-wrap: pretty`，避免段末只剩一个字或标点落单。
  - 长代码块折叠后点「收起」，会把代码块顶端拉回页眉下方，读者回到这段代码的开头。
- **首页与路由**：首页目录的篇目行改为「编号 | 标题 | 点线引导 | 阅读时长」，≥80rem 分两栏；归档页每行拆出编号列，标题左缘对齐，系列名一列；分类、标签、归档、404 等页的页头与 `Page` 布局同一规格（标题 + 说明 + 1px 分隔线）；列表里的计数改用对比度足够的颜色；触屏设备上标题链接、标签链接、分页链接的命中区加大（≥ 44px / ≥ 32px）。分页链接的下划线只画在文字下。
- **页眉**：品牌名、书眉、导航按基线对齐，整行在 56px 里垂直居中；章节标题前的「·」随标题一起淡入。
- **交互讲解**：
  - 说明区按全部步骤里最高的一条预留高度，舞台高度只增不减，播放时卡片不再上下跳。
  - 控制条重排为「上一步 / 播放 / 下一步」+ 步数 + 倍速；倍速由 0.5× / 1× / 2× 三个按钮改为一个循环按钮（0.5× → 1× → 2×），按「最宽的一档」预留宽度；播到最后一步时播放键变成「重新播放」图标（`rotate-ccw`）。
  - 进度条改为带填充和刻度的轨道（步数 ≤ 24 时每步一个刻度，更多时只画连续的线）；有标题时步数显示在标题行。
  - 删除「第一步」「最后一步」按钮，键盘 Home / End 保留。
  - 步数文字、倍速文字用表格数字并预留宽度，切换时周围不移动。
- **其他**：`Pagination`、`Header` 主导航的 `aria-label`随站点语言切换（中文 / 英文）；系列栏的地标名改为「系列：名称」。

### 修复

- **含行内公式的标题 id**：此前 Astro 在 rehype-katex 之后取文字，KaTeX 的 MathML 与 HTML 两份文字会拼成 `hreshreshres` 这样的乱码。现在由源码生成 id（只留 ASCII 字母数字，`H^{res}` → `Hres`，`\mathcal{H}^{res}` → `Hres`），新增依赖 `github-slugger`。不含公式的标题 id 不变。
- **内容层缓存**：升级主题后，`.md` 文章仍是 `.astro/data-store.json` 里旧管线的 HTML，而 `.mdx` 每次重新编译，两者渲染不一致。现在主题的插件源码、主题版本和 `pele` / `katex` / `rehype-katex` / `remark-math` / `remark-cjk-friendly` 的版本会作为指纹进入 astro 配置摘要，一变内容层整体失效并重新渲染。
- **键盘与读屏**：只有确实横向溢出的容器（代码、表格、公式、讲解舞台、Mermaid、`data-wisp-scroll`）才有 `tabindex`，不溢出的不再是无意义的 Tab 停靠点；`aria-label` 的「，可横向滚动」后缀从原始名称重新拼，反复缩放窗口不再叠加。markup 里的 `tabindex=0 data-wisp-tab` 只是无 JS 时的回落。
- **`astro dev` 里的 katex**：别名的裸 `katex` 现在指向 ESM 入口 `dist/katex.mjs`（此前指到目录，dev 的 SSR 会加载 UMD 入口并报错）。
- **KaTeX 字体预加载**：含公式的页面预加载最常用的两份 KaTeX 字体（Main 与 Math），公式换上字体时的重排更早发生。
- **`/page/n/`**：站点有系列时首页是总目录、没有分页列表，此时不再生成 `/page/n/`，首页也不显示分页；没有系列时分页排除精选区的文章，第 1 页与 `/page/2/` 起的切分首尾相接，不再漏文章或重复。
- **首页分页间距**与分页链接的图标 / 文字对齐。

### 升级说明

- **class 改名**：自定义样式或覆盖组件的站点请检查：`.wisp-diagram-actions` → `.wisp-fig-actions`；`.wisp-has-caption` 已删除（题注永远在图下，不再按有无题注切换样式）；图号新增 `.wisp-fig-no`，动作的题注文字新增 `.wisp-fig-text`。
- **带标题的 Markdown 图片现在会显示题注**：`![alt](./x.webp '标题')` 的 title 由悬停提示变成图下的 `<figcaption>`。不想要题注就去掉 title。
- **含公式的标题，锚点 id 会变**：含行内公式的标题 id 改为由源码生成（见「修复」），已有的深链接（外部引用、站内 `#锚点`）需要同步更新。不含公式的标题不受影响。
- **有系列的站点不再生成 `/page/n/`**：首页是总目录。如有外部链接指向 `/page/2/` 等，请改指向首页。
- **图表源文件需要迁移调色板**：旧源文件里的十六进制不在新调色板里。不要用 `lint --fix`（按 ΔE 吸附到最近的令牌，最近的不一定是同名令牌，例如旧的紫会吸到新的灰），用 `migrate` 按令牌名改写，并把线宽和圆角一起换掉：

  ```bash
  W="uv run skills/wisp-diagram/scripts/wisp_diagram.py"   # skill 的安装路径见 SKILL.md
  git show <旧版本>:packages/astro-wisp/design/palette.json > /tmp/old-palette.json   # 旧版调色板
  $W migrate --from /tmp/old-palette.json 'src/content/**/diagrams/*.excalidraw' 'src/content/**/diagrams/*.drawio' --check   # 退出码 1 = 有文件要改
  $W migrate --from /tmp/old-palette.json 'src/content/**/diagrams/*.excalidraw' 'src/content/**/diagrams/*.drawio'
  $W lint 'src/content/**/diagrams/*.excalidraw' 'src/content/**/diagrams/*.drawio'   # 再看 hue-count 等警告
  pnpm diagram build --force
  ```

  已经是新值的文件再跑一遍不会变化；生成的 `.wisp.svg` 和 `diagrams.manifest.json` 需要重新提交。8 个 hue 的新旧值（light 值；dark 值见 `design/palette.json`）：

  | hue    | stroke 旧 → 新        | fill 旧 → 新          |
  | ------ | --------------------- | --------------------- |
  | blue   | `#1d4ed8` → `#2f5783` | `#dbeafe` → `#e9f2fb` |
  | amber  | `#b45309` → `#7b5518` | `#fef3c7` → `#fbf2df` |
  | green  | `#15803d` → `#2c522d` | `#dcfce7` → `#e9f5e9` |
  | rose   | `#be123c` → `#984646` | `#ffe4e6` → `#fcedec` |
  | violet | `#7c3aed` → `#4d335c` | `#ede9fe` → `#f5eef9` |
  | teal   | `#0f766e`（不变）     | `#ccfbf1` → `#e3f5f3` |
  | orange | `#c2410c` → `#762f06` | `#ffedd5` → `#fceee4` |
  | slate  | `#475569` → `#464e57` | `#e2e8f0` → `#eaedf2` |

- **交互讲解**：说明和标题里可以（可选）写 `$…$` 行内公式；`$` 不成对时按原文显示。如果你自己拼了播放器控制条或依赖「第一步 / 最后一步」按钮、三个倍速按钮（`aria-pressed`）的选择器，请改为新的循环倍速按钮（`.wisp-player__speed`）；自定义 `labels` 时可以补上 `speedCycle`。
- **中文强调后的多余空格不再需要**：`remark-cjk-friendly` 之后，`**文字。**后文` 可以直接紧挨着写，不必为了让 `**` 闭合而在后面加空格；已有的空格可以保留，但可以删掉。
- **脚注**：写法不变，文末列表现在是「参考与注释」。0.5.x 仍保留 0.4.3 可匹配的 `.footnotes`、`section[data-footnotes]`、`[data-footnote-ref]`、`[data-footnote-backref]` 和 `#footnote-label`；同时增加 `.wisp-cite`、`.wisp-notes` 等主题类，站点可以在原选择器上继续覆盖，也可以按需补充新类。

## 0.4.3

- **修复**：改进图表渲染错误的 cause 链，保留底层错误便于定位；修正特殊字符 taxonomy slug 的清理逻辑。
- **质量门禁**：加入 ESLint、Prettier、staged 文件自动修复和 CI 检查；统一使用 pnpm 12.18.0。

## 0.4.2

- **版式**：正文栏从 38rem 加宽到 42rem（≥768px 时 714px，约 42 个汉字），给代码、公式和图多留出约 70px；栏间距从 3rem 加到 4rem，侧栏从 15rem 收到 14rem，系列栏 / 目录和正文之间不再显得挤。三栏布局的断点从 72rem 提到 80rem，1152–1279px 宽的窗口改为「正文 + 目录」两栏，正文不会被两个侧栏挤窄。页眉、页脚、首页共用的外框随之从 74rem 变为 78rem。
- **wisp-diagram**：画布宽度建议相应改为 640–700px。

## 0.4.1

- **侧栏**：系列栏和目录的滚动条平时不再显示（页面上只剩主滚动条一根），指针移入或键盘聚焦到栏内时才出现细滑块；上下哪一头还有内容，哪一头才渐隐。打开文章时系列栏自动滚到当前篇，长系列的后半段不用再手动找位置。
- **图表**：删除题注下的缩放比例标记（「31% · 点击放大」，`data-wisp-scale`）。图应按正文栏宽度来画（自然宽度约 650px），点击仍可在 Lightbox 里看原尺寸。
- **修复** draw.io 标签里的行内公式被排成每个公式独占一行、撑出节点（Tailwind preflight 的 `svg { display: block }` 作用到了 MathJax 输出上）。
- **wisp-diagram**（画图 skill）：
  - 布局规则改为按正文栏宽度画：画布宽 640px、流程从上到下、分支并排成列；文章里的图不在图内重复标题。`lint` 新增 `width` 规则（超过 720px 警告）。
  - draw.io：browser 导出方式现在会渲染 `math="1"` 页面里的公式（此前原样输出 `\(...\)`），MathJax 从 viewer.diagrams.net 缓存，`cache warm` 会预取；公式的排版样式写进 SVG 本身，不依赖宿主页面 CSS。`lint` 新增 `math` 规则（标签里有 `\(...\)` 但页面 `math="0"` 报错，`$$...$$` 警告）。速查表新增「公式」一节。
  - Excalidraw 骨架：两个矩形正对时箭头自动画成水平 / 竖直线（不再是中心连线上的斜线）；新增 `via` 拐点，可以走直角折线；连线标签四周留出空隙，线条不再贴着字。**已有骨架重新 `new` 后箭头走向会变**，已生成的 `.excalidraw` 不受影响。
  - 参考图式（`ml-patterns.md`）全部收进 680px 以内，自注意力图式改为纵向排布。

## 0.4.0

整体视觉重做：主题按「一本装订好的技术参考手册」来排。外观规范写进新的 `DESIGN.md`（随包发布，`node_modules/astro-wisp/DESIGN.md`）。**不兼容 0.3.x 的外观与部分 class**，自定义了样式或覆盖了组件的站点需要对照下列变化检查。

- **书眉**：页眉改为实色底 + 发丝线，高 56px（`--wisp-header-h`），去掉毛玻璃。文章页在站点名后显示「/ 系列 · 7 / 23 篇」，正文标题滚出视口后淡入章节标题。`Base` 与 `Header` 新增 `running` prop。阅读进度改为压在页眉下沿的 1px 线。
- **章首**：去掉标题上方的系列眉题（`.wisp-post-kicker` 已删除）。标题以编号开头（如「05 MLA …」）时，编号拆成单独的大号章节号（`.wisp-chapter-no`）。元信息行去掉图标，标题区以一条发丝线收住。
- **编号导航**：正文 h2/h3 自动编号（1、2.1…，宽屏时 h2 编号悬挂在栏间距里），目录用同一算法编号并与之对应。系列栏改为「编号列 + 悬挂标题」，当前篇用 1px 强调色轨道标出。
- **首页**：改为扉页 + 总目录。每个系列是一个「部分」，列出全部篇目，带点线引导和阅读时长。之后是「其他文章」（不属于系列的文章）和「修订记录」。删除「系列地图」、系列卡片和首页的「最新文章」列表（没有系列时仍显示文章列表并分页）。
- **归档**：每年一张三线列表（日期 | 标题 | 所属系列）。
- **正文**：h2 不再画分隔线；引用块改为浅底「要点块」，去掉彩色竖条；表格改为三线表；图注左对齐。
- **代码清单**：圆角 4px，题注行与代码同底，字号 0.8125rem。宽屏向两侧各伸出 1rem，行尾注释少截断。
- **图表**：题注独占一行，下载 / 打开 draw.io 链接移到题注下方。图被缩到 60% 以下时在题注下一行标出缩放比例（「31% · 点击放大」）。
- **上一篇 / 下一篇**：从两张卡片改为章末的一条收口线加左右两格。
- **形状**：全站圆角只有 3px / 4px（调色板 `radius` 改为 3 / 4 / 4，Mermaid 节点随之变化）；回到顶部按钮改为方形。删除 `.wisp-eyebrow`。
- **图标**：交互讲解播放器的 ⏮◀▶⏸⏭ 字符改为 Lucide 图标（新增 `PlayerIcon`），Lightbox 关闭按钮改为 Lucide `x`。主题内不再用字符当图标。
- 文档：新增 `DESIGN.md`（外观规范）和 `PRODUCT.md`（产品约束）。`docs/design-system.md` 只保留令牌机制。
- 页脚改回一行：版权 + GitHub / RSS 图标。

## 0.3.0

- 重新设计阅读布局：页头、页脚、文章网格和首页共用一个外框（`.wisp-shell`），左右边线全站对齐；文章页 ≥ 60rem 显示右侧目录，≥ 72rem 三栏且两侧栏等宽。
- 首页按系列组织：首屏「系列地图」、系列卡片、精选、最新文章；新增 `summarizeSeries()`（`astro-wisp/utils`）。
- 页脚加入系列入口与站点导航；顶栏加入品牌标记、半透明背景、下划线导航，主题按钮按实际明暗显示图标。
- 正文：栏宽 38rem；h2 加分隔线并加大字号；引用块改为浅底 + 强调色竖条；有序列表留出两位数序号的位置；表格铺满正文栏并包进可滚动容器。
- 代码块改为顶部标题栏（语言名 + 复制按钮）；Mermaid 图不再缩到字看不清，改为最小 75% 缩放 + 横向滚动。
- 交互讲解改为标题栏 + 舞台 + 控制区的卡片结构，窄屏控制条两行放下；`Stage` 的默认 `maxScale` 从 1.6 降到 1.15、`minScale` 从 0.72 升到 0.8，画面里的标签放大后不再比正文还大，窄屏上也不小于约 11px（放不下时横向滚动）。
- 修复：公式样式和目录标题公式使用与 rehype-katex 相同的 katex，避免版本不一致时上下标不缩小。

## 0.2.6

- 改进顶栏、页脚、首页精选区、文章三栏布局、目录与系列导航的响应式和可访问性表现。
- 修复含行内公式的目录标题显示，补充公式与交互讲解区域的横向滚动提示。
- 改进交互播放器的减少动态效果行为、代码块复制按钮布局和图表/宽内容的显示。

## 0.2.5

- 修复系列文章上一篇/下一篇按全站顺序跳转的问题，并限制三栏布局中的宽图不覆盖系列栏。
- 增强移动端触控区域、窄屏导航收缩、横向滚动提示和剪贴板失败反馈。
- 修复 Astro base path 下 canonical / OG 图片地址，按语言加载 CJK 字体并补齐基础英文文案。

## 0.2.4

- 支持作者 GitHub 链接、图表操作 metadata 行、轻量目录收起图标和系列文章导航。

## 0.2.3

- 修复正文段落使用 `text-wrap: pretty` 导致浏览器为避免孤行而提前换行的问题。

## 0.2.2

- 修复部署到 Astro `base` 子路径时主题内部链接、RSS 条目和正文资源链接缺少子路径的问题。

## 0.2.1

无运行时代码变化。

- 发布改为只使用 npm Trusted Publishing（GitHub Actions OIDC），自本版本起不再使用任何 npm token；每个版本附带 SLSA provenance。
- 首发时 npm 生成的占位版本 `0.0.0-stage` 不是可用版本，请安装 `astro-wisp@latest`。

## 0.2.0

首个 npm 版本：主题从“复制模板”改为 Astro 集成包。

- `wisp()` 集成：注入路由（`routes` 开关）、自动注册 MDX / Sitemap / Tailwind、Markdown 管线。
- 扩展点：`components`（覆盖组件 / 布局）、`customCss`、`palette`（深度合并，构建期生成令牌并检查对比度）、`postsSchema({ extend })`。
- `astro-wisp/content`、`astro-wisp/utils`、`astro-wisp/explainers`（通用分步讲解积木）。
- 字体改用 Astro Fonts API（Inter、JetBrains Mono、Excalifont），全部自托管、OFL 授权。
- 样式进入 cascade layer：站点的 Tailwind 工具类与 `customCss` 可以覆盖主题。
- `wisp diagram` CLI 与随包分发的 Agent skills（wisp-diagram、wisp-writer）。
- 不兼容：站点域名改用 Astro 的 `site`（移除 `site.url`）；图表 manifest 移到站点根目录的 `diagrams.manifest.json`。
