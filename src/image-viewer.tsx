'use client';
import { useState, type ReactNode } from 'react';
import { Dialog } from './dialog.js';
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
      <Dialog
        open={open}
        onOpenChange={toggle}
        title={current.alt}
        closeLabel={closeLabel}
      >
        <div style={{ overflow: 'auto' }} aria-live="polite">
          <img
            src={current.src}
            alt={current.alt}
            style={{
              width: zoom * 100 + '%',
              transform:
                'rotate(' + degrees + 'deg) scaleX(' + (flipped ? -1 : 1) + ')',
            }}
          />
        </div>
        <label>
          Zoom{' '}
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
        <div className="neu-row">
          {slides.length > 1 && (
            <button
              type="button"
              className="neu-action"
              aria-label={labels?.previous ?? 'Previous'}
              onClick={() => navigate(index - 1)}
            >
              <Icon name="previous" />
            </button>
          )}
          <button
            type="button"
            className="neu-action"
            aria-label={labels?.rotate ?? 'Rotate'}
            onClick={() =>
              change({ ...settings, degrees: (degrees + 90) % 360 })
            }
          >
            <Icon name="rotate" />
          </button>
          <button
            type="button"
            className="neu-action"
            aria-label={labels?.flip ?? 'Flip'}
            aria-pressed={flipped}
            onClick={() => change({ ...settings, flipped: !flipped })}
          >
            <Icon name="flip" />
          </button>
          <button
            type="button"
            className="neu-action"
            onClick={() => change(reset)}
          >
            {labels?.reset ?? 'Reset'}
          </button>
          {slides.length > 1 && (
            <button
              type="button"
              className="neu-action"
              aria-label={labels?.next ?? 'Next'}
              onClick={() => navigate(index + 1)}
            >
              <Icon name="next" />
            </button>
          )}
        </div>
      </Dialog>
    </div>
  );
}
