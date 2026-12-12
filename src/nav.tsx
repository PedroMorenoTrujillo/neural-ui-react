export type NavLink = { href: string; label: string };
export function Nav({
  label,
  items,
  current,
}: {
  label: string;
  items: readonly NavLink[];
  current?: string;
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
    </nav>
  );
}
