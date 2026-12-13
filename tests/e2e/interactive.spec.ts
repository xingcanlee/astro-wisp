import { test, expect } from '@playwright/test';

const URL = '/posts/matrix-multiplication/';

test('MatMul hydrate，键盘 → 前进，caption 的 aria-live 文本变化', async ({ page }) => {
  await page.goto(URL);
  const figure = page.locator('.wisp-interactive').first();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure).toBeVisible();
  await expect(figure.locator('xpath=ancestor::astro-island')).not.toHaveAttribute('ssr', '');
  const caption = figure.locator('.wisp-canvas-caption');
  await expect(caption).toHaveAttribute('aria-live', 'polite');
  const before = await caption.textContent();
  await figure.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => caption.textContent()).not.toBe(before);
  const val = figure.locator('.wisp-slider__val');
  await expect(val).toHaveText(/^2 \//);
  await page.keyboard.press('ArrowLeft');
  await expect(val).toHaveText(/^1 \//);
});

test('全屏 dialog 保持步骤状态，Esc 关闭后焦点返回触发按钮', async ({ page }) => {
  await page.goto(URL);
  const figure = page.locator('.wisp-interactive').first();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure.locator('xpath=ancestor::astro-island')).not.toHaveAttribute('ssr', '');

  await figure.getByRole('button', { name: '下一步' }).click();
  await expect(figure.locator('.wisp-slider__val')).toHaveText('2 / 14');

  const expandBtn = figure.getByRole('button', { name: '全屏查看' });
  await expandBtn.click();

  const dialog = figure.locator('dialog.wisp-interactive__dialog[open]');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.wisp-slider__val')).toHaveText('2 / 14');

  const dialogBox = await dialog.boundingBox();
  const innerBox = await dialog.locator('.wisp-interactive__inner').boundingBox();
  const captionBox = await dialog.locator('.wisp-canvas-caption').boundingBox();
  expect(dialogBox).not.toBeNull();
  expect(innerBox).not.toBeNull();
  expect(captionBox).not.toBeNull();
  expect(Math.abs((dialogBox?.height ?? 0) - (innerBox?.height ?? 0))).toBeLessThanOrEqual(4);
  expect(
    Math.abs(
      (captionBox?.y ?? 0) +
        (captionBox?.height ?? 0) -
        ((dialogBox?.y ?? 0) + (dialogBox?.height ?? 0)),
    ),
  ).toBeLessThanOrEqual(4);
  const stageOverflow = await dialog
    .locator('.wisp-canvas-stage')
    .evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(stageOverflow).toBeLessThanOrEqual(2);

  const stage = dialog.locator('.wisp-canvas-stage');
  const scale = () =>
    stage
      .locator('.wisp-svg-stage')
      .evaluate(
        (svg: SVGSVGElement) => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width,
      );
  await expect(stage).toHaveAttribute('data-scale', 'fit');
  expect(await stage.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await dialog.getByRole('button', { name: /原始大小/ }).click();
  expect(await scale()).toBeCloseTo(1, 1);
  await dialog.getByRole('button', { name: /放大到两倍/ }).click();
  expect(await scale()).toBeCloseTo(2, 1);
  await dialog.getByRole('button', { name: '适应窗口' }).click();
  expect(await stage.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await dialog.getByRole('button', { name: '下一步' }).click();
  await expect(dialog.locator('.wisp-slider__val')).toHaveText('3 / 14');

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(figure.locator('.wisp-slider__val')).toHaveText('3 / 14');
  await expect(figure.getByRole('button', { name: '全屏查看' })).toBeFocused();
});

test('滑块边界、模式切换与自动演示开关', async ({ page }) => {
  await page.goto(URL);
  const figure = page.locator('.wisp-interactive').first();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure.locator('xpath=ancestor::astro-island')).not.toHaveAttribute('ssr', '');

  const next = figure.getByRole('button', { name: '下一步' });
  const prev = figure.getByRole('button', { name: '上一步' });
  await expect(prev).toHaveAttribute('aria-disabled', 'true');
  await expect(prev).not.toHaveAttribute('disabled');

  const range = figure.locator('.wisp-slider__input');
  const reset = figure.locator('[aria-keyshortcuts="r"]');
  await expect(reset).toBeHidden();
  await expect(range).toHaveAttribute('max', '13');
  await range.fill('13');
  await expect(reset).toBeVisible();
  await expect(figure.locator('.wisp-slider__val')).toHaveText('14 / 14');
  await expect(next).toHaveAttribute('aria-disabled', 'true');

  const dotBtn = figure.getByRole('button', { name: '点积连线' });
  await dotBtn.click();
  await expect(dotBtn).toHaveAttribute('aria-pressed', 'true');

  const demo = figure.locator('.wisp-interactive__demo');
  const caption = figure.locator('.wisp-canvas-caption');
  await demo.click();
  await expect(demo).toHaveAttribute('aria-label', '停止演示');
  await expect(demo).toHaveAttribute('aria-pressed', 'true');
  await expect(caption).toHaveAttribute('aria-live', 'off');

  await demo.click();
  await expect(demo).toHaveAttribute('aria-label', '自动演示');
  await expect(demo).toHaveAttribute('aria-pressed', 'false');
  await expect(caption).toHaveAttribute('aria-live', 'polite');
});

test.describe('reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('保留自动演示与手动步进，仅关闭过渡动画', async ({ page }) => {
    await page.goto(URL);
    const figure = page.locator('.wisp-interactive').first();
    await figure.scrollIntoViewIfNeeded();
    await expect(figure.locator('xpath=ancestor::astro-island')).not.toHaveAttribute('ssr', '');
    const demo = figure.locator('.wisp-interactive__demo');
    const val = figure.locator('.wisp-slider__val');
    await figure.focus();
    await page.keyboard.press('End');
    await expect(demo).toBeEnabled();
    await expect(demo).toHaveAttribute('aria-label', '自动演示');
    await expect(val).toHaveText('14 / 14');
    await demo.click();
    await expect(demo).toHaveAttribute('aria-label', '停止演示');
    await expect(demo).toHaveAttribute('aria-pressed', 'true');
  });
});
