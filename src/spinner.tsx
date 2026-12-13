import type { Tone } from './shared.js';
export function Spinner({
  label,
  size = 24,
  tone = 'brand',
  ariaLabel = 'Loading',
  strokeWidth = 4,
  color,
  animationDuration = '1s',
}: {
  label?: string;
  ariaLabel?: string;
  strokeWidth?: number;
  color?: string;
  animationDuration?: string;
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
        style={{ animationDuration }}
        viewBox="25 25 50 50"
      >
        <circle
          className="neu-spinner__track"
          cx={50}
          cy={50}
          r={20}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className="neu-spinner__arc"
          cx="50"
          cy="50"
          r="20"
          fill="none"
          style={{ stroke: color }}
          strokeWidth={strokeWidth}
        />
      </svg>
      {label ? (
        <span className="neu-spinner__label">{label}</span>
      ) : (
        <span className="neu-spinner__sr-only">{ariaLabel}</span>
      )}
    </span>
  );
}
