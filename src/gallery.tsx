'use client';
import { useState, type ComponentProps } from 'react';
import { ImageViewer, type ViewerImage } from './image-viewer.js';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Gallery({
  images,
  closeLabel,
  labels,
  contain = true,
  thumbnailsAtStart = false,
  onOpenChange,
  onTransform,
  onImageError,
  ...state
}: State<number> &
  Pick<
    ComponentProps<typeof ImageViewer>,
    'closeLabel' | 'labels' | 'onOpenChange' | 'onTransform'
  > & {
    images: readonly (ViewerImage & { caption?: string })[];
    contain?: boolean;
    thumbnailsAtStart?: boolean;
    onImageError?: (img: ViewerImage) => void;
  }) {
  const [value, set] = useValue(state, 0),
    [preview, display] = useState<number>();
  const count = images.length;
  if (!count) return null;
  const index = clamp(value, 0, count - 1),
    img = images[index]!,
    origin = preview ?? index;
  function move(n: number) {
    set((n + count) % count);
  }
  return (
    <div
      className="neu-gallery-host"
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
              : (index + count + ((e.key === 'ArrowLeft') === rtl ? 1 : -1)) %
                count;
        move(next);
        if (target.closest('.neu-gallery__thumbnails'))
          e.currentTarget
            .querySelectorAll<HTMLButtonElement>('.neu-gallery__thumbnail')
            [next]?.focus();
      }}
    >
      <div
        className={
          'neu-gallery__surface' +
          (thumbnailsAtStart ? ' neu-gallery__surface--start' : '')
        }
      >
        <div className="neu-gallery__stage">
          <ImageViewer
            {...(images[origin] ?? img)}
            additional={[
              ...images.slice(origin + 1),
              ...images.slice(0, origin),
            ]}
            closeLabel={closeLabel}
            labels={labels}
            onTransform={onTransform}
            onOpenChange={(open) => {
              display(open ? index : undefined);
              onOpenChange?.(open);
            }}
            onIndexChange={(offset) => move(origin + offset)}
            triggerClassName="neu-gallery__preview"
            trigger={
              <img
                className={
                  'neu-gallery__image' +
                  (contain ? ' neu-gallery__image--contain' : '')
                }
                src={img.src}
                alt={img.alt}
                onError={() => onImageError?.(img)}
              />
            }
          />
          {count > 1 &&
            (['prev', 'next'] as const).map((s) => (
              <button
                type="button"
                key={s}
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
            <span className="neu-gallery__stage-counter" aria-live="polite">
              {index + 1} / {count}
            </span>
            {img.caption && (
              <p className="neu-gallery__caption">{img.caption}</p>
            )}
          </div>
        </div>
        <div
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
              <img alt={x.alt} src={x.src} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
