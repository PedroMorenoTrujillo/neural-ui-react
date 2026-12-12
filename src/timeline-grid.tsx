export function TimelineGrid({
  periods,
  rows,
}: {
  periods: readonly string[];
  rows: readonly { label: string; start: number; end: number }[];
}) {
  return (
    <div className="neu-timeline-grid" style={{ width: '100%' }}>
      {rows.map((r) => (
        <div key={r.label} className="neu-stack">
          <strong className="neu-timeline-grid__row-label">
            {r.label} · {periods[r.start]} – {periods[r.end]}
          </strong>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(' + periods.length + ',minmax(0,1fr))',
            }}
          >
            {periods.map((s, i) => (
              <div
                className={
                  'neu-timeline-grid__slot' +
                  (i >= r.start && i <= r.end
                    ? ' neu-timeline-grid__slot--selected'
                    : '')
                }
                style={{
                  padding: 6,
                  borderBottom:
                    i >= r.start && i <= r.end
                      ? '4px solid var(--neu-primary)'
                      : undefined,
                }}
                key={s}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
