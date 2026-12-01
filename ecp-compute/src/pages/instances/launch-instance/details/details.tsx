import { ECPAlert, ECPButton, ECPDonutChart, ECPGrid, ECPInput, ECPMuiIcon, ECPRadioGroup, ECPSelect, ECPTypography } from 'ecp-design-system';
import './details.scss'
import { useEffect, useRef, useState } from 'react';
import { Utils } from 'ecp-utils-lib';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchAvailabilityZones } from '../../../../slices/availability-zones-slice';
import { fetchLaunchInstanceComputeSummary, setInstanceType, setGpuRequired, setAvailabilityZoneSliceAction } from '../../../../slices/launch-instance-silce';
import { registerTab, setUnsavedChanges } from 'ecp-store/unsaved-changes-slice';
import { useLocation } from 'react-router-dom';

interface DetailsProps {
    DetailsInfo: DetailsFormInfo;
    getDetailsInfo: (property: DetailsFormInfo) => void;
    tabId?: string; // Add optional tabId prop
}

export interface DetailsFormInfo {
    instanceName: { value: string; error: boolean };
    description: { value: string };
    availabilityZone: { value: string; error: boolean };
    count: { value: number; error: boolean; helperText: string };
    type: string | boolean;
    gpuRequired: string | boolean;
}

// Define initial state for comparison
const initialDetailsState = {
    instanceName: { value: "", error: false },
    description: { value: "" },
    availabilityZone: { value: "", error: false },
    count: { value: 1, error: false, helperText: "" },
    type: "vm",
    gpuRequired: "no"
};

const Details = (props: DetailsProps) => {
    const dispatch = useDispatch();
    const location = useLocation();
    type RootState = ReturnType<typeof store.getState>;
    const isFirstRender = useRef(true);
    //@ts-ignore
    const skipAutoSaveRef = useRef(false);

    // Check if navigated from volume list with selected volume
    // const selectedVolumeFromNavigation = (location.state as any)?.selectedVolume;

    // Check if navigated from volume snapshot list with selected snapshot
    // const selectedSnapshotFromNavigation = (location.state as any)?.volSnapShotDetails;

    // Check if navigated from dashboard with instance type
    // const instanceTypeFromDashboard = (location.state as any)?.instanceType;

    const availabilityZonesList = useSelector((state: RootState) => state.availabilityZonesReducer.items);
    const availabilityZonesStatus = useSelector((state: RootState) => state.availabilityZonesReducer.status);

    const computeSummaryList = useSelector((state: RootState) => state.launchInstanceReducer.computeSummary?.data
    );
    const computeSummaryStatus = useSelector((state: RootState) => state.launchInstanceReducer.computeSummaryStatus);

    // Get current tab ID from tab manager
    const activeTabId = useSelector(
        (state: RootState) => state.tabManagerReducer?.activeTabId
    );

    const [instance, setInstance] = useState<any>({});
    const [instanceInfo, setInstanceInfo] = useState({
        label: "Instances",
        percent_used: "0",
        remaining: "0",
        total: "0",
        used: "0",
        added: "1"
    });
    const [availabilityOptions, setAvailabilityOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [availabilityZone, setAvailabilityZone] = useState<string | number | ''>(props.DetailsInfo.availabilityZone.value);
    const [detailsFormInfo, setDetailsFormInfo] = useState<DetailsFormInfo>({
        instanceName: { value: props.DetailsInfo.instanceName.value, error: false },
        description: { value: props.DetailsInfo.description.value },
        availabilityZone: { value: props.DetailsInfo.availabilityZone.value, error: false },
        count: { value: props.DetailsInfo.count.value || 1, error: false, helperText: "", },
        // type: (selectedVolumeFromNavigation || selectedSnapshotFromNavigation || instanceTypeFromDashboard) ? 'vm' : props.DetailsInfo.type,
        type: props.DetailsInfo.type,
        gpuRequired: (props.DetailsInfo as any).gpuRequired,
    }
    );

    // Register this component for unsaved changes tracking
    useEffect(() => {
        const tabIdToUse = props.tabId || activeTabId;
        if (tabIdToUse) {
            dispatch(registerTab({
                tabId: tabIdToUse,
                url: location.pathname,
                tabName: 'Launch Instance Details',
                cleanupAction: () => {
                    resetFormToInitialState();
                    console.log('Cleaning up details form');
                }
            }));
        }

        return () => {
            // DO NOT UNREGISTER HERE - keep tab data for persistence
            console.log('Details component unmounting, keeping tab data for:', tabIdToUse);
        };
    }, [activeTabId, props.tabId, dispatch, location.pathname]);

    // Function to reset form to initial state
    const resetFormToInitialState = () => {
        setDetailsFormInfo({
            instanceName: { value: "", error: false },
            description: { value: "" },
            availabilityZone: { value: "", error: false },
            count: { value: 1, error: false, helperText: "" },
            type: "vm",
            gpuRequired: "no",
        });
        setAvailabilityZone("");
        setInstanceInfo({
            label: "Instances",
            percent_used: "0",
            remaining: "0",
            total: "0",
            used: "0",
            added: "1"
        });
    };

    // Check if form has unsaved changes
    const hasUnsavedChanges = (() => {
        const hasNameChanges = detailsFormInfo.instanceName.value !== initialDetailsState.instanceName.value;
        const hasDescriptionChanges = detailsFormInfo.description.value !== initialDetailsState.description.value;
        const hasZoneChanges = detailsFormInfo.availabilityZone.value !== initialDetailsState.availabilityZone.value;
        const hasCountChanges = detailsFormInfo.count.value !== initialDetailsState.count.value;

        // Check if there are any non-empty values
        const hasNonEmptyValues = detailsFormInfo.instanceName.value !== "" ||
            detailsFormInfo.description.value !== "" ||
            detailsFormInfo.availabilityZone.value !== "";

        return (hasNameChanges || hasDescriptionChanges || hasZoneChanges || hasCountChanges) && hasNonEmptyValues;
    })();

    // Update unsaved changes status in store whenever form changes
    useEffect(() => {
        const tabIdToUse = props.tabId || activeTabId;
        if (tabIdToUse) {
            dispatch(
                setUnsavedChanges({
                    tabId: tabIdToUse,
                    hasUnsavedChanges: hasUnsavedChanges,
                })
            );
        }
    }, [hasUnsavedChanges, activeTabId, props.tabId, dispatch]);

    useEffect(() => {
        if (availabilityZonesStatus === 'idle') {
            dispatch(fetchAvailabilityZones({ refresh: false }));
        }
        if (computeSummaryStatus === 'idle') {
            dispatch(fetchLaunchInstanceComputeSummary({ refresh: false }));
        } else if (computeSummaryStatus === 'succeeded') {
            const tempComputeSummary = computeSummaryList.find((comSummary: any) => comSummary.label.toLowerCase() === 'instances');
            setInstance({ ...tempComputeSummary });
            setInstanceInfo({
                ...tempComputeSummary,
                added: "1"
            })
        }
    }, [availabilityZonesStatus, computeSummaryStatus, dispatch]);

    useEffect(() => {
        const items = availabilityZonesList?.data || availabilityZonesList || [];
        if (items) {
            setAvailabilityOptions((items || []).map((a: any) => ({ label: a.name, value: a.name })));
        }
    }, [availabilityZonesList]);

    // Update donut chart when count changes (including initial render)
    useEffect(() => {
        if (instance.remaining && detailsFormInfo.count.value > 0) {
            const maxLimit = parseInt(instance.remaining);
            const added = detailsFormInfo.count.value.toString();
            setInstanceInfo({
                ...instanceInfo,
                added,
                remaining: (maxLimit - detailsFormInfo.count.value).toString(),
            });
        }
    }, [detailsFormInfo.count.value, instance.remaining]);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        props.getDetailsInfo(detailsFormInfo);
    }, [detailsFormInfo])

    // Sync instanceType and gpuRequired to Redux reducer
    useEffect(() => {
        if (detailsFormInfo.type) {
            dispatch(setInstanceType(detailsFormInfo.type));
        }
        if (detailsFormInfo.gpuRequired) {
            dispatch(setGpuRequired(detailsFormInfo.gpuRequired));
        }
        if (detailsFormInfo.availabilityZone?.value) {
            dispatch(setAvailabilityZoneSliceAction(detailsFormInfo?.availabilityZone?.value));
        }
    }, [detailsFormInfo.type, detailsFormInfo.gpuRequired, detailsFormInfo.availabilityZone, dispatch])

    return (
        <>
            <ECPGrid container sx={{ marginBottom: '24px' }}>
                <ECPGrid size={2}></ECPGrid>
                <ECPGrid container size={8}>
                    <ECPGrid size={12} sx={{ marginBottom: "24px" }}>
                        <ECPTypography fontSize={'small'}>
                            {Utils.translate('compute.launchInstance.detailsPageInstruction')}
                        </ECPTypography>
                    </ECPGrid>
                    <ECPGrid container size={12} sx={{ marginBottom: '24px' }}>
                        <ECPGrid size={6}>
                            <ECPGrid sx={{ marginBottom: '32px' }}>
                                <ECPTypography sx={{
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    lineHeight: '100%',
                                    letterSpacing: '0.1%',
                                    textTransform: 'capitalize',
                                    marginBottom: '16px'
                                }} >
                                    Please select the type of server you would like to create
                                </ECPTypography>
                                <ECPRadioGroup
                                    row
                                    value={detailsFormInfo.type}
                                    sx={{ '& .MuiFormControlLabel-label': { fontWeight: 400, fontSize: '14px', fontStyle: 'medium' } }}
                                    options={[
                                        { value: "vm", label: "Virtual Machine (VM)" },
                                        { value: "baremetal", label: "Bare Metal Server" }
                                    ]}
                                    onChange={(event: any) => {
                                        const newType = event.target.value;
                                        setDetailsFormInfo({
                                            ...detailsFormInfo,
                                            type: newType,
                                            count: newType === 'baremetal' ? { value: 1, error: false, helperText: "" } : detailsFormInfo.count
                                        })
                                    }}
                                ></ECPRadioGroup>
                                {detailsFormInfo.type === 'baremetal' &&
                                    <ECPAlert severity={"info"}
                                        sx={{ marginBottom: "16px" }}
                                        message={"Important: Only Bare Metal flavors are supported for Bare Metal server creation. Only 1 bare matel server can be Launch at a time."}
                                        showCloseButton={false}
                                    />
                                }
                            </ECPGrid>
                            <ECPTypography sx={{
                                fontSize: '14px',
                                fontWeight: 500,
                                lineHeight: '100%',
                                letterSpacing: '0.1%',
                                textTransform: 'capitalize',
                                marginBottom: '16px'
                            }} >
                                Please indicate whether GPU resources are required for
                                this server
                            </ECPTypography>
                            <ECPRadioGroup
                                row
                                value={detailsFormInfo?.gpuRequired}
                                sx={{ '& .MuiFormControlLabel-label': { fontWeight: 400, fontSize: '14px' } }}
                                options={[
                                    { value: "no", label: "No, GPU is not required" },
                                    { value: "yes", label: "Yes, GPU is required" }
                                ]}
                                onChange={(event: any) => {
                                    setDetailsFormInfo({
                                        ...detailsFormInfo,
                                        gpuRequired: event.target.value
                                    })
                                }}
                            ></ECPRadioGroup>
                            {detailsFormInfo?.gpuRequired === 'yes' &&
                                <ECPAlert severity={"info"}
                                    sx={{ marginBottom: "16px" }}
                                    message={"GPU-enabled instances have higher provisioning costs. Please confirm your requirement before selecting this option."}
                                    showCloseButton={false}
                                />}
                        </ECPGrid>
                        <ECPGrid size={6}>
                            <ECPDonutChart
                                chartHeading={`Total Instance (${instanceInfo.total} Max)`}
                                outerWidth={'180px'}
                                innerWidth={'140px'}
                                displayDescription='side'
                                chartHeadingFontSize='20px'
                                dataArray={[
                                    { value: parseInt(instanceInfo.used), name: 'Current Usage', color: '#77b7e5ff' },
                                    { value: parseInt(instanceInfo.added), name: 'Added', color: '#F7B5B5' },
                                    { value: parseInt(instanceInfo.remaining), name: 'Remaining', color: '#D9D9D9' }
                                ]}
                            />
                        </ECPGrid>
                    </ECPGrid>
                    <ECPGrid container size={12}>
                        <ECPGrid size={6}>
                            <ECPInput
                                required
                                id={'detailsFormInfo'}
                                size='small'
                                label={'Instance Name'}
                                sx={{
                                    marginBottom: "21px"
                                }}
                                value={detailsFormInfo.instanceName.value}
                                error={detailsFormInfo.instanceName.error}
                                helperText={detailsFormInfo.instanceName.error ?
                                    (detailsFormInfo.instanceName.value === ''
                                        ? "This field is required"
                                        // : detailsFormInfo.instanceName.value.toLowerCase().includes('metal') && detailsFormInfo.type === 'vm'
                                        //     ? Utils.translate('compute.launchInstance.vmNameCannotContainMetal')
                                        : "")
                                    : ""}
                                // slotProps={{
                                //     input: {
                                //         endAdornment: detailsFormInfo.type === 'baremetal' ? (
                                //             <span style={{
                                //                 padding: 'auto', color: '#666', fontSize: '14px',
                                //                 textAlign: 'center', alignItems: 'center', width: '50%'
                                //             }}>
                                //                 -Baremetal
                                //             </span>
                                //         ) : null
                                //     }
                                // }}
                                onChange={(event) => {
                                    const inputValue = event.target.value;
                                    const isMetal = inputValue.toLowerCase().includes('metal') && detailsFormInfo.type === 'vm';

                                    if (inputValue === '') {
                                        setDetailsFormInfo({
                                            ...detailsFormInfo,
                                            instanceName: {
                                                value: "",
                                                error: true
                                            }
                                        })
                                    } else if (isMetal) {
                                        setDetailsFormInfo({
                                            ...detailsFormInfo,
                                            instanceName: {
                                                value: inputValue,
                                                error: true
                                            }
                                        })
                                    } else {
                                        setDetailsFormInfo({
                                            ...detailsFormInfo,
                                            instanceName: {
                                                value: inputValue,
                                                error: false
                                            }
                                        })
                                    }
                                }}
                            />
                            <ECPGrid container size={12}>
                                <ECPGrid size={7}>
                                    <ECPSelect
                                        required
                                        label={'Availability Zone'}
                                        options={availabilityOptions}
                                        value={availabilityZone}
                                        size='small'
                                        onChange={(event: any) => {
                                            setAvailabilityZone(event.target.value);
                                            if (event.target.value === '') {
                                                setDetailsFormInfo({
                                                    ...detailsFormInfo,
                                                    availabilityZone: {
                                                        value: "",
                                                        error: true
                                                    }
                                                })
                                            } else {
                                                setDetailsFormInfo({
                                                    ...detailsFormInfo,
                                                    availabilityZone: {
                                                        value: event.target.value,
                                                        error: false
                                                    }
                                                })
                                            }
                                        }}
                                    >
                                    </ECPSelect>
                                </ECPGrid>
                                <ECPGrid size={1}></ECPGrid>
                                <ECPGrid size={4}
                                //  sx={{ position: "relative", left: "44px" }}
                                >
                                    <ECPInput
                                        id={'count'}
                                        disabled={detailsFormInfo?.type === 'baremetal' || detailsFormInfo?.gpuRequired === 'yes'}
                                        label={'Count'}
                                        type='number'
                                        size='small'
                                        value={detailsFormInfo.count.value.toString()}
                                        error={detailsFormInfo.count.value === 0 ||
                                            detailsFormInfo.count.value > parseInt(instance.remaining)
                                        }
                                        sx={{
                                            // Error styling based on value
                                            "& .MuiOutlinedInput-root": {
                                                "&.Mui-error": {
                                                    "& fieldset": {
                                                        borderColor:
                                                            detailsFormInfo.count.value < 1 ||
                                                                detailsFormInfo.count.value >
                                                                parseInt(instance.remaining)
                                                                ? "#d32f2f"
                                                                : "#c4c4c4",
                                                    },
                                                },
                                                "& fieldset": {
                                                    borderColor:
                                                        detailsFormInfo.count.value < 1 ||
                                                            detailsFormInfo.count.value >
                                                            parseInt(instance.remaining)
                                                            ? "#d32f2f"
                                                            : "#c4c4c4",
                                                },
                                            },
                                            // Helper text display
                                            "&::after": {
                                                content:
                                                    detailsFormInfo.count.value < 1
                                                        ? '"Min Count Value Required is 1"'
                                                        : detailsFormInfo.count.value === 1
                                                            ? '"Min Count Value is 1"'
                                                            : detailsFormInfo.count.value ===
                                                                parseInt(instance.remaining)
                                                                ? '"Max Count Reached"'
                                                                : detailsFormInfo.count.value >
                                                                    parseInt(instance.remaining)
                                                                    ? '"Count is Greater Than Available Instances"'
                                                                    : '""',
                                                display: "block",
                                                fontSize: "0.75rem",
                                                marginTop: "3px",
                                                marginLeft: "14px",
                                                color:
                                                    detailsFormInfo.count.value >
                                                        parseInt(instance.remaining)
                                                        ? "#d32f2f"
                                                        : "#666",
                                                lineHeight: 1.66,
                                            },
                                        }}
                                        onChange={(event) => {
                                            const inputValue = parseInt(event.target.value) || 0;
                                            const maxLimit = parseInt(instance.remaining);
                                            // Update the value only
                                            setDetailsFormInfo({
                                                ...detailsFormInfo,
                                                count: {
                                                    value: inputValue,
                                                    error: false, // Not used anymore, managed by sx
                                                    helperText: "", // Not used anymore, managed by sx
                                                },
                                            });
                                            // Update donut chart only for valid values
                                            if (inputValue >= 1 && inputValue <= maxLimit) {
                                                const added = inputValue.toString();
                                                setInstanceInfo({
                                                    ...instanceInfo,
                                                    added,
                                                    remaining: (maxLimit - inputValue).toString(),
                                                });
                                            }
                                        }}
                                        slotProps={{
                                            htmlInput: {
                                                min: 1,
                                                max: instance.remaining,
                                            }
                                        }} />
                                </ECPGrid>
                            </ECPGrid>
                        </ECPGrid>
                        <ECPGrid size={0.5}></ECPGrid>
                        <ECPGrid size={5.5}>
                            <ECPInput
                                id={'description'}
                                //size='small'
                                multiline
                                minRows={4}
                                label={'Description'}
                                value={detailsFormInfo.description.value}
                                // sx={{
                                //     marginBottom: "40px"
                                // }}
                                onChange={(event) => {
                                    setDetailsFormInfo({
                                        ...detailsFormInfo,
                                        description: {
                                            value: event.target.value
                                        }
                                    })
                                }}
                            />
                        </ECPGrid>
                    </ECPGrid>
                </ECPGrid>

                <div style={{ display: "none" }}>
                    <ECPGrid size={2} textAlign={'end'}>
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
        </>
    )
}

export default Details;