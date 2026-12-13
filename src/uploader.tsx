'use client';
import { useRef, useState } from 'react';
export function Uploader({
  label,
  accept,
  multiple,
  onFiles,
  removeLabel = 'Remove',
}: {
  label: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  removeLabel?: string;
}) {
  const [files, set] = useState<File[]>([]),
    field = useRef<HTMLInputElement>(null);
  function change(next: File[]) {
    set(next);
    onFiles(next);
  }
  function remove(index: number) {
    const next = files.filter((_, i) => i !== index);
    const input = field.current;
    if (input) {
      const transfer = new DataTransfer();
      next.forEach((f) => transfer.items.add(f));
      input.files = transfer.files;
      input.focus();
    }
    change(next);
  }
  return (
    <div className="neu-stack">
      <label className="neu-uploader__dropzone neu-stack">
        <span className="neu-uploader__headline">{label}</span>
        <input
          ref={field}
          className="neu-control"
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => change(Array.from(e.target.files ?? []))}
        />
      </label>
      <div aria-live="polite">
        {files.map((f, i) => (
          <div key={i} className="neu-row">
            {f.name}
            <button
              type="button"
              className="neu-action"
              aria-label={removeLabel + ' ' + f.name}
              onClick={() => remove(i)}
            >
              {removeLabel}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
