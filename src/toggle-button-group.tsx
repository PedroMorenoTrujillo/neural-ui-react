'use client';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function ToggleButtonGroup({
  label,
  items,
  ...state
}: State<string> & { items: readonly string[]; label: string }) {
  const [v, set] = useValue(state, items[0] ?? '');
  return (
    <div role="group" aria-label={label} className="neu-toggle-group">
      {items.map((s) => (
        <button
          type="button"
          className={
            'neu-toggle-group__btn' +
            (v === s ? ' neu-toggle-group__btn--active' : '')
          }
          key={s}
          onClick={() => set(s)}
          aria-pressed={s === v}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
