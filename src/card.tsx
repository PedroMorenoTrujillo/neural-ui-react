import type { ReactNode } from 'react';
export function Card({
  header,
  children,
  footer,
  bordered,
  flat,
  hoverable,
  padding = 'md',
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  flat?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}) {
  return (
    <article
      className={
        'neu-card' +
        (hoverable ? ' neu-card--hoverable' : '') +
        (bordered ? ' neu-card--bordered' : '') +
        (flat ? ' neu-card--flat' : '')
      }
    >
      <div className="neu-card__inner">
        <div className="neu-card__header">
          {typeof header === 'string' || typeof header === 'number' ? (
            <span>{header}</span>
          ) : (
            header
          )}
        </div>
        <div className={'neu-card__body neu-card__body--' + padding}>
          {children}
        </div>
        <div className="neu-card__footer">
          {typeof footer === 'string' || typeof footer === 'number' ? (
            <span>{footer}</span>
          ) : (
            footer
          )}
        </div>
      </div>
    </article>
  );
}
