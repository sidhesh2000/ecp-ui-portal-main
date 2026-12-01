import {
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPSelect,
    ECPTextField,
    ECPTypography,
    ECPBackdrop,
    type SelectOption,
} from "ecp-design-system";
import "./rebuild-instance-modal.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useState } from "react";
import { executeInstanceAction } from "../../../../slices/instance-action-slice";
import api from "ecp-store/api";

export interface RebuildInstanceModalProps {
    isOpen: boolean;
    handleModalClose: () => void;
    instanceId?: string;
    instanceName?: string;
    showAlert: (message: any, type: any) => void;
    doRefresh: () => void;
}

interface RebuildInputType {
    image_id?: string;
    disk_config?: string;
    description?: string;
}

const RebuildInstanceModal: React.FC<RebuildInstanceModalProps> = (props) => {
    const { isOpen, handleModalClose, instanceId, showAlert, doRefresh } = props;

    const [rebuildInput, setRebuildInput] = useState<RebuildInputType>({
        image_id: "",
        disk_config: "MANUAL",
        description: ""
    });

    const [imageOptions, setImageOptions] = useState<SelectOption[]>([]);
    const [loadingImages, setLoadingImages] = useState<boolean>(false);
    const [loadingOperation, setLoadingOperation] = useState<string>('');
    const dispatch = useDispatch();

    const instanceActionStore = useSelector(
        (state: any) => state.instanceActionReducer
    );

    // Disk partition options
    const diskPartitionOptions: SelectOption[] = [
        { value: "AUTO", label: "Automatic" },
        { value: "MANUAL", label: "Manual" }
    ];

    // Fetch images when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchImages();
        }
    }, [isOpen]);

    // Handle execute status changes
    useEffect(() => {
        if (instanceActionStore?.executeStatus === 'succeeded' && loadingOperation) {
            setLoadingOperation('');
            // showAlert(`Instance ${instanceName || instanceId} rebuilt successfully`, "success");
            doRefresh();
            handleCancel();
        } else if (instanceActionStore?.executeStatus === 'failed' && loadingOperation) {
            setLoadingOperation('');
            const errorMessage = typeof instanceActionStore?.executeError === 'string'
                ? instanceActionStore?.executeError
                : instanceActionStore?.executeError?.message ||
                instanceActionStore?.executeError?.error?.message ||
                instanceActionStore?.executeError?.data?.message ||
                "Failed to rebuild instance";
            showAlert(errorMessage, "error");
        }
    }, [instanceActionStore?.executeStatus, instanceActionStore?.executeError, loadingOperation]);

    const fetchImages = async () => {
        try {
            setLoadingImages(true);
            const response = await api.get('/glance/images?refresh=true');

            if (response.data?.data) {
                const options = response.data.data.map((image: any) => ({
                    value: image.id,
                    label: image.name || image.id
                }));
                setImageOptions(options);
            }
        } catch (error) {
            console.error('Failed to fetch images:', error);
            showAlert("Failed to fetch image list", "error");
        } finally {
            setLoadingImages(false);
        }
    };

    const handleChange = (key: keyof RebuildInputType) => (event: any) => {
        setRebuildInput((prev) => ({
            ...prev,
            [key]: event.target.value,
        }));
    };

    const handleCancel = () => {
        setRebuildInput({
            image_id: "",
            disk_config: "MANUAL",
            description: ""
        });
        handleModalClose();
    };

    const handleRebuild = async () => {
        if (!instanceId) {
            showAlert("Instance ID is required", "warning");
            return;
        }

        if (!rebuildInput.image_id) {
            showAlert("Please select an image", "warning");
            return;
        }

        try {
            setLoadingOperation('Rebuilding instance...');

            const payload = {
                "action": "rebuild_instance",
                "image_id": rebuildInput.image_id,
                "disk_config": rebuildInput.disk_config
            };

            await dispatch(executeInstanceAction({
                serverId: instanceId,
                actionData: payload
            })).unwrap();

        } catch (error: any) {
            console.error("Failed to rebuild instance:", error);
            const errorMessage = typeof error === 'string' ? error :
                error?.message ||
                error?.details ||
                error?.data?.message ||
                "Failed to rebuild instance";
            showAlert(errorMessage, "error");
            setLoadingOperation('');
        }
    };

    if (loadingImages) {
        return <ECPBackdrop open={true} statusText="Loading images..." />;
    }

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={loadingOperation !== ''}
            />
            <ECPDialog
                open={isOpen}
                title="Rebuild Instance"
                className="rebuild-instance-modal-container"
                body={
                    <ECPBox className="rebuild-instance-modal-input-wrap">
                        <ECPTypography
                            variant="body1"
                            color="text.secondary"
                            className="text-type"
                        >
                            Select image to rebuild your instance.
                        </ECPTypography>

                        <ECPSelect
                            label="Image List"
                            value={rebuildInput?.image_id || ""}
                            onChange={handleChange("image_id")}
                            options={imageOptions.map(opt => ({
                                ...opt,
                                label: (
                                    <span className="ellipsis-option" title={typeof opt.label === 'string' ? opt.label : ''}>
                                        {opt.label}
                                    </span>
                                )
                            }))}
                            fullWidth
                            required
                            MenuProps={{
                                PaperProps: {
                                    style: {
                                        maxHeight: 240,
                                        maxWidth: 400
                                    },
                                },
                            }}
                        />

                        <ECPSelect
                            label="Disk Partition"
                            value={rebuildInput?.disk_config || "MANUAL"}
                            onChange={handleChange("disk_config")}
                            options={diskPartitionOptions}
                            fullWidth
                        />

                        <ECPTextField
                            label="Description"
                            value={rebuildInput.description || ""}
                            onChange={handleChange("description")}
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Enter description for the rebuild operation..."
                            variant="outlined"
                        />
                    </ECPBox>
                }
                actions={
                    <ECPBox className="button-wrap">
                        <ECPButton
                            onClick={handleCancel}
                           // className="cancel-btn"
                            label="CANCEL"
                            variant="outlined"
                            sx={{width:"auto"}}
                        />
                        <ECPButton
                            label="REBUILD INSTANCE"
                            onClick={handleRebuild}
                           // className="rebuild-btn"
                            disabled={!rebuildInput?.image_id}
                            sx={{width:"auto"}}
                        />
                    </ECPBox>
                }
            />
        </>
    );
};

export default RebuildInstanceModal;