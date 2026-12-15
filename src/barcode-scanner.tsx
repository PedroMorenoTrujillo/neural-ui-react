'use client';
import { useEffect, useRef, useState } from 'react';
import { Uploader } from './uploader.js';
import { Button } from './button.js';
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
      <div
        className={
          'frame neu-barcode-scanner__frame' + (active ? ' streaming' : '')
        }
      >
        {' '}
        <video
          muted
          playsInline
          ref={video}
          hidden={!active}
          aria-label={label}
        />
        {!active && (
          <div className="symbol neu-barcode-scanner__symbol">
            <svg
              width="46"
              height="46"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 9v6m3-6v6m4-6v6m3-6v6" />
            </svg>
          </div>
        )}
        <div role="status">
          <strong>{label}</strong>
          <span>{message || description}</span>
        </div>
        <div className="sources neu-barcode-scanner__sources">
          <Button
            size="sm"
            ref={trigger}
            variant={allowImage ? 'outline' : 'solid'}
            aria-pressed={active}

            onClick={() => (active ? stop() : void open())}
          >
            {!active && (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M3 7h4l2-3h6l2 3h4v13H3zM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0" />
              </svg>
            )}
            {active ? stopLabel : openLabel}
          </Button>
          {allowImage && (
            <Uploader
              label=""
              dropzone={false}
              files={[]}
              chooseLabel={imageLabel}
              accept=".png,.jpeg,.jpg,.webp"
              rejectedLabel={error}
              onFiles={(files) => {
                if (files[0]) void scan(files[0]);
              }}
            />
          )}
        </div>
        {failure && <span role="alert">{failure}</span>}
      </div>
    </div>
  );
}
