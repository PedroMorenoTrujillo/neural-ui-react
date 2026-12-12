'use client';
import { useId, useRef, useEffect, useState, type ReactNode } from 'react';
export function Popover({
  label,
  children,
}: {
  label: string;
  children: (close: () => void) => ReactNode;
}) {
  const id = useId(),
    [open, set] = useState(false),
    anchor = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  function close() {
    set(false);
    trigger.current?.focus();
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
        className="neu-action"
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => set(!open)}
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
