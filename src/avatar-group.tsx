import { Avatar } from './avatar.js';
export function AvatarGroup({
  people,
  max = 4,
  label,
  size,
  'aria-labelledby': labelledBy,
}: {
  people: readonly {
    name: string;
    color?: import('react').ComponentProps<typeof Avatar>['color'];
    src?: string;
  }[];
  max?: number;
  label: string;
  size?: import('react').ComponentProps<typeof Avatar>['size'];
  'aria-labelledby'?: string;
}) {
  return (
    <div
      className="neu-avatar-group"
      role="group"
      aria-labelledby={labelledBy}
      aria-label={label}
    >
      {people.slice(0, max).map((p) => (
        <Avatar size={size} key={p.name} {...p} />
      ))}
      {people.length > max && (
        <span
          title={people
            .slice(max)
            .map((p) => p.name)
            .join(', ')}
        >
          +{people.length - max}
        </span>
      )}
    </div>
  );
}
