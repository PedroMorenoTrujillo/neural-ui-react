'use client';
import { Select, type Option } from './select.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function CascadeSelect({
  groups,
  labels,
  ...state
}: State<readonly [string, string]> & {
  groups: readonly (Option & { options: readonly Option[] })[];
  labels: [string, string];
}) {
  const [[group, value], set] = useValue<readonly [string, string]>(state, [
    groups[0]?.value ?? '',
    groups[0]?.options[0]?.value ?? '',
  ]);
  return (
    <div className="neu-row">
      <Select
        label={labels[0]}
        value={group}
        options={groups}
        onValueChange={(key) => {
          set([
            key,
            groups.find((g) => g.value === key)?.options[0]?.value ?? '',
          ]);
        }}
      />
      <Select
        label={labels[1]}
        value={value}
        options={groups.find((g) => g.value === group)?.options ?? []}
        onValueChange={(key) => set([group, key])}
      />
    </div>
  );
}
