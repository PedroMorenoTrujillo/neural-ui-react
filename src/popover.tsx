'use client';
import { useId, useRef, useEffect, useState, type ReactNode } from 'react';
export function Popover({
  label,
  triggerContent,
  escapeClipping = false,
  onOpenChange,
  children,
  openOnFocus = false,
  confirmation = false,
}: {
  label: string;
  triggerContent?: ReactNode;
  escapeClipping?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnFocus?: boolean;
  confirmation?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const id = useId(),
    [open, change] = useState(false),
    anchor = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const popup = panel.current,
      button = trigger.current;
    if (!open || !escapeClipping || !popup || !button) return;
    popup.showPopover?.();
    const position = () => {
      const rect = button.getBoundingClientRect();
      popup.style.left =
        Math.max(8, Math.min(rect.left, innerWidth - popup.offsetWidth - 8)) +
        'px';
      popup.style.top =
        Math.max(
          8,
          Math.min(rect.bottom + 4, innerHeight - popup.offsetHeight - 8),
        ) + 'px';
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(popup);
    window.addEventListener('scroll', position, true);
    window.addEventListener('resize', position);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', position, true);
      window.removeEventListener('resize', position);
    };
  }, [open, escapeClipping]);
  function set(next: boolean) {
    if (next !== open) {
      change(next);
      onOpenChange?.(next);
    }
  }
  function close() {
    trigger.current?.focus();
    set(false);
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!anchor.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return (
    <div
      className={
        confirmation ? 'neu-confirm-popup-host' : 'neu-floating-anchor'
      }
      ref={anchor}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <button
        className="neu-button neu-button--brand neu-button--md neu-button--solid"
        aria-label={triggerContent != null ? label : undefined}
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onFocus={() => {
          if (openOnFocus) set(true);
        }}
        onClick={() => set(openOnFocus || !open)}
      >
        {triggerContent ?? label}
      </button>
      {open && (
        <div
          ref={panel}
          popover={escapeClipping ? 'manual' : undefined}
          style={
            escapeClipping
              ? {
                  position: 'fixed',
                  margin: 0,
                  inset: 'auto',
                  maxHeight: 'calc(100dvh - 16px)',
                  overflow: 'auto',
                }
              : undefined
          }
          role={confirmation ? 'alertdialog' : 'group'}
          aria-modal={confirmation ? false : undefined}
          aria-label={label}
          id={id}
          className={
            confirmation ? 'neu-confirm-popup' : 'neu-floating neu-popover'
          }
        >
          {confirmation ? (
            children(close)
          ) : (
            <div className="neu-popover__inner">{children(close)}</div>
          )}
        </div>
      )}
    </div>
  );
}
