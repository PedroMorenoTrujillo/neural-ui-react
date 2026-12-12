'use client';
import { useState } from 'react';
import { Dialog } from './dialog.js';
export function ImageViewer({
  src,
  alt,
  closeLabel,
}: {
  src: string;
  alt: string;
  closeLabel?: string;
}) {
  const [open, set] = useState(false),
    [zoom, scale] = useState(1);
  return (
    <>
      <button type="button" className="neu-action" onClick={() => set(true)}>
        <img width={72} src={src} alt={alt} />
      </button>
      <Dialog
        open={open}
        onOpenChange={set}
        title={alt}
        closeLabel={closeLabel}
      >
        <div style={{ overflow: 'auto' }}>
          <img src={src} alt={alt} style={{ width: zoom * 100 + '%' }} />
        </div>
        <label>
          Zoom{' '}
          <input
            type="range"
            min={1}
            max={4}
            step={0.25}
            value={zoom}
            onChange={(e) => scale(e.target.valueAsNumber)}
          />
        </label>
      </Dialog>
    </>
  );
}
