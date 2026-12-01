import {
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPAutocomplete,
    ECPTypography,
    ECPBackdrop,
    ECPAlert,
} from "ecp-design-system";
import "./edit-security-group-modal.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useState } from "react";
import { executeInstanceAction } from "../../../../slices/instance-action-slice";
import api from "ecp-store/api";

export interface EditSecurityGroupModalProps {
    isOpen: boolean;
    handleModalClose: () => void;
    instanceId?: string;
    instanceName?: string;
    portId?: string;
    currentSecurityGroups?: string[];
    doRefresh?: () => void;
    onAlert?: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

interface SecurityGroupInputType {
    security_groups?: string[];
    selectedOptions?: any[];
}

const EditSecurityGroupModal: React.FC<EditSecurityGroupModalProps> = (props) => {
    const { isOpen, handleModalClose, instanceId, portId, currentSecurityGroups = [], onAlert } = props;

    const [securityGroupInput, setSecurityGroupInput] = useState<SecurityGroupInputType>({
        security_groups: [],
        selectedOptions: []
    });

    const [initialSecurityGroups, setInitialSecurityGroups] = useState<string[]>([]);

    const [securityGroupOptions, setSecurityGroupOptions] = useState<any[]>([]);
    const [loadingSecurityGroups, setLoadingSecurityGroups] = useState<boolean>(false);
    const [loadingOperation, setLoadingOperation] = useState<string>('');

    const dispatch = useDispatch();

    const instanceActionStore = useSelector(
        (state: any) => state.instanceActionReducer
    );

    // Show alert using parent callback
    const showAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        if (onAlert) {
            onAlert(message, type);
        }
    };

    // Fetch security groups when modal opens (only once)
    useEffect(() => {
        if (isOpen && securityGroupOptions?.length === 0) {
            fetchSecurityGroups();
        }
    }, [isOpen]);

    // Set initial security groups when current security groups change
    useEffect(() => {
        if (isOpen && currentSecurityGroups?.length > 0) {
            // If we have security group options, convert names to IDs
            if (securityGroupOptions?.length > 0) {
                const initialSelectedOptions = securityGroupOptions.filter((option: any) => {
                    const isSelected = currentSecurityGroups.includes(option.value) ||
                        currentSecurityGroups.includes(option.id) ||
                        currentSecurityGroups.includes(option.label);
                    return isSelected;
                });

                // Convert currentSecurityGroups to IDs for proper comparison later
                const initialSecurityGroupIds = initialSelectedOptions?.map(opt => opt.value);

                setInitialSecurityGroups(initialSecurityGroupIds); // Store IDs, not names
                setSecurityGroupInput(prev => ({
                    ...prev,
                    security_groups: [...initialSecurityGroupIds],
                    selectedOptions: initialSelectedOptions
                }));
            } else {
                // If no options yet, just store the current groups as-is
                setInitialSecurityGroups(currentSecurityGroups);
                setSecurityGroupInput(prev => ({
                    ...prev,
                    security_groups: [...currentSecurityGroups]
                }));
            }
        }
    }, [isOpen, currentSecurityGroups, securityGroupOptions]);

    // Handle execute status changes
    useEffect(() => {
        if (instanceActionStore?.executeStatus === 'succeeded') {
            setLoadingOperation('');
            const successMessage = instanceActionStore?.executeItem?.status?.message || "Security groups updated successfully";
            onAlert?.(successMessage, "success");
            setTimeout(() => {
                handleModalClose();
            }, 1500);

        } else if (instanceActionStore?.executeStatus === 'failed') {
            setLoadingOperation('');
            const errorMessage = instanceActionStore?.executeError?.error?.details ||
                "Failed to update security groups";
            onAlert?.(String(errorMessage), "error");
            setTimeout(() => {
                handleModalClose();
            }, 2000);
        }
    }, [instanceActionStore?.executeStatus, instanceActionStore?.executeError]);

    const fetchSecurityGroups = async () => {
        try {
            setLoadingSecurityGroups(true);
            const response = await api.get('/neutron/security-groups?refresh=true');

            if (response?.data?.data && Array.isArray(response.data.data)) {
                const formattedOptions = response.data.data.map((sg: any) => ({
                    label: sg?.name || sg?.security_group_id,
                    value: sg?.security_group_id,
                    id: sg?.security_group_id
                }));
                setSecurityGroupOptions(formattedOptions);

                // Set initial selected options based on current security groups
                const initialSelectedOptions = formattedOptions.filter((option: any) => {
                    // Match by ID, name, or label to handle different input formats
                    const isSelected = currentSecurityGroups?.includes(option.value) ||
                        currentSecurityGroups?.includes(option?.id) ||
                        currentSecurityGroups?.includes(option?.label);
                    return isSelected;
                });

                // Convert to IDs for consistent comparison
                const initialIds = initialSelectedOptions.map((opt: any) => opt.value);

                setSecurityGroupInput(prev => ({
                    ...prev,
                    selectedOptions: initialSelectedOptions,
                    security_groups: initialIds?.length > 0 ? initialIds : (currentSecurityGroups?.length > 0 ? currentSecurityGroups : [])
                }));

                // Update initialSecurityGroups to use IDs
                if (initialIds?.length > 0) {
                    setInitialSecurityGroups(initialIds);
                }
            } else {
                setSecurityGroupOptions([]);
            }
        } catch (error) {
            showAlert("Failed to load security groups", "error");
            setSecurityGroupOptions([]);
        } finally {
            setLoadingSecurityGroups(false);
        }
    };

    const handleChange = (newValue: any) => {
        const selectedValues = Array.isArray(newValue) ? newValue?.map((item: any) => {
            return item?.value;
        }).filter(val => val != null) : [];

        const newState = {
            security_groups: selectedValues,
            selectedOptions: newValue || []
        };

        setSecurityGroupInput(newState);
    };

    const handleCancel = () => {
        // Reset to initial state
        setSecurityGroupInput({
            //  security_groups: [...initialSecurityGroups],
            security_groups: [],
            selectedOptions: []
        });
        setLoadingOperation('');
        handleModalClose();
    };

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setLoadingOperation('');
            setSecurityGroupInput({
                security_groups: [],
                selectedOptions: []
            });
        }
    }, [isOpen]);

    const handleUpdateSecurityGroups = async () => {
        if (!instanceId) {
            showAlert("Instance ID is required", "warning");
            return;
        }
        if (!portId) {
            showAlert("Port ID is required", "warning");
            return;
        }
        try {
            setLoadingOperation('Updating security groups...');

            const currentSelected = securityGroupInput?.security_groups || [];
            const initial = initialSecurityGroups || [];

            // Calculate what to add and remove
            const security_group_add_ids = currentSelected?.filter(id => !initial.includes(id));
            const security_group_remove_ids = initial?.filter(id => !currentSelected.includes(id));

            const payload = {
                "action": "edit_security_groups",
                "port_id": portId,
                "security_group_add_ids": security_group_add_ids,
                "security_group_remove_ids": security_group_remove_ids
            };
            await dispatch(executeInstanceAction({
                serverId: instanceId,
                actionData: payload
            })).unwrap();
        } catch (error: any) {
            const errorMessage = typeof error === 'string' ? error :
                error?.message ||
                error?.error?.message ||
                error?.data?.message ||
                JSON.stringify(error) ||
                "Failed to update security groups";
            showAlert(String(errorMessage), "error");
            setLoadingOperation('');
        }
    };

    if (loadingSecurityGroups) {
        return <ECPBackdrop open={true} statusText="Loading security groups..." />;
    }

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={loadingOperation !== ''}
            />
            <ECPDialog
                open={isOpen}
                title="Edit Security Groups"
                className="edit-security-group-modal-container"
                body={
                    <ECPBox className="edit-security-group-modal-input-wrap">
                        <ECPTypography
                            variant="body1"
                            color="text.secondary"
                            className="text-type"
                            mb="16px"
                        >
                            Add and remove security groups to this instance from the list of available security groups.
                        </ECPTypography>

                        <ECPAlert
                            message='Warning: If you change security groups here, the change will be applied to all interfaces of the instance. If you have multiple interfaces on this instance and apply different security groups per port, use "Edit Port Security Groups" action instead.'
                            severity="warning"
                            showCloseButton={false}
                            className="create-edit-security-alert"
                            variant="outlined"
                        />

                        <ECPAutocomplete
                            multiple
                            label="Add/Remove Security Groups"
                            options={securityGroupOptions}
                            value={securityGroupInput.selectedOptions || []}
                            onChange={(_, newValue: any) => handleChange(newValue)}
                            getOptionLabel={(option: any) => option?.label || option?.name || option?.id || ''}
                            isOptionEqualToValue={(option: any, value: any) => option?.value === value?.value}
                            fullWidth
                            size="medium"
                            className="security-groups-autocomplete"
                            textFieldProps={{
                                fullWidth: true,
                                placeholder: "Select security groups...",
                            }}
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
                            label="SAVE"
                            onClick={handleUpdateSecurityGroups}
                           // className="update-btn"
                            disabled={
                                !securityGroupInput.selectedOptions?.length
                            }
                            sx={{width:"auto"}}
                        />
                    </ECPBox>
                }
            />
        </>
    );
};

export default EditSecurityGroupModal;