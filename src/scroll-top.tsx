'use client';
import { useEffect, useState, type RefObject } from 'react';
import { Button } from './button.js';
export function ScrollTop({
  label,
  target,
  container,
  threshold = 0,
  behavior = 'smooth',
  disabled = false,
  onReturn,
}: {
  label: string;
  target?: string;
  container?: RefObject<HTMLElement | null>;
  threshold?: number;
  behavior?: ScrollBehavior;
  disabled?: boolean;
  onReturn?: () => void;
}) {
  const [visible, show] = useState(threshold <= 0);
  useEffect(() => {
    const node = container?.current;
    const scroll = node ?? window;
    const update = () => show((node?.scrollTop ?? window.scrollY) >= threshold);
    update();
    scroll.addEventListener('scroll', update, { passive: true });
    return () => scroll.removeEventListener('scroll', update);
  }, [threshold, container]);
  if (!visible) return null;
  return (
    <Button
      className="neu-scroll-top"
      disabled={disabled}
      onClick={() => {
        const anchor = target ? document.getElementById(target) : null;
        const motion = matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : behavior;
        const host = container?.current;
        if (anchor) anchor.scrollIntoView({ block: 'start', behavior: motion });
        else (host ?? window).scrollTo({ top: 0, behavior: motion });
        const next =
          anchor ?? host ?? document.querySelector<HTMLElement>('main');
        if (next) {
          const temporary = !next.hasAttribute('tabindex') && next.tabIndex < 0;
          if (temporary) next.tabIndex = -1;
          next.focus({ preventScroll: true });
          if (temporary) next.removeAttribute('tabindex');
        }
        onReturn?.();
      }}
    >
      <span aria-hidden="true">↑</span>
      {label}
    </Button>
  );
}
