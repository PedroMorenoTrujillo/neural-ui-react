export function Timeline({
  items,
  align = 'left',
  density = 'normal',
  label,
  reverse = false,
}: {
  align?: 'left' | 'right' | 'alternate';
  density?: 'normal' | 'compact' | 'relaxed';
  label?: string;
  reverse?: boolean;
  items: readonly {
    id: string;
    title: string;
    time: string;
    tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
    icon?: import('react').ReactNode;
    description?: import('react').ReactNode;
  }[];
}) {
  return (
    <ol
      aria-label={label}
      className={
        'neu-timeline' +
        (align === 'left' ? '' : ' neu-timeline--' + align) +
        (density === 'normal' ? '' : ' neu-timeline--density-' + density)
      }
    >
      {(reverse ? [...items].reverse() : items).map((item, i) => (
        <li
          className={
            'neu-timeline__item' +
            (i === items.length - 1 ? ' neu-timeline__item--last' : '')
          }
          key={item.id}
        >
          <div className="neu-timeline__axis">
            <span
              className={
                'neu-timeline__dot neu-timeline__dot--' +
                (item.tone ?? 'neutral')
              }
            >
              {item.icon && (
                <span className="neu-timeline__dot-icon" aria-hidden="true">
                  {item.icon}
                </span>
              )}
            </span>
            {i + 1 < items.length && <span className="neu-timeline__line" />}
          </div>
          <div className="neu-timeline__content">
            <div className="neu-timeline__header">
              <strong className="neu-timeline__title">{item.title}</strong>
              <time className="neu-timeline__time">{item.time}</time>
            </div>
            {item.description && (
              <div className="neu-timeline__desc">{item.description}</div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
