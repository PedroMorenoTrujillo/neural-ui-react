'use client';
import type { ReactNode } from 'react';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Carousel({
  slides,
  label,
  previous = 'Previous',
  next = 'Next',
  ...state
}: State<number> & {
  slides: readonly ReactNode[];
  label: string;
  previous?: string;
  next?: string;
}) {
  const [value, set] = useValue(state, 0);
  if (!slides.length) return null;
  const i = clamp(Math.trunc(value), 0, slides.length - 1);
  return (
    <section className="neu-carousel__root" aria-label={label}>
      <div className="neu-carousel__viewport" aria-live="polite">
        <div className="neu-carousel__item">{slides[i]}</div>
      </div>
      <div className="neu-row">
        <button
          type="button"
          className="neu-action"
          onClick={() => set((i + slides.length - 1) % slides.length)}
        >
          {previous}
        </button>
        {i + 1} / {slides.length}
        <button
          type="button"
          className="neu-action"
          onClick={() => set((i + 1) % slides.length)}
        >
          {next}
        </button>
      </div>
    </section>
  );
}
