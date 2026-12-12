'use client';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Stepper({
  label,
  steps,
  ...state
}: State<number> & { steps: readonly string[]; label: string }) {
  const [current, set] = useValue(state, 0);
  const active = clamp(current, 0, steps.length - 1);
  return (
    <div className="neu-stepper">
      <div role="group" className="neu-stepper__header" aria-label={label}>
        {steps.map((s, i) => (
          <div
            className={
              'neu-stepper__step' +
              (i === active
                ? ' neu-stepper__step--active'
                : i < active
                  ? ' neu-stepper__step--done'
                  : '')
            }
            key={s}
          >
            <button
              type="button"
              className="neu-stepper__step-btn"
              aria-current={active === i ? 'step' : undefined}
              onClick={() => set(i)}
            >
              <span className="neu-stepper__indicator">
                {i < active ? '✓' : i + 1}
              </span>
              <span className="neu-stepper__step-info">
                <span className="neu-stepper__step-label">{s}</span>
              </span>
            </button>
            {i < steps.length - 1 && (
              <span
                className={
                  'neu-stepper__connector' +
                  (i < active ? ' neu-stepper__connector--done' : '')
                }
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
