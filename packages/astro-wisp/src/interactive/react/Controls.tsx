import { motion, useReducedMotion } from 'motion/react';
import { useId, type CSSProperties } from 'react';
import { plainInlineMath } from '../core';
import { RichText } from './RichText';
import { SPRING, useIsClient } from './tokens';
import '../interactive.css';

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

export interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}

/** 分段切换控件：支持行内公式标签与 Motion 平滑底块过渡（遵循 reduced-motion）。 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedProps<T>) {
  const uid = useId();
  const isClient = useIsClient();
  const rawReducedMotion = useReducedMotion();
  const reducedMotion = isClient && Boolean(rawReducedMotion);
  // 选项较多时使用原生列表，避免整排按钮换行。公式标签仍由 RichText 排版。
  if (options.length > 4 && options.every((opt) => !opt.label.includes('$'))) {
    return (
      <label className="wisp-choice">
        <span>{ariaLabel}</span>
        <select value={value} onChange={(event) => onChange(event.currentTarget.value as T)}>
          {options.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="wisp-seg" role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            className="wisp-seg__btn"
            aria-pressed={active}
            data-active={active ? 'true' : undefined}
            onClick={() => onChange(opt.id)}
          >
            {active &&
              (isClient ? (
                <motion.span
                  layoutId={`${uid}-pill`}
                  className="wisp-seg__bg"
                  transition={reducedMotion ? { duration: 0 } : SPRING}
                  aria-hidden="true"
                />
              ) : (
                <span className="wisp-seg__bg" aria-hidden="true" />
              ))}
            <span className="wisp-seg__lbl">
              <RichText text={opt.label} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

export interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  valueText?: string;
  onChange: (next: number) => void;
}

/** 参数调节滑块：带自定义轨道进度、等宽数值回显与行内公式支持。 */
export function Slider({ label, min, max, step = 1, value, valueText, onChange }: SliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / Math.max(1e-9, max - min)) * 100));
  return (
    <label className="wisp-slider" style={{ '--wisp-slider-pct': `${pct}%` } as CSSProperties}>
      <span className="wisp-slider__lbl">
        <RichText text={label} />
      </span>
      <span className="wisp-slider__control">
        <span className="wisp-slider__track" aria-hidden="true">
          <span className="wisp-slider__fill" />
        </span>
        <input
          className="wisp-slider__input"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={plainInlineMath(valueText ?? String(value))}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </span>
      <span className="wisp-slider__val">
        <RichText text={valueText ?? String(value)} />
      </span>
    </label>
  );
}
