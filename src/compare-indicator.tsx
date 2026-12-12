import { clamp } from './shared.js';
export function CompareIndicator({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <output className="neu-surface" style={{ display: 'inline-block' }}>
      {label} {clamp(value)}%
    </output>
  );
}
