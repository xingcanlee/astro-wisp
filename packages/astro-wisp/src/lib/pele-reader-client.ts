// Keep the original in the DOM for print, the lightbox and no-script fallback.
export function initDiagramReaders() {
  for (const figure of document.querySelectorAll<HTMLElement>('.wisp-pele[data-pele-min]')) {
    const reader = figure.querySelector<HTMLElement>(':scope > .wisp-pele-reader');
    const buttons = figure.querySelectorAll<HTMLButtonElement>(
      ':scope > .wisp-pele-options > button',
    );
    if (!reader || buttons.length !== 2) continue;
    let original = false;
    const update = () => {
      const width = figure.clientWidth - 6; // two 1px borders and 2px padding on each side
      if (
        width <= 0 ||
        width >= Number(figure.dataset.peleMin) ||
        width < Number(reader.dataset.min) ||
        figure.clientWidth > 640
      ) {
        delete figure.dataset.view;
        return;
      }
      figure.dataset.view = original ? 'original' : 'reader';
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(original === (i === 1))));
    };
    buttons.forEach((b, i) =>
      b.addEventListener('click', () => {
        original = i === 1;
        update();
      }),
    );
    new ResizeObserver(update).observe(figure);
    update();
  }
}
