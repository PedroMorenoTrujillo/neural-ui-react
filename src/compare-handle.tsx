'use client';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
import type { ReactNode } from 'react';
export type CompareHandleProps = State<number> & {
  label: string;
  labelledBy?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  embedded?: boolean;
  children?: ReactNode;
  onValueChangeEnd?: (value: number) => void;
};
export function CompareHandle({
  label,
  labelledBy,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  orientation = 'horizontal',
  embedded,
  children,
  onValueChangeEnd,
  ...state
}: CompareHandleProps) {
  const [value, set] = useValue(state, (min + max) / 2);
  const input = (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      aria-labelledby={labelledBy}
      aria-label={label}
      aria-orientation={orientation}
      className={embedded ? 'neu-compare__input' : undefined}
      value={clamp(value, min, max)}
      onChange={(e) => set(e.target.valueAsNumber)}
      onKeyUp={(e) => {
        if (
          /^(Arrow(Up|Down|Left|Right)|Home|End|PageUp|PageDown)$/.test(e.key)
        )
          onValueChangeEnd?.(e.currentTarget.valueAsNumber);
      }}
      onPointerUp={
        embedded
          ? undefined
          : (e) => onValueChangeEnd?.(e.currentTarget.valueAsNumber)
      }
    />
  );
  return embedded ? (
    <span className="neu-compare__handle">
      {children}
      {input}
    </span>
  ) : (
    input
  );
}
