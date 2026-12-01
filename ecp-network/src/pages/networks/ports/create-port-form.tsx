import { ECPGrid, ECPBox, ECPButton, ECPTextField, ECPSelect, ECPMuiIcon, type SelectOption, ECPCheckbox, ECPAccordian as ECPAccordion, ECPTypography, ECPAutocomplete } from 'ecp-design-system'
import { useState } from 'react';
import './ports-list.scss';
import { useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
interface CreatePortFormProps {
    mode: 'create' | 'edit';
    portData: any;
    setPortData: (data: any) => void;
    onCreate: () => void;
    onCancel: () => void;
    onHelp: () => void;
    securityGroupsData: any[];
    subnetsListData: any[];
    existingPortsData?: any[]; // Add existing ports data for duplicate validation in create mode
    readOnly?: boolean;
    expand?: boolean;
    setExpand?: (value: boolean | ((prev: boolean) => boolean)) => void;
}

const CreatePortForm = ({
    mode,
    portData,
    setPortData,
    onCreate,
    onCancel,
    onHelp,
    securityGroupsData,
    subnetsListData,
    existingPortsData = [],
    readOnly = false,
    expand,
    setExpand
}: CreatePortFormProps) => {
    // State for form validation errors
    const [errors, setErrors] = useState<any>({});

    const accordionTitle = mode === 'edit' ? 'Edit Port' : 'Create Port';
    const buttonLabel = mode === 'edit' ? 'Update' : 'Create';

    type RootState = ReturnType<typeof store.getState>;
    //permission-checklist
    const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
    const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;

    const IsFixedIpAllowed = permissionList?.allowed_rules?.includes("create_port:fixed_ips"); //
    const IsPortSecurityOptionEnabled = permissionList?.allowed_rules?.includes("create_port:port_security_enabled"); //
    const IsMACOptionAllowed = permissionList?.allowed_rules?.includes("create_port:mac_address"); //

    const ipModedata: SelectOption[] = [
        {
            label: "Unspecified",
            value: 'unspecified'
        },
        {
            label: "Subnet",
            value: 'subnet'
        },
        ...IsFixedIpAllowed ? [
            {
                label: "Fixed IP Addres",
                value: 'fixed'
            },
        ] : []

    ];

    // MAC address validation function
    const validateMacAddress = (mac: string): string | null => {
        if (!mac || mac.trim() === '') {
            return null; // MAC address is optional
        }

        // MAC address regex patterns - supports multiple formats:
        // xx:xx:xx:xx:xx:xx, xx-xx-xx-xx-xx-xx, xxxxxxxxxxxx
        const macPatterns = [
            /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/, // xx:xx:xx:xx:xx:xx or xx-xx-xx-xx-xx-xx
            /^[0-9A-Fa-f]{12}$/, // xxxxxxxxxxxx (12 hex digits)
            /^([0-9A-Fa-f]{4}\.){2}([0-9A-Fa-f]{4})$/ // xxxx.xxxx.xxxx (Cisco format)
        ];
        const isValidFormat = macPatterns.some(pattern => pattern.test(mac.trim()));
        if (!isValidFormat) {
            return 'Invalid MAC address format. Use: xx:xx:xx:xx:xx:xx, xx-xx-xx-xx-xx-xx, or xxxxxxxxxxxx';
        }
        return null;
    };

    const validateName = (name: string): string | null => {
        if (!name || name.trim() === '') {
            return 'Name is required';
        }
        return null;
    };

    // Function to check if IP is within CIDR range
    const isIpInCidr = (ip: string, cidr: string): boolean => {
        try {
            const [network, prefixLength] = cidr.split('/');
            const prefix = parseInt(prefixLength, 10);

            // Convert IP addresses to 32-bit integers
            const ipToInt = (ipAddr: string): number => {
                return ipAddr.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
            };

            const ipInt = ipToInt(ip);
            const networkInt = ipToInt(network);

            // Create subnet mask
            const mask = (0xFFFFFFFF << (32 - prefix)) >>> 0;

            // Check if IP is in the same network
            return (ipInt & mask) === (networkInt & mask);
        } catch (error) {
            return false;
        }
    };

    // Get existing IP addresses from ports data (only for create mode)
    const getExistingIpAddresses = (): string[] => {
        if (mode !== 'create') return []; // Only check duplicates in create mode

        const existingIps: string[] = [];
        existingPortsData.forEach((port: any) => {
            // Check fixed_ips array
            if (port.fixed_ips && Array.isArray(port.fixed_ips)) {
                port.fixed_ips.forEach((fixedIp: any) => {
                    if (fixedIp.ip_address) {
                        existingIps.push(fixedIp.ip_address);
                    }
                });
            }
            // Also check if fixed_ips is a string (some APIs return it as string)
            else if (typeof port.fixed_ips === 'string' && port.fixed_ips.trim() !== '') {
                existingIps.push(port.fixed_ips);
            }
        });
        return existingIps.filter(ip => ip && ip.trim() !== '' && ip !== '-');
    };

    // Check if IP already exists in ports (only for create mode)
    const isDuplicateIpAddress = (ip: string): boolean => {
        if (mode !== 'create') return false; // Only check duplicates in create mode
        if (!ip || ip.trim() === '') return false;

        const trimmedIp = ip.trim();
        const existingIps = getExistingIpAddresses();

        return existingIps.some(existingIp =>
            existingIp.toLowerCase() === trimmedIp.toLowerCase()
        );
    };

    // Function to get available IP ranges from subnets
    const getAvailableIpRanges = (): string[] => {
        return subnetsListData
            .map((subnet: any) => subnet.network_address)
            .filter((networkAddress: string) => networkAddress && networkAddress.includes('/'));
    };

    // IP address validation function
    const validateIpAddress = (ip: string): string | null => {
        if (!ip || ip.trim() === '') {
            return 'IP address is required for fixed IP mode';
        }

        const trimmedIp = ip.trim();

        // Check for duplicates first (only in create mode)
        if (mode === 'create' && isDuplicateIpAddress(trimmedIp)) {
            return `This IP address already exists in another port.`;
        }

        // IPv4 address regex pattern
        const ipv4Pattern = /^((25[0-5]|(2[0-4]|1\d|[1-9]|)\d)\.?\b){4}$/;
        // IPv6 address regex pattern (simplified)
        const ipv6Pattern = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$/;

        // Check if it's a valid IPv4 or IPv6 address
        if (!ipv4Pattern.test(trimmedIp) && !ipv6Pattern.test(trimmedIp)) {
            return 'Invalid IP address format. Use valid IPv4 (e.g., 192.168.1.1) or IPv6 format';
        }
        // Additional IPv4 validation - check if octets are in valid range
        if (ipv4Pattern.test(trimmedIp)) {
            const octets = trimmedIp.split('.');
            for (let octet of octets) {
                const num = parseInt(octet, 10);
                if (num < 0 || num > 255) {
                    return 'Invalid IPv4 address. Each octet must be between 0 and 255';
                }
            }

            // Check if IP is within any subnet range (only for IPv4)
            const availableRanges = getAvailableIpRanges();
            if (availableRanges.length > 0) {
                const isInRange = availableRanges.some(range => isIpInCidr(trimmedIp, range));
                if (!isInRange) {
                    const rangeList = availableRanges.join(', ');
                    return `IP address must be within one of the available subnet ranges: ${rangeList}`;
                }
            }
        }

        return null;
    };

    // Function to check if all required fields are filled
    const isFormValid = () => {
        // Name is required
        if (!portData?.name?.trim()) return false;
        if (!portData?.ip_mode) return false;

        // If IP mode is subnet, subnet_id is required
        if (portData?.ip_mode === 'subnet' && !portData?.subnet_id) return false;

        // If IP mode is fixed, fixed_ip is required
        if (portData?.ip_mode === 'fixed' && !portData?.fixed_ip?.trim()) return false;

        // If port security is enabled, at least one security group is required
        if (portData?.port_security_enabled &&
            (!portData?.security_groups || portData?.security_groups.length === 0)) {
            return false;
        }

        // Validate MAC address format if provided
        if (portData?.mac_address) {
            const macError = validateMacAddress(portData.mac_address);
            if (macError) return false;
        }

        // Validate IP address format if in fixed IP mode
        if (portData?.ip_mode === 'fixed' && portData?.fixed_ip) {
            const ipError = validateIpAddress(portData.fixed_ip);
            if (ipError) return false;
        }

        return true;
    };

    const validateForm = () => {
        const newErrors: any = {};

        // Validate name
        const nameError = validateName(portData?.name || '');
        if (nameError) newErrors.name = nameError;

        // Validate MAC address if provided
        if (portData?.mac_address) {
            const macError = validateMacAddress(portData.mac_address);
            if (macError) newErrors.mac_address = macError;
        }

        // Validate IP address if in fixed IP mode
        if (portData?.ip_mode === 'fixed' && portData?.fixed_ip) {
            const ipError = validateIpAddress(portData.fixed_ip);
            if (ipError) newErrors.fixed_ip = ipError;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (isFormValid() && validateForm()) {
            onCreate();
        }
    };
    return (
        <>
            <ECPGrid size={12} className="create-port-accordion-container">
                <ECPAccordion
                    title={accordionTitle}
                    leftIcon={mode === 'edit' ? 'edit' : 'add'}
                    expanded={expand ?? false}
                    handleExpand={() => setExpand && setExpand((prev: boolean) => !prev)}
                // elevation={7}
                >
                    <ECPGrid container spacing={2} className='form-section' sx={{ padding: '16px 8px 8px' }}>
                        <ECPGrid size={12} className="create-port-form-grid">


                            <ECPBox className="create-port-field-row">
                                <ECPTextField
                                    className="create-port-text-field"
                                    id="name"
                                    label="Name"
                                    required
                                    value={portData?.name || ''}
                                    size="small"
                                    variant='outlined'
                                    ishelpertext={true}
                                    onChange={(e) => {
                                        setPortData((prev: any) => ({ ...prev, name: e.target.value }))
                                        const nameError = validateName(e.target.value);
                                        setErrors((prev: any) => ({ ...prev, name: nameError }));
                                    }}
                                    error={!!errors.name}
                                    helperText={errors.name}
                                />
                                <ECPBox className=""
                                    sx={{
                                        width: '49%', gap: '1.5rem',
                                        display: 'flex'
                                    }}>
                                    <ECPCheckbox
                                        className='portal-checkbox'
                                        label="Enable Admin State"
                                        checked={portData?.admin_state_up || false}
                                        onChange={(e) =>
                                            setPortData((prev: any) => ({ ...prev, admin_state_up: e.target.checked }))
                                        }
                                        sx={{ margin: '0 !important' }}
                                    />
                                    {IsPortSecurityOptionEnabled &&
                                        <ECPCheckbox
                                            className='portal-checkbox'
                                            label="Port Security"
                                            checked={portData?.port_security_enabled || false}
                                            onChange={(e) =>
                                                setPortData((prev: any) => ({ ...prev, port_security_enabled: e.target.checked }))
                                            }
                                            sx={{ margin: '0px !important' }}
                                        />
                                    }
                                </ECPBox>
                            </ECPBox>

                            {mode !== 'edit' &&
                                <ECPBox className='accordion-form create-port-form-row'>
                                    <ECPSelect
                                        options={ipModedata}
                                        label="Specify IP address or subnet*"
                                        value={portData?.ip_mode}
                                        disabled={readOnly}
                                        onChange={(e) =>
                                            setPortData((prev: any) => ({ ...prev, ip_mode: e.target.value }))
                                        }
                                    />
                                    {IsMACOptionAllowed &&
                                        <ECPTextField
                                            className="create-port-text-field"
                                            id="macAddress"
                                            label="MAC Address"
                                            size="small"
                                            variant='outlined'
                                            value={portData?.mac_address || ''}
                                            disabled={readOnly}
                                            ishelpertext={false}
                                            onChange={(e) => {
                                                const newValue = e.target.value;
                                                setPortData((prev: any) => ({ ...prev, mac_address: newValue }));

                                                // Real-time validation
                                                if (newValue && newValue.trim()) {
                                                    const macError = validateMacAddress(newValue);
                                                    setErrors((prev: any) => ({ ...prev, mac_address: macError }));
                                                } else {
                                                    // Clear error if field is empty (optional field)
                                                    setErrors((prev: any) => ({ ...prev, mac_address: null }));
                                                }
                                            }}
                                            error={!!errors.mac_address}
                                            helperText={errors.mac_address}
                                        />
                                    }
                                </ECPBox>
                            }
                            <ECPBox className='accordion-form create-port-form-row-start'>
                                {portData?.ip_mode === "subnet" &&
                                    <ECPSelect
                                        options={subnetsListData.map((subnet: any) => ({
                                            ...subnet,
                                            label: `${subnet.name || subnet.label || 'Unnamed'} - ${subnet.network_address || ''}`
                                        }))}
                                        label="Subnet*"
                                        value={portData?.subnet_id}
                                        disabled={readOnly}
                                        onChange={(e) =>
                                            setPortData((prev: any) => ({ ...prev, subnet_id: e.target.value, fixed_ip: '' }))
                                        }
                                    />}
                                {portData?.ip_mode === "fixed" &&
                                    <ECPTextField
                                        className="create-port-text-field"
                                        id="fixedIpAddress"
                                        label="Fixed IP Address*"
                                        size="small"
                                        variant='outlined'
                                        value={portData?.fixed_ip || ''}
                                        disabled={readOnly}
                                        onChange={(e) => {
                                            const newValue = e.target.value;
                                            setPortData((prev: any) => ({ ...prev, fixed_ip: newValue, subnet_id: '' }));
                                            // Real-time validation
                                            const ipError = validateIpAddress(newValue);
                                            setErrors((prev: any) => ({ ...prev, fixed_ip: ipError }));
                                        }}
                                        error={!!errors.fixed_ip}
                                        helperText={errors.fixed_ip ||
                                            (getAvailableIpRanges().length > 0 ? `Available ranges: ${getAvailableIpRanges().join(', ')}` : '')
                                        }
                                    />}

                                {portData?.port_security_enabled && <ECPAutocomplete
                                    multiple
                                    options={securityGroupsData}
                                    value={securityGroupsData.filter((option: any) => {
                                        const securityGroupIds = Array.isArray(portData?.security_groups)
                                            ? portData.security_groups
                                            : (portData?.security_groups ? [portData.security_groups] : []);
                                        // For edit mode: match by both ID and name (API response might contain names)
                                        // For create mode: match by ID/value
                                        if (mode === 'edit') {
                                            return securityGroupIds.includes(option?.value) ||
                                                securityGroupIds.includes(option?.label) ||
                                                securityGroupIds.includes(option?.id);
                                        } else {
                                            return securityGroupIds.includes(option?.value);
                                        }
                                    })}
                                    onChange={(_: any, newValue: any) => {
                                        // Always store the value (ID) for API consistency
                                        const selectedValues = newValue.map((item: any) => item.value);
                                        setPortData((prev: any) => ({ ...prev, security_groups: selectedValues }));
                                    }}
                                    label="Security Groups*"
                                    size="medium"
                                    className={`create-port-autocomplete ${(portData?.ip_mode === "subnet" || portData?.ip_mode === "fixed") ? '' : 'full-width'}`}
                                    textFieldProps={{
                                        fullWidth: true,
                                        sx: {
                                            "& .MuiAutocomplete-inputRoot": {
                                                minHeight: "80px",
                                                maxHeight: "120px",
                                                overflowY: "auto",
                                                alignItems: "flex-start",
                                                position: "static !important",
                                                padding: "8px 12px",
                                                flexWrap: "wrap",
                                                "& .MuiAutocomplete-tag": {
                                                    margin: "2px",
                                                    maxWidth: "calc(100% - 4px)"
                                                }
                                            },
                                        }
                                    }}
                                    renderOption={(props: any, option: any) => (
                                        <li {...props} title={option?.label || ''}>
                                            <ECPBox className="security-group-option">
                                                <ECPTypography variant="body2">{option?.label}</ECPTypography>
                                            </ECPBox>
                                        </li>
                                    )}
                                />}
                            </ECPBox>
                        </ECPGrid>

                        <ECPBox className="create-port-form-buttons" style={{ marginTop: "32px" }}>
                            <ECPButton
                                variant="contained"
                                label={buttonLabel}
                                onClick={handleSubmit}
                                disabled={!isFormValid()}
                                sx={{
                                    width: "11.875rem",
                                    height: "2.625rem"
                                }}
                                className={`submit-btn ${!isFormValid() ? 'disabled' : 'enabled'}`}
                            />
                            <ECPButton
                                variant="outlined"
                                label='Cancel'
                                className="cancel-btn"
                                onClick={onCancel}
                                sx={{
                                    width: "11.875rem",
                                    height: "2.625rem"
                                }}>
                            </ECPButton>
                            <div style={{ display: "none" }}>
                                <ECPButton
                                    variant="outlined"
                                    label='Help'
                                    className="help-btn"
                                    onClick={onHelp}
                                    startIcon={<ECPMuiIcon iconName='HelpOutline' />}
                                />
                            </div>
                        </ECPBox>
                    </ECPGrid>
                </ECPAccordion>
            </ECPGrid>
        </>
    )
}
export default CreatePortForm;