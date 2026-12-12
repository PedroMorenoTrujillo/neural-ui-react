'use client';
import { Input } from './input.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function FilterBar({
  label,
  clear = 'Clear',
  ...state
}: State<string> & { label: string; clear?: string }) {
  const [v, set] = useValue(state, '');
  return (
    <div className="neu-filter-bar neu-row" role="search" aria-label={label}>
      <Input
        type="search"
        label={label}
        value={v}
        onChange={(e) => set(e.target.value)}
      />
      <button
        type="button"
        className="neu-action"
        disabled={!v}
        onClick={() => set('')}
      >
        {clear}
      </button>
    </div>
  );
}
