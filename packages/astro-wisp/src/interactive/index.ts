/**
 * astro-wisp/interactive —— 画布优先交互式图解组件（React island）。需要站点安装 @astrojs/react、react、react-dom、motion。
 *
 * 分层：core（纯 TS：Step 协议、格式化、色调、行内公式）+ react（InteractiveFigure 容器、控制原语、纯语义 SVG 画布原语、时间轴与 KaTeX）。
 */
export * from './core';
export * from './react/InteractiveFigure';
export * from './react/Controls';
export * from './react/SvgPrimitives';
export { default as InteractiveIcon, type InteractiveIconName } from './react/InteractiveIcon';
export { RichText, Tex, loadKatex, type RichTextProps, type TexProps } from './react/RichText';
export {
  labelsFor,
  ZH,
  EN,
  type InteractiveLabels,
  type InteractiveLabelOverrides,
} from './react/labels';
export * from './react/tokens';
export * from './react/useTimeline';
