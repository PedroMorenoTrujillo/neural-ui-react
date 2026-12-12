'use client';
import { useState } from 'react';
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
  return (
    <div className="neu-input-tags__control">
      {items.map((s) => (
        <Chip
          key={s}
          removeLabel={removeLabel + ' ' + s}
          onRemove={() => set(items.filter((x) => x !== s))}
        >
          {s}
        </Chip>
      ))}
      <Input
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
