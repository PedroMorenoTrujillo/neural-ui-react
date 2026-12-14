'use client';
import type { ReactNode } from 'react';
import type { Tone } from './shared.js';
import { Icon } from './icons.js';
export function Alert({
  children,
  tone = 'info',
  title,
  onDismiss,
  closeLabel = 'Close',
  outline = false,
  showIcon = true,
  icon,
}: {
  children: ReactNode;
  title?: ReactNode;
  tone?: Exclude<Tone, 'brand'>;
  onDismiss?: () => void;
  closeLabel?: string;
  outline?: boolean;
  showIcon?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={
        'neu-alert ' +
        (showIcon ? 'neu-alert--with-icon ' : '') +
        'neu-alert--' +
        tone +
        (title ? ' neu-alert--with-title' : '') +
        (outline ? ' neu-alert--outline' : ' neu-alert--soft')
      }
    >
      {showIcon && (
        <span
          aria-hidden="true"
          className="neu-alert__icon"
          style={{ inlineSize: '1.1em' }}
        >
          {icon ?? (
            <Icon
              name={
                tone === 'success'
                  ? 'check'
                  : tone === 'danger'
                    ? 'close'
                    : tone === 'warning'
                      ? 'warning'
                      : 'info'
              }
            />
          )}
        </span>
      )}
      <div className="neu-alert__body">
        {title && <strong className="neu-alert__title">{title}</strong>}
        <div className="neu-alert__content">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="neu-alert__close neu-button neu-button--neutral neu-button--ghost neu-button--sm neu-button--icon-only"
          aria-label={closeLabel}
          onClick={onDismiss}
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
