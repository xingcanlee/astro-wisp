import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as interactiveEntry from '..';
import {
  FlowPath,
  InteractiveCell,
  InteractiveFigure,
  InteractiveIcon,
  MAX_HUES,
  Segmented,
  Slider,
  SvgLegend,
  SvgScrubber,
  SvgStage,
  SvgTex,
  VisualBar,
  assertMaxHues,
  labelsFor,
  ZH,
  EN,
  toneFillVar,
  toneStrokeVar,
  toneToHue,
  useIsClient,
  usePhaseSequence,
  useSvgDefs,
  useTimeline,
  type TimelineController,
} from '..';
import { harvestSsrTex, renderTex } from './RichText';

describe('interactive tokens', () => {
  it('toneStrokeVar 与 toneFillVar 输出合法的 --wisp-* 令牌', () => {
    expect(toneStrokeVar('q')).toBe('var(--wisp-sem-q)');
    expect(toneFillVar('q')).toBe('var(--wisp-sem-q-fill)');
    expect(toneStrokeVar('blue')).toBe('var(--wisp-hue-blue)');
    expect(toneFillVar('blue')).toBe('var(--wisp-hue-blue-fill)');
    expect(toneStrokeVar('neutral')).toBe('var(--wisp-muted)');
    expect(toneFillVar('neutral')).toBe('var(--wisp-surface)');
  });

  it('assertMaxHues 限制单图非中性色相数量不超过 MAX_HUES (3)，忽略中性与同色相别名', () => {
    expect(MAX_HUES).toBe(3);
    expect(() =>
      assertMaxHues(['q', 'active', 'blue', 'k', 'v', 'slate', 'mask', 'visited', 'neutral']),
    ).not.toThrow();
    expect(() => assertMaxHues(['blue', 'amber', 'green', 'rose'])).toThrow(
      /Too many non-slate hues \(4 > 3\)/,
    );
  });

  it('useIsClient 在 SSR 阶段固定返回 false', () => {
    let clientFlag: boolean | undefined;
    function Probe() {
      clientFlag = useIsClient();
      return createElement('span', null, String(clientFlag));
    }
    const html = renderToString(createElement(Probe));
    expect(clientFlag).toBe(false);
    expect(html).toContain('false');
  });
});

describe('labels & InteractiveIcon', () => {
  it('按语言选择内置文字', () => {
    expect(labelsFor('zh-CN').demo).toBe(ZH.demo);
    expect(labelsFor('en').demo).toBe(EN.demo);
    expect(labelsFor('fr').replay).toBe('Replay');
    expect(labelsFor('zh-CN').expand).toBe(ZH.expand);
  });

  it('逐项覆盖，键位提示单独合并', () => {
    const t = labelsFor('en', { demo: 'Walkthrough', keys: { expand: 'E' } });
    expect(t.demo).toBe('Walkthrough');
    expect(t.keys.expand).toBe('E');
    expect(t.keys.next).toBe(EN.keys.next);
  });

  it('InteractiveIcon 渲染 .wisp-icon SVG', () => {
    const html = renderToString(createElement(InteractiveIcon, { name: 'play' }));
    expect(html).toContain('class="wisp-icon"');
    expect(html).toContain('aria-hidden="true"');
  });
});

describe('useTimeline 与 usePhaseSequence SSR 行为', () => {
  it('useTimeline 在 SSR 输出夹紧后的 initialT 与 paused 状态', () => {
    let ctrl: TimelineController | undefined;
    function Probe({ initialT }: { initialT: number }) {
      ctrl = useTimeline({ duration: 100, initialT, defaultSpeed: 1.5 });
      return createElement('span', null, `${ctrl.t}:${ctrl.playing}:${ctrl.speed}`);
    }
    const html = renderToString(createElement(Probe, { initialT: 42 }));
    expect(ctrl?.t).toBe(42);
    expect(ctrl?.playing).toBe(false);
    expect(ctrl?.speed).toBe(1.5);
    expect(html).toContain('42:false:1.5');

    const clampedHtml = renderToString(createElement(Probe, { initialT: 250 }));
    expect(clampedHtml).toContain('100:false:1.5');
  });

  it('usePhaseSequence 在 SSR 固定输出终态 beat = beats - 1', () => {
    let snap: ReturnType<typeof usePhaseSequence> | undefined;
    function Probe() {
      snap = usePhaseSequence({
        beats: 4,
        resetKey: 'kv',
        tourLabel: { play: '开始连播', stop: '停止连播' },
      });
      return createElement('span', null, `${snap.beat}/${snap.totalBeats}`);
    }
    const html = renderToString(createElement(Probe));
    expect(snap?.beat).toBe(3);
    expect(snap?.totalBeats).toBe(4);
    expect(snap?.tourPlaying).toBe(false);
    expect(snap?.demo.playing).toBe(false);
    expect(snap?.demo.label).toBe('开始连播');
    expect(html).toContain('3/4');
  });
});

describe('Controls (Segmented & Slider) SSR', () => {
  it('较多纯文本选项在首屏使用具名原生选择器', () => {
    const html = renderToString(
      createElement(Segmented<string>, {
        options: ['A', 'B', 'C', 'D', 'E'].map((id) => ({ id, label: id })),
        value: 'C',
        ariaLabel: '场景',
        onChange: () => {},
      }),
    );
    expect(html).toContain('场景');
    expect(html).toContain('<select');
    expect(html).toContain('value="C" selected=""');
    expect(html).not.toContain('<button');
  });

  it('Segmented 渲染选项、激活态与公式标签', () => {
    const html = renderToString(
      createElement(Segmented<'a' | 'b'>, {
        ariaLabel: '注意力模式',
        value: 'b',
        onChange: () => {},
        options: [
          { id: 'a', label: '标准 $O(N^2)$' },
          { id: 'b', label: '分块 $O(N)$' },
        ],
      }),
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="注意力模式"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-active="true"');
    expect(html).toContain('class="wisp-seg__bg"');
    expect(html).toMatch(/class="katex"/);
  });

  it('Slider 渲染自定义轨道进度、范围输入与纯文本 aria-valuetext', () => {
    const html = renderToString(
      createElement(Slider, {
        label: '块大小 $B_c$',
        min: 16,
        max: 64,
        step: 16,
        value: 32,
        valueText: '$32$ tokens',
        onChange: () => {},
      }),
    );
    expect(html).toContain('class="wisp-slider"');
    expect(html).toContain('--wisp-slider-pct:33.33333333333333%');
    expect(html).toContain('type="range"');
    expect(html).toContain('aria-valuetext="32 tokens"');
    expect(html).toMatch(/class="katex"/);
  });
});

describe('InteractiveFigure SSR', () => {
  it('渲染 .wisp-interactive* 结构、图号、headerExtra、playback、重置与全屏按钮、controls 及 KaTeX 图注', () => {
    const html = renderToString(
      createElement(InteractiveFigure, {
        title: '图 3-1：分块计算 $S = Q K^T$',
        wide: true,
        headerExtra: createElement('span', { className: 'wisp-pill', 'data-tone': 'q' }, 'FP16'),
        playback: { playing: false, onToggle: () => {}, label: '播放演示' },
        onReset: () => {},
        controls: createElement('div', { className: 'wisp-tl-bar' }, 'controls'),
        caption: '令 $m^{(j)} = \\max(m^{(j-1)}, \\tilde{m})$ 完成在线更新。',
        lang: 'zh-CN',
        children: ({ expanded }) =>
          createElement('div', { 'data-expanded-flag': String(expanded) }, 'stage'),
      }),
    );
    expect(html).toContain('class="wisp-wide wisp-interactive wisp-canvas-fig"');
    expect(html).toContain('class="wisp-interactive__inner"');
    expect(html).toContain('class="wisp-interactive__header wisp-canvas-fig__header"');
    expect(html).toContain('class="wisp-interactive__title"');
    expect(html).toContain('class="wisp-interactive__toolbar wisp-canvas-fig__toolbar"');
    expect(html).toContain('class="wisp-interactive__btn wisp-interactive__demo"');
    expect(html).toContain('<span class="wisp-fig-no">图 3-1</span>');
    expect(html).toContain('class="wisp-canvas-fig__extra"');
    expect(html.indexOf('wisp-canvas-fig__extra')).toBeGreaterThan(
      html.indexOf('wisp-canvas-controls'),
    );
    expect(html.indexOf('wisp-interactive__demo')).toBeGreaterThan(
      html.indexOf('wisp-canvas-stage'),
    );
    expect(html).toContain('aria-label="播放演示"');
    expect(html).toContain('aria-label="重置"');
    expect(html).toContain('aria-keyshortcuts="r"');
    expect(html).toContain('aria-label="全屏查看"');
    expect(html).toContain('aria-keyshortcuts="f"');
    expect(html).toContain('class="wisp-canvas-stage"');
    expect(html).toContain('data-expanded-flag="false"');
    expect(html).toContain('class="wisp-canvas-controls"');
    expect(html).toContain('class="wisp-canvas-caption"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toMatch(/class="katex"/);
  });

  it('兼容 demo 别名并支持英文标签', () => {
    const html = renderToString(
      createElement(InteractiveFigure, {
        title: 'Figure 2: Pipeline',
        demo: { playing: true, onToggle: () => {} },
        onReset: () => {},
        caption: 'Active stage.',
        lang: 'en',
        children: createElement('svg'),
      }),
    );
    expect(html).toContain('<span class="wisp-fig-no">Figure 2</span>');
    expect(html).toContain('aria-label="Stop walkthrough"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-active=""');
    expect(html).toContain('aria-live="off"');
    expect(html).toContain('aria-label="Reset"');
    expect(html).toContain('aria-label="Expand view"');
  });
});

describe('SvgPrimitives SSR', () => {
  it('toneToHue 将所有语义色与中性色映射到 8 个基础色相', () => {
    expect(toneToHue('q')).toBe('blue');
    expect(toneToHue('k')).toBe('amber');
    expect(toneToHue('v')).toBe('green');
    expect(toneToHue('grad')).toBe('rose');
    expect(toneToHue('weight')).toBe('violet');
    expect(toneToHue('activation')).toBe('teal');
    expect(toneToHue('bias')).toBe('orange');
    expect(toneToHue('neutral')).toBe('slate');
  });

  it('完整渲染 SvgStage + FlowPath + VisualBar + SvgScrubber + SvgLegend + InteractiveCell + SvgTex', () => {
    function DemoSvg() {
      const defs = useSvgDefs();
      return createElement(
        'g',
        { 'data-hatch-q': defs.hatch('q') },
        createElement(FlowPath, { d: 'M10 20 L120 20', tone: 'q', flow: true, speed: 'fast' }),
        createElement(FlowPath, { d: 'M10 40 L120 40', tone: 'k', dashed: true }),
        createElement(VisualBar, {
          x: 10,
          y: 50,
          maxWidth: 160,
          ratio: 0.75,
          label: 'HBM',
          valueText: '75%',
          tone: 'done',
          hatched: true,
        }),
        createElement(SvgScrubber, {
          x: 10,
          y: 90,
          width: 400,
          duration: 10,
          t: 4,
          onSeek: () => {},
          activeTrackId: 't1',
          onSelectTrack: () => {},
          unit: 'ms',
          tracks: [
            {
              id: 't1',
              label: 'Stream A',
              sublabel: 'overlap',
              blocks: [{ start: 0, dur: 5, label: 'GEMM', tone: 'active' }],
            },
            {
              id: 't2',
              label: 'Stream B',
              blocks: [{ start: 2, dur: 4, tone: 'highlight', hatched: true, dashed: true }],
            },
          ],
        }),
        createElement(SvgLegend, {
          x: 10,
          y: 170,
          items: [
            { label: '计算', tone: 'q' },
            { label: '等待', tone: 'k', hatched: true },
          ],
        }),
        createElement(InteractiveCell, {
          label: '选择块 (0, 1)',
          active: true,
          onActivate: () => {},
          children: createElement('rect', { x: 200, y: 160, width: 40, height: 24, rx: 4 }),
        }),
        createElement(SvgTex, { x: 300, y: 170, tex: '\\alpha_{ij}', tone: 'q', anchor: 'start' }),
        createElement(SvgTex, { x: 420, y: 170, text: '得分 $s_i$', muted: true, anchor: 'end' }),
      );
    }

    const html = renderToString(
      createElement(
        SvgStage,
        { width: 640, height: 220, ariaLabel: '硬件流水线舞台' },
        createElement(DemoSvg),
      ),
    );

    expect(html).toContain('class="wisp-svg-stage"');
    expect(html).toContain('viewBox="0 0 640 220"');
    expect(html.match(/<pattern /g)).toHaveLength(8);
    expect(html.match(/<marker /g)).toHaveLength(8);
    expect(html).toMatch(/marker-end="url\(#wisp-mk-[^"]+-blue\)"/);
    expect(html).toMatch(/fill="url\(#wisp-pat-[^"]+-green\)"/);
    expect(html).toContain('wisp-svg-flow wisp-svg-flow--fast');
    expect(html).toContain('<animateMotion');
    expect(html).toContain('stroke-dasharray="4 4"');
    expect(html).toContain('role="slider"');
    expect(html).toContain('aria-valuenow="4"');
    expect(html).toContain('aria-valuetext="4.0ms"');
    expect(html).toContain('aria-label="切换方案：Stream A"');
    expect(html).toContain('role="button"');
    expect(html).toContain('aria-label="选择块 (0, 1)"');
    expect(html).toContain('<foreignObject');
    expect(html).toContain('class="wisp-svg-tex"');
    expect(html).toMatch(/class="katex"/);
    const withoutUrlIds = html.replace(/url\(#[^)]+\)/g, '');
    expect(withoutUrlIds).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});

describe('RichText SSR data-tex 采集与缓存复用', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('harvestSsrTex 从 SSR DOM 采集已排好的 KaTeX HTML 并让 renderTex(null, tex) 直接命中缓存', () => {
    const cachedHtml = '<span class="katex"><span class="katex-html">H</span></span>';
    const fakeEls = [
      {
        dataset: { tex: 'H_{\\text{ssr}}' },
        innerHTML: cachedHtml,
        querySelector: (sel: string) => (sel === '.katex' ? {} : null),
      },
      {
        dataset: { tex: 'raw_{\\text{only}} <x>' },
        innerHTML: 'raw_{\\text{only}} &lt;x&gt;',
        querySelector: () => null,
      },
    ];
    vi.stubGlobal('document', {
      querySelectorAll: (sel: string) => (sel === '.wisp-tex[data-tex]' ? fakeEls : []),
    });

    harvestSsrTex();
    fakeEls[0]!.innerHTML = 'mutated';
    harvestSsrTex();

    expect(renderTex(null, 'H_{\\text{ssr}}')).toBe(cachedHtml);
    expect(renderTex(null, 'raw_{\\text{only}} <x>')).toBe('raw_{\\text{only}} &#60;x&#62;');
  });

  it('客户端命中 SSR 缓存的公式渲染完整 KaTeX HTML 且不触发 loadKatex()', async () => {
    vi.resetModules();
    const originalSsr = import.meta.env.SSR;
    (import.meta.env as Record<string, unknown>).SSR = false;

    const katexRender = vi.fn((tex: string) => `<span class="katex">dyn:${tex}</span>`);
    const katexLoader = vi.fn(() => ({
      default: {
        renderToString: katexRender,
      },
    }));
    const effects: Array<() => void> = [];
    const appendedLinks: Array<{ rel: string; href: string }> = [];
    const cachedHtml = '<span class="katex"><span class="katex-html">SSR</span></span>';

    vi.doMock('katex', katexLoader);
    vi.doMock('react', async () => {
      const actual = await vi.importActual<typeof import('react')>('react');
      return {
        ...actual,
        useEffect: (fn: () => void) => {
          effects.push(fn);
        },
        useSyncExternalStore: (_sub: () => () => void, getSnap: () => unknown) => getSnap(),
      };
    });
    let hasExistingKatexLink = false;
    vi.stubGlobal('document', {
      querySelectorAll: (sel: string) =>
        sel === '.wisp-tex[data-tex]'
          ? [
              {
                dataset: { tex: 'E = mc^2' },
                innerHTML: cachedHtml,
                querySelector: (s: string) => (s === '.katex' ? {} : null),
              },
            ]
          : [],
      querySelector: (sel: string) => (sel.includes('katex') && hasExistingKatexLink ? {} : null),
      createElement: () => ({ rel: '', href: '' }),
      head: {
        appendChild: (node: { rel: string; href: string }) => {
          appendedLinks.push(node);
          hasExistingKatexLink = true;
        },
      },
    });

    try {
      const { RichText } = await import('./RichText');
      const html = renderToString(createElement(RichText, { text: '公式 $E = mc^2$，完成' }));
      for (const run of effects) run();

      expect(html).toContain(cachedHtml);
      expect(html).toContain('data-tex="E = mc^2" data-wisp-kinsoku=""');
      expect(katexLoader).not.toHaveBeenCalled();
      expect(appendedLinks).toHaveLength(1);
      expect(appendedLinks[0]?.rel).toBe('stylesheet');

      effects.length = 0;
      renderToString(createElement(RichText, { text: '再次 $E = mc^2$' }));
      for (const run of effects) run();
      expect(appendedLinks).toHaveLength(1);
      expect(katexLoader).not.toHaveBeenCalled();

      effects.length = 0;
      renderToString(createElement(RichText, { text: '新公式 $Z_{\\text{new}}$' }));
      for (const run of effects) run();
      await vi.waitFor(() => {
        expect(katexLoader).toHaveBeenCalledTimes(1);
      });
      const afterLoadHtml = renderToString(
        createElement(RichText, { text: '新公式 $Z_{\\text{new}}$' }),
      );
      expect(katexRender).toHaveBeenCalledWith(
        'Z_{\\text{new}}',
        expect.objectContaining({ throwOnError: false }),
      );
      expect(afterLoadHtml).toContain('<span class="katex">dyn:Z_{\\text{new}}</span>');
    } finally {
      (import.meta.env as Record<string, unknown>).SSR = originalSsr;
      vi.doUnmock('katex');
      vi.doUnmock('react');
    }
  });
});

describe('设计令牌与包导出一致性', () => {
  const readLocal = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

  it('interactive.css 与交互源码不含硬编码 #hex、阴影或渐变，仅用 3px/4px 圆角且引用合法 --wisp-* 令牌', () => {
    const tokensCss = readLocal('../../styles/tokens.css');
    const definedTokens = new Set<string>(tokensCss.match(/--wisp-[a-z0-9-]+/g) ?? []);
    const internalVars = new Set([
      '--wisp-t-stroke',
      '--wisp-t-fill',
      '--wisp-slider-thumb',
      '--wisp-slider-h',
      '--wisp-slider-pct',
      '--wisp-interactive-btn',
      '--wisp-stage-width',
      '--wisp-block-gap',
      '--wisp-ease',
    ]);

    const files = [
      '../interactive.css',
      './tokens.ts',
      './useTimeline.ts',
      './Controls.tsx',
      './InteractiveFigure.tsx',
      './SvgPrimitives.tsx',
      './InteractiveIcon.tsx',
      './RichText.tsx',
      './labels.ts',
    ];

    for (const file of files) {
      const src = readLocal(file);
      const withoutIds = src
        .replace(/url\(#[^)]+\)/g, '')
        .replace(/`#wisp-[^`]+`/g, '')
        .replace(/#[a-zA-Z_-]+/g, (m) => (/^#[0-9a-f]{3,8}$/i.test(m) ? m : ''));
      expect(withoutIds, `${file} must not contain #hex colors`).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      const legacyClassPattern = new RegExp('wisp-' + 'explai' + 'ner', 'i');
      expect(src, `${file} must not reference legacy class`).not.toMatch(legacyClassPattern);

      if (file.endsWith('.css')) {
        expect(src).not.toMatch(/\b(?:box-shadow|text-shadow|drop-shadow)\b/i);
        expect(src).not.toMatch(/\b(?:linear|radial|conic)-gradient\(/i);
        for (const m of src.matchAll(/border-radius:\s*([^;]+);/g)) {
          const val = m[1]!.trim();
          for (const px of val.matchAll(/(\d+(?:\.\d+)?)px/g)) {
            expect(['3', '4']).toContain(px[1]);
          }
        }
      }

      const varRefs = [...src.matchAll(/var\((--wisp-[a-z0-9-]+)/g)].map((m) => m[1]!);
      for (const v of varRefs) {
        expect(
          definedTokens.has(v) || internalVars.has(v),
          `${file} references unknown token ${v}`,
        ).toBe(true);
      }
    }
  });

  it('astro-wisp/interactive 主入口导出全部 core 与 react 积木', () => {
    const required = [
      'formatNumber',
      'formatMatrix',
      'parseInlineMath',
      'plainInlineMath',
      'hasInlineMath',
      'splitFigureLabel',
      'toneStroke',
      'toneFill',
      'SEMANTIC_TONES',
      'HUE_TONES',
      'MAX_HUES',
      'SPRING',
      'toneStrokeVar',
      'toneFillVar',
      'assertMaxHues',
      'useIsClient',
      'useTimeline',
      'usePhaseSequence',
      'Segmented',
      'Slider',
      'InteractiveFigure',
      'InteractiveIcon',
      'RichText',
      'Tex',
      'loadKatex',
      'labelsFor',
      'ZH',
      'EN',
      'toneToHue',
      'useSvgDefs',
      'SvgStage',
      'FlowPath',
      'VisualBar',
      'SvgScrubber',
      'SvgLegend',
      'InteractiveCell',
      'SvgTex',
    ] as const;

    for (const key of required) {
      expect(interactiveEntry, `missing export ${key}`).toHaveProperty(key);
    }
  });
});
