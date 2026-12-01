

import React from 'react';
import  ECPButton  from '../buttons/ecp-button'; // Adjust imports based on your design system structure
import ECPDialog from '../dialog';
interface UnsavedChangesDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  message?: string | React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
}

const UnsavedChangesDialog: React.FC<UnsavedChangesDialogProps> = ({
  open,
  onConfirm,
  onCancel,
  title = 'Leave This Page?',
  message = 'You’re In The Middle Of A Process. If You Go Back Now, Your Progress Will Be Lost.',
  confirmLabel = 'LEAVE',
  cancelLabel = 'STAY HERE',
}) => {
  return (
    <ECPDialog
      open={open}
      title={title}
      className="unsaved-changes-dialog"
      body={<div>{message}</div>}
      actions={
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', padding: '16px' }}>
          <ECPButton
            onClick={onConfirm}
            label={confirmLabel}
            variant="outlined"
            color="error"
          />
          <ECPButton
            onClick={onCancel}
            label={cancelLabel}
            variant="contained"
            sx={{ background: 'rgb(0, 129, 167)', color: 'white' }}
          />
        </div>
      }
    />
  );
};

export default UnsavedChangesDialog;