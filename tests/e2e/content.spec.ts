import { test, expect } from '@playwright/test';

const URL = '/posts/kitchen-sink/';

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(() => document.fonts.ready);
});

test('中文正文两端对齐，窄屏标题按可用宽度换行，代码和数学保持原有字距', async ({ page }) => {
  const body = page.locator('.wisp-post-body');
  await expect(page.locator('.wisp-chapter-title')).toHaveCSS('text-wrap-mode', 'wrap');
  for (const sel of ['.wisp-chapter-title', '.wisp-post-body > h2', '.wisp-post-body > h3']) {
    await expect(page.locator(sel).first()).toHaveCSS('text-wrap-style', 'auto');
  }
  const paragraph = body
    .locator(':scope > p:not([data-wisp-long-word], :has(code, .katex))')
    .first();
  await expect(paragraph).toHaveCSS('text-align', 'justify');
  await expect(paragraph).toHaveCSS('text-align-last', 'start');
  await expect(body.locator(':scope > p:has(code, .katex)').first()).toHaveCSS(
    'text-align',
    'start',
  );
  await expect(body.locator('.wisp-notes')).toHaveCSS('content-visibility', 'visible');
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(body.locator(':scope > p:has(code, .katex)').first()).toHaveCSS(
    'text-align',
    'start',
  );
  await expect(body.locator('.katex-display').first()).toHaveCSS('background-image', 'none');
  const anchor = body.locator('h3 a.wisp-heading-anchor').first();
  await expect(anchor).toHaveCSS('height', '44px');
  await expect(anchor).toHaveCSS('width', '44px');
});

test('Mermaid：6 个 .wisp-pele，各含 SVG', async ({ page }) => {
  await expect(page.locator('.wisp-pele')).toHaveCount(6);
  await expect(page.locator('.wisp-pele svg.pele')).toHaveCount(6);
});

test('KaTeX 公式存在', async ({ page }) => {
  expect(await page.locator('.katex').count()).toBeGreaterThan(0);
  await expect(page.locator('.katex-display').first()).toBeVisible();
});

test('代码块有行号（::before 计数器）', async ({ page }) => {
  const pre = page.locator('pre.wisp-ln').first();
  await expect(pre).toBeVisible();
  const content = await pre
    .locator('.line')
    .first()
    .evaluate((el) => getComputedStyle(el, '::before').content);
  expect(content).toMatch(/counter|\d/);
  expect(content).not.toBe('none');
});

test('复制按钮复制的文本不含行号', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const pre = page.locator('pre.wisp-ln').first();
  const btn = pre.locator('xpath=..').locator('.wisp-copy');
  await pre.hover();
  await btn.click();
  await expect(btn).toHaveAttribute('data-done', '');
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
  const expected = await pre.locator('code').evaluate((c) => c.textContent ?? '');
  expect(copied.length).toBeGreaterThan(0);
  expect(copied).toBe(expected);
  // 每行都不应以行号开头
  for (const l of copied.split('\n')) expect(l).not.toMatch(/^\s*\d+\s*$/);
  await expect(btn.locator('xpath=following-sibling::span[@role="status"]')).toHaveText(/已复制/);
});

test('剪贴板不可用时给出复制失败反馈', async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error('blocked');
        },
      },
    });
  });
  const pre = page.locator('pre.wisp-ln').first();
  const btn = pre.locator('xpath=..').locator('.wisp-copy');
  await btn.click();
  await expect(btn).toHaveAttribute('data-failed', '');
  await expect(btn.locator('xpath=following-sibling::span[@role="status"]')).toHaveText(/复制失败/);
});

test('移动端交互入口有足够的触控高度', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  const heights = await page
    .locator(
      '.wisp-toc-inline summary, .wisp-series-inline summary, .wisp-fig-actions a, .wisp-copy, .wisp-theme-toggle',
    )
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
  expect(heights.length).toBeGreaterThan(0);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});

test('图表 figure 存在，下载链接返回 200', async ({ page, request }) => {
  const figs = page.locator('figure.wisp-diagram');
  expect(await figs.count()).toBeGreaterThanOrEqual(2);
  const links = page.locator('a.wisp-diagram-dl');
  const n = await links.count();
  expect(n).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < n; i++) {
    const href = await links.nth(i).getAttribute('href');
    expect((await request.get(href!)).status(), href!).toBe(200);
  }
});

test('图片、图表和 Mermaid 的题注及多项操作组居中，长题注按行左对齐', async ({ page }) => {
  // 带标题的 Markdown 图片 → figure + 题注，title 不再留在 img 上；不带标题的图片保持原样
  const img = page.locator('figure.wisp-image');
  await expect(img).toHaveCount(1);
  await expect(img.locator('img')).not.toHaveAttribute('title', /.*/);
  await expect(img.locator('figcaption .wisp-fig-no')).toHaveText('图 5：');
  await expect(page.locator('.prose p > img:only-child')).toHaveCount(1);
  // Mermaid 围栏 caption=
  await expect(page.locator('figure.wisp-pele figcaption .wisp-fig-no')).toHaveText('图 3：');
  // 所有尺寸下多项操作组紧跟题注，聚焦前也可见。
  const fig = page.locator('figure.wisp-diagram[aria-labelledby]').first();
  const [body, caption, actions] = await Promise.all([
    fig.locator('.wisp-diagram-body').boundingBox(),
    fig.locator('figcaption').boundingBox(),
    fig.locator('.wisp-fig-actions').boundingBox(),
  ]);
  await expect(fig.locator('.wisp-fig-actions')).toHaveCSS('opacity', '1');
  const zoom = fig.locator('.wisp-fig-actions > button:first-child');
  await expect(zoom).toHaveText('放大查看');
  expect((await zoom.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(actions!.y).toBeGreaterThanOrEqual(caption!.y + caption!.height - 1);
  expect(actions!.y).toBeGreaterThanOrEqual(body!.y + body!.height - 1);
  for (const figure of [img, fig, page.locator('figure.wisp-pele:has(figcaption)').first()]) {
    const frame = figure.locator(':scope > :is(img, .wisp-pele-body, .wisp-diagram-body)');
    await expect(frame).toHaveCSS('border-width', '1px');
    await expect(frame).toHaveCSS('border-radius', '4px');
    const bounds = (await figure.boundingBox())!;
    const parts = figure === fig ? ['figcaption', '.wisp-fig-actions'] : ['figcaption'];
    for (const part of parts) {
      const box = (await figure.locator(part).boundingBox())!;
      expect(Math.abs(box.x + box.width / 2 - bounds.x - bounds.width / 2)).toBeLessThan(1);
    }
  }
  const label = fig.locator('figcaption');
  await label.evaluate((el) => {
    el.textContent = '图 1：短题注';
  });
  expect((await label.boundingBox())!.width).toBeLessThan(body!.width / 2);
  await label.evaluate((el) => {
    el.textContent = '换行时保持正文阅读方向。'.repeat(12);
  });
  await expect(label).toHaveCSS('text-align', 'start');
  expect((await label.boundingBox())!.height).toBeGreaterThan(caption!.height);
  await expect(page.locator('figure.wisp-diagram > .wisp-fig-actions')).toHaveCount(4);
});

test('单个放大图标靠右，表格不遮挡滚动条，Mermaid 长题注不与图标相交', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const hover = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches);
  for (const host of [
    page.locator('.wisp-table-frame').first(),
    page.locator('figure.wisp-pele:has(figcaption)').first(),
    page.locator('figure.wisp-image').first(),
  ]) {
    const trigger = host.locator('button.wisp-lightbox-trigger');
    const caption = host.locator('figcaption');
    if (await caption.count()) {
      await caption.evaluate((el) => {
        el.textContent = '长题注折行后也要留出放大入口。'.repeat(3);
      });
      await expect(trigger.locator('.wisp-lightbox-trigger-text')).toBeHidden();
    }
    await expect(trigger).toHaveAccessibleName(/.+/);
    await trigger.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await expect(trigger).toHaveCSS('opacity', hover ? '0' : '1');
    const bounds = (await host.boundingBox())!;
    const body = (await host
      .locator(':scope > :is(.wisp-table, .wisp-pele-body, img)')
      .boundingBox())!;
    const icon = (await trigger.boundingBox())!;
    expect(icon.width).toBe(hover ? 32 : 44);
    expect(icon.height).toBe(icon.width);
    expect(icon.y).toBeGreaterThanOrEqual(body.y + body.height - 1);
    expect(Math.abs(icon.x + icon.width - bounds.x - bounds.width)).toBeLessThan(1);
    const label = (await caption.count()) ? await caption.boundingBox() : null;
    if (label) {
      expect(label.x + label.width).toBeLessThanOrEqual(icon.x + 1);
      expect(icon.y + icon.height / 2).toBeCloseTo(label.y + label.height / 2, 0);
    }
    await trigger.focus();
    await expect(trigger).toHaveCSS('opacity', '1');
    expect((await host.boundingBox())!.height).toBe(bounds.height);
  }
});

test('图表和 Mermaid SVG 可用键盘打开 lightbox，并恢复焦点', async ({ page }) => {
  const triggers = page.locator('[data-wisp-lightbox-trigger]');
  expect(await triggers.count()).toBeGreaterThanOrEqual(8);

  const trigger = triggers.first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('dialog.wisp-lightbox');
  await expect(dialog).toHaveAttribute('open', '');
  await expect(dialog.locator('[data-lightbox-media] svg')).toHaveAttribute('role', 'img');
  await expect(dialog.locator('[data-lightbox-close]')).toBeFocused();
  await dialog.locator('[data-lightbox-actual]').click();
  await expect(dialog.locator('[data-lightbox-pct]')).toHaveText('100%');

  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();

  await trigger.press('Space');
  await expect(dialog).toHaveAttribute('open', '');
  await dialog.locator('[data-lightbox-close]').click();
  await expect(dialog).not.toHaveAttribute('open', '');

  await trigger.click();
  await expect(dialog).toHaveAttribute('open', '');
  await expect(dialog).toHaveAttribute('closedby', 'any');
  // 滚轮不穿透到底层页面
  const yBefore = await page.evaluate(() => scrollY);
  await page.mouse.move(10, 10);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => scrollY)).toBe(yBefore);
  // 点背景 ::backdrop 原生 light-dismiss 关闭
  await page.mouse.click(4, 4);
  await expect(dialog).not.toHaveAttribute('open', '');
});

test('lightbox 支持舒适区初始放大、滚轮缩放、拖拽平移、双击复位与自动显隐控制条', async ({
  page,
}) => {
  const diagramFig = page.locator('figure.wisp-diagram[aria-labelledby]').nth(1);
  const trigger = diagramFig.locator('[data-wisp-lightbox-trigger]');
  await diagramFig.scrollIntoViewIfNeeded();
  await trigger.focus();
  await page.keyboard.press('Enter');

  const dialog = page.locator('dialog.wisp-lightbox');
  const stage = dialog.locator('[data-lightbox-stage]');
  const chrome = dialog.locator('[data-lightbox-chrome]');
  const caption = dialog.locator('[data-lightbox-caption]');
  const pct = dialog.locator('[data-lightbox-pct]');
  const svg = dialog.locator('[data-lightbox-media] svg');

  await expect(dialog).toHaveAttribute('open', '');
  await expect(caption).toBeVisible();
  await expect(caption).toContainText('图 2：');

  // 确认克隆题注与 SVG 不会引入重复 id
  const dupIds = await page.evaluate(() => {
    const seen = new Map<string, number>();
    document.querySelectorAll('[id]').forEach((e) => seen.set(e.id, (seen.get(e.id) ?? 0) + 1));
    return [...seen].filter(([, c]) => c > 1);
  });
  expect(dupIds).toEqual([]);

  const vp = page.viewportSize()!;
  const initialBox = (await svg.boundingBox())!;
  const initialPctText = (await pct.textContent())!.trim();
  const initialPct = Number.parseInt(initialPctText, 10);
  expect(Math.abs(initialBox.x + initialBox.width / 2 - vp.width / 2)).toBeLessThan(4);
  if (vp.width >= 1000) {
    expect(initialBox.width).toBeGreaterThan(418 * 1.4);
    expect(initialPct).toBe(165);
  }

  const isCoarse = await page.evaluate(
    () => matchMedia('(hover: none), (pointer: coarse)').matches,
  );
  if (!isCoarse) {
    await expect(chrome).toHaveCSS('opacity', '0');
  }

  // 鼠标移动后控制条淡入
  await page.mouse.move(vp.width / 2, vp.height / 2);
  await expect(dialog).toHaveAttribute('data-chrome', 'visible');
  await expect(chrome).toHaveCSS('opacity', '1');

  // 鼠标滚轮放大：底层页面不滚动，比例增大，题注自动退场，SVG 停稳后提交清晰尺寸
  const yBefore = await page.evaluate(() => scrollY);
  await page.mouse.move(vp.width / 2 + 30, vp.height / 2);
  await page.mouse.wheel(0, -240);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => scrollY)).toBe(yBefore);

  const afterWheelBox = (await svg.boundingBox())!;
  const afterWheelPct = Number.parseInt((await pct.textContent())!.trim(), 10);
  expect(afterWheelPct).toBeGreaterThan(initialPct);
  expect(afterWheelBox.width).toBeGreaterThan(initialBox.width + 20);
  await expect(dialog).toHaveAttribute('data-zoomed', '');
  await expect(caption).toHaveCSS('opacity', '0');

  // SVG 停稳后应直接更新矢量尺寸，mediaSlot 不残留额外缩放因子
  const inlineTransform = await dialog
    .locator('[data-lightbox-media]')
    .evaluate((el) => (el as HTMLElement).style.transform);
  expect(inlineTransform).not.toContain('scale(');

  // 继续放大直到水平溢出视口（桌面端同时垂直溢出），拖拽平移且松手不关闭
  for (let i = 0; i < 6; i += 1) {
    const box = (await svg.boundingBox())!;
    if (box.width > vp.width + 60) break;
    await page.keyboard.press('+');
    await page.waitForTimeout(220);
  }
  await expect(stage).toHaveAttribute('data-pannable', '');
  const beforeDrag = (await svg.boundingBox())!;
  const cx = vp.width / 2;
  const cy = vp.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 90, cy - 60, { steps: 6 });
  await page.mouse.up();
  await expect(dialog).toHaveAttribute('open', '');
  const afterDrag = (await svg.boundingBox())!;
  expect(afterDrag.x).toBeLessThan(beforeDrag.x - 20);
  if (beforeDrag.height > vp.height) {
    expect(afterDrag.y).toBeLessThan(beforeDrag.y - 15);
  }

  // 工具栏按钮与键盘快捷键
  const pctBeforeBtn = Number.parseInt((await pct.textContent())!.trim(), 10);
  await dialog.locator('[data-lightbox-zoom-out]').click();
  await page.waitForTimeout(220);
  expect(Number.parseInt((await pct.textContent())!.trim(), 10)).toBeLessThan(pctBeforeBtn);

  await dialog.locator('[data-lightbox-zoom-in]').click();
  await page.waitForTimeout(220);

  await page.keyboard.press('1');
  await page.waitForTimeout(220);
  expect((await pct.textContent())!.trim()).toBe('100%');

  await page.keyboard.press('0');
  await page.waitForTimeout(220);
  expect((await pct.textContent())!.trim()).toBe(initialPctText);
  await expect(dialog).not.toHaveAttribute('data-zoomed', '');
  await expect(caption).toHaveCSS('opacity', '1');

  // 双击图片切换放大与复位
  await page.mouse.dblclick(cx, cy);
  await page.waitForTimeout(220);
  await expect(dialog).toHaveAttribute('data-zoomed', '');
  expect(Number.parseInt((await pct.textContent())!.trim(), 10)).toBeGreaterThan(initialPct);

  await page.mouse.dblclick(cx, cy);
  await page.waitForTimeout(220);
  await expect(dialog).not.toHaveAttribute('data-zoomed', '');
  expect((await pct.textContent())!.trim()).toBe(initialPctText);

  // 点击空白背景关闭并还原焦点
  await page.mouse.click(10, 10);
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();
});

test('lightbox 位图与 Mermaid 图全屏后均支持上下左右自由拖拽', async ({ page }) => {
  const dialog = page.locator('dialog.wisp-lightbox');
  const stage = dialog.locator('[data-lightbox-stage]');

  // 1. 位图（figure.wisp-image）
  const imgFig = page.locator('figure.wisp-image');
  await imgFig.scrollIntoViewIfNeeded();
  await imgFig.locator('[data-wisp-lightbox-trigger]').click();
  await expect(dialog).toHaveAttribute('open', '');
  await expect(stage).toHaveAttribute('data-pannable', '');
  const mediaImg = dialog.locator('[data-lightbox-media] img');
  await expect.poll(async () => (await mediaImg.boundingBox())?.width ?? 0).toBeGreaterThan(100);
  const imgBefore = (await mediaImg.boundingBox())!;
  const imgCx = imgBefore.x + imgBefore.width / 2;
  const imgCy = imgBefore.y + imgBefore.height / 2;
  await page.mouse.move(imgCx, imgCy);
  await page.mouse.down();
  await page.mouse.move(imgCx - 80, imgCy - 60, { steps: 6 });
  await page.mouse.up();
  await expect(dialog).toHaveAttribute('open', '');
  const imgAfter = (await mediaImg.boundingBox())!;
  expect(imgAfter.x).toBeLessThan(imgBefore.x - 20);
  expect(imgAfter.y).toBeLessThan(imgBefore.y - 15);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');

  // 2. 紧凑型 Mermaid 图（时序图）
  const mermaidFig = page.locator('figure.wisp-pele').nth(1);
  await mermaidFig.scrollIntoViewIfNeeded();
  await mermaidFig.locator('[data-wisp-lightbox-trigger]').click();
  await expect(dialog).toHaveAttribute('open', '');
  await expect(stage).toHaveAttribute('data-pannable', '');
  const mediaSvg = dialog.locator('[data-lightbox-media] svg');
  const svgBefore = (await mediaSvg.boundingBox())!;
  const svgCx = svgBefore.x + svgBefore.width / 2;
  const svgCy = svgBefore.y + svgBefore.height / 2;
  await page.mouse.move(svgCx, svgCy);
  await page.mouse.down();
  await page.mouse.move(svgCx - 80, svgCy - 60, { steps: 6 });
  await page.mouse.up();
  await expect(dialog).toHaveAttribute('open', '');
  const svgAfter = (await mediaSvg.boundingBox())!;
  expect(svgAfter.x).toBeLessThan(svgBefore.x - 20);
  expect(svgAfter.y).toBeLessThan(svgBefore.y - 15);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');
});

test('页面中所有 id 唯一', async ({ page }) => {
  const dup = await page.evaluate(() => {
    const seen = new Map<string, number>();
    document.querySelectorAll('[id]').forEach((e) => seen.set(e.id, (seen.get(e.id) ?? 0) + 1));
    return [...seen].filter(([, c]) => c > 1).map(([id, c]) => `${id} ×${c}`);
  });
  expect(dup).toEqual([]);
});

test('TOC 链接能跳转到对应标题', async ({ page }) => {
  const links = page.locator('nav.wisp-toc-aside a[data-toc-link]');
  const n = await links.count();
  expect(n).toBeGreaterThan(3);
  for (const i of [1, Math.floor(n / 2), n - 1]) {
    const link = links.nth(i);
    if (!(await link.isVisible())) continue;
    const href = (await link.getAttribute('href'))!;
    await link.click();
    await expect(page).toHaveURL(
      new RegExp(`${encodeURI(decodeURIComponent(href)).replace('#', '#')}$`),
    );
    const target = page.locator(`[id="${decodeURIComponent(href.slice(1))}"]`);
    await expect(target).toBeInViewport();
  }
});

test('标题锚点点击复制直达链接并切换状态，Callout 与公式编号正常渲染', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const h2 = page.locator('.wisp-post-body > h2[id]').first();
  const id = (await h2.getAttribute('id'))!;
  const anchor = h2.locator('a.wisp-heading-anchor');
  await expect(anchor).toHaveAttribute('href', `#${id}`);
  await h2.hover();
  await expect(anchor).toHaveCSS('opacity', '1');
  await anchor.click();
  await expect(anchor).toHaveAttribute('data-done', '');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain(`#${encodeURIComponent(id)}`);

  await expect(page.locator('.wisp-callout--intuition')).toBeVisible();
  await expect(page.locator('.wisp-callout--warning')).toBeVisible();
  await expect(page.locator('.wisp-callout--takeaway')).toBeVisible();
  await expect(page.locator('.katex-display .tag')).toContainText('(1.1)');
});

test('编号与公式在窄屏保持分离', async ({ page }) => {
  for (const width of [320, 375, 390, 412]) {
    await page.setViewportSize({ width, height: 812 });
    const tag = page.locator('.katex-display .tag').first();
    await expect(tag).toBeVisible();
    expect(
      await tag.evaluate((el) => {
        const number = el.getBoundingClientRect();
        return [...el.parentElement!.children]
          .filter((s) => s !== el)
          .every((s) => {
            const box = s.getBoundingClientRect();
            return box.right <= number.left || box.bottom <= number.top;
          });
      }),
    ).toBe(true);
  }
});

test('窄屏溢出的块级公式在 scrollLeft=0 时左边缘不渐隐，右滑后才渐隐左侧', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(URL);
  await page.evaluate(() => document.fonts.ready);
  const mathBox = page.locator('.katex-display[data-wisp-overflow="end"]').first();
  if ((await mathBox.count()) === 0) return;
  await mathBox.scrollIntoViewIfNeeded();
  const initialFade = await mathBox.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      left: el.scrollLeft,
      fadeStart: cs.getPropertyValue('--wisp-fade-start').trim(),
      fadeEnd: cs.getPropertyValue('--wisp-fade-end').trim(),
    };
  });
  expect(initialFade.left).toBe(0);
  expect(initialFade.fadeStart).toBe('0px');
  expect(initialFade.fadeEnd).not.toBe('0px');

  await mathBox.evaluate((el) => {
    el.scrollLeft = 40;
  });
  await page.waitForTimeout(80);
  const scrolledFade = await mathBox.evaluate((el) =>
    getComputedStyle(el).getPropertyValue('--wisp-fade-start').trim(),
  );
  expect(scrolledFade).not.toBe('0px');
});

test('窄屏下图片的放大按钮落在图体下方，不遮挡图或题注', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(URL);
  const fig = page.locator('figure.wisp-diagram[aria-labelledby]').first();
  const body = (await fig.locator('.wisp-diagram-body').boundingBox())!;
  const trigger = (await fig.locator('[data-wisp-lightbox-trigger]').boundingBox())!;
  expect(trigger.y).toBeGreaterThanOrEqual(body.y + body.height - 1);
});

test.describe('触屏图解', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 640 } });
  test('Mermaid 原图打开后先显示左上角的阅读起点', async ({ page }) => {
    const figure = page.locator('figure.wisp-pele').first();
    await figure
      .locator('svg.pele')
      .first()
      .evaluate((e) => e.setAttribute('viewBox', '0 0 1200 900'));
    await figure.locator('button[data-wisp-lightbox-trigger]').tap();
    const artwork = page.locator('dialog[open] [data-lightbox-media] svg.pele').first();
    const rect = (await artwork.boundingBox())!;
    expect(rect.width).toBeGreaterThan(320);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.y).toBeGreaterThanOrEqual(0);
  });
  test('点图看概览，放大操作直达原始尺寸并保留操作热区', async ({ page }) => {
    const figure = page.locator('figure.wisp-diagram[aria-labelledby]').first();
    const trigger = figure.locator('[data-wisp-lightbox-trigger]');
    await expect(trigger).toHaveText('放大查看');
    expect((await trigger.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await trigger.tap();
    const pct = page.locator('dialog[open] [data-lightbox-pct]');
    await expect(pct).toHaveText('100%');
    await page.keyboard.press('Escape');
    await figure.locator('.wisp-diagram-body').tap();
    await expect(pct).not.toHaveText('100%');
  });
});

test('表格支持全屏弹窗查看（保留文本可读、隐藏图片缩放条、Esc 关闭并恢复焦点）', async ({
  page,
}) => {
  const frame = page.locator('.wisp-table-frame').first();
  const expand = frame.locator('[data-wisp-table-expand]');
  await expect(expand).toBeAttached();

  await frame.scrollIntoViewIfNeeded();
  await expand.focus();
  await page.keyboard.press('Enter');

  const dialog = page.locator('dialog.wisp-lightbox');
  await expect(dialog).toHaveAttribute('open', '');
  await expect(dialog).toHaveAttribute('data-mode', 'table');
  if (page.viewportSize()!.width < 768) {
    const stage = dialog.locator('[data-lightbox-stage]');
    await stage.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await expect.poll(() => stage.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(dialog.locator('tbody td').first()).toHaveCSS('position', 'sticky');
    expect((await dialog.locator('tbody td').first().boundingBox())!.x).toBeGreaterThanOrEqual(0);
  }
  await expect(dialog.locator('[data-lightbox-media] .wisp-lightbox-table table')).toBeVisible();
  await expect(dialog.locator('[data-lightbox-chrome]')).toBeHidden();
  await expect(dialog.locator('[data-lightbox-close]')).toBeFocused();

  const dupIds = await page.evaluate(() => {
    const seen = new Map<string, number>();
    document.querySelectorAll('[id]').forEach((e) => seen.set(e.id, (seen.get(e.id) ?? 0) + 1));
    return [...seen].filter(([, c]) => c > 1);
  });
  expect(dupIds).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(dialog).not.toHaveAttribute('data-mode', 'table');
  await expect(expand).toBeFocused();
});

test('打印表格释放滚动区和首列，隐藏放大按钮', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  const frame = page.locator('.wisp-table-frame').first();
  await expect(frame.locator('button[data-wisp-table-expand]')).toBeHidden();
  await expect(frame.locator('.wisp-table')).toHaveCSS('overflow-x', 'visible');
  await expect(frame.locator('td').first()).toHaveCSS('position', 'static');
});
test('窄屏与放大字号时品牌热区和导航不重叠', async ({ page }) => {
  for (const width of [320, 375, 425]) {
    await page.setViewportSize({ width, height: 700 });
    for (const size of ['100%', '125%']) {
      await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
      const b = (await page.locator('.wisp-brand').first().boundingBox())!;
      const a = (await page.locator('.wisp-nav a').first().boundingBox())!;
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
      expect(b.x + b.width).toBeLessThanOrEqual(a.x);
      expect(
        await page.locator('.wisp-nav ul').evaluate((e) => e.scrollWidth - e.clientWidth),
      ).toBeLessThanOrEqual(1);
    }
  }
});
