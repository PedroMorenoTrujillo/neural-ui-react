import type { ComponentProps } from 'react';
export function Fieldset({
  legend,
  children,
  className,
  ...props
}: ComponentProps<'fieldset'> & { legend: string }) {
  return (
    <fieldset {...props} className={'neu-fieldset ' + (className ?? '')}>
      <legend>{legend}</legend>
      <div className="neu-fieldset__content">{children}</div>
    </fieldset>
  );
}
