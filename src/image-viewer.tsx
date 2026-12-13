'use client';
import { useState, type ReactNode } from 'react';
import { ModalFrame } from './modal-frame.js';
import { Icon } from './icons.js';
export type ViewerImage = { src: string; alt: string };
export type ViewerSettings = {
  zoom: number;
  degrees: number;
  flipped: boolean;
};
const reset = { zoom: 1, degrees: 0, flipped: false };
export function ImageViewer({
  src,
  alt,
  closeLabel,
  additional = [],
  trigger,
  triggerClassName,
  onOpenChange,
  onTransform,
  labels,
  onIndexChange,
}: ViewerImage & {
  closeLabel?: string;
  additional?: readonly ViewerImage[];
  trigger?: ReactNode;
  triggerClassName?: string;
  onOpenChange?: (open: boolean) => void;
  onTransform?: (settings: ViewerSettings) => void;
  onIndexChange?: (index: number) => void;
  labels?: {
    rotate: string;
    flip: string;
    reset: string;
    previous: string;
    next: string;
  };
}) {
  const [open, set] = useState(false),
    [settings, apply] = useState(reset),
    [index, move] = useState(0);
  const slides = [{ src, alt }, ...additional],
    current = slides[index] ?? slides[0]!,
    { zoom, degrees, flipped } = settings;
  function change(s: ViewerSettings) {
    apply(s);
    onTransform?.(s);
  }
  function navigate(n: number) {
    const target = (n + slides.length) % slides.length;
    change(reset);
    move(target);
    onIndexChange?.(target);
  }
  function toggle(value: boolean) {
    if (value) {
      move(0);
      change(reset);
    }
    set(value);
    onOpenChange?.(value);
  }
  return (
    <div
      onKeyDown={(e) => {
        if (!open || e.target instanceof HTMLInputElement || slides.length < 2)
          return;
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        navigate(
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? slides.length - 1
              : index + ((e.key === 'ArrowLeft') === rtl ? 1 : -1),
        );
      }}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        className={triggerClassName ?? 'neu-action'}
        onClick={() => toggle(true)}
      >
        {trigger ?? <img width={72} src={src} alt={alt} />}
      </button>
      <ModalFrame
        className="neu-iv"
        open={open}
        onOpenChange={toggle}
        label={current.alt}
      >
        <div className="neu-iv__overlay">
          <div className="neu-iv__toolbar">
            <span className="neu-iv__counter">
              {index + 1} / {slides.length}
            </span>
            <div className="neu-iv__toolbar-actions">
              <button
                className="neu-iv__btn"
                type="button"
                aria-label={labels?.rotate ?? 'Rotate'}
                onClick={() =>
                  change({ ...settings, degrees: (degrees + 90) % 360 })
                }
              >
                <Icon name="rotate" />
              </button>
              <button
                className="neu-iv__btn"
                type="button"
                aria-label={labels?.flip ?? 'Flip'}
                aria-pressed={flipped}
                onClick={() => change({ ...settings, flipped: !flipped })}
              >
                <Icon name="flip" />
              </button>
              <button
                className="neu-iv__btn"
                type="button"
                aria-label={labels?.reset ?? 'Reset'}
                onClick={() => change(reset)}
              >
                <Icon name="reset" />
              </button>
              <button
                className="neu-iv__btn neu-iv__btn--close"
                autoFocus
                type="button"
                aria-label={closeLabel ?? 'Close'}
                onClick={() => toggle(false)}
              >
                <Icon name="close" />
              </button>
            </div>
          </div>
          <div className="neu-iv__stage">
            <img
              className="neu-iv__img"
              src={current.src}
              alt={current.alt}
              style={{
                transform:
                  'rotate(' +
                  degrees +
                  'deg) scale(' +
                  zoom +
                  ') scaleX(' +
                  (flipped ? -1 : 1) +
                  ')',
              }}
            />
            <div className="neu-iv__caption" aria-live="polite">
              {current.alt}
            </div>
          </div>
          <label className="neu-iv__zoom">
            Zoom
            <input
              type="range"
              min={1}
              max={4}
              step={0.25}
              value={zoom}
              onChange={(e) =>
                change({ ...settings, zoom: e.target.valueAsNumber })
              }
            />
          </label>
          {slides.length > 1 && (
            <>
              <button
                type="button"
                className="neu-iv__arrow neu-iv__arrow--prev"
                aria-label={labels?.previous ?? 'Previous'}
                onClick={() => navigate(index - 1)}
              >
                <Icon name="previous" />
              </button>
              <button
                type="button"
                className="neu-iv__arrow neu-iv__arrow--next"
                aria-label={labels?.next ?? 'Next'}
                onClick={() => navigate(index + 1)}
              >
                <Icon name="next" />
              </button>
            </>
          )}
        </div>
      </ModalFrame>
    </div>
  );
}
