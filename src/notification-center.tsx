'use client';
import { useState, useRef, useId, useEffect } from 'react';
import { Icon } from './icons.js';
import { StatusIcon } from './status-icon.js';
export type NotificationItem = {
  id: string;
  text: string;
  read: boolean;
  title?: string;
  icon?: import('react').ReactNode;
  timestamp?: string;
  tone?: 'success' | 'warning' | 'danger' | 'info';
};
export type NotificationCenterProps = {
  items: readonly NotificationItem[];
  label: string;
  onRead: (id: string) => void;
  onRemove?: (id: string) => void;
  onReadAll?: () => void;
  onClear?: () => void;
  emptyLabel?: string;
  readAllLabel?: string;
  removeLabel?: string;
  clearLabel?: string;
  unreadLabel?: string;
};
export function NotificationCenter({
  items,
  label,
  onRead,
  onRemove,
  onReadAll,
  onClear,
  emptyLabel = 'No notifications',
  readAllLabel = 'Mark all read',
  removeLabel = 'Remove',
  clearLabel = 'Clear all',
  unreadLabel = 'Unread',
}: NotificationCenterProps) {
  const trigger = useRef<HTMLButtonElement>(null),
    root = useRef<HTMLDivElement>(null),
    [open, set] = useState(false),
    id = useId();
  const count = items.filter((i) => !i.read).length;
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (e.target instanceof Node && !root.current?.contains(e.target))
        set(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return (
    <div
      className="neu-nc"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          set(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        type="button"
        className="neu-nc__bell"
        ref={trigger}
        aria-label={label + ' · ' + unreadLabel + ' ' + count}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => set(!open)}
      >
        <span aria-hidden="true" className="neu-nc__bell-icon">
          <Icon name="notifications" size={19.2} />
        </span>
        {count > 0 && (
          <span aria-hidden="true" className="neu-nc__badge">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {open && (
        <section aria-label={label} id={id} className="neu-nc__panel">
          <div className="neu-nc__panel-header">
            <span className="neu-nc__panel-title">{label}</span>
            <div className="neu-nc__panel-actions">
              {onReadAll && (
                <button
                  type="button"
                  className="neu-nc__action-btn"
                  onClick={onReadAll}
                >
                  {readAllLabel}
                </button>
              )}
              {onClear && (
                <button
                  type="button"
                  className="neu-nc__action-btn"
                  onClick={onClear}
                >
                  {clearLabel}
                </button>
              )}
            </div>
          </div>
          {items.length === 0 ? (
            <div role="status" className="neu-nc__empty">
              {emptyLabel}
            </div>
          ) : (
            <ul className="neu-nc__list">
              {items.map((item) => (
                <li
                  key={item.id}
                  data-tone={item.tone}
                  style={
                    item.tone
                      ? {
                          borderInlineStart:
                            '3px solid var(--neu-' +
                            (item.tone === 'danger' ? 'error' : item.tone) +
                            ')',
                        }
                      : undefined
                  }
                  className={
                    'neu-nc__item' + (!item.read ? ' neu-nc__item--unread' : '')
                  }
                >
                  <button
                    className="neu-nc__item-body"
                    type="button"
                    aria-pressed={item.read}
                    onClick={() => {
                      if (!item.read) onRead(item.id);
                    }}
                  >
                    <span className="neu-nc__item-icon" aria-hidden="true">
                      {item.icon ?? <StatusIcon tone={item.tone} />}
                    </span>
                    {item.title && (
                      <span className="neu-nc__item-title">{item.title}</span>
                    )}
                    <span className="neu-nc__item-msg">{item.text}</span>
                    {item.timestamp && (
                      <time
                        className="neu-nc__item-time"
                        dateTime={item.timestamp}
                      >
                        {item.timestamp}
                      </time>
                    )}
                  </button>
                  {onRemove && (
                    <button
                      className="neu-nc__item-close"
                      type="button"
                      aria-label={removeLabel + ' ' + item.text}
                      onClick={() => {
                        trigger.current?.focus();
                        onRemove(item.id);
                      }}
                    >
                      <Icon name="close" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
