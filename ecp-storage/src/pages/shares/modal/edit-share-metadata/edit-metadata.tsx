import {
    ECPDialog,
    ECPBox,
    ECPButton,
    ECPMetadataSelection,
    ECPBackdrop,
} from "ecp-design-system";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import type { MetadataSelectionInfo, RootState } from "../../../common/Types/commonTypes";
import { Utils } from "ecp-utils-lib";
import "./edit-metadata.scss";

import { useEffect, useState, type FC } from "react";
import { metaDataObjtoArrConvert } from "../../../common/utils/helper";
import { updateShareMetadata, resetUpdateMetadataStatus } from "../../../../slices/shares-action-slice";

export interface EditMetaDataModallProps {
    isOpen: boolean;
    handleModalClose: () => void;
    shareId?: string;
    metadataSelection: Record<string, string>;
    showAlert: (message: any, type: any) => void;
    doRefresh: () => void;
}



const EditMetaDataModal: FC<EditMetaDataModallProps> = (props) => {
    const { isOpen, handleModalClose, shareId, metadataSelection, showAlert, doRefresh } = props;
    const [metaDataVal, setMetaDataVal] = useState<MetadataSelectionInfo[]>([]);
    const [updateMetadata, setUpdatedMetadata] = useState<Record<string, string> | null>(null);
    const [loadingOperation, setLoadingOperation] = useState<string>('');
    const dispatch = useDispatch();
    const updateMetadataData = useSelector(
        (state: RootState) => state.sharesActionReducer
    );

    // Normalize key by removing special characters and converting to lowercase
    const normalizeKey = (key: string): string => {
        return key.toLowerCase().replace(/[-_\s]/g, '');
    };

    // Check if key matches any default baremetal key (case insensitive, ignoring special chars)
    const isDefaultKey = (key: string): boolean => {
        const defaultKeys = ['instance-type', 'Resources-GPU'];
        const normalizedInput = normalizeKey(key);
        return defaultKeys.some(defaultKey => normalizeKey(defaultKey) === normalizedInput);
    };

    const onMetadataSelect = (info: MetadataSelectionInfo[]) => {
        // Filter out default baremetal keys to prevent modification
        const filteredInfo = info.filter((item: any) => !isDefaultKey(item.key || ''));
        
        const infoData = filteredInfo?.reduce((acc, item) => {
            if (item.key && item.value) {
                acc[item.key] = item.value;
            }
            return acc;
        }, {} as Record<string, string>);
        setUpdatedMetadata(infoData);
    };

    const handleSave = async () => {
        if (!shareId || !updateMetadata) {
            showAlert('Share ID and metadata are required', 'error');
            return;
        }

        setLoadingOperation('Working...');

        try {
            await dispatch(updateShareMetadata({ shareId, metadata: updateMetadata })).unwrap();
        } catch (err: any) {
            showAlert(
                err?.status?.code
                    ? `${err?.status?.code} : ${err?.error?.details}`
                    : "Unable to update share metadata",
                "error"
            );
        } finally {
            setLoadingOperation('');
            handleModalClose();
        }
    };
    // Loading status calculation
    const loadingStatus = updateMetadataData?.updateMetadataStatus === 'loading' ||
        loadingOperation !== '';

    useEffect(() => {
        try {
            if (updateMetadataData?.updateMetadataStatus === 'succeeded') {
                showAlert(updateMetadataData?.updateMetadataItems?.status?.message || 'Share metadata updated successfully', 'success');
                setTimeout(() => {
                    doRefresh()
                }, 500);
                setLoadingOperation('');
            } else if (updateMetadataData?.updateMetadataStatus === 'failed' || updateMetadataData?.updateMetadataError?.status?.code === 400) {
                showAlert(updateMetadataData?.updateMetadataError?.status?.message || 'Error updating share metadata', 'error');
                setLoadingOperation('');
                setTimeout(() => {
                    doRefresh()
                }, 500);
            }
        } catch (error) {
            showAlert('An unexpected error occurred while processing the request', 'error');
            setLoadingOperation('');
            setTimeout(() => {
                doRefresh()
            }, 1000);
        }
    }, [updateMetadataData?.updateMetadataStatus, dispatch]);

    const handleCancel = () => {
        handleModalClose();
        dispatch(resetUpdateMetadataStatus());
    };

    useEffect(() => {
        if (isOpen) {
            const resMetaData: MetadataSelectionInfo[] = metaDataObjtoArrConvert(metadataSelection);
            setMetaDataVal(resMetaData);
        }
    }, [isOpen, metadataSelection]);
    // if (imgDetailstatus === "loading") return <ECPBackdrop open={imgDetailstatus === "loading" ? true : false} />
    return (

        <>
            <ECPBackdrop open={loadingStatus} />
            <ECPDialog
                open={isOpen}
                title="Edit Meta Data"
                className="shareSnapshotMetadata-edit-container"
                body={
                    <ECPBox>
                        <ECPMetadataSelection
                            onMetadataSelect={onMetadataSelect}
                            metadataList={metaDataVal}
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
                        <ECPButton label="SAVE" 
                        onClick={handleSave} 
                        className="save-btn" 
                        sx={{width:"auto"}} />
                    </ECPBox>
                }
            />
        </>
    );
};

export default EditMetaDataModal;
