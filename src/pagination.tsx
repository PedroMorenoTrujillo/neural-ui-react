'use client';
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
  visiblePages,
  pages,
  previous = 'Previous',
  next = 'Next',
  pageSize,
  ...state
}: State<number> & {
  label: string;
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
  const start = limit
    ? clamp(page - Math.floor(limit / 2), 1, count - limit + 1)
    : 1;
  const numbers = limit
    ? Array.from({ length: limit }, (_, i) => start + i)
    : Array.from(
        new Set([
          1,
          ...Array.from(
            { length: Math.min(count, 4) },
            (_, i) =>
              Math.min(Math.max(1, count - 3), Math.max(1, page - 1)) + i,
          ),
          count,
        ]),
      )
        .filter((n) => n > 0 && n <= count)
        .sort((a, b) => a - b);
  return (
    <nav className="neu-pagination" aria-label={label}>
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
              pageSize.onChange(Number(v));
              set(1);
            }}
          />
        </div>
      )}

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
          <span key={'gap' + n} className="neu-pagination__ellipsis">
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
    </nav>
  );
}
