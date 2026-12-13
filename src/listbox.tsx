'use client';
import {
  NativeSelect as Select,
  type NativeSelectProps as SelectProps,
} from './select.js';
export function Listbox({
  size = 5,
  onActivate,
  className,
  onKeyDown,
  ...props
}: SelectProps & { onActivate?: (values: string[]) => void }) {
  return (
    <Select
      {...props}
      className={['neu-listbox__native-options', className]
        .filter(Boolean)
        .join(' ')}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key === 'Enter' && !e.defaultPrevented && onActivate) {
          e.preventDefault();
          onActivate(
            Array.from(e.currentTarget.selectedOptions, (x) => x.value),
          );
        }
      }}
      size={Math.max(2, size)}
    />
  );
}
