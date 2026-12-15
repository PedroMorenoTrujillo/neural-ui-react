'use client';
import { Icon } from './icons.js';
import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
export type ButtonTone =
  'brand' | 'neutral' | 'danger' | 'success' | 'info' | 'warning';
export type ButtonVariant = 'solid' | 'outline' | 'ghost';
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: string;
  iconPosition?: 'start' | 'end';
  tone?: ButtonTone;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      icon,
      iconPosition = 'start',
      tone = 'brand',
      variant = 'solid',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled = false,
      className,
      type = 'button',
      children,
      ...props
    },
    ref,
  ) {
    const names = [
      'neu-button',
      'neu-button--' + tone,
      'neu-button--' + variant,
      'neu-button--' + size,
      icon && !children && 'neu-button--icon-only',
      fullWidth && 'neu-button--full-width',
      loading && 'neu-button--loading',
      className,
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <button
        {...props}
        type={type}
        className={names}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
      >
        {loading && (
          <span className="neu-button__spinner" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                fill="none"
                strokeWidth="3"
                strokeDasharray="42 16"
              />
            </svg>
          </span>
        )}
        {!loading && icon && iconPosition === 'start' && (
          <Icon
            name={icon}
            size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
          />
        )}
        {children}
        {!loading && icon && iconPosition === 'end' && (
          <Icon
            name={icon}
            size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
          />
        )}
      </button>
    );
  },
);
