import { formatHex, rgb } from 'culori';
import { FONT_STACK_VARS } from './font-vars';
import { hueNamesOf, palette as defaultPalette, type Palette } from './palette';

/**
 * palette → CSS 令牌。纯函数：默认调色板的产物提交在 src/styles/{tokens,pele,diagram}.css
 * （`pnpm tokens` 重新生成）；站点在 `wisp({ palette })` 中覆盖调色板时，集成在构建期调用同一组函数，
 * 产物写入 Astro 的 codegen 目录。
 */
export const HEADER =
  '/* 自动生成，勿手改。来源：design/palette.json，运行 `pnpm tokens` 重新生成。 */\n';

const CSS_GENERIC_FAMILIES = new Set([
  'sans-serif',
  'serif',
  'monospace',
  'ui-monospace',
  'system-ui',
  'cursive',
  'fantasy',
  'emoji',
  'math',
  'fangsong',
]);
const SAFE_FONT_IDENT_RE = /^[A-Za-z_-][A-Za-z0-9_-]*$/;

export const quoteFontFamily = (f: string): string =>
  CSS_GENERIC_FAMILIES.has(f) || SAFE_FONT_IDENT_RE.test(f)
    ? f
    : `"${f.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/** 由 Fonts API 提供的字体改为 `var(--font-wisp-*, 原族名)`（Fonts API 的族名带哈希）。 */
const stack = (fs: string[]) =>
  fs
    .map((f) =>
      FONT_STACK_VARS[f] ? `var(${FONT_STACK_VARS[f]}, ${quoteFontFamily(f)})` : quoteFontFamily(f),
    )
    .join(', ');

/** Pele 的面积图 / 饼图填充：描边色混入背景，避免调色板重调后变成深色墨块。 */
export const PELE_FILL_STROKE_PERCENT = { light: 58, dark: 40 } as const;

/** 行内代码浅底：按主题将前景色混入纸底，编译期预算出静态十六进制色，避免 CSS color-mix 降级回退成 fg。 */
export const INLINE_CODE_BG_FG_PERCENT = { light: 6, dark: 7 } as const;

/** 浅底表面容器（Callout / 引用块 / 折叠块）内行内代码底色：使用半透明墨色，避免浅彩底色上产生纯白割裂或 LightningCSS color-mix 降级异常。 */
export const INLINE_CODE_SURFACE_BG_FG_PERCENT = { light: 5, dark: 7 } as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const alphaRgb = (color: string, alphaPercent: number): string => {
  const c = rgb(color);
  if (!c) throw new Error(`无法解析颜色: ${color}`);
  const r = Math.round(clamp01(c.r) * 255);
  const g = Math.round(clamp01(c.g) * 255);
  const b = Math.round(clamp01(c.b) * 255);
  return `rgb(${r} ${g} ${b} / ${alphaPercent}%)`;
};

export const mixSrgb = (a: string, b: string, aPercent: number): string => {
  const ca = rgb(a);
  const cb = rgb(b);
  if (!ca || !cb) throw new Error(`无法解析颜色: ${!ca ? a : b}`);
  const weight = aPercent / 100;
  return formatHex({
    mode: 'rgb',
    r: clamp01(ca.r * weight + cb.r * (1 - weight)),
    g: clamp01(ca.g * weight + cb.g * (1 - weight)),
    b: clamp01(ca.b * weight + cb.b * (1 - weight)),
  });
};

function indentLines(text: string, spaces = 2): string {
  const pad = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((line) => (line ? `${pad}${line}` : line))
    .join('\n');
}

function lightDarkVars(p: Palette): string {
  const lines: string[] = [];
  for (const [k, v] of Object.entries(p.color.base)) {
    lines.push(`  --wisp-${k}: light-dark(${v.light}, ${v.dark});`);
  }
  const inlineCodeLight = mixSrgb(
    p.color.base.fg.light,
    p.color.base.bg.light,
    INLINE_CODE_BG_FG_PERCENT.light,
  );
  const inlineCodeDark = mixSrgb(
    p.color.base.fg.dark,
    p.color.base.bg.dark,
    INLINE_CODE_BG_FG_PERCENT.dark,
  );
  lines.push(`  --wisp-inline-code-bg: light-dark(${inlineCodeLight}, ${inlineCodeDark});`);
  const surfaceCodeLight = alphaRgb(p.color.base.fg.light, INLINE_CODE_SURFACE_BG_FG_PERCENT.light);
  const surfaceCodeDark = alphaRgb(p.color.base.fg.dark, INLINE_CODE_SURFACE_BG_FG_PERCENT.dark);
  lines.push(
    `  --wisp-inline-code-surface-bg: light-dark(${surfaceCodeLight}, ${surfaceCodeDark});`,
  );
  for (const [k, v] of Object.entries(p.color.hue)) {
    lines.push(`  --wisp-hue-${k}: light-dark(${v.stroke.light}, ${v.stroke.dark});`);
    lines.push(`  --wisp-hue-${k}-fill: light-dark(${v.fill.light}, ${v.fill.dark});`);
  }
  return lines.join('\n');
}

export function genTokens(p: Palette = defaultPalette): string {
  const { font, color } = p;
  const sem = Object.entries(color.semantic)
    .map(
      ([k, h]) =>
        `  --wisp-sem-${k}: var(--wisp-hue-${h});\n  --wisp-sem-${k}-fill: var(--wisp-hue-${h}-fill);`,
    )
    .join('\n');
  const body = `:root {
  color-scheme: light dark;
  accent-color: var(--wisp-accent);
${lightDarkVars(p)}
${sem}
  --wisp-font-sans: ${stack(font.sans)};
  --wisp-font-mono: ${stack(font.mono)};
  --wisp-font-hand: ${stack(font.hand)};
}

:root:has(> head > meta[name="color-scheme"][content="dark"]) {
  color-scheme: dark;
}

:root:has(> head > meta[name="color-scheme"][content="light"]) {
  color-scheme: light;
}

@media print {
  :root,
  :root:has(> head > meta[name="color-scheme"][content]) {
    color-scheme: light;
  }
}`;
  return `${HEADER}
@layer theme {
${indentLines(body, 2)}
}
`;
}

export function genPele(p: Palette = defaultPalette): string {
  const radiusValue = p.radius;
  const radius =
    radiusValue &&
    typeof radiusValue === 'object' &&
    'md' in radiusValue &&
    typeof radiusValue.md === 'number'
      ? radiusValue.md
      : 4;
  const hues = hueNamesOf(p);
  const series = hues
    .map(
      (h, i) =>
        `  --pele-series-${i + 1}: var(--wisp-hue-${h});\n` +
        `  --pele-series-${i + 1}-fill: light-dark(color-mix(in srgb, var(--wisp-hue-${h}) ${PELE_FILL_STROKE_PERCENT.light}%, var(--wisp-bg)), color-mix(in srgb, var(--wisp-hue-${h}) ${PELE_FILL_STROKE_PERCENT.dark}%, var(--wisp-bg)));`,
    )
    .join('\n');
  const fills = hues
    .map(
      (_, i) =>
        `.pele-pie .pele-slice:nth-child(${i + 1}),\n` +
        `.pele-pie .pele-legend-item:nth-child(${i + 1}) rect,\n` +
        `.pele-xychart .pele-plot > .pele-series:nth-child(${i + 1}) .pele-area,\n` +
        `.pele-xychart .pele-plot > .pele-series:nth-child(${i + 1}).pele-bars {\n` +
        `  fill: var(--pele-series-${i + 1}-fill, var(--pele-series-${i + 1}));\n` +
        `}`,
    )
    .join('\n');
  const body = `.pele {
  --pele-bg: var(--wisp-bg);
  --pele-fg: var(--wisp-fg);
  --pele-muted: var(--wisp-muted);
  --pele-line: var(--wisp-muted);
  --pele-surface: var(--wisp-surface);
  --pele-surface-alt: var(--wisp-surface-2);
  --pele-border: var(--wisp-border);
  --pele-accent: var(--wisp-accent);
  --pele-font: var(--wisp-font-sans);
  --pele-radius: ${radius}px;
${series}
}

${fills}

.pele-pie .pele-slices,
.pele-pie .pele-slice {
  stroke: var(--wisp-bg);
  stroke-width: 1px;
}

.pele-pie .pele-slice-labels {
  fill: var(--wisp-fg);
}

/* ---------- Flowchart 语义层级着色（告别整片灰底） ---------- */
.pele-flowchart .pele-clusters > .pele-cluster > rect {
  fill: var(--wisp-surface);
  fill-opacity: 0.7;
  stroke: var(--wisp-border);
  stroke-width: 1px;
}
.pele-flowchart .pele-clusters > .pele-cluster:nth-child(4n + 1) > rect {
  fill: var(--wisp-hue-blue-fill);
  stroke: var(--wisp-hue-blue);
  stroke-opacity: 0.45;
}
.pele-flowchart .pele-clusters > .pele-cluster:nth-child(4n + 2) > rect {
  fill: var(--wisp-hue-teal-fill);
  stroke: var(--wisp-hue-teal);
  stroke-opacity: 0.45;
}
.pele-flowchart .pele-clusters > .pele-cluster:nth-child(4n + 3) > rect {
  fill: var(--wisp-hue-amber-fill);
  stroke: var(--wisp-hue-amber);
  stroke-opacity: 0.45;
}
.pele-flowchart .pele-clusters > .pele-cluster:nth-child(4n + 4) > rect {
  fill: var(--wisp-hue-violet-fill);
  stroke: var(--wisp-hue-violet);
  stroke-opacity: 0.45;
}
.pele-flowchart .pele-cluster-label {
  fill: var(--wisp-fg);
  font-weight: 600;
}
.pele-flowchart .pele-nodes > .pele-node > :is(rect, polygon, path, circle, ellipse) {
  fill: var(--wisp-bg);
  stroke: var(--wisp-hue-slate);
  stroke-width: 1.25px;
}
.pele-flowchart .pele-nodes > .pele-node.pele-shape-diam > polygon {
  fill: var(--wisp-hue-amber-fill);
  stroke: var(--wisp-hue-amber);
  stroke-width: 1.5px;
}
.pele-flowchart .pele-nodes > .pele-node:is(.pele-shape-stadium, .pele-shape-cyl, .pele-shape-subroutine) > :is(rect, path) {
  fill: var(--wisp-hue-blue-fill);
  stroke: var(--wisp-hue-blue);
  stroke-width: 1.35px;
}
.pele-flowchart .pele-nodes > .pele-node.pele-shape-circle > circle {
  fill: var(--wisp-hue-teal-fill);
  stroke: var(--wisp-hue-teal);
  stroke-width: 1.35px;
}
.pele-edge-label > rect {
  fill: var(--pele-bg);
  opacity: 0.96;
}
.pele-edge-label text {
  fill: var(--wisp-muted);
  font-weight: 500;
}

/* ---------- Sequence 时序图参与者与控制帧 ---------- */
.pele-sequence .pele-node.pele-actor:not(.pele-actor-footer) > rect {
  fill: var(--wisp-hue-blue-fill);
  stroke: var(--wisp-hue-blue);
  stroke-width: 1.25px;
}
.pele-sequence .pele-node.pele-actor:not(.pele-actor-footer) > .pele-label {
  fill: var(--wisp-fg);
  font-weight: 600;
}
.pele-sequence .pele-node.pele-actor-footer > rect {
  fill: var(--wisp-surface);
  stroke: var(--wisp-border);
  stroke-width: 1px;
}
.pele-sequence .pele-lifeline {
  stroke: var(--wisp-border);
  stroke-dasharray: 4 3;
}
.pele-sequence .pele-frame > rect:first-of-type {
  stroke: var(--wisp-hue-teal);
  stroke-opacity: 0.6;
  stroke-dasharray: 4 3;
}
.pele-sequence .pele-frame-kind {
  fill: var(--wisp-hue-teal);
  font-weight: 600;
}
.pele-sequence .pele-note > :is(path, rect) {
  fill: var(--wisp-hue-amber-fill);
  stroke: var(--wisp-hue-amber);
  stroke-width: 1px;
}
.pele-sequence .pele-edge.pele-message path {
  stroke-width: 1.35px;
}

/* ---------- Class 类图边界、分割线与语义配色 ---------- */
.pele-class .pele-nodes > .pele-node.pele-class > rect {
  fill: var(--wisp-bg);
  stroke: var(--wisp-hue-blue);
  stroke-width: 1.25px;
}
.pele-class .pele-nodes > .pele-node.pele-class:nth-child(4n + 2) > rect {
  stroke: var(--wisp-hue-teal);
}
.pele-class .pele-nodes > .pele-node.pele-class:nth-child(4n + 3) > rect {
  stroke: var(--wisp-hue-violet);
}
.pele-class .pele-nodes > .pele-node.pele-class:nth-child(4n + 4) > rect {
  stroke: var(--wisp-hue-amber);
}
.pele-class .pele-node.pele-class .pele-divider {
  stroke: var(--wisp-border);
}
.pele-class .pele-nodes > .pele-node.pele-class > .pele-label {
  fill: var(--wisp-hue-blue);
  font-weight: 600;
}
.pele-class .pele-nodes > .pele-node.pele-class:nth-child(4n + 2) > .pele-label {
  fill: var(--wisp-hue-teal);
}
.pele-class .pele-nodes > .pele-node.pele-class:nth-child(4n + 3) > .pele-label {
  fill: var(--wisp-hue-violet);
}
.pele-class .pele-nodes > .pele-node.pele-class:nth-child(4n + 4) > .pele-label {
  fill: var(--wisp-hue-amber);
}
.pele-class .pele-node.pele-class .pele-member {
  /* 保持 --pele-font 比例字体与 Pele 盒子测量口径一致，略缩字号防跨平台字体贴边溢出 */
  font-size: 12.5px;
}
.pele-class .pele-node.pele-class .pele-attribute {
  fill: var(--wisp-muted);
}

/* ---------- State 状态图 ---------- */
.pele-state .pele-node.pele-state-start :is(circle, path) {
  fill: var(--wisp-accent);
  stroke: none;
}
.pele-state .pele-node.pele-state > rect {
  fill: var(--wisp-hue-blue-fill);
  stroke: var(--wisp-hue-blue);
  stroke-width: 1.25px;
}
.pele-state .pele-node.pele-state > .pele-label {
  fill: var(--wisp-fg);
  font-weight: 600;
}`;
  return `${HEADER}
@layer utilities {
${indentLines(body, 2)}
}
`;
}

export function genDiagram(p: Palette = defaultPalette): string {
  const hues = hueNamesOf(p)
    .map((h) => `  --wd-${h}: var(--wisp-hue-${h});\n  --wd-${h}-fill: var(--wisp-hue-${h}-fill);`)
    .join('\n');
  const body = `.wisp-d {
  --wd-bg: var(--wisp-bg);
  --wd-fg: var(--wisp-fg);
  --wd-muted: var(--wisp-muted);
  --wd-subtle: var(--wisp-subtle);
  --wd-border: var(--wisp-border);
  --wd-surface: var(--wisp-surface);
  --wd-surface-2: var(--wisp-surface-2);
  --wd-accent: var(--wisp-accent);
${hues}
  --wd-font-sans: var(--wisp-font-sans);
  --wd-font-mono: var(--wisp-font-mono);
  --wd-font-hand: var(--wisp-font-hand);
}`;
  return `${HEADER}
@layer utilities {
${indentLines(body, 2)}
}
`;
}

/** 交互组件可用的色调名（TS 常量），让 `tone` 属性有类型提示。 */
export function genTones(p: Palette = defaultPalette): string {
  const sem = Object.keys(p.color.semantic);
  const hue = hueNamesOf(p);
  const list = (xs: string[]) => xs.map((x) => `'${x}'`).join(', ');
  return `/* 自动生成，勿手改。来源：design/palette.json，运行 \`pnpm tokens\` 重新生成。 */
export const SEMANTIC_TONES = [${list(sem)}] as const;
export const HUE_TONES = [${list(hue)}] as const;
`;
}

/** 三份 CSS 合成一份（站点覆盖调色板时写入 codegen 目录）。 */
export function genThemeCss(p: Palette): string {
  return [genTokens(p), genPele(p), genDiagram(p)].join('\n');
}
