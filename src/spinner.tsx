import type { Tone } from './shared.js';
export function Spinner({
  label,
  size = 24,
  tone = 'brand',
}: {
  label: string;
  size?: number;
  tone?: Tone;
}) {
  return (
    <span role="status" className="neu-spinner-host">
      <svg
        aria-hidden="true"
        className={'neu-spinner neu-spinner--' + tone}
        width={size}
        height={size}
        style={{ animationDuration: '1s' }}
        viewBox="0 0 50 50"
      >
        <circle
          className="neu-spinner__track"
          cx={25}
          cy={25}
          r={20}
          fill="none"
          strokeWidth={4}
        />
        <circle
          className="neu-spinner__arc"
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
      </svg>
      <span className="neu-spinner__label">{label}</span>
    </span>
  );
}
