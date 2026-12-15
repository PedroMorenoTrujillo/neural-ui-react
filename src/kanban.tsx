'use client';
import { useState, useId, useRef, useEffect, type CSSProperties } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type TaskCard = {
  id: string;
  title: string;
  column: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  tags?: readonly string[];
  assignee?: string;
  description?: string;
  meta?: string;
  dueDate?: string;
};
export type KanbanProps = State<readonly TaskCard[]> & {
  columns: readonly string[];
  moveLabel?: string;
  instructions?: string;
  invalidLabel?: string;
  emptyLabel?: string;
  columnWidth?: number;
  showCounts?: boolean;
  showWipLimit?: boolean;
  showSelect?: boolean;
  limits?: Readonly<Record<string, number>>;
  colors?: Readonly<Record<string, string>>;
};
export function Kanban({
  columns,
  moveLabel = 'Move',
  instructions = 'Use Move to choose a destination column.',
  invalidLabel = 'Invalid board',
  emptyLabel = 'No cards',
  columnWidth = 240,
  showCounts = true,
  showWipLimit = true,
  showSelect = false,
  limits = {},
  colors = {},
  ...state
}: KanbanProps) {
  const uid = useId();
  const [cards, set] = useValue<readonly TaskCard[]>(state, []);
  const [moving, begin] = useState<string>(),
    restore = useRef<string | null>(null),
    buttons = useRef(new Map<string, HTMLButtonElement>());
  useEffect(() => {
    if (restore.current) {
      buttons.current.get(restore.current)?.focus();
      restore.current = null;
    }
  }, [moving, cards]);
  function stop(id: string) {
    restore.current = id;
    begin(undefined);
  }
  function move(id: string, column: string) {
    const card = cards.find((x) => x.id === id);
    if (!card || column === card.column || !columns.includes(column)) return;
    set(cards.map((x) => (x === card ? { ...x, column } : x)));
  }
  const names = new Set(columns),
    ids = new Set<string>();
  const invalid = cards.find((card) => {
    if (!names.has(card.column) || ids.has(card.id)) return true;
    ids.add(card.id);
    return false;
  });
  if (invalid || names.size !== columns.length)
    return (
      <p className="neu-kanban__diagnostic" role="alert">
        {invalidLabel} {invalid?.id}
      </p>
    );
  return (
    <div
      role="group"
      aria-describedby={uid}
      className="neu-kanban"
      style={
        { '--neu-kanban-column-width': columnWidth + 'px' } as CSSProperties
      }
    >
      <p id={uid} className="neu-kanban__sr-only">
        {instructions}
      </p>
      {columns.map((col) => {
        const list = cards.filter((c) => c.column === col),
          limit = limits[col];
        return (
          <section
            className="neu-kanban__column"
            aria-label={col}
            key={col}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(e.dataTransfer.getData('application/x-neu-card'), col);
            }}
          >
            <header className="neu-kanban__column-header">
              <div className="neu-kanban__column-title">
                <span
                  className="neu-kanban__column-accent"
                  style={{ backgroundColor: colors[col] }}
                />
                <strong className="neu-kanban__column-name">{col}</strong>
              </div>
              <div className="neu-kanban__column-meta">
                {showCounts && (
                  <span className="neu-kanban__count">{list.length}</span>
                )}
                {showWipLimit && limit !== undefined && (
                  <span
                    className={
                      'neu-kanban__wip' +
                      (list.length > limit ? ' neu-kanban__wip--alert' : '')
                    }
                  >
                    {list.length}/{limit}
                  </span>
                )}
              </div>
            </header>
            <div className="neu-kanban__list">
              {!list.length && (
                <p className="neu-kanban__empty">{emptyLabel}</p>
              )}
              {list.map((c) => (
                <div
                  key={c.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData('application/x-neu-card', c.id)
                  }
                  className="neu-kanban__card-shell"
                >
                  <article
                    className="neu-kanban__card"
                    data-neu-kanban-card-id={c.id}
                  >
                    <div className="neu-kanban__card-header">
                      {c.priority && (
                        <span
                          className={
                            'neu-kanban__priority neu-kanban__priority--' +
                            c.priority
                          }
                        >
                          {c.priority}
                        </span>
                      )}
                      <strong className="neu-kanban__title">{c.title}</strong>
                    </div>
                    {c.description && (
                      <p className="neu-kanban__description">{c.description}</p>
                    )}
                    {c.tags?.length ? (
                      <div className="neu-kanban__tags">
                        {c.tags.map((t) => (
                          <span className="neu-kanban__tag" key={t}>
                            {t}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {(c.assignee || c.meta || c.dueDate) && (
                      <div className="neu-kanban__footer">
                        {c.assignee && (
                          <div className="neu-kanban__assignee">
                            <span
                              className="neu-kanban__avatar"
                              aria-hidden="true"
                            >
                              {c.assignee.slice(0, 2).toUpperCase()}
                            </span>
                            <span className="neu-kanban__assignee-name">
                              {c.assignee}
                            </span>
                          </div>
                        )}
                        {(c.meta || c.dueDate) && (
                          <span className="neu-kanban__meta-value">
                            {c.meta || c.dueDate}
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                  <div
                    className="neu-kanban__move-controls"
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        stop(c.id);
                      }
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget))
                        begin(undefined);
                    }}
                  >
                    <button
                      type="button"
                      className="neu-kanban__move-trigger"
                      ref={(el) => {
                        if (el) buttons.current.set(c.id, el);
                        else buttons.current.delete(c.id);
                      }}
                      aria-label={moveLabel + ' ' + c.title}
                      aria-expanded={moving === c.id}
                      aria-controls={
                        moving === c.id
                          ? uid + '-' + encodeURIComponent(c.id)
                          : undefined
                      }
                      onClick={() => begin(moving === c.id ? undefined : c.id)}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m8 4-4 4 4 4M4 8h12m0 4 4 4-4 4M20 16H8" />
                      </svg>
                      {moveLabel}
                    </button>
                    {moving === c.id && (
                      <div
                        className="neu-kanban__move-actions"
                        role="group"
                        id={uid + '-' + encodeURIComponent(c.id)}
                        aria-label={moveLabel + ' ' + c.title}
                      >
                        {columns
                          .filter((s) => s !== col)
                          .map((s) => (
                            <button
                              type="button"
                              key={s}
                              className="neu-kanban__destination"
                              onClick={() => {
                                stop(c.id);
                                move(c.id, s);
                              }}
                            >
                              {s}
                            </button>
                          ))}
                      </div>
                    )}
                    {showSelect && (
                      <select
                        aria-label={c.title}
                        className="neu-control"
                        value={col}
                        onChange={(e) => {
                          stop(c.id);
                          move(c.id, e.target.value);
                        }}
                      >
                        {columns.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
