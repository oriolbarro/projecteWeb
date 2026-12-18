// Cursor rodó que inverteix els colors del que té a sota (mix-blend-mode: difference).
// Només amb ratolí o trackpad; en pantalles tàctils es queda el comportament normal.
(() => {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  document.documentElement.classList.add('has-cursor');

  const INTERACTIVE = 'a, button, [role="button"], label, select, summary, .filter-chip, .route-card, .gate-enter, .orb, canvas';
  const TEXT = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]), textarea, [contenteditable="true"]';
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, shown = false, raf = 0;

  function frame() {
    const k = reduce ? 1 : .32;
    cx += (x - cx) * k; cy += (y - cy) * k;
    dot.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > .1 ? requestAnimationFrame(frame) : 0;
  }
  function move(e) {
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; cx = x; cy = y; dot.classList.add('is-visible'); }
    const t = e.target instanceof Element ? e.target : null;
    const onText = !!t?.closest(TEXT);
    dot.classList.toggle('is-text', onText);
    dot.classList.toggle('is-link', !onText && !!t?.closest(INTERACTIVE) && !t.closest('.maplibregl-canvas, .route-map canvas'));
    if (!raf) raf = requestAnimationFrame(frame);
  }
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', () => dot.classList.add('is-down'));
  addEventListener('pointerup', () => dot.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => { shown = false; dot.classList.remove('is-visible'); });
  addEventListener('blur', () => { shown = false; dot.classList.remove('is-visible'); });
})();
