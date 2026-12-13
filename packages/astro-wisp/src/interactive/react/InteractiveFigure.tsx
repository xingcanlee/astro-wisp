import { MotionConfig } from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { plainInlineMath, splitFigureLabel } from '../core';
import InteractiveIcon from './InteractiveIcon';
import { labelsFor } from './labels';
import { RichText, loadKatex } from './RichText';
import '../interactive.css';

export interface InteractiveFigureProps {
  title?: string;
  label?: string;
  /** 宽画布（桌面无侧栏时展开，有侧栏时保持与正文对齐） */
  wide?: boolean;
  /** 方案切换槽，与 controls 同置于画布下方 */
  headerExtra?: ReactNode;
  /** 紧贴舞台下方的直接操控区（按钮组、播放条、滑块等） */
  controls?: ReactNode;
  /** 精炼的动态解释（1-2 句为佳），支持 $...$ 公式 */
  caption: string;
  /** 点击重播/重置按钮回调 */
  onReset?: () => void;
  /** 外部容器 ref 透传（供 useTimeline / usePhaseSequence 离屏自动暂停） */
  figureRef?: RefObject<HTMLElement | null>;
  /** 离散阶段自动演示控制按钮（显示于画布下方，兼容别名） */
  demo?: { playing: boolean; onToggle: () => void; label?: string; resetLabel?: string };
  /** 统一时间轴 / 动画播放控制按钮（显示于画布下方） */
  playback?: { playing: boolean; onToggle: () => void; label?: string; resetLabel?: string };
  /** 外部键盘事件回调（如左右箭头步进） */
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  lang?: string;
  children: ReactNode | ((ctx: { expanded: boolean }) => ReactNode);
}

function FigureTitleText({ title }: { title: string }) {
  const { label, rest } = splitFigureLabel(title);
  if (!label) {
    return (
      <span className="wisp-interactive__title-text">
        <RichText text={title} />
      </span>
    );
  }
  return (
    <span className="wisp-interactive__title-text" data-numbered="">
      <span className="wisp-fig-no">{label}</span>
      <RichText text={rest} />
    </span>
  );
}

/**
 * 画布优先交互图解容器：
 * - 极简标题栏 + 纯净纸底舞台 + 贴近舞台底部的直接操控区 + 1-2 句精炼动态图注
 * - 原生 <dialog> 支持全屏展开（F / Esc）
 */
export function InteractiveFigure({
  title,
  label,
  wide = false,
  headerExtra,
  controls,
  caption,
  onReset,
  figureRef: externalRef,
  demo,
  playback,
  onKeyDown: externalOnKeyDown,
  lang,
  children,
}: InteractiveFigureProps) {
  const playCtrl = playback ?? demo;
  const t = labelsFor(lang);
  const resetLabel = playCtrl?.resetLabel ?? t.reset;
  const accessibleLabel = label ?? (title ? plainInlineMath(title) : 'Interactive figure');
  const innerRef = useRef<HTMLElement>(null);
  const figureRef = externalRef ?? innerRef;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const expandBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasExpandedRef = useRef(false);
  const pressedOutsideRef = useRef(false);

  const [scale, setScale] = useState<'fit' | 'actual' | 'double'>('fit');
  // Keep the transport in place when a reader first changes the example.
  // A dedicated replay action can also be useful before any input.
  const [interacted, setInteracted] = useState(false);
  const deferReset = Boolean(playCtrl && !playCtrl.resetLabel && !interacted);
  const revealReset = () => setInteracted(true);
  const [expanded, setExpanded] = useState(false);
  const [placeholderHeight, setPlaceholderHeight] = useState(0);

  useEffect(() => {
    void loadKatex();
  }, []);

  useEffect(() => {
    if (expanded) {
      wasExpandedRef.current = true;
      const dlg = dialogRef.current;
      if (dlg && typeof dlg.showModal === 'function' && !dlg.open) {
        dlg.showModal();
      }
      closeBtnRef.current?.focus();
      return;
    }
    if (wasExpandedRef.current) {
      wasExpandedRef.current = false;
      expandBtnRef.current?.focus();
    }
  }, [expanded]);

  const openExpand = () => {
    const h = figureRef.current?.getBoundingClientRect().height ?? 0;
    if (h > 0) setPlaceholderHeight(h);
    setScale('fit');
    setExpanded(true);
  };

  const closeExpand = useCallback(() => {
    const dlg = dialogRef.current;
    if (dlg && typeof dlg.close === 'function' && dlg.open) {
      dlg.close();
    } else {
      setExpanded(false);
    }
  }, []);

  const handleDialogClose = useCallback(() => {
    pressedOutsideRef.current = false;
    setExpanded(false);
  }, []);

  const isOutsideDialog = (e: PointerEvent<HTMLDialogElement>, dlg: HTMLDialogElement) => {
    const rect = dlg.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handleDialogPointerDown = useCallback((e: PointerEvent<HTMLDialogElement>) => {
    if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }
    const dlg = dialogRef.current;
    if (!dlg || e.target !== dlg) {
      pressedOutsideRef.current = false;
      return;
    }
    pressedOutsideRef.current = isOutsideDialog(e, dlg);
  }, []);

  const handleDialogPointerUp = useCallback(
    (e: PointerEvent<HTMLDialogElement>) => {
      if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
        return;
      }
      const wasOutside = pressedOutsideRef.current;
      pressedOutsideRef.current = false;
      if (!wasOutside) return;
      const dlg = dialogRef.current;
      if (!dlg || e.target !== dlg) return;
      if (isOutsideDialog(e, dlg)) closeExpand();
    },
    [closeExpand],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    const isText =
      (target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range') ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable;
    if (e.key.startsWith('Arrow') || e.key === ' ' || e.key === 'Enter') revealReset();
    if (isText || target.tagName === 'SELECT') return;
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      if (expanded) closeExpand();
      else openExpand();
      return;
    }
    if ((e.key === 'r' || e.key === 'R') && onReset) {
      e.preventDefault();
      onReset();
      return;
    }
    if (e.key === ' ' && playCtrl) {
      if (
        target.closest('button, [role="button"]') ||
        target.tagName === 'INPUT' ||
        target.tagName === 'SELECT'
      )
        return;
      e.preventDefault();
      playCtrl.onToggle();
      return;
    }
    if (target.classList.contains('wisp-canvas-stage') && e.key.startsWith('Arrow')) return;
    externalOnKeyDown?.(e);
  };

  const playLabel = playCtrl ? (playCtrl.label ?? (playCtrl.playing ? t.stop : t.demo)) : '';

  const renderInner = (isExpanded: boolean) => {
    const HeaderTag = !isExpanded ? 'figcaption' : 'div';
    const body = typeof children === 'function' ? children({ expanded: isExpanded }) : children;

    return (
      <div className="wisp-interactive__inner" data-expanded={isExpanded ? '' : undefined}>
        <HeaderTag className="wisp-interactive__header wisp-canvas-fig__header">
          <div className="wisp-interactive__title">
            {title && <FigureTitleText title={title} />}
          </div>
          <div className="wisp-interactive__toolbar wisp-canvas-fig__toolbar">
            {isExpanded && (
              <>
                <button
                  type="button"
                  className="wisp-interactive__btn wisp-interactive__scale"
                  title={scale === 'fit' ? t.actual : t.fit}
                  aria-label={scale === 'fit' ? t.actual : t.fit}
                  onClick={() => setScale(scale === 'fit' ? 'actual' : 'fit')}
                >
                  {scale === 'fit' ? '1:1' : t.fit}
                </button>
                <button
                  type="button"
                  className="wisp-interactive__btn wisp-interactive__scale"
                  title={t.double}
                  aria-label={t.double}
                  aria-pressed={scale === 'double'}
                  onClick={() => setScale(scale === 'double' ? 'actual' : 'double')}
                >
                  2×
                </button>
              </>
            )}
            {isExpanded ? (
              <button
                ref={closeBtnRef}
                type="button"
                className="wisp-interactive__btn"
                aria-label={t.close}
                aria-keyshortcuts="Escape"
                title={`${t.close} (Esc)`}
                onClick={closeExpand}
              >
                <InteractiveIcon name="close" />
              </button>
            ) : (
              <button
                ref={expandBtnRef}
                type="button"
                className="wisp-interactive__btn"
                aria-label={t.expand}
                aria-keyshortcuts="f"
                title={`${t.expand} (${t.keys.expand})`}
                onClick={openExpand}
              >
                <InteractiveIcon name="expand" />
              </button>
            )}
          </div>
        </HeaderTag>

        <MotionConfig reducedMotion="user">
          <div
            className="wisp-canvas-stage"
            onPointerDownCapture={revealReset}
            onClickCapture={revealReset}
            onInputCapture={revealReset}
            data-wisp-vscroll={isExpanded ? '' : undefined}
            data-scale={isExpanded ? scale : undefined}
            tabIndex={isExpanded ? 0 : undefined}
          >
            {body}
          </div>
        </MotionConfig>

        {(playCtrl || onReset || headerExtra || controls) && (
          <div
            className="wisp-canvas-controls"
            onClickCapture={revealReset}
            onInputCapture={revealReset}
          >
            {(playCtrl || onReset) && (
              <div className="wisp-canvas-playback">
                {playCtrl && (
                  <button
                    type="button"
                    className="wisp-interactive__btn wisp-interactive__demo"
                    data-active={playCtrl.playing ? '' : undefined}
                    aria-label={playLabel}
                    aria-keyshortcuts="Space"
                    aria-pressed={playCtrl.playing}
                    title={playLabel}
                    onClick={playCtrl.onToggle}
                  >
                    <InteractiveIcon name={playCtrl.playing ? 'pause' : 'play'} />
                  </button>
                )}
                {onReset && (
                  <button
                    type="button"
                    className="wisp-interactive__btn"
                    style={deferReset ? { visibility: 'hidden' } : undefined}
                    aria-label={resetLabel}
                    aria-keyshortcuts="r"
                    title={`${resetLabel} (${t.keys.replay})`}
                    onClick={onReset}
                  >
                    <InteractiveIcon name="replay" />
                  </button>
                )}
              </div>
            )}
            {headerExtra && <div className="wisp-canvas-fig__extra">{headerExtra}</div>}
            {controls}
          </div>
        )}

        <div
          className="wisp-canvas-caption"
          aria-live={playCtrl?.playing ? 'off' : 'polite'}
          aria-atomic="true"
        >
          <RichText text={caption} />
        </div>
      </div>
    );
  };

  return (
    <figure
      ref={figureRef}
      className={
        wide ? 'wisp-wide wisp-interactive wisp-canvas-fig' : 'wisp-interactive wisp-canvas-fig'
      }
      role="group"
      aria-label={accessibleLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {expanded ? (
        <>
          <div
            className="wisp-interactive__placeholder"
            style={placeholderHeight > 0 ? { height: placeholderHeight } : undefined}
            aria-hidden="true"
          />
          <dialog
            ref={dialogRef}
            className="wisp-interactive__dialog"
            aria-label={accessibleLabel}
            {...({ closedby: 'any' } as Record<string, string>)}
            onClose={handleDialogClose}
            onPointerDown={handleDialogPointerDown}
            onPointerUp={handleDialogPointerUp}
            onPointerCancel={() => {
              pressedOutsideRef.current = false;
            }}
          >
            {renderInner(true)}
          </dialog>
        </>
      ) : (
        renderInner(false)
      )}
    </figure>
  );
}
