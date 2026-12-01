import React, { useState } from "react";
import {
    ECPBackdrop,
    ECPBarChart,
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPGrid,
    ECPPaper,
    ECPTextField,
    ECPTypography,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { Utils } from "ecp-utils-lib";
import "./extend-share-modal.scss";
import { extendShare } from "../../../../slices/shares-action-slice";
import type { RootState } from "../../../common/Types/commonTypes";

export interface ExtendShareModalProps {
    isOpen: boolean;
    extendShareName: string;
    extendSize: number;
    selectedShare: any;
    closeModal: () => void;
    handleRefresh: () => void;
    showAlert: (message: string, type: "success" | "error" | "info" | "warning") => void;
}

const ExtendShareModal: React.FC<ExtendShareModalProps> = ({
    isOpen,
    extendShareName,
    extendSize,
    selectedShare,
    closeModal,
    handleRefresh,
    showAlert,
}) => {
    const dispatch = useDispatch();
    const [newSize, setNewSize] = useState<number>(0);
    const [loadingOperation, setLoadingOperation] = useState<string>("");

    const extendShareStatus = useSelector(
        (state: RootState) => state.sharesActionReducer?.extendShareStatus || "idle"
    );
    const loadingStatus = extendShareStatus === 'loading' || loadingOperation !== '';

    const handleExtend = async () => {
        if (!selectedShare?.share_id || newSize <= extendSize) {
            showAlert("New size must be greater than current size", "error");
            return;
        }
        setLoadingOperation("Working...");
        try {
            const extendData = {
                shareId: selectedShare.share_id,
                extendPayload: {
                    new_size: newSize,
                },
            };
            await dispatch(extendShare(extendData)).unwrap();
            handleRefresh();
            setNewSize(0)
            showAlert(`${extendShareName} extended successfully`, "success");
            closeModal();
        } catch (err: any) {
            closeModal();
            showAlert(
                err?.status?.code
                    ? `${err?.status?.code} : ${err?.error?.details}`
                    : "Unable to extend share",
                "error"
            );
            setLoadingOperation("");
        } finally {
            setLoadingOperation("");
            closeModal();
        }
    };

    const handleCancel = () => {
        setNewSize(0);
        closeModal();
    };

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || "Loading..."}
                open={loadingStatus}
            />

            <ECPDialog
                open={isOpen}
                title="Extend Share"
                onClose={closeModal}
                className="extended-popup"
                body={
                    <ECPGrid container spacing={2}>
                        <ECPGrid size={12}>
                            <ECPTypography variant="body2" className="top-text">
                                {Utils.translate("storage.shareExtend.subTitle")}
                            </ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPPaper elevation={1} className="graph-card">
                                <ECPBarChart
                                    labelRight={`270 GB of 1000 GB Used`}
                                    leftTitle={Utils.translate("storage.shareExtend.graphTitle")}
                                    value1={30}
                                    value2={100}
                                    height={50}
                                    graphMargin={{ top: 0, right: 0, left: -43, bottom: -20 }}
                                />
                            </ECPPaper>
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPTextField
                                variant="outlined"
                                label={Utils.translate("storage.shareExtend.shareName")}
                                ishelpertext={false}
                                fullWidth
                                size="small"
                                disabled
                                value={extendShareName}
                            />
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPTextField
                                variant="outlined"
                                label={Utils.translate("storage.shareExtend.currentSize")}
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
                                label={`${Utils.translate("storage.shareExtend.newSize")}*`}
                                ishelpertext={false}
                                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                    if (e.key === '-') {
                                    e.preventDefault();
                                    }
                                }}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    if (value === '' || Number(value) >= 1) {
                                        setNewSize(value === '' ? 0 : Number(value));
                                    }
                                }}
                                value={newSize === 0 ? "" : newSize}
                                size="small"
                                fullWidth
                                InputProps={{ inputProps: { min: 1 } }}
                            />
                        </ECPGrid>
                        <ECPGrid size={12}>
                            <ECPBox className="button-container">
                                <ECPButton
                                    variant="outlined"
                                    label={Utils.translate("storage.shareExtend.cancelBtn")}
                                    className="cancelBtn"
                                    onClick={handleCancel}
                                    sx={{width:"auto"}}
                                />
                                <ECPButton
                                    onClick={handleExtend}
                                    className="extendBtn"
                                    label="EXTEND"
                                    disabled={newSize === extendSize}
                                    variant="contained"
                                    sx={{width:"auto"}}
                                />
                            </ECPBox>
                        </ECPGrid>
                    </ECPGrid>
                }
            />
        </>
    );
};

export default ExtendShareModal;