'use client';
import { useId, type ReactNode } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
import { TabPanel } from './tab-panel.js';
export function Tabs({
  label,
  items,
  flush = false,
  panel: Panel = TabPanel,
  activation = 'manual',
  ...state
}: State<string> & {
  label: string;
  panel?: typeof TabPanel;
  flush?: boolean;
  activation?: 'manual' | 'automatic';
  items: readonly {
    id: string;
    label: ReactNode;
    disabled?: boolean;
    badge?: ReactNode;
    content: ReactNode;
  }[];
}) {
  const base = useId(),
    [selected, set] = useValue(state, items.find((x) => !x.disabled)?.id ?? '');
  const enabled = items.map((_, i) => i).filter((i) => !items[i]?.disabled);
  const v = items.some((x) => x.id === selected && !x.disabled)
    ? selected
    : items.find((x) => !x.disabled)?.id;
  return (
    <div className={flush ? 'neu-tabs neu-tabs--flush' : 'neu-tabs'}>
      <div role="tablist" className="neu-tabs__nav" aria-label={label}>
        {items.map(({ id, label, badge, disabled }, i) => (
          <button
            type="button"
            className={
              'neu-tabs__tab' +
              (disabled ? ' neu-tabs__tab--disabled' : '') +
              (id === v ? ' neu-tabs__tab--active' : '')
            }
            key={id}
            id={base + 'tab' + i}
            role="tab"
            disabled={disabled}
            aria-selected={id === v}
            tabIndex={id === v ? 0 : -1}
            aria-controls={base + 'panel' + i}
            onClick={() => set(id)}
            onKeyDown={(e) => {
              if (!['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(e.key))
                return;
              e.preventDefault();
              const step =
                (getComputedStyle(e.currentTarget).direction === 'rtl'
                  ? -1
                  : 1) * (e.key === 'ArrowRight' ? 1 : -1);
              const j =
                enabled[
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? enabled.length - 1
                      : (enabled.indexOf(i) + step + enabled.length) %
                        enabled.length
                ];
              if (j === undefined) return;
              if (activation === 'automatic') set(items[j]!.id);
              document.getElementById(base + 'tab' + j)?.focus();
            }}
          >
            {label}
            {badge != null && (
              <span className="neu-tabs__tab-badge">{badge}</span>
            )}
          </button>
        ))}
      </div>
      <div className="neu-tabs__panels">
        {items.map(({ id, content }, i) => (
          <Panel
            key={id}
            id={base + 'panel' + i}
            labelledBy={base + 'tab' + i}
            active={id === v}
          >
            {content}
          </Panel>
        ))}
      </div>
    </div>
  );
}
