'use client';
import type { ReactNode } from 'react';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Carousel({
  slides,
  label,
  previous = 'Previous',
  next = 'Next',
  vertical = false,
  circular = false,
  showIndicators = true,
  showNavigators = true,
  ...state
}: State<number> & {
  slides: readonly ReactNode[];
  label: string;
  previous?: string;
  next?: string;
  vertical?: boolean;
  circular?: boolean;
  showIndicators?: boolean;
  showNavigators?: boolean;
}) {
  const [value, set] = useValue(state, 0);
  const count = slides.length;
  if (!count) return null;
  const index = clamp(Math.trunc(value), 0, count - 1);
  function move(i: number) {
    const target = circular ? (i + count) % count : clamp(i, 0, count - 1);
    if (target !== index) set(target);
  }
  function nav(back: boolean) {
    return (
      showNavigators && (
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
            aria-live="polite"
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
        {showIndicators && (
          <div className="neu-carousel__controls">
            <div className="neu-carousel__indicators">
              {slides.map((_, i) => (
                <button
                  type="button"
                  key={i}
                  className={
                    index === i ? 'neu-carousel__indicator--active' : ''
                  }
                  aria-current={index === i ? 'true' : undefined}
                  aria-label={label + ' ' + (i + 1) + ' / ' + count}
                  onClick={() => move(i)}
                >
                  <span />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
