'use client';
import {
  useId,
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  type CSSProperties,
  type ComponentPropsWithRef,
} from 'react';
export type ColorPickerProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & {
  label: string;
  hideLabel?: boolean;
  defaultMode?: 'HEX' | 'RGB' | 'HSV';
  showChannels?: boolean;
  hint?: string;
  error?: string;
  swatches?: readonly string[];
  showAlpha?: boolean;
  opacity?: number;
  defaultOpacity?: number;
  onOpacityChange?: (value: number) => void;
  eyeDropper?: boolean;
  locale?: 'es' | 'en';
};
const valid = (s: string) => /^#[0-9a-f]{6}$/i.test(s);
const bound = (n: number, max = 100) => Math.min(max, Math.max(0, n));
const hex = (rgb: number[]) =>
  '#' +
  rgb
    .map((v) => Math.round(bound(v, 255)).toString(16).padStart(2, '0'))
    .join('');
function hsv(rgb: number[], fallback: number) {
  const [r = 0, g = 0, b = 0] = rgb.map((n) => n / 255),
    v = Math.max(r, g, b),
    delta = v - Math.min(r, g, b);
  const hue = !delta
    ? fallback
    : ((v === r
        ? (g - b) / delta
        : v === g
          ? (b - r) / delta + 2
          : (r - g) / delta + 4) *
        60 +
        360) %
      360;
  return { hue, saturation: v ? (delta / v) * 100 : 0, brightness: v * 100 };
}
function fromHSV(h: number, s: number, v: number) {
  return hex(
    [5, 3, 1].map((n) => {
      const k = (n + h / 60) % 6;
      return (
        ((255 * bound(v)) / 100) *
        (1 - (bound(s) / 100) * bound(Math.min(k, 4 - k), 1))
      );
    }),
  );
}
export function ColorPicker({
  label,
  hideLabel,
  defaultMode = 'HEX',
  showChannels = true,
  hint,
  error,
  id,
  className,
  ref,
  swatches = [],
  locale = 'en',
  showAlpha,
  opacity,
  defaultOpacity = 1,
  onOpacityChange,
  eyeDropper,
  'aria-describedby': described,
  ...props
}: ColorPickerProps) {
  const uid = useId(),
    field = id ?? uid,
    es = locale === 'es';
  const input = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const [open, set] = useState(false),
    [color, change] = useState(String(props.defaultValue ?? '#000000')),
    [lastHue, hueChange] = useState(0),
    [mode, format] = useState<'HEX' | 'RGB' | 'HSV'>(defaultMode),
    [draft, edit] = useState<string | null>(null);
  const raw = String(props.value ?? color),
    value = valid(raw) ? raw : '#000000';
  const rgb = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  const { hue, saturation, brightness } = hsv(rgb, lastHue);
  const locked = !!(props.disabled || props.readOnly);
  const [localOpacity, setOpacity] = useState(defaultOpacity),
    [sampling, busy] = useState(false),
    [available, support] = useState(false),
    [sampleError, fail] = useState(false);
  const alpha = bound(opacity ?? localOpacity, 1);
  const displayValue = showAlpha
    ? value +
      Math.round(alpha * 255)
        .toString(16)
        .padStart(2, '0')
    : value;
  type Picker = new () => {
    open: (opts: { signal: AbortSignal }) => Promise<{ sRGBHex: string }>;
  };
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    support('EyeDropper' in window);
    return () => request.current?.abort();
  }, []);
  useEffect(() => {
    if (!open || locked) request.current?.abort();
  }, [open, locked]);
  async function sample() {
    const API = (window as Window & { EyeDropper?: Picker }).EyeDropper;
    if (!API || locked || sampling) return;
    const controller = new AbortController();
    request.current = controller;
    busy(true);
    fail(false);
    try {
      const result = await new API().open({ signal: controller.signal });
      if (!controller.signal.aborted) commit(result.sRGBHex);
    } catch (err) {
      if (
        !controller.signal.aborted &&
        !(err instanceof DOMException && err.name === 'AbortError')
      )
        fail(true);
    } finally {
      request.current = null;
      busy(false);
    }
  }
  const help =
    [described, (error || hint) && uid + '-help'].filter(Boolean).join(' ') ||
    undefined;
  useEffect(() => {
    const node = input.current,
      form = node?.form;
    if (!form || !node) return;
    function reset() {
      queueMicrotask(() => {
        if (input.current) {
          change(input.current.value);
          setOpacity(defaultOpacity);
          edit(null);
        }
      });
    }
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [defaultOpacity]);
  function commit(next: string) {
    const node = input.current;
    if (!node || locked || !valid(next)) return;
    const view = node.ownerDocument.defaultView;
    if (!view) return;
    // Use the native control as the single source for form events and submission.
    Object.getOwnPropertyDescriptor(
      view.HTMLInputElement.prototype,
      'value',
    )?.set?.call(node, next);
    node.dispatchEvent(new view.Event('input', { bubbles: true }));
  }
  function area(node: HTMLElement, x: number, y: number) {
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    commit(
      fromHSV(
        hue,
        (100 * (x - rect.left)) / rect.width,
        (100 * (rect.bottom - y)) / rect.height,
      ),
    );
  }
  const areaName = es ? 'Saturación y brillo' : 'Saturation and brightness';
  return (
    <div
      className="neu-cp"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          set(false);
          edit(null);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          set(false);
          edit(null);
          trigger.current?.focus();
        }
      }}
    >
      <button
        type="button"
        className="neu-cp__trigger"
        aria-label={
          hideLabel
            ? (props['aria-label'] || label) + ' ' + displayValue
            : undefined
        }
        aria-labelledby={props['aria-labelledby']}
        aria-invalid={props['aria-invalid'] || !!error}
        aria-describedby={help}
        ref={trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={uid + '-picker'}
        disabled={props.disabled}
        onClick={() => set(!open)}
      >
        <span
          className="neu-cp__swatch"
          style={
            {
              '--neu-cp-color': displayValue,
            } as CSSProperties
          }
        />
        {!hideLabel && label}{' '}
        <span className="neu-cp__value-label neu-cp__hex-label">
          {displayValue}
        </span>
      </button>
      <div hidden={!open || props.disabled} id={uid + '-picker'}>
        <div className="neu-cp__panel" role="dialog" aria-label={label}>
          <div
            className="neu-cp__canvas-wrap"
            role="slider"
            aria-roledescription={
              es ? 'Área de color bidimensional' : 'Two-dimensional color area'
            }
            tabIndex={0}
            aria-label={areaName}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(saturation)}
            aria-valuetext={
              areaName +
              ' ' +
              Math.round(saturation) +
              '%, ' +
              Math.round(brightness) +
              '%'
            }
            aria-readonly={props.readOnly}
            style={{ backgroundColor: 'hsl(' + hue + ' 100% 50%)' }}
            onPointerDown={(e) => {
              if (locked || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              area(e.currentTarget, e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                area(e.currentTarget, e.clientX, e.clientY);
            }}
            onKeyDown={(e) => {
              let s = saturation,
                v = brightness;
              const d = e.shiftKey ? 10 : 1;
              switch (e.key) {
                case 'ArrowRight':
                  s += d;
                  break;
                case 'ArrowLeft':
                  s -= d;
                  break;
                case 'ArrowUp':
                  v += d;
                  break;
                case 'ArrowDown':
                  v -= d;
                  break;
                case 'Home':
                  s = 0;
                  break;
                case 'End':
                  s = 100;
                  break;
                default:
                  return;
              }
              e.preventDefault();
              commit(fromHSV(hue, s, v));
            }}
          >
            <span
              className="neu-cp__canvas-cursor"
              style={{
                left: saturation + '%',
                top: 100 - brightness + '%',
                backgroundColor: value,
              }}
            />
          </div>
          <label className="neu-cp__slider-row">
            <span className="neu-cp__slider-label">H</span>
            <input
              type="range"
              className="neu-cp__hue-slider"
              min={0}
              max={359}
              aria-label={es ? 'Matiz' : 'Hue'}
              value={Math.round(hue)}
              disabled={locked}
              onChange={(e) => {
                const n = e.target.valueAsNumber;
                hueChange(n);
                commit(fromHSV(n, saturation, brightness));
              }}
            />
            <span className="neu-cp__slider-value">{Math.round(hue)}°</span>
          </label>
          {showAlpha && (
            <label className="neu-cp__slider-row">
              <span className="neu-cp__slider-label">A</span>
              <span
                className="neu-cp__alpha-track"
                style={{ '--neu-cp-opaque': value } as CSSProperties}
              >
                <input
                  type="range"
                  className="neu-cp__alpha-slider"
                  min={0}
                  max={1}
                  step={0.01}
                  value={alpha}
                  disabled={locked}
                  aria-label={es ? 'Opacidad' : 'Opacity'}
                  aria-valuetext={Math.round(alpha * 100) + '%'}
                  onChange={(e) => {
                    const n = e.target.valueAsNumber;
                    setOpacity(n);
                    onOpacityChange?.(n);
                  }}
                />
              </span>
              <span className="neu-cp__slider-value">
                {Math.round(alpha * 100)}%
              </span>
            </label>
          )}
          {eyeDropper && available && (
            <button
              type="button"
              className="neu-cp__sample-button"
              disabled={locked || sampling}
              aria-busy={sampling}
              onClick={sample}
            >
              {sampling
                ? es
                  ? 'Tomando muestra…'
                  : 'Sampling screen color…'
                : es
                  ? 'Tomar color de pantalla'
                  : 'Sample screen color'}
            </button>
          )}
          {sampleError && (
            <span role="alert">
              {es ? 'No se pudo tomar la muestra' : 'Could not sample color'}
            </span>
          )}
          {!!swatches.length && (
            <div
              className="neu-cp__swatches"
              role="group"
              aria-label={es ? 'Muestras' : 'Swatches'}
            >
              {swatches.filter(valid).map((c) => (
                <button
                  type="button"
                  className="neu-cp__sw"
                  style={{ '--neu-cp-color': c } as CSSProperties}
                  aria-label={c}
                  aria-pressed={c === value}
                  key={c}
                  disabled={locked}
                  onClick={() => commit(c)}
                />
              ))}
            </div>
          )}
          <div
            className="neu-cp__mode-tabs"
            role="group"
            aria-label={es ? 'Formato de color' : 'Color format'}
          >
            {(['HEX', 'RGB', 'HSV'] as const).map((m) => (
              <button
                type="button"
                key={m}
                className={
                  'neu-cp__mode-btn' +
                  (mode === m ? ' neu-cp__mode-btn--active' : '')
                }
                aria-pressed={mode === m}
                onClick={() => format(m)}
              >
                {m}
              </button>
            ))}
          </div>
          {showChannels && mode !== 'HEX' && (
            <div className="neu-cp__channels" role="group" aria-label={mode}>
              {[...mode].map((c, i) => {
                const values =
                    mode === 'RGB' ? rgb : [hue, saturation, brightness],
                  max = mode === 'RGB' ? 255 : i === 0 ? 359 : 100;
                return (
                  <label key={c} className="neu-cp__channel">
                    <span>{c}</span>
                    <input
                      type="number"
                      min={0}
                      max={max}
                      value={Math.round(values[i]!)}
                      readOnly={locked}
                      onChange={(e) => {
                        if (!Number.isFinite(e.target.valueAsNumber)) return;
                        const next = [...values];
                        next[i] = bound(e.target.valueAsNumber, max);
                        if (mode === 'HSV') hueChange(next[0]!);
                        commit(
                          mode === 'RGB'
                            ? hex(next)
                            : fromHSV(next[0]!, next[1]!, next[2]!),
                        );
                      }}
                    />
                  </label>
                );
              })}
            </div>
          )}
          <div className="neu-cp__input-row">
            <input
              className="neu-cp__text-input"
              aria-label={label + ' HEX'}
              spellCheck={false}
              readOnly={locked}
              maxLength={7}
              value={draft ?? value}
              onBlur={() => edit(null)}
              onChange={(e) => {
                edit(e.target.value);
                commit(e.target.value);
              }}
            />
            <input
              type="color"
              {...props}
              aria-label={label}
              disabled={locked}
              ref={input}
              onChange={(e) => {
                change(e.target.value);
                if (!props.readOnly) props.onChange?.(e);
              }}
              id={field}
              className={['neu-cp__swatch-sm', className]
                .filter(Boolean)
                .join(' ')}
              aria-invalid={error ? true : props['aria-invalid']}
              aria-describedby={help}
            />
          </div>
        </div>
      </div>
      {(error || hint) && (
        <small
          className={error ? 'neu-cp__error' : 'neu-cp__hint'}
          id={uid + '-help'}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </small>
      )}
    </div>
  );
}
