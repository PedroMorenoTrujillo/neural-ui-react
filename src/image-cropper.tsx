'use client';
import { useNeuralConfig } from './config.js';

import { useRef, useState, type CSSProperties } from 'react';
import { Button } from './button.js';
type CropperProps = {
  src: string;
  alt: string;
  aspectRatio?: number;
  zoomLabel?: string;
  cropLabel?: string;
  locale?: 'es' | 'en';
  onCrop: (png: string) => void;
};
export function ImageCropper(props: CropperProps) {
  return <CropArea key={props.src} {...props} />;
}
function CropArea({
  src,
  alt,
  aspectRatio = 1,
  zoomLabel = 'Zoom',
  onCrop,
  cropLabel = 'Crop',
  locale: localeProp,
}: CropperProps) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');

  const es = locale === 'es',
    image = useRef<HTMLImageElement>(null),
    drag = useRef<{ x: number; y: number; left: number; top: number } | null>(
      null,
    );
  const [zoom, set] = useState(1),
    [position, move] = useState({ x: 0.5, y: 0.5 }),
    [dimensions, ready] = useState<{ width: number; height: number }>(),
    [error, fail] = useState(false);
  const { width, height } = dimensions ?? { width: 1, height: 1 },
    ratio = Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 1,
    cropWidth = Math.min(width, height * ratio) / zoom,
    cropHeight = cropWidth / ratio;
  const left = (width - cropWidth) * position.x,
    top = (height - cropHeight) * position.y;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  function crop() {
    const el = image.current;
    if (!el || !dimensions) return;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(320 * Math.min(1, ratio)));
    canvas.height = Math.max(1, Math.round(320 / Math.max(1, ratio)));
    try {
      const context = canvas.getContext('2d');
      if (!context) {
        fail(true);
        return;
      }
      context.drawImage(
        el,
        left,
        top,
        cropWidth,
        cropHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      const png = canvas.toDataURL();
      onCrop(png);
    } catch (e) {
      if (e instanceof DOMException && e.name === 'SecurityError') fail(true);
      else throw e;
    }
  }
  return (
    <div className="neu-image-cropper">
      <div
        className={
          'neu-image-cropper__viewport' +
          (dimensions ? ' neu-image-cropper__viewport--ready' : '')
        }
        style={{ '--neu-crop-ratio': ratio } as CSSProperties}
        role={dimensions ? 'img' : undefined}
        aria-label={dimensions ? alt : undefined}
        onPointerDown={(e) => {
          if (!dimensions || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, left, top };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))
            return;
          const start = drag.current,
            factor = cropWidth / e.currentTarget.getBoundingClientRect().width;
          move({
            x:
              width > cropWidth
                ? clamp(
                    (start.left + (start.x - e.clientX) * factor) /
                      (width - cropWidth),
                  )
                : 0.5,
            y:
              height > cropHeight
                ? clamp(
                    (start.top + (start.y - e.clientY) * factor) /
                      (height - cropHeight),
                  )
                : 0.5,
          });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <img
          className={
            'neu-image-cropper__image' +
            (dimensions ? ' neu-image-cropper__image--ready' : '')
          }
          ref={image}
          alt=""
          draggable={false}
          decoding="async"
          crossOrigin="anonymous"
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth && el.naturalHeight)
              ready({ width: el.naturalWidth, height: el.naturalHeight });
            else fail(true);
          }}
          onError={() => fail(true)}
          style={{
            width: (100 * width) / cropWidth + '%',
            height: (100 * height) / cropHeight + '%',
            transform:
              'translate(' +
              (-100 * left) / width +
              '%,' +
              (-100 * top) / height +
              '%)',
          }}
          src={src}
        />
        {!dimensions && !error && (
          <span role="status">{es ? 'Cargando imagen' : 'Loading image'}</span>
        )}
      </div>
      <p className="neu-image-cropper__hint">
        {es
          ? 'Arrastra la imagen o usa Mayús y las flechas en el zoom para ajustar el encuadre.'
          : 'Drag the image or use Shift and the arrow keys on the zoom slider to adjust the crop.'}
      </p>
      <div className="neu-image-cropper__controls">
        <label>
          {zoomLabel}
          <input
            type="range"
            min="1"
            max="4"
            step=".1"
            value={zoom}
            onChange={(e) => set(e.target.valueAsNumber)}
            onKeyDown={(e) => {
              if (!e.shiftKey || !e.key.startsWith('Arrow')) return;
              e.preventDefault();
              move((p) => ({
                x: clamp(
                  p.x +
                    (e.key === 'ArrowRight'
                      ? 0.05
                      : e.key === 'ArrowLeft'
                        ? -0.05
                        : 0),
                ),
                y: clamp(
                  p.y +
                    (e.key === 'ArrowDown'
                      ? 0.05
                      : e.key === 'ArrowUp'
                        ? -0.05
                        : 0),
                ),
              }));
            }}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="neu-image-cropper__error">
          {es
            ? 'No se ha podido recortar la imagen.'
            : 'Unable to crop this image.'}
        </p>
      )}
      <div className="neu-image-cropper__actions">
        <Button disabled={!dimensions || error} onClick={crop}>
          {cropLabel}
        </Button>
      </div>
    </div>
  );
}
