import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPTypography,
} from "ecp-design-system";
import "./launch-instance-info.scss";

interface LaunchInstanceInfoProps {
  isOpen: boolean;
  handleModalClose: (el: boolean) => void;
}
const LunchInstanceInfo = (props: LaunchInstanceInfoProps) => {
  const { isOpen, handleModalClose } = props;
  
  const handleCancel = () => {
    handleModalClose(false);
  };

  return (
    <ECPDialog
      open={isOpen}
      title="Instance Launch Not Supported"
      className="delete-lock-info-modal-container"
      body={
        <ECPBox>
          <ECPTypography variant="body2" fontSize="16px">
            {
              <>
                The selected snapshot is <strong>not bootable</strong> and
                cannot be used to launch an instance. To create an instance,
                select a <strong>bootable snapshot</strong> or verify that the
                associated source volume was created from a{" "}
                <strong>bootable image</strong>.
              </>
            }
          </ECPTypography>
        </ECPBox>
      }
      actions={
        <ECPGrid size={12}>
          <ECPButton
            label="Ok"
            variant="contained"
            className="okBtn"
            onClick={handleCancel}
          />
        </ECPGrid>
      }
    />
  );
};
export default LunchInstanceInfo;
