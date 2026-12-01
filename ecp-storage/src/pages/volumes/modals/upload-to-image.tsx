import {useState } from "react";
import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPSelect,
  ECPTypography,
  ECPTextField,
  ECPCheckbox,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-actions.scss";
import { useDispatch } from "ecp-store/AppProvider";
import { uploadVolumeToImage } from "../../../slices/volume-action-slice";
import type { uploadVolumeImagePayload } from "./types/volume-modal-types";
interface SelectOption {
  label: string;
  value: string | number;
}

interface UploadVolumeToImageProps {
  isOpen: boolean;
  closeModal: () => void;
  selectedVolume: any;
  showAlert: (message: any, type: any) => void;
  handleRefresh: () => void;
  diskFormatListOption: SelectOption[];
}

const UploadToImage = (props: UploadVolumeToImageProps) => {
  const { isOpen, selectedVolume, diskFormatListOption, showAlert, handleRefresh, closeModal } = props;

    const dispatch = useDispatch();
  const [imageName, setImageName] = useState<string>("");
  const [diskFormat, setDiskformat] = useState<string>("raw");
  const [force, setForce] = useState<boolean>(false);

    const handleUploadVolumeTpImage = async () => {
      const payload: uploadVolumeImagePayload = {        
        image_name: imageName,
        disk_format: diskFormat,
        force: force
      };

      try {
        const res = await dispatch(
          uploadVolumeToImage({
            uploadVolumeToImagePayload: payload,
            volume_id: selectedVolume?.id,
          })
        ).unwrap();
        handleRefresh();
        if(res?.status?.code !== 200){
          showAlert(res?.status?.message, "error");
        }else{
          showAlert(res?.status?.message, "success");
        }
      } catch (err: any) {
        showAlert(
          err?.status?.code
            ? `${err?.status?.code} : ${err?.status?.message}`
            : "Unable to attach volume",
          "error"
        );
      } finally {
        closeModal();
      }
    };


  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("storage.uploadToImage.title")}
      className="volume-actions-popup"
      body={
        <ECPGrid container spacing={3} sx={{ mt: 2 }}>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label={Utils.translate("storage.uploadToImage.name")}
              fullWidth
              value={selectedVolume?.name ?? ""}
              ishelpertext={false}
              size="small"
              className="text-field-width"
              disabled
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label={Utils.translate("storage.uploadToImage.imagename")}
              fullWidth
              value={imageName ?? ""}
              ishelpertext={false}
              size="small"
              className="text-field-width"
              onChange={(e: React.ChangeEvent<HTMLInputElement> | any) =>
                setImageName(e.target.value)
              }

            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPSelect
              className="text-field-width"
              options={diskFormatListOption || []}
              value={diskFormat}
              label={Utils.translate("storage.uploadToImage.diskformat")}
              fullWidth
              size="small"
              onChange={(e: React.ChangeEvent<HTMLInputElement> | any) =>
                setDiskformat(e.target.value)
              }
            />
          </ECPGrid>
          {selectedVolume?.status === "In-use" &&
            <ECPGrid size={12}>
              <ECPCheckbox
                label="Force"
                size="small"
                checked={force}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForce(e.target.checked)
                }
              />
            </ECPGrid>
          }
          <ECPGrid size={12}>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.uploadToImage.text1")}
              {selectedVolume?.status === "In-use" &&
                Utils.translate("storage.uploadToImage.text2")
              }
            </ECPTypography>

          </ECPGrid>
          <ECPGrid size={12}>
            <ECPBox className="button-container">
              <ECPButton
                variant="outlined"
                label={Utils.translate("storage.volumeExtend.canceldBtn")}
                className="cancelBtn"
                onClick={closeModal}
                sx={{width:"auto"}}
              />
              <ECPButton
                variant="contained"
                label="Upload"
                className="createdBtn"
                disabled={!imageName}
                onClick={handleUploadVolumeTpImage}
                sx={{width:"auto"}}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      }
    />
  );
};

export default UploadToImage;
