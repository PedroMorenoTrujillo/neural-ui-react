'use client';
import { Badge } from './badge.js';
import { type ReactNode, useEffect, useRef, useId, useState } from 'react';
import { Icon } from './icons.js';
import { cx } from './shared.js';
type Base = {
  label: string;
  content?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
};
export type MegaMenuLeaf = Base & ({ href: string } | { onSelect: () => void });
export type MegaMenuGroup = { title: string; links: readonly MegaMenuLeaf[] };
export type MegaMenuItem =
  MegaMenuLeaf | (Base & { groups: readonly MegaMenuGroup[] });
export type MegaMenuProps = {
  start?: ReactNode;
  end?: ReactNode;
  label: string;
  toggleLabel?: string;
  id?: string;
  'aria-labelledby'?: string;
  items?: readonly MegaMenuItem[];
  groups?: readonly MegaMenuGroup[];
  orientation?: 'horizontal' | 'vertical';
  breakpoint?: number;
  scrollHeight?: string;
  disabled?: boolean;
  onItemClick?: (item: MegaMenuItem) => void;
  onMobileActiveChange?: (value: boolean) => void;
};
export function MegaMenu({
  label,
  start,
  end,
  toggleLabel = label,
  id: navId,
  'aria-labelledby': labelledBy,
  items,
  groups = [],
  orientation = 'horizontal',
  breakpoint = 960,
  scrollHeight = 'min(28rem,70vh)',
  disabled,
  onItemClick,
  onMobileActiveChange,
}: MegaMenuProps) {
  const entries = items ?? [{ label, groups }];
  const [mobile, resize] = useState(false),
    [active, expand] = useState(false),
    [current, set] = useState(-1);
  const id = useId(),
    nav = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    parent = useRef<HTMLButtonElement | null>(null);
  function mobileChange(next: boolean) {
    expand(next);
    onMobileActiveChange?.(next);
    set(-1);
  }
  useEffect(() => {
    const query = matchMedia('(max-width: ' + breakpoint + 'px)');
    const sync = () => {
      resize(query.matches);
      expand(false);
      set(-1);
    };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [breakpoint]);
  useEffect(() => {
    if (disabled) {
      set(-1);
      expand(false);
    }
  }, [disabled]);
  useEffect(() => {
    if (!active && current === -1) return;
    function outside(e: PointerEvent) {
      if (e.target instanceof Node && !nav.current?.contains(e.target)) {
        set(-1);
        if (active) mobileChange(false);
      }
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  });
  function leaf(item: MegaMenuLeaf, root = false) {
    const cls = 'neu-mega-menu__' + (root ? 'root' : 'item') + '-action';
    const content = (
      <>
        {item.icon && (
          <span className="neu-mega-menu__icon" aria-hidden="true">
            {item.icon}
          </span>
        )}
        <span className="neu-mega-menu__label">
          {item.content ?? item.label}
        </span>
        {item.badge != null &&
          (typeof item.badge === 'number' || typeof item.badge === 'string' ? (
            <Badge className="neu-mega-menu__badge" size="sm">
              {item.badge}
            </Badge>
          ) : (
            <span className="neu-mega-menu__badge">{item.badge}</span>
          ))}
      </>
    );
    if (disabled || item.disabled)
      return (
        <button type="button" className={cls} disabled>
          {content}
        </button>
      );
    function select() {
      if (!root) parent.current?.focus();
      if (mobile) {
        toggle.current?.focus();
        mobileChange(false);
      }
      set(-1);
      onItemClick?.(item);
      if ('onSelect' in item) item.onSelect();
    }
    return 'href' in item ? (
      <a href={item.href} className={cls} onClick={select}>
        {content}
      </a>
    ) : (
      <button type="button" className={cls} onClick={select}>
        {content}
      </button>
    );
  }
  return (
    <div
      className={cx(
        'neu-mega-menu',
        orientation === 'vertical' && 'neu-mega-menu--vertical',
        mobile && 'neu-mega-menu--mobile',
        mobile && active && 'neu-mega-menu--mobile-active',
      )}
    >
      <nav
        id={navId}
        aria-labelledby={labelledBy}
        className="neu-mega-menu__nav"
        ref={nav}
        aria-label={label}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            set(-1);
            if (active) mobileChange(false);
          }
        }}
        onKeyDown={(e) => {
          const target = e.target as HTMLElement;
          if (e.key === 'Escape') {
            if (current >= 0) {
              parent.current?.focus();
              set(-1);
            } else if (active) {
              toggle.current?.focus();
              mobileChange(false);
            } else return;
            e.stopPropagation();
            e.preventDefault();
            return;
          }
          if (
            ![
              'ArrowDown',
              'ArrowUp',
              'ArrowLeft',
              'ArrowRight',
              'Home',
              'End',
            ].includes(e.key)
          )
            return;
          const panel = target.closest('.neu-mega-menu__panel');
          if (
            !panel &&
            target.hasAttribute('aria-expanded') &&
            target !== toggle.current &&
            ['ArrowDown', 'ArrowUp'].includes(e.key)
          ) {
            e.preventDefault();
            if (target.getAttribute('aria-expanded') === 'false')
              target.click();
            const last = e.key === 'ArrowUp';
            requestAnimationFrame(() => {
              const links = target.parentElement?.querySelectorAll<HTMLElement>(
                '.neu-mega-menu__item-action:not(:disabled)',
              );
              links?.[last ? links.length - 1 : 0]?.focus();
            });
            return;
          }
          const options = Array.from(
            (panel ?? e.currentTarget).querySelectorAll<HTMLElement>(
              panel
                ? '.neu-mega-menu__item-action:not(:disabled)'
                : '.neu-mega-menu__root-action:not(:disabled)',
            ),
          ).filter((x) => x.offsetWidth);
          if (!options.length) return;
          e.preventDefault();
          const n = options.length,
            forward =
              e.key === 'ArrowDown' ||
              e.key ===
                (getComputedStyle(target).direction === 'rtl'
                  ? 'ArrowLeft'
                  : 'ArrowRight');
          if (!panel) set(-1);
          options[
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? n - 1
                : (options.indexOf(target) + n + (forward ? 1 : -1)) % n
          ]?.focus();
        }}
      >
        {start != null && <div className="neu-mega-menu__start">{start}</div>}
        {mobile && (
          <button
            type="button"
            ref={toggle}
            className="neu-mega-menu__toggle"
            aria-expanded={active}
            aria-controls={id}
            disabled={disabled}
            aria-label={toggleLabel}
            onClick={() => mobileChange(!active)}
          >
            <Icon name="menu" size={18} />
          </button>
        )}
        <ul
          className="neu-mega-menu__root-list"
          id={id}
          hidden={mobile && !active}
        >
          {entries.map((item, i) => (
            <li
              className={cx(
                'neu-mega-menu__root-item',
                current === i && 'neu-mega-menu__root-item--open',
              )}
              key={item.label}
            >
              {'groups' in item ? (
                <>
                  <button
                    type="button"
                    className="neu-mega-menu__root-action"
                    disabled={disabled || item.disabled}
                    aria-expanded={current === i}
                    aria-controls={current === i ? id + '-' + i : undefined}
                    onClick={(e) => {
                      parent.current = e.currentTarget;
                      set(current === i ? -1 : i);
                      onItemClick?.(item);
                    }}
                  >
                    {item.icon && (
                      <span className="neu-mega-menu__icon" aria-hidden="true">
                        {item.icon}
                      </span>
                    )}
                    <span className="neu-mega-menu__label">
                      {item.content ?? item.label}
                    </span>
                    {item.badge != null &&
                      (typeof item.badge === 'number' ||
                      typeof item.badge === 'string' ? (
                        <Badge className="neu-mega-menu__badge" size="sm">
                          {item.badge}
                        </Badge>
                      ) : (
                        <span className="neu-mega-menu__badge">
                          {item.badge}
                        </span>
                      ))}
                    <svg
                      width="16"
                      height="16"
                      className="neu-mega-menu__chevron"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {current === i && (
                    <div
                      role="region"
                      aria-label={item.label}
                      id={id + '-' + i}
                      className="neu-mega-menu__panel"
                      style={{ maxBlockSize: scrollHeight }}
                    >
                      <div className="neu-mega-menu__grid">
                        {item.groups.map((group) => (
                          <div
                            key={group.title}
                            className="neu-mega-menu__column"
                          >
                            <section className="neu-mega-menu__group">
                              <h2 className="neu-mega-menu__group-heading">
                                {group.title}
                              </h2>
                              <ul className="neu-mega-menu__group-list">
                                {group.links.map((link) => (
                                  <li key={link.label}>{leaf(link)}</li>
                                ))}
                              </ul>
                            </section>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                leaf(item, true)
              )}
            </li>
          ))}
        </ul>
        {end != null && <div className="neu-mega-menu__end">{end}</div>}
      </nav>
    </div>
  );
}
