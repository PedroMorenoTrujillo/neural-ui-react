'use client';
import { useState } from 'react';
export type FileEntry = {
  id: string;
  name: string;
  children?: readonly FileEntry[];
};
export function FileManager({
  files,
  back = 'Back',
  onOpen,
}: {
  files: readonly FileEntry[];
  back?: string;
  onOpen: (file: FileEntry) => void;
}) {
  const [path, set] = useState<FileEntry[]>([]);
  return (
    <div className="neu-stack">
      <div className="neu-row">
        <button
          type="button"
          className="neu-action"
          disabled={!path.length}
          onClick={() => set(path.slice(0, -1))}
        >
          {back}
        </button>
        /{path.map((x) => x.name).join('/')}
      </div>
      {(path.at(-1)?.children ?? files).map((f) => (
        <button
          type="button"
          className="neu-action"
          key={f.id}
          onClick={() => (f.children ? set([...path, f]) : onOpen(f))}
        >
          {f.name}
          {f.children ? '/' : ''}
        </button>
      ))}
    </div>
  );
}
