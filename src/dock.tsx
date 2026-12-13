'use client';
import { useState, type ReactNode } from 'react';
export type DockItem = {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  hidden?: boolean;
} & ({ href: string } | { onSelect: () => void });
export function Dock({
  label,
  links,
  vertical = false,
}: {
  label: string;
  links: readonly DockItem[];
  vertical?: boolean;
}) {
  const [selected, set] = useState<string>();
  const visible = links.filter((x) => !x.hidden),
    enabled = visible.filter((x) => !x.disabled),
    active = enabled.find((x) => x.label === selected) ?? enabled[0];
  return (
    <nav className="neu-dock" aria-label={label}>
      <div className="neu-dock__container">
        <div
          role="toolbar"
          aria-label={label}
          aria-orientation={vertical ? 'vertical' : 'horizontal'}
          className="neu-dock__list"
          style={{ flexDirection: vertical ? 'column' : 'row' }}
          onKeyDown={(e) => {
            const list = Array.from(
                e.currentTarget.querySelectorAll<HTMLElement>(
                  '.neu-dock__action:not(:disabled)',
                ),
              ),
              rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            const next = vertical
                ? 'ArrowDown'
                : rtl
                  ? 'ArrowLeft'
                  : 'ArrowRight',
              prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
            if (![next, prev, 'Home', 'End'].includes(e.key)) return;
            e.preventDefault();
            const i = list.indexOf(e.target as HTMLElement);
            list[
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? list.length - 1
                  : (i + list.length + (e.key === next ? 1 : -1)) % list.length
            ]?.focus();
          }}
        >
          {visible.map((x) => {
            const props = {
              'aria-label': x.label,
              className: 'neu-dock__action',
              onFocus: () => set(x.label),
              tabIndex: active === x ? 0 : -1,
            };
            return 'href' in x && !x.disabled ? (
              <a key={x.label} {...props} href={x.href}>
                {x.icon}
              </a>
            ) : (
              <button
                key={x.label}
                {...props}
                type="button"
                disabled={x.disabled}
                onClick={'onSelect' in x ? x.onSelect : undefined}
              >
                {x.icon}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
