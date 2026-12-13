'use client';
import { useId, useState } from 'react';
import type { ComponentProps } from 'react';
export function Fieldset({
  legend,
  children,
  className,
  collapsible = false,
  defaultCollapsed = false,
  ...props
}: ComponentProps<'fieldset'> & {
  legend: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}) {
  const id = useId(),
    [collapsed, set] = useState(defaultCollapsed);
  return (
    <fieldset {...props} className={'neu-fieldset ' + (className ?? '')}>
      <legend>
        {collapsible ? (
          <button
            type="button"
            className="neu-action"
            aria-controls={id}
            aria-expanded={!collapsed}
            disabled={props.disabled}
            onClick={() => set(!collapsed)}
          >
            {legend}
          </button>
        ) : (
          legend
        )}
      </legend>
      <div
        id={id}
        hidden={collapsible && collapsed}
        className="neu-fieldset__content"
      >
        {children}
      </div>
    </fieldset>
  );
}
