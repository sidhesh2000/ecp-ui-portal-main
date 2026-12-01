import { ECPAlert, ECPArrowForwardIosIcon, ECPBackdrop, ECPBreadcrumb, ECPButton, ECPDialog, ECPGrid, ECPMuiIcon, ECPStep, ECPStepLabel, ECPStepper, ECPTypography, InstanceCreationProgressDialog } from 'ecp-design-system';
import './launch-instance.scss'
import { useLocation, useNavigate } from 'react-router-dom';
import { Utils } from "ecp-utils-lib";
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { useEffect, useState, useRef } from 'react';
import FinalViewInstance, { type LaunchInstancePayload } from "./final-view-instance/final-view-instance";
import Details, { type DetailsFormInfo } from "./details/details";
import Networking, { type NetworkingInfo } from "./networking/networking";
import Resources, { type ResourceInfo } from "./resources/resources";
import Optional, { type OptionalInfo } from "./optional/optional";
import { setLastHandledLaunchRequestId, setLuanchInstanceCreationStart, createInstance, resetLaunchInstanceValue, setUnsavedFormInfo, resetCreateInstanceResponse, setActiveTabNumber, resetActiveTabNumber, setStepsInfo, resetUnsavedFormInfo, resetsetStepsInfo, resetLaunchInstanceCreationStart } from "../../../slices/launch-instance-silce";
import { Dialog } from '@mui/material';
import {
    fetchBaremetalComputeList,
    fetchComputeList,
} from "../../../slices/compute-list-slice";


interface LaunchInstanceInfo {
    detailsInfo: DetailsFormInfo;
    resourcesInfo: ResourceInfo;
    networkingInfo: NetworkingInfo;
    optionalInfo: OptionalInfo
}

const LaunchInstance = () => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;
    const navigate = useNavigate();
    const { state } = useLocation();
    // Get instanceType from Redux state
    const instanceType = useSelector((state: RootState) => state.launchInstanceReducer.instanceType);
    const unsavedFormInfo = useSelector((state: RootState) => state.launchInstanceReducer.unsavedFormInfo);
    const createInstanceInfoStatus = useSelector((state: RootState) => state.launchInstanceReducer.launchInstanceInfoStatus);
    const launchInstanceResponse = useSelector((state: RootState) => state.launchInstanceReducer.launchInstanceInfo);
    const activeTab = useSelector((state: RootState) => state.launchInstanceReducer.activeTab);
    const stepsInfo = useSelector((state: RootState) => state.launchInstanceReducer.stepsInfo);
    const launchInstanceCreationStarted = useSelector((state: RootState) => state.launchInstanceReducer.launchInstanceCreationStarted);
    const lastHandledLaunchRequestId = useSelector((state: RootState) => state.launchInstanceReducer.lastHandledLaunchRequestId);

    const [showProgressDialog, setShowProgressDialog] = useState(false);
    const checkedLaunchRequestRef = useRef<string | null>(null);

    const isExternalLaunch = Boolean(
        state?.selectedVolume ||
        state?.isImage ||
        state?.isVolumeSnapshot ||
        state?.isInstanceSnapshot
    );

    const confirmationPending =
        isExternalLaunch &&
        Boolean(state?.launchRequestId) &&
        state.launchRequestId !== lastHandledLaunchRequestId &&
        launchInstanceCreationStarted;

    const initLaunchInstanceInfo: LaunchInstanceInfo = {
        detailsInfo: {
            instanceName: { value: '', error: false },
            description: { value: '' },
            availabilityZone: { value: state?.selectedVolume?.availability_zone || '', error: false },
            count: { value: 1, error: false, helperText: "" },
            type: state?.selectedVolume ||
                state?.isImage || state?.isVolumeSnapshot ? 'vm' : instanceType,
            gpuRequired: 'no'
        },
        resourcesInfo: {
            source: {
                bootSource: 'image',
                isCreateNewVolume: 'yes',
                volumeType: '',
                volumeSize: '',
                isDeleteVolumeOnInstanceDelete: 'no',
                allocated: []
            },
            flavor: {
                allocated: []
            },
            keyPair: {
                allocated: []
            },
            serverGroup: {
                allocated: []
            }
        },
        networkingInfo: {
            networks: {
                allocated: []
            },
            networkPorts: {
                allocated: []
            },
            securityGroups: {
                allocated: []
            }
        },
        optionalInfo: {
            configration: {},
            metadata: [],
            schedularHints: []
        }
    };
    const launchInstanceInfo = useRef<LaunchInstanceInfo>(Object.keys(unsavedFormInfo || {}).length !== 0
        ? { ...unsavedFormInfo }
        : { ...initLaunchInstanceInfo });
    const [activeStep, setActiveStep] = useState(activeTab);
    const [openSummaryModal, setOpenSummaryModal] = useState(false);
    const [cancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
    const [breadcrumbDialogOpen, setBreadcrumbDialogOpen] = useState<boolean>(false);
    const [pendingNavigationPath, setPendingNavigationPath] = useState<string>('');
    const [showValidationConfirm, setShowValidationConfirm] = useState(false);
    const [nextStepOnConfirm, setNextStepOnConfirm] = useState(false);
    const [validationMessages, setValidationMessages] = useState<string[]>([]);
    const [steps, setSteps] = useState(stepsInfo.length === 0 ? [
        {
            label: Utils.translate('compute.launchInstance.details'),
            isError: false,
            isComprted: false
        },
        {
            label: Utils.translate('compute.launchInstance.resources'),
            isError: false,
            isComprted: false
        },
        {
            label: Utils.translate('compute.launchInstance.networking'),
            isError: false,
            isComprted: false
        },
        {
            label: Utils.translate('compute.launchInstance.optional'),
            isError: false,
            isComprted: false
        }
    ] : JSON.parse(JSON.stringify(stepsInfo)));
    const [isValidInfo, setIsValidInfo] = useState(false);
    const [isCreateInstanceError, updateIsCreateInstanceError] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [wizardRevision, setWizardRevision] = useState(0);
    const skipAutoSaveRef = useRef(false);

    useEffect(() => {
        const requestId = state?.launchRequestId;

        if (!isExternalLaunch || !requestId || checkedLaunchRequestRef.current === requestId) {
            return;
        }

        checkedLaunchRequestRef.current = requestId;
        if (confirmationPending) {
            setShowProgressDialog(true);
        } else if (isExternalLaunch &&
            requestId !== lastHandledLaunchRequestId) {
            dispatch(setLastHandledLaunchRequestId(requestId));
        }

    }, [isExternalLaunch, state?.launchRequestId, lastHandledLaunchRequestId, launchInstanceCreationStarted]);

    const handleProgressCancel = () => {
        dispatch(setLastHandledLaunchRequestId(state.launchRequestId));

        setShowProgressDialog(false);
    };

    const initializeNewLaunch = () => {
        if (state?.selectedVolume) {
            const volume = state.selectedVolume;

            launchInstanceInfo.current = {
                ...initLaunchInstanceInfo,
                detailsInfo: {
                    ...initLaunchInstanceInfo.detailsInfo,
                    availabilityZone: {
                        value: volume.availability_zone || '',
                        error: false
                    }
                },
                resourcesInfo: {
                    ...initLaunchInstanceInfo.resourcesInfo,
                    source: {
                        ...initLaunchInstanceInfo.resourcesInfo.source,
                        bootSource: 'volume',
                        isCreateNewVolume: 'no',
                        volumeSize: volume.size?.toString() || '',
                        allocated: [volume]
                    }
                }
            };

        } else if (state?.isImage) {
            launchInstanceInfo.current = {
                ...initLaunchInstanceInfo,
                resourcesInfo: {
                    ...initLaunchInstanceInfo.resourcesInfo,
                    source: {
                        ...initLaunchInstanceInfo.resourcesInfo.source,
                        bootSource: 'image',
                        isCreateNewVolume: 'yes',
                        volumeType: 'select_volume_type',
                        volumeSize: `${state?.imgSize} GB`,
                        allocated: [state?.imgDetails]
                    }
                }
            };

        } else if (state?.isVolumeSnapshot) {
            launchInstanceInfo.current = {
                ...initLaunchInstanceInfo,
                resourcesInfo: {
                    ...initLaunchInstanceInfo.resourcesInfo,
                    source: {
                        ...initLaunchInstanceInfo.resourcesInfo.source,
                        bootSource: 'volume_snapshot',
                        isCreateNewVolume: 'yes',
                        allocated: [state?.volSnapShotDetails]
                    }
                }
            };
        }
    };

    const handleProgressContinue = () => {

        dispatch(setLastHandledLaunchRequestId(state.launchRequestId));


        dispatch(resetUnsavedFormInfo());
        dispatch(resetActiveTabNumber());
        dispatch(resetsetStepsInfo());


        initializeNewLaunch();

        setActiveStep(0);

        const neutralSteps = [
            {
                label: Utils.translate('compute.launchInstance.details'),
                isError: false,
                isComprted: false
            },
            {
                label: Utils.translate('compute.launchInstance.resources'),
                isError: false,
                isComprted: false
            },
            {
                label: Utils.translate('compute.launchInstance.networking'),
                isError: false,
                isComprted: false
            },
            {
                label: Utils.translate('compute.launchInstance.optional'),
                isError: false,
                isComprted: false
            }
        ];

        setSteps(neutralSteps);
        dispatch(setStepsInfo(neutralSteps));

        setIsValidInfo(false);


        setWizardRevision(prev => prev + 1);


        dispatch(setLuanchInstanceCreationStart(true));

        setShowProgressDialog(false);
    };

    // Function to check if there are unsaved changes
    const hasUnsavedChanges = () => {
        const currentForm = launchInstanceInfo.current;

        // Check if any form has non-default values
        const hasDetailsChanges =
            currentForm.detailsInfo.instanceName.value !== '' ||
            currentForm.detailsInfo.description.value !== '' ||
            currentForm.detailsInfo.availabilityZone.value !== '' ||
            currentForm.detailsInfo.count.value !== 1;

        const hasResourcesChanges =
            currentForm.resourcesInfo.source.allocated.length > 0 ||
            currentForm.resourcesInfo.flavor.allocated.length > 0 ||
            currentForm.resourcesInfo.keyPair.allocated.length > 0 ||
            currentForm.resourcesInfo.serverGroup.allocated.length > 0 ||
            currentForm.resourcesInfo.source.volumeType !== '' ||
            currentForm.resourcesInfo.source.volumeSize !== '';

        const hasNetworkingChanges =
            currentForm.networkingInfo.networks.allocated.length > 0 ||
            currentForm.networkingInfo.networkPorts.allocated.length > 0 ||
            currentForm.networkingInfo.securityGroups.allocated.length > 0;

        const hasOptionalChanges =
            currentForm.optionalInfo.metadata.length > 0 ||
            Object.keys(currentForm.optionalInfo.configration).length > 0 ||
            currentForm.optionalInfo.schedularHints.length > 0;

        return hasDetailsChanges || hasResourcesChanges || hasNetworkingChanges || hasOptionalChanges;
    };

    // Handle breadcrumb navigation with unsaved changes check
    const handleBreadcrumbNavigate = (path: string) => {
        if (hasUnsavedChanges()) {
            setPendingNavigationPath(path);
            setBreadcrumbDialogOpen(true);
        } else {
            // No unsaved changes, navigate directly
            skipAutoSaveRef.current = true;
            setTimeout(() => {
                dispatch(resetLaunchInstanceValue());
                dispatch(resetUnsavedFormInfo());
                dispatch(resetActiveTabNumber());
                dispatch(resetsetStepsInfo());
            }, 2000);
            navigate(path);
        }
    };

    // Handle breadcrumb confirmation
    const onBreadcrumbConfirm = () => {
        setBreadcrumbDialogOpen(false);
        skipAutoSaveRef.current = true;

        dispatch(resetLaunchInstanceCreationStart());
        setTimeout(() => {
            dispatch(resetLaunchInstanceValue());
            dispatch(resetUnsavedFormInfo());
            dispatch(resetActiveTabNumber());
            dispatch(resetsetStepsInfo());
        }, 2000);

        if (pendingNavigationPath) {
            navigate(pendingNavigationPath);
            setPendingNavigationPath('');
        }
    };

    const onBreadcrumbDismiss = () => {
        setBreadcrumbDialogOpen(false);
        setPendingNavigationPath('');
    };

    useEffect(() => {
        const mainContainerRef = document.getElementsByClassName('compute-router-container');
        (mainContainerRef[0] as HTMLElement).style.gap = 'unset';
        // If there's unsaved form info, restore it
        if (Object.keys(unsavedFormInfo).length !== 0) {
            launchInstanceInfo.current = { ...unsavedFormInfo };

        } else if (state?.selectedVolume) {
            const volume = state.selectedVolume;

            launchInstanceInfo.current = {
                ...initLaunchInstanceInfo,
                detailsInfo: {
                    ...initLaunchInstanceInfo.detailsInfo,
                    availabilityZone: {
                        value: state.selectedVolume.availability_zone || '',
                        error: false
                    }
                },
                resourcesInfo: {
                    ...initLaunchInstanceInfo.resourcesInfo,
                    source: {
                        ...initLaunchInstanceInfo.resourcesInfo.source,
                        bootSource: 'volume',
                        isCreateNewVolume: 'no',
                        volumeSize: volume.size?.toString() || '',
                        allocated: [volume]
                    }
                }

            };

        } else if (state?.isImage) {
            launchInstanceInfo.current = {
                ...initLaunchInstanceInfo,
                resourcesInfo: {
                    ...initLaunchInstanceInfo.resourcesInfo,
                    source: {
                        bootSource: 'image',
                        isCreateNewVolume: 'yes',
                        volumeType: '',
                        volumeSize: `${state?.imgSize} GB`,
                        isDeleteVolumeOnInstanceDelete: 'no',
                        allocated: [state?.imgDetails]
                    }
                }

            }
        } else if (state?.isVolumeSnapshot) {
            launchInstanceInfo.current = {
                ...initLaunchInstanceInfo,
                resourcesInfo: {
                    ...initLaunchInstanceInfo.resourcesInfo,
                    source: {
                        bootSource: 'volume_snapshot',
                        isCreateNewVolume: 'yes',
                        volumeType: '',
                        volumeSize: '',
                        isDeleteVolumeOnInstanceDelete: 'no',
                        allocated: [state?.volSnapShotDetails]
                    }
                }
            }
        }
        else {
            // Fresh start - reset stepper state to neutral
            const neutralSteps = [
                {
                    label: Utils.translate('compute.launchInstance.details'),
                    isError: false,
                    isComprted: false
                },
                {
                    label: Utils.translate('compute.launchInstance.resources'),
                    isError: false,
                    isComprted: false
                },
                {
                    label: Utils.translate('compute.launchInstance.networking'),
                    isError: false,
                    isComprted: false
                },
                {
                    label: Utils.translate('compute.launchInstance.optional'),
                    isError: false,
                    isComprted: false
                }
            ];
            setSteps(neutralSteps);
            dispatch(setStepsInfo(neutralSteps));
            setActiveStep(0);
        }

        return () => {
            // Always restore grid gap first, regardless of skipAutoSaveRef
            if (mainContainerRef[0])
                (mainContainerRef[0] as HTMLElement).style.gap = "var(--Grid-rowSpacing) var(--Grid-columnSpacing)";


            if (skipAutoSaveRef.current) {
                return;
            }
            dispatch(setUnsavedFormInfo(launchInstanceInfo.current));
        }
    }, []);

    useEffect(() => {
        dispatch(setActiveTabNumber(activeStep));
    }, [activeStep])

    useEffect(() => {
        if (createInstanceInfoStatus === 'succeeded') {
            if (launchInstanceResponse.status.code === 200) {
                setOpenSummaryModal(false);
                launchInstanceInfo.current = { ...initLaunchInstanceInfo };

                // Reset local stepper state immediately
                setActiveStep(0);
                const neutralSteps = [
                    {
                        label: Utils.translate('compute.launchInstance.details'),
                        isError: false,
                        isComprted: false
                    },
                    {
                        label: Utils.translate('compute.launchInstance.resources'),
                        isError: false,
                        isComprted: false
                    },
                    {
                        label: Utils.translate('compute.launchInstance.networking'),
                        isError: false,
                        isComprted: false
                    },
                    {
                        label: Utils.translate('compute.launchInstance.optional'),
                        isError: false,
                        isComprted: false
                    }
                ];
                setSteps(neutralSteps);

                dispatch(resetLaunchInstanceValue());
                dispatch(resetActiveTabNumber());
                // Reset stepper state to neutral for next time
                dispatch(resetsetStepsInfo());
                navigate('/compute/instance', {
                    state: {
                        successMessage: instanceType === 'baremetal' ? 'Baremetal created successfully' : 'Instance created successfully',
                        selectedTab: instanceType === 'baremetal' ? 'baremetal' : 'allInstances',
                    },
                });
                dispatch(fetchComputeList({ refresh: true }));
                // Also fetch baremetal list if creating baremetal instance
                if (instanceType === 'baremetal') {
                    dispatch(fetchBaremetalComputeList({ refresh: true }));
                }
                // navigate('/compute/instance', {
                //     state: {
                //         successMessage: 'Instance created successfully',
                //     },
                // });
                // dispatch(fetchComputeList({ refresh: true }));
            } else {
                updateIsCreateInstanceError(true);
                setErrorMessage(launchInstanceResponse.error.details);
            }
        }
    }, [createInstanceInfoStatus]);

    const onCancelConfirm = () => {
        setCancelDialogOpen(false);
        skipAutoSaveRef.current = true;
        dispatch(resetLaunchInstanceCreationStart());
        setTimeout(() => {
            dispatch(resetLaunchInstanceValue());
            dispatch(resetUnsavedFormInfo());
            dispatch(resetActiveTabNumber());
            dispatch(resetsetStepsInfo());
        }, 2000);

        navigate('/compute/instance');
    };
    const onCancelDismiss = () => setCancelDialogOpen(false);

    // Function to handle proceeding to next step (extracted from Next button logic)
    const proceedToNextStep = (tempSteps: any) => {
        dispatch(setLuanchInstanceCreationStart(true));
        // Save form info based on current step
        switch (activeStep) {
            case 0:
                dispatch(setUnsavedFormInfo({ ...launchInstanceInfo.current, detailsInfo: launchInstanceInfo.current.detailsInfo }));
                break;
            case 1:
                dispatch(setUnsavedFormInfo({ ...launchInstanceInfo.current, resourcesInfo: launchInstanceInfo.current.resourcesInfo }));
                break;
            case 2:
                dispatch(setUnsavedFormInfo({ ...launchInstanceInfo.current, networkingInfo: launchInstanceInfo.current.networkingInfo }));
                break;
            case 3:
                dispatch(setUnsavedFormInfo({ ...launchInstanceInfo.current, optionalInfo: launchInstanceInfo.current.optionalInfo }));
                break;
        }

        // Move to next step
        setActiveStep(activeStep === steps.length - 1 ? steps.length - 1 : (activeStep + 1));

        // Mark current step as completed
        tempSteps[activeStep].isComprted = true;

        // Check validation for all steps
        tempSteps.every((step: any) => {
            if (step.isError) {
                setIsValidInfo(false);
                return false;
            }
            return true;
        });

        if (activeStep === 2) {
            let flag = true;
            tempSteps.every((step: any) => {
                if (step.isError) {
                    flag = false;
                    return false;
                }
                return true;
            });
            setIsValidInfo(flag);
        }

        setSteps(tempSteps);
        dispatch(setStepsInfo(tempSteps));
    };

    // const setDetailsInfo = (info: DetailsFormInfo) => {
    //     launchInstanceInfo.current.detailsInfo = { ...info };
    // }
    const setDetailsInfo = (info: DetailsFormInfo) => {
        console.log("setDetailsInfo called:", info);
        dispatch(setLuanchInstanceCreationStart(true));

        const previousGpuRequired = launchInstanceInfo.current.detailsInfo.gpuRequired;
        const gpuChanged = previousGpuRequired !== info.gpuRequired;

        const previousTyp = launchInstanceInfo.current.detailsInfo.type;
        const typeChanged = previousTyp !== info.type;

        const previousAvailabilityZone = launchInstanceInfo.current.detailsInfo.availabilityZone.value;
        const newAvailabilityZone = info.availabilityZone.value;

        const isVolumeLaunch = Boolean(state?.selectedVolume);
       // const isImageLaunch = Boolean(state?.isImage);

        const availabilityZoneChanged =
            isVolumeLaunch
                ? previousAvailabilityZone !== newAvailabilityZone
                : previousAvailabilityZone !== '' &&
                previousAvailabilityZone !== newAvailabilityZone;

        launchInstanceInfo.current.detailsInfo = { ...info };


        //if (!isImageLaunch && (typeChanged || availabilityZoneChanged)) {
		if (typeChanged || availabilityZoneChanged) {

            launchInstanceInfo.current.resourcesInfo = {
                ...launchInstanceInfo.current.resourcesInfo,
                source: {
                    ...launchInstanceInfo.current.resourcesInfo.source,
                    bootSource: 'image',
                    isCreateNewVolume: 'yes',
                    volumeType: '',
                    volumeSize: '',
                    isDeleteVolumeOnInstanceDelete: 'no',
                    allocated: []
                }
            };
        }

        if (gpuChanged || typeChanged) {
            launchInstanceInfo.current.resourcesInfo = {
                ...launchInstanceInfo.current.resourcesInfo,
                flavor: {
                    allocated: []
                }
            };
        }

		//  // ALSO reset images allocated list when instance type changes
        //     if (typeChanged) {
        //         launchInstanceInfo.current.resourcesInfo = {
        //             ...launchInstanceInfo.current.resourcesInfo,
        //             source: {
        //                 ...launchInstanceInfo.current.resourcesInfo.source,
        //                 allocated: []
        //             }
        //         };
        //     }

    };

    const getResourcesInfo = (info: ResourceInfo) => {

        launchInstanceInfo.current.resourcesInfo = { ...info };
    }

    const getNetworkingInfo = (info: NetworkingInfo) => {
        launchInstanceInfo.current.networkingInfo = { ...info };
    }

    const getOptionalInfo = (info: OptionalInfo) => {
        launchInstanceInfo.current.optionalInfo = { ...info };
    }

    const createServer = (payload: LaunchInstancePayload) => {
        dispatch(createInstance(payload));
    }
    // ---- Removed the onClick functionality from the stepper as per the requirement.
    // const handleStepClick = (index: number) => {
    //     setActiveStep(index);
    //     const tempSteps = JSON.parse(JSON.stringify(steps));
    //     // Reset the clicked step state to make it active (not completed)
    //     tempSteps[index].isComprted = false;
    //     tempSteps[index].isError = false;
    //     setSteps(tempSteps);
    //     dispatch(setStepsInfo(tempSteps));

    // };
    if (createInstanceInfoStatus === 'loading') return <ECPBackdrop open={true} />;

    return (
        <>
            <ECPGrid container size={12} columns={12}>
                <ECPGrid container size={6} columns={6}
                    sx={{ justifyContent: "flex-start" }}>
                    <ECPBreadcrumb
                        pathname={`/compute/instance/${Utils.translate('compute.breadcrumb.launchInstance')}`}
                        onNavigate={handleBreadcrumbNavigate}
                    />
                </ECPGrid>
                <ECPGrid container size={6} columns={6} gap={2}
                    sx={{
                        justifyContent: "flex-end",
                        alignItems: "center"
                    }}>
                    <ECPGrid>
                        <ECPButton
                            label={'CANCEL'}
                            variant="outlined"
                            color="error"
                            sx={{width:"auto",height:"auto"}}
                            onClick={() => setCancelDialogOpen(true)}
                        />
                    </ECPGrid>
                    {
                        activeStep > 0 &&
                        <ECPGrid>
                            <ECPButton
                                label={Utils.translate('compute.launchInstance.previousCaps')}
                                variant="outlined"
                                startIcon={<ECPMuiIcon iconName="ArrowBackIos" />}
                                //size="small"
                                //color="error"
                               // type="button"
                                onClick={() => {
                                    setActiveStep(activeStep === 0 ? 0 : (activeStep - 1));
                                    const tempSteps = JSON.parse(JSON.stringify(steps));
                                    tempSteps[activeStep - 1].isComprted = false;
                                    tempSteps[activeStep - 1].isError = false;
                                    setSteps(tempSteps);
                                    dispatch(setStepsInfo(tempSteps));
                                }}
                                sx={{width:"auto",height:"auto"}}
                            />
                        </ECPGrid>
                    }
                    {
                        activeStep < steps.length - 1 &&
                        <ECPGrid>
                            <ECPButton
                                label={Utils.translate('compute.launchInstance.nextCaps')}
                                variant="outlined"
                                endIcon={<ECPArrowForwardIosIcon />}
                                sx={{width:"auto",height:"auto"}}
                                onClick={() => {
                                    const tempSteps = JSON.parse(JSON.stringify(steps));
                                    let validationFailed = false;
                                    const missingFields: string[] = [];

                                    if (activeStep === 0) {
                                        if (launchInstanceInfo.current.detailsInfo.instanceName.value === '') {
                                            missingFields.push('Instance Name');
                                        }
                                        if (launchInstanceInfo.current.detailsInfo.availabilityZone.value === '') {
                                            missingFields.push('Availability Zone');
                                        }
                                        tempSteps[activeStep].isError = missingFields.length > 0;
                                        validationFailed = tempSteps[activeStep].isError;
                                    } else if (activeStep === 1) {
                                        // Volume size and type validation only needed when creating new volume from image/snapshot
                                        if (launchInstanceInfo.current.resourcesInfo.source.bootSource === 'image' || launchInstanceInfo.current.resourcesInfo.source.bootSource === 'instance_snapshot') {
                                            // Only validate volume fields when creating new volume
                                            if (launchInstanceInfo.current.resourcesInfo.source.isCreateNewVolume === 'yes') {
                                                if (launchInstanceInfo.current.resourcesInfo.source.volumeType === 'select_volume_type') {
                                                    missingFields.push('Volume Type');
                                                }
                                                if (launchInstanceInfo.current.resourcesInfo.source.volumeSize === '' && instanceType !== 'baremetal') {
                                                    missingFields.push('Volume Size');
                                                }
                                            }
                                        }
                                        // For volume or volume_snapshot as boot source, skip volumeSize/volumeType validation
                                        // as the volume already exists with its own size and type

                                        if (launchInstanceInfo.current.resourcesInfo.source.allocated.length === 0) {
                                            missingFields.push('Boot Source');
                                        }
                                        if (launchInstanceInfo.current.resourcesInfo.flavor.allocated.length === 0) {
                                            missingFields.push('Flavor');
                                        }
                                        tempSteps[activeStep].isError = missingFields.length > 0;
                                        validationFailed = tempSteps[activeStep].isError;
                                    } else if (activeStep === 2) {
                                        // Conditional network validation:
                                        // - If no ports selected, networks are mandatory
                                        // - If ports are selected, networks become optional (ports provide connectivity)
                                        const hasNetworkPorts = launchInstanceInfo.current.networkingInfo.networkPorts.allocated.length > 0;
                                        const hasNetworks = launchInstanceInfo.current.networkingInfo.networks.allocated.length > 0;

                                        if (!hasNetworkPorts && !hasNetworks) {
                                            missingFields.push('Network or Network Port');
                                        }
                                        tempSteps[activeStep].isError = missingFields.length > 0;
                                        validationFailed = tempSteps[activeStep].isError;
                                    }

                                    if (validationFailed) {
                                        setValidationMessages(missingFields);
                                        setShowValidationConfirm(true);
                                        setNextStepOnConfirm(true);
                                        setSteps(tempSteps);
                                        dispatch(setStepsInfo(tempSteps));
                                        return;
                                    }

                                    // If validation passed, proceed normally using extracted function
                                    proceedToNextStep(tempSteps);
                                }}
                            />
                        </ECPGrid>
                    }
                    <ECPGrid>
                        <ECPButton
                            // label={instanceType === 'baremetal' ? Utils.translate('compute.launchInstance.reviewAndLaunch') : Utils.translate('compute.launchInstance.launchInstanceCaps')}
                            label={Utils.translate('compute.launchInstance.reviewAndLaunch')}
                            //variant="outlined"
                            startIcon={<ECPMuiIcon iconName="CloudUpload" />}
                            disabled={!isValidInfo}
                            sx={{width:"auto",height:"auto",
                                 background: (activeStep === steps.length - 1) && 
                                 isValidInfo ? "rgb(0, 129, 167)" : "#cdcdcd", color: "#fff" 
                                }}
                            onClick={() => {
                                setOpenSummaryModal(true);
                            }}
                        />
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>
            {isCreateInstanceError &&
                <ECPAlert
                    severity={'error'}
                    showCloseButton={false}
                    title='Error'
                    message={errorMessage}
                    sx={{ width: "100%", marginBottom: "20px" }}
                />
            }
            <ECPGrid container sx={{ width: "100%" }}>
                <ECPGrid size={12}>
                    <div className="launch-instance-stepper">
                        <div className="launch-instance-content">
                            <ECPStepper activeStep={activeStep} alternativeLabel>
                                {steps.map((step: any, idx: number) => {
                                    return (
                                        <ECPStep key={step.label}>
                                            <ECPStepLabel
                                                slots={{
                                                    stepIcon: () => step.isComprted ? step.isError
                                                                ? (
                                                                    <span className="stepper-instance-icon complete-error">
                                                                        <ECPMuiIcon
                                                                            iconName="WarningAmber"
                                                                            sx={{
                                                                                fontSize: "19px",
                                                                                position: "relative",
                                                                                bottom: "1px"
                                                                            }}
                                                                        />
                                                                    </span>
                                                                )
                                                                : (
                                                                    <span className="stepper-instance-icon complete">
                                                                        ✔
                                                                    </span>
                                                                )
                                                            : activeStep === idx
                                                                ? (
                                                                    <span className="stepper-instance-icon selected">
                                                                        {idx + 1}
                                                                    </span>
                                                                )
                                                                : (
                                                                    <span className="stepper-instance-icon incomplete">
                                                                        {idx + 1}
                                                                    </span>
                                                                )
                                                }}
                                            >
                                                <ECPTypography
                                                    variant="subtitle1"
                                                    // className={`instance-creation-step-label ${idx === activeStep ? 'active' : ''}`}
                                                    className={`instance-creation-step-label ${idx === activeStep
                                                        ? "active"
                                                        : step.isComprted
                                                            ? step.isError
                                                                ? "errorlabel"
                                                                : "completedlabel"
                                                            : "incompletelabel"
                                                        }`}>
                                                    {step.label}
                                                </ECPTypography>
                                            </ECPStepLabel>
                                        </ECPStep>
                                    )
                                })}
                            </ECPStepper>
                        </div>
                    </div>
                </ECPGrid>
                <ECPGrid size={12} key={wizardRevision} sx={{ position: "relative", top: "96px" }}>
                    {(() => {

                        switch (activeStep) {
                            case 0:
                                return <Details DetailsInfo={launchInstanceInfo.current.detailsInfo} getDetailsInfo={setDetailsInfo} />
                            case 1:
                                return <Resources DetailsStepInfo={launchInstanceInfo.current.detailsInfo} ResourceStepInfo={launchInstanceInfo.current.resourcesInfo} getResourcesInfo={getResourcesInfo} />
                            case 2:
                                return <Networking NetworkingStepInfo={Object.keys(unsavedFormInfo).length === 0 ? launchInstanceInfo.current.networkingInfo : unsavedFormInfo.networkingInfo} getNetworkingInfo={getNetworkingInfo} />
                            case 3:
                                return <Optional OptionalStepInfo={Object.keys(unsavedFormInfo).length === 0 ? launchInstanceInfo.current.optionalInfo : unsavedFormInfo.optionalInfo} getOptionalInfo={getOptionalInfo} />
                        }
                    })()}
                </ECPGrid>
            </ECPGrid>

            <Dialog
                fullWidth={true}
                maxWidth={'monitorL'}
                open={openSummaryModal}
            >
                <FinalViewInstance
                    finalInfo={launchInstanceInfo.current}
                    isError={isCreateInstanceError}
                    errorMessage={errorMessage}
                    onEdit={() => {
                        setOpenSummaryModal(false);
                        setTimeout(() => {
                            setErrorMessage('');
                            updateIsCreateInstanceError(false);
                            dispatch(resetActiveTabNumber());
                            dispatch(resetCreateInstanceResponse());
                        }, 5000
                        )
                    }}
                    onSubmit={createServer} />
            </Dialog>

            <ECPDialog
                open={cancelDialogOpen}
                title='Confrimation Popup'
                className='cancel-dialog'
                body={<div>Are you sure you want to close this process?</div>}
                actions={
                    <>
                        <ECPButton
                            onClick={onCancelDismiss}
                            label='NO'
                            variant='outlined'
                            sx={{width:"auto"}}
                        />
                        <ECPButton
                            onClick={onCancelConfirm}
                            label='YES'
                            variant='contained'
                            color='error'
                            sx={{width:"auto"}}
                        />
                    </>
                }
            />

            {/* Breadcrumb Navigation Confirmation Dialog */}
            <ECPDialog
                open={breadcrumbDialogOpen}
                title='Leave This Page?'
                className='breadcrumb-dialog'
                body={<div>You're In The Middle Of A Process. If You Go Back Now, Your Progress Will Be Lost.</div>}
                actions={
                    <>
                        
                        <ECPButton
                            onClick={onBreadcrumbConfirm}
                            label='LEAVE'
                            variant='outlined'
                            color="error"
                            sx={{
                                width:"auto",
                                fontWeight: '500 !important'
                            }}
                        />

                        <ECPButton
                            onClick={onBreadcrumbDismiss}
                            label='STAY HERE'
                            variant='contained'
                            sx={{width:"auto"}}
                        />
                    </>
                }
            />

            <ECPDialog
                open={showValidationConfirm}
                title='Mandatory Fields Missing'
                className='validation-dialog'
                body={
                    <div>
                        <p>The following mandatory fields are missing:</p>
                        <ul style={{ paddingLeft: '20px' }}>
                            {validationMessages.map((field, index) => (
                                <li key={index}>{field}</li>
                            ))}
                        </ul>
                        <p>Do you want to proceed to the next step?</p>
                    </div>
                }
                sx={{
                    '& .MuiDialogActions-root': {
                        padding: "0 20px 20px 0"
                    }
                }}
                actions={
                    <>
                        <ECPButton
                            onClick={() => {
                                setShowValidationConfirm(false);
                                setValidationMessages([]);

                                if (nextStepOnConfirm) {
                                    // Reuse the same logic from Next button
                                    const tempSteps = JSON.parse(JSON.stringify(steps));
                                    proceedToNextStep(tempSteps);
                                    setNextStepOnConfirm(false);
                                }
                            }}
                            label='YES'
                            variant='contained'
                            sx={{
                                width:"auto",
                                //backgroundColor: '#0081A7 !important', color: '#f5f5f5', 
                                fontWeight: '500 !important', 
                                fontSize: '0.937rem !important', 
                                padding: '0.5rem 1rem !important'
                            }}
                        />
                        <ECPButton
                            onClick={() => {
                                setShowValidationConfirm(false);
                                setNextStepOnConfirm(false);
                                setValidationMessages([]);
                            }}
                            label='NO'
                            variant='outlined'
                            sx={{
                                width:"auto",
                                  fontWeight: '500 !important', 
                                  fontSize: '0.937rem !important', 
                                  padding: '0.5rem 1rem !important'
                            }}
                        />

                    </>
                }
            />
            <InstanceCreationProgressDialog
                isOpen={showProgressDialog}
                onDiscard={handleProgressCancel}
                onContinue={handleProgressContinue}
            />

        </>
    )
}

export default LaunchInstance;