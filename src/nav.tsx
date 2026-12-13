'use client';
export type NavLink = { href: string; label: string };
export function Nav({
  label,
  items,
  current,
  groups = [],
  collapsed = false,
}: {
  label: string;
  items: readonly NavLink[];
  current?: string;
  groups?: readonly { label: string; links: readonly NavLink[] }[];
  collapsed?: boolean;
}) {
  return (
    <nav aria-label={label} className="neu-nav__items">
      {items.map((i) => (
        <a
          className={
            'neu-nav__item' +
            (current === i.href ? ' neu-nav__item--active' : '')
          }
          key={i.href}
          aria-current={current === i.href ? 'page' : undefined}
          href={i.href}
        >
          <span className="neu-nav__item-label">{i.label}</span>
        </a>
      ))}
      {groups.map((g) => (
        <details
          key={g.label}
          style={{ position: 'relative' }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.currentTarget.open = false;
              e.currentTarget.querySelector('summary')?.focus();
            }
          }}
          onBlur={(e) => {
            if (collapsed && !e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
        >
          <summary className="neu-nav__item">{g.label}</summary>
          <div
            className="neu-surface"
            style={collapsed ? { position: 'absolute', zIndex: 2 } : undefined}
          >
            <Nav items={g.links} current={current} label={g.label} />
          </div>
        </details>
      ))}
    </nav>
  );
}
