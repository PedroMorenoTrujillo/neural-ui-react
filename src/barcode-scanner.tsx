'use client';
import { useEffect, useRef, useState } from 'react';
import { Button } from './button.js';
import { Icon } from './icons.js';
export type BarcodeScannerProps = {
  label: string;
  description?: string;
  error?: string;
  cameraError?: string;
  openLabel?: string;
  stopLabel?: string;
  imageLabel?: string;
  allowImage?: boolean;
  onScan: (value: string) => void;
};
export function BarcodeScanner({
  label,
  description = 'Use the camera or choose an image with a QR code or barcode.',
  error = 'No code found',
  cameraError = 'Camera unavailable',
  openLabel = 'Open camera',
  stopLabel = 'Stop camera',
  imageLabel = 'Choose image',
  allowImage = true,
  onScan,
}: BarcodeScannerProps) {
  const video = useRef<HTMLVideoElement>(null),
    file = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(false),
    [message, status] = useState(''),
    [failure, fail] = useState('');
  const seq = useRef(0),
    stream = useRef<MediaStream | null>(null),
    timer = useRef<number | undefined>(undefined),
    callback = useRef(onScan);
  useEffect(() => {
    callback.current = onScan;
  }, [onScan]);
  function release() {
    ++seq.current;
    window.clearInterval(timer.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }
  function stop() {
    release();
    setActive(false);
  }
  useEffect(() => {
    function visibility() {
      if (document.hidden && stream.current) {
        release();
        setActive(false);
      }
    }
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      release();
    };
  }, []);
  function success(value: string) {
    stop();
    status(value);
    callback.current(value);
  }
  async function open() {
    release();
    const id = seq.current;
    setActive(true);
    status('');
    fail('');
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      if (seq.current !== id || !video.current || document.hidden) {
        media.getTracks().forEach((track) => track.stop());
        if (seq.current === id) stop();
        return;
      }
      stream.current = media;
      media.getVideoTracks()[0]?.addEventListener(
        'ended',
        () => {
          if (id === seq.current) {
            stop();
            fail(cameraError);
          }
        },
        { once: true },
      );
      video.current.srcObject = media;
      await video.current.play();
      const { BrowserMultiFormatReader } = await import('@zxing/library');
      if (id !== seq.current) return;
      const reader = new BrowserMultiFormatReader();
      timer.current = window.setInterval(() => {
        const el = video.current;
        if (!el || id !== seq.current || el.readyState < 2) return;
        let value: string;
        try {
          value = reader.decode(el).getText();
        } catch {
          return;
        }
        success(value);
      }, 250);
    } catch {
      if (seq.current === id) {
        stop();
        fail(cameraError);
      }
    }
  }
  async function scan(image: File) {
    stop();
    const id = seq.current,
      url = URL.createObjectURL(image);
    status('');
    fail('');
    let value: string;
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/library');
      value = (
        await new BrowserMultiFormatReader().decodeFromImageUrl(url)
      ).getText();
    } catch {
      if (id === seq.current) fail(error);
      return;
    } finally {
      URL.revokeObjectURL(url);
    }
    if (id === seq.current) success(value);
  }
  return (
    <div
      className="neu-barcode-scanner"
      onKeyDown={(e) => {
        if (active && e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          stop();
          trigger.current?.focus();
        }
      }}
    >
      <div className="neu-barcode-scanner__frame">
        {!active && (
          <div className="neu-barcode-scanner__symbol">
            <Icon name="scan" size={48} />
          </div>
        )}
        <video
          muted
          playsInline
          ref={video}
          hidden={!active}
          aria-label={label}
        />
        <div role="status">
          <strong>{label}</strong>
          <span>{message || description}</span>
        </div>
        {failure && <div role="alert">{failure}</div>}
        <div className="neu-barcode-scanner__sources">
          <Button
            size="sm"
            ref={trigger}
            variant="outline"
            aria-pressed={active}
            icon="camera"
            onClick={() => (active ? stop() : void open())}
          >
            {active ? stopLabel : openLabel}
          </Button>
          {allowImage && (
            <>
              <input
                hidden
                type="file"
                accept="image/*"
                ref={file}
                aria-label={imageLabel}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) void scan(f);
                }}
              />
              <Button
                size="sm"
                className="neu-barcode-scanner__image"
                onClick={() => file.current?.click()}
              >
                <span aria-hidden="true">↑</span>
                {imageLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
