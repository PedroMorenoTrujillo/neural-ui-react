'use client';
import {
  useState,
  useId,
  useRef,
  useEffect,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { Icon } from './icons.js';
import { useListDrag } from './list-touch-drag.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type TaskCard = {
  id: string;
  title: string;
  column: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  tags?: readonly string[];
  assignee?: string;
  disabled?: boolean;
  description?: string;
  meta?: string;
  dueDate?: string;
};
export type KanbanMove = {
  action: 'target' | 'cancel' | 'request';
  card: TaskCard;
  column: string;
  position: number;
};
function describeMove({ action, card, column, position }: KanbanMove) {
  if (action === 'cancel') return 'Move cancelled for ' + card.title;
  return (
    (action === 'target' ? 'Destination for ' : 'Move requested for ') +
    card.title +
    ', ' +
    column +
    ', position ' +
    position
  );
}
export type KanbanProps = State<readonly TaskCard[]> & {
  columns: readonly string[];
  moveLabel?: string;
  up?: string;
  down?: string;
  instructions?: string;
  moveAnnouncement?: (move: KanbanMove) => string;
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
  up = 'Move up',
  down = 'Move down',
  instructions = 'Press Space or Enter to start moving a card. Use arrows, Home or End to choose a position. Press Space or Enter to confirm or Escape to cancel.',
  moveAnnouncement = describeMove,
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
  const targets = useRef(new Map<string, HTMLElement>());
  const restoreCard = useRef<string | null>(null);
  const [target, setTarget] = useState<{
    id: string;
    column: string;
    index: number;
  }>();
  const [message, announce] = useState('');
  useEffect(() => {
    if (restoreCard.current !== null) {
      targets.current.get(restoreCard.current)?.focus();
      restoreCard.current = null;
    }
  }, [target, cards]);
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
  // Positions refer to the destination after removing the moving card.
  function place(card: TaskCard, column: string, offset: number) {
    const others = cards.filter(
      (item) => item !== card && item.column === column,
    );
    const next = cards.filter((item) => item !== card);
    const before = others[offset],
      last = others.at(-1);
    const insertion = before
      ? next.indexOf(before)
      : last
        ? next.indexOf(last) + 1
        : next.length;
    next.splice(insertion, 0, { ...card, column });
    set(next);
  }
  const board = useRef<HTMLDivElement>(null);
  const drag = useListDrag<string>(true, (id, hit, y) => {
    const section = hit.closest('.neu-kanban__column');
    if (!board.current || section?.parentElement !== board.current) return;
    const column = section.getAttribute('aria-label');
    const card = cards.find((c) => c.id === id);
    if (!card || card.disabled || column === null || !columns.includes(column))
      return;
    const list = section.querySelector('.neu-kanban__list');
    if (!list) return;
    const items = cards.filter((c) => c.column === column);
    const from = items.indexOf(card);
    const others = items.filter((c) => c !== card);
    const over = hit.closest('.neu-kanban__card-shell');
    let offset = others.length;
    for (let i = 0; i < others.length; i++) {
      const row = targets.current.get(others[i]!.id)?.parentElement;
      if (!row) return;
      if (from >= 0 && row === over) {
        offset = i >= from ? i + 1 : i;
        break;
      }
      const box = row.getBoundingClientRect();
      if (y < box.top + box.height / 2) {
        offset = i;
        break;
      }
    }
    if (from === offset) return;
    const anchor = others[offset] ?? others.at(-1);
    return {
      element: anchor ? targets.current.get(anchor.id)!.parentElement! : list,
      edge: !anchor ? 'empty' : others[offset] ? 'before' : 'after',
      commit: () => {
        setTarget(undefined);
        begin(undefined);
        announce(
          moveAnnouncement({
            action: 'request',
            card,
            column,
            position: offset + 1,
          }),
        );
        place(card, column, offset);
      },
    };
  });
  function move(id: string, column: string) {
    const card = cards.find((x) => x.id === id);
    if (
      !card ||
      card.disabled ||
      column === card.column ||
      !columns.includes(column)
    )
      return;
    set(cards.map((x) => (x === card ? { ...x, column } : x)));
  }
  function handleKey(
    event: KeyboardEvent<HTMLElement>,
    card: TaskCard,
    index: number,
  ) {
    const { key } = event;
    const activate = key === ' ' || key === 'Enter';
    const current = target?.id === card.id ? target : undefined;
    if (
      card.disabled ||
      (!activate &&
        (!current ||
          ![
            'ArrowLeft',
            'ArrowRight',
            'ArrowUp',
            'ArrowDown',
            'Home',
            'End',
            'Escape',
          ].includes(key)))
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (activate && event.repeat) return;
    const id = card.id;
    let column = current?.column ?? card.column;
    if (!columns.includes(column)) column = card.column;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
      const delta = (key === 'ArrowRight') !== rtl ? 1 : -1;
      column = columns[columns.indexOf(column) + delta] ?? column;
    }
    const others = cards.filter(
      (item) => item !== card && item.column === column,
    );
    const step = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
    const offset =
      key === 'Home'
        ? 0
        : key === 'End'
          ? others.length
          : Math.max(
              0,
              Math.min(others.length, (current?.index ?? index) + step),
            );
    const action =
      key === 'Escape' ? 'cancel' : activate && current ? 'request' : 'target';
    announce(moveAnnouncement({ action, card, column, position: offset + 1 }));
    if (action === 'target') {
      setTarget({ id, column, index: offset });
      return;
    }
    setTarget(undefined);
    if (action === 'cancel' || (card.column === column && index === offset))
      return;
    restoreCard.current = id;
    place(card, column, offset);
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
      ref={board}
      {...drag.target}
      style={
        { '--neu-kanban-column-width': columnWidth + 'px' } as CSSProperties
      }
    >
      <p id={uid} className="neu-kanban__sr-only">
        {instructions}
      </p>
      <p className="neu-kanban__sr-only" aria-live="polite" aria-atomic="true">
        {message}
      </p>
      {columns.map((col) => {
        const list = cards.filter((c) => c.column === col),
          limit = limits[col];
        return (
          <section className="neu-kanban__column" aria-label={col} key={col}>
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
              {list.map((c, index) => (
                <div key={c.id} className="neu-kanban__card-shell">
                  <article
                    className="neu-kanban__card"
                    {...drag.source(c.id, c.title, !!c.disabled)}
                    data-neu-kanban-card-id={c.id}
                    role="button"
                    tabIndex={0}
                    aria-disabled={c.disabled || undefined}
                    aria-pressed={target?.id === c.id}
                    aria-description={
                      col +
                      ', ' +
                      (index + 1) +
                      '/' +
                      list.length +
                      '. ' +
                      instructions
                    }
                    aria-keyshortcuts="Enter Space ArrowUp ArrowDown ArrowLeft ArrowRight Home End Escape"
                    ref={(node) => {
                      if (node) targets.current.set(c.id, node);
                      else targets.current.delete(c.id);
                    }}
                    onClick={() => {
                      if (!c.disabled) {
                        setTarget(undefined);
                        begin(moving === c.id ? undefined : c.id);
                        buttons.current.get(c.id)?.focus();
                      }
                    }}
                    onBlur={() => {
                      if (target?.id === c.id) setTarget(undefined);
                    }}
                    onKeyDown={(event) => handleKey(event, c, index)}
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
                      disabled={c.disabled}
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
                        {[-1, 1].map((delta) => {
                          const offset = index + delta;
                          const label = delta < 0 ? up : down;
                          return (
                            <button
                              key={delta}
                              type="button"
                              disabled={
                                c.disabled ||
                                offset < 0 ||
                                offset >= list.length
                              }
                              aria-label={label + ' ' + c.title}
                              title={label}
                              onClick={() => {
                                stop(c.id);
                                announce(
                                  moveAnnouncement({
                                    action: 'request',
                                    card: c,
                                    column: col,
                                    position: offset + 1,
                                  }),
                                );
                                place(c, col, offset);
                              }}
                            >
                              <Icon
                                name={delta < 0 ? 'move-up' : 'move-down'}
                              />
                            </button>
                          );
                        })}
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
                        disabled={c.disabled}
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
