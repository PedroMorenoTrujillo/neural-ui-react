export function MeterGroup({
  label,
  items,
}: {
  label: string;
  items: readonly { label: string; value: number; color: string }[];
}) {
  const sum = items.reduce((s, i) => s + Math.max(0, i.value), 0);
  return (
    <div
      className="neu-meter-group"
      style={{ width: '100%' }}
      role="group"
      aria-label={label}
    >
      <div className="neu-meter-group__bar">
        {items.map((i) => (
          <span
            key={i.label}
            className="neu-meter-group__segment"
            style={{
              background: i.color,
              width: (100 * Math.max(0, i.value)) / (sum || 1) + '%',
            }}
          />
        ))}
      </div>
      <ul className="neu-meter-group__legend">
        {items.map((i) => (
          <li key={i.label} className="neu-meter-group__legend-item">
            <span
              className="neu-meter-group__legend-dot"
              style={{ background: i.color }}
            />
            {i.label} {i.value}
          </li>
        ))}
      </ul>
    </div>
  );
}
