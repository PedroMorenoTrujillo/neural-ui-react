export function StatsCard({
  footer,
  icon,
  label,
  value,
  change,
  comparison,
}: {
  footer?: React.ReactNode;
  icon?: import('react').ReactNode;
  label: string;
  value: string | number;
  change?: number;
  comparison?: string;
}) {
  return (
    <article className="neu-stats-card">
      <div className="neu-stats-card__inner">
        <div className="neu-stats-card__header">
          <span className="neu-stats-card__title">{label}</span>
          {icon && (
            <span className="neu-stats-card__icon" aria-hidden="true">
              {icon}
            </span>
          )}
        </div>
        <div className="neu-stats-card__value">{value}</div>
        {change !== undefined && (
          <div className="neu-stats-card__footer">
            <span
              className={
                'neu-stats-card__change neu-stats-card__change--' +
                (change > 0 ? 'up' : change < 0 ? 'down' : 'neutral')
              }
            >
              {change !== 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 'none',
                    lineHeight: 1,
                    width: '0.875rem',
                    height: '0.875rem',
                  }}
                >
                  {change > 0 ? '↗' : '↘'}
                </span>
              )}{' '}
              {change > 0 ? '+' : ''}
              {change < 0 ? '−' + Math.abs(change) : change}%
            </span>
            {comparison && (
              <span className="neu-stats-card__label">{comparison}</span>
            )}
          </div>
        )}
        {footer}
      </div>
    </article>
  );
}
