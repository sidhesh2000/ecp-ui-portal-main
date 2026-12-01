import {
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPTextField,
    ECPTypography,
    ECPBackdrop,
} from "ecp-design-system";

import "./edit-instance-modal.scss";
import { useEffect, useMemo, useState } from "react";
import { executeInstanceAction } from "../../../../slices/instance-action-slice";
import { resetInstanceList } from "../../../../slices/compute-list-slice";
import { useDispatch, useSelector } from "ecp-store/AppProvider";

export interface EditInstanceModalProps {
    isOpen: boolean;
    handleModalClose: () => void;
    instanceId?: string;
    /** Seeded value shown in the screenshot (e.g., "Test-Share-Snap") */
    instanceName?: string;
    /** Optional: existing description if you have it */
    instanceDescription?: string;
    isInstanceType: string;
    showAlert: (message: any, type: any) => void;
    doRefresh: () => void;
}

interface EditInstanceForm {
    name: string;
    description: string;
}

const EditInstanceModal: React.FC<EditInstanceModalProps> = (props) => {
    const {
        isOpen,
        handleModalClose,
        instanceId,
        instanceName,
        instanceDescription,
        isInstanceType,
        showAlert,
        doRefresh,
    } = props;

    const dispatch = useDispatch();

    const instanceActionStore = useSelector(
        (state: any) => state.instanceActionReducer
    );

    const [form, setForm] = useState<EditInstanceForm>({
        // name: instanceName?.replace(/-baremetal$/i, '') ?? "",
        name: instanceName ?? "",
        description: instanceDescription ?? "",
    });

    const [initial, setInitial] = useState<EditInstanceForm>({
        // name: instanceName?.replace(/-baremetal$/i, '') ?? "",
        name: instanceName ?? "",
        description: instanceDescription ?? "",
    });

    const [nameError, setNameError] = useState<boolean>(false);
    const [loadingOperation, setLoadingOperation] = useState<string>("");

    // Seed/reset values when modal opens/closes
    useEffect(() => {
        if (isOpen) {
            // const cleanedName = instanceName?.replace(/-baremetal$/i, '') ?? "";
            const cleanedName = instanceName ?? "";
            const seeded = {
                name: cleanedName,
                description: instanceDescription ?? "",
            };
            setForm(seeded);
            setInitial(seeded);
            setNameError(false);
        }
    }, [isOpen, instanceName, instanceDescription]);

    // Handle execute status changes
    useEffect(() => {
        if (instanceActionStore?.executeStatus === 'succeeded' && loadingOperation) {
            setLoadingOperation('');
            showAlert(`Instance ${instanceName || instanceId} edit successfully`, "success");
            // Reset instances list before navigating back
            dispatch(resetInstanceList());
            doRefresh();
            handleCancel();
        } else if (instanceActionStore?.executeStatus === 'failed' && loadingOperation) {
            setLoadingOperation('');
            const errorMessage = typeof instanceActionStore?.executeError === 'string'
                ? instanceActionStore?.executeError
                : instanceActionStore?.executeError?.message ||
                instanceActionStore?.executeError?.error?.message ||
                instanceActionStore?.executeError?.data?.message ||
                "Failed to edit instance";
            showAlert(errorMessage, "error");
        }
    }, [instanceActionStore?.executeStatus, instanceActionStore?.executeError, loadingOperation]);

    const isNameValid = useMemo(() => form.name.trim().length > 0, [form.name]);
    const isDirty = useMemo(
        () =>
            form.name.trim() !== (initial.name ?? "").trim() ||
            (form.description ?? "") !== (initial.description ?? ""),
        [form, initial]
    );

    const disabledUpdate = !isNameValid || !isDirty || !!loadingOperation || nameError;

    const handleChange =
        (key: keyof EditInstanceForm) =>
            (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                const inputValue = event.target.value;

                if (key === 'name') {
                    // Validation: prevent 'metal' in VM names, allow in baremetal
                    const isMetal = inputValue.toLowerCase().includes('metal') && isInstanceType !== 'baremetal';

                    if (inputValue === '') {
                        setNameError(true);
                    } else if (isMetal) {
                        setNameError(true);
                    } else {
                        setNameError(false);
                    }
                }

                setForm((prev) => ({ ...prev, [key]: inputValue }));
            };

    const handleCancel = () => {
        // Reset to initial and close
        setForm(initial);
        handleModalClose();
    };

    const handleUpdate = async () => {
        if (!instanceId) {
            showAlert("Instance ID is required", "warning");
            return;
        }
        if (!isNameValid) {
            showAlert("Instance Name is required", "warning");
            return;
        }

        try {
            setLoadingOperation("Updating instance...");
            let updateName = form.name.trim();
            // Add -baremetal suffix for baremetal instances
            // if (isInstanceType === 'baremetal' && !updateName.toLowerCase().endsWith('-baremetal')) {
            //     updateName = updateName + '-baremetal';
            // }
            const payload = {
                "action": "edit_instance",
                name: updateName,
                description: form.description,
            };
            await dispatch(executeInstanceAction({
                serverId: instanceId,
                actionData: payload
            })).unwrap();
            // Reset instances list before navigating back
            dispatch(resetInstanceList());
            doRefresh();
            handleCancel();
            // setLoadingOperation('Updating instance...');

        } catch (error: any) {
            const errorMessage =
                typeof error === "string"
                    ? error
                    : error?.message ??
                    error?.details ??
                    error?.data?.message ??
                    "Failed to update instance";
            showAlert(errorMessage, "error");
        } finally {
            setLoadingOperation("");
        }
    };

    // Optional UX: submit on Enter when valid
    const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
        if (e.key === "Enter" && !disabledUpdate) {
            e.preventDefault();
            handleUpdate();
        }
    };

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || "Loading..."}
                open={loadingOperation !== ""}
            />

            <ECPDialog
                open={isOpen}
                title={`Edit ${isInstanceType === 'baremetal' ? 'Baremetal' : 'Instance'}`}
                className="edit-instance-modal-container"
                body={
                    <ECPBox
                        className="edit-instance-modal-input-wrap"
                        onKeyDown={handleKeyDown}
                    >
                        <ECPTypography
                            variant="body1"
                            color="text.secondary"
                            className="text-type"
                            mb="16px"
                        >
                            {`Edit the ${isInstanceType === 'baremetal' ? 'Baremetal' : ' Instance '} Details`}

                        </ECPTypography>

                        <ECPTextField
                            label="Instance Name"
                            value={form.name}
                            onChange={handleChange("name")}
                            fullWidth
                            required
                            //  innerText={` ${isInstanceType === 'baremetal' ? '-baremetal' : ''} `}
                            placeholder={`Enter ${isInstanceType === 'baremetal' ? 'baremetal' : 'instance'} name`}
                            variant="outlined"
                            error={nameError && form.name.length > 0}
                            helperText={nameError && form.name.length > 0 ?
                                (form.name === ''
                                    ? "This field is required"
                                    // : form.name.toLowerCase().includes('metal') && isInstanceType !== 'baremetal'
                                    //     ? "VM instance names cannot contain 'metal'"
                                    : ""
                                )
                                : ""}
                        // slotProps={{
                        //     input: {
                        //         endAdornment: isInstanceType === 'baremetal' ? (
                        //             <div style={{
                        //                 color: '#666',
                        //                 fontSize: '14px',
                        //                 marginRight: '8px'
                        //             }}>
                        //                 -Baremetal
                        //             </div>
                        //         ) : null
                        //     }
                        // }}
                        // disabled={true}
                        />

                        <ECPTextField
                            label="Description"
                            value={form.description}
                            onChange={handleChange("description")}
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Enter description"
                            variant="outlined"
                        />
                    </ECPBox>
                }
                actions={
                    <ECPBox className="button-wrap">
                        <ECPButton
                            onClick={handleCancel}
                            className="cancel-btn"
                            label="CANCEL"
                            variant="outlined"
                            sx={{width:"auto"}}
                        />
                        <ECPButton
                            label="UPDATE"
                            onClick={handleUpdate}
                            className="update-btn"
                            disabled={disabledUpdate}
                            sx={{width:"auto"}}
                        />
                    </ECPBox>
                }
            />
        </>
    );
};

export default EditInstanceModal;
