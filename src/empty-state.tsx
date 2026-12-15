'use client';
import { useContext } from 'react';
import { IconProvider } from './icons.js';
function Inbox() {
  const resolve = useContext(IconProvider);
  return (
    resolve?.('empty-inbox', 48, {
      key: 'empty-inbox',
      size: 48,
      strokeWidth: 2,
      label: null,
    }) ?? (
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M4 4h16v16H4z M4 13h5l1 3h4l1-3h5" />
      </svg>
    )
  );
}
import type { ReactNode } from 'react';
export function EmptyState({
  size = 'md',
  tone = 'neutral',
  density = 'normal',
  iconSize = '3rem',
  title,
  description,
  icon = <Inbox />,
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
            style={iconSize ? { fontSize: iconSize } : undefined}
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
