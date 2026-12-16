'use client';
import { useId, useRef, type ReactNode } from 'react';
import { useValue } from './use-value.js';
import { cx } from './shared.js';
import { Icon } from './icons.js';
type NavBadge = {
  badge?: string | number;
  badgeTone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
};
export type NavLink = NavBadge & {
  /** Identifies what the active link represents. Defaults to a page. */
  currentType?: 'page' | 'location' | 'step';
  external?: boolean;
  href: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
};
export type NavProps = {
  label: string;
  items: readonly NavLink[];
  current?: string;
  groups?: readonly (NavBadge & {
    label: string;
    links: readonly (NavLink | { label: string; links: readonly NavLink[] })[];
    icon?: ReactNode;
  })[];
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsible?: boolean;
  collapseLabel?: string;
  expandLabel?: string;
  brand?: ReactNode;
  brandIcon?: ReactNode;
  footer?: ReactNode;
  trailingItems?: readonly NavLink[];
};
export function Nav({
  label,
  items,
  current,
  groups = [],
  collapsed: controlled,
  defaultCollapsed,
  onCollapsedChange,
  collapsible = false,
  collapseLabel = 'Collapse navigation',
  expandLabel = 'Expand navigation',
  brand,
  brandIcon,
  footer,
  trailingItems = [],
}: NavProps) {
  const [collapsed, toggle] = useValue(
    {
      value: controlled,
      defaultValue: defaultCollapsed,
      onValueChange: onCollapsedChange,
    },
    false,
  );
  const id = useId(),
    nav = useRef<HTMLElement>(null);
  function badge(item: NavBadge) {
    return item.badge != null ? (
      <span
        className={
          'neu-nav__item-badge neu-nav__item-badge--' +
          (item.badgeTone ?? 'neutral')
        }
      >
        {item.badge}
      </span>
    ) : null;
  }
  function link(item: NavLink, child = false, nested = false) {
    const active = current === item.href;
    return (
      <a
        key={item.href}
        href={item.disabled ? undefined : item.href}
        role={item.disabled ? 'link' : undefined}
        aria-current={active ? (item.currentType ?? 'page') : undefined}
        aria-disabled={item.disabled || undefined}
        aria-label={
          !collapsed
            ? undefined
            : item.badge == null
              ? item.label
              : item.label + ' ' + item.badge
        }
        title={collapsed ? item.label : undefined}
        className={
          child && collapsed
            ? cx(
                'neu-nav__flyout-item',
                active && 'neu-nav__flyout-item--active',
                item.disabled && 'neu-nav__flyout-item--disabled',
              )
            : cx(
                'neu-nav__item',
                active && 'neu-nav__item--active',
                child && 'neu-nav__item--child',
                nested && 'neu-nav__item--grandchild',
                item.disabled && 'neu-nav__item--disabled',
              )
        }
      >
        {(item.icon || (!child && collapsed)) && (
          <span aria-hidden="true" className="neu-nav__item-icon">
            {item.icon ?? item.label.slice(0, 1)}
          </span>
        )}
        <span
          className={child && collapsed ? undefined : 'neu-nav__item-label'}
        >
          {item.label}
        </span>
        {badge(item)}
        {item.external && (
          <span className="neu-nav__external-icon">
            <Icon name="external-link" size={nested ? 11 : child ? 12 : 13} />
          </span>
        )}
      </a>
    );
  }
  return (
    <div
      className={cx(
        'neu-nav-wrapper',
        collapsed && 'neu-nav-wrapper--collapsed',
      )}
      style={{ width: 'fit-content' }}
    >
      <nav
        ref={nav}
        id={id}
        aria-label={label}
        className={cx('neu-nav', collapsed && 'neu-nav--collapsed')}
      >
        {(brand || brandIcon) && (
          <div className="neu-nav__brand">
            {collapsed ? (
              <span className="neu-nav__brand-icon">{brandIcon}</span>
            ) : (
              <span className="neu-nav__brand-content">{brand}</span>
            )}
          </div>
        )}
        <div className="neu-nav__items">
          {items.map((i) => link(i))}
          {groups.map((g) => (
            <details
              key={g.label}
              className="neu-nav__group"
              onToggle={(e) => {
                const detail = e.currentTarget;
                if (!collapsed || !detail.open) return;
                const popup =
                  detail.querySelector<HTMLElement>('.neu-nav__flyout');
                if (!popup) return;
                const rect = detail.getBoundingClientRect();
                const left =
                  getComputedStyle(detail).direction === 'rtl'
                    ? rect.left - popup.offsetWidth - 6
                    : rect.right + 6;
                popup.style.left =
                  Math.max(
                    8,
                    Math.min(innerWidth - popup.offsetWidth - 8, left),
                  ) + 'px';
                popup.style.top =
                  Math.max(
                    8,
                    Math.min(innerHeight - popup.offsetHeight - 8, rect.top),
                  ) + 'px';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && e.currentTarget.open) {
                  e.preventDefault();
                  e.currentTarget.open = false;
                  e.currentTarget.querySelector('summary')?.focus();
                }
              }}
              onBlur={(e) => {
                if (collapsed && !e.currentTarget.contains(e.relatedTarget))
                  e.currentTarget.open = false;
              }}
            >
              <summary
                className="neu-nav__item neu-nav__item--parent"
                aria-label={
                  !collapsed
                    ? undefined
                    : g.badge == null
                      ? g.label
                      : g.label + ' ' + g.badge
                }
                title={collapsed ? g.label : undefined}
              >
                {(g.icon || collapsed) && (
                  <span className="neu-nav__item-icon" aria-hidden="true">
                    {g.icon ?? g.label.slice(0, 1)}
                  </span>
                )}
                <span className="neu-nav__item-label">{g.label}</span>
                {badge(g)}
                <span className="neu-nav__group-chevron">
                  <Icon name="next" size={14} />
                </span>
              </summary>
              <div
                className={collapsed ? 'neu-nav__flyout' : 'neu-nav__submenu'}
              >
                {collapsed && (
                  <div className="neu-nav__flyout-title">{g.label}</div>
                )}
                {g.links.map((i) =>
                  !('links' in i) ? (
                    link(i, true)
                  ) : collapsed ? (
                    <div className="neu-nav__flyout-group" key={i.label}>
                      <span className="neu-nav__flyout-group-label">
                        {i.label}
                      </span>
                      {i.links.map((x) => link(x, true))}
                    </div>
                  ) : (
                    <details
                      key={i.label}
                      className="neu-nav__group neu-nav__group--nested"
                      onKeyDown={(e) => {
                        if (e.key === 'Escape' && e.currentTarget.open) {
                          e.preventDefault();
                          e.stopPropagation();
                          e.currentTarget.open = false;
                          e.currentTarget.querySelector('summary')?.focus();
                        }
                      }}
                    >
                      <summary className="neu-nav__item neu-nav__item--parent neu-nav__item--child">
                        <span className="neu-nav__item-label">{i.label}</span>
                        <span className="neu-nav__group-chevron">
                          <Icon name="next" size={14} />
                        </span>
                      </summary>
                      <div className="neu-nav__submenu neu-nav__submenu--nested">
                        {i.links.map((x) => link(x, true, true))}
                      </div>
                    </details>
                  ),
                )}
              </div>
            </details>
          ))}
          {trailingItems.map((i) => link(i))}
        </div>
        {footer !== undefined && (
          <div className="neu-nav__footer">{footer}</div>
        )}
      </nav>
      {collapsible && (
        <button
          type="button"
          className="neu-nav__toggle-tab"
          aria-expanded={!collapsed}
          aria-label={collapsed ? expandLabel : collapseLabel}
          aria-controls={id}
          onClick={() => {
            nav.current
              ?.querySelectorAll('details')
              .forEach((d) => (d.open = false));
            toggle(!collapsed);
          }}
        >
          <Icon name={collapsed ? 'next' : 'previous'} size={14} />
        </button>
      )}
    </div>
  );
}
