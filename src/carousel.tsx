'use client';
import { useSlideMotion } from './use-slide-motion.js';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Carousel({
  slides,
  header,
  footer,
  label,
  numVisible = 1,
  numScroll = 1,
  indicatorLabel,
  responsive = false,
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
  header?: ReactNode;
  footer?: ReactNode;
  slides: readonly ReactNode[];
  numVisible?: number;
  numScroll?: number;
  indicatorLabel?: string;
  responsive?: boolean;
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
  const [compact, resize] = useState(false);
  useEffect(() => {
    if (!responsive || !window.matchMedia) return;
    const media = window.matchMedia('(max-width: 640px)');
    const sync = () => resize(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [responsive]);
  const visible =
    (responsive && compact) || !Number.isFinite(numVisible)
      ? 1
      : Math.max(1, Math.min(slides.length, Math.floor(numVisible)));
  const stride = Number.isFinite(numScroll)
    ? clamp(Math.trunc(numScroll), 1, visible)
    : 1;
  const count = slides.length
    ? 1 + Math.ceil((slides.length - visible) / stride)
    : 0;
  const [paused, pause] = useState(false),
    [hover, point] = useState(false),
    [reduce, preferReduced] = useState(false);
  const index = clamp(Math.trunc(value), 0, Math.max(0, count - 1));
  const lastCorrection = useRef<number | null>(null);
  useEffect(() => {
    if (!count || index === value) lastCorrection.current = null;
    else if (lastCorrection.current !== index) {
      lastCorrection.current = index;
      set(index);
    }
  }, [count, index, value, set]);
  const track = useSlideMotion(
    index,
    count,
    circular || autoplayInterval > 0,
    vertical,
  );
  const first = Math.max(0, Math.min(index * stride, slides.length - visible));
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
          <svg
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d={
                vertical
                  ? back
                    ? 'm6 15 6-6 6 6'
                    : 'm6 9 6 6 6-6'
                  : back
                    ? 'm15 18-6-6 6-6'
                    : 'm9 18 6-6-6-6'
              }
            />
          </svg>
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
        {header}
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
            <div
              ref={track}
              className="neu-carousel__track"
              style={
                visible > 1
                  ? {
                      gridTemplateColumns:
                        'repeat(' + visible + ',minmax(0,1fr))',
                    }
                  : undefined
              }
            >
              {slides.slice(first, first + visible).map((slide, i) => (
                <div className="neu-carousel__item" key={first + i}>
                  {slide}
                </div>
              ))}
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
                aria-label={indicatorLabel || label}
              >
                {Array.from({ length: count }, (_, i) => (
                  <button
                    type="button"
                    key={i}
                    className={
                      index === i ? 'neu-carousel__indicator--active' : ''
                    }
                    aria-pressed={index === i}
                    aria-current={index === i ? 'true' : undefined}
                    aria-label={
                      (indicatorLabel || label) + ' ' + (i + 1) + ' / ' + count
                    }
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
        {footer}
      </section>
    </div>
  );
}
