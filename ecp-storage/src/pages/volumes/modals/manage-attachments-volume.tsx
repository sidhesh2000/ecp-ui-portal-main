// import { useState } from "react";
import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPSelect,
  ECPTypography,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-actions.scss";
import { useState } from "react";
import { useDispatch } from "ecp-store/AppProvider";
import { attachVolume } from "../../../slices/volume-action-slice";
import type { attachVolumeType } from "./types/volume-modal-types";

interface SelectOption {
  label: string;
  value: string | number;
}

interface ManageVolumeAttachmensProps {
  isOpen: boolean;
  closeModal: () => void;
  selectServerAttachmentOption: SelectOption[];
  selectedVolume: any;
  showAlert: (message: any, type: any) => void;
  handleRefresh: () => void;
}

const ManageAttachmentsVolume = (props: ManageVolumeAttachmensProps) => {
  const { isOpen, closeModal, selectServerAttachmentOption, selectedVolume, showAlert, handleRefresh } = props;

  const dispatch = useDispatch();
  const [instance, setInstance] = useState<any>("");

  const handleAttachVolume = async() => {

    const attachVolumePayload: attachVolumeType = {
      server_id: instance
    }
    try {
      const res = await dispatch(attachVolume({attachVolumePayload, volume_id: selectedVolume?.id})).unwrap();
      handleRefresh();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to attach volume",
        "error"
      );
    }finally{
      closeModal();
    }
  };

  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("storage.manageAttachments.title")}
      className="volume-actions-popup"
      body={
        <ECPGrid container spacing={2}>
          <ECPGrid size={12}>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.manageAttachments.subTitle")}
            </ECPTypography>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPSelect
              className="text-field-width"
              options={ selectServerAttachmentOption || []}
              value={instance}
              label={Utils.translate("storage.manageAttachments.instance")}
              placeholder="Type to Select"
              fullWidth
              size="small"
              onChange={(e:any)=> setInstance(e.target.value)}
            />
          </ECPGrid>
        </ECPGrid>
      }
      actions={
        <ECPGrid size={12} sx={{ mt: 4, mb:1, mx:2 }}>
          <ECPBox className="button-container">
            <ECPButton
              variant="outlined"
              label={Utils.translate("storage.volumeExtend.canceldBtn")}
              className="cancelBtn"
              onClick={closeModal}
            />
            <ECPButton
              variant="contained"
              label={Utils.translate("storage.manageAttachments.attachBtn")}
              className="createdBtn"
              disabled={!instance}
              onClick={handleAttachVolume}
            />
          </ECPBox>
        </ECPGrid>
      }
    />
  );
};

export default ManageAttachmentsVolume;
