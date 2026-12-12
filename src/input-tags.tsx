'use client';
import { useState, useRef } from 'react';
import { Chip } from './chip.js';
import { Input } from './input.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function InputTags({
  label,
  removeLabel = 'Remove',
  ...state
}: State<readonly string[]> & { label: string; removeLabel?: string }) {
  const [items, set] = useValue<readonly string[]>(state, []),
    [text, edit] = useState('');
  const input = useRef<HTMLInputElement>(null);
  function remove(s: string) {
    set(items.filter((x) => x !== s));
    input.current?.focus();
  }
  return (
    <div className="neu-input-tags__control">
      {items.map((s) => (
        <Chip
          key={s}
          removeLabel={removeLabel + ' ' + s}
          onRemove={() => remove(s)}
          onRemoveKeyDown={(e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault();
              remove(s);
            }
          }}
        >
          {s}
        </Chip>
      ))}
      <Input
        ref={input}
        label={label}
        value={text}
        onChange={(e) => edit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            const s = text.trim();
            if (s && !items.includes(s)) set([...items, s]);
            edit('');
          } else if (!text && e.key === 'Backspace') set(items.slice(0, -1));
        }}
      />
    </div>
  );
}
