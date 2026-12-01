import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPTypography,
} from "ecp-design-system";
import "./delete-lock-info.scss";

interface DeleteLockInfoProps {
  isOpen: boolean;
  handleModalClose: (el: boolean) => void;
  selectedRowIdData: any;
}
const DeleteLockInfo = (props: DeleteLockInfoProps) => {
  const { isOpen, handleModalClose, selectedRowIdData } = props;

  const instanceType = 
    selectedRowIdData?.metadata?.instance_type ?? 
    selectedRowIdData?.metadata?.["instance-type"];

  const selectedInstance = instanceType === "baremetal" ? "Baremetal" : "Instance";

  const handleCancel = () => {
    handleModalClose(false);
  };

  return (
    <ECPDialog
      open={isOpen}
      title={`${selectedInstance} Deletion Not Allowed`}
      className="delete-lock-info-modal-container"
      body={
        <ECPBox>
          <ECPTypography variant="body2" fontSize="16px">
            {
              <>
                This {selectedInstance.toLowerCase()} is currently in a{" "}
                <strong>Locked</strong> state and cannot be deleted. To delete
                the instance, move to unlock state and try again.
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
export default DeleteLockInfo;
