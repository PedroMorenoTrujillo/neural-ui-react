'use client';
import { useLayoutEffect, useRef } from 'react';

// Only animate the content. Keep controls, live regions and focus in place.
export function useSlideMotion(
  index: number,
  count: number,
  circular: boolean,
  vertical = false,
  selector?: string,
) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(index);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = index;
    const node = selector
      ? ref.current?.querySelector<HTMLElement>(selector)
      : ref.current;
    if (
      !node?.animate ||
      from === index ||
      count < 2 ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;

    const delta = index - from;
    const wraps = circular && count > 2 && Math.abs(delta) === count - 1;
    const rtl = !vertical && getComputedStyle(node).direction === 'rtl';
    const direction = Math.sign(delta) * (wraps ? -1 : 1) * (rtl ? -1 : 1);
    const offset = direction * 8 + '%';
    const animation = node.animate(
      [
        { opacity: 0.25, translate: vertical ? '0 ' + offset : offset + ' 0' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
    );
    return () => animation.cancel();
  }, [index, count, circular, vertical, selector]);
  return ref;
}
