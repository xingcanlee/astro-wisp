import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import { useIsClient } from './tokens';

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(notify: () => void) {
  const media = window.matchMedia?.(motionQuery);
  media?.addEventListener('change', notify);
  return () => media?.removeEventListener('change', notify);
}

function useMotionPreference() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia?.(motionQuery).matches ?? false,
    () => true,
  );
}

export interface UseTimelineOptions {
  /** 总时长（任意无量纲单位或秒/毫秒，默认 100） */
  duration?: number;
  /** SSR 与首帧默认停驻位置，应选择有信息量的典型状态 */
  initialT?: number;
  /** 默认倍速 */
  defaultSpeed?: number;
  /** 是否循环播放 */
  loop?: boolean;
  /** 进入视口后自动开始播放（尊重 prefers-reduced-motion） */
  autoPlay?: boolean;
  /** 外部容器 ref：离开视口时自动暂停 */
  observeRef?: RefObject<HTMLElement | null>;
}

export interface TimelineController {
  t: number;
  duration: number;
  playing: boolean;
  speed: number;
  reducedMotion: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  replay: () => void;
  seek: (nextT: number) => void;
  setSpeed: (nextSpeed: number) => void;
}

/**
 * 连续时间轴时钟：
 * - SSR 阶段固定输出 initialT，保证首屏即呈现清晰典型帧
 * - 客户端由 requestAnimationFrame 驱动，自动遵循 prefers-reduced-motion 与离屏暂停
 */
export function useTimeline({
  duration = 100,
  initialT = 40,
  defaultSpeed = 1,
  loop = true,
  autoPlay = true,
  observeRef,
}: UseTimelineOptions = {}): TimelineController {
  const safeDur = duration > 0 ? duration : 1;
  const clampT = useCallback((val: number) => Math.max(0, Math.min(safeDur, val)), [safeDur]);

  const isClient = useIsClient();
  const [t, setT] = useState(() => clampT(initialT));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeedState] = useState(defaultSpeed);
  const reducedMotion = useMotionPreference();

  const tRef = useRef(t);
  tRef.current = t;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const hasAutoStartedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (!playing || !isClient) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      // 基准速度：约 18 秒走完整个 duration（按 speed 缩放）
      const delta = dtSec * (safeDur / 18) * speedRef.current;
      let next = tRef.current + delta;
      if (next >= safeDur) {
        if (loop) {
          next = next % safeDur;
        } else {
          next = safeDur;
          setT(next);
          setPlaying(false);
          return;
        }
      }
      setT(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, isClient, safeDur, loop]);

  useEffect(() => {
    if (!playing || !isClient) return;
    const onVis = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', onVis);

    let io: IntersectionObserver | undefined;
    const el = observeRef?.current;
    if (el && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => !entry.isIntersecting)) setPlaying(false);
        },
        { threshold: 0 },
      );
      io.observe(el);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      io?.disconnect();
    };
  }, [playing, isClient, observeRef]);

  useEffect(() => {
    if (!autoPlay || reducedMotion || !isClient || hasAutoStartedRef.current) return;

    const el = observeRef?.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const inView =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < (window.innerHeight || document.documentElement.clientHeight);
      if (inView) {
        hasAutoStartedRef.current = true;
        setPlaying(true);
        return;
      }
      if (typeof IntersectionObserver !== 'undefined') {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting) && !hasAutoStartedRef.current) {
              hasAutoStartedRef.current = true;
              setPlaying(true);
              io.disconnect();
            }
          },
          { threshold: 0 },
        );
        io.observe(el);
        return () => io.disconnect();
      }
    }

    hasAutoStartedRef.current = true;
    setPlaying(true);
  }, [autoPlay, reducedMotion, isClient, observeRef]);

  const play = useCallback(() => {
    if (tRef.current >= safeDur) {
      setT(0);
    }
    setPlaying(true);
  }, [safeDur]);

  const pause = useCallback(() => setPlaying(false), []);

  const toggle = useCallback(() => {
    setPlaying((p) => {
      if (!p && tRef.current >= safeDur) {
        setT(0);
      }
      return !p;
    });
  }, [safeDur]);

  const replay = useCallback(() => {
    setT(0);
    setPlaying(true);
  }, []);

  const seek = useCallback(
    (nextT: number) => {
      setPlaying(false);
      setT(clampT(nextT));
    },
    [clampT],
  );

  const setSpeed = useCallback((nextSpeed: number) => {
    setSpeedState(Math.max(0.25, Math.min(4, nextSpeed)));
  }, []);

  return {
    t,
    duration: safeDur,
    playing,
    speed,
    reducedMotion,
    play,
    pause,
    toggle,
    replay,
    seek,
    setSpeed,
  };
}

export interface UsePhaseSequenceOptions {
  /** 单页内部因果节拍总数（通常 3–5 拍） */
  beats: number;
  /** 切页 / 切模式触发 key；变化时立即归零并从头播放 */
  resetKey: string | number;
  /** 前 beats-1 拍每拍间隔（ms，默认 1200） */
  beatMs?: number;
  /** 终态停留时长（ms，默认 2400） */
  holdMs?: number;
  /** 进入视口后自动循环当前页（默认 true）。减少动态效果时仅响应手动连播。 */
  autoPlay?: boolean;
  /** 外部显式暂停标志 */
  paused?: boolean;
  /** 终态停留结束回调：提供则触发跨页推进，不提供则在本页循环归零 */
  onCycleEnd?: () => void;
  /** 可选内置跨页连播回调：开启连播且未提供 onCycleEnd 时，在每轮终态结束触发 */
  onTourAdvance?: () => void;
  /** 跨页连播按钮标签配置 */
  tourLabel?: { play?: string; stop?: string };
  /** 外部容器 ref：入屏播放、离屏/隐藏页面暂停 */
  observeRef?: RefObject<HTMLElement | null>;
}

export interface PhaseSequenceController {
  beat: number;
  totalBeats: number;
  restart: () => void;
  jumpTo: (nextBeat: number) => void;
  tourPlaying: boolean;
  toggleTour: () => void;
  stopTour: () => void;
  demo: { playing: boolean; onToggle: () => void; label?: string };
}

/**
 * 页内顺序因果动画控制器：
 * - SSR 固定展示终态 beat = beats - 1，保证静态阅读与单元测试完整性
 * - 滚入视口默认在本页内按 beat 0 -> ... -> beats-1 顺序播放并在终态停留后循环，不乱切 tab
 * - resetKey 变化（切 tab / 切模式）立即从 beat 0 从头播；若提供 onCycleEnd（如开启跨页连播），播完终态后推进下一页
 */
export function usePhaseSequence({
  beats,
  resetKey,
  beatMs = 1200,
  holdMs = 2400,
  autoPlay = true,
  paused = false,
  onCycleEnd,
  onTourAdvance,
  tourLabel,
  observeRef,
}: UsePhaseSequenceOptions): PhaseSequenceController {
  const safeBeats = Math.max(1, beats);
  const lastBeat = safeBeats - 1;
  const safeBeatMs = Math.max(200, beatMs);
  const safeHoldMs = Math.max(300, holdMs);

  const isClient = useIsClient();
  const [beat, setBeat] = useState<number>(lastBeat);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [tourPlaying, setTourPlaying] = useState(false);
  const reducedMotion = useMotionPreference();
  useEffect(() => {
    if (reducedMotion) setTourPlaying(false);
  }, [reducedMotion]);
  const prevResetRef = useRef<string | number>(resetKey);

  const onCycleEndRef = useRef(onCycleEnd);
  onCycleEndRef.current = onCycleEnd;
  const onTourAdvanceRef = useRef(onTourAdvance);
  onTourAdvanceRef.current = onTourAdvance;
  const tourPlayingRef = useRef(tourPlaying);
  tourPlayingRef.current = tourPlaying;

  useEffect(() => {
    if (!isClient || typeof document === 'undefined') return;
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [isClient]);

  useEffect(() => {
    if (!isClient) return;
    const el = observeRef?.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    const initialInView =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < (window.innerHeight || document.documentElement.clientHeight);
    setInView(initialInView);

    const io = new IntersectionObserver(
      (entries) => {
        const anyIn = entries.some((entry) => entry.isIntersecting);
        setInView(anyIn);
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isClient, observeRef]);

  // 减少动态效果时保留完整终态，仍允许用户主动连播或单步查看。
  useEffect(() => {
    if (!isClient || safeBeats <= 1) return;
    if (reducedMotion && !tourPlayingRef.current) {
      prevResetRef.current = resetKey;
      setBeat(lastBeat);
      return;
    }
    if (prevResetRef.current !== resetKey) {
      prevResetRef.current = resetKey;
      setBeat(0);
      return;
    }
    setBeat((prev) => (prev === lastBeat ? 0 : prev));
  }, [isClient, resetKey, safeBeats, lastBeat, reducedMotion]);

  useEffect(() => {
    if (
      !isClient ||
      !autoPlay ||
      (reducedMotion && !tourPlaying) ||
      paused ||
      !inView ||
      !tabVisible ||
      safeBeats <= 1
    ) {
      return;
    }
    const delay = beat < lastBeat ? safeBeatMs : safeHoldMs;
    const timer = window.setTimeout(() => {
      if (beat < lastBeat) {
        setBeat(beat + 1);
      } else {
        setBeat(0);
        if (onCycleEndRef.current) {
          onCycleEndRef.current();
        } else if (tourPlayingRef.current) {
          onTourAdvanceRef.current?.();
        }
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    isClient,
    autoPlay,
    reducedMotion,
    tourPlaying,
    paused,
    inView,
    tabVisible,
    safeBeats,
    lastBeat,
    beat,
    safeBeatMs,
    safeHoldMs,
  ]);

  const restart = useCallback(() => {
    setBeat(0);
  }, []);

  const jumpTo = useCallback(
    (nextBeat: number) => {
      setBeat(Math.max(0, Math.min(lastBeat, Math.round(nextBeat))));
    },
    [lastBeat],
  );

  const toggleTour = useCallback(() => {
    setTourPlaying((prev) => {
      if (!prev) setBeat(0);
      return !prev;
    });
  }, []);

  const stopTour = useCallback(() => {
    setTourPlaying(false);
  }, []);

  return {
    beat: !isClient ? lastBeat : beat,
    totalBeats: safeBeats,
    restart,
    jumpTo,
    tourPlaying,
    toggleTour,
    stopTour,
    demo: {
      playing: tourPlaying,
      onToggle: toggleTour,
      label: tourPlaying ? tourLabel?.stop : tourLabel?.play,
    },
  };
}
