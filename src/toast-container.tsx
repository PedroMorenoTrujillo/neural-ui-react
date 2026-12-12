'use client';
import { useEffect, type ReactNode } from 'react';
export type ToastItem = { id: string; message: ReactNode };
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
  useEffect(() => {
    if (timeout <= 0) return;
    const id = setTimeout(() => onDismiss(item.id), timeout);
    return () => clearTimeout(id);
  }, [timeout, item.id, onDismiss]);
  return (
    <div className="neu-toast neu-toast--info">
      <span className="neu-toast__body">{item.message}</span>
      <button
        className="neu-action"
        type="button"
        onClick={() => onDismiss(item.id)}
      >
        {label}
      </button>
    </div>
  );
}
export function ToastContainer({
  items,
  onDismiss,
  timeout = 0,
  closeLabel = 'Dismiss',
}: {
  items: readonly ToastItem[];
  onDismiss: (id: string) => void;
  timeout?: number;
  closeLabel?: string;
}) {
  return (
    <div
      className="neu-toast-container neu-toast-container--top-right"
      aria-live="polite"
      aria-relevant="additions"
    >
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
