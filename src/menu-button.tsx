'use client';
import { useRef, useState, useEffect, useId } from 'react';
import { Menu, type MenuProps } from './menu.js';
import { Icon } from './icons.js';
export function MenuButton({ items, label, onClose }: MenuProps) {
  const last = useRef(false);
  const id = useId(),
    [open, set] = useState(false),
    trigger = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) {
      const enabled =
        panel.current?.querySelectorAll<HTMLButtonElement>('button:enabled');
      if (enabled?.length)
        enabled[last.current ? enabled.length - 1 : 0]?.focus();
    }
  }, [open]);
  function close() {
    set(false);
    trigger.current?.focus();
    onClose?.();
  }
  return (
    <div
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <button
        type="button"
        className="neu-menu-button__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        ref={trigger}
        onClick={() => {
          last.current = false;
          set(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            last.current = e.key === 'ArrowUp';
            e.preventDefault();
            set(true);
          }
        }}
      >
        {label}
        <Icon name="down" />
      </button>
      {open && (
        <div ref={panel} id={id} className="neu-menu-button__panel">
          <Menu items={items} label={label} onClose={close} />
        </div>
      )}
    </div>
  );
}
