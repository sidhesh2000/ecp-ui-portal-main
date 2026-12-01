import {
    ECPBox,
    ECPButton,
    ECPGrid,
    ECPSelect,
    ECPTextField,
    type SelectOption,
} from "ecp-design-system";
import "./add-manage-rules-form.scss";
import { useState } from "react";

interface AddManageRulesFormProps {
    mode: 'create' | 'edit';
    shareData: any;
    setShareData: (data: any) => void;
    onCreate: () => void;
    onCancel: () => void;
    onHelp: () => void;
    isDisable?: boolean;
}
const AddManageRulesForm = ({
    shareData,
    setShareData,
    onCreate,
    onCancel,
    isDisable = false,
}: AddManageRulesFormProps) => {

    const [errors, setErrors] = useState<any>({});
    const accessTypeOptions: SelectOption[] = [
        {
            label: 'IP',
            value: 'ip'
        },
        {
            label: 'User',
            value: 'user'
        },
        {
            label: 'Certificate',
            value: 'cert'
        },
        {
            label: 'Ceph X',
            value: 'cephx'
        }
    ];

    const accessLevelOptions: SelectOption[] = [
        {
            label: 'Read Only',
            value: 'ro'
        },
        {
            label: 'Read Write',
            value: 'rw'
        }
    ];


    // Function to check if all required fields are filled
    const isFormValid = () => {
        if (!shareData?.access_to || !shareData?.access_to?.trim()) return false;
        if (!shareData?.access_type) return false;
        if (!shareData?.access_level) return false;
        return true;
    };

    const validateFormFields = () => {
        const newErrors: any = {};
        if (!shareData?.access_type) newErrors.access_type = 'Access type is required';
        if (!shareData?.access_level) newErrors.access_level = 'Access type is required';
        if (!shareData?.access_to) newErrors.access_to = 'Access type is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateFormFields() && isFormValid()) {
            onCreate();
        }
    }

return (
    <>
        <ECPGrid container spacing={2}>
            <ECPGrid size={12}>
                <ECPGrid size={12}>
                    <ECPBox>
                        <div className="policy-rule-description">Add Policy Rule To Share, 'Ip' Rule Represents IPv4 Or IPv6 Address, 'User' Rule Represents Username Or Usergroup.</div>
                    </ECPBox>
                </ECPGrid>

                <ECPGrid className="mainContainer" size={12}>
                    <ECPGrid container spacing={2} alignItems="center">
                        <ECPGrid size={3}>
                            <ECPSelect
                                className="text-field-width"
                                options={accessTypeOptions}
                                label="Access Type"
                                value={shareData?.access_type}
                                required
                                displayEmpty
                                fullWidth
                                size="small"
                                onChange={(e) => {
                                    setShareData((prev: any) => ({ ...prev, access_type: e.target.value }))
                                    setErrors((prev: any) => ({ ...prev, access_type: null }));
                                }}
                                error={!!errors.access_type}
                            />
                        </ECPGrid>
                        <ECPGrid size={3}>
                            <ECPSelect
                                className="text-field-width"
                                options={accessLevelOptions}
                                label="Access Level"
                                value={shareData?.access_level}
                                required
                                displayEmpty
                                fullWidth
                                size="small"
                                onChange={(e) => {
                                    setShareData((prev: any) => ({ ...prev, access_level: e.target.value }))
                                    setErrors((prev: any) => ({ ...prev, access_level: null }));
                                }}
                                error={!!errors.access_level}
                            />
                        </ECPGrid>
                        <ECPGrid size={3}>
                            <ECPTextField
                                className="text-field-width"
                                id="access_to"
                                label="Access To"
                                value={shareData?.access_to || ''}
                                size="small"
                                variant='outlined'
                                ishelpertext={false}
                                onChange={(e) => {
                                    setShareData((prev: any) => ({ ...prev, access_to: e.target.value }))
                                    setErrors((prev: any) => ({ ...prev, access_to: null }));
                                }}
                                error={!!errors.access_to}
                                required
                            />
                        </ECPGrid>

                        {/* Buttons stay in the same row as the fields */}
                        <ECPGrid style={{marginTop:"-2rem"}} size={3}>
                            <ECPBox
                                className="create-share-form-buttons"
                                sx={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-start' }}
                            >
                                <ECPButton
                                    variant="contained"
                                    label="Create"
                                    onClick={handleSubmit}
                                    disabled={!isFormValid() || isDisable}
                                    className={`submit-btn ${(!isFormValid() || isDisable) ? 'disabled' : 'enabled'}`}
                                />
                                <ECPButton
                                    variant="outlined"
                                    label="Cancel"
                                    className="cancel-btn"
                                    onClick={onCancel}
                                    disabled={isDisable}
                                />
                            </ECPBox>
                        </ECPGrid>
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>
        </ECPGrid>
    </>
);
};

export default AddManageRulesForm;