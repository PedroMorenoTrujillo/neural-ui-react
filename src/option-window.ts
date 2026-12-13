'use client';
import { useLayoutEffect, useRef, useState } from 'react';

// Keep the active descendant mounted when a pointer scrolls the viewport.
export function useOptionWindow<T extends HTMLElement>(
  enabled: boolean,
  count: number,
  active: number,
  page = 6,
  height = 40,
) {
  const view = useRef<T>(null);
  const [firstRow, setFirstRow] = useState(0);
  const overscan = 3;
  const start = enabled
    ? Math.max(0, Math.min(count - page, firstRow) - overscan)
    : 0;
  const end = enabled ? Math.min(count, start + page + 2 * overscan) : count;
  useLayoutEffect(() => {
    const el = view.current;
    if (!enabled || !el) return;
    const padding = parseFloat(getComputedStyle(el).paddingTop) || 0;
    const top = active * height + padding;
    if (active < 0) el.scrollTop = 0;
    else if (top < el.scrollTop) el.scrollTop = top;
    else if (top + height > el.scrollTop + el.clientHeight)
      el.scrollTop = top + height - el.clientHeight;
    setFirstRow(Math.floor(el.scrollTop / height));
  }, [active, count, enabled, height, page]);
  const rows = Array.from(
    { length: Math.max(0, end - start) },
    (_, i) => start + i,
  );
  const pinned =
    enabled &&
    active >= 0 &&
    active < count &&
    (active < start || active >= end);
  if (pinned) rows.push(active);
  return {
    rows,
    top: start * height,
    bottom: (count - end) * height,
    viewport: enabled
      ? {
          ref: view,
          style: { maxHeight: height * page, position: 'relative' as const },
          onScroll: () =>
            setFirstRow(Math.floor((view.current?.scrollTop ?? 0) / height)),
        }
      : {},
    style: (i: number): React.CSSProperties | undefined =>
      !enabled
        ? undefined
        : {
            height,
            minHeight: height,
            boxSizing: 'border-box',
            overflow: 'hidden',
            ...(pinned && i === active
              ? { position: 'absolute', top: i * height, insetInline: 0 }
              : {}),
          },
  };
}
