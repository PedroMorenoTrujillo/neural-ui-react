import {
  NativeSelect as Select,
  type NativeSelectProps as SelectProps,
} from './select.js';
export function Listbox({ size = 5, ...props }: SelectProps) {
  return <Select {...props} size={Math.max(2, size)} />;
}
