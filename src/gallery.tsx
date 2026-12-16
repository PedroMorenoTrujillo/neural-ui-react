'use client';
import { useSlideMotion } from './use-slide-motion.js';
import { useState, type ComponentProps } from 'react';
import { ImageViewer, type ViewerImage } from './image-viewer.js';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Gallery({
  images,
  renderImage,
  renderCaption,
  closeLabel,
  labels,
  contain = true,
  thumbnailsAtStart = false,
  onOpenChange,
  onTransform,
  onImageError,
  showThumbnails = true,
  showCounter = true,
  showItemNavigators = true,
  previewEnabled = true,
  circular = true,
  maxZoom,
  imageLoading,
  previewLabel,
  thumbnailLabel,
  ariaLabel,
  ...state
}: State<number> &
  Pick<
    ComponentProps<typeof ImageViewer>,
    'closeLabel' | 'labels' | 'onOpenChange' | 'onTransform'
  > & {
    renderImage?: (image: ViewerImage) => React.ReactNode;
    renderCaption?: (
      image: ViewerImage & { caption?: string },
    ) => React.ReactNode;
    images: readonly (ViewerImage & { caption?: string })[];
    contain?: boolean;
    showThumbnails?: boolean;
    showCounter?: boolean;
    showItemNavigators?: boolean;
    previewEnabled?: boolean;
    circular?: boolean;
    maxZoom?: number;
    imageLoading?: 'lazy' | 'eager';
    previewLabel?: string;
    thumbnailLabel?: string;
    ariaLabel?: string;
    thumbnailsAtStart?: boolean;
    onImageError?: (img: ViewerImage) => void;
  }) {
  const [value, set] = useValue(state, 0),
    [preview, display] = useState<number>();
  const count = images.length;
  const index = clamp(value, 0, Math.max(0, count - 1));
  const stage = useSlideMotion(
    index,
    count,
    circular,
    false,
    previewEnabled ? '.neu-gallery__preview' : ':scope > :first-child',
  );
  if (!count) return null;
  const img = images[index]!,
    origin = preview ?? index;
  function move(n: number) {
    set(circular ? (n + count) % count : clamp(n, 0, count - 1));
  }
  return (
    <div
      className="neu-gallery-host"
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel}
      tabIndex={previewEnabled ? undefined : 0}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (
          target.closest('dialog') ||
          !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
        )
          return;
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
        e.preventDefault();
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? count - 1
              : index + ((e.key === 'ArrowLeft') === rtl ? 1 : -1);
        move(next);
        if (target.closest('.neu-gallery__thumbnails'))
          e.currentTarget
            .querySelectorAll<HTMLButtonElement>('.neu-gallery__thumbnail')
            [
              circular ? (next + count) % count : clamp(next, 0, count - 1)
            ]?.focus();
      }}
    >
      <div
        className={
          'neu-gallery__surface' +
          (thumbnailsAtStart ? ' neu-gallery__surface--start' : '')
        }
      >
        <div ref={stage} className="neu-gallery__stage">
          {previewEnabled ? (
            <ImageViewer
              {...images[0]!}
              additional={images.slice(1)}
              startIndex={origin}
              circular={circular}
              maxZoom={maxZoom}
              showCounter={showCounter}
              showItemNavigators={showItemNavigators}
              previewLabel={previewLabel}
              closeLabel={closeLabel}
              labels={labels}
              onTransform={onTransform}
              onOpenChange={(open) => {
                display(open ? index : undefined);
                onOpenChange?.(open);
              }}
              onIndexChange={move}
              triggerClassName="neu-gallery__preview"
              trigger={
                renderImage?.(img) ?? (
                  <img
                    className={
                      'neu-gallery__image' +
                      (contain ? ' neu-gallery__image--contain' : '')
                    }
                    src={img.src}
                    loading={imageLoading}
                    alt={img.alt}
                    onError={() => onImageError?.(img)}
                  />
                )
              }
            />
          ) : (
            (renderImage?.(img) ?? (
              <img
                src={img.src}
                alt={img.alt}
                loading={imageLoading}
                className={
                  'neu-gallery__image' +
                  (contain ? ' neu-gallery__image--contain' : '')
                }
                onError={() => onImageError?.(img)}
              />
            ))
          )}
          {showItemNavigators &&
            count > 1 &&
            (['prev', 'next'] as const).map((s) => (
              <button
                type="button"
                key={s}
                disabled={
                  !circular &&
                  (s === 'prev' ? index === 0 : index === count - 1)
                }
                className={'neu-gallery__nav neu-gallery__nav--' + s}
                aria-label={
                  s === 'prev'
                    ? (labels?.previous ?? 'Previous')
                    : (labels?.next ?? 'Next')
                }
                onClick={() => move(index + (s === 'prev' ? -1 : 1))}
              >
                <Icon name={s === 'prev' ? 'previous' : 'next'} size={20} />
              </button>
            ))}
          <div className="neu-gallery__meta" style={{ pointerEvents: 'none' }}>
            {showCounter && (
              <span className="neu-gallery__stage-counter" aria-live="polite">
                {index + 1} / {count}
              </span>
            )}
            {(renderCaption || img.caption) && (
              <p className="neu-gallery__caption">
                {renderCaption?.(img) ?? img.caption}
              </p>
            )}
          </div>
        </div>
        {showThumbnails && (
          <div
            role={thumbnailLabel ? 'group' : undefined}
            aria-label={thumbnailLabel}
            className={
              'neu-gallery__thumbnails' +
              (thumbnailsAtStart ? ' neu-gallery__thumbnails--start' : '')
            }
          >
            {images.map((x, i) => (
              <button
                type="button"
                key={i}
                className={
                  'neu-gallery__thumbnail' +
                  (index === i ? ' neu-gallery__thumbnail--active' : '')
                }
                aria-pressed={i === index}
                onClick={() => move(i)}
              >
                <img alt={x.alt} loading={imageLoading} src={x.src} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
