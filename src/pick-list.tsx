'use client';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function PickList({
  options,
  labels,
  ...state
}: State<readonly string[]> & {
  options: readonly string[];
  labels: [string, string];
}) {
  const [items, set] = useValue<readonly string[]>(state, []);
  return (
    <div className="neu-row">
      {labels.map((label, i) => (
        <fieldset className="neu-pick-list__column" key={label}>
          <legend>{label}</legend>
          {options
            .filter((s) => items.includes(s) === Boolean(i))
            .map((s) => (
              <button
                key={s}
                type="button"
                className="neu-pick-list__option"
                onClick={() =>
                  set(i ? items.filter((x) => x !== s) : [...items, s])
                }
              >
                {s} {i ? '−' : '+'}
              </button>
            ))}
        </fieldset>
      ))}
    </div>
  );
}
