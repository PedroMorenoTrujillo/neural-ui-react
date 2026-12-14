export type MeterGroupProps = {
  label: string;
  items: readonly { label: string; value: number; color?: string }[];
  total?: number;
  height?: number;
  rounded?: boolean;
  showLegend?: boolean;
};
export function MeterGroup({
  label,
  items,
  total = 0,
  height = 12,
  rounded = true,
  showLegend = true,
}: MeterGroupProps) {
  const values = items.map((i) =>
      Number.isFinite(i.value) ? Math.max(0, i.value) : 0,
    ),
    sum = values.reduce((s, v) => s + v, 0);
  const max = Math.max(sum, Number.isFinite(total) ? total : 0) || 1;
  const roundPercent = (n: number) => Math.round(n * 10) / 10;
  const percent = values.map((v) => (v / max) * 100);
  return (
    <div
      className={
        'neu-meter-group' + (rounded ? ' neu-meter-group--rounded' : '')
      }
      role="group"
      aria-label={label}
    >
      <div
        className="neu-meter-group__bar"
        style={{ height: Math.max(1, height) }}
        role="meter"
        aria-label={label}
        aria-valuenow={sum}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={items
          .map((item, i) => item.label + ' ' + roundPercent(percent[i]!) + '%')
          .join(', ')}
      >
        {items.map((item, i) => (
          <span
            key={item.label}
            data-index={i % 5}
            className="neu-meter-group__segment"
            style={{ background: item.color, width: percent[i] + '%' }}
          />
        ))}
      </div>
      {showLegend && (
        <ul className="neu-meter-group__legend">
          {items.map((item, i) => (
            <li className="neu-meter-group__legend-item" key={item.label}>
              <span
                aria-hidden="true"
                data-index={i % 5}
                className="neu-meter-group__legend-dot"
                style={{ background: item.color }}
              />
              <span className="neu-meter-group__legend-label">
                {item.label}
              </span>
              <span className="neu-meter-group__legend-value">
                {roundPercent(percent[i]!)}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
