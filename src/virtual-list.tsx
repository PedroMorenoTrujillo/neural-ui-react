'use client';
import {
  useMemo,
  useState,
  useRef,
  useEffect,
  type ReactNode,
  type Key,
} from 'react';
export function VirtualList<T>({
  items,
  rowHeight,
  getRowHeight,
  height,
  label,
  renderItem,
  getKey,
  emptyLabel,
  overscan = 2,
  onRangeChange,
}: {
  items: readonly T[];
  rowHeight: number;
  /** Optional per-item size in CSS pixels. Memoize for large lists. */
  getRowHeight?: (item: T, index: number) => number;
  height: number;
  label: string;
  renderItem: (item: T, index: number) => ReactNode;
  getKey: (item: T) => Key;
  emptyLabel?: ReactNode;
  overscan?: number;
  onRangeChange?: (range: { start: number; end: number }) => void;
}) {
  const [top, set] = useState(0);
  const size = Number.isFinite(rowHeight) ? Math.max(1, rowHeight) : 1;
  const buffer = Number.isFinite(overscan)
    ? Math.max(0, Math.floor(overscan))
    : 2;
  const offsets = useMemo(() => {
    if (!getRowHeight) return;
    const values = [0];
    items.forEach((item, index) => {
      const px = getRowHeight(item, index);
      values.push(values[index]! + (Number.isFinite(px) && px > 0 ? px : size));
    });
    return values;
  }, [getRowHeight, items, size]);
  const offset = (index: number) => (offsets ? offsets[index]! : index * size);
  const total = offset(items.length);
  const y = Math.max(0, Math.min(top, total - height));
  // The range is half-open. A boundary at the bottom excludes the next row.
  function rowAt(px: number) {
    if (!offsets) return Math.min(items.length, Math.floor(px / size));
    let lo = 0,
      hi = items.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (offsets[mid + 1]! <= px) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  const first = rowAt(y);
  const boundary = rowAt(y + height);
  const last = Math.min(
    items.length,
    boundary + Number(offset(boundary) < y + height),
  );
  const start = Math.max(0, first - buffer);
  const end = Math.min(items.length, last + buffer);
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
        // The virtual spacers already preserve the offset when rows are replaced.
        style={{ height, overflow: 'auto', overflowAnchor: 'none', padding: 0, width: '100%' }}
        onScroll={(e) => set(e.currentTarget.scrollTop)}
      >
        {!items.length && emptyLabel != null ? (
          <div className="neu-virtual-list__empty">{emptyLabel}</div>
        ) : (
          <div role="list">
            <div
              aria-hidden="true"
              className="neu-virtual-list__spacer"
              style={{ height: offset(start) }}
            />
            {items.slice(start, end).map((item, i) => (
              <div
                key={getKey(item)}
                role="listitem"
                className="neu-virtual-list__item"
                aria-posinset={start + i + 1}
                aria-setsize={items.length}
                style={{
                  height: offset(start + i + 1) - offset(start + i),
                  overflow: 'hidden',
                }}
              >
                {renderItem(item, start + i)}
              </div>
            ))}
            <div
              aria-hidden="true"
              className="neu-virtual-list__spacer"
              style={{ height: total - offset(end) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
