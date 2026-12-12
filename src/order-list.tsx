'use client';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function OrderList({
  label,
  up = 'Up',
  down = 'Down',
  ...state
}: State<readonly string[]> & { label: string; up?: string; down?: string }) {
  const [items, set] = useValue<readonly string[]>(state, []);
  function move(i: number, j: number) {
    const next = [...items];
    next.splice(j, 0, ...next.splice(i, 1));
    set(next);
  }
  return (
    <ol aria-label={label} className="neu-order-list__items">
      {items.map((s, i) => (
        <li className="neu-row" key={s}>
          {s}
          <button
            type="button"
            className="neu-action"
            aria-label={up + ' ' + s}
            disabled={!i}
            onClick={() => move(i, i - 1)}
          >
            ↑
          </button>
          <button
            type="button"
            className="neu-action"
            aria-label={down + ' ' + s}
            disabled={i === items.length - 1}
            onClick={() => move(i, i + 1)}
          >
            ↓
          </button>
        </li>
      ))}
    </ol>
  );
}
