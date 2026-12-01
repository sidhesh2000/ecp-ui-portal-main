import React, { useState, useEffect } from "react";
import {
    ECPBackdrop,
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPGrid,
    ECPTextField,
    ECPTypography,
    ECPBarChart, ECPPaper
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { Utils } from "ecp-utils-lib";
import "./create-share-snapshot-modal.scss";
import { createShareSnapshot } from "../../../../slices/shares-action-slice";
import type { RootState } from "../../../common/Types/commonTypes";

export interface CreateShareSnapshotModalProps {
    isOpen: boolean;
    selectedShare: any;
    closeModal: () => void;
    handleRefresh: () => void;
    showAlert: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

const CreateShareSnapshotModal: React.FC<CreateShareSnapshotModalProps> = ({
    isOpen,
    selectedShare,
    closeModal,
    handleRefresh,
    showAlert,
}) => {
    const dispatch = useDispatch();
    const [snapshotData, setSnapshotData] = useState({
        name: "",
        description: "",
    });
    const [loadingOperation, setLoadingOperation] = useState<string>("");

    const createSnapshotStatus = useSelector(
        (state: RootState) => state.sharesActionReducer?.createSnapshotStatus || "idle"
    );

    // Loading status calculation
    const loadingStatus = createSnapshotStatus === 'loading' || loadingOperation !== '';

    useEffect(() => {
        if (isOpen) {
            // Reset form when modal opens
            setSnapshotData({
                name: "",
                description: "",
            });
        }
    }, [isOpen]);

    const handleCreate = async () => {
        if (!selectedShare?.share_id || !snapshotData.name) {
            showAlert("Snapshot name is required", "error");
            return;
        }

        setLoadingOperation("Working...");

        try {
            const createData = {
                shareId: selectedShare?.share_id,
                snapshotPayload: {
                    name: snapshotData?.name,
                    description: snapshotData?.description,
                },
            };

            await dispatch(createShareSnapshot(createData)).unwrap();
            handleRefresh();
            showAlert(`Snapshot '${snapshotData.name}' created successfully`, "success");
            closeModal();
            setLoadingOperation("");
        } catch (err: any) {
            showAlert(
                err?.status?.code
                    ? `${err?.status?.code} : ${err?.error?.details}`
                    : "Unable to create snapshot",
                "error"
            );
            closeModal();
            setLoadingOperation("");
        } finally {
            closeModal();
            setLoadingOperation("");
        }
    };

    const handleCancel = () => {
        setSnapshotData({
            name: "",
            description: "",
        });
        closeModal();
    };

    const handleInputChange = (field: string, value: string) => {
        setSnapshotData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || "Loading..."}
                open={loadingStatus}
            />

            <ECPDialog
                open={isOpen}
                title="Create Share Snapshot"
                onClose={closeModal}
                className="create-snapshot-popup"
                body={
                    <ECPGrid container spacing={2}>
                        <ECPGrid size={12}>
                            <ECPTypography variant="body2" className="top-text">
                                {Utils.translate("storage.shareSnapshot.subTitle")}
                            </ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPPaper elevation={1} className="graph-card">
                                <ECPTypography variant="h3" className="share-graph-title"
                                >
                                    Snapshot Limit
                                </ECPTypography>
                                <ECPBarChart
                                    labelRight={`56 GB of 1000 GB Used`}
                                    leftTitle={Utils.translate("storage.shareSnapshot.graphTitleOne")}
                                    value1={56}
                                    value2={1000}
                                    height={50}
                                    graphMargin={{ top: 0, right: 0, left: -43, bottom: -20 }}
                                />
                                <ECPBarChart
                                    labelRight={`6 of 50 Used`}
                                    leftTitle={Utils.translate("storage.shareSnapshot.graphTitleTwo")}
                                    value1={6}
                                    value2={50}
                                    height={50}
                                    graphMargin={{ top: 0, right: 0, left: -43, bottom: -20 }}
                                />
                            </ECPPaper>
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPTextField
                                variant="outlined"
                                label={`${Utils.translate("storage.shareSnapshot.snapshotName")}`}
                                ishelpertext={true}
                                fullWidth
                                size="small"
                                value={snapshotData.name}
                                onChange={(e: any) => handleInputChange("name", e.target.value)}
                                required
                            />
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPTextField
                                variant="outlined"
                                label={Utils.translate("storage.shareSnapshot.description")}
                                ishelpertext={false}
                                fullWidth
                                size="small"
                                value={snapshotData.description}
                                onChange={(e: any) => handleInputChange("description", e.target.value)}
                                multiline
                                rows={3}
                            />
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPBox className="button-container">
                                <ECPButton
                                    variant="outlined"
                                    label={Utils.translate("storage.shareSnapshot.cancelBtn")}
                                    className="cancelBtn"
                                    onClick={handleCancel}
                                    sx={{width:"auto"}}
                                />
                                <ECPButton
                                    onClick={handleCreate}
                                    className="extendBtn"
                                    label="CREATE SHARE SNAPSHOT"
                                     sx={{
                                        width:"auto",
                                    lineHeight:1.3,
                                    }}
                                    disabled={!snapshotData.name.trim()}
                                />
                            </ECPBox>
                        </ECPGrid>
                    </ECPGrid>
                }
            />
        </>
    );
};

export default CreateShareSnapshotModal;