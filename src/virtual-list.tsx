'use client';
import { useState, type ReactNode, type Key } from 'react';
export function VirtualList<T>({
  items,
  rowHeight,
  height,
  label,
  renderItem,
  getKey,
  overscan = 3,
}: {
  items: readonly T[];
  rowHeight: number;
  height: number;
  label: string;
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => Key;
  overscan?: number;
}) {
  const [top, set] = useState(0),
    size = Math.max(1, rowHeight),
    start = Math.max(
      0,
      Math.floor(
        Math.min(top, Math.max(0, items.length * size - height)) / size,
      ) - overscan,
    ),
    end = start + Math.ceil(height / size) + overscan * 2 + 1;
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className="neu-virtual-list__viewport"
      style={{ height, overflow: 'auto', padding: 0, width: '100%' }}
      onScroll={(e) => set(e.currentTarget.scrollTop)}
    >
      <div
        role="list"
        style={{ height: items.length * size, position: 'relative' }}
      >
        {items.slice(start, end).map((item, i) => (
          <div
            key={getKey(item)}
            role="listitem"
            className="neu-virtual-list__item"
            aria-posinset={start + i + 1}
            aria-setsize={items.length}
            style={{
              position: 'absolute',
              insetInline: 0,
              top: (start + i) * size,
              height: size,
              overflow: 'hidden',
            }}
          >
            {renderItem(item, start + i)}
          </div>
        ))}
      </div>
    </div>
  );
}
