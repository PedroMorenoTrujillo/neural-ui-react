'use client';
import { Input } from './input.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function InputMask({
  label,
  mask,
  ...state
}: State<string> & { label: string; mask: string }) {
  const [value, set] = useValue(state, '');
  function format(raw: string) {
    const digits = raw.replace(/\D/g, '');
    let text = '',
      n = 0;
    for (const c of mask) {
      if (n >= digits.length) break;
      text += c === '#' ? digits[n++] : c;
    }
    return text;
  }
  return (
    <Input
      label={label}
      value={format(value)}
      placeholder={mask}
      inputMode="numeric"
      onChange={(e) => set(format(e.target.value))}
    />
  );
}
