// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ECPBox,
  ECPButton,
  ECPCheckbox,
  ECPDialog,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { deleteVolumeGroup } from "../../../slices/volume-group-list-slice";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { Utils } from "ecp-utils-lib";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  handleRefresh: () => void;
  setSelectedGroup: (el?: any) => void;
  selectedGroup: any;
  setSuccessMessage: (el?: string) => void;
  handleDeleteGroupError: (el: string) => void;
}

const ConfirmationDeleteGroupModal: React.FC<ConfirmDeleteModalProps> = (
  props
) => {
  const dispatch = useDispatch();
  const {
    isOpen,
    handleModalClose,
    handleRefresh,
    selectedGroup,
    setSelectedGroup,
    setSuccessMessage,
    handleDeleteGroupError,
  } = props;

  const [deleteVolumes, setDeleteVolumes] = useState(false);
  const [error, setError] = useState("");
  const [confirmText, setConfirmText] = useState("");

  type RootState = ReturnType<typeof store.getState>;

  const deleteStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.deleteStatus
  );

  const deleteError = useSelector(
    (state: RootState) =>
      state.volumeGroupListReducer?.deleteError?.error?.details
  );

  /* ---------- RESET STATE ---------- */
  const resetModalState = () => {
    setDeleteVolumes(false);
    setError("");
    setConfirmText("");
    setSelectedGroup(null);
  };

  /* ---------- HANDLE CLOSE ---------- */
  const handleCancel = () => {
    resetModalState();
    handleModalClose();
  };

  /* ---------- RESET WHEN MODAL CLOSES ---------- */
  useEffect(() => {
    if (!isOpen) {
      resetModalState();
    }
  }, [isOpen]);

  /* ---------- DELETE ERROR ---------- */
  useEffect(() => {
    if (deleteError?.length > 1) {
      handleDeleteGroupError(deleteError);
    }
  }, [deleteError]);

  /* ---------- CONFIRM DELETE ---------- */
  const handleConfirm = async () => {
    if (confirmText !== "DELETE") {
      setError("Please enter the value in CAPITAL LETTERS.");
      return;
    }

    try {
      const res = await dispatch(
        deleteVolumeGroup({
          groupId: selectedGroup?.id,
          deleteVolumes,
        })
      ).unwrap();

      handleRefresh();
      setSuccessMessage("item Deleted successfully");
    } catch (err: any) {
      console.error(err?.error);
    } finally {
      handleCancel();
    }
  };

  if (deleteStatus === "loading") return null;

  return (
    <ECPDialog
      open={isOpen}
      onClose={handleCancel}
      title="Delete Confirmation"
      sx={{
        "& .MuiPaper-root": {
          width: "460px",
          maxWidth: "90vw",
          borderRadius: "8px",
          pb: "0px",
        },
      }}
      body={
        <ECPBox display="flex" flexDirection="column" gap={2}>
          <ECPCheckbox
            label="Delete Volumes"
            className="delete-volumes-checkbox"
            checked={deleteVolumes}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setDeleteVolumes(e.target.checked)
            }
          />

          <ECPBox display="flex" flexDirection="column">
            <ECPTypography variant="body2">
              Volume Groups Can Not Be Deleted If They Contain Volumes.
            </ECPTypography>
            <ECPTypography variant="body2">
              Check The "Delete Volumes" Box To Also Delete Any Volumes Associated
              With This Group.
            </ECPTypography>
          </ECPBox>

          <ECPTypography variant="body2">
            Note That A Volume Can Not Be Deleted If It Is "Attached" Or Has Any
            Dependent Snapshots.
          </ECPTypography>

          <ECPTypography variant="body2">
            To Confirm, Please Type{" "}
            <ECPTypography component="span" color="error">
              DELETE
            </ECPTypography>{" "}
            In The Box Below.
          </ECPTypography>

          <ECPTextField
            name="type-delete-modal-text-field"
            value={confirmText}
            ishelpertext={false}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setError("");
              setConfirmText(e.target.value.trim());
            }}
            variant="outlined"
            fullWidth
            size="small"
            placeholder={Utils.translate(
              "common.type-delete-modal-placeholder"
            )}
            autoComplete="off"
            onPaste={(e: React.ClipboardEvent<HTMLInputElement>) =>
              e.preventDefault()
            }
            helperText={error}
            error={!!error}
          />
        </ECPBox>
      }
      actions={
        <ECPBox
          display="flex"
          gap="8px"
          justifyContent="flex-end"
          padding="16px"
        >
          <ECPButton
            onClick={handleCancel}
            label="CANCEL"
            variant="outlined"
            sx={{
              width:"auto",
              backgroundColor: "white",
              color: "#003560",
              fontWeight: 500,
              fontSize: "0.8rem",
              padding: "4px 12px",
            }}
          />

          <ECPButton
            label="DELETE"
            color="error"
            onClick={handleConfirm}
            disabled={confirmText !== "DELETE"}
            sx={{
              width:"auto",
              fontWeight: 500,
              fontSize: "0.8rem",
              padding: "4px 12px",
            }}
          />
        </ECPBox>
      }
    />
  );
};

export default ConfirmationDeleteGroupModal;
