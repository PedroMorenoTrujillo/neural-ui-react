'use client';
import type { ReactNode } from 'react';
import type { Tone } from './shared.js';
import { Icon } from './icons.js';
export function Chip({
  children,
  tone = 'neutral',
  disabled,
  onRemove,
  onRemoveKeyDown,
  removeLabel = 'Remove',
}: {
  children: ReactNode;
  tone?: Tone;
  disabled?: boolean;
  onRemove?: () => void;
  onRemoveKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  removeLabel?: string;
}) {
  return (
    <span className={'neu-chip neu-chip--md neu-chip--' + tone}>
      {children}
      {onRemove && (
        <button
          type="button"
          className="neu-chip__remove"
          disabled={disabled}
          onClick={onRemove}
          onKeyDown={onRemoveKeyDown}
          aria-label={removeLabel}
        >
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}
