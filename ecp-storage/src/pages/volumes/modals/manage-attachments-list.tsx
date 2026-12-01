import { ConfirmDeleteModalModal, ECPButton, ECPDialog, ECPGrid, ECPTable, TypeDeleteModal } from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-actions.scss";
import { useState } from "react";
import { detachVolume } from "../../../slices/volume-action-slice";
import { useDispatch } from "ecp-store/AppProvider";
import type { detachVolumeType } from "./types/volume-modal-types";
import { useNavigate } from "react-router-dom";

interface ManageVolumeAttachmensListProps {
  isOpen: boolean;
  closeModal: () => void;
  attachData: any;
  showAlert: (message: any, type: any) => void;
  selectedVolume: any;
  handleRefresh: () => void;
}
const ManageAttachmentsList = (props: ManageVolumeAttachmensListProps) => {
  const { isOpen, closeModal, attachData, showAlert, selectedVolume, handleRefresh } = props;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [rowToDelete, setRowToDelete] = useState<any>(null);
  const [isTypeDeleteOpen, setIsTypeDeleteOpen] = useState<boolean>(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("storage.manageAttachments.name"),
      isLink: true,
      link: '/compute/instance/overview'
    },
    {
      id: "device",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.manageAttachments.device"),
    },
    {
      label: "Action",
      id: "key-pair-action-delete",
      type: "action",
      disablePadding: false,
    },
  ];

  const doRowAction = (selectedRow: any) => {
    setRowToDelete(selectedRow);
    setIsTypeDeleteOpen(true);
    closeModal();
  };


  const handleTypeDeleteClose = () => {
    setIsTypeDeleteOpen(false);
  };

  const handleTypeDeleteContinue = () => {
    setIsTypeDeleteOpen(false);
    setIsConfirmDeleteOpen(true);
  };

  const handleDeleteConfirmationClose = () => {
    setIsConfirmDeleteOpen(false);
    setRowToDelete(null);
    handleRefresh();
    closeModal();
  }


  const handleDetachVolume = async () => {
    const payload: detachVolumeType = {
      server_id: rowToDelete?.id,
    };
    try {
      const res = await dispatch(detachVolume({ detachVolumePayload: payload, volume_id: selectedVolume?.id })).unwrap();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.error?.details
          ? `${err?.error?.details}`
          : "Unable to detach volume",
        "error"
      );

    } finally {
      handleDeleteConfirmationClose()
    }
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo?.id}`);
  }

  return (
    <>
      <ECPDialog
        open={isOpen}
        title={Utils.translate("storage.manageAttachments.title")}
        body={
          <ECPGrid container spacing={2}>
            <ECPGrid size={12}>
              <ECPTable
                columns={columns}
                rows={attachData || []}
                doRowAction={doRowAction}
                actionType="delete"
                rowBtnLabel="DETACH VOLUME"
                doClickCellLink={doClickCellLink}
              />
            </ECPGrid>
            <ECPGrid size={12} container justifyContent="flex-end">
              <ECPButton
                variant="outlined"
                label={Utils.translate("storage.volumeExtend.canceldBtn")}
                //className="cancelBtn"
                onClick={closeModal}
                sx={{width:"auto"}}
              />
            </ECPGrid>
          </ECPGrid>
        }
      />
      {/* // Delete actions */}
      <TypeDeleteModal
        isOpen={isTypeDeleteOpen}
        deleteItem={rowToDelete?.name}
        handleModalClose={handleTypeDeleteClose}
        handleModalOpen={handleTypeDeleteContinue}
        actionType="detach"
      />
      {/* delete confirmation */}
      <ConfirmDeleteModalModal
        isOpen={isConfirmDeleteOpen}
        handleDelete={handleDetachVolume}
        handleModalClose={handleDeleteConfirmationClose}
        actionType="detach"
      />
    </>
  );
};

export default ManageAttachmentsList;
