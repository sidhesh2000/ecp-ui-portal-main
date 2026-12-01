import ECPButton from "../buttons/ecp-button";
import ECPDialog from "../dialog";
import { ECPBox } from "../layout";
import ECPTypography from "../typography";
import "./InstanceCreationProgressdialog.scss"

interface InstanceCreationProgressDialogProps {
  isOpen: boolean;
  onDiscard: () => void;
  onContinue: () => void;
}

const InstanceCreationProgressDialog = ({
  isOpen,
  onDiscard,
  onContinue,
}: InstanceCreationProgressDialogProps) => {
  return (
    <ECPDialog
      open={isOpen}
      title="Instance Creation in Progress"
      className="Instance-creation-progress-modal"
      body={
        <ECPBox>
          <ECPTypography variant="body2" fontSize="16px">
            An instance creation journey is already in progress. Select Continue
            to launch the instance with your current selections, or Cancel to
            retain your existing progress.
          </ECPTypography>
        </ECPBox>
      }
      actions={
        <>
          <ECPButton 
            label="Cancel" 
            variant="outlined" 
            className="discarBtn"
            onClick={onDiscard} 
          />

          <ECPButton
            label="Continue"
            className="okBtn"
            variant="contained"
            onClick={onContinue}
          />
        </>
      }
    />
  );
};

export default InstanceCreationProgressDialog;
