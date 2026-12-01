import {
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPTypography,
    ECPSelect,
    ECPBackdrop,
    type SelectOption,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./revert-share-modal.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useState } from "react";
import type { RootState } from "../../../common/Types/commonTypes";
import { fetchShareRevertSnapshotList, revertShare } from "../../../../slices/shares-action-slice";

export interface RevertShareModalProps {
    isOpen: boolean;
    handleModalClose: () => void;
    shareId: string;
    showAlert: (message: any, type: any) => void;
    doRefresh: () => void;
}

interface RevertInputType {
    snapshot_id?: string;
}

const RevertShareModal: React.FC<RevertShareModalProps> = (props) => {
    const { isOpen, handleModalClose, shareId, showAlert, doRefresh } = props;
    const [revertInput, setRevertInput] = useState<RevertInputType>({
        snapshot_id: "",
    });

    const [snapshotOptions, setSnapshotOptions] = useState<SelectOption[]>([]);
    const [loadingOperation, setLoadingOperation] = useState('');

    const dispatch = useDispatch();

    // Selectors for snapshots
    const snapshotsData = useSelector(
        (state: RootState) => state.sharesActionReducer?.snapshotsItems
    );
    const snapshotsStatus = useSelector(
        (state: RootState) => state.sharesActionReducer?.snapshotsStatus
    );


    // Selector for revert share status
    const revertShareData = useSelector(
        (state: RootState) => state.sharesActionReducer
    );

    // Fetch snapshots when modal opens
    useEffect(() => {
        if (isOpen && snapshotsStatus === 'idle' && shareId) {
            dispatch(fetchShareRevertSnapshotList(shareId));
        }
    }, [isOpen, snapshotsStatus, dispatch, shareId]);

    // Populate snapshot options when data is available
useEffect(() => {
    if (snapshotsStatus === 'succeeded' && snapshotsData) {
        const snapshots = snapshotsData.data || snapshotsData;
        
        const sortedSnapshots = [...snapshots].sort((a, b) => {
          
            const dateA = new Date(a.created_at);
            const dateB = new Date(b.created_at);
            
            return dateB.getTime() - dateA.getTime();
        });
        
        const options = sortedSnapshots.map((snapshot: any) => ({
            label: snapshot.name,
            value: snapshot.id,
        }));
        
        setSnapshotOptions(options);
    }
}, [snapshotsStatus, snapshotsData]);
    // Loading status calculation
    const loadingStatus = snapshotsStatus === 'loading' ||
        revertShareData?.revertShareStatus === 'loading' ||
        loadingOperation !== '';


    useEffect(() => {
        try {
            if (revertShareData?.revertShareStatus === 'succeeded') {
                showAlert(revertShareData?.revertShareItems?.status?.message || 'Share reverted successfully', 'success');
                setTimeout(() => {
                    doRefresh()
                }, 500);
                setLoadingOperation('');
            } else if (revertShareData?.revertShareStatus === 'failed' || revertShareData?.revertShareError?.status?.code === 400) {
                showAlert(revertShareData?.revertShareError?.status?.message || 'Error in reverted share', 'error');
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
    }, [revertShareData?.revertShareStatus, dispatch]);

    const handleSave = async () => {
        const revertData = {
            shareId: shareId,
            revertPayload: {
                snapshot_id: revertInput.snapshot_id,
            },
        };
        if (!revertData.shareId || !revertInput.snapshot_id) return;

        setLoadingOperation('Working...');

        try {
            await dispatch(revertShare(revertData)).unwrap();
        } catch (err: any) {
            showAlert(
                err?.status?.code
                    ? `${err?.status?.code} : ${err?.error?.details}`
                    : "Unable to revert share",
                "error"
            );
        } finally {
            setLoadingOperation('');
            handleModalClose();
        }
    };

    const handleCancel = () => {
        handleModalClose();
    };

    useEffect(() => {
        if (shareId) {
            setRevertInput({
                snapshot_id: "",
            });
        }
    }, [shareId]);

    // if (revertShareData?.revertShareStatus === "loading") return null;

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={loadingStatus}
            />
            <ECPDialog
                open={isOpen}
                title="Revert share to a snapshot"
                className="revert-share-container"
                body={
                    <ECPBox className="revert-share-input-wrap">
                        <ECPSelect
                            className="text-field-width revert-margin"
                            variant="outlined"
                            options={snapshotOptions}
                            label="Snapshot"
                            value={revertInput?.snapshot_id ?? ""}
                            required
                            displayEmpty
                            fullWidth
                            size="small"
                            onChange={(e) => {
                                setRevertInput((prev) => ({ ...prev, snapshot_id: e.target.value as string }));
                            }}
                        />
                        <ECPTypography
                            variant="body1"
                            color="text.secondary"
                            className="text-type"
                            mb="16px"
                        >
                            From here you can revert the share to its latest snapshot.
                        </ECPTypography>
                    </ECPBox>
                }
                actions={
                    <ECPBox className="button-wrap">
                        <ECPButton
                            onClick={handleCancel}
                            className="cancel-btn"
                            label={Utils.translate("common.cancel").toUpperCase()}
                            variant="outlined"
                        />
                        <ECPButton
                            label="REVERT"
                            onClick={handleSave}
                            className={`save-btn ${!revertInput?.snapshot_id && 'disabled'}`}
                            disabled={!revertInput?.snapshot_id}
                        />
                    </ECPBox>
                }
            />
        </>
    );
};

export default RevertShareModal;