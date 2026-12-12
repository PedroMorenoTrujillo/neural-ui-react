import { Dialog, type DialogProps } from './dialog.js';
export function BottomSheet(props: Omit<DialogProps, 'placement'>) {
  return <Dialog {...props} placement="bottom" />;
}
