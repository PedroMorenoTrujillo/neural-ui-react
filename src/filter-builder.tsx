'use client';
import { Select } from './select.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export type FilterRule = { field: string; op: '=' | '>' | '<'; value: string };
export function FilterBuilder({
  fields,
  add = 'Add',
  remove = 'Remove',
  ...state
}: State<readonly FilterRule[]> & {
  fields: readonly string[];
  add?: string;
  remove?: string;
}) {
  const [rules, set] = useValue<readonly FilterRule[]>(state, []);
  return (
    <div className="neu-stack">
      {rules.map((r, i) => {
        const change = (v: Partial<FilterRule>) =>
          set(rules.map((x, j) => (i === j ? { ...x, ...v } : x)));
        return (
          <div className="neu-row" key={i}>
            <Select
              label={fields.join(', ')}
              value={r.field}
              options={fields.map((value) => ({ value, label: value }))}
              onValueChange={(field) => change({ field })}
            />
            <Select
              label="= > <"
              value={r.op}
              options={['=', '>', '<'].map((value) => ({
                value,
                label: value,
              }))}
              onValueChange={(op) => change({ op: op as FilterRule['op'] })}
            />
            <input
              type="number"
              className="neu-control"
              aria-label={r.field + ' ' + r.op}
              value={r.value}
              onChange={(e) => change({ value: e.target.value })}
            />
            <button
              type="button"
              className="neu-action"
              onClick={() => set(rules.filter((_, j) => i !== j))}
            >
              {remove}
            </button>
          </div>
        );
      })}
      <button
        className="neu-action"
        type="button"
        disabled={!fields.length}
        onClick={() =>
          set([...rules, { field: fields[0]!, op: '=', value: '' }])
        }
      >
        {add}
      </button>
    </div>
  );
}
