'use client';
import { useId } from 'react';
import { useValue } from './use-value.js';
import { Icon } from './icons.js';
import type { ComponentProps } from 'react';
export function Fieldset({
  legend,
  children,
  className,
  collapsible = false,
  defaultCollapsed = false,
  collapsed: value,
  onCollapsedChange,
  ...props
}: ComponentProps<'fieldset'> & {
  legend: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (value: boolean) => void;
}) {
  const id = useId(),
    [collapsed, set] = useValue(
      {
        value,
        defaultValue: defaultCollapsed,
        onValueChange: onCollapsedChange,
      },
      false,
    );
  return (
    <fieldset {...props} className={'neu-fieldset ' + (className ?? '')}>
      <legend>
        {collapsible ? (
          <button
            type="button"
            className="neu-fieldset__toggle"
            aria-controls={id}
            aria-expanded={!collapsed}
            disabled={props.disabled}
            onClick={() => set(!collapsed)}
          >
            <span className="neu-fieldset__indicator">
              <Icon name="down" />
            </span>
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
