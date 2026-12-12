'use client';
import { useRef, useState } from 'react';
export function BarcodeScanner({
  label,
  error = 'No code found',
  onScan,
}: {
  label: string;
  error?: string;
  onScan: (value: string) => void;
}) {
  const seq = useRef(0),
    [message, set] = useState('');
  async function scan(file: File) {
    const id = ++seq.current,
      url = URL.createObjectURL(file);
    set('');
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/library');
      const result = await new BrowserMultiFormatReader().decodeFromImageUrl(
        url,
      );
      if (seq.current === id) {
        set(result.getText());
        onScan(result.getText());
      }
    } catch {
      if (seq.current === id) set(error);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return (
    <div className="neu-stack">
      <label className="neu-stack">
        {label}
        <input
          className="neu-control"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void scan(f);
          }}
        />
      </label>
      <output>{message}</output>
    </div>
  );
}
