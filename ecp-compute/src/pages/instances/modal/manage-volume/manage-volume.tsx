import { useEffect, useMemo, useState, useCallback, type FC } from "react";
import "./manage-volume.scss";
import {
    ECPBackdrop,
    ECPBox,
    ECPButton,
    ECPDialog,
    ECPDynamicTab,
    ECPDynamicTabs,
    ECPSelect,
    ECPTypography,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import api from "ecp-store/api";

export interface ManageVolumeProps {
    isOpen: boolean;
    handleModalClose: () => void;
    onAttach: (volumeId: string) => void;
    onDetach: (volumeId: string) => void;
    instanceId: string;
    instanceName?: string;
    doRefresh?: () => void;
    isDetachDisbaled: boolean;
    isAttachDisbaled: boolean;
    onAlert?: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
    defaultTab?: 'attach' | 'detach';
}

type TabKey = 'attach' | 'detach';

interface VolumeOption {
    label: string;
    value: string;
    id: string;
}

// ECPSelect renders the selected option's label as plain text, so labels must stay strings
// (a JSX label shows up as "[object Object]"). Long labels are truncated with CSS instead.
const VOLUME_SELECT_MENU_PROPS = {
    PaperProps: {
        style: {
            maxHeight: 240,
            maxWidth: 400,
        },
        sx: {
            '& .MuiMenuItem-root': {
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
            },
        },
    },
};

const ManageVolume: FC<ManageVolumeProps> = (props) => {
    const {
        isOpen,
        handleModalClose,
        onAttach,
        onDetach,
        instanceName,
        onAlert,
        isDetachDisbaled,
        isAttachDisbaled,
        defaultTab = "attach",
    } = props;

    const [tab, setTab] = useState<TabKey>(defaultTab);

    useEffect(() => {
        if (isOpen) {
          setTab(defaultTab);
        }
      }, [isOpen, defaultTab]);
      
    const [loadingOperation, setLoadingOperation] = useState<string>('');

    // Attach form
    const [attachVolumeId, setAttachVolumeId] = useState<string>("");
    const [dettachVolumes, setDettachVolumes] = useState<VolumeOption[]>([]);
    const [loadingAvailableVolumes, setLoadingAvailableVolumes] = useState<boolean>(false);

    // Detach form  
    const [detachVolumeId, setDetachVolumeId] = useState<string>("");
    const [attachedVolumes, setAttachedVolumes] = useState<VolumeOption[]>([]);


    // Show alert using parent callback (memoized)
    const showAlert = useCallback((message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        onAlert?.(message, type);
    }, [onAlert]);

    // Fetch available volumes for attach (memoized)
    const fetchAvailableVolumes = useCallback(async () => {
        try {
            setLoadingAvailableVolumes(true);
            const response = await api.post('/cinder/volumes?refresh=true',{per_page:0});

            if (response?.data?.data && Array.isArray(response.data.data)) {
                // Efficiently separate available and attached volumes in one pass
                const dettached: VolumeOption[] = [];
                const attached: VolumeOption[] = [];
                response.data.data.forEach((volume: any) => {
                    // Plain string label: "name (id)", or just the id when the volume has no distinct name
                    const label =
                        volume.name && volume.name !== volume.id
                            ? `${volume.name} (${volume.id})`
                            : volume.id;
                    const option: VolumeOption = {
                        label,
                        value: volume.id,
                        id: volume.id
                    };
                    // Only show 'Available' volumes for attach
                    if (volume?.status === 'Available') {
                        attached.push(option);
                    }
                    
                    // Only show 'In-use' volumes for detach, and only if attached to this instance
                    const associateVolume = volume?.attached_to?.split(" on")[0];
                    if (volume?.status === 'In-use' && associateVolume === instanceName) {
                        dettached.push(option);
                    }
                });
                setDettachVolumes(dettached);
                setAttachedVolumes(attached);
            } else {
                setDettachVolumes([]);
                setAttachedVolumes([]);
            }
        } catch (error) {
            showAlert("Failed to load available volumes", "error");
            setDettachVolumes([]); setAttachedVolumes([]);
        } finally {
            setLoadingAvailableVolumes(false);
        }
    }, [showAlert, instanceName]);

    useEffect(() => {
        if (isOpen)
            fetchAvailableVolumes()
    }, [isOpen]);

    // Computed values for button states
    const attachDisabled = useMemo(() => {
        return !attachVolumeId || loadingOperation !== '';
    }, [attachVolumeId, loadingOperation]);

    const detachDisabled = useMemo(() => {
        return !detachVolumeId || loadingOperation !== '';
    }, [detachVolumeId, loadingOperation]);

    // Handlers
    const handleTabChange = (_: React.SyntheticEvent, value: TabKey) => {
        setTab(value);
    };

    const handleCancel = () => {
        handleModalClose();
        setAttachVolumeId("");
        setDetachVolumeId("");
        setTab(defaultTab);
        setLoadingOperation('');
    };

    const handleAttach = () => {
        if (attachDisabled) return;
        if (attachVolumeId) {
            onAttach(attachVolumeId);
            handleCancel();
        }
    };


    const handleDetach = () => {
        if (detachDisabled) return;
        if (detachVolumeId) {
            onDetach(detachVolumeId);
            handleCancel();
        }
    };

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setLoadingOperation('');
            setAttachVolumeId('');
            setDetachVolumeId('');
        }
    }, [isOpen]);

    if (loadingAvailableVolumes) {
        return <ECPBackdrop open={true} statusText="Loading volumes..." />;
    }

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={loadingOperation !== ''}
            />
            <ECPDialog
                open={isOpen}
                title="Manage Volumes"
                className="manage-volume-modal-container"
                body={
                    <ECPBox className="manage-volume-modal-input-wrap">
                        <ECPTypography
                            variant="body1"
                            color="text.secondary"
                            className="text-type"
                        >
                            Manage Volumes for the selected instance.
                        </ECPTypography>
                        <ECPTypography
                            variant="body1"
                            color="text.secondary"
                            className="text-type"
                        >
                            You can attach a new volume or detach an existing
                            one. Changes may affect data availability.
                        </ECPTypography>

                        <ECPDynamicTabs
                            value={tab}
                            onChange={handleTabChange}
                            variant="fullWidth"
                            className="parent-tab-wrap"
                        >
                            <ECPDynamicTab value="attach" label="ATTACH VOLUME" className="tab-text" disabled={isAttachDisbaled}/>
                            <ECPDynamicTab value="detach" label="DETACH VOLUME" className="tab-text" disabled={isDetachDisbaled}/>
                        </ECPDynamicTabs>

                        {/* Content */}
                        <ECPBox className="tab-context-wrap">
                            {tab === "attach" ? (
                                <ECPBox>
                                    <ECPBox mb="32px" mt="16px">
                                        <ECPSelect
                                            options={attachedVolumes}
                                            required
                                            label="Volume ID"
                                            id="attach-volume"
                                            placeholder="Select a volume"
                                            fullWidth
                                            size="small"
                                            value={attachVolumeId}
                                            onChange={(e: any) => setAttachVolumeId(e.target.value)}
                                            variant="outlined"
                                            MenuProps={VOLUME_SELECT_MENU_PROPS}
                                        />
                                    </ECPBox>
                                </ECPBox>
                            ) : (
                                <ECPBox mb="32px" mt="16px">
                                    <ECPSelect
                                        options={dettachVolumes}
                                        required
                                        label="Volume ID"
                                        id="detach-volume"
                                        placeholder="Select a volume"
                                        fullWidth
                                        size="small"
                                        value={detachVolumeId}
                                        onChange={(e: any) => setDetachVolumeId(e.target.value)}
                                        variant="outlined"
                                        MenuProps={VOLUME_SELECT_MENU_PROPS}
                                    />
                                </ECPBox>
                            )}
                        </ECPBox>
                    </ECPBox>
                }
                actions={
                    <ECPBox className="button-wrap">
                        <ECPButton
                            onClick={handleCancel}
                            //className="cancel-btn"
                            label={Utils.translate("common.cancel").toUpperCase()}
                            variant="outlined"
                            sx={{width:"auto"}}
                        />
                        {tab === "attach" ? (
                            <ECPButton
                                disabled={attachDisabled}
                                label="ATTACH VOLUME"
                                onClick={handleAttach}
                                //className="attach-volume-btn"
                                sx={{width:"auto"}}
                            />
                        ) : (
                            <ECPButton
                                disabled={detachDisabled}
                                label="DETACH VOLUME"
                                onClick={handleDetach}
                                color="error"
                                sx={{width:"auto"}}
                            />
                        )}
                    </ECPBox>
                }
            />
        </>
    );
};

export default ManageVolume;