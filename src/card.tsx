import type { ReactNode } from 'react';
export function Card({
  header,
  children,
  footer,
  bordered,
  flat,
  padding = 'md',
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  flat?: boolean;
  bordered?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}) {
  return (
    <article
      className={
        'neu-card' +
        (bordered ? ' neu-card--bordered' : '') +
        (flat ? ' neu-card--flat' : '')
      }
    >
      <div className="neu-card__inner">
        {header && (
          <header className="neu-card__header">
            <span>{header}</span>
          </header>
        )}
        <div className={'neu-card__body neu-card__body--' + padding}>
          {children}
        </div>
        {footer && (
          <footer className="neu-card__footer">
            <span>{footer}</span>
          </footer>
        )}
      </div>
    </article>
  );
}
