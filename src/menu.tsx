'use client';
import { useRef, useState } from 'react';
export type MenuItem = {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
};
export type MenuProps = {
  label: string;
  items: readonly MenuItem[];
  horizontal?: boolean;
  onClose?: () => void;
};
export function Menu({ items, label, horizontal = false, onClose }: MenuProps) {
  const [active, setActive] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      className={horizontal ? 'neu-menubar__list' : 'neu-menu__list'}
      role={horizontal ? 'menubar' : 'menu'}
      aria-label={label}
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape') return onClose?.();
        const nodes = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'),
        );
        const i = nodes.indexOf(e.target as HTMLButtonElement);
        const rtl =
          horizontal && getComputedStyle(e.currentTarget).direction === 'rtl';
        const next = horizontal
            ? rtl
              ? 'ArrowLeft'
              : 'ArrowRight'
            : 'ArrowDown',
          prev = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
        if (
          e.key.length === 1 &&
          e.key.trim() &&
          !e.altKey &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          const match = [...nodes.slice(i + 1), ...nodes.slice(0, i + 1)].find(
            (b) =>
              b.textContent
                ?.trim()
                .toLocaleLowerCase()
                .startsWith(e.key.toLocaleLowerCase()),
          );
          if (match) {
            e.preventDefault();
            match.focus();
          }
          return;
        }
        if (![next, prev, 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        nodes[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? nodes.length - 1
              : (nodes.length + i + (e.key === next ? 1 : -1)) % nodes.length
        ]?.focus();
      }}
    >
      {items.map((i) => (
        <button
          type="button"
          role="menuitem"
          className={
            'neu-button neu-button--ghost neu-button--neutral neu-button--sm ' +
            (horizontal ? 'neu-menubar__item' : 'neu-menu__item')
          }
          key={i.id}
          disabled={i.disabled}
          onFocus={() => setActive(i.id)}
          tabIndex={
            i ===
            (items.find((x) => x.id === active && !x.disabled) ??
              items.find((x) => !x.disabled))
              ? 0
              : -1
          }
          onClick={() => {
            i.onSelect();
            onClose?.();
          }}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}
