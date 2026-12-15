'use client';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Stepper({
  label,
  steps,
  completed,
  disabledSteps,
  descriptions,
  renderStep,
  disabled,
  linear = false,
  ...state
}: State<number> & {
  steps: readonly string[];
  completed?: readonly number[];
  disabledSteps?: readonly number[];
  renderStep?: (index: number) => import('react').ReactNode;
  descriptions?: readonly string[];
  disabled?: boolean;
  linear?: boolean;
  label: string;
}) {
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
                : i < active || completed?.includes(i)
                  ? ' neu-stepper__step--completed'
                  : '')
            }
            key={s}
          >
            <button
              type="button"
              className="neu-stepper__step-btn"
              disabled={
                disabled ||
                disabledSteps?.includes(i) ||
                (linear && i > active + 1)
              }
              aria-current={active === i ? 'step' : undefined}
              onClick={() => set(i)}
            >
              <span className="neu-stepper__indicator">
                {i < active || completed?.includes(i) ? (
                  <>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span className="neu-stepper__position">{i + 1}</span>
                  </>
                ) : (
                  i + 1
                )}
              </span>
              <span className="neu-stepper__step-info">
                <span className="neu-stepper__step-label">{s}</span>
                {descriptions?.[i] && (
                  <span className="neu-stepper__step-desc">
                    {descriptions[i]}
                  </span>
                )}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span
                className={
                  'neu-stepper__connector' +
                  (i < active || completed?.includes(i)
                    ? ' neu-stepper__connector--done'
                    : '')
                }
              />
            )}
          </div>
        ))}
      </div>
      {renderStep && (
        <div className="neu-stepper__content">{renderStep(active)}</div>
      )}
    </div>
  );
}
