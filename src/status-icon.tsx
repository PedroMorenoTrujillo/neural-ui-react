import { Icon } from './icons.js';
const statusKeys = {
  success: 'status-success',
  danger: 'status-error',
  warning: 'status-warning',
  info: 'status-info',
  neutral: 'status-info',
} as const;
export function StatusIcon({
  tone = 'info',
  size,
}: {
  tone?: keyof typeof statusKeys;
  size?: number;
}) {
  return <Icon name={statusKeys[tone]} size={size} />;
}
