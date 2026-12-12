import { Menu, type MenuProps } from './menu.js';
export function Menubar(props: Omit<MenuProps, 'horizontal'>) {
  return <Menu {...props} horizontal />;
}
