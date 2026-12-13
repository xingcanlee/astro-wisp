---
name: Wisp
description: A CJK-first technical blog theme typeset like a bound technical reference manual — running heads, chapter numbers, numbered tables of contents, booktabs tables, and code listings.
colors:
  paper: '#fcfcfb'
  paper-dark: '#111214'
  surface: '#f1f1ed'
  surface-dark: '#18191c'
  surface-2: '#e7e7e1'
  surface-2-dark: '#202125'
  rule: '#dbdbd3'
  rule-dark: '#2b2d31'
  ink: '#1d1d1f'
  ink-dark: '#e6e6e3'
  muted: '#5c6067'
  muted-dark: '#a0a4ab'
  subtle: '#8b9098'
  subtle-dark: '#6b7078'
  accent: '#0f766e'
  accent-dark: '#4fd1c0'
  accent-fg: '#ffffff'
  accent-fg-dark: '#0b1f1d'
  code-bg: '#f6f6f4'
  code-bg-dark: '#16171a'
  selection: '#ccf0ea'
  selection-dark: '#1d3d39'
typography:
  home-title:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, PingFang SC, sans-serif'
    fontSize: 'clamp(2.5rem, 1.6rem + 3.6vw, 4rem)'
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: '0em'
  chapter-title:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, PingFang SC, sans-serif'
    fontSize: 'clamp(1.75rem, 1.25rem + 1.8vw, 2.25rem)'
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: '0em'
  chapter-number:
    fontFamily: 'Inter Variable, sans-serif'
    fontSize: '0.64em'
    fontWeight: 500
    lineHeight: 1
  h2:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, PingFang SC, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 700
    lineHeight: 1.3
  h3:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, PingFang SC, sans-serif'
    fontSize: '1.1875rem'
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, Wisp CJK Fallback, PingFang SC, HarmonyOS Sans SC, MiSans, Microsoft YaHei, sans-serif'
    fontSize: '1rem' # 1rem mobile, 1.0625rem (17px) at >=48rem
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: '0em'
  section-title:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '1.25rem'
    fontWeight: 700
    lineHeight: 1.35
  lead:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
    lineHeight: 1.7
  ui-large:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '0.9375rem'
    fontWeight: 400
    lineHeight: 1.5
  ui:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.5
  ui-small:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 400
    lineHeight: 1.5
  prose-h1:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '2rem'
    fontWeight: 700
    lineHeight: 1.3
  diagram-label:
    fontFamily: 'Inter Variable, Noto Sans SC Variable, sans-serif'
    fontSize: '14px'
    fontWeight: 600
    lineHeight: 1.4
  code:
    fontFamily: 'JetBrains Mono Variable, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    fontSize: '0.84375rem'
    fontWeight: 400
    lineHeight: 1.7
rounded:
  focus: '2px'
  mark: '3px'
  box: '4px'
  scrollbar: '999px'
spacing:
  unit: '4px'
  xs: '8px'
  sm: '12px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  section: '80px'
  measure: '42rem'
  side: '14rem'
  gutter: '4rem'
  header: '56px'
components:
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.accent-fg}'
    rounded: '{rounded.box}'
    padding: '0 18px'
    height: '44px'
  button-secondary:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.box}'
    padding: '0 18px'
    height: '44px'
  code-listing:
    backgroundColor: '{colors.code-bg}'
    textColor: '{colors.ink}'
    typography: '{typography.code}'
    rounded: '{rounded.box}'
  inline-code:
    backgroundColor: 'light-dark(#efefee, #202122) (--wisp-inline-code-bg)'
    textColor: '{colors.ink}'
    rounded: '{rounded.mark}'
    padding: '0.08em 0.28em'
  note-block:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.muted}'
    rounded: '0px'
    padding: '0 0 0 1em'
  header:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    height: '{spacing.header}'
---

# Design System: Wisp

> This document is the single source of truth for Wisp's visual design. Read it before styling the theme, building components, or overriding layouts in a consuming site.
> Canonical color values live in `design/palette.json` (compiled into `--wisp-*` custom properties via `pnpm tokens`). The YAML frontmatter above mirrors those tokens; if they ever diverge, `palette.json` wins and this file should be updated to match.
> Product-level context (audience, positioning, scope constraints) lives in `PRODUCT.md` at the repository root.

## Overview

**North star: a bound technical reference manual.** Each series functions as a "part" of the manual, and each post is a chapter. Readers orient themselves through numbering: the running head reads `Site / Series · 7 / 23`, each chapter opens with a display chapter number, every body `h2` carries a hierarchical number synced with the right-hand table of contents, the left-hand series rail presents a numbered chapter index, and the home page serves as the master table of contents — complete with dot leaders and reading times in place of page numbers.

Structure belongs to the manual's apparatus while the prose column stays quiet: a `42rem` reading measure, honest contrast, a generous `1.8` line height for Chinese body copy, and zero ornament inside running text. The editorial feel comes exclusively from numbering, hairlines, booktabs three-rule tables, code listing headers, and the running head — never from card shadows, gradients, pill badges, or thick colored accent bars.

**Explicit non-goals:** rounded card grids typical of generic Tailwind blogs, frosted-glass headers, full-bleed hero banners, eyebrows/kickers, emoji or raw Unicode symbols used as UI icons, and dark hacker/terminal clichés.

**Key Characteristics**

- **Numbering is navigation**: chapter numbers, `§` section numbers, and rail entry numbers share one source of truth so any two indicators on screen match identically.
- **Hairline hierarchy**: `1px rule` lines divide peers, while `1px` (or `2px`) `ink` lines frame complete units — tables, changelog logs, home section headers, and chapter endings.
- **Single accent**: teal is reserved strictly for _"you are here"_ and _"this is interactive"_ — active numbers, links, primary buttons, and reading progress.
- **CJK typography as a first-class citizen**: negative letter-spacing is forbidden, Chinese emphasis uses under-dots rather than oblique italics, and `text-autospace` handles CJK–Latin micro-spacing automatically.

### Hard Invariants at a Glance

| Dimension                 | Hard Invariant                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color system              | `--wisp-*` / `--wd-*` tokens or interactive `Tone` only; single teal accent (`<= 5%` viewport); `<= 3` categorical hues per diagram (`slate` excluded); AA `>= 4.5:1` text / `>= 3:1` non-text contrast |
| Elevation & surfaces      | `0` shadows, `0` gradients, `0` frosted glass, `0` eyebrows, `0` colored left bars (`> 1px`)                                                                                                            |
| Shapes & icons            | Radii strictly `3px` (mark) / `4px` (box) (+ `2px` focus, `999px` floating scrollbar thumb); Lucide icons only (`stroke-width: 2`), zero emoji or Unicode glyphs                                        |
| Typography                | Inter + Noto Sans SC + `Wisp CJK Fallback`; `0` negative letter-spacing; Chinese `em` uses under-dots (no oblique italics); `tabular-nums` on all numeric columns; monospace only for code/data         |
| Architecture & CSS layers | Internal theme imports via `virtual:wisp/components/<Name>`; chrome in `@layer components`, prose/diagrams/interactive in `@layer utilities`; consuming `customCss` unlayered                           |
| Accessibility & motion    | `>= 44×44` coarse-pointer hit targets; `2px` teal focus ring (`2px` offset); `prefers-reduced-motion: reduce` disables spatial motion cleanly                                                           |

## Colors

The site uses a restrained palette: cool paper white paired with charcoal ink and a single teal accent. The eight categorical hues and ML semantic tones appear solely inside diagrams, syntax-highlighted code, and interactive figures — never in page chrome.

### Primary

- **Manual teal** (`accent` `#0f766e` / dark `#4fd1c0`): indicates current location (`7 / 23` in the running head, active chapter number, active TOC entry, `h2` counters), prose links, primary button fills, the reading progress hairline, and focus rings. Teal occupies no more than 5% of any viewport.

### Neutral

- **Paper** (`paper` `#fcfcfb` / dark `#111214`): page background and interactive figure stage canvas.
- **Ink** (`ink` `#1d1d1f` / dark `#e6e6e3`): body copy, headings, and framing rules (booktabs top/bottom rules, chapter-end dividers, and `2px` overlines above home section titles).
- **Muted** (`muted` `#5c6067`): metadata, captions, table headers, and inactive TOC labels; maintains ≥ 4.5:1 contrast against `paper`.
- **Subtle** (`subtle` `#8b9098`): strictly non-text cues — dot leaders, list markers, and `/` or `·` delimiters in the running head. Number columns in the home index, archive, series rail, and TOC aid navigation and therefore use `muted`. Because `subtle` does not meet AA body-text contrast, **never use it for readable copy**.
- **Rule** (`rule` `#dbdbd3` / dark `#2b2d31`): all `1px` dividers and borders.
- **Surface** (`surface` `#f1f1ed` / `surface-2` `#e7e7e1`): warning callouts and disclosure wells. Inline code chips use the precomputed `--wisp-inline-code-bg` token (`6%` / `7%` sRGB mix of `fg` into `paper`, switching to the precomputed `--wisp-inline-code-surface-bg` alpha-ink wash of `5%` light / `7%` dark `fg` when nested inside `details`, `blockquote`, or `.wisp-callout`) so chips blend naturally with tinted callout surfaces while staying quiet in dark mode.
- **Code background** (`code-bg` `#f6f6f4`): fenced code listing blocks.

### Categorical inks (8 hues for diagrams & interactive figures)

All eight hues are calibrated as **print inks** rather than saturated screen primaries: in OKLCH, strokes sit at L ≈ 0.37–0.51 with chroma ≤ 0.11 (dark mode: L ≈ 0.70–0.85, chroma ≤ 0.10), paired with near-paper tinted washes (L ≈ 0.95, chroma ≈ 0.02; dark mode: L ≈ 0.26). Set beside ink-black prose and manual teal, they read like colored drafting inks rather than neon swatches.

| Hue (semantics)       | Ink tone            | Stroke light / dark | Fill light / dark |
| --------------------- | ------------------- | ------------------- | ----------------- |
| blue (q, active)      | Steel blue          | #2f5783 / #a9cbef   | #e9f2fb / #1a2634 |
| amber (k, highlight)  | Ochre               | #7b5518 / #f2c681   | #fbf2df / #2e2515 |
| green (v, done)       | Moss green          | #2c522d / #84b585   | #e9f5e9 / #1a281c |
| rose (grad, error)    | Brick red           | #984646 / #eda9aa   | #fcedec / #341f1f |
| violet (weight)       | Eggplant            | #4d335c / #bb9ece   | #f5eef9 / #291e2e |
| teal (activation)     | Manual teal         | #0f766e / #7fd3c5   | #e3f5f3 / #112926 |
| orange (bias)         | Rust                | #762f06 / #ce8d66   | #fceee4 / #311f15 |
| slate (mask, visited) | Cool gray (neutral) | #464e57 / #9da7b3   | #eaedf2 / #23272b |

- In light mode, categorical `teal` matches UI `accent` directly so activations share the primary ink; in dark mode, categorical `teal` steps back slightly (`#7fd3c5`) so it does not overpower the other seven hues inside a diagram.
- Every stroke clears ≥ 4.5:1 against both `paper` and its own fill (verified by `pnpm contrast`), ensuring crisp legibility for `1px` lines and diagram labels.
- Potentially close hue pairs (`blue`/`violet`, `green`/`teal`, `amber`/`orange`, `teal`/`slate`) are separated in lightness so they stay distinguishable under red–green and blue–yellow color-vision deficiency simulations, with consistent lightness ordering across themes and no single hue glowing brighter than its peers.

### Named Rules

**One accent color rule.** Teal is the sole UI accent color. Never introduce a second accent color to encode state; convey state through typographic cues (recolored numbers, font weight, `1px`/`2px` border markers) rather than tinted fills.

**Semantic colors belong to content.** `--wisp-sem-*` tokens (Q blue, K amber, V green, weight violet, activation teal, grad rose, bias rust, mask slate, etc.) preserve one consistent meaning across every article, diagram, and interactive figure site-wide; page chrome may never borrow them for decoration.

**Print-ink rule.** Categorical colors are low-chroma drafting inks, not neon primaries. Any added or overridden hue must stay at OKLCH chroma ≤ 0.11 with a lightly washed fill — never introduce raw saturated Tailwind blue or violet scales.

**At most three hues per diagram.** Diagrams default to neutral surfaces (`surface` fill, `muted`/`fg` `1px` strokes, `fg` text), applying color strictly to the semantic roles under discussion (`slate` is neutral and excluded from the cap). Never color-code parallel sibling nodes just for variety — draw attention with a heavier stroke or `highlight` instead, and keep node labels in `fg`. Diagram rectangles also use a `4px` corner radius (draw.io: `rounded=1;absoluteArcSize=1;arcSize=8`; Excalidraw: `roundness.value: 4`), and orthogonal draw.io connectors default to `jettySize=10` (`jettySize=6` for `<= 20px` gaps; avoid `jettySize=auto`).

**Token-only rule.** All colors must come from `--wisp-*` / `--wd-*` tokens or interactive `Tone` props. Hardcoded hex literals, Tailwind default color palettes, and `dark:` color utilities are banned; mix derived colors from tokens with `color-mix()`.

## Typography

**Prose & headings:** Inter Variable (Latin, numerals) + Noto Sans SC Variable (Hanzi, full-width punctuation). The fallback stack inserts a metric-matched local `@font-face` named **`Wisp CJK Fallback`** (`ascent-override: 116%; descent-override: 28.8%; line-gap-override: 0%` mapped sequentially to local PingFang SC / HarmonyOS Sans SC / MiSans / Microsoft YaHei) so line heights do not shift when webfont slices finish loading.
**Code:** JetBrains Mono Variable, with programming ligatures disabled so readers always inspect exact characters.
**Sketch diagrams:** Excalifont, loaded on demand only on pages that render hand-drawn diagrams with `hasExcalifont` enabled.

All fonts are self-hosted via Astro Fonts API and Fontsource. Inter Latin 400 and JetBrains Mono Latin 400 are preloaded; Noto Sans SC loading is configured via **`fonts.cjkDisplay`** (defaults to **`swap`**, combining `unicode-range` chunking with the metric-matched fallback to prevent vertical shift; also accepts `fallback` or `optional`). Inter enables `"cv11"` and `"ss01"` everywhere.

### Hierarchy

| Role           | Specification                                          | Usage                                                                                                                                                                                                                                                                      |
| -------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| home-title     | `clamp(2.5→4rem)` / 700 / 1.1                          | Site nameplate on the home title page — the largest type on the entire site.                                                                                                                                                                                               |
| chapter-number | `0.64em` of h1 / 500 / teal / tabular                  | Baseline-aligned chapter index in the chapter opener (automatically split from titles starting with `05 `).                                                                                                                                                                |
| chapter-title  | `clamp(1.75→2.25rem)` / 700 / 1.3                      | Article title; Chinese titles inject `<wbr>` at `Intl.Segmenter` and long-identifier boundaries at build time with `word-break: normal; overflow-wrap: anywhere` so wraps occur cleanly at word boundaries.                                                                |
| h2             | `1.5rem` / 700 / 1.3, `2.5em` top margin, **no rules** | Major sections; CSS counter number `0.8em` / 400 / teal / tabular aligned on the first baseline. At `≥80rem`, hangs in the gutter right-aligned `0.75rem` outside the left prose edge; narrower screens place it in a leading column with hanging indent on wrapped lines. |
| h3             | `1.1875rem` / 600                                      | Subsections; `2.1`-style counter at `0.8em` / muted / tabular with the same gutter-hanging / column-aligned behavior as `h2` (`≥80rem` aligns both `h2` and `h3` titles cleanly on the prose left edge).                                                                   |
| h4             | `1rem` / 600 / muted                                   | Minor run-in/paragraph subheadings, unnumbered.                                                                                                                                                                                                                            |
| body           | `1rem` (16px mobile, 17px `≥768px`) / 400 / 1.8        | Running prose in a `42rem` base measure (`45rem` at `≥80rem`, `48rem` at `≥90rem`, roughly 42–48 Hanzi per line on desktop to give code, math, and figures generous breathing room).                                                                                       |
| section-title  | `1.25rem` / 700                                        | Home page section titles and archive year headings.                                                                                                                                                                                                                        |
| lead           | `1.125rem` / 1.7                                       | Home page lead description.                                                                                                                                                                                                                                                |
| ui-large       | `0.9375rem`                                            | Primary/secondary buttons, home index entries, and recent changelog rows.                                                                                                                                                                                                  |
| ui             | `0.875rem`                                             | Navigation, running head, rail titles, and figure captions.                                                                                                                                                                                                                |
| ui-small       | `0.8125rem` / 1.5                                      | Rail items, metadata, table headers, and timestamps.                                                                                                                                                                                                                       |
| label          | `0.75rem`                                              | Number columns and code language tags.                                                                                                                                                                                                                                     |
| code           | `0.84375rem` / 1.7                                     | Fenced code listings.                                                                                                                                                                                                                                                      |

### Named Rules

**No negative letter-spacing.** Tight presets tuned for Latin headlines crush Hanzi strokes; keep `letter-spacing: 0` on prose and at most `0.01em` on headings.

**No italics in Chinese.** `em:lang(zh)` switches from italic slant to under-right emphasis dots (`text-emphasis: dot; position: under right`). Latin prose and pure-Latin `em`/`i` spans inside Chinese paragraphs (auto-tagged `lang="en"` by `rehype-a11y`) retain true italic styling.

**Chinese article paragraphs.** Justify ordinary running Chinese paragraphs and align the last line to the start. At every width, start-align paragraphs containing inline code, math or a run of eight or more ASCII letters, digits or underscores. These runs can leave wide gaps on the previous line. Keep captions, tables, lists and controls independent. Use natural wrapping for article titles and section headings, keeping the copy link with the final characters. Below 48rem chapter titles scale from 1.625rem to 1.75rem. Set h2 and h3 to 1.25rem and 1.125rem with a 0.5rem number gap. Keep a 44px square link target by extending its transparent padding into the page margin.

**Tabular numerals everywhere.** Chapter numbers, dates, reading durations, counts, and table figures always apply `font-variant-numeric: tabular-nums` so number columns align vertically.

**Modern CJK typesetting (progressive enhancement).** Apply `text-autospace: normal`, `text-spacing-trim: trim-start`, `line-break: strict`, `overflow-wrap: anywhere`, and `hanging-punctuation: first allow-end`. Prose paragraphs and list items use greedy wrapping (`text-wrap: wrap`) so lines fill completely before breaking under strict CJK punctuation rules, avoiding `pretty` where it leaves awkward premature rags on Chinese text. Chapter titles, headings, navigation entries, and card titles likewise avoid forcing `balance`, `pretty`, or `keep-all`; instead, build-time transforms insert `<wbr>` at `Intl.Segmenter` CJK word boundaries and long technical identifier boundaries (slash paths, `CamelCase`, `snake_case`, dotted module paths) so titles fill each line before breaking cleanly at semantic boundaries. Authors never need to manually insert spaces between Hanzi and Latin words.

**Monospace strictly for code and data.** Never use monospace fonts as generic "tech aesthetic" decoration — numbers, tags, and navigation always stay in the proportional sans family.

## Layout

| Region                    | Specification                                                                                                                                                                                                                                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Outer shell `.wisp-shell` | `measure` (`42rem`, widening to `45rem` at `≥80rem` and `48rem` at `≥90rem`) + `2×side` (`14rem` / `12.5rem` / `14rem`) + `2×gutter` (`4rem` / `2.5rem` / `3.5rem`); shared across header, footer, article grid, and home page so outer edges align globally.                                                                               |
| Page padding              | `20px` mobile, `32px` at `≥768px`.                                                                                                                                                                                                                                                                                                          |
| Header                    | `56px` tall (`--wisp-header-h`), sticky, solid background with `1px rule` bottom border.                                                                                                                                                                                                                                                    |
| Article page `≥60rem`     | Two columns: prose + right TOC; when inside a series, the collapsible series `<details>` sits in the first row of the prose column (above the chapter opener) while the TOC spans both rows and sticks.                                                                                                                                     |
| Article page `≥80rem`     | Three columns (`Series \| Prose \| TOC`) with fixed column tracks so expanding/collapsing the series rail never shifts the prose column; series rail starts collapsed as one toggle row paired with the TOC header; `h2` numbers hang in the left gutter.                                                                                   |
| Article page `<60rem`     | Single column; series (`<details>`) sits above the title and TOC (`<details>`) sits below the opener.                                                                                                                                                                                                                                       |
| Side rails                | Sticky (`header-h + 2rem`). Rail headers stay pinned while the item list scrolls independently; outer edges align flush with `.wisp-shell`. Rail scrollbars are hidden and indicate overflow via top/bottom fade masks. Opening or expanding the series rail auto-scrolls the active chapter to roughly one-third from the top of the rail. |
| Code listings             | Aligned flush with both left and right edges of the prose column.                                                                                                                                                                                                                                                                           |
| Wide content `.wisp-wide` | Expands symmetrically out to `min(100vw - 40px, 64rem)` when no sidebar is present; stays strictly within `100%` of the prose column whenever a TOC or series rail is shown.                                                                                                                                                                |
| Home TOC                  | One row per series: part title column on left (sticky at `≥60rem`) and chapter index on right (two columns at `≥80rem`).                                                                                                                                                                                                                    |
| Vertical rhythm           | Home sections `5rem`; prose `h2` `2.5em` top / `0.75em` bottom (clear grouping by proximity); prose blocks (code, tables, display math, figures, note blocks, interactive figures) uniformly use `--wisp-block-gap` (`1.75em`, ~30px at body size).                                                                                         |

**Scrollbars & overflow fades:**

- Use one native horizontal scrollbar per overflowing region. Keep diagram canvases clear of instructional text, preserve all four frame edges, and keep overflow labels accessible. Equations use the same overflow cue, with 1em display math below 48rem. Align the table expand icon to the trailing edge below the scrollbar. Show the swipe hint at the opposite edge only on touch screens at least 22rem wide when the table overflows.

- **Floating thumbs (Chromium/WebKit desktops with hover):** the root document and scrollable regions render arrowless rounded floating thumbs via `::-webkit-scrollbar` (`color-mix(in srgb, var(--wisp-fg) 52%, transparent)` at rest, `72%` on hover for ≥ 3:1 non-text contrast, boosted further under `prefers-contrast: more`); internal scrollers keep `--wisp-sb: transparent` at rest and reveal immediately on hover, focus, or active drag. `scrollbar-color` is intentionally omitted on `html` and containers so Chromium 121+ does not revert to arrowed native scrollbars.
- **Platform fallbacks:** desktop Firefox and touch devices (`hover: none`) fall back to standard `scrollbar-width: thin` / `scrollbar-color`, while `forced-colors: active` defers to system scrollbars.
- **Navigation scrollers & interaction:** side rails (`[data-rail-scroll]`) and header `.wisp-nav ul` keep `scrollbar-width: none` paired with pure-CSS `scroll(self inline/block)` fade masks (`mask: ... no-clip subtract`). All internal scroll containers set `overscroll-behavior` to prevent scroll chaining, overflowing non-code blocks support 1D/2D pointer drag-panning (the Lightbox uses a dedicated full-viewport zoom/pan canvas), and horizontal overflow containers dynamically gain `tabindex`, `role="region"`, and an accessible label only when they actually overflow.

**Adaptive color, document & navigation hints:** `<head>` emits `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />` (enabling safe-area inset handling), `<meta name="color-scheme" content="light dark" />` (paired with `light-dark()` tokens across the stylesheet so dark mode follows OS preferences with zero JS), `<meta name="text-scale" content="scale" />`, `<link rel="expect" href="#main" blocking="render" />`, and conservative same-origin `<script type="speculationrules">` `prefetch` rules (excluding `[download]`, `[target="_blank"]`, and `[rel~="external"]`). No fixed `font-size` is set on `html` (only `1.0625rem` on `body` at `≥48rem`), and `prefers-reduced-motion: no-preference` gates spatial transforms and cross-document `@view-transition` (`navigation: auto`, including directional chapter transitions between consecutive series chapters) without suppressing helpful color or opacity state feedback.

Spacing steps in `4px` increments: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 80 / 96`. Breakpoints use Tailwind's standard scale (`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280) plus the layout-specific `60rem` and `80rem` thresholds.

## Elevation & Depth

**Zero shadows, no exceptions.** Hierarchy is built strictly through scale, weight, whitespace, and hairlines. Even horizontal overflow cues shun box shadows: overflowing containers (code blocks, tables, display equations, interactive stages) fade content out over `1.5rem` at whichever edge still has hidden content via background-agnostic `mask-image`. Reaching an edge removes that side's fade, non-overflowing blocks draw none, and keyboard focus clears the fade so the focus ring stays crisp.

### Named Rules

**Rules instead of shadows.** Use `1px rule` to separate peers, `1px ink` to close complete units (booktabs top/bottom rules, recent changelog lists, chapter-end prev/next navigation), and `2px ink` exclusively above home section headings like chapter divider sheets in a printed manual. Never pair borders with drop shadows.

**No frosted glass headers.** The sticky header uses an opaque `paper` fill + bottom hairline; reading progress renders as a `1px teal` line riding directly along that seam.

## Shapes

Only two core corner radii exist (alongside `2px` reserved for focus rings and `999px` for floating scrollbar thumbs):

- **box `4px`**: code listings, note blocks, interactive figure cards, buttons, figures/images, floating controls, tooltips/popovers.
- **mark `3px`**: inline code chips, `kbd`, `<mark>` highlights, task list checkboxes, small utility buttons (copy, wrap, interactive controls).

Never use pill shapes, circular buttons, or any corner radius larger than `4px`.

## Components

### Buttons

- **Primary**: `accent` teal fill with `accent-fg` ink, `44px` height, `18px` horizontal padding, `4px` radius, `0.9375rem` / `500`. Lifts `1px` and mixes 12% toward `ink` on hover; settles and scales to `0.98` on press.
- **Secondary**: `paper` fill, `1px rule` border, `ink` text; border shifts to `muted` on hover.
- Keep at most one primary button per viewport. Icon-only buttons (theme toggle, copy, lightbox close) are `44×44` transparent hit targets with `4px` corners that respond only via color change on hover while preserving a `2px`-radius focus ring.
- **Theme toggle**: a two-state button toggling light and dark directly (synchronizing `<meta name="color-scheme">` and `aria-pressed`, deleting `localStorage('color-scheme')` whenever toggled back to match OS preference to restore native `light dark`). The `sun` / `moon` icon visibility is driven purely by CSS (`:has(> head > meta[name='color-scheme'])` + `@media (prefers-color-scheme: dark)`), eliminating first-paint flicker.
- **Back to top.** Give the sticky 44px button its own place after adjacent chapter links. Keep both link text and arrows fully clickable when parked above the footer. Activation returns focus to the article heading or main landmark.

### Running head & Search (signature header apparatus)

Left side of the header displays the brand mark and site title. On article pages belonging to a series, it appends `/ Series Name · 7 / 23` (counts in `accent` teal with `tabular-nums`), then fades in `· Chapter Title` (`200ms` via `IntersectionObserver`) once the article `h1` scrolls past the viewport. Structural `/` and `·` separators render in `subtle` and are hidden from screen readers. Brand mark, running head, and nav items align on a single baseline, and the series name links to the series overview. At `≥80rem` with JS enabled, `7 / 23` acts as an inline toggle (`1px` underline on hover/open) controlling the left series rail identically to the rail's own header button so readers can open the chapter list from anywhere down the page. Below `60rem`, the running head hides and yields to the in-flow series `<details>` above the title. Custom site headers receive this metadata via the `running` prop (`href` and `position` mark a series entry and render a `[data-series-toggle]` button).

Right side of the header groups navigation links, the Search trigger (`44×44` icon button invoking `command="show-modal"` / `commandfor="wisp-search-dialog"` with `CommandEvent` fallback, plus global `/` and `⌘K` / `Ctrl+K` keyboard shortcuts), and the theme toggle. The search modal (`<dialog id="wisp-search-dialog" closedby="any">`, `4px` radius, `1px rule` border, `paper` fill, zero shadow) lazily fetches `/search.json` on first open, matches multi-term queries across titles, series, tags, and prose, and supports arrow-key result navigation.

### Chapter opener

Inline chapter number (smaller teal numerals aligned with the title baseline) + title + single-line metadata (`date · reading time · category`, no icons) + `#tag` row, underscored by a `1px rule`. **Zero eyebrows.** Titles without a leading numeric prefix omit the chapter number cleanly.

### Numbered navigation (series rail & TOC)

- **Shared grid structure**: uses a two-column grid — fixed tabular number column (`muted`, darkening to `ink` with title on hover) + hanging-indented title column. Unnumbered entries (such as a series overview post) omit the empty number cell and span cleanly from the left axis.
- **Series rail vs. TOC distinction**: the left **series rail** is a discrete chapter index with no full-height vertical line — items align flush with the rail header and mark only the active chapter with a short `2px teal` outer tick (number turns `accent`, title turns `ink` bold). The right **TOC** is a continuous in-page scroll track keeping a `1px rule` left guide across all items and highlighting active sections with a `2px teal` segment (weight `500`, `h3` scaled down to `0.78125rem` with widened number track). On `<60rem` viewports, collapsible series and TOC `<details>` blocks mirror this distinction while reserving a `6px` left focus-ring buffer and `44px` touch row height. TOC numbering shares the identical CSS counter algorithm as body `h2`/`h3` headings (active only when top-level headings start at `h2`).

**Series rail (`≥80rem`) defaults open.** Pair the short series label, compact position and chevron in a sticky 2.5rem row matching the outline. The running head identifies the series. Keep its full name in the mobile disclosure and accessible navigation label. Both rails leave their header visible when collapsed.

**TOC header** mirrors the series header (`<button>` label + trailing chevron, `2.5rem` height, right-aligned to `.wisp-shell`); collapsing leaves the labeled row intact and hides only the outline. Collapsible mobile TOC matches this `<summary>`. Parent `h2` rows with subsections place a `1.5rem` chevron (right/down) pinned at the right edge aligned with the first title line, and collapsed `h3` groups use `hidden="until-found"` with `beforematch` so native Find-in-Page opens matching subsection links automatically. Clicking a TOC link highlights the item immediately; scrolling tracks active sections via passive `rAF` scroll updates (and reaching page bottom highlights the final section).

**Reading on narrow screens.** Keep the three primary links visible by tightening header spacing through `26rem`. Below `22rem` the brand mark retains its accessible name and a 44px square target. Shorten the brand before navigation links when text is enlarged. The return button appears briefly on upward scroll and at the end of the page. Keep chapter numbers beside titles that fill the available line before wrapping and equation numbers below the formula. Wide tables use proximity snapping at column ends. Let the series title fill the line before wrapping. Use a compact count such as 3 / 23 while retaining the full spoken chapter position and distinguishing the overview. The compact archive uses a native series selector. Search prioritizes title matches and underlines matching text independently of keyboard selection.

**Keyboard order:** Series rail → TOC → Main prose (DOM matches logical flow while CSS grid controls visual columns). The TOC serves as entry navigation into prose and takes a single Tab stop when collapsed. Rail wrappers are plain `<div>` containers, placing landmark labels solely on their inner `<nav>` (`Table of Contents` / `Series: <name>`).

### Code listing

`1px rule` border, `4px` radius, `code-bg` fill, topped by a `2.125rem` (`2.75rem` on touch or `<48rem` viewports) caption bar separated solely by a hairline rule: lowercase language name on the left (`mono` `0.75rem` `muted`), matched icon controls on the right — word-wrap toggle (Lucide `wrap-text`, `aria-pressed`, pressed surface with accent indicator and a hint that wrapping applies to all listings, rendered only on blocks that actually overflow horizontally when unwrapped) and copy button (`command="--copy"` / `commandfor` with `CommandEvent` fallback; Lucide icon transitioning to `sem-done` with `aria-live` announcement). Line numbers use CSS counters in `muted` and `user-select: none`. Long listings collapse with a bottom fade and "Expand" button (44px tall at `<48rem` or on touch devices matching the header bar); clicking "Collapse" at the bottom of an expanded block scrolls the block header back below the sticky site header (`scroll-padding-top`, instant under reduced motion) while keeping focus on the toggle button.

**Line wrapping:** Long lines scroll horizontally by default (fade-masked on overflow); sites can opt into default wrapping via `features.codeWrap`. Reader toggles persist in `localStorage` across the page before first paint. Wrapped logical lines display a line number only on their first visual row, indent continuation rows `2ch` past the original indentation (counting at most `8ch` of indentation), and span `diff` highlights across the entire logical line. Print stylesheets always wrap code lines.

### Tables (booktabs three-rule)

- **Rules & typography**: `1px ink` top and bottom rules, `1px` `color-mix(45% ink / rule)` header divider, `1px rule` between body rows. Headers render in `0.8125rem` / `600` / `muted` with `line-height: 1.4` and `vertical-align: middle` so single-line and wrapped two-line headers share a clean center line; body cells render in `0.875rem` / `1.55` and never bold automatically.
- **Narrow tables and print.** Wrap prose at word boundaries and separate math at punctuation. Let an unbreakable expression increase the column width. In print, hide the expand action, release sticky columns and scroll containers, wrap long identifiers and repeat headers across pages.
- **Alignment & token protection**: text left-aligns with symmetric `rem`-based column padding (`0` outer start/end on the first/last column so centered columns stay optically balanced); inline code inside cells breaks only at whitespace rather than splitting tokens (`file.py:234-358` stays intact), comma-separated cell math wraps only at comma boundaries, medium keyword/formula columns (`data-wisp-mid`, `8.5rem`) and descriptive columns (`data-wisp-prose`, `12.5rem`) receive readable `min-width` floors while `.wisp-table > table` sets `max-width: none` so wide comparison tables scroll horizontally rather than crushing columns into narrow strips.
- **Overflow, mobile sticky column & fullscreen**: tables sit inside `div.wisp-table` (flush with both edges of the prose measure, breathing gap above the thin horizontal thumb). In prose and in the table inspector, keep row labels pinned unless they occupy more than half the reading width. Keep sticky cells on the surrounding surface. In prose, fixed row labels stay on the left (gaining a `1px rule` seam once scrolled) and enable keyboard focus + pointer drag-panning; on narrow viewports (`≤40rem`), sticky column + sibling cell max-widths stay capped so every column fits inside the viewport beside sticky column 1 while long code tokens can wrap cleanly. Progressive enhancement wraps `.wisp-table` in `.wisp-table-frame` with a Lucide expand trigger (an icon below the table with an accessible label and tooltip) that opens the table in `dialog.wisp-lightbox[data-mode="table"]` (up to `84rem` wide with sticky `thead` on desktop and native text selection).

### Note block / Callout / Disclosure

Markdown quotations use an inset of 1em, a thin neutral vertical rule and upright muted type on the page. Reserve a filled surface for warnings. Keep source paths separate from quotations. Allow paths to break locally and keep short punctuation tails with their preceding text or inline math.

### Heading anchors & equation numbers

Prose `h2`/`h3` headings expose a trailing Lucide `link` anchor (`a.wisp-heading-anchor`) revealed on hover/focus (or subtle `0.75` opacity on `hover: none`), copying the section permalink with `check` + `aria-live` status feedback while keeping the left numbering gutter untouched. Key display equations may opt into manual KaTeX `\tag{...}` numbering rendered right-aligned in `muted` `0.875rem` `tabular-nums`.

### Figures

**One unified caption model** across draw.io / Excalidraw diagrams, Mermaid diagrams, Markdown images, and `<Figure>`: `<figure class="wisp-figure ...">`, media above, caption below (CJK convention places figure captions below and table captions above). Captions set in `muted` `0.875rem` / `1.6` sit in a centered fit-content block. Short captions center under the artwork. Wrapped lines share a common start edge within the prose measure. Use the caption for the figure title and reserve in-diagram headings for panels or distinct information. When a caption begins with a figure prefix (`图 05-1：`, `图 3:`, `Figure 2.`, `Fig. 2:`), the prefix extracts into `.wisp-fig-no` (`ink`, `600`, tabular); unprefixed captions remain plain prose captions without auto-numbering.

- **Single expand action**. Place the icon at the trailing edge of the centered caption line, reserving equal space on both sides for long captions. Without a caption, use the same spacing as the table control. Show these icons on hover or focus within the frame on fine pointers (32px target) and continuously on touch screens (44px target). Keep an accessible name and tooltip.
- **Multiple actions**. Center the labeled enlarge, download and editor actions as a group directly beneath the caption. Allow the row to wrap and center each line. Use muted 1rem icons with 44px high targets and visible keyboard focus.
- **Multiple actions without a caption**. Keep the same row below the artwork. With scripts disabled, source links remain available.
- Hide the action row in print.
- **Markdown images:** standalone paragraph images with a title (`![alt](./x.webp '图 05-3：…')`) are promoted into figures by `rehype-figure`, moving `title` into the visible caption and stripping duplicate `img[title]` browser tooltips; untitled inline images remain untouched, and Astro image optimization works seamlessly. Mermaid diagrams accept captions via fenced metadata (` ```mermaid caption="图 3：…" `).
- **Artwork framing:** bitmap images, standalone `.svg` figures, `.wisp-diagram-body`, and `.wisp-pele-body` share a quiet `1px rule` hairline border and `4px` radius (`paper` fill + `0.5rem` padding for diagram/Mermaid frames) so all three figure types speak one visual grammar. Under dark mode, `<img>` figures receive a soft warm paper backing (`color-mix(in srgb, var(--wisp-fg) 88%, var(--wisp-bg))` + `0.25rem` inset) and gentle `brightness(0.92) contrast(1.02)` softening without color inversion so light-ground charts and transparent ink SVGs remain legible. Pele Mermaid diagrams (flowcharts, sequence diagrams, class diagrams, and state diagrams) inherit subtle `--wisp-*` semantic fills and strokes via `pele.css` rather than monochrome gray boxes.

Artwork scales proportionally inside the prose container (`.wisp-diagram[style*='--wd-w']` permits scaling up to `min(100%, calc(var(--wd-w) * 1.15))` so `640px` diagrams expand cleanly into `45rem`/`48rem` desktop measures); on narrow screens (`≤40rem`), standard (non-`.wisp-wide`) figures bleed `0.5rem` outward on each side for breathing room while captions remain centered within the prose column, and `.wisp-diagram-body > svg` scales down cleanly inside the mobile frame (`min-width: 0`) rather than forcing horizontal cropping (readers tap to inspect details in the Lightbox). On touch/narrow viewports, the lightbox trigger sits in normal flow below the figure rather than obscuring artwork.

Clicking any image/diagram directly — or activating its labeled action below the figure — opens the **full-viewport Lightbox inspector** (`<dialog id="wisp-lightbox" closedby="any">` with pointer outside-rect fallback and `@starting-style` top-layer opacity/scale transitions) on a solid `paper` canvas:

- Inline SVGs auto-fit to a comfortable viewport proportion (capped at `1.65×` so crisp diagrams never overwhelm small screens or stay tiny on wide monitors); bitmaps open at `min(fit, 1:1)`.
- Supports cursor-anchored scroll-wheel zoom, trackpad pinch zoom and two-finger 2D pan, immediate and zoomed 2D pointer/touch free dragging across **all** media types (bitmaps, Mermaid, draw.io, and Excalidraw alike — clamped with safe visibility margins so at least one corner always remains inside the viewport), two-finger touch pinch zoom, double-click / double-tap zoom toggle & reset, and full keyboard navigation (`+` / `=` / `-` / `_` / `0` / `1` / Arrow keys / `Esc`). Inline SVGs commit crisp vector width/height attributes once wheel/pinch/drag interaction settles so text labels and `<foreignObject>` KaTeX/MathJax formulas stay razor sharp at any zoom level.
- A fixed `44×44` close button stays anchored top-right (using `command="close"` / `commandfor` with fallback). The bottom-centered hairline toolbar (`- | % | + | 1:1 | reset`, plus an SVG download action for inline vector diagrams; `4px` radius, `1px rule` border and dividers, `tabular-nums`) and caption echo reveal briefly on open for immediate discoverability, then fade out at rest and reappear whenever the pointer moves, focus enters the toolbar, the screen is tapped, or the view differs from its initial fit/scale (deep zoom suppresses the caption echo to keep artwork unobstructed). Clicking empty canvas (`closedby="any"` / backdrop fallback) or pressing `Esc` closes the dialog and restores focus to the trigger.

**Never display scale percentages or magnification badges inline on figures or captions:** diagrams should be authored cleanly for the `42–48rem` column (`640–720px` draw.io canvas, `lint` cap `760px`, `8px` grid, unconstrained vertical height with vertical flow preferred) rather than drawn oversized and pushed onto the viewer to zoom. For paper-grade draw.io diagrams, core node, group, and body labels use `>= 12px` (`12 ± 1px` tolerance; `palette.json` keeps `14px` / `18px` for standalone and Excalidraw figures), with orthogonal edges defaulting to `jettySize=10` (`jettySize=6` for `<= 20px` gaps; avoid `jettySize=auto`). Align the last waypoint to the entry anchor, even between grid lines. Check the exported arrowhead points into the target edge. Math expressions (`math="1"`) inside draw.io labels (`svg.wisp-d mjx-container` scaled to `font-size: 0.85em` to match Inter's x-height) and `$$...$$` expressions in Mermaid node/edge labels render inline as self-contained vector SVGs at build time. Mermaid diagrams scale proportionally at natural height. For very wide sequences, prefer a vertical reading path or split at stage boundaries. If preserving label size requires panning, use local scrolling, keep a fit overview on tap and open actual size at the start of the diagram. An accessible name on the entire diagram covers its anonymous nested MathJax glyphs. Explicitly labeled equations keep their own names. The Lightbox offers a direct actual-size action and a pan hint. Touch controls remain visible. Tapping the SVG opens the overview, while its expand button opens at least at actual size on touch screens.

**Adaptive Mermaid.** With `mermaid.adaptive`, use the figure's available width. Aim for 14–16px primary labels and a 12px minimum for supporting text. Keep one original SVG for print, download, the lightbox and no-script use. Allow local panning when the original would become illegible. On narrow screens offer a reversible reading view for ordered messages and UML relationships. Preserve participants, message direction, branches, notes, inheritance and member signatures. Keep parallel lanes and unknown constructs in the original. Try tighter spacing and wrapping for flowcharts. Reject excessive height and single-glyph lines. Opt in to labeled decision paths with `layout="branches"`. Joins and cycles must retain their graph. Use `layout="original"` for diagrams where spatial relationships matter. Check text size, clipping, scroll width, height, keyboard operation and switch-back behavior together at 320, 375 and 430px.

### Interactive figures

Designed as a canvas-first inline interactive figure (`InteractiveFigure`) in the manual, using pure semantic SVG primitives (`SvgStage`, `FlowPath`, `VisualBar`, `SvgScrubber`, `SvgLegend`, `InteractiveCell`, `SvgTex`) and direct-manipulation controls (`Segmented`, `Slider`), powered by Motion (`motion/react`), never a video player bar. Matches the prose column width by default (`wide = false`; opt into `wide` strictly for genuinely wide multi-column stages). Framed cleanly by one `1px rule` outline, `4px` radius, and `paper` stage background from top to bottom:

- **Header**. Use the figure number in tabular ink and a muted title. Keep only viewing actions here. Place parameters, play/pause and optional reset below the visualization. When a figure plays automatically or on demand, reserve the reset position and reveal it after the first interaction. Keep explicitly labeled replay actions available immediately. Use a native selector for longer lists of plain labels.
- **Stage & Direct Controls**: `paper` `.wisp-canvas-stage` canvas paired with a hairline-separated `.wisp-canvas-controls` bar directly beneath the stage for `Slider`, `Segmented`, and step/play buttons. Responsive layout adapts via container queries (`container: wisp-interactive / inline-size` on `.wisp-interactive__inner`).
- **Fullscreen `<dialog>` theater**: clicking Expand (`F`) opens a native modal `<dialog closedby="any">` (with feature-detected `!('closedBy' in HTMLDialogElement.prototype)` pointer outside-rect fallback; `min(94vw, 1120px)` width, `height: fit-content` capped at `max-height: 92dvh`, flex-column layout so `.wisp-interactive__inner` sizes to content up to `calc(92dvh - 2px)` and `.wisp-canvas-stage` grows naturally via `flex: 1 1 auto` and local two-axis scrolling with `data-wisp-vscroll`, `1px rule` border, `4px` radius, `paper` canvas, `overscroll-behavior: contain`, semi-opaque ink backdrop, and top-layer `@starting-style` + `transition-behavior: allow-discrete` opacity/scale transitions shortened under `prefers-reduced-motion: reduce`) while holding an inline height placeholder in the article so scroll position never jumps. Expanded SVG stages open fitted to the available space across viewports. Both support fit, actual size, and double size. On narrow canvases the parameter controls wrap above the action buttons. Reduced motion keeps the full end state until the reader requests playback. React state stays live across expand and close. Pressing `Esc` or clicking the backdrop returns focus cleanly to the Expand button.
- **Caption**. Use muted 0.875rem / 1.65 text directly on paper. Keep inline KaTeX and `aria-live="polite"` (off during playback).
- **Accessibility & Motion**: boundary controls keep `aria-disabled="true"` instead of `disabled` so keyboard focus stays put; system `prefers-reduced-motion: reduce` respects `<MotionConfig reducedMotion="user">` while preserving full manual and walkthrough controls; strictly zero shadows, gradients, frosted glass, pill capsules, or `rx="2"`.

### Citations

Authors write standard GFM footnotes (`[^key]`), rendered like formal engineering citations:

- **In-text markers**: true superscripts in `accent` teal, weight `500`, `tabular-nums`, enclosed in square brackets `[1]` (GB/T 7714 sequential citation style, unambiguous next to mathematical exponents); adjacent markers merge cleanly (`[1, 2]`). Underlines appear only on hover. A `~24px` hit target preserves zero marker line-height so cited and uncited prose share identical leading, and non-breaking attachment keeps markers from stranding at line starts.
- **Click & focus behavior**: footnote links and backlinks smooth-scroll (jumping instantly under `prefers-reduced-motion: reduce`) and flash a `2s` highlight; footnote `<li>` items and `h2–h6` headings carry `tabindex="-1"` so focus lands on the target rather than resetting to `body`.
- **Hover preview**: declaratively driven by build-time `<div popover="hint" role="tooltip">`, `interestfor`, `aria-describedby` (pointing to the matching note card), and CSS Anchor Positioning (`position-area` + `position-try-fallbacks`); dismisses immediately on `Esc` or pointer leave.
- **Article sources.** Prefer stable, versioned links for technical documents. Keep footnote return links paired with in-text references. On small screens, a list of three or more repository versions may show the primary version and a disclosure with the remaining count. Preserve all versions without scripts and in print.
- **Reference list**: section title (`References` / `参考与注释` in `0.875rem` / `600` `ink`, excluded from `h2` numbering and TOC), separated from prose by a `1px rule` (leaving the single `1px ink` closing rule to the Prev/Next divider below) and marked `.wisp-notes`. Lay out notes immediately so End and hash navigation use the final document height. Uses bracketed `[n]` numbers aligned flush with the heading in a fixed `muted` tabular track and hanging-indented `0.875rem` `muted` note text; inline code inside notes keeps softer contrast on `code-bg` and long URLs wrap inside the column. Each entry ends with one subtle Lucide `arrow-up` backlink (hover `accent`) rather than repeating trailing backlink counters.

### Prev / Next (chapter end)

A single `1px ink` closing rule caps the article, followed by two side-by-side columns: small `muted` directional label (or `Series Name · n / N` for series chapters, with directional arrow aligned beside the chapter title) + `ink` chapter title; hover shifts both label and title to `accent` teal and nudges the arrow outward by `3px`. Never boxed as cards.

### Home (title page & master TOC)

- **Title section**: when series exist, splits at `≥60rem` into a two-column manual title page — left column holds site nameplate (`home-title`), lead description (`home.lead` or `site.description`), and actions (`Start reading "Series Name"` + `All posts`); right column holds a hairline-bordered quick-jump index (`home-title-aside`) with edition metadata (`series · posts · updated ...`) and numbered links to each series part. Only this title block plays a one-shot entrance (`520ms` rise, `60ms` stagger); nothing else animates on entry.
- **Contents & Other essays**: **Contents** renders one block per series — teal part number + series title, subtitle, blurb, entry count & date on the left; full numbered index on the right with `number · title · dot leader · reading time`, fixed `muted` tabular numbers, hanging-indented titles, and dot leaders extending from the final line of each title to baseline-aligned reading times like printed book pages. **Other essays** lists standalone posts outside any series.
- **Changelog & touch targets**: full-shell booktabs log of `date | number | title | series` sorted by latest update/publish date, collapsing consecutive identical dates so repeated timestamps do not clutter the column, and collapsing on `<40rem` to `date · series` above a full-width `number + title` line. Under `pointer: coarse`, index and changelog rows ensure `≥44px` link hit heights without enlarging type or line-height.

### Archive / Tags

- **Series & year booktabs**: Archive supports switching between series-grouped (`order ASC`) and chronological year views, series filtering, and an inline keyword filter input (defaulting to series view when all posts share a single year across `≥2` series). Leading `05 ` prefixes extract into the fixed `muted` tabular number column matched to the home TOC; whenever at least one post is numbered, every row reserves the column so titles align vertically across mixed entries.
- **Indexes & touch targets**: Tag indexes group by `taxonomy.tagGroups` (or partition `≥12` tags into core vs. detailed topics), displaying plain text links (`#tag` + `muted` tabular count, hover `accent`) without pill backgrounds; tag post lists sort deterministically by series order. When `routes.categories` is `false`, post metadata and running heads omit category links automatically. On touch devices and viewports `<48rem`, full-row links, index links, archive filters, pagination controls, collapsible TOC/series links, metadata links, and footnote backlinks enforce `≥44px` hit areas, while inline chip/tag links keep `≥32px` height with `≥8px` separation.

### Icons

Strictly Lucide icons (inlined SVG at build time via `Icon.astro`, or lightweight path helpers like `InteractiveIcon.tsx` in React), `stroke-width: 2`, `1em` box, colored with `currentColor`. **Never use emoji or raw Unicode glyphs (`▶`, `⏮`, `✓`, `←`, etc.) as UI icons.**

## Do's and Don'ts

### Do:

- **Do** keep every number unified across the interface: chapter openers, `§` headings, TOC entries, and series rail items must derive from one data model.
- **Do** establish hierarchy with hairlines and whitespace: `1px rule` between peers, `1px ink` to close units, `2px ink` exclusively above home section titles.
- **Do** set all numbers in `tabular-nums` inside fixed-width columns with hanging-indented titles.
- **Do** reference internal theme components via `virtual:wisp/components/<Name>`, and place CSS rules in their proper cascade layer (`components` for chrome, `utilities` for prose content).
- **Do** craft native browser surfaces with equal care: text selection highlight, focus rings (`2px` teal, `2px` offset), floating scrollbars, and `text-underline-offset: 0.25em`.
- **Do** disable all transitions and entrance animations cleanly under `prefers-reduced-motion: reduce`.
- **Do** author figures for the `42rem` prose measure (`640–700px` natural width, vertical flow preferred); excessively wide horizontal diagrams become illegible when scaled down.
- **Do** keep diagram nodes visually neutral by default and reserve categorical hues (`≤ 3` per diagram, `slate` excluded) strictly for active semantic distinctions, using heavier strokes for emphasis.

### Don't:

- **Don't** build lists out of shadowed cards, nest cards inside cards, or float navigation cards on hover.
- **Don't** place eyebrows or kickers above titles.
- **Don't** draw colored left bars (`> 1px`) beside blockquotes, callouts, or list items.
- **Don't** use frosted glass, background/text gradients, or glowing outlines.
- **Don't** substitute emoji or Unicode symbols for vector icons.
- **Don't** apply negative letter-spacing or oblique italics to Chinese text.
- **Don't** leak monospace type into body copy, headings, or navigation chrome.
- **Don't** pull categorical or semantic diagram hues into page chrome, or introduce any second UI accent alongside teal.
- **Don't** use corner radii larger than `4px` or pill capsules — including inside diagram nodes.
- **Don't** color-code sibling diagram nodes solely for contrast, dye node text to match stroke colors, or introduce saturated colors outside the ink palette.

## Verification & Visual Audit

### Automated gates

- **Theme repository (`astro-wisp`)**: run `pnpm tokens` after any `packages/astro-wisp/design/palette.json` edit, then `pnpm contrast`, `pnpm check`, `pnpm build`, and `pnpm test:e2e`.
- **Consuming sites**: run `pnpm diagram lint --strict`, `pnpm check`, and `pnpm build`.

### Visual & accessibility checks (on style, component, or diagram changes)

- **Light & dark parity**: verify `<meta name="color-scheme">` and `light-dark()` tokens render cleanly in both themes with zero first-paint flicker.
- **Breakpoint sanity**: check desktop `>= 80rem` (3-column fixed tracks, zero prose shift when toggling the series rail), tablet `60–80rem`, and mobile `< 40rem` (`>= 44×44` coarse-pointer touch targets).
- **Static diagrams**: export both light and dark PNGs to a temporary directory and visually inspect for zero overlapping labels, text clipping, or arrows crossing nodes.
- **Interactive figures**: confirm SSR markup matches initial state, zero `#hex`/shadow/gradient violations, and full manual/walkthrough usability under `prefers-reduced-motion: reduce`.

### Review reporting

- Cite repo-relative paths + 1-based line numbers and exact command output; mark any unrun browser or visual audit explicitly as `not measured`.
