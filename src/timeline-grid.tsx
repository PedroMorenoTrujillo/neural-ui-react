'use client';
import type { Tone } from './shared.js';
export type TimelineActivity = {
  label: string;
  subtitle?: string;
  meta?: string;
  start: number;
  end: number;
  tone?: Tone;
};
export type TimelineRow = { label: string; description?: string } & (
  TimelineActivity | { activities: readonly TimelineActivity[] }
);
export type TimelineGridProps = {
  label?: string;
  minColumnWidth?: string;
  periods: readonly string[];
  periodDescriptions?: readonly string[];
  rows: readonly TimelineRow[];
  selected?: string;
  onSelect?: (label: string) => void;
  slot?: readonly [string, string];
  onSlot?: (row: string, period: string) => void;
  stickyLabels?: boolean;
  density?: 'normal' | 'compact' | 'relaxed';
};
export function TimelineGrid({
  minColumnWidth = '7rem',
  periods,
  periodDescriptions,
  rows,
  label,
  selected,
  onSelect,
  slot,
  onSlot,
  stickyLabels = true,
  density = 'normal',
}: TimelineGridProps) {
  const gridTemplateColumns =
    'repeat(' + periods.length + ',minmax(' + minColumnWidth + ',1fr))';
  return (
    <div
      className={
        'neu-timeline-grid neu-timeline-grid--density-' +
        density +
        (stickyLabels ? ' neu-timeline-grid--sticky-labels' : '')
      }
      role={label ? 'region' : undefined}
      aria-label={label}
      tabIndex={label ? 0 : undefined}
    >
      <div className="neu-timeline-grid__header">
        <div className="neu-timeline-grid__corner" />
        <div
          className="neu-timeline-grid__header-track"
          style={{ gridTemplateColumns }}
        >
          {periods.map((s, i) => (
            <div key={s} className="neu-timeline-grid__column">
              <span className="neu-timeline-grid__column-label">{s}</span>
              {periodDescriptions?.[i] && (
                <span className="neu-timeline-grid__column-desc">
                  {periodDescriptions[i]}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="neu-timeline-grid__body">
        {rows.map((row) => (
          <div className="neu-timeline-grid__row" key={row.label}>
            <div className="neu-timeline-grid__row-label">
              <strong>{row.label}</strong>
              {row.description && <span>{row.description}</span>}
            </div>
            <div
              className="neu-timeline-grid__track"
              style={{ gridTemplateColumns }}
            >
              {periods.map((day, i) => {
                const checked = slot?.[0] === row.label && slot[1] === day,
                  occupied = (
                    'activities' in row ? row.activities : [row]
                  ).some((item) => item.start <= i && i <= item.end),
                  style = { gridColumn: i + 1 },
                  cls =
                    'neu-timeline-grid__slot' +
                    (checked ? ' neu-timeline-grid__slot--selected' : '');
                return onSlot ? (
                  <button
                    key={day}
                    type="button"
                    aria-label={row.label + ' · ' + day}
                    aria-pressed={checked}
                    className={cls + ' neu-timeline-grid__slot-button'}
                    style={style}
                    onClick={() => onSlot(row.label, day)}
                  >
                    {occupied && (
                      <>
                        <span
                          aria-hidden="true"
                          className="neu-timeline-grid__slot-edge"
                        />
                        <span
                          aria-hidden="true"
                          className="neu-timeline-grid__slot-edge"
                        />
                      </>
                    )}
                  </button>
                ) : (
                  <div key={day} className={cls} style={style} />
                );
              })}
              {('activities' in row ? row.activities : [row]).map((item) => {
                const cls =
                  'neu-timeline-grid__item neu-timeline-grid__item--' +
                  (item.tone ?? 'neutral') +
                  (selected === item.label
                    ? ' neu-timeline-grid__item--selected'
                    : '');
                const style = {
                  gridColumn: item.start + 1 + ' / ' + (item.end + 2),
                };
                const content = (
                  <>
                    <span className="neu-timeline-grid__item-title">
                      {item.label}
                    </span>
                    {item.subtitle && (
                      <span className="neu-timeline-grid__item-subtitle">
                        {item.subtitle}
                      </span>
                    )}
                    {item.meta && (
                      <span className="neu-timeline-grid__item-meta">
                        {item.meta}
                      </span>
                    )}
                  </>
                );
                const range = [
                  row.label,
                  item.label,
                  item.subtitle,
                  periods[item.start],
                  periods[item.end],
                ]
                  .filter(Boolean)
                  .join(' · ');
                return onSelect ? (
                  <button
                    key={item.label}
                    type="button"
                    className={cls}
                    style={style}
                    aria-pressed={selected === item.label}
                    aria-description={range}
                    onClick={() => onSelect(item.label)}
                  >
                    {content}
                  </button>
                ) : (
                  <div
                    key={item.label}
                    className={cls}
                    style={style}
                    title={range}
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
