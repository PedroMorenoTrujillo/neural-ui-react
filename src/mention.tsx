'use client';
import { useId, useState, useRef } from 'react';
import { Textarea } from './textarea.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export function Mention({
  label,
  names,
  ...state
}: State<string> & { label: string; names: readonly string[] }) {
  const [text, set] = useValue(state, ''),
    [dismiss, hide] = useState(false),
    [active, move] = useState(0),
    id = useId(),
    field = useRef<HTMLTextAreaElement>(null);
  const query = text.match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u)?.[1];
  const choices =
    query === undefined || dismiss
      ? []
      : names.filter((n) => n.toLowerCase().startsWith(query.toLowerCase()));
  const index = choices[active] ? active : 0;
  function insert(name: string) {
    set(text.slice(0, text.lastIndexOf('@')) + '@' + name + ' ');
    field.current?.focus();
    move(0);
  }
  return (
    <div
      className="neu-stack"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hide(true);
      }}
    >
      <Textarea
        ref={field}
        label={label}
        value={text}
        aria-autocomplete="list"
        aria-controls={choices.length ? id : undefined}
        aria-activedescendant={choices.length ? id + '-' + index : undefined}
        onChange={(e) => {
          set(e.target.value);
          hide(false);
          move(0);
        }}
        onKeyDown={(e) => {
          if (!choices.length || e.nativeEvent.isComposing) return;
          if (!['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(e.key))
            return;
          e.preventDefault();
          e.stopPropagation();
          if (e.key === 'Escape') hide(true);
          else if (e.key === 'Enter') insert(choices[index]!);
          else
            move(
              (index + choices.length + (e.key === 'ArrowDown' ? 1 : -1)) %
                choices.length,
            );
        }}
      />
      {choices.length > 0 && (
        <div id={id} role="listbox" aria-label={label}>
          {choices.map((n, i) => (
            <div
              role="option"
              aria-selected={i === index}
              className="neu-action"
              style={
                i === index
                  ? { outline: '2px solid var(--neu-primary,currentColor)' }
                  : undefined
              }
              id={id + '-' + i}
              key={n}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(n)}
            >
              @{n}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
