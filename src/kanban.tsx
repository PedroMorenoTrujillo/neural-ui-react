'use client';
import { useState, useId, useRef, useEffect, type CSSProperties } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
import { Icon } from './icons.js';
export type TaskCard = {
  id: string;
  title: string;
  column: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  tags?: readonly string[];
  assignee?: string;
  description?: string;
};
export type KanbanProps = State<readonly TaskCard[]> & {
  columns: readonly string[];
  moveLabel?: string;
  emptyLabel?: string;
  columnWidth?: number;
  showSelect?: boolean;
  limits?: Readonly<Record<string, number>>;
  colors?: Readonly<Record<string, string>>;
};
export function Kanban({
  columns,
  moveLabel = 'Move',
  emptyLabel = 'No cards',
  columnWidth = 240,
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
  return (
    <div
      className="neu-kanban"
      style={
        { '--neu-kanban-column-width': columnWidth + 'px' } as CSSProperties
      }
    >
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
                <span className="neu-kanban__count">{list.length}</span>
                {limit !== undefined && (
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
                    {c.assignee && (
                      <div className="neu-kanban__footer">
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
                      <Icon name="move" />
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
