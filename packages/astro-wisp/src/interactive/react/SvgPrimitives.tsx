import {
  createContext,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { RichText, Tex } from './RichText';
import { toneFillVar, toneStrokeVar, type AnyTone } from './tokens';
import '../interactive.css';

export type SvgHueKey =
  'blue' | 'green' | 'amber' | 'rose' | 'violet' | 'teal' | 'orange' | 'slate';

const HUE_LIST: readonly SvgHueKey[] = [
  'blue',
  'green',
  'amber',
  'rose',
  'violet',
  'teal',
  'orange',
  'slate',
];

const TONE_TO_HUE: Record<AnyTone, SvgHueKey> = {
  q: 'blue',
  active: 'blue',
  blue: 'blue',
  k: 'amber',
  highlight: 'amber',
  amber: 'amber',
  v: 'green',
  done: 'green',
  green: 'green',
  grad: 'rose',
  error: 'rose',
  rose: 'rose',
  weight: 'violet',
  violet: 'violet',
  activation: 'teal',
  teal: 'teal',
  bias: 'orange',
  orange: 'orange',
  mask: 'slate',
  visited: 'slate',
  slate: 'slate',
  neutral: 'slate',
};

/** 将任意语义色调或色相映射为 8 个基础色相键之一（默认归为 slate）。 */
export function toneToHue(tone: AnyTone = 'neutral'): SvgHueKey {
  return TONE_TO_HUE[tone] ?? 'slate';
}

export interface SvgDefsCtx {
  hatch: (tone?: AnyTone) => string;
  arrow: (tone?: AnyTone) => string;
}

const SvgDefsContext = createContext<SvgDefsCtx>({
  hatch: () => 'none',
  arrow: () => 'none',
});

/** 获取当前 SvgStage 注入的作用域斜线纹理与箭头引用。 */
export function useSvgDefs(): SvgDefsCtx {
  return useContext(SvgDefsContext);
}

export interface SvgStageProps {
  width?: number;
  height: number;
  ariaLabel: string;
  children?: ReactNode;
}

/**
 * 固定舞台纯语义内联 SVG 画布：
 * - 100% 绑定 --wisp-* 语义令牌，跟随站点明暗主题自适应
 * - 作用域化注入斜线填充（hatch）与矢端箭头（marker），禁止硬编码色值
 */
export function SvgStage({ width = 700, height, ariaLabel, children }: SvgStageProps) {
  const rawId = useId();
  const scope = rawId.replace(/[^a-zA-Z0-9_-]/g, '') || 'stage';

  const ctx: SvgDefsCtx = {
    hatch: (tone = 'neutral') => `url(#wisp-pat-${scope}-${toneToHue(tone)})`,
    arrow: (tone = 'neutral') => `url(#wisp-mk-${scope}-${toneToHue(tone)})`,
  };

  return (
    <SvgDefsContext.Provider value={ctx}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="wisp-svg-stage"
        style={{ '--wisp-stage-width': width + 'px' } as CSSProperties}
        role="group"
        aria-label={ariaLabel}
      >
        <defs>
          {HUE_LIST.map((hue) => (
            <pattern
              key={`pat-${hue}`}
              id={`wisp-pat-${scope}-${hue}`}
              width={6}
              height={6}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width={6} height={6} fill={toneFillVar(hue)} />
              <line
                x1={0}
                y1={0}
                x2={0}
                y2={6}
                stroke={toneStrokeVar(hue)}
                strokeWidth={1.25}
                strokeOpacity={0.34}
              />
            </pattern>
          ))}
          {HUE_LIST.map((hue) => (
            <marker
              key={`mk-${hue}`}
              id={`wisp-mk-${scope}-${hue}`}
              viewBox="0 0 8 8"
              refX={6.5}
              refY={4}
              markerWidth={5.5}
              markerHeight={5.5}
              orient="auto-start-reverse"
            >
              <path d="M1 1.5 L6.5 4 L1 6.5 Z" fill={toneStrokeVar(hue)} />
            </marker>
          ))}
        </defs>
        {children}
      </svg>
    </SvgDefsContext.Provider>
  );
}

export interface FlowPathProps {
  d: string;
  tone?: AnyTone;
  active?: boolean;
  dimmed?: boolean;
  dashed?: boolean;
  flow?: boolean;
  speed?: 'slow' | 'normal' | 'fast';
  arrowEnd?: boolean;
  arrowStart?: boolean;
  strokeWidth?: number;
}

/** 固定坐标数据流连线：支持透明淡化（fade）与轻量 CSS 虚线流动（遵循 reduced-motion）。 */
export function FlowPath({
  d,
  tone = 'active',
  active = true,
  dimmed = false,
  dashed = false,
  flow = false,
  speed = 'normal',
  arrowEnd = true,
  arrowStart = false,
  strokeWidth = 1.6,
}: FlowPathProps) {
  const { arrow } = useSvgDefs();
  const cls = [
    'wisp-svg-fade',
    flow
      ? speed === 'fast'
        ? 'wisp-svg-flow wisp-svg-flow--fast'
        : speed === 'slow'
          ? 'wisp-svg-flow wisp-svg-flow--slow'
          : 'wisp-svg-flow'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const beadDur = speed === 'fast' ? '1.45s' : speed === 'slow' ? '3.0s' : '2.1s';

  return (
    <g>
      {flow && !dimmed && (
        <path
          d={d}
          fill="none"
          stroke={toneStrokeVar(tone)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={active ? 0.28 : 0.18}
        />
      )}
      <path
        d={d}
        fill="none"
        className={cls}
        stroke={toneStrokeVar(tone)}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={flow ? undefined : dashed ? '4 4' : undefined}
        opacity={dimmed ? 0.16 : active ? 1 : 0.45}
        markerEnd={arrowEnd ? arrow(tone) : undefined}
        markerStart={arrowStart ? arrow(tone) : undefined}
      />
      {flow && !dimmed && (
        <circle
          className="wisp-svg-bead"
          r={Math.max(2.6, strokeWidth * 1.6)}
          fill={toneStrokeVar(tone)}
          pointerEvents="none"
        >
          <animateMotion dur={beadDur} repeatCount="indefinite" path={d} />
        </circle>
      )}
    </g>
  );
}

export interface VisualBarProps {
  x: number;
  y: number;
  maxWidth: number;
  height?: number;
  ratio: number;
  label: string;
  valueText: string;
  tone?: AnyTone;
  hatched?: boolean;
  dimmed?: boolean;
  labelWidth?: number;
}

/** 图内等比视觉尺：直观对比 HBM 吞吐、碎片率、拷贝字节或各卡算力负载。 */
export function VisualBar({
  x,
  y,
  maxWidth,
  height = 14,
  ratio,
  label,
  valueText,
  tone = 'done',
  hatched = false,
  dimmed = false,
  labelWidth = 96,
}: VisualBarProps) {
  const { hatch } = useSvgDefs();
  const clamped = Math.max(0, Math.min(1, ratio));
  const trackX = x + labelWidth;
  const fillW = Math.max(clamped > 0 ? 4 : 0, maxWidth * clamped);

  return (
    <g className="wisp-svg-fade" opacity={dimmed ? 0.25 : 1}>
      <text x={x + labelWidth - 8} y={y + height / 2 + 4} textAnchor="end" className="wisp-svg-lbl">
        {label}
      </text>
      <rect
        x={trackX}
        y={y}
        width={maxWidth}
        height={height}
        rx={3}
        fill="var(--wisp-bg)"
        stroke="var(--wisp-border)"
        strokeWidth={1}
      />
      <rect
        x={trackX}
        y={y}
        width={fillW}
        height={height}
        rx={3}
        className="wisp-svg-bar-fill"
        fill={hatched ? hatch(tone) : toneFillVar(tone)}
        stroke={toneStrokeVar(tone)}
        strokeWidth={1.25}
      />
      <text
        x={trackX + maxWidth + 8}
        y={y + height / 2 + 4}
        textAnchor="start"
        className="wisp-svg-mono"
        fill={toneStrokeVar(tone)}
      >
        {valueText}
      </text>
    </g>
  );
}

export interface ScrubberTrackBlock {
  start: number;
  dur: number;
  label?: string;
  tone?: AnyTone;
  hatched?: boolean;
  dashed?: boolean;
}

export interface ScrubberTrack {
  id: string;
  label: string;
  sublabel?: string;
  blocks: readonly ScrubberTrackBlock[];
}

export interface SvgScrubberProps {
  x: number;
  y: number;
  width: number;
  duration: number;
  t: number;
  onSeek: (nextT: number) => void;
  tracks: readonly ScrubberTrack[];
  /** 当前选中的对照轨 ID（用于单选对比，点击任意轨即可切换） */
  activeTrackId?: string;
  onSelectTrack?: (id: string) => void;
  /** 左侧标签区宽度 */
  labelWidth?: number;
  /** 单轨高度 */
  rowHeight?: number;
  /** 行间距 */
  rowGap?: number;
  /** 刻度值列表 */
  ticks?: readonly number[];
  /** 单位后缀 */
  unit?: string;
  /** 格式化游标气泡标签 */
  formatCursor?: (t: number) => string;
}

/**
 * 嵌入 SVG 舞台的可拖拽时间轴 + 多方案对照甘特轨：
 * - 指针拖拽轨道任意位置实时更新 t
 * - 多轨模式下点击左侧单选圆点切换活跃方案，垂直游标停在同一时刻瞬间对照差异
 */
export function SvgScrubber({
  x,
  y,
  width,
  duration,
  t,
  onSeek,
  tracks,
  activeTrackId,
  onSelectTrack,
  labelWidth = 152,
  rowHeight = 22,
  rowGap = 10,
  ticks,
  unit = '',
  formatCursor,
}: SvgScrubberProps) {
  const safeDur = duration > 0 ? duration : 1;
  const trackX = x + labelWidth;
  const trackW = Math.max(80, width - labelWidth - 10);
  const totalRowsH = tracks.length * rowHeight + Math.max(0, tracks.length - 1) * rowGap;
  const clampedT = Math.max(0, Math.min(safeDur, t));
  const cursorX = trackX + (clampedT / safeDur) * trackW;

  const trackGroupRef = useRef<SVGGElement>(null);
  const [dragging, setDragging] = useState(false);

  const clientXToT = useCallback(
    (clientX: number, target: Element) => {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0) return clampedT;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return ratio * safeDur;
    },
    [clampedT, safeDur],
  );

  const onPointerDown = (e: PointerEvent<SVGRectElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onSeek(clientXToT(e.clientX, e.currentTarget));
  };

  const onPointerMove = (e: PointerEvent<SVGRectElement>) => {
    if (!dragging) return;
    onSeek(clientXToT(e.clientX, e.currentTarget));
  };

  const onPointerUp = (e: PointerEvent<SVGRectElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  };

  const onKeyDown = (e: KeyboardEvent<SVGRectElement>) => {
    const step = safeDur / 20;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSeek(Math.min(safeDur, clampedT + step));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSeek(Math.max(0, clampedT - step));
    }
  };

  const tickList =
    ticks ?? Array.from({ length: 5 }, (_, i) => Number(((safeDur * i) / 4).toFixed(1)));
  const cursorLabel = formatCursor ? formatCursor(clampedT) : `${clampedT.toFixed(1)}${unit}`;

  return (
    <g ref={trackGroupRef} className="wisp-scrubber">
      {tracks.map((tr, idx) => {
        const ry = y + idx * (rowHeight + rowGap);
        const isSelected = activeTrackId === undefined || activeTrackId === tr.id;
        const selectable = Boolean(onSelectTrack);

        return (
          <g key={tr.id} opacity={isSelected ? 1 : 0.62} className="wisp-svg-fade">
            <g
              className={selectable ? 'wisp-svg-cell' : undefined}
              role={selectable ? 'button' : undefined}
              tabIndex={selectable ? 0 : undefined}
              aria-pressed={selectable ? isSelected : undefined}
              aria-label={selectable ? `切换方案：${tr.label}` : undefined}
              onClick={selectable ? () => onSelectTrack?.(tr.id) : undefined}
              onKeyDown={
                selectable
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectTrack?.(tr.id);
                      }
                    }
                  : undefined
              }
            >
              {selectable && (
                <>
                  <circle
                    cx={x + 9}
                    cy={ry + rowHeight / 2}
                    r={6}
                    fill="var(--wisp-bg)"
                    stroke={isSelected ? 'var(--wisp-accent)' : 'var(--wisp-muted)'}
                    strokeWidth={isSelected ? 1.8 : 1.2}
                  />
                  {isSelected && (
                    <circle cx={x + 9} cy={ry + rowHeight / 2} r={3} fill="var(--wisp-accent)" />
                  )}
                </>
              )}
              <text
                x={selectable ? x + 21 : x + 4}
                y={ry + (tr.sublabel ? rowHeight / 2 - 1 : rowHeight / 2 + 4)}
                className="wisp-svg-lbl"
                fontWeight={isSelected ? 600 : 500}
              >
                {tr.label}
              </text>
              {tr.sublabel && (
                <text
                  x={selectable ? x + 21 : x + 4}
                  y={ry + rowHeight / 2 + 10}
                  className="wisp-svg-note"
                >
                  {tr.sublabel}
                </text>
              )}
            </g>

            <rect
              x={trackX}
              y={ry}
              width={trackW}
              height={rowHeight}
              rx={3}
              fill="var(--wisp-surface)"
              stroke={isSelected && selectable ? 'var(--wisp-accent)' : 'var(--wisp-border)'}
              strokeWidth={isSelected && selectable ? 1.25 : 1}
            />

            {tr.blocks.map((blk, bi) => {
              const bx = trackX + Math.max(0, Math.min(1, blk.start / safeDur)) * trackW;
              const bw = Math.max(2, Math.min(trackX + trackW - bx, (blk.dur / safeDur) * trackW));
              const tone = blk.tone ?? 'active';
              return (
                <g key={`${tr.id}-b-${bi}`}>
                  <rect
                    x={bx + 0.5}
                    y={ry + 2}
                    width={Math.max(1, bw - 1)}
                    height={rowHeight - 4}
                    rx={3}
                    fill={blk.hatched ? 'var(--wisp-surface)' : toneFillVar(tone)}
                    stroke={toneStrokeVar(tone)}
                    strokeWidth={1}
                    strokeDasharray={blk.dashed ? '3 2' : undefined}
                  />
                  {blk.hatched && (
                    <rect
                      x={bx + 0.5}
                      y={ry + 2}
                      width={Math.max(1, bw - 1)}
                      height={rowHeight - 4}
                      rx={3}
                      fill="none"
                      stroke={toneStrokeVar(tone)}
                      strokeWidth={1}
                      strokeDasharray="2 3"
                    />
                  )}
                  {blk.label && bw >= 36 && (
                    <text
                      x={bx + bw / 2}
                      y={ry + rowHeight / 2 + 4}
                      textAnchor="middle"
                      className="wisp-svg-mono"
                      fill="var(--wisp-fg)"
                    >
                      {blk.label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {tickList.map((tk) => {
        const tx = trackX + (tk / safeDur) * trackW;
        const anchor = tk <= 0 ? 'start' : tk >= safeDur ? 'end' : 'middle';
        return (
          <g key={`tk-${tk}`}>
            <line
              x1={tx}
              y1={y + totalRowsH + 2}
              x2={tx}
              y2={y + totalRowsH + 6}
              stroke="var(--wisp-border)"
              strokeWidth={1}
            />
            <text
              x={tx}
              y={y + totalRowsH + 17}
              textAnchor={anchor}
              className="wisp-svg-mono"
              fill="var(--wisp-muted)"
            >
              {`${tk}${unit}`}
            </text>
          </g>
        );
      })}

      <line
        x1={cursorX}
        y1={y - 6}
        x2={cursorX}
        y2={y + totalRowsH + 3}
        stroke="var(--wisp-fg)"
        strokeWidth={1.6}
        pointerEvents="none"
      />
      <circle cx={cursorX} cy={y - 6} r={3.5} fill="var(--wisp-fg)" pointerEvents="none" />
      <text
        x={Math.max(trackX + 20, Math.min(trackX + trackW - 20, cursorX))}
        y={y - 15}
        textAnchor="middle"
        className="wisp-svg-mono"
        fill="var(--wisp-fg)"
        pointerEvents="none"
      >
        {cursorLabel}
      </text>

      <rect
        x={trackX}
        y={y - 8}
        width={trackW}
        height={totalRowsH + 16}
        fill="transparent"
        style={{ cursor: dragging ? 'grabbing' : 'ew-resize' }}
        role="slider"
        tabIndex={0}
        aria-label="拖动时间轴游标"
        aria-valuemin={0}
        aria-valuemax={safeDur}
        aria-valuenow={Number(clampedT.toFixed(1))}
        aria-valuetext={cursorLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
      />
    </g>
  );
}

export interface LegendItem {
  label: string;
  tone: AnyTone;
  hatched?: boolean;
  dashed?: boolean;
}

export interface SvgLegendProps {
  x: number;
  y: number;
  items: readonly LegendItem[];
  itemGap?: number;
}

/** 极简水平 SVG 图例条。 */
export function SvgLegend({ x, y, items, itemGap = 118 }: SvgLegendProps) {
  return (
    <g>
      {items.map((it, i) => {
        const ix = x + i * itemGap;
        return (
          <g key={it.label}>
            <rect
              x={ix}
              y={y}
              width={11}
              height={11}
              rx={3}
              fill={it.hatched ? 'var(--wisp-surface)' : toneFillVar(it.tone)}
              stroke={toneStrokeVar(it.tone)}
              strokeWidth={1.1}
              strokeDasharray={it.dashed || it.hatched ? '2 2' : undefined}
            />
            <text x={ix + 16} y={y + 9.5} className="wisp-svg-note">
              {it.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export interface InteractiveCellProps {
  label: string;
  active?: boolean;
  onActivate: () => void;
  onHover?: (hovered: boolean) => void;
  children: ReactNode;
}

/** 统一 SVG 可点击与悬停联动元素（支持键盘 Enter/Space 与指针移入移出）。 */
export function InteractiveCell({
  label,
  active,
  onActivate,
  onHover,
  children,
}: InteractiveCellProps) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={active}
      className="wisp-svg-cell"
      onClick={onActivate}
      onPointerEnter={onHover ? () => onHover(true) : undefined}
      onPointerLeave={onHover ? () => onHover(false) : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onActivate();
        }
      }}
    >
      {children}
    </g>
  );
}

export interface SvgTexProps {
  /** 锚点 X（anchor="middle" 为中心，"start"/"end" 为左右缘） */
  x: number;
  /** 锚点 Y（垂直居中） */
  y: number;
  width?: number;
  height?: number;
  /** 纯 TeX 公式（不含 $），与 text 二选一 */
  tex?: string;
  /** 混排文本（含 $...$ 行内公式），与 tex 二选一 */
  text?: string;
  tone?: AnyTone;
  muted?: boolean;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
}

const TEX_JUSTIFY = { start: 'flex-start', middle: 'center', end: 'flex-end' } as const;

/**
 * SVG 内嵌真 KaTeX 公式渲染原语：
 * - 通过 foreignObject + <Tex>/<RichText> 渲染，SSR 直出无闪烁、跟随明暗主题
 * - pointerEvents: none + overflow: visible，绝不遮挡父级 InteractiveCell 点击或裁切上下标
 */
export function SvgTex({
  x,
  y,
  width = 140,
  height = 26,
  tex,
  text,
  tone,
  muted = false,
  anchor = 'middle',
  size,
}: SvgTexProps) {
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  const color = tone ? toneStrokeVar(tone) : muted ? 'var(--wisp-muted)' : 'var(--wisp-fg)';
  const style: CSSProperties = {
    color,
    justifyContent: TEX_JUSTIFY[anchor],
    ...(size ? { fontSize: `${size}px` } : {}),
  };

  return (
    <foreignObject
      x={left}
      y={y - height / 2}
      width={width}
      height={height}
      style={{ overflow: 'visible', pointerEvents: 'none' }}
    >
      <div className="wisp-svg-tex" style={style}>
        {tex !== undefined ? <Tex tex={tex} /> : <RichText text={text ?? ''} />}
      </div>
    </foreignObject>
  );
}
