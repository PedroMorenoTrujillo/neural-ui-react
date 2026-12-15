'use client';
import { Badge } from './badge.js';
import { useEffect, useState, type ReactNode } from 'react';
export type DockItem = {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  hidden?: boolean;
  badge?: ReactNode;
  badgeLabel?: string;
  active?: boolean;
} & ({ href: string } | { onSelect: () => void });
export function Dock({
  'aria-labelledby': labelledBy,
  label,
  links,
  breakpoint = '960px',
  position,
  vertical = position === 'left' || position === 'right',
  magnify = false,
  showLabels = false,
  onItemFocus,
  onItemBlur,
  onItemClick,
}: {
  label: string;
  links: readonly DockItem[];
  'aria-labelledby'?: string;
  breakpoint?: string;
  position?: 'bottom' | 'top' | 'left' | 'right';
  vertical?: boolean;
  magnify?: boolean;
  showLabels?: boolean;
  onItemFocus?: (item: DockItem) => void;
  onItemBlur?: (item: DockItem) => void;
  onItemClick?: (item: DockItem) => void;
}) {
  const [mobile, changeMode] = useState(false);
  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(max-width: ' + breakpoint + ')');
    const sync = () => changeMode(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [breakpoint]);
  const [hover, setHover] = useState(-2);
  const [selected, set] = useState<string>();
  const visible = links.filter((x) => !x.hidden),
    enabled = visible.filter((x) => !x.disabled),
    active = enabled.find((x) => x.label === selected) ?? enabled[0];
  return (
    <nav
      aria-labelledby={labelledBy}
      className={
        'neu-dock' +
        (mobile ? ' neu-dock--mobile' : '') +
        (' neu-dock--' + (position ?? (vertical ? 'left' : 'bottom'))) +
        (magnify ? ' neu-dock--magnify' : '')
      }
      aria-label={label}
    >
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
          {visible.map((x, i) => {
            const props = {
              className:
                'neu-dock__action' +
                (x.active ? ' neu-dock__action--active' : '') +
                (x.disabled ? ' neu-dock__action--disabled' : ''),
              'aria-current': x.active ? true : undefined,
              onFocus: () => {
                set(x.label);
                onItemFocus?.(x);
              },
              onBlur: () => onItemBlur?.(x),
              onClick: () => {
                onItemClick?.(x);
                if ('onSelect' in x) x.onSelect();
              },
              tabIndex: active === x ? 0 : -1,
            };
            const contents = (
              <>
                {x.icon ? (
                  <span className="neu-dock__icon" aria-hidden="true">
                    {x.icon}
                  </span>
                ) : (
                  <span className="neu-dock__fallback" aria-hidden="true">
                    {x.label.slice(0, 1)}
                  </span>
                )}
                <span
                  className={
                    showLabels ? 'neu-dock__label' : 'neu-dock__hidden'
                  }
                >
                  {x.label}
                </span>
                {x.badge != null &&
                  (!x.badgeLabel &&
                  (typeof x.badge === 'string' ||
                    typeof x.badge === 'number') ? (
                    <Badge className="neu-dock__badge" size="sm">
                      {x.badge}
                    </Badge>
                  ) : (
                    <span className="neu-dock__badge">
                      {x.badgeLabel ? (
                        <>
                          <span aria-hidden="true">{x.badge}</span>
                          <span className="neu-dock__hidden">
                            {x.badgeLabel}
                          </span>
                        </>
                      ) : (
                        x.badge
                      )}
                    </span>
                  ))}
              </>
            );
            return (
              <div
                key={x.label}
                className={
                  'neu-dock__item' +
                  (i === hover
                    ? ' neu-dock__item--hovered'
                    : Math.abs(i - hover) === 1
                      ? ' neu-dock__item--neighbor'
                      : '')
                }
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(-2)}
              >
                {'href' in x && !x.disabled ? (
                  <a key={x.label} {...props} href={x.href}>
                    {contents}
                  </a>
                ) : (
                  <button
                    key={x.label}
                    {...props}
                    type="button"
                    disabled={x.disabled}
                  >
                    {contents}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
