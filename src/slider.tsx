'use client';
import { useId, useRef, type ComponentPropsWithRef } from 'react';
import { clamp, cx } from './shared.js';
import { useValue } from './use-value.js';
export type SliderProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children' | 'value' | 'defaultValue'
> & {
  label: string;
  value?: number;
  defaultValue?: number;
  showTicks?: boolean;
  orientation?: 'horizontal' | 'vertical';
  showValue?: boolean;
  unit?: string;
  hint?: string;
  error?: string;
  onValueChange?: (value: number) => void;
};
export function Slider({
  label,
  showTicks = false,
  orientation = 'horizontal',
  showValue = true,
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
      className={cx(
        'neu-slider',
        props.disabled && 'neu-slider--disabled',
        props.readOnly && 'neu-slider--readonly',
        !!error && 'neu-slider--invalid',
        orientation === 'vertical' && 'neu-slider--vertical',
      )}
    >
      <div className="neu-slider__header">
        <label htmlFor={field} className="neu-slider__label">
          {label}
        </label>
        {showValue && (
          <span className="neu-slider__value">
            {v}
            {unit}
          </span>
        )}
      </div>
      <div className="neu-slider__track-wrap">
        <div className="neu-slider__track">
          <div
            className="neu-slider__fill"
            style={
              orientation === 'vertical'
                ? { bottom: 0, height: percent + '%' }
                : { left: 0, width: percent + '%' }
            }
          />
        </div>
        <input
          {...props}
          type="range"
          aria-readonly={props.readOnly || undefined}
          aria-orientation={orientation}
          onPointerDown={(e) => {
            props.onPointerDown?.(e);
            if (props.readOnly) {
              e.preventDefault();
              e.currentTarget.focus();
            }
          }}
          min={min}
          max={max}
          className={['neu-slider__input', className].filter(Boolean).join(' ')}
          value={v}
          aria-valuetext={unit ? v + unit : undefined}
          onKeyDown={(e) => {
            props.onKeyDown?.(e);
            if (props.readOnly && /^(Arrow|Home|End|Page)/.test(e.key)) {
              e.preventDefault();
              return;
            }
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
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [props['aria-describedby'], (error || hint) && uid + 'help']
              .filter(Boolean)
              .join(' ') || undefined
          }
          onChange={(e) => {
            if (props.readOnly) return;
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
  minStepsBetweenThumbs?: number;
  name?: string;
  id?: string;
  invalid?: boolean;
  required?: boolean;
  ariaLabel?: string;
  describedBy?: string;
  label: string;
  lowerLabel: string;
  upperLabel: string;
  showTicks?: boolean;
  orientation?: 'horizontal' | 'vertical';
  showValue?: boolean;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  readOnly?: boolean;
  value?: readonly [number, number];
  defaultValue?: readonly [number, number];
  onValueChange?: (value: readonly [number, number]) => void;
};
export function RangeSlider({
  minStepsBetweenThumbs = 0,
  name,
  id,
  invalid,
  required,
  ariaLabel,
  describedBy,
  label,
  lowerLabel,
  upperLabel,
  min = 0,
  max = 100,
  step = 1,
  showTicks = false,
  orientation = 'horizontal',
  showValue = true,
  unit = '',
  disabled,
  readOnly,
  ...state
}: RangeSliderProps) {
  const [range, set] = useValue<readonly [number, number]>(state, [min, max]);
  const increment = Number.isFinite(step) && step > 0 ? step : 1;
  const gap = Number.isFinite(minStepsBetweenThumbs)
    ? clamp(
        Math.trunc(minStepsBetweenThumbs) * increment,
        0,
        Math.max(0, max - min),
      )
    : 0;
  const start = clamp(range[0], min, max - gap),
    end = clamp(range[1], start + gap, max);
  const percent = (n: number) =>
    max > min ? clamp(((n - min) * 100) / (max - min)) : 0;
  const vertical = orientation === 'vertical';
  const uid = useId();
  const dragging = useRef<{ pointer: number; thumb: number } | null>(null);
  function update(thumb: number, raw: number) {
    if (disabled || readOnly) return;
    const low = thumb ? start + gap : min,
      high = thumb ? max : end - gap;
    const snapped = Number(
      (min + Math.round((raw - min) / increment) * increment).toPrecision(14),
    );
    const next =
      raw <= low ? low : raw >= high ? high : clamp(snapped, low, high);
    if (next !== (thumb ? end : start))
      set(thumb ? [start, next] : [next, end]);
  }
  function position(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = vertical
      ? (rect.bottom - e.clientY) / rect.height
      : (e.clientX - rect.left) / rect.width;
    return min + clamp(ratio, 0, 1) * (max - min);
  }
  function release(e: React.PointerEvent<HTMLDivElement>) {
    if (dragging.current?.pointer === e.pointerId) dragging.current = null;
  }
  return (
    <div
      role="group"
      aria-label={ariaLabel || label}
      aria-invalid={invalid}
      data-required={required || undefined}
      className={cx(
        'neu-slider',
        disabled && 'neu-slider--disabled',
        readOnly && 'neu-slider--readonly',
        vertical && 'neu-slider--vertical',
      )}
    >
      <div className="neu-slider__header">
        {name &&
          [start, end].map((n, i) => (
            <input
              key={i}
              type="hidden"
              name={name}
              value={n}
              disabled={disabled}
            />
          ))}
        <span className="neu-slider__label" id={uid + '-label'}>
          {label}
          {required && ' *'}
        </span>
        {showValue && (
          <span className="neu-slider__value">
            {start}
            {unit} – {end}
            {unit}
          </span>
        )}
      </div>
      <div
        className="neu-slider__track-wrap"
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return;
          const n = position(e),
            buttons = e.currentTarget.querySelectorAll('button'),
            hit = (e.target as Element).closest('button');
          const thumb = hit
            ? Number(hit === buttons[1])
            : Number(n > (start + end) / 2);
          buttons[thumb]?.focus({ preventScroll: true });
          if (readOnly) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          dragging.current = { pointer: e.pointerId, thumb };
          if (!hit) update(thumb, n);
        }}
        onPointerMove={(e) => {
          const drag = dragging.current;
          if (drag?.pointer === e.pointerId) update(drag.thumb, position(e));
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <div className="neu-slider__track">
          <div
            className="neu-slider__fill"
            style={
              vertical
                ? {
                    bottom: percent(start) + '%',
                    height: percent(end) - percent(start) + '%',
                  }
                : {
                    left: percent(start) + '%',
                    width: percent(end) - percent(start) + '%',
                  }
            }
          />
        </div>
        {[start, end].map((n, index) => (
          <button
            type="button"
            className="neu-slider__range-thumb"
            role="slider"
            key={index}
            id={(id || uid) + '-' + index}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            disabled={disabled}
            aria-label={index ? upperLabel : lowerLabel}
            aria-orientation={orientation}
            aria-valuenow={n}
            aria-valuemin={index ? start + gap : min}
            aria-valuemax={index ? max : end - gap}
            aria-valuetext={unit ? n + unit : undefined}
            aria-readonly={readOnly || undefined}
            style={
              vertical
                ? { bottom: percent(n) + '%' }
                : { left: percent(n) + '%' }
            }
            onKeyDown={(e) => {
              const keys: Record<string, number> = {
                ArrowDown: n - increment,
                ArrowLeft: n - increment,
                ArrowRight: n + increment,
                ArrowUp: n + increment,
                Home: min,
                End: max,
                PageDown: n - 10 * increment,
                PageUp: n + 10 * increment,
              };
              if (!Object.hasOwn(keys, e.key)) return;
              e.preventDefault();
              update(index, keys[e.key]!);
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
