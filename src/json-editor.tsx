'use client';
import { Textarea } from './textarea.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function JsonEditor({
  label,
  error = 'Invalid JSON',
  formatLabel = 'Format',
  ...state
}: State<string> & { label: string; error?: string; formatLabel?: string }) {
  const [text, set] = useValue(state, '{}');
  let formatted: string | undefined;
  try {
    formatted = JSON.stringify(JSON.parse(text), null, 2);
  } catch {}
  return (
    <div className="neu-stack">
      <Textarea
        label={label}
        spellCheck={false}
        rows={6}
        value={text}
        onChange={(e) => set(e.target.value)}
        error={formatted === undefined ? error : undefined}
      />
      <button
        type="button"
        className="neu-action"
        disabled={formatted === undefined}
        onClick={() => formatted && set(formatted)}
      >
        {formatLabel}
      </button>
    </div>
  );
}
