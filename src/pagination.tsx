'use client';
import { Button } from './button.js';
import { Select } from './select.js';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
function PageArrow({ previous = false }: { previous?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points={previous ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
    </svg>
  );
}
export function Pagination({
  label,
  compact = false,
  visiblePages,
  pages,
  previous = 'Previous',
  next = 'Next',
  pageSize,
  ...state
}: State<number> & {
  label: string;
  compact?: boolean;
  visiblePages?: number;
  pages: number;
  pageSize?: {
    label: string;
    value: number;
    options: readonly number[];
    onChange: (size: number) => void;
  };
  previous?: string;
  next?: string;
}) {
  const [v, set] = useValue(state, 1),
    count = Math.max(1, Math.trunc(pages)),
    page = clamp(v, 1, count);
  const limit =
    visiblePages === undefined || !Number.isFinite(visiblePages)
      ? undefined
      : clamp(Math.trunc(visiblePages), 1, Math.min(count, 100));
  const width = limit ?? Math.min(5, count);
  // Keep the first, current and last pages reachable as the window moves.
  const inside = count > width && width >= 3;
  const length = inside ? width - 2 : width;
  const start = clamp(
    page - Math.floor(length / 2),
    inside ? 2 : 1,
    count - length + (inside ? 0 : 1),
  );
  const windowPages = Array.from({ length }, (_, i) => start + i);
  const numbers = inside ? [1, ...windowPages, count] : windowPages;
  return (
    <nav
      className={
        compact ? 'neu-pagination neu-pagination--compact' : 'neu-pagination'
      }
      aria-label={label}
    >
      {pageSize && (
        <div className="neu-pagination__size">
          <Select
            staticLabel
            className="neu-select--sm"
            label={pageSize.label}
            value={String(pageSize.value)}
            options={pageSize.options.map((n) => ({
              label: String(n),
              value: String(n),
            }))}
            onValueChange={(v) => {
              const size = Number(v);
              if (!Number.isFinite(size) || size <= 0) return;
              const first = (page - 1) * pageSize.value;
              pageSize.onChange(size);
              set(Math.floor(first / size) + 1);
            }}
          />
        </div>
      )}

      {compact ? (
        <>
          <Button
            size="sm"
            tone="neutral"
            disabled={page <= 1}
            onClick={() => set(page - 1)}
          >
            {previous}
          </Button>
          <span aria-live="polite" aria-atomic="true">
            {page} / {count}
          </span>
          <Button
            size="sm"
            tone="neutral"
            disabled={page >= count}
            onClick={() => set(page + 1)}
          >
            {next}
          </Button>
        </>
      ) : (
        <>
          <button
            type="button"
            aria-label={previous}
            className="neu-pagination__btn neu-pagination__btn--nav"
            disabled={page <= 1}
            onClick={() => set(page - 1)}
          >
            <PageArrow previous />
          </button>
          {numbers.flatMap((n, i) => [
            i > 0 && n - numbers[i - 1]! > 1 ? (
              <span
                aria-hidden="true"
                key={'gap' + n}
                className="neu-pagination__ellipsis"
              >
                …
              </span>
            ) : null,
            <button
              key={n}
              type="button"
              className={
                'neu-pagination__btn' +
                (n === page ? ' neu-pagination__btn--active' : '')
              }
              aria-current={n === page ? 'page' : undefined}
              onClick={() => set(n)}
            >
              {n}
            </button>,
          ])}
          <button
            type="button"
            className="neu-pagination__btn neu-pagination__btn--nav"
            aria-label={next}
            disabled={page >= count}
            onClick={() => set(page + 1)}
          >
            <PageArrow />
          </button>
        </>
      )}
    </nav>
  );
}
