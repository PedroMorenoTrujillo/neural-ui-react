import { Dialog, type DialogProps } from './dialog.js';
export function Sidebar(props: Omit<DialogProps, 'placement'>) {
  return <Dialog {...props} placement="start" />;
}
