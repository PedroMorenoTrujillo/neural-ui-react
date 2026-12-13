'use client';
import { Input, type InputProps } from './input.js';
import { Select } from './select.js';
import { useValue } from './use-value.js';
export type PhoneCountry = { code: string; prefix: string; label: string };
export type PhoneInputProps = Omit<InputProps, 'type'> & {
  countries?: readonly PhoneCountry[];
  country?: string;
  defaultCountry?: string;
  onCountryChange?: (code: string) => void;
  countryLabel?: string;
  numberLabel?: string;
  countryName?: string;
};
export function PhoneInput({
  countries,
  country,
  defaultCountry,
  onCountryChange,
  countryLabel = 'Country or region',
  numberLabel = 'Number',
  countryName,
  label,
  ...props
}: PhoneInputProps) {
  const [code, choose] = useValue(
    {
      value: country,
      defaultValue: defaultCountry,
      onValueChange: onCountryChange,
    },
    countries?.[0]?.code ?? '',
  );
  if (!countries?.length)
    return <Input autoComplete="tel" {...props} type="tel" label={label} />;
  return (
    <div className="neu-phone-input">
      <fieldset disabled={props.disabled}>
        <legend>{label}</legend>
        <div className="neu-phone-input__controls">
          <div>
            <Select
              label={countryLabel}
              name={props.readOnly ? undefined : countryName}
              staticLabel
              disabled={props.disabled || props.readOnly}
              value={code}
              options={countries.map(({ code, label, prefix }) => ({
                value: code,
                label: label + ' (' + prefix + ')',
              }))}
              onValueChange={choose}
            />
          </div>
          {props.readOnly && countryName && (
            <input type="hidden" name={countryName} value={code} />
          )}
          <Input
            autoComplete="tel-national"
            {...props}
            staticLabel
            type="tel"
            label={numberLabel}
          />
        </div>
      </fieldset>
    </div>
  );
}
