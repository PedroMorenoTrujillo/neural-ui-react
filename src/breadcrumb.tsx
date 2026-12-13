export function Breadcrumb({
  items,
  label,
  separator = '›',
}: {
  items: readonly { label: string; href: string }[];
  label: string;
  separator?: string;
}) {
  return (
    <nav className="neu-breadcrumb" aria-label={label}>
      <ol className="neu-breadcrumb__list">
        {items.map((x, i) => (
          <li className="neu-breadcrumb__item" key={x.href}>
            {i > 0 && (
              <span className="neu-breadcrumb__separator" aria-hidden="true">
                {separator}
              </span>
            )}
            {i === items.length - 1 ? (
              <span className="neu-breadcrumb__current" aria-current="page">
                {x.label}
              </span>
            ) : (
              <a className="neu-breadcrumb__link" href={x.href}>
                {x.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
