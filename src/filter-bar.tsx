'use client';
import { Input } from './input.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function FilterBar({
  label,
  clear = 'Clear',
  filters = [],
  ...state
}: State<string> & {
  label: string;
  clear?: string;
  filters?: readonly {
    label: string;
    active: boolean;
    onChange: (active: boolean) => void;
  }[];
}) {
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
      {filters.map((f) => (
        <button
          type="button"
          className="neu-action"
          key={f.label}
          aria-pressed={f.active}
          onClick={() => f.onChange(!f.active)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
