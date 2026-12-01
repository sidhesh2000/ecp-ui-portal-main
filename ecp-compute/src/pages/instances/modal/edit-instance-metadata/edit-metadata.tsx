import {
    ECPDialog,
    ECPBox,
    ECPButton,
    ECPMetadataSelection,
    ECPBackdrop,
    ECPTypography,
    ECPAlert,
} from "ecp-design-system";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { Utils } from "ecp-utils-lib";
import "./edit-metadata.scss";

import { useEffect, useState, type FC } from "react";
import { executeInstanceAction } from "../../../../slices/instance-action-slice";

type Metadata = {
    key: string;
    value: string;
    isSelect: boolean;
};

type MetadataSelectionInfo = {
    key?: string;
    value?: string;
    isSelect?: boolean;
};

export interface EditInstanceMetaDataModalProps {
    isOpen: boolean;
    handleModalClose: () => void;
    instanceId?: string;
    metadataSelection: Record<string, string>;
    showAlert: (message: any, type: any) => void;
    doRefresh: () => void;
}

const EditInstanceMetaDataModal: FC<EditInstanceMetaDataModalProps> = (props) => {
    const { isOpen, handleModalClose, instanceId, metadataSelection, showAlert, doRefresh } = props;
    const [metaDataVal, setMetaDataVal] = useState<Metadata[]>([]);
    const [newMetaDataVal, setNewMetaDataVal] = useState<MetadataSelectionInfo[]>([]);
    const [loadingOperation, setLoadingOperation] = useState<string>('');
    const [metaDataErrorMsg, setMetaDataErrorMsg] = useState<string>('');
    const [isMetaDataChange, setIsMetaDataChange] = useState<boolean>(false);
    const [attemptedDefaultKeyModification, setAttemptedDefaultKeyModification] = useState<boolean>(false);

    const dispatch = useDispatch();

    const instanceActionStore = useSelector(
        (state: any) => state.instanceActionReducer
    );

    // Helper functions matching image-list pattern
    const metaDataObjtoArrConvert = (obj: Record<string, string>) => {
        const defaultBaremetalKeys = ['instance-type', 'Resources-GPU'];
        return Object.entries(obj || {}).map(([key, value]) => ({
            key,
            value: String(value),
            isSelect: false,
            isEditable: !defaultBaremetalKeys.includes(key)
        }));
    };

    const metaDataArrayDiff = (oldArr: Metadata[], newArr: Metadata[]) => {
        if (!newArr.length && !oldArr.length) {
            return { added: {}, updated: {}, deleted: [] };
        }

        const oldMap = new Map(oldArr.map((item) => [item.key, item.value]));

        const result = newArr.reduce(
            (acc: { added: Record<string, string>; updated: Record<string, string>; deleted: string[] }, { key, value }) => {
                if (!oldMap.has(key)) {
                    // New key
                    acc.added[key] = value;
                } else if (oldMap.get(key) !== value) {
                    // Same key, value changed
                    acc.updated[key] = value;
                }

                oldMap.delete(key);
                return acc;
            },
            { added: {}, updated: {}, deleted: [] }
        );

        // Keys left in oldMap were removed
        result.deleted = Array.from(oldMap.keys());

        return result;
    };

    const onMetadataSelect = (info: MetadataSelectionInfo[]) => {
        const defaultMetadataKeys = ['instance-type', 'Resources-GPU'];

        // Check if user attempted to add/modify default keys
        const hasDefaultKeyAttempt = info.some((item: MetadataSelectionInfo) =>
            defaultMetadataKeys.includes(item.key || '')
        );

        // Set flag if default keys were attempted
        if (hasDefaultKeyAttempt) {
            setAttemptedDefaultKeyModification(true);
        } else {
            setAttemptedDefaultKeyModification(false);
        }

        // Filter out immutable keys to prevent modification
        const filteredInfo = info.filter((item: MetadataSelectionInfo) => !defaultMetadataKeys.includes(item.key || ''));

        // Merge with original default metadata to preserve them
        const mergedInfo = [...metaDataVal.filter((item: Metadata) => defaultMetadataKeys.includes(item.key)), ...filteredInfo];

        setNewMetaDataVal(mergedInfo);
        setIsMetaDataChange(true);
        // setMetaDataErrorMsg('');
    };

    // Determine if instance has default metadata fields
    const hasDefaultMetadata = metaDataVal.some(item =>
        (item.key === 'instance-type' && item.value === 'baremetal') ||
        (item.key === 'Resources-GPU' && item.value === 'yes')
    );

    // Initialize metadata when modal opens
    useEffect(() => {
        if (isOpen && metadataSelection) {
            const convertedMetadata = metaDataObjtoArrConvert(metadataSelection);
            setMetaDataVal(convertedMetadata);
        }
    }, [isOpen, metadataSelection]);

    useEffect(() => {
        if (instanceActionStore?.executeStatus === 'succeeded' && loadingOperation) {
            setLoadingOperation('');
            // showAlert("Instance metadata updated successfully", "success");
            doRefresh();
            handleModalClose();
        } else if (instanceActionStore?.executeStatus === 'failed' && loadingOperation) {
            setLoadingOperation('');
            showAlert(instanceActionStore?.executeError?.error?.details || "Failed to update instance metadata", "error");
        }
    }, [instanceActionStore?.executeStatus, instanceActionStore?.executeError, loadingOperation]);

    const handleSave = async () => {
        const defaultMetadataKeys = ['instance-type', 'Resources-GPU'];

        const newMetaDataValarr = newMetaDataVal
            .filter((el: MetadataSelectionInfo) => el.key && el.value) // Filter out invalid entries
            .map((el: MetadataSelectionInfo) => ({
                key: el.key!,
                value: el.value!,
                isSelect: el.isSelect || false,
            }));

        const obj = metaDataArrayDiff(metaDataVal, newMetaDataValarr);

        // Check if user tried to add default keys
        const attemptedToAddDefaultKeys = Object.keys(obj.added).some(key =>
            defaultMetadataKeys.includes(key)
        );

        // Remove default metadata fields from the diff to prevent modification
        Object.keys(obj.added).forEach(key => {
            if (defaultMetadataKeys.includes(key)) {
                delete obj.added[key];
            }
        });

        Object.keys(obj.updated).forEach(key => {
            if (defaultMetadataKeys.includes(key)) {
                delete obj.updated[key];
            }
        });

        obj.deleted = obj.deleted.filter(key => !defaultMetadataKeys.includes(key));

        if (
            Object.keys(obj.added).length === 0 &&
            Object.keys(obj.updated).length === 0 &&
            obj.deleted.length === 0
        ) {
            // Show different message based on whether default keys were attempted
            if (attemptedDefaultKeyModification || attemptedToAddDefaultKeys) {
                setMetaDataErrorMsg("Cannot be updated");
            } else {
                setMetaDataErrorMsg("No changes have been detected in metadata");
            }
            return;
        }

        if (!instanceId) {
            showAlert("Instance ID is required", "warning");
            return;
        }

        try {
            setLoadingOperation('Updating instance metadata...');

            const payload = {
                "action": "update_metadata",
                "meta_add": obj.added,
                "meta_update": obj.updated,
                "meta_remove": obj.deleted
            };

            await dispatch(executeInstanceAction({
                serverId: instanceId,
                actionData: payload
            })).unwrap();

            showAlert("Instance metadata updated successfully", "success");
            doRefresh();
            handleCancel();
        } catch (error: any) {
            showAlert(
                error?.error?.details || "Failed to update instance metadata",
                "error"
            );
        } finally {
            setLoadingOperation('');
        }
    };

    const handleCancel = () => {
        setMetaDataVal([]);
        setNewMetaDataVal([]);
        handleModalClose();
        setMetaDataErrorMsg('');
        setIsMetaDataChange(false);
        setAttemptedDefaultKeyModification(false);
    };

    const handleAttemptedDefaultKeyModification = (attempted: boolean) => {
        if (attempted) {
            setMetaDataErrorMsg("Cannot be updated");
        } else {
            setMetaDataErrorMsg('');
        }
    }
    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={loadingOperation !== ''}
            />
            <ECPDialog
                open={isOpen}
                title="Edit Instance Metadata"
                className="edit-instance-metadata-modal-container"
                body={
                    <ECPBox className="edit-instance-metadata-modal-body">
                        {
                            hasDefaultMetadata &&
                            (<ECPAlert
                                severity="info"
                                variant="outlined"
                                title="System-Managed Metadata Applied"
                                message="Metadata added automatically during instance creation is managed by the platform and cannot be edited, or removed."
                                showCloseButton={false}
                                className="default-alert-message"
                            />)
                        }

                        <ECPMetadataSelection
                            isShowBulkUpload={true}
                            metadataList={metaDataVal}
                            onMetadataSelect={onMetadataSelect}
                            baremetalCreation={hasDefaultMetadata}
                            instance={true}
                            immutableKeyMessage="Cannot be udpated"
                            onAttemptedDefaultKeyModification={handleAttemptedDefaultKeyModification}
                        //   showDeleteButton={true}
                        // showAddButton={true}
                        />
                        {metaDataErrorMsg &&
                            <ECPTypography variant="subtitle1" color="error" sx={{ padding: "2px 0px" }}>
                                {metaDataErrorMsg}
                            </ECPTypography>}
                    </ECPBox>
                }
                actions={
                    <ECPBox
                        display="flex"
                        gap="8px"
                        justifyContent="end"
                        padding="0 16px 10px"
                    >
                        <ECPButton
                            onClick={handleCancel}
                            label={Utils.translate("common.cancel") || "CANCEL"}
                            variant="outlined"
                            className="edit-instance-metadata-cancel-btn"
                            sx={{width:"auto"}}
                        />
                        <ECPButton
                            onClick={handleSave}
                            label={Utils.translate("common.update") || "UPDATE"}
                            className="edit-instance-metadata-update-btn"
                            // disabled={!isMetaDataChange}
                            disabled={!isMetaDataChange || !!metaDataErrorMsg}
                            sx={{width:"auto"}}
                        />
                    </ECPBox>
                }
            />
        </>
    );
};

export default EditInstanceMetaDataModal;