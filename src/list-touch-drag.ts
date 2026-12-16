'use client';
import {
  useLayoutEffect,
  useRef,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

type Drop = {
  element: Element;
  edge: 'before' | 'after' | 'empty';
  commit: () => void;
};

// Native HTML drag images are unreliable on touch screens. Keep the original
// row in the layout so filtering, hit testing and the scroll range stay stable.
function preview(row: HTMLElement) {
  const box = row.getBoundingClientRect();
  const copy = row.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  copy.querySelectorAll('[name]').forEach((el) => el.removeAttribute('name'));
  copy.classList.add('neu-list-drag-preview');
  copy.style.direction = getComputedStyle(row).direction;
  copy.style.width = box.width + 'px';
  copy.style.height = box.height + 'px';
  row.ownerDocument.body.append(copy);
  return copy;
}

// A stacked PickList may extend beyond the screen. Scroll its inner list
// first, then the surrounding page when the finger reaches the screen edge.
function scrollAtEdge(hit: Element | null, y: number) {
  const delta = (top: number, bottom: number) =>
    y < top + 36 ? -8 : y > bottom - 36 ? 8 : 0;
  const list = hit?.closest('.neu-pick-list__list');
  if (list) {
    const { top, bottom } = list.getBoundingClientRect();
    const before = list.scrollTop;
    list.scrollTop += delta(top, bottom);
    if (before !== list.scrollTop) return true;
  }
  const before = window.scrollY;
  const step = delta(
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0,
    window.innerHeight,
  );
  if (step) window.scrollBy({ top: step, behavior: 'instant' });
  return before !== window.scrollY;
}

// Use the same insertion point and marker for mouse, touch and pen.
export function useListDrag<T extends string | object>(
  enabled: boolean,
  resolve: (source: T, hit: Element, y: number) => Drop | undefined,
) {
  const startTouch = useListTouchDrag(enabled, resolve);
  const active = useRef<T | null>(null);
  const marker = useRef<Element | null>(null);

  function indicate(drop?: Drop) {
    if (marker.current !== drop?.element)
      marker.current?.removeAttribute('data-neu-drop');
    marker.current = drop?.element ?? null;
    if (drop) drop.element.setAttribute('data-neu-drop', drop.edge);
  }
  function finish() {
    active.current = null;
    indicate();
  }
  useLayoutEffect(() => finish, [enabled]);

  function destination(e: DragEvent) {
    if (enabled && active.current !== null && e.target instanceof Element)
      return resolve(active.current, e.target, e.clientY);
  }

  return {
    source(value: T, label: string, fixed: boolean) {
      if (!enabled || fixed) return { draggable: false };
      return {
        draggable: true,
        onPointerDown: (e: ReactPointerEvent<HTMLElement>) =>
          startTouch(e, value),
        onDragStart(e: DragEvent<HTMLElement>) {
          if (e.defaultPrevented) return;
          const row = e.currentTarget.parentElement!;
          const { left, top } = row.getBoundingClientRect();
          active.current = value;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', label);
          e.dataTransfer.setDragImage(row, e.clientX - left, e.clientY - top);
        },
        onDragEnd: finish,
      };
    },
    target: {
      onDragOver(e: DragEvent) {
        const drop = destination(e);
        indicate(drop);
        if (drop) e.preventDefault();
      },
      onDragLeave(e: DragEvent) {
        if (!(
          e.relatedTarget instanceof Node &&
          e.currentTarget.contains(e.relatedTarget)
        ))
          indicate();
      },
      onDrop(e: DragEvent) {
        const drop = destination(e);
        finish();
        if (!drop) return;
        e.preventDefault();
        drop.commit();
      },
    },
  };
}

function useListTouchDrag<T>(
  enabled: boolean,
  resolve: (source: T, hit: Element, y: number) => Drop | undefined,
) {
  const latest = useRef(resolve);
  const cancel = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    latest.current = resolve;
  });
  useLayoutEffect(() => () => cancel.current(), [enabled]);

  return (e: ReactPointerEvent<HTMLElement>, source: T) => {
    if (
      !enabled ||
      !e.isPrimary ||
      e.button !== 0 ||
      (e.pointerType !== 'touch' && e.pointerType !== 'pen')
    )
      return;
    // The grip starts immediately. On the option itself, leave quick taps
    // and swipes to the browser so selection and normal scrolling still work.
    const hold = e.currentTarget.matches('button, [role="button"]');
    if (!hold) e.preventDefault();
    cancel.current();
    const handle: HTMLElement = e.currentTarget;
    const row = handle.parentElement!;
    const doc = handle.ownerDocument;
    const { pointerId, clientX: startX, clientY: startY } = e;
    const box = row.getBoundingClientRect();
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let ghost: HTMLElement | undefined;
    let marker: Element | undefined;
    let frame = 0;
    let timer: number | undefined;
    let x = startX,
      y = startY;

    function lift() {
      ghost = preview(row);
      row.classList.add('neu-list-drag-source');
      frame = requestAnimationFrame(draw);
    }
    function destination() {
      const hit = doc.elementFromPoint(x, y);
      return hit ? latest.current(source, hit, y) : undefined;
    }
    function draw() {
      frame = 0;
      if (!ghost || !handle.isConnected) return stop();
      ghost.style.transform = `translate3d(${box.left + x - startX}px,${box.top + y - startY}px,0)`;
      const drop = destination();
      if (marker !== drop?.element) marker?.removeAttribute('data-neu-drop');
      marker = drop?.element;
      if (drop) marker?.setAttribute('data-neu-drop', drop.edge);
      if (scrollAtEdge(doc.elementFromPoint(x, y), y))
        frame = requestAnimationFrame(draw);
    }
    function stop() {
      controller.abort();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      marker?.removeAttribute('data-neu-drop');
      ghost?.remove();
      row.classList.remove('neu-list-drag-source');
      if (handle.hasPointerCapture(pointerId))
        handle.releasePointerCapture(pointerId);
      cancel.current = () => {};
    }
    handle.setPointerCapture(pointerId);
    cancel.current = stop;
    handle.addEventListener(
      'contextmenu',
      (event) => event.preventDefault(),
      options,
    );
    if (hold) {
      timer = window.setTimeout(lift, 350);
      const consume = (event: TouchEvent) => {
        if (ghost && event.cancelable) event.preventDefault();
      };
      handle.addEventListener('touchmove', consume, {
        ...options,
        passive: false,
      });
      handle.addEventListener('touchend', consume, {
        ...options,
        passive: false,
      });
    }
    handle.addEventListener(
      'dragstart',
      (event) => event.preventDefault(),
      options,
    );
    handle.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerId !== pointerId) return;
        x = event.clientX;
        y = event.clientY;
        if (!ghost) {
          if (Math.hypot(x - startX, y - startY) < 5) return;
          if (hold) return stop();
          lift();
        }
        if (!frame) frame = requestAnimationFrame(draw);
      },
      options,
    );
    handle.addEventListener(
      'pointerup',
      (event) => {
        if (event.pointerId !== pointerId) return;
        x = event.clientX;
        y = event.clientY;
        const drop = ghost && destination();
        stop();
        drop?.commit();
      },
      options,
    );
    for (const type of ['pointercancel', 'lostpointercapture'] as const)
      handle.addEventListener(
        type,
        (event) => {
          if (event.pointerId === pointerId) stop();
        },
        options,
      );
    window.addEventListener('blur', stop, options);
    doc.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') stop();
      },
      options,
    );
  };
}
