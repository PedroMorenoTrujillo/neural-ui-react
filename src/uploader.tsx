'use client';
import { useState } from 'react';
export function Uploader({
  label,
  accept,
  multiple,
  onFiles,
}: {
  label: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [names, set] = useState<string[]>([]);
  return (
    <label className="neu-uploader__dropzone neu-stack">
      <span className="neu-uploader__headline">{label}</span>
      <input
        className="neu-control"
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          set(files.map((f) => f.name));
          onFiles(files);
        }}
      />
      <span aria-live="polite">{names.join(', ')}</span>
    </label>
  );
}
