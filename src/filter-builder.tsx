'use client';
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
            <select
              className="neu-control"
              aria-label={fields.join(', ')}
              value={r.field}
              onChange={(e) => change({ field: e.target.value })}
            >
              {fields.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              className="neu-control"
              aria-label="= > <"
              value={r.op}
              onChange={(e) =>
                change({ op: e.target.value as FilterRule['op'] })
              }
            >
              {['=', '>', '<'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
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
