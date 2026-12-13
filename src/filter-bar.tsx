'use client';
import { Input } from './input.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function FilterBar({
  label,
  clearable = true,
  searchable = true,
  onClear,
  clear = 'Clear',
  filters = [],
  ...state
}: State<string> & {
  clearable?: boolean;
  label: string;
  searchable?: boolean;
  onClear?: () => void;
  clear?: string;
  filters?: readonly {
    label: string;
    active: boolean;
    onChange: (active: boolean) => void;
  }[];
}) {
  const [v, set] = useValue(state, '');
  if (!searchable)
    return (
      <div
        className="neu-filter-bar neu-filter-bar--multi"
        role="group"
        aria-label={label}
      >
        <div className="neu-filter-bar__chips">
          {filters.map((f) => (
            <button
              type="button"
              className={
                'neu-filter-bar__chip' +
                (f.active ? ' neu-filter-bar__chip--active' : '')
              }
              aria-pressed={f.active}
              key={f.label}
              onClick={() => f.onChange(!f.active)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {clearable && (
          <button
            type="button"
            className="neu-filter-bar__clear"
            onClick={() => {
              if (onClear) onClear();
              else
                filters
                  .filter((f) => f.active)
                  .forEach((f) => f.onChange(false));
            }}
          >
            {clear}
          </button>
        )}
      </div>
    );
  return (
    <div className="neu-filter-bar neu-row" role="search" aria-label={label}>
      <Input
        type="search"
        label={label}
        value={v}
        onChange={(e) => set(e.target.value)}
      />
      {clearable && (
        <button
          type="button"
          className="neu-action"
          disabled={!v}
          onClick={() => set('')}
        >
          {clear}
        </button>
      )}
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
