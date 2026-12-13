import type { ReactNode } from 'react';
export function EmptyState({
  size = 'md',
  tone = 'neutral',
  density = 'normal',
  iconSize,
  title,
  description,
  icon,
  children,
}: {
  size?: 'md' | 'sm' | 'lg';
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  density?: 'normal' | 'compact' | 'relaxed';
  iconSize?: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div
      className={
        'neu-empty-state neu-empty-state--density-' +
        density +
        ' neu-empty-state--' +
        size +
        ' neu-empty-state--' +
        tone
      }
    >
      <div className="neu-empty-state__inner">
        {icon && (
          <span
            style={iconSize ? { width: iconSize, height: iconSize } : undefined}
            className="neu-empty-state__icon"
          >
            {icon}
          </span>
        )}
        <p className="neu-empty-state__title">{title}</p>
        {description && <p className="neu-empty-state__desc">{description}</p>}
        {children && <div className="neu-empty-state__actions">{children}</div>}
      </div>
    </div>
  );
}
