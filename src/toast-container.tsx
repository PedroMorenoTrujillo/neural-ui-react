'use client';
import { Icon, IconProvider } from './icons.js';
import { Button } from './button.js';
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
export type ToastItem = {
  id: string;
  message: ReactNode;
  title?: string;
  tone?: 'neutral' | 'success' | 'danger' | 'warning' | 'info';
  action?: { label: string; run: () => void };
};
const symbols = {
  success: ['check', '✓'],
  danger: ['status-error', '×'],
  warning: ['warning', '!'],
  info: ['info', 'i'],
  neutral: ['info', 'i'],
} as const;
function Toast({
  item,
  timeout,
  onDismiss,
  label,
}: {
  item: ToastItem;
  timeout: number;
  onDismiss: (id: string) => void;
  label: string;
}) {
  const [focused, focus] = useState(false),
    [hover, point] = useState(false);
  const tone = item.tone ?? 'info',
    urgent = tone === 'danger',
    role = urgent ? 'alert' : 'status';
  const resolve = useContext(IconProvider);
  const [icon, fallback] = symbols[tone];
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);
  useEffect(() => {
    if (timeout <= 0 || focused || hover) return;
    const id = setTimeout(() => dismiss.current(item.id), timeout);
    return () => clearTimeout(id);
  }, [timeout, item.id, focused, hover]);
  return (
    <div
      className={'neu-toast neu-toast--' + tone}
      role={item.action ? undefined : role}
      aria-live={item.action ? undefined : urgent ? 'assertive' : 'polite'}
      onFocus={() => focus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) focus(false);
      }}
      onMouseEnter={() => point(true)}
      onMouseLeave={() => point(false)}
    >
      <span className="neu-toast__icon-wrap" aria-hidden="true">
        {resolve?.(icon, 16) ?? fallback}
      </span>
      <div className="neu-toast__body">
        <div role={item.action ? role : undefined}>
          {item.title && <p className="neu-toast__title">{item.title}</p>}
          {typeof item.message === 'string' ||
          typeof item.message === 'number' ? (
            <p className="neu-toast__message">{item.message}</p>
          ) : (
            <div className="neu-toast__message">{item.message}</div>
          )}
        </div>
        {item.action && (
          <Button
            size="sm"
            variant="ghost"
            className="neu-toast__action"
            onClick={() => {
              item.action?.run();
              onDismiss(item.id);
            }}
          >
            {item.action.label}
          </Button>
        )}
      </div>
      <button
        type="button"
        className="neu-toast__close"
        aria-label={label}
        onClick={() => onDismiss(item.id)}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
export function ToastContainer({
  items,
  onDismiss,
  timeout = 0,
  closeLabel = 'Dismiss',
  position = 'top-right',
}: {
  items: readonly ToastItem[];
  onDismiss: (id: string) => void;
  timeout?: number;
  closeLabel?: string;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}) {
  return (
    <div className={'neu-toast-container neu-toast-container--' + position}>
      {items.map((item) => (
        <Toast
          key={item.id}
          item={item}
          timeout={timeout}
          label={closeLabel}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}
