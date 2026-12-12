export type Tone =
  'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
export type Size = 'sm' | 'md' | 'lg';
export type State<T> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};
export const cx = (...parts: (string | undefined | false)[]) =>
  parts.filter(Boolean).join(' ');
export const clamp = (n: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
