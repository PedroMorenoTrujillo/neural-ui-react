'use client';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Pagination({
  label,
  pages,
  previous = 'Previous',
  next = 'Next',
  ...state
}: State<number> & {
  label: string;
  pages: number;
  previous?: string;
  next?: string;
}) {
  const [v, set] = useValue(state, 1),
    count = Math.max(1, Math.trunc(pages)),
    page = clamp(v, 1, count);
  const numbers = Array.from(new Set([1, page - 1, page, page + 1, count]))
    .filter((n) => n > 0 && n <= count)
    .sort((a, b) => a - b);
  return (
    <nav className="neu-pagination" aria-label={label}>
      <button
        type="button"
        aria-label={previous}
        className="neu-pagination__btn neu-pagination__btn--nav"
        disabled={page <= 1}
        onClick={() => set(page - 1)}
      >
        ‹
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
        ›
      </button>
    </nav>
  );
}
