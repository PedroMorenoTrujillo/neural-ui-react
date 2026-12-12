import type { ReactNode } from 'react';
export function EmptyState({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="neu-empty-state neu-empty-state--density-normal neu-empty-state--md neu-empty-state--neutral">
      <div className="neu-empty-state__inner">
        {icon && <span className="neu-empty-state__icon">{icon}</span>}
        <p className="neu-empty-state__title">{title}</p>
        {description && <p className="neu-empty-state__desc">{description}</p>}
        {children && <div className="neu-empty-state__actions">{children}</div>}
      </div>
    </div>
  );
}
