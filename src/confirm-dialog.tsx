'use client';
import { Dialog, type DialogProps } from './dialog.js';
import { Button } from './button.js';
export function ConfirmDialog({
  onConfirm,
  accept = 'Confirm',
  cancel = 'Cancel',
  ...props
}: Omit<DialogProps, 'footer'> & {
  onConfirm: () => void;
  accept?: string;
  cancel?: string;
}) {
  return (
    <Dialog
      {...props}
      footer={
        <>
          <Button variant="ghost" onClick={() => props.onOpenChange(false)}>
            {cancel}
          </Button>
          <Button
            onClick={() => {
              onConfirm();
              props.onOpenChange(false);
            }}
          >
            {accept}
          </Button>
        </>
      }
    />
  );
}
