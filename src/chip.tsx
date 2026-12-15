'use client';
import type { ReactNode, KeyboardEventHandler } from 'react';
import { cx, type Tone } from './shared.js';
import { useValue } from './use-value.js';
export type ChipProps = {
  children: ReactNode;
  tone?: Tone;
  disabled?: boolean;
  size?: 'sm' | 'md';
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (value: boolean) => void;
  selectable?: boolean;
  onRemove?: () => void;
  onRemoveKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
  removeLabel?: string;
};
export function Chip({
  children,
  tone = 'neutral',
  size = 'md',
  disabled,
  selected,
  defaultSelected,
  onSelectedChange,
  selectable,
  onRemove,
  onRemoveKeyDown,
  removeLabel = 'Remove',
}: ChipProps) {
  const [active, toggle] = useValue(
    {
      value: selected,
      defaultValue: defaultSelected,
      onValueChange: onSelectedChange,
    },
    false,
  );
  const canSelect =
    selectable ??
    (!!onSelectedChange ||
      selected !== undefined ||
      defaultSelected !== undefined);
  return (
    <span
      className={cx(
        'neu-chip',
        'neu-chip--' + size,
        'neu-chip--' + tone,
        disabled && 'neu-chip--disabled',
        active && 'neu-chip--selected',
      )}
    >
      {canSelect ? (
        <button
          type="button"
          className="neu-chip__toggle"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => toggle(!active)}
        >
          {children}
        </button>
      ) : (
        children
      )}
      {onRemove && (
        <button
          type="button"
          className="neu-chip__remove"
          disabled={disabled}
          onClick={onRemove}
          onKeyDown={onRemoveKeyDown}
          aria-label={removeLabel}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </span>
  );
}
