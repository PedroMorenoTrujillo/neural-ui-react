'use client';
import { Input, type InputProps } from './input.js';
export type PhoneInputProps = Omit<InputProps, 'type'>;
export function PhoneInput(props: PhoneInputProps) {
  return <Input autoComplete="tel" {...props} type="tel" />;
}
