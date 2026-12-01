import {
  ECPDialog,
  ECPBox,
  ECPButton,
  ECPMetadataSelection,
  ECPBackdrop,
  ECPTypography,
} from "ecp-design-system";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { Utils } from "ecp-utils-lib";
import "./update-metadata.scss"
import { useEffect, useState, type FC } from "react";
import type { Metadata, MetadataSelectionInfo, RootState } from "../../../common/Types/commonTypes";
import { metaDataArrayDiff, metaDataObjtoArrConvert } from "../../../common/utils/helper"; 
import { fetchVolumeDetails,resetVolumeDetails } from "../../../../slices/volume-details-slice"; 
import { updateVolMetaData } from "../../../../slices/volume-action-slice";

export interface EditMetaDataModallProps {
  isOpen: boolean;
  closeModal: () => void;
  selectedVolumeId: string | null;
  showAlert: (message: any, type: any) => void;
}

const EditMetaDataModal: FC<EditMetaDataModallProps> = (props) => {
  const { isOpen, closeModal, selectedVolumeId, showAlert } = props;
  const [metaDataVal, setMetaDataVal] = useState<Metadata[]>([]);
  const [newMetaDataVal, setNewMetaDataVal] = useState<MetadataSelectionInfo[]>(
    []
  );
  const [metaDataErrorMsg,setMetaDataErrorMsg]=useState<string>('');
  const [isMetaDataChange,setIsMetaDataChange]=useState<boolean>(false);

  const dispatch = useDispatch();

  const volumeDetailsData = useSelector((state: RootState) => {
      return state.volumeDetailsReducer.items?.data || []
    });
  const volumeDetailsStatus = useSelector(
      (state: RootState) => state?.volumeDetailsReducer.status
    );
  const updateMetadataStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.updateMetaDataStatus
  );

  const onMetadataSelect = (info: MetadataSelectionInfo[]) => {
    setNewMetaDataVal(info);
    setIsMetaDataChange(true);
    setMetaDataErrorMsg('');
  };

  const handleSave = async () => {
    const newMetaDataValarr = newMetaDataVal.map((el: any) => ({
      key: el.key,
      value: el.value,
      isSelect: el.isSelect,
    }));
    const obj = metaDataArrayDiff(metaDataVal, newMetaDataValarr);
    if (
      Object.keys(obj.added).length === 0 &&
      Object.keys(obj.updated).length === 0 &&
      obj.deleted.length === 0
    ) {
      setMetaDataErrorMsg("No changes have been detected in metadata");
      return;
    }
    try {
      if (selectedVolumeId) {
        const payload = {
          add: obj.added,
          update: obj.updated,
          remove: obj.deleted,
        };

        const res = await dispatch(
          updateVolMetaData({ volume_id: selectedVolumeId, payload })
        ).unwrap();
        showAlert(`${res?.status?.message}`, "success");
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${
              err?.error?.details || err?.status?.message
            }`
          : "Unable to Update Volume meta data",
        "error"
      );
    } finally {
      handleCancel();
    }
  };
  const handleCancel = () => {
    closeModal();
    setNewMetaDataVal([]);
    setMetaDataErrorMsg('');
    setIsMetaDataChange(false);
    dispatch(resetVolumeDetails());
  };

  const fetchVolDetails = (id: string) => {
    try {
      dispatch(fetchVolumeDetails( {volumeId:id} ));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${
              err?.error?.details || err?.status?.message
            }`
          : "Unable to fetch Volume Snapshot details",
        "error"
      );
    }
  };

  //edit field
  useEffect(() => {
    if (isOpen && selectedVolumeId && volumeDetailsStatus === "idle") {
      fetchVolDetails(selectedVolumeId);
    }
    if (
      isOpen &&
      volumeDetailsData &&
      volumeDetailsStatus === "succeeded"
    ) {
      const resMetaData: Metadata[] = !volumeDetailsData?.metadata ?[]: metaDataObjtoArrConvert(volumeDetailsData?.metadata);
      setMetaDataVal(resMetaData);
    }
  }, [selectedVolumeId, volumeDetailsData, volumeDetailsStatus, isOpen]);

  if (volumeDetailsStatus === "loading")
    return (
      <ECPBackdrop open={volumeDetailsStatus === "loading" ? true : false} />
    );

  if (updateMetadataStatus === "loading") return null;

  return (
    <ECPDialog
        open={isOpen}
        title="Edit Snapshot Metadata"
        className="volume-snapshotMetadata-edit-container"
        body={
          <ECPBox>
            <ECPMetadataSelection
              onMetadataSelect={onMetadataSelect}
              metadataList={metaDataVal}
            />
            {metaDataErrorMsg && 
                        <ECPTypography variant="subtitle1" color="error" sx={{padding:"2px 0px"}}>
                            {metaDataErrorMsg}
                        </ECPTypography>}
          </ECPBox>
        }
        actions={
          <ECPBox className="button-wrap">
            <ECPButton
              onClick={handleCancel}
              //className="cancel-btn"
              label={Utils.translate("common.cancel").toUpperCase()}
              variant="outlined"
              sx={{width:"auto"}}
            />

            <ECPButton 
            label="SAVE" 
            onClick={handleSave}
            // className="save-btn" 
            disabled={!isMetaDataChange}
            sx={{ width: "auto"}}
            />
          </ECPBox>
        }
      />
  );
};

export default EditMetaDataModal;
