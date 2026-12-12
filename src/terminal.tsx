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
  const [commands, remember] = useState<string[]>([]),
    [cursor, seek] = useState<number | null>(null),
    [draft, preserve] = useState('');
  return (
    <form
      className="neu-terminal"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        set([...history, '> ' + text, onCommand(text)]);
        remember((prev) => [...prev, text]);
        seek(null);
        preserve('');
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
          onChange={(e) => {
            edit(e.target.value);
            seek(null);
          }}
          onKeyDown={(e) => {
            if (
              e.nativeEvent.isComposing ||
              !commands.length ||
              !['ArrowUp', 'ArrowDown'].includes(e.key)
            )
              return;
            if (cursor === null && e.key === 'ArrowDown') return;
            e.preventDefault();
            if (cursor === null) preserve(text);
            const next = Math.max(
              0,
              Math.min(
                commands.length,
                (cursor ?? commands.length) + (e.key === 'ArrowUp' ? -1 : 1),
              ),
            );
            seek(next === commands.length ? null : next);
            edit(commands[next] ?? draft);
          }}
        />
      </div>
    </form>
  );
}
