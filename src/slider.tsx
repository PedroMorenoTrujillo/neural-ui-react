'use client';
import { useId, type ComponentPropsWithRef } from 'react';
import { clamp } from './shared.js';
import { useValue } from './use-value.js';
export type SliderProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children' | 'value' | 'defaultValue'
> & {
  label: string;
  value?: number;
  defaultValue?: number;
  showTicks?: boolean;
  unit?: string;
  hint?: string;
  error?: string;
  onValueChange?: (value: number) => void;
};
export function Slider({
  label,
  showTicks = false,
  unit = '',
  value,
  defaultValue,
  onValueChange,
  onChange,
  id,
  hint,
  error,
  min = 0,
  max = 100,
  className,
  ...props
}: SliderProps) {
  const uid = useId(),
    field = id ?? uid,
    [v, set] = useValue(
      { value, defaultValue, onValueChange },
      (Number(min) + Number(max)) / 2,
    );
  const percent = clamp(
    (100 * (v - Number(min))) / (Number(max) - Number(min)),
  );
  return (
    <div
      className={'neu-slider' + (props.disabled ? ' neu-slider--disabled' : '')}
    >
      <div className="neu-slider__header">
        <label htmlFor={field} className="neu-slider__label">
          {label}
        </label>
        <span className="neu-slider__value">
          {v}
          {unit}
        </span>
      </div>
      <div className="neu-slider__track-wrap">
        <div className="neu-slider__track">
          <div className="neu-slider__fill" style={{ width: percent + '%' }} />
        </div>
        <input
          {...props}
          type="range"
          min={min}
          max={max}
          className={['neu-slider__input', className].filter(Boolean).join(' ')}
          value={v}
          aria-valuetext={unit ? v + unit : undefined}
          onKeyDown={(e) => {
            props.onKeyDown?.(e);
            if (!e.defaultPrevented && ['PageUp', 'PageDown'].includes(e.key)) {
              e.preventDefault();
              const input = e.currentTarget;
              if (input.step === 'any')
                input.valueAsNumber =
                  v +
                  ((e.key === 'PageUp' ? 1 : -1) *
                    (Number(max) - Number(min))) /
                    10;
              else input.stepUp(e.key === 'PageUp' ? 10 : -10);
              set(input.valueAsNumber);
              input.value = String(v);
            }
          }}
          id={field}
          aria-invalid={!!error}
          aria-describedby={error || hint ? uid + 'help' : undefined}
          onChange={(e) => {
            set(e.target.valueAsNumber);
            onChange?.(e);
          }}
        />
      </div>
      {showTicks && <Ticks min={Number(min)} max={Number(max)} unit={unit} />}
      {(hint || error) && <small id={uid + 'help'}>{error || hint}</small>}
    </div>
  );
}

export type RangeSliderProps = {
  label: string;
  lowerLabel: string;
  upperLabel: string;
  showTicks?: boolean;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  value?: readonly [number, number];
  defaultValue?: readonly [number, number];
  onValueChange?: (value: readonly [number, number]) => void;
};
export function RangeSlider({
  label,
  lowerLabel,
  upperLabel,
  min = 0,
  max = 100,
  step = 1,
  showTicks = false,
  unit = '',
  disabled,
  ...state
}: RangeSliderProps) {
  const [range, set] = useValue<readonly [number, number]>(state, [min, max]);
  const start = clamp(range[0], min, max),
    end = clamp(range[1], start, max);
  const percent = (n: number) => clamp(((n - min) * 100) / (max - min));
  return (
    <div
      role="group"
      aria-label={label}
      className={'neu-slider' + (disabled ? ' neu-slider--disabled' : '')}
    >
      <div className="neu-slider__header">
        <span className="neu-slider__label">{label}</span>
        <span className="neu-slider__value">
          {start}
          {unit} – {end}
          {unit}
        </span>
      </div>
      <div className="neu-slider__track-wrap neu-slider__range">
        <div className="neu-slider__track">
          <div
            className="neu-slider__fill"
            style={{
              insetInlineStart: percent(start) + '%',
              width: percent(end) - percent(start) + '%',
            }}
          />
        </div>
        {[start, end].map((n, index) => (
          <input
            type="range"
            className="neu-slider__input"
            key={index}
            aria-valuetext={unit ? n + unit : undefined}
            onKeyDown={(e) => {
              if (['PageUp', 'PageDown'].includes(e.key)) {
                e.preventDefault();
                const next = clamp(
                  n + (e.key === 'PageUp' ? 10 : -10) * step,
                  min,
                  max,
                );
                set(
                  index
                    ? [start, Math.max(next, start)]
                    : [Math.min(next, end), end],
                );
              }
            }}
            aria-label={index ? upperLabel : lowerLabel}
            value={n}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => {
              const next = e.target.valueAsNumber;
              set(
                index
                  ? [start, Math.max(next, start)]
                  : [Math.min(next, end), end],
              );
            }}
          />
        ))}
      </div>
      {showTicks && <Ticks min={min} max={max} unit={unit} />}
    </div>
  );
}

function Ticks({ min, max, unit }: { min: number; max: number; unit: string }) {
  return (
    <div className="neu-slider__ticks" aria-hidden="true">
      <span>
        {min}
        {unit}
      </span>
      <span>
        {(max + min) / 2}
        {unit}
      </span>
      <span>
        {max}
        {unit}
      </span>
    </div>
  );
}
