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
import "./update-metaData.scss";
import { useEffect, useState, type FC } from "react";
import type {
  Metadata,
  MetadataSelectionInfo,
  RootState,
} from "../../../../common/Types/commonTypes";
import {
  metaDataArrayDiff,
  metaDataObjtoArrConvert,
} from "../../../../common/utils/helper";
import {
  fetchVolumeSnapshotDetails,
  resetVolumeSnapshotDetails,
  updateVolSnapshotMetaData,
} from "../../../../../slices/volume-snapshot-slice";

export interface EditMetaDataModallProps {
  isOpen: boolean;
  handleModalClose: () => void;
  snapshotId?: string;
  showAlert: (message: any, type: any) => void;
}

const EditMetaDataModal: FC<EditMetaDataModallProps> = (props) => {
  const { isOpen, handleModalClose, snapshotId, showAlert } = props;
  const [metaDataVal, setMetaDataVal] = useState<Metadata[]>([]);
  const [newMetaDataVal, setNewMetaDataVal] = useState<MetadataSelectionInfo[]>(
    []
  );
  const [metaDataErrorMsg, setMetaDataErrorMsg] = useState<string>('');
  const [isMetaDataChange, setIsMetaDataChange] = useState<boolean>(false);

  const dispatch = useDispatch();

  const snapshotDetailsData = useSelector(
    (state: RootState) => state.volumeSnapshotReducer?.details?.data
  );
  const volSnapshotDtlsStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.status.volSnapShotDetailsStatus
  );
  const volSSUpdateMetadataStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.status.volSnapShotUpdateMetadata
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
      if (snapshotId) {
        const payload = {
          add: obj.added,
          update: obj.updated,
          remove: obj.deleted,
        };

        const res = await dispatch(
          updateVolSnapshotMetaData({ snapshot_id: snapshotId, payload })
        ).unwrap();
        showAlert(`${res?.status?.message}`, "success");
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details || err?.status?.message
          }`
          : "Unable to Update Volume Snapshot meta data",
        "error"
      );
    } finally {
      handleCancel();
    }
  };
  const handleCancel = () => {
    handleModalClose();
    setNewMetaDataVal([]);
    setMetaDataErrorMsg('');
    setIsMetaDataChange(false);
    dispatch(resetVolumeSnapshotDetails());
  };

  const fetchVolSnapshotDetails = (id: string) => {
    try {
      dispatch(fetchVolumeSnapshotDetails(id));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details || err?.status?.message
          }`
          : "Unable to fetch Volume Snapshot details",
        "error"
      );
    }
  };


  // Auto-hide error message after 3 seconds
  useEffect(() => {
    if (metaDataErrorMsg) {
      const timer = setTimeout(() => {
        setMetaDataErrorMsg('');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [metaDataErrorMsg]);

  //edit field
  useEffect(() => {
    if (isOpen && snapshotId && volSnapshotDtlsStatus === "idle") {
      fetchVolSnapshotDetails(snapshotId);
    }
    if (
      isOpen &&
      snapshotDetailsData &&
      volSnapshotDtlsStatus === "succeeded"
    ) {
      const resMetaData: Metadata[] = !snapshotDetailsData?.metadata ? [] : metaDataObjtoArrConvert(snapshotDetailsData?.metadata);
      setMetaDataVal(resMetaData);
    }
  }, [snapshotId, snapshotDetailsData, volSnapshotDtlsStatus, isOpen]);

  if (volSnapshotDtlsStatus === "loading")
    return (
      <ECPBackdrop open={volSnapshotDtlsStatus === "loading" ? true : false} />
    );

  if (volSSUpdateMetadataStatus === "loading") return null;

  return (
    <>
      <ECPDialog
        open={isOpen}
        title="Edit Snapshot Metadata"
        className="volume-snapshotMetadata-edit-container"
        body={
          <ECPBox>
            <ECPMetadataSelection
              onMetadataSelect={onMetadataSelect}
              metadataList={metaDataVal}
              instance={true}
              immutableKeyMessage="Cannot be added"
              baremetalCreation={metaDataVal.some((el: any) => el?.key.toLowerCase() === 'enc' && el?.value.toLowerCase() === 'yes')}
            />
            {metaDataErrorMsg &&
              <ECPTypography variant="subtitle1" color="error" sx={{ padding: "2px 0px" }}>
                {metaDataErrorMsg}
              </ECPTypography>}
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

            <ECPButton label="SAVE" 
            onClick={handleSave} 
            className="save-btn" 
            disabled={!isMetaDataChange} 
            sx={{width:"auto"}}
            />
          </ECPBox>
        }
      />
    </>
  );
};

export default EditMetaDataModal;
