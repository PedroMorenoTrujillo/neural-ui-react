'use client';
import { useCallback } from 'react';

export interface ScrollAnimationOptions {
  enterClass?: string;
  leaveClass?: string;
  once?: boolean;
  disabled?: boolean;
  root?: Element | null;
  rootMargin?: string;
  threshold?: number;
}
/** Attach this callback ref to the element whose visibility controls the animation. */
export function useAnimateOnScroll({
  enterClass,
  leaveClass,
  once = false,
  disabled = false,
  root = null,
  rootMargin = '0px',
  threshold = 0.5,
}: ScrollAnimationOptions = {}) {
  return useCallback(
    (element: HTMLElement | null) => {
      if (!element || disabled || typeof IntersectionObserver === 'undefined')
        return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const enter = enterClass?.split(/\s+/).filter(Boolean) ?? [];
      const leave = leaveClass?.split(/\s+/).filter(Boolean) ?? [];
      const node = element;
      let animation: Animation | undefined;
      let visible = false;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const next =
              entry.isIntersecting && entry.intersectionRatio >= threshold;
            if (visible === next || reduced.matches) continue;
            visible = next;
            element.classList.remove(...(visible ? leave : enter));
            element.classList.add(...(visible ? enter : leave));
            if (visible && !enter.length)
              animation = element.animate?.(
                [{ opacity: 0 }, { opacity: 1 }],
                180,
              );
            if (visible && once) {
              observer.disconnect();
              break;
            }
          }
        },
        { root, rootMargin, threshold },
      );
      function reset() {
        observer.disconnect();
        animation?.cancel();
        node.classList.remove(...enter, ...leave);
        visible = false;
      }
      function sync() {
        reset();
        if (!reduced.matches && element) observer.observe(element);
      }
      if (!reduced.matches) observer.observe(element);
      reduced.addEventListener('change', sync);
      return () => {
        reset();
        reduced.removeEventListener('change', sync);
      };
    },
    [enterClass, leaveClass, once, disabled, root, rootMargin, threshold],
  );
}
