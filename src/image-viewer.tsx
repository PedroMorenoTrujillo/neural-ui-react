'use client';
import { useSlideMotion } from './use-slide-motion.js';
import { useState, type ReactNode } from 'react';
import { ModalFrame } from './modal-frame.js';
import { Icon } from './icons.js';
export type ViewerImage = { src: string; alt: string };
export type ViewerSettings = {
  zoom: number;
  degrees: number;
  flipped: boolean;
  flippedY?: boolean;
};
const reset: ViewerSettings = { zoom: 1, degrees: 0, flipped: false };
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
  startIndex = 0,
  circular = true,
  maxZoom = 4,
  showCounter = true,
  showItemNavigators = true,
  previewLabel,
}: ViewerImage & {
  startIndex?: number;
  circular?: boolean;
  maxZoom?: number;
  showCounter?: boolean;
  showItemNavigators?: boolean;
  previewLabel?: string;
  closeLabel?: string;
  additional?: readonly ViewerImage[];
  trigger?: ReactNode;
  triggerClassName?: string;
  onOpenChange?: (open: boolean) => void;
  onTransform?: (settings: ViewerSettings) => void;
  onIndexChange?: (index: number) => void;
  labels?: {
    rotate: string;
    rotateLeft?: string;
    flipVertical?: string;
    download?: string;
    toolbar?: string;
    zoomIn?: string;
    zoomOut?: string;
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
  const stage = useSlideMotion(index, slides.length, circular);
  const max = Number.isFinite(maxZoom) ? Math.max(1, maxZoom) : 4;
  function change(s: ViewerSettings) {
    apply(s);
    onTransform?.(s);
  }
  function navigate(n: number) {
    const target = circular
      ? (n + slides.length) % slides.length
      : Math.max(0, Math.min(slides.length - 1, n));
    if (target === index) return;
    change(reset);
    move(target);
    onIndexChange?.(target);
  }
  function toggle(value: boolean) {
    if (value) {
      move(Math.max(0, Math.min(slides.length - 1, startIndex)));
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
        aria-label={
          previewLabel
            ? previewLabel + ' · ' + (slides[startIndex]?.alt ?? alt)
            : undefined
        }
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
            {showCounter && (
              <span className="neu-iv__counter">
                {index + 1} / {slides.length}
              </span>
            )}
            <div
              className="neu-iv__toolbar-actions"
              role={labels?.toolbar ? 'group' : undefined}
              aria-label={labels?.toolbar}
            >
              {labels?.zoomOut && (
                <button
                  type="button"
                  className="neu-iv__btn"
                  aria-label={labels.zoomOut}
                  disabled={zoom <= 1}
                  onClick={() =>
                    change({ ...settings, zoom: Math.max(1, zoom - 0.25) })
                  }
                >
                  <Icon size={24} name="zoom-out" />
                </button>
              )}
              {labels?.zoomIn && (
                <button
                  type="button"
                  className="neu-iv__btn"
                  aria-label={labels.zoomIn}
                  disabled={zoom >= max}
                  onClick={() =>
                    change({ ...settings, zoom: Math.min(max, zoom + 0.25) })
                  }
                >
                  <Icon size={24} name="zoom-in" />
                </button>
              )}
              {labels?.rotateLeft && (
                <button
                  type="button"
                  className="neu-iv__btn"
                  aria-label={labels.rotateLeft}
                  onClick={() =>
                    change({ ...settings, degrees: (degrees + 270) % 360 })
                  }
                >
                  <Icon size={24} name="rotate-counterclockwise" />
                </button>
              )}
              {labels?.flipVertical && (
                <button
                  type="button"
                  className="neu-iv__btn"
                  aria-label={labels.flipVertical}
                  aria-pressed={!!settings.flippedY}
                  onClick={() =>
                    change({ ...settings, flippedY: !settings.flippedY })
                  }
                >
                  <Icon size={24} name="flip-vertical" />
                </button>
              )}
              {labels?.download && (
                <button
                  type="button"
                  className="neu-iv__btn"
                  aria-label={labels.download}
                  onClick={() => {
                    const file = document.createElement('a');
                    file.href = current.src;
                    file.download = '';
                    if (
                      file.origin === location.origin ||
                      file.protocol === 'blob:' ||
                      file.protocol === 'data:'
                    )
                      file.click();
                    else if (
                      file.protocol === 'https:' ||
                      file.protocol === 'http:'
                    ) {
                      file.removeAttribute('download');
                      file.target = '_blank';
                      file.rel = 'noopener noreferrer';
                      file.click();
                    }
                  }}
                >
                  <Icon size={24} name="download" />
                </button>
              )}
              <button
                className="neu-iv__btn"
                type="button"
                aria-label={labels?.rotate ?? 'Rotate'}
                onClick={() =>
                  change({ ...settings, degrees: (degrees + 90) % 360 })
                }
              >
                <Icon size={24} name="rotate-clockwise" />
              </button>
              <button
                className="neu-iv__btn"
                type="button"
                aria-label={labels?.flip ?? 'Flip'}
                aria-pressed={flipped}
                onClick={() => change({ ...settings, flipped: !flipped })}
              >
                <Icon size={24} name="flip-horizontal" />
              </button>
              <button
                className="neu-iv__btn"
                type="button"
                aria-label={labels?.reset ?? 'Reset'}
                onClick={() => change(reset)}
              >
                <Icon size={24} name="reset-transform" />
              </button>
              <button
                className="neu-iv__btn neu-iv__btn--close"
                autoFocus
                type="button"
                aria-label={closeLabel ?? 'Close'}
                onClick={() => toggle(false)}
              >
                <Icon size={24} name="close" />
              </button>
            </div>
          </div>
          <div ref={stage} className="neu-iv__stage">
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
                  ') scaleY(' +
                  (settings.flippedY ? -1 : 1) +
                  ')',
              }}
            />
          </div>
          <div className="neu-iv__caption" aria-live="polite">
            {current.alt}
          </div>
          <label className="neu-iv__zoom">
            Zoom
            <input
              type="range"
              min={1}
              max={max}
              step={0.25}
              value={zoom}
              onChange={(e) =>
                change({ ...settings, zoom: e.target.valueAsNumber })
              }
            />
          </label>
          {showItemNavigators && slides.length > 1 && (
            <>
              <button
                type="button"
                className="neu-iv__arrow neu-iv__arrow--prev"
                aria-label={labels?.previous ?? 'Previous'}
                disabled={!circular && index === 0}
                onClick={() => navigate(index - 1)}
              >
                <Icon size={24} name="previous" />
              </button>
              <button
                type="button"
                className="neu-iv__arrow neu-iv__arrow--next"
                aria-label={labels?.next ?? 'Next'}
                disabled={!circular && index === slides.length - 1}
                onClick={() => navigate(index + 1)}
              >
                <Icon size={24} name="next" />
              </button>
            </>
          )}
        </div>
      </ModalFrame>
    </div>
  );
}
