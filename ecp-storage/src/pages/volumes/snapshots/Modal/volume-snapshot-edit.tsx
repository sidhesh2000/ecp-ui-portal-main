import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-snapshot-edit.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useState } from "react";
import type { RootState } from "../../../common/Types/commonTypes";
import { editVolumeSnapshot } from "../../../../slices/volume-snapshot-slice";
import type { EditInputType } from "../Type/types";

export interface VolumeSnapshotEditModallProps {
  isOpen: boolean;
  handleModalClose: () => void;
  editRowData: { id: string; name: string; description: string; encrypted?: string };
  showAlert: (message: any, type: any) => void;
  doRefresh: () => void;
}

const VolumeSnapshotEditModal: React.FC<VolumeSnapshotEditModallProps> = (
  props
) => {
  const { isOpen, handleModalClose, editRowData, showAlert, doRefresh } = props;
  const [editInput, setEditInput] = useState<EditInputType>({
    name: "",
    description: "",
  });

  const dispatch = useDispatch();
  const volumeSnapShotEditStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.status?.volSnapShotEditStatus
  );


  const handleSave = async () => {
    const edit = {
      snapshotId: editRowData?.id,
      editPayload: {
        name: !editInput.name ? editRowData?.id : editInput.name,
        description: editInput.description,
      },
    };
    if (!edit) return;
    try {
      const res = await dispatch(editVolumeSnapshot(edit)).unwrap();
      doRefresh();
      showAlert(`${res?.data[0]?.name} ${res?.status?.message}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to edit",
        "error"
      );
    } finally {
      setEditInput(editInput)
      handleModalClose();
    }
  };

  const handleChange =
    (key: keyof EditInputType) =>
      (e: React.ChangeEvent<HTMLInputElement> | any) =>
        setEditInput((prev) => ({
          ...prev,
          [key]: e.target.value,
        }));

  const handleCancel = () => {
    handleModalClose();
  };

  useEffect(() => {
    if (editRowData) {
      setEditInput({
        name: editRowData.name,
        description:
          editRowData.description !== "-" ? editRowData.description : "",
      });
    }
  }, [editRowData]);


  if (volumeSnapShotEditStatus === "loading") return null;

  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate('storage.volumeSnapshotListData.volumeSnapshotEditModal.title')}
      className="volumeSnapshot-edit-container"
      body={
        <ECPBox className="volumeSnapshot-edit-input-wrap">
          <ECPTypography
            variant="body1"
            color="text.secondary"
            className="text-type"
            mb="16px"
          >
            {Utils.translate('storage.volumeSnapshotListData.volumeSnapshotEditModal.helperText')}
          </ECPTypography>
          <ECPTextField
            label={Utils.translate('storage.volumeSnapshotListData.volumeSnapshotEditModal.snapshotNameLabel')}
            value={editInput.name ?? ""}
            onChange={handleChange("name")}
            required
            helperText={true}
            variant="outlined"
            fullWidth
            margin="none"
            sx={{ marginBottom: "0" }}
          />

          <ECPTextField
            label={Utils.translate('storage.volumeSnapshotListData.volumeSnapshotEditModal.snapshotDescLabel')}
            value={editInput.description ?? ""}
            onChange={handleChange("description")}
            variant="outlined"
            fullWidth
            multiline
            minRows={4}
          />
        </ECPBox>
      }
      actions={
        <ECPBox className="button-wrap">
          <ECPButton
            onClick={handleCancel}
            className="cancel-btn"
            label={Utils.translate("common.cancel").toUpperCase()}
            variant="outlined"
            sx={{width:"auto"}}

          />

          <ECPButton
            label={Utils.translate('storage.volumeSnapshotListData.volumeSnapshotEditModal.saveBtnLabel')}
            onClick={handleSave}
            className="save-btn"
            sx={{width:"auto"}}
          />
        </ECPBox>
      }
    />
  );
};

export default VolumeSnapshotEditModal;
