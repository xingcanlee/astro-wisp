/**
 * 矩阵乘法交互图解 —— 文章私有组件，演示如何用 astro-wisp/interactive 的积木构建画布交互组件：
 * 算法（matmul.ts，纯函数 → Step[]）+ SVG 画布（SvgStage / SvgTex / InteractiveCell / FlowPath）
 * + 控件与外壳（InteractiveFigure / Slider / Segmented / usePhaseSequence）。
 */
import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  FlowPath,
  InteractiveCell,
  InteractiveFigure,
  Segmented,
  Slider,
  SvgStage,
  SvgTex,
  formatNumber as f,
  plainInlineMath,
  toneFillVar,
  toneStrokeVar,
  usePhaseSequence,
  type AnyTone,
} from 'astro-wisp/interactive';
import { matmul, type MatMulState } from './matmul';
import './matmul.css';

export interface MatMulProps {
  a: number[][];
  b: number[][];
  title?: string;
}

type ViewMode = 'trace' | 'dot';

const CELL_W = 44;
const CELL_H = 34;
const CELL_GAP = 4;
const STEP_W = CELL_W + CELL_GAP;
const STEP_H = CELL_H + CELL_GAP;
const LABEL_H = 22;
const GAP = 32;

function focusOf(focus: readonly string[] | undefined, prefix: string): Set<string> {
  const s = new Set<string>();
  const p = `${prefix}:`;
  for (const id of focus ?? []) if (id.startsWith(p)) s.add(id.slice(p.length));
  return s;
}

function Formula({ s }: { s: MatMulState }): ReactNode {
  if (s.i === null || s.j === null)
    return <span className="matmul__muted">逐元素计算 C 的每个位置</span>;
  const { i, j } = s;
  const K = s.a[0].length;
  const cur = s.k ?? K - 1;
  const terms = Array.from({ length: K }, (_, k) => {
    const cls =
      k === cur && s.phase === 'multiply' ? 'is-current' : k > cur ? 'is-pending' : 'is-done';
    return (
      <span key={k}>
        {k > 0 && (
          <span className={`matmul__op ${cls === 'is-pending' ? 'is-pending' : ''}`}> + </span>
        )}
        <span className={`matmul__term ${cls}`}>
          {f(s.a[i][k])}×{f(s.b[k][j])}
        </span>
      </span>
    );
  });
  return (
    <>
      <span className="matmul__lhs">
        C[{i}][{j}]
      </span>{' '}
      = {terms} = <strong>{s.partial === null ? '' : f(s.partial)}</strong>
    </>
  );
}

interface SvgMatrixProps {
  x: number;
  y: number;
  titleTex: string;
  values: (number | null)[][];
  tone: AnyTone;
  highlight: Set<string>;
  soft?: Set<string>;
  onCellClick?: (r: number, c: number) => void;
  activeCell?: [number, number] | null;
}

function SvgMatrix({
  x,
  y,
  titleTex,
  values,
  tone,
  highlight,
  soft,
  onCellClick,
  activeCell,
}: SvgMatrixProps) {
  const cols = values[0].length;
  const w = cols * STEP_W - CELL_GAP;

  return (
    <g>
      <SvgTex x={x + w / 2} y={y + 10} width={w + 48} height={20} tex={titleTex} tone={tone} />
      {values.map((row, r) =>
        row.map((val, c) => {
          const cx = x + c * STEP_W;
          const cy = y + LABEL_H + r * STEP_H;
          const key = `${r},${c}`;
          const isHot = highlight.has(key);
          const isSoft = soft?.has(key) ?? false;
          const isFilled = val !== null;

          const fill = isHot || isSoft ? toneFillVar(tone) : 'var(--wisp-surface)';
          const fillOpacity = isHot ? 1 : isSoft ? 0.52 : isFilled ? 0.85 : 0.4;
          const stroke = isHot || isSoft ? toneStrokeVar(tone) : 'var(--wisp-border)';
          const strokeWidth = isHot ? 2 : 1;
          const textFill = isHot
            ? toneStrokeVar(tone)
            : isFilled
              ? 'var(--wisp-fg)'
              : 'var(--wisp-muted)';

          const content = (
            <g>
              <rect
                x={cx}
                y={cy}
                width={CELL_W}
                height={CELL_H}
                rx={4}
                fill={fill}
                fillOpacity={fillOpacity}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={!isFilled && !isHot ? '3 2' : undefined}
              />
              <text
                x={cx + CELL_W / 2}
                y={cy + CELL_H / 2 + 4}
                textAnchor="middle"
                className="wisp-svg-mono"
                fill={textFill}
              >
                {val === null ? '·' : f(val)}
              </text>
            </g>
          );

          if (!onCellClick) return <g key={key}>{content}</g>;

          const isActive = activeCell?.[0] === r && activeCell?.[1] === c;
          return (
            <InteractiveCell
              key={key}
              label={`跳转到 C[${r}][${c}]`}
              active={isActive}
              onActivate={() => onCellClick(r, c)}
            >
              {content}
            </InteractiveCell>
          );
        }),
      )}
    </g>
  );
}

function Scene({
  s,
  focus,
  viewMode,
  beat,
  onSelectCell,
}: {
  s: MatMulState;
  focus?: string[];
  viewMode: ViewMode;
  beat: number;
  onSelectCell: (r: number, c: number) => void;
}) {
  const m = s.a.length;
  const K = s.a[0].length;
  const n = s.b[0].length;
  const wA = K * STEP_W - CELL_GAP;
  const wB = n * STEP_W - CELL_GAP;
  const hB = LABEL_H + K * STEP_H - CELL_GAP;
  const hA = LABEL_H + m * STEP_H - CELL_GAP;

  const contentW = wA + GAP + wB;
  const stageW = Math.max(480, contentW + 64);
  const ox = (stageW - contentW) / 2;
  const bx = ox + wA + GAP;
  const ay = hB + GAP;
  const stageH = ay + hA + 12;

  const softA = new Set<string>();
  const softB = new Set<string>();
  const softC = new Set<string>();
  if (s.i !== null && s.j !== null) {
    for (let k = 0; k < K; k++) {
      softA.add(`${s.i},${k}`);
      softB.add(`${k},${s.j}`);
    }
  }
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (s.c[r][c] !== null) softC.add(`${r},${c}`);
    }
  }

  const activeA =
    s.i !== null && s.k !== null
      ? { x: ox + s.k * STEP_W + CELL_W, y: ay + LABEL_H + s.i * STEP_H + CELL_H / 2 }
      : null;
  const activeB =
    s.k !== null && s.j !== null
      ? { x: bx + s.j * STEP_W + CELL_W / 2, y: LABEL_H + s.k * STEP_H + CELL_H }
      : null;
  const activeC =
    s.i !== null && s.j !== null
      ? {
          leftX: bx + s.j * STEP_W,
          midX: bx + s.j * STEP_W + CELL_W / 2,
          topY: ay + LABEL_H + s.i * STEP_H,
          midY: ay + LABEL_H + s.i * STEP_H + CELL_H / 2,
        }
      : null;

  const showDotGuides = viewMode === 'dot' && activeC !== null;
  const flowOn = beat === 1 && s.phase === 'multiply';

  return (
    <SvgStage
      width={stageW}
      height={stageH}
      ariaLabel={`矩阵乘法 A(${m}×${K}) × B(${K}×${n}) = C(${m}×${n})`}
    >
      <SvgTex
        x={ox + wA / 2}
        y={hB / 2 + LABEL_H / 2}
        width={wA + 24}
        height={LABEL_H}
        tex="C = AB"
        muted
      />

      <SvgMatrix
        x={bx}
        y={0}
        titleTex={`B \\; (${K}\\times ${n})`}
        values={s.b}
        tone="k"
        highlight={focusOf(focus, 'b')}
        soft={softB}
      />

      <SvgMatrix
        x={ox}
        y={ay}
        titleTex={`A \\; (${m}\\times ${K})`}
        values={s.a}
        tone="q"
        highlight={focusOf(focus, 'a')}
        soft={softA}
      />

      <SvgMatrix
        x={bx}
        y={ay}
        titleTex={`C \\; (${m}\\times ${n})`}
        values={s.c}
        tone="v"
        highlight={focusOf(focus, 'c')}
        soft={softC}
        onCellClick={onSelectCell}
        activeCell={s.i !== null && s.j !== null ? [s.i, s.j] : null}
      />

      {showDotGuides && activeA && (
        <FlowPath
          d={`M ${activeA.x + 2} ${activeA.y} L ${activeC.leftX - 3} ${activeC.midY}`}
          tone="q"
          dashed={!flowOn}
          flow={flowOn}
          strokeWidth={1.5}
        />
      )}

      {showDotGuides && activeB && (
        <FlowPath
          d={`M ${activeB.x} ${activeB.y + 2} L ${activeC.midX} ${activeC.topY - 3}`}
          tone="k"
          dashed={!flowOn}
          flow={flowOn}
          strokeWidth={1.5}
        />
      )}
    </SvgStage>
  );
}

export default function MatMul({ a, b, title }: MatMulProps) {
  const steps = useMemo(() => matmul(a, b), [a, b]);
  const figureRef = useRef<HTMLElement>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('trace');

  const idx = Math.max(0, Math.min(steps.length - 1, stepIdx));
  const step = steps[idx];

  const seq = usePhaseSequence({
    beats: 2,
    resetKey: idx,
    beatMs: 750,
    holdMs: 900,
    autoPlay: true,
    observeRef: figureRef,
    onTourAdvance: () => {
      setStepIdx((prev) => (prev + 1) % steps.length);
    },
  });

  const jumpToCell = (r: number, c: number) => {
    seq.stopTour();
    const target = steps.findIndex(
      (st) => st.state.i === r && st.state.j === c && st.state.phase === 'write',
    );
    if (target !== -1) setStepIdx(target);
  };

  const atFirst = idx <= 0;
  const atLast = idx >= steps.length - 1;

  const controls = (
    <div className="wisp-tl-bar">
      <div className="wisp-tl-bar__left">
        <Slider
          label="步骤"
          min={0}
          max={steps.length - 1}
          step={1}
          value={idx}
          valueText={`${idx + 1} / ${steps.length}`}
          onChange={(next) => {
            seq.stopTour();
            setStepIdx(next);
          }}
        />
        <div className="wisp-play-bar">
          <button
            type="button"
            className="wisp-play-btn"
            aria-label="上一步"
            aria-disabled={atFirst || undefined}
            onClick={() => {
              if (atFirst) return;
              seq.stopTour();
              setStepIdx((p) => Math.max(0, p - 1));
            }}
          >
            上一步
          </button>
          <button
            type="button"
            className="wisp-play-btn"
            aria-label="下一步"
            aria-disabled={atLast || undefined}
            onClick={() => {
              if (atLast) return;
              seq.stopTour();
              setStepIdx((p) => Math.min(steps.length - 1, p + 1));
            }}
          >
            下一步
          </button>
        </div>
      </div>
      <div className="wisp-tl-bar__right">
        <Segmented
          ariaLabel="视图模式"
          value={viewMode}
          onChange={setViewMode}
          options={[
            { id: 'trace', label: '乘加步进' },
            { id: 'dot', label: '点积连线' },
          ]}
        />
      </div>
    </div>
  );

  return (
    <InteractiveFigure
      figureRef={figureRef}
      title={title}
      label={title ? `${plainInlineMath(title)}：矩阵乘法交互图解` : '矩阵乘法交互图解'}
      caption={step.caption}
      demo={seq.demo}
      controls={controls}
      onReset={() => {
        seq.stopTour();
        setStepIdx(0);
        seq.restart();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          seq.stopTour();
          setStepIdx((p) => Math.min(steps.length - 1, p + 1));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          seq.stopTour();
          setStepIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'Home') {
          e.preventDefault();
          seq.stopTour();
          setStepIdx(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          seq.stopTour();
          setStepIdx(steps.length - 1);
        }
      }}
    >
      <Scene
        s={step.state}
        focus={step.focus}
        viewMode={viewMode}
        beat={seq.beat}
        onSelectCell={jumpToCell}
      />
      <div className="matmul__formula" aria-hidden="true">
        <Formula s={step.state} />
      </div>
    </InteractiveFigure>
  );
}
