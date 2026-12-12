import {
  NativeSelect as Select,
  type NativeSelectProps as SelectProps,
} from './select.js';
export type Branch = {
  label: string;
  value: string;
  children?: readonly Branch[];
};
function flatten(nodes: readonly Branch[], prefix = ''): Branch[] {
  return nodes.flatMap((n) => [
    { label: prefix + n.label, value: n.value },
    ...flatten(n.children ?? [], prefix + n.label + ' / '),
  ]);
}
export function TreeSelect({
  nodes,
  ...props
}: Omit<SelectProps, 'options'> & { nodes: readonly Branch[] }) {
  return <Select {...props} options={flatten(nodes)} />;
}
