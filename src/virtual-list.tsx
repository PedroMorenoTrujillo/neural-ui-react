'use client';
import { useState, useRef, useEffect, type ReactNode, type Key } from 'react';
export function VirtualList<T>({
  items,
  rowHeight,
  height,
  label,
  renderItem,
  getKey,
  emptyLabel,
  overscan = 3,
  onRangeChange,
}: {
  items: readonly T[];
  rowHeight: number;
  height: number;
  label: string;
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => Key;
  emptyLabel?: ReactNode;
  overscan?: number;
  onRangeChange?: (range: { start: number; end: number }) => void;
}) {
  const [top, set] = useState(0),
    size = Math.max(1, rowHeight),
    start = Math.max(
      0,
      Math.floor(
        Math.min(top, Math.max(0, items.length * size - height)) / size,
      ) - Math.max(0, Math.floor(overscan)),
    ),
    end = Math.min(
      items.length,
      start +
        Math.ceil(height / size) +
        Math.max(0, Math.floor(overscan)) * 2 +
        1,
    );
  const first = Math.min(items.length, Math.floor(Math.max(0, top) / size)),
    last = Math.min(items.length, Math.ceil((top + height) / size));
  const previous = useRef<string>('');
  useEffect(() => {
    const key = first + ':' + last;
    if (onRangeChange && previous.current !== key) {
      previous.current = key;
      onRangeChange({ start: first, end: last });
    }
  }, [first, last, onRangeChange]);
  return (
    <div className="neu-virtual-list">
      <div
        tabIndex={0}
        role="region"
        aria-label={label}
        className="neu-virtual-list__viewport"
        style={{ height, overflow: 'auto', padding: 0, width: '100%' }}
        onScroll={(e) => set(e.currentTarget.scrollTop)}
      >
        {!items.length && emptyLabel != null ? (
          <div className="neu-virtual-list__empty">{emptyLabel}</div>
        ) : (
          <div role="list">
            <div
              aria-hidden="true"
              className="neu-virtual-list__spacer"
              style={{ height: start * size }}
            />
            {items.slice(start, end).map((item, i) => (
              <div
                key={getKey(item)}
                role="listitem"
                className="neu-virtual-list__item"
                aria-posinset={start + i + 1}
                aria-setsize={items.length}
                style={{
                  height: size,
                  overflow: 'hidden',
                }}
              >
                {renderItem(item, start + i)}
              </div>
            ))}
            <div
              aria-hidden="true"
              className="neu-virtual-list__spacer"
              style={{ height: Math.max(0, items.length - end) * size }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
