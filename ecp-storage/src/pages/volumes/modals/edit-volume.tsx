import {
  ECPBox,
  ECPButton,
  ECPCheckbox,
  ECPDialog,
  ECPGrid,
  ECPMuiIcon,
  ECPTextField,
  ECPTooltip,
  ECPTypography,
} from "ecp-design-system";
import { useDispatch } from "ecp-store/AppProvider";
import { editVolume } from "../../../slices/volume-action-slice";
import type { editVolumeType } from "./types/volume-modal-types";
// import './edit-volume.scss';

interface EditModalProps {
  isEditModalOpen: boolean;
  closeEditModal: (el: boolean) => void;
  editVolumeName: string;
  setEditVolumeName: (el: string) => void;
  editDescription: string;
  setEditDescription: (el: string) => void;
  bootable: boolean;
  setBootable: (el: boolean) => void;
  setSelectedVolume: (el: any) => void;
  selectedVolume: any;
  handleRefresh: () => void;
  showAlert: (message: any, type: any) => void;
}
const EditVolumeModal = (props: EditModalProps) => {
  const {
    isEditModalOpen,
    closeEditModal,
    editVolumeName,
    setEditVolumeName,
    editDescription,
    setEditDescription,
    bootable,
    setBootable,
    setSelectedVolume,
    selectedVolume,
    handleRefresh,
    showAlert
  } = props;
  const dispatch = useDispatch();


  const handleCancel = () => {
    closeEditModal(false);
    setEditVolumeName("");
    setEditDescription("");
    setBootable(false);
    setSelectedVolume(null);
  };

  const handleEditVolume = async () => {
    if (!selectedVolume) return;


    const editVolumePayload: editVolumeType = {
      name: editVolumeName,
      description: editDescription,
      bootable: bootable,
    };
    try {
      const res = await dispatch(editVolume({ editVolumePayload, volume_id: selectedVolume.id })).unwrap();
      handleRefresh();
      showAlert(res?.status?.message, "success")
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable extend the volume",
        "error"
      );
    } finally {
      handleCancel();
    }

  };

  return (
    <ECPDialog
      open={isEditModalOpen}
      title="Edit Volume"
      sx={{
        "& .MuiPaper-root": {
          width: "444px",
          maxWidth: "90vw",
          borderRadius: "8px",
          pb: "6px",
        },
      }}
      body={
        <ECPGrid container spacing={2}>
          <ECPGrid size={12}>
            {/* Volume Name */}
            <ECPGrid size={12} sx={{ marginTop: "0.438rem" }}>
              <ECPTextField
                id="volumeName"
                required
                label="Volume Name"
                fullWidth
                variant="outlined"
                ishelpertext={true}
                value={editVolumeName}
                onChange={(
                  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
                ) => setEditVolumeName(e.target.value)}
              />
            </ECPGrid>

            {/* Description */}
            <ECPGrid size={12}>
              <ECPTextField
                id="description"
                label="Description"
                fullWidth
                rows={4}
                multiline
                variant="outlined"
                ishelpertext={false}
                value={editDescription}
                onChange={(
                  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
                ) => setEditDescription(e.target.value)}
              />
            </ECPGrid>

            {/* Bootable + info row */}
            <ECPGrid size={12}>
              <ECPBox
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  pl: "10px",
                  pb: 0,
                  cursor: "pointer",
                }}
              >
                <ECPCheckbox
                  label="Bootable"
                  size="small"
                  checked={bootable}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setBootable(e.target.checked)
                  }
                />
                <ECPTooltip
                  title="Specifies that the volume can be used to launch an instance."
                  placement="right"
                  arrow
                >
                  <ECPMuiIcon
                    iconName="InfoOutline"
                    sx={{
                      color: "#9b9b9d",
                    }}
                  />
                </ECPTooltip>
              </ECPBox>
            </ECPGrid>
            {/* Helper / description text */}
            <ECPGrid size={12}>
              <ECPTypography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  // mt: 1,
                  // lineHeight: 1.45,
                }}
              >
                Modify name and description of a volume. The “Bootable” flag
                specifies that this volume can be used to launch an instance.
              </ECPTypography>
            </ECPGrid>
          </ECPGrid>
        </ECPGrid>
      }
      actions={
        <ECPGrid size={12}>
          <ECPGrid container spacing={2}>
            <ECPGrid size={12}>
              <ECPBox
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  pt: 1,
                  pr: 1,
                }}
              >
                <ECPButton
                  label="Cancel"
                  variant="outlined"
                  // className="cancelBtn"
                  onClick={handleCancel}
                  sx={{
                    width:"auto",
                    px: 2.5,
                    // borderColor: "#00356080 !important",
                    // color: "#003560",
                  }}
                />
                <ECPButton
                  label="Submit"
                  variant="contained"
                  // className="createBtn"
                  onClick={handleEditVolume}
                  sx={{
                    width:"auto",
                    // px: 2.5,
                    // backgroundColor: "#0081A7 !important",
                    // color: "#FFFFFF !important",
                  }}
                />
              </ECPBox>
            </ECPGrid>
          </ECPGrid>
        </ECPGrid>
      }
    />
  );
};
export default EditVolumeModal;
