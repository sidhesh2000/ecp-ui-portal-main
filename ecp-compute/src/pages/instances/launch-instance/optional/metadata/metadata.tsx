import { ECPButton, ECPGrid, ECPMuiIcon, ECPTypography, ECPMetadataSelection, ECPBox, ECPAlert } from 'ecp-design-system';
import './metadata.scss';
import { Utils } from 'ecp-utils-lib';
import { useState, useEffect } from 'react';
import { useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';

interface MetadataProps {
    metadata: Array<any>;
    setMetadataInfo: (metadata: Array<any>) => void;
}

const Metadata = (props: MetadataProps) => {
    type RootState = ReturnType<typeof store.getState>;
    const instanceType = useSelector((state: RootState) => state.launchInstanceReducer.instanceType);
    const gpuRequired = useSelector((state: RootState) => state.launchInstanceReducer.gpuRequired);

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

    const [metadata, setMetadata] = useState<any[]>(() => {
        // Initialize with default metadata if instanceType is baremetal or (VM with GPU)
        if (props.metadata && props.metadata.length > 0) {
            return props.metadata;
        }
        if (instanceType === 'baremetal') {
            return [
                { key: 'instance-type', value: 'baremetal', isEditable: false },
                { key: 'Resources-GPU', value: gpuRequired === 'yes' ? 'yes' : 'no', isEditable: false }
            ];
        }
        if (instanceType === 'vm' && gpuRequired === 'yes') {
            return [
                { key: 'Resources-GPU', value: 'yes', isEditable: false }
            ];
        }
        return [];
    });

    const [metadataErrorMsg, setMetadataErrorMsg] = useState('');

    // Auto-hide error message after 3 seconds
    useEffect(() => {
        if (metadataErrorMsg) {
            const timer = setTimeout(() => {
                setMetadataErrorMsg('');
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [metadataErrorMsg]);

    useEffect(() => {
        // If instanceType is baremetal or (VM with GPU), ensure default metadata is set
        if (instanceType === 'baremetal') {
            const defaultKeys = ['instance-type', 'Resources-GPU'];

            // Check if default keys already exist in metadata
            const hasDefaults = metadata.some((item: any) => defaultKeys.includes(item.key));

            // Only update if defaults don't exist (preserve user-added metadata)
            if (!hasDefaults && metadata.length === 0) {
                const defaultMetadata = [
                    { key: 'instance-type', value: 'baremetal', isEditable: false },
                    { key: 'Resources-GPU', value: gpuRequired === 'yes' ? 'yes' : 'no', isEditable: false }
                ];
                setMetadata(defaultMetadata);
                props.setMetadataInfo(defaultMetadata);
            } else if (hasDefaults) {
                // Update only the GPU value if it changed, preserve user metadata
                const updatedMetadata = metadata.map((item: any) =>
                    item.key === 'Resources-GPU'
                        ? { ...item, value: gpuRequired === 'yes' ? 'yes' : 'no' }
                        : item
                );
                setMetadata(updatedMetadata);
                props.setMetadataInfo(updatedMetadata);
            }
        } else if (instanceType === 'vm' && gpuRequired === 'yes') {
            const defaultKeys = ['Resources-GPU'];

            // Check if default key already exists in metadata
            const hasDefaults = metadata.some((item: any) => defaultKeys.includes(item.key));

            // Only update if defaults don't exist (preserve user-added metadata)
            if (!hasDefaults && metadata.length === 0) {
                const defaultMetadata = [
                    { key: 'Resources-GPU', value: 'yes', isEditable: false }
                ];
                setMetadata(defaultMetadata);
                props.setMetadataInfo(defaultMetadata);
            } else if (hasDefaults) {
                // Update the GPU value if it changed, preserve user metadata
                const updatedMetadata = metadata.map((item: any) =>
                    item.key === 'Resources-GPU'
                        ? { ...item, value: 'yes' }
                        : item
                );
                setMetadata(updatedMetadata);
                props.setMetadataInfo(updatedMetadata);
            }
        } else {
            // For other instance types, use the props metadata
            setMetadata(props.metadata || []);
        }
    }, [instanceType, gpuRequired]);

    const onMetadataSelect = (info: any) => {
        // Check if user attempted to add/modify default keys
        const hasDefaultKeyAttempt = info.some((item: any) =>
            isDefaultKey(item.key || '')
        );
        if (hasDefaultKeyAttempt) {
            // Show error message when user tries to add default keys
            if (info.filter((item: any) => !isDefaultKey(item.key)).length === 0) {
                // If they only tried to add default keys, show that message
                setMetadataErrorMsg("Cannot be added");
            } else {
                setMetadataErrorMsg('');
            }
        } else {
            setMetadataErrorMsg('');
        }

        // Filter out default metadata keys to prevent modification
        const filteredInfo = info.filter((item: any) => !isDefaultKey(item.key));

        // For baremetal or (VM with GPU), preserve default metadata and merge with user-added items
        if (instanceType === 'baremetal') {
            const defaultKeys = ['instance-type', 'Resources-GPU'];
            const userMetadata = filteredInfo.filter((item: any) => !defaultKeys.includes(item.key));
            const defaultMetadata = [
                { key: 'instance-type', value: 'baremetal', isEditable: false },
                { key: 'Resources-GPU', value: gpuRequired === 'yes' ? 'yes' : 'no', isEditable: false }
            ];
            const mergedMetadata = [...defaultMetadata, ...userMetadata];
            setMetadata(mergedMetadata);
            props.setMetadataInfo(mergedMetadata);
        } else if (instanceType === 'vm' && gpuRequired === 'yes') {
            const defaultKeys = ['Resources-GPU'];
            const userMetadata = filteredInfo.filter((item: any) => !defaultKeys.includes(item.key));
            const defaultMetadata = [
                { key: 'Resources-GPU', value: 'yes', isEditable: false }
            ];
            const mergedMetadata = [...defaultMetadata, ...userMetadata];
            setMetadata(mergedMetadata);
            props.setMetadataInfo(mergedMetadata);
        } else {
            setMetadata(filteredInfo);
            props.setMetadataInfo(filteredInfo);
        }
    }



    const refreshAction = () => {
        // For baremetal or (VM with GPU), refresh only user-added metadata, keep defaults
        if (instanceType === 'baremetal') {
            const defaultMetadata = [
                { key: 'instance-type', value: 'baremetal', isEditable: false },
                { key: 'Resources-GPU', value: gpuRequired === 'yes' ? 'yes' : 'no', isEditable: false }
            ];
            setMetadata(defaultMetadata);
            props.setMetadataInfo(defaultMetadata);
        } else if (instanceType === 'vm' && gpuRequired === 'yes') {
            const defaultMetadata = [
                { key: 'Resources-GPU', value: 'yes', isEditable: false }
            ];
            setMetadata(defaultMetadata);
            props.setMetadataInfo(defaultMetadata);
        } else {
            setMetadata([]);
            props.setMetadataInfo([]);
        }
        setMetadataErrorMsg('');
    }

    const handleAttemptedDefaultKeyModification = (attempted: boolean) => {
        if (attempted) {
            setMetadataErrorMsg("Cannot be added");
        } else {
            setMetadataErrorMsg('');
        }
    }
    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.metadataPageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8} textAlign={'end'}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.refreshCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Autorenew" />}
                            size="small"
                            sx={{ width:"auto",
                                // color: "rgb(0, 129, 167)",
                                //  border: "1px solid rgb(0, 129, 167)"
                                 }}
                            type="button"
                            onClick={() => refreshAction()}
                        />
                    </ECPGrid>
                    <div style={{ display: "none" }}>
                        <ECPGrid size={4} textAlign={'end'}>
                            <ECPButton
                                label={Utils.translate('compute.launchInstance.helpCaps')}
                                variant="outlined"
                                startIcon={<ECPMuiIcon iconName="HelpOutline" />}
                                size="small"
                                color="primary"
                                type="button"
                            />
                        </ECPGrid>
                    </div>
                </ECPGrid>
            </ECPGrid>
            {
                (instanceType === 'baremetal' || (instanceType === 'vm' && gpuRequired === 'yes')) && 
                (<ECPGrid size={12} sx={{marginTop: "20px"}}>
                    <ECPAlert
                      severity="info"
                      title="System-Managed Metadata Applied"
                      message={`Based on the options selected during instance configuration, the system has automatically applied required metadata. 
                                This metadata is system-managed and cannot be modified, or removed by users.`}
                      showCloseButton={false}
                      sx={{whiteSpace: "pre-line"}}
                    />
                </ECPGrid>)
            }
            
            <ECPGrid container>
                <ECPGrid size={8} sx={{ margin: "20px 0", position: "relative", left: "6px" }}>
                    <ECPMetadataSelection
                        isShowBulkUpload={true}
                        heading=''
                        metadataList={metadata}
                        onMetadataSelect={onMetadataSelect}
                        baremetalCreation={instanceType === 'baremetal' || (instanceType === 'vm' && gpuRequired === 'yes')}
                        instance={true}
                        onAttemptedDefaultKeyModification={handleAttemptedDefaultKeyModification}
                        immutableKeyMessage="Cannot be added"
                    />
                    {metadataErrorMsg && (
                        <ECPBox
                            sx={{ padding: "10px", marginTop: "10px" }}
                        >
                            <ECPTypography sx={{ fontSize: "13px", color: "red" }}>
                                {metadataErrorMsg}
                            </ECPTypography>
                        </ECPBox>
                    )}
                </ECPGrid>
                <ECPGrid size={4}></ECPGrid>
            </ECPGrid>
        </>
    )
}

export default Metadata;