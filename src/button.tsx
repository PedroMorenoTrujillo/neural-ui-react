'use client';
import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
export type ButtonTone='brand'|'neutral'|'danger'|'success'|'info'|'warning';
export type ButtonVariant='solid'|'outline'|'ghost';
export type ButtonProps=ButtonHTMLAttributes<HTMLButtonElement>&{
  tone?:ButtonTone; variant?:ButtonVariant; size?:'sm'|'md'|'lg'; fullWidth?:boolean; loading?:boolean;
};
export const Button=forwardRef<HTMLButtonElement,ButtonProps>(function Button(
  {tone='brand',variant='solid',size='md',fullWidth=false,loading=false,disabled=false,className,type='button',children,...props},ref
) {
  const names=['neu-button','neu-button--'+tone,'neu-button--'+variant,'neu-button--'+size,
    fullWidth&&'neu-button--full-width',loading&&'neu-button--loading',className].filter(Boolean).join(' ');
  return <button {...props} type={type} className={names} ref={ref} disabled={disabled||loading} aria-busy={loading||undefined}>
    {loading&&<span className="neu-button__spinner" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" fill="none" strokeWidth="3" strokeDasharray="42 16"/></svg></span>}{children}
  </button>;
});
