'use client';
import { useState } from 'react';
export function Terminal({
  label,
  onCommand,
}: {
  label: string;
  onCommand: (command: string) => string;
}) {
  const [history, set] = useState<string[]>([]),
    [text, edit] = useState('');
  return (
    <form
      className="neu-terminal"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        set([...history, '> ' + text, onCommand(text)]);
        edit('');
      }}
    >
      <pre role="log" className="neu-terminal__transcript">
        {history.join('\n')}
      </pre>
      <div className="neu-terminal__input-row">
        <span aria-hidden="true" className="neu-terminal__prompt">
          &gt;
        </span>
        <input
          className="neu-terminal__input"
          autoComplete="off"
          aria-label={label}
          value={text}
          onChange={(e) => edit(e.target.value)}
        />
      </div>
    </form>
  );
}
