'use client';
import { useState } from 'react';
export function Terminal({
  label,
  inputLabel,
  onCommand,
  prompt = '>',
  welcome,
  disabled = false,
  readOnly = false,
}: {
  label: string;
  inputLabel?: string;
  prompt?: string;
  welcome?: string;
  disabled?: boolean;
  readOnly?: boolean;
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
      aria-label={label}
      onSubmit={(e) => {
        e.preventDefault();
        if (disabled || readOnly || !text.trim()) return;
        set([...history, text, onCommand(text)]);
        remember((prev) => [...prev, text]);
        seek(null);
        preserve('');
        edit('');
      }}
    >
      {welcome && <p className="neu-terminal__welcome">{welcome}</p>}
      <div
        className="neu-terminal__transcript"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
      >
        {history.map((line, i) =>
          i % 2 === 0 ? (
            <div key={i} className="neu-terminal__command">
              <span className="neu-terminal__prompt">{prompt} </span>
              <span>{line}</span>
            </div>
          ) : (
            <div key={i} className="neu-terminal__output">
              {line}
            </div>
          ),
        )}
      </div>
      <div className="neu-terminal__input-row">
        <span aria-hidden="true" className="neu-terminal__prompt">
          {prompt}
        </span>
        <input
          className="neu-terminal__input"
          autoComplete="off"
          disabled={disabled}
          readOnly={readOnly}
          aria-label={inputLabel || label}
          value={text}
          onChange={(e) => {
            edit(e.target.value);
            seek(null);
          }}
          onKeyDown={(e) => {
            if (
              disabled ||
              readOnly ||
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
