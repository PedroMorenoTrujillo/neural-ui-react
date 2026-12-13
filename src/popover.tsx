'use client';
import { useId, useRef, useEffect, useState, type ReactNode } from 'react';
export function Popover({
  label,
  onOpenChange,
  children,
  openOnFocus = false,
}: {
  label: string;
  onOpenChange?: (open: boolean) => void;
  openOnFocus?: boolean;
  children: (close: () => void) => ReactNode;
}) {
  const id = useId(),
    [open, change] = useState(false),
    anchor = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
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
      className="neu-floating-anchor"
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
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onFocus={() => {
          if (openOnFocus) set(true);
        }}
        onClick={() => set(openOnFocus || !open)}
      >
        {label}
      </button>
      {open && (
        <div
          role="group"
          aria-label={label}
          id={id}
          className="neu-floating neu-popover"
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
