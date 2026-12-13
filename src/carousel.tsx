'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Carousel({
  slides,
  label,
  previous = 'Previous',
  next = 'Next',
  vertical = false,
  verticalViewPortHeight = '20rem',
  circular = false,
  showIndicators = true,
  showNavigators = true,
  autoplayInterval = 0,
  emptyLabel = 'No slides',
  pauseLabel = 'Pause',
  playLabel = 'Play',
  ...state
}: State<number> & {
  slides: readonly ReactNode[];
  label: string;
  previous?: string;
  next?: string;
  vertical?: boolean;
  verticalViewPortHeight?: string | number;
  circular?: boolean;
  showIndicators?: boolean;
  showNavigators?: boolean;
  autoplayInterval?: number;
  emptyLabel?: string;
  pauseLabel?: string;
  playLabel?: string;
}) {
  const [value, set] = useValue(state, 0);
  const count = slides.length;
  const [paused, pause] = useState(false),
    [hover, point] = useState(false),
    [reduce, preferReduced] = useState(false);
  const index = clamp(Math.trunc(value), 0, Math.max(0, count - 1));
  const autoplay = autoplayInterval > 0 && count > 1;
  useEffect(() => {
    if (!autoplay || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => preferReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [autoplay]);
  const running = autoplay && !paused && !hover && !reduce;
  useEffect(() => {
    if (!running) return;
    const handle = setTimeout(() => set((index + 1) % count), autoplayInterval);
    return () => clearTimeout(handle);
  }, [index, autoplayInterval, count, running, set]);
  if (!count)
    return (
      <div className="neu-carousel-host">
        <section className="neu-carousel__root" aria-label={label}>
          <div className="neu-carousel__empty" role="status">
            {emptyLabel}
          </div>
        </section>
      </div>
    );
  function move(i: number) {
    const target = circular ? (i + count) % count : clamp(i, 0, count - 1);
    if (target !== index) set(target);
  }
  function nav(back: boolean) {
    return (
      showNavigators &&
      count > 1 && (
        <button
          type="button"
          className="neu-carousel__nav"
          aria-label={back ? previous : next}
          disabled={!circular && (back ? index === 0 : index === count - 1)}
          onClick={() => move(index + (back ? -1 : 1))}
        >
          <span
            style={{
              display: 'inline-flex',
              transform: vertical ? 'rotate(90deg)' : undefined,
            }}
          >
            <Icon name={back ? 'previous' : 'next'} size={20} />
          </span>
        </button>
      )
    );
  }
  return (
    <div
      className={
        'neu-carousel-host' + (vertical ? ' neu-carousel--vertical' : '')
      }
    >
      <section
        tabIndex={0}
        aria-label={label}
        className="neu-carousel__root"
        onMouseEnter={() => point(true)}
        onMouseLeave={() => point(false)}
        onFocus={(e) => {
          if (
            autoplay &&
            !(e.target as HTMLElement).closest('.neu-carousel__autoplay')
          )
            pause(true);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
          const forward = vertical
              ? 'ArrowDown'
              : rtl
                ? 'ArrowLeft'
                : 'ArrowRight',
            back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
          if (![forward, back, 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          move(
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? count - 1
                : index + (e.key === forward ? 1 : -1),
          );
        }}
      >
        <div className="neu-carousel__content">
          {nav(true)}
          <div
            className="neu-carousel__viewport"
            style={
              vertical
                ? { blockSize: verticalViewPortHeight, overflowY: 'auto' }
                : undefined
            }
            aria-live={running ? 'off' : 'polite'}
            aria-atomic="true"
          >
            <div className="neu-carousel__track">
              <div className="neu-carousel__item" key={index}>
                {slides[index]}
              </div>
            </div>
          </div>
          {nav(false)}
        </div>
        {count > 1 && (
          <div className="neu-carousel__controls">
            {showIndicators && (
              <div
                className="neu-carousel__indicators"
                role="group"
                aria-label={label}
              >
                {slides.map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    className={
                      index === i ? 'neu-carousel__indicator--active' : ''
                    }
                    aria-pressed={index === i}
                    aria-current={index === i ? 'true' : undefined}
                    aria-label={label + ' ' + (i + 1) + ' / ' + count}
                    onClick={() => move(i)}
                  >
                    <span aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            {autoplay && !reduce && (
              <button
                type="button"
                className="neu-carousel__autoplay"
                aria-label={paused ? playLabel : pauseLabel}
                aria-pressed={paused}
                onClick={() => pause(!paused)}
              >
                {paused ? '▶' : 'Ⅱ'}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
