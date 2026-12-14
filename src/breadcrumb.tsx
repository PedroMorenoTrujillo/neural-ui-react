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
        {items.map((x, i) => (
          <li className="neu-breadcrumb__item" key={x.href ?? x.label}>
            {i > 0 && (
              <span className="neu-breadcrumb__separator" aria-hidden="true">
                {separator}
              </span>
            )}
            {i === items.length - 1 ? (
              <span className="neu-breadcrumb__current" aria-current="page">
                {x.icon && (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        verticalAlign: 'middle',
                        lineHeight: 0,
                      }}
                      aria-hidden="true"
                    >
                      {x.icon}
                    </span>{' '}
                  </>
                )}
                {x.label}
              </span>
            ) : !x.href ? (
              <span>
                {x.icon && (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        verticalAlign: 'middle',
                        lineHeight: 0,
                      }}
                      aria-hidden="true"
                    >
                      {x.icon}
                    </span>{' '}
                  </>
                )}
                {x.label}
              </span>
            ) : (
              <a
                className="neu-breadcrumb__link"
                href={x.href}
                target={x.external ? '_blank' : undefined}
                rel={x.external ? 'noopener noreferrer' : undefined}
              >
                {x.icon && (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        verticalAlign: 'middle',
                        lineHeight: 0,
                      }}
                      aria-hidden="true"
                    >
                      {x.icon}
                    </span>{' '}
                  </>
                )}
                {x.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
