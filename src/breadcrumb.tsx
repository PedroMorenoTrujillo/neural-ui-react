export function Breadcrumb({
  items,
  label,
  separator = '›',
}: {
  items: readonly {
    label: string;
    href?: string;
    icon?: import('react').ReactNode;
    external?: boolean;
  }[];
  label: string;
  separator?: string;
}) {
  return (
    <nav className="neu-breadcrumb" aria-label={label}>
      <ol className="neu-breadcrumb__list">
        {items.map((x, i) => {
          const label = x.icon ? (
            <>
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-flex',
                  verticalAlign: 'middle',
                  lineHeight: 0,
                }}
              >
                {x.icon}
              </span>
              {' ' + x.label}
            </>
          ) : (
            x.label
          );
          return (
            <li className="neu-breadcrumb__item" key={x.href ?? x.label}>
              {i === items.length - 1 ? (
                <span className="neu-breadcrumb__current" aria-current="page">
                  {label}
                </span>
              ) : !x.href ? (
                <span>{label}</span>
              ) : (
                <a
                  className="neu-breadcrumb__link"
                  href={x.href}
                  target={x.external ? '_blank' : undefined}
                  rel={x.external ? 'noopener noreferrer' : undefined}
                >
                  {label}
                </a>
              )}
              {i + 1 < items.length && (
                <span className="neu-breadcrumb__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
