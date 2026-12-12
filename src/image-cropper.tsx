'use client';
import { useRef, useState } from 'react';
export function ImageCropper({
  src,
  alt,
  zoomLabel = 'Zoom',
  onCrop,
  cropLabel = 'Crop',
}: {
  src: string;
  alt: string;
  zoomLabel?: string;
  cropLabel?: string;
  onCrop: (png: string) => void;
}) {
  const image = useRef<HTMLImageElement>(null),
    [zoom, set] = useState(1),
    [loaded, ready] = useState(false);
  function crop() {
    const el = image.current;
    if (!el) return;
    const size = Math.min(el.naturalWidth, el.naturalHeight) / zoom,
      c = document.createElement('canvas');
    c.width = c.height = 320;
    c.getContext('2d')?.drawImage(
      el,
      (el.naturalWidth - size) / 2,
      (el.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      320,
      320,
    );
    onCrop(c.toDataURL());
  }
  return (
    <div className="neu-stack">
      <div style={{ width: 180, height: 180, overflow: 'hidden' }}>
        <img
          ref={image}
          alt={alt}
          crossOrigin="anonymous"
          onLoad={() => ready(true)}
          onError={() => ready(false)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scale(' + zoom + ')',
          }}
          src={src}
        />
      </div>
      <label>
        {zoomLabel}
        <input
          type="range"
          min="1"
          max="4"
          step=".1"
          value={zoom}
          onChange={(e) => set(e.target.valueAsNumber)}
        />
      </label>
      <button
        className="neu-action"
        type="button"
        disabled={!loaded}
        onClick={crop}
      >
        {cropLabel}
      </button>
    </div>
  );
}
