import { Avatar } from './avatar.js';
export function AvatarGroup({
  people,
  max = 4,
  label,
}: {
  people: readonly {
    name: string;
    color?: import('react').ComponentProps<typeof Avatar>['color'];
    src?: string;
  }[];
  max?: number;
  label: string;
}) {
  return (
    <div className="neu-avatar-group" role="group" aria-label={label}>
      {people.slice(0, max).map((p) => (
        <Avatar key={p.name} {...p} />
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
