import type { KeyboardEvent, PointerEvent } from 'react';

/** Spread on a button. The decorative wave does not handle activation or change focus. */
export function ripple({
  disabled = false,
  duration = 450,
}: { disabled?: boolean; duration?: number } = {}) {
  function show(button: HTMLElement, x?: number, y?: number) {
    if (
      disabled ||
      duration <= 0 ||
      !Number.isFinite(duration) ||
      !button.animate ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      button.matches(':disabled,[aria-disabled="true"]')
    )
      return;
    const rect = button.getBoundingClientRect();
    const cx = x === undefined ? rect.width / 2 : x - rect.left;
    const cy = y === undefined ? rect.height / 2 : y - rect.top;
    const layer = document.createElement('span');
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, {
      position: 'absolute',
      inset: '0',
      pointerEvents: 'none',
      background: 'currentColor',
      borderRadius: 'inherit',
    });
    button.append(layer);
    const center = ' at ' + cx + 'px ' + cy + 'px)';
    const radius = Math.hypot(rect.width, rect.height);
    const wave = layer.animate(
      [
        { clipPath: 'circle(0px' + center, opacity: 0.22 },
        { clipPath: 'circle(' + radius + 'px' + center, opacity: 0 },
      ],
      { duration, easing: 'ease-out' },
    );
    wave.finished.then(
      () => layer.remove(),
      () => layer.remove(),
    );
  }
  return {
    style: { position: 'relative' as const },
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.isPrimary && event.button === 0)
        show(event.currentTarget, event.clientX, event.clientY);
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (!event.repeat && (event.key === 'Enter' || event.key === ' '))
        show(event.currentTarget);
    },
  };
}
