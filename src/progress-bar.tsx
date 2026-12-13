import { clamp, type Tone } from './shared.js';
export function ProgressBar({
  label,
  value,
  tone = 'brand',
  size = 'md',
  showValue = true,
  indeterminate = false,
}: {
  label: string;
  value?: number;
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  indeterminate?: boolean;
}) {
  const percent =
    indeterminate || value === undefined ? undefined : clamp(value);
  return (
    <div
      className={
        'neu-progress neu-progress--' + size + ' neu-progress--' + tone
      }
      style={{ width: '100%' }}
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
    >
      <div className="neu-progress__header">
        <span className="neu-progress__label">{label}</span>
        {showValue && percent !== undefined && (
          <span className="neu-progress__value">{percent}%</span>
        )}
      </div>
      <div className={'neu-progress__track neu-progress__track--' + size}>
        <div
          className={
            'neu-progress__fill neu-progress__fill--' +
            tone +
            (percent === undefined ? ' neu-progress__fill--indeterminate' : '')
          }
          style={{ width: percent === undefined ? undefined : percent + '%' }}
        />
      </div>
    </div>
  );
}
