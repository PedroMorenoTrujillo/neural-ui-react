'use client';
import { useRef, useState, useLayoutEffect } from 'react';
// Only opt into windowing for rows of uniform height.
export function useTableWindow(count: number, height?: number) {
  const element = useRef<HTMLDivElement>(null);
  const [firstRow, offset] = useState(0);
  const size = height && height > 0 && Number.isFinite(height) ? height : 0;
  const start = size ? Math.max(0, Math.min(count - 8, firstRow) - 4) : 0;
  const end = size ? Math.min(count, start + 16) : count;
  function jump(index: number) {
    const el = element.current;
    if (!el || !size) return;
    const top = index * size;
    const header =
      el.querySelector('thead')?.getBoundingClientRect().height ?? 0;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + size + header > el.scrollTop + el.clientHeight)
      el.scrollTop = top + size + header - el.clientHeight;
    offset(size ? Math.floor(el.scrollTop / size) : 0);
  }
  useLayoutEffect(() => {
    const el = element.current;
    if (el) offset(size ? Math.floor(el.scrollTop / size) : 0);
  }, [count, size]);
  return {
    start,
    end,
    jump,
    viewport: size
      ? {
          ref: element,
          style: { maxHeight: size * 8 },
          onScroll: () =>
            offset(Math.floor((element.current?.scrollTop ?? 0) / size)),
        }
      : {},
    style: size ? { height: size } : undefined,
    spacer: (position: 'before' | 'after', className: string, span: number) => {
      const blockSize = (position === 'before' ? start : count - end) * size;
      return blockSize > 0 ? (
        <tr
          role="presentation"
          aria-hidden="true"
          className={className}
          data-virtual-spacer={position}
        >
          <td
            role="presentation"
            style={{ blockSize, padding: 0, border: 0 }}
            colSpan={span}
          />
        </tr>
      ) : null;
    },
  };
}
