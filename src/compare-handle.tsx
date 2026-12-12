'use client';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function CompareHandle({
  label,
  ...state
}: State<number> & { label: string }) {
  const [v, set] = useValue(state, 50);
  return (
    <input
      aria-label={label}
      dir="ltr"
      type="range"
      min="0"
      max="100"
      value={v}
      onChange={(e) => set(e.target.valueAsNumber)}
    />
  );
}
