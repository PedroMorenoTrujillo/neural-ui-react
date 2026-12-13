import type { ReactNode } from 'react';
import type { Tone } from './shared.js';
export function Tag({
  ariaLabel,
  children,
  tone = 'neutral',
  rounded = false,
  solid = false,
  icon,
}: {
  ariaLabel?: string;
  children: ReactNode;
  icon?: ReactNode;
  tone?: Exclude<Tone, 'brand'>;
  rounded?: boolean;
  solid?: boolean;
}) {
  return (
    <span
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel || undefined}
      className={
        'neu-tag neu-tag--' +
        tone +
        (rounded ? ' neu-tag--rounded' : '') +
        (solid ? ' neu-tag--solid' : '')
      }
    >
      {icon && (
        <span className="neu-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="neu-tag__label">{children}</span>
    </span>
  );
}
