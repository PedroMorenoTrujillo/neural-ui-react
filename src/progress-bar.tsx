import { clamp, type Tone } from './shared.js';
export function ProgressBar({
  label,
  value,
  tone = 'brand',
}: {
  label: string;
  value?: number;
  tone?: Tone;
}) {
  const percent = value === undefined ? undefined : clamp(value);
  return (
    <div
      className={'neu-progress neu-progress--md neu-progress--' + tone}
      style={{ width: '100%' }}
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
    >
      <div className="neu-progress__header">
        <span className="neu-progress__label">{label}</span>
        {percent !== undefined && (
          <span className="neu-progress__value">{percent}%</span>
        )}
      </div>
      <div className="neu-progress__track neu-progress__track--md">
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
