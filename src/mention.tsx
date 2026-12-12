'use client';
import { Textarea } from './textarea.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function Mention({
  label,
  names,
  ...state
}: State<string> & { label: string; names: readonly string[] }) {
  const [text, set] = useValue(state, ''),
    query = text.match(/(?:^|\s)@(\w*)$/)?.[1];
  return (
    <div className="neu-stack">
      <Textarea
        label={label}
        value={text}
        onChange={(e) => set(e.target.value)}
      />
      {query !== undefined &&
        names
          .filter((n) => n.toLowerCase().startsWith(query.toLowerCase()))
          .map((n) => (
            <button
              type="button"
              className="neu-action"
              key={n}
              onClick={() =>
                set(text.slice(0, text.lastIndexOf('@')) + '@' + n + ' ')
              }
            >
              @{n}
            </button>
          ))}
    </div>
  );
}
