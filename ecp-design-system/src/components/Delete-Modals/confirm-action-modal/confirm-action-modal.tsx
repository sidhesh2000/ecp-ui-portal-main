import { Utils } from "ecp-utils-lib";
import ECPDialog from "../../dialog";
import { ECPBox } from "../../layout";
import ECPTypography from "../../typography";
import ECPButton from "../../buttons/ecp-button";
import "./confirm-action-modal.scss";

interface ConfirmActionModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  handleConfirm: () => void;
  title?: string;
  message?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonStyle?: any;
  cancelButtonStyle?: any;
}

const ConfirmActionModal: React.FC<ConfirmActionModalProps> = (props) => {
  const {
    isOpen,
    handleModalClose,
    handleConfirm,
    title = "Confirm Action",
    message = "Are you sure you want to perform this action?",
    confirmButtonText = "CONFIRM",
    cancelButtonText = "CANCEL",
    confirmButtonStyle = {},
    cancelButtonStyle = {},
  } = props;

  const handleConfirmClick = () => {
    handleConfirm();
  };

  const handleCancel = () => {
    handleModalClose();
  };

  return (
    <ECPDialog
      open={isOpen}
      title={title}
      className="confirm-action-modal-container"
      body={
        <ECPBox className="confirm-action-modal-text-wrap">
          <ECPTypography variant="body2" fontSize="16px">
            {message}
          </ECPTypography>
        </ECPBox>
      }
      actions={
        <ECPBox
          display="flex"
          gap="8px"
          justifyContent="end"
          padding="0 16px 10px"
        >
          <ECPButton
            onClick={handleCancel}
            className="confirm-action-modal-cancelbtn"
            label={cancelButtonText}
            variant="outlined"
            sx={cancelButtonStyle}
          />

          <ECPButton
            label={confirmButtonText}
            onClick={handleConfirmClick}
            className="confirm-action-modal-confirmbtn"
            sx={confirmButtonStyle}
          />
        </ECPBox>
      }
    />
  );
};

export default ConfirmActionModal;