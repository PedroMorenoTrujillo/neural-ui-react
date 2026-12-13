'use client';
import { Children, useRef, useState, type ReactNode } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export function DashboardGrid({
  children,
  columns,
  widePanel,
  minWidth = 200,
  moveLabels,
  titles,
  ...state
}: State<readonly number[]> & {
  children: ReactNode;
  minWidth?: number;
  columns?: number;
  widePanel?: number;
  moveLabels?: readonly string[];
  titles?: readonly string[];
}) {
  const nodes = Children.toArray(children),
    all = nodes.map((_, i) => i);
  const [saved, set] = useValue<readonly number[]>(state, all),
    [draft, edit] = useState<readonly number[]>(),
    [dragging, drag] = useState<number | null>(null),
    grabbed = useRef<number | null>(null);
  const order = [...new Set([...(draft ?? saved), ...all])].filter((i) =>
    all.includes(i),
  );
  function move(from: number, to: number) {
    if (from === to || to < 0 || to >= order.length) return;
    const next = order.slice();
    next.splice(to, 0, next.splice(from, 1)[0]!);
    if (grabbed.current !== null) edit(next);
    else set(next);
  }
  function end(save: boolean) {
    if (save && draft) set(draft);
    grabbed.current = null;
    drag(null);
    edit(undefined);
  }
  return (
    <div
      className="neu-dg__grid"
      role={moveLabels ? 'list' : undefined}
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateColumns: columns
          ? 'repeat(' + Math.max(1, Math.floor(columns)) + ',minmax(0,1fr))'
          : 'repeat(auto-fit,minmax(min(100%,' + minWidth + 'px),1fr))',
      }}
    >
      {!moveLabels
        ? children
        : order.map((id, i) => (
            <div
              key={id}
              className="neu-dg__tile"
              role="listitem"
              style={{
                position: 'relative',
                minWidth: 0,
                overflowWrap: 'anywhere',
                gridColumn: id === widePanel ? '1/-1' : undefined,
              }}
              onDragOver={(e) => {
                if (grabbed.current !== null) e.preventDefault();
              }}
              onDrop={(e) => {
                const selected = grabbed.current;
                if (selected === null) return;
                e.preventDefault();
                const next = order.slice();
                next.splice(order.indexOf(selected), 1);
                next.splice(i, 0, selected);
                end(false);
                set(next);
              }}
            >
              {dragging === id && (
                <div
                  aria-hidden="true"
                  className="neu-dg__placeholder"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                  }}
                />
              )}
              <div
                className="neu-dg__preview"
                aria-hidden="true"
                style={{ position: 'fixed', left: -10000, top: 0 }}
              >
                {titles?.[id] ?? moveLabels[id] ?? id}
              </div>
              <button
                type="button"
                className="neu-dg__tile-handle"
                aria-label={
                  (moveLabels[id] ?? String(id + 1)) +
                  ' · ' +
                  (i + 1) +
                  '/' +
                  order.length
                }
                draggable
                onDragStart={(e) => {
                  const preview =
                    e.currentTarget.parentElement?.querySelector<HTMLElement>(
                      '.neu-dg__preview',
                    );
                  if (preview) e.dataTransfer.setDragImage(preview, 12, 12);
                  drag(id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(id));
                  grabbed.current = id;
                  edit(order);
                }}
                onDragEnd={() => end(false)}
                aria-pressed={draft !== undefined && grabbed.current === id}
                onClick={() => {
                  if (draft) end(true);
                  else {
                    grabbed.current = id;
                    edit(order);
                  }
                }}
                onBlur={() => {
                  if (grabbed.current === id) end(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    end(false);
                    return;
                  }
                  const rtl =
                    getComputedStyle(e.currentTarget).direction === 'rtl';
                  const delta: Record<string, number> = {
                    ArrowLeft: rtl ? 1 : -1,
                    ArrowRight: rtl ? -1 : 1,
                    ArrowUp: -1,
                    ArrowDown: 1,
                  };
                  const d = delta[e.key];
                  if (d) {
                    e.preventDefault();
                    move(i, i + d);
                  }
                }}
              >
                <span className="neu-dg__tile-title">
                  {titles?.[id] ?? moveLabels[id] ?? id + 1}
                </span>
                <span className="neu-dg__handle-icon" aria-hidden="true">
                  ⠿
                </span>
              </button>
              <div className="neu-dg__tile-content">
                <div className="neu-dg__tile-slot" data-slot-id={id}>
                  {nodes[id]}
                </div>
              </div>
            </div>
          ))}
    </div>
  );
}
