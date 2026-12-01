import {
  ECPBarChart,
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPPaper,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-actions.scss";
import { useState } from "react";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { extendVolume } from "../../../slices/volume-action-slice";
import { store } from "ecp-store/store";
import type { extendVolumeType } from "./types/volume-modal-types";

interface ExtendedModalProps {
  isOpen: boolean;
  extendVolumeName: string;
  extendSize: number;
  selectedVolume: any;
  closeModal: () => void;
  handleRefresh: () => void;
  showAlert: (message: any, type: any) => void;
}
const ExtendedVolumeModal = (props: ExtendedModalProps) => {
  const {
    isOpen,
    extendVolumeName,
    extendSize,
    selectedVolume,
    closeModal,
    handleRefresh,
    showAlert,
  } = props;
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const volumeSummary = useSelector(
    (state: RootState) => state.dashboardReducer.volumeSummary?.data
  );

  const [extendNewSize, setExtendNewSize] = useState<number>(0);

  const storageRecord = volumeSummary?.[1];

  const leftTitle = storageRecord?.subtitle?.split(" ")?.slice(0, 2)?.join(" ");
  const currentValue = Number(storageRecord?.current?.replace(/[^\d]/g, ""));
  const maxValue = Number(storageRecord?.max?.replace(/[^\d]/g, ""));
  const extendSizeNumber = Number(extendSize);
  const usedSize = currentValue - extendSizeNumber;
  const labelRight = `${usedSize} GiB of ${maxValue} GiB Used`;

  const handleCancel = () => {
    closeModal();
    setExtendNewSize(0);
  };

  const handleExtendVolume = async () => {
    const payload: extendVolumeType = {
      new_size: extendNewSize,
    };
     


    try {
      
      const res = await dispatch(
        extendVolume({
          extendVolumePayload: payload,
          volume_id: selectedVolume?.id,
        })
      ).unwrap();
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
      open={isOpen}
      title={Utils.translate("storage.volumeExtend.title")}
      className="volume-actions-popup"
      body={
        <ECPGrid container spacing={2}>
          <ECPGrid size={12}>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.volumeExtend.subTitle")}
            </ECPTypography>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPPaper elevation={1} className="graph-card">
              <ECPBarChart
                labelRight={labelRight}
                leftTitle={leftTitle}
                value1={usedSize}
                value2={maxValue}
                height={50}
                graphMargin={{ top: 0, right: 0, left: -43, bottom: -20 }}
              />
            </ECPPaper>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label={Utils.translate("storage.volumeExtend.volumeName")}
              ishelpertext={false}
              fullWidth
              size="small"
              disabled
              value={extendVolumeName}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label={Utils.translate("storage.volumeExtend.currentSize")}
              ishelpertext={false}
              fullWidth
              size="small"
              disabled
              value={extendSize}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              type="number"
              label={`${Utils.translate("storage.volumeExtend.newSize")}*`}
              ishelpertext={false}
              value={extendNewSize === 0 ? "" : extendNewSize}
              size="small"
              fullWidth
              onChange={(e: React.ChangeEvent<HTMLInputElement> | any) =>
                setExtendNewSize(e.target.value)
              }
              InputProps={{ inputProps: { min: 1 } }}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPBox className="button-container">
              <ECPButton
                variant="outlined"
                label={Utils.translate("storage.volumeExtend.canceldBtn")}
               // className="cancelBtn"
                onClick={handleCancel}
                sx={{width:"auto"}}
              />
              <ECPButton
                variant="contained"
                label={Utils.translate("storage.volumeExtend.extendBtn")}
               // className="createdBtn"
                disabled={!extendNewSize}
                onClick={handleExtendVolume}
                sx={{width: "auto"}}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      }
    />
  );
};

export default ExtendedVolumeModal;
