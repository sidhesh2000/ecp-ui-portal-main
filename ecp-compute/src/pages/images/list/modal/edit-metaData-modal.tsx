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
import "./edit-metaData.scss";
import type {
  Metadata,
  MetadataSelectionInfo,
  RootState,
} from "../../type/types";
import { useEffect, useState, type FC } from "react";
import {
  fetchImageDetails,
  resetImgDetails,
  updateImageMetaData,
} from "../../../../slices/image-list-slice";
import { metaDataArrayDiff, metaDataObjtoArrConvert } from "../../utils/helper";

export interface EditMetaDataModallProps {
  isOpen: boolean;
  handleModalClose: () => void;
  imgId?: string;
  showAlert: (message: any, type: any) => void;
}

const EditMetaDataModal: FC<EditMetaDataModallProps> = (props) => {
  const { isOpen, handleModalClose, imgId, showAlert } = props;
  const [metaDataVal, setMetaDataVal] = useState<Metadata[]>([]);
  const [newMetaDataVal, setNewMetaDataVal] = useState<MetadataSelectionInfo[]>(
    []
  );
  const [metaDataErrorMsg,setMetaDataErrorMsg]=useState<string>('');
  const [isMetaDataChange,setIsMetaDataChange]=useState<boolean>(false);

  const dispatch = useDispatch();

  const imageDetails = useSelector(
    (state: RootState) => state.imageListReducer?.imageDetails?.data[0]
  );

  const imgDetailstatus = useSelector(
    (state: RootState) => state.imageListReducer?.imgDetailstatus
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
      if (imgId) {
        const payload = {
          add: obj.added,
          update: obj.updated,
          remove: obj.deleted,
        };

        const res= await dispatch(updateImageMetaData({image_id:imgId,payload})).unwrap();
        showAlert(`${res?.status?.message}`, "success");
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${
              err?.error?.details || err?.status?.message
            }`
          : "Unable to update meta data",
        "error"
      );
    } finally {
      handleCancel();
    }
  };
  const handleCancel = () => {
    handleModalClose();
    setNewMetaDataVal([]);
    setIsMetaDataChange(false);
    dispatch(resetImgDetails());
    setMetaDataErrorMsg('');
  };

  const fethcImageDetails = (id: string) => {
    try {
      dispatch(fetchImageDetails(id));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${
              err?.error?.details || err?.status?.message
            }`
          : "Unable to fetch Image details",
        "error"
      );
    }
  };

  //edit field
  useEffect(() => {
    if (isOpen && imgId && imgDetailstatus === "idle") {
      fethcImageDetails(imgId);
    }
    if (isOpen && imageDetails && imgDetailstatus === "succeeded") {
      const custom_properties = imageDetails.custom_properties;
      const resMetaData: Metadata[] = metaDataObjtoArrConvert(
        custom_properties?.metadata
      );
      setMetaDataVal(resMetaData);
    }
  }, [imgId, imgDetailstatus, imgDetailstatus, isOpen]);

  if (imgDetailstatus === "loading")
    return <ECPBackdrop open={imgDetailstatus === "loading" ? true : false} />;
  return (
    <>

      <ECPDialog
        open={isOpen}
        title="Edit Image Metadata"
        className="imageMetadata-edit-container"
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
             // className="cancel-btn"
              label={Utils.translate("common.cancel").toUpperCase()}
              variant="outlined"
              sx={{width:"auto"}}
            />

            <ECPButton 
            label="SAVE" 
            onClick={handleSave} 
           // className="save-btn" 
            sx={{width:"auto"}}
            disabled={!isMetaDataChange} />
          </ECPBox>
        }
      />
    </>
  );
};

export default EditMetaDataModal;
