import React, { useEffect, useMemo, useRef, useState } from 'react';
import { 
    ECPPageHeader, 
    ECPGrid, 
    ECPPageStepper, 
    ECPTextField, 
    ECPCheckbox, 
    ECPButton,  
    ECPStack, 
    ECPMenuItem, 
    ECPAlert, 
    ECPSnackbar,
    ECPBackdrop,
    ECPDialog,
    UnsavedChangesDialog
} from "ecp-design-system";
import './create-cluster-template.scss';
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {ECPMetadataSelection} from 'ecp-design-system';
import { 
    createClusterTemplate, 
    fetchClusterTemplatesChoices, 
    resetCreateClusterTemplate, 
    updateClusterTemplate, 
    resetUpdateClusterTemplate, 
    fetchClusterTemplateDetails, 
    setUnsavedClusterTemplateFormInfo,
    resetUnsavedClusterTemplateFormInfo
} from '../../../slices/cluster-template-slice';
import { fetchKeyPairList } from '../../../slices/key-pair-list-slice';
import { fetchNetworkList, fetchSubnetList, resetSubnetList } from 'ecp-store/neutron-slice';
import { fetchFlavorList } from '../../../slices/flavor-slice';
import { fetchClusterImageList } from '../../../slices/cluster-list-slice';
import { registerTab, setUnsavedChanges } from "ecp-store/unsaved-changes-slice";
import type { MetadataSelectionInfo } from '../../images/type/types';

const CreateClusterTemplate = () => {
    const dispatch = useDispatch();
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const { mode = 'create' } = location.state || {};
    const isEditMode = mode === 'edit' || !!id;

    const [steps, setSteps] = useState<Array<{ label: string, isError: boolean, completed: boolean }>>([
        { label: 'Specification', isError: false, completed: false },
        { label: 'Topology', isError: false, completed: false }
    ]);

    const [stepOneValid, setStepOneValid] = useState<boolean>(false);
    const [stepTwoValid, setStepTwoValid] = useState<boolean>(false);

    const [activeStep, setActiveStep] = useState<number>(0);

    const [clusterTemplateName, setClusterTemplateName] = useState<string>('');
    const [orchestrationEngine, setOrchestrationEngine] = useState<string | number | ''>('');
    const [publicAttibute, setPublicAttibute] = useState<boolean>(false);
    const [hiddenAttibute, setHiddenAttibute] = useState<boolean>(false);
    const [registryEnabled, setRegistryEnabled] = useState<boolean>(false);
    const [tlsDisabled, setTlsDisabled] = useState<boolean>(false);

    const [imageID, setImageID] = useState<string | number | ''>('');
    const [keyPairID, setKeyPairID] = useState<string | number | ''>('');
    const [masterFlavor, setMasterFlavor] = useState<string | ''>('');
    const [workerFlavor, setWorkerFlavor] = useState<string | ''>('');
    const [volumeDriver, setVolumeDriver] = useState<string | ''>('');
    const [storageDrive, setStorageDrive] = useState<string | ''>('');

    const [volumeSize, setVolumeSize] = useState<number | ''>('');
    const [insecureRegistry, setInsecureRegistry] = useState<string | number | ''>('');
    const [coeOptions, setCoeOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [volumeDriverOptions, setVolumeDriverOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [storageDriveOptions, setStorageDriveOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [networkDriverOptions, setNetworkDriverOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [clusterImageOptions, setClusterImageOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [keypairOptions, setKeypairOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [externalNetworkOptions, setExternalNetworkOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [fixedNetworkOptions, setFixedNetworkOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [fixedSubnetOptions, setFixedSubnetOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [masterFlavorOptions, setMasterFlavorOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [workerFlavorOptions, setWorkerFlavorOptions] = useState<Array<{ label: string; value: any }>>([]);

    const [networkDriver, setNetworkDriver] = useState<string | ''>('');
    const [httpProxy, setHttpProxy] = useState<string | ''>('');
    const [httpsProxy, setHttpsProxy] = useState<string | ''>('');
    const [noProxyValue, setNoProxyValue] = useState<string | ''>('');
    const [externalNetworkID, setExternalNetworkID] = useState<string | ''>('');
    const [fixedNetwork, setFixedNetwork] = useState<string | ''>('');
    const [fixedSubnet, setFixedSubnet] = useState<string | ''>('');
    const [dnsName, setDnsName] = useState<string | number | ''>('');
    const [masterLB, setMasterLB] = useState<boolean>(false);
    const [floatingIP, setFloatingIP] = useState<boolean>(false);
    const [labels, setLabels] = useState<MetadataSelectionInfo[]>([]);

    const [cancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
    const [snackbarProps, setSnackbarProps] = useState<{ open: boolean; severity: string; title: string }>({ open: false, severity: '', title: '' });
    const [loadingOperation, setLoadingOperation] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [fetchedTemplateData, setFetchedTemplateData] = useState<any>(null);

    // Validation confirmation dialog states
    const [showValidationConfirm, setShowValidationConfirm] = useState<boolean>(false);
    const [nextStepOnConfirm, setNextStepOnConfirm] = useState<boolean>(false);
    const [validationMessages, setValidationMessages] = useState<string[]>([]);

    // Get current tab ID from tab manager
    const activeTabId = useSelector((state: ReturnType<typeof store.getState>) => 
        state.tabManagerReducer?.activeTabId
    );

    // Register this tab for unsaved changes tracking
 useEffect(() => {
    if (activeTabId) {
        dispatch(registerTab({
            tabId: activeTabId,
            url: location.pathname,
            tabName: 'Create Cluster Template', // Add tab name for better display
            cleanupAction: () => {
                    resetFormToInitialState();
                console.log('Cleaning up create cluster template form');
                dispatch(resetUnsavedClusterTemplateFormInfo());
            }
        }));
    }

    // IMPORTANT: Remove unregisterTab from cleanup!
    // We only want to unregister when the tab is actually closed, not when component unmounts
    return () => {
        // Do NOT unregister here
        console.log('CreateClusterTemplate component unmounting, but keeping tab data for:', activeTabId);
    };
}, [activeTabId, dispatch, location.pathname]);
    // Function to check if form has unsaved changes
    const hasUnsavedChanges = useMemo(() => {
        const hasBasicChanges = 
            clusterTemplateName !== '' ||
            orchestrationEngine !== '' ||
            publicAttibute !== false ||
            hiddenAttibute !== false ||
            registryEnabled !== false ||
            tlsDisabled !== false ||
            imageID !== '' ||
            keyPairID !== '' ||
            masterFlavor !== '' ||
            workerFlavor !== '' ||
            volumeDriver !== '' ||
            storageDrive !== '' ||
            volumeSize !== '' ||
            insecureRegistry !== '' ||
            networkDriver !== '' ||
            httpProxy !== '' ||
            httpsProxy !== '' ||
            noProxyValue !== '' ||
            externalNetworkID !== '' ||
            fixedNetwork !== '' ||
            fixedSubnet !== '' ||
            dnsName !== '' ||
            masterLB !== false ||
            floatingIP !== false ||
            labels.length > 0;

        return hasBasicChanges;
    }, [
        clusterTemplateName, orchestrationEngine, publicAttibute, hiddenAttibute,
        registryEnabled, tlsDisabled, imageID, keyPairID, masterFlavor, workerFlavor,
        volumeDriver, storageDrive, volumeSize, insecureRegistry, networkDriver,
        httpProxy, httpsProxy, noProxyValue, externalNetworkID, fixedNetwork,
        fixedSubnet, dnsName, masterLB, floatingIP, labels
    ]);

    // Update unsaved changes status in store whenever form changes
    useEffect(() => {
        if (activeTabId) {
            dispatch(setUnsavedChanges({
                tabId: activeTabId,
                hasUnsavedChanges: hasUnsavedChanges
            }));
        }
    }, [hasUnsavedChanges, activeTabId, dispatch]);

    //tab switch data persistance states
    const clusterTempFormData = useMemo(()=>({
      clusterTemplateName,
      orchestrationEngine,
      publicAttibute,
      hiddenAttibute,
      registryEnabled,
      tlsDisabled,
      imageID,
      workerFlavor,
      keyPairID,
      masterFlavor,
      volumeDriver,
      storageDrive,
      volumeSize,
      insecureRegistry,
      networkDriver,
      httpProxy,
      httpsProxy,
      noProxyValue,
      externalNetworkID,
      fixedNetwork,
      fixedSubnet,
      dnsName,
      masterLB,
      floatingIP,
      labels,
    }),[clusterTemplateName,
      orchestrationEngine,
      publicAttibute,
      hiddenAttibute,
      registryEnabled,
      tlsDisabled,
      imageID,
      workerFlavor,
      keyPairID,
      masterFlavor,
      volumeDriver,
      storageDrive,
      volumeSize,
      insecureRegistry,
      networkDriver,
      httpProxy,
      httpsProxy,
      noProxyValue,
      externalNetworkID,
      fixedNetwork,
      fixedSubnet,
      dnsName,
      masterLB,
      floatingIP,
      labels,])
    
    const latestRef = useRef({});
    const skipAutoSaveRef = useRef(false);

    const handleStepClick = (index: number) => setActiveStep(index);

    type RootState = ReturnType<typeof store.getState>;

    const createClusterTemplateResponse = useSelector((state: RootState) => state.clusterTemplateListReducer.createClusterTemplateData);
    const createClusterTemplateStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.createClusterTemplateStatus);
    const createClusterTemplateError = useSelector((state: RootState) => state.clusterTemplateListReducer.error);

    const updateClusterTemplateResponse = useSelector((state: RootState) => state.clusterTemplateListReducer.updateClusterTemplateData);
    const updateClusterTemplateStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.updateClusterTemplateStatus);

    const clusterTemplateChoicesList = useSelector((state: RootState) => state.clusterTemplateListReducer.clusterTemplateChoicesData);
    const clusterTemplateChoicesStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.clusterTemplateChoicesStatus);
    const unsavedFormInfo = useSelector((state: RootState) => state.clusterTemplateListReducer.unsavedFormInfo);

    const clusterImageList = useSelector((state: RootState) => state.clusterListReducer.clusterImageListData);
    const clusterImageListStatus = useSelector((state: RootState) => state.clusterListReducer.clusterImageListStatus);

    const keyPairList = useSelector((state: RootState) => state.keyPairListReducer.items);
    const keyPairStatus = useSelector((state: RootState) => state.keyPairListReducer.status);

    const fixedNetworkList = useSelector((state: RootState) => state.neutronSliceReducer.items);
    const fixedNetworkListStatus = useSelector((state: RootState) => state.neutronSliceReducer.status);
    const fixedSubnetList = useSelector((state: RootState) => state.neutronSliceReducer?.subnetItems);

    useEffect(() => {
        if (isEditMode && id && !fetchedTemplateData) {
            const fetchTemplateDetails = async () => {
                setIsLoading(true);
                try {
                    const result = await dispatch(fetchClusterTemplateDetails(id)).unwrap();
                    if (result?.data) {
                        setFetchedTemplateData(result.data);
                        if(unsavedFormInfo){
                            setClusterTemplateName(
                              unsavedFormInfo?.clusterTemplateName
                            );
                            setOrchestrationEngine(
                              unsavedFormInfo.orchestrationEngine
                            );
                            setPublicAttibute(
                              unsavedFormInfo.setPublicAttibute
                            );
                            setHiddenAttibute(unsavedFormInfo.hiddenAttibute);
                            setRegistryEnabled(unsavedFormInfo.registryEnabled);
                            setTlsDisabled(unsavedFormInfo.tlsDisabled);
                            setImageID(unsavedFormInfo.imageID);
                            setWorkerFlavor(unsavedFormInfo.workerFlavor);
                            setKeyPairID(unsavedFormInfo.keyPairID);
                            setMasterFlavor(unsavedFormInfo.masterFlavor);
                            setVolumeDriver(unsavedFormInfo.volumeDriver);
                            setStorageDrive(unsavedFormInfo.storageDrive);
                            setVolumeSize(unsavedFormInfo.volumeSize);
                            setInsecureRegistry(
                              unsavedFormInfo.insecureRegistry
                            );
                            setNetworkDriver(unsavedFormInfo.networkDriver);
                            setHttpProxy(unsavedFormInfo.httpProxy);
                            setHttpsProxy(unsavedFormInfo.httpsProxy);
                            setNoProxyValue(unsavedFormInfo.noProxyValue);
                            setExternalNetworkID(
                              unsavedFormInfo.externalNetworkID
                            );
                            setFixedNetwork(unsavedFormInfo.fixedNetwork);
                            setFixedSubnet(unsavedFormInfo.fixedSubnet);
                            setDnsName(unsavedFormInfo.dnsName);
                            setMasterLB(unsavedFormInfo.masterLB);
                            setFloatingIP(unsavedFormInfo.floatingIP);
                            setLabels(unsavedFormInfo.labels);
                        }
                        else{
                            mapDataToFormFields(result.data);
                        }
                    }
                } catch (error) {
                    console.error('Failed to fetch template details:', error);
                    setSnackbarProps({
                        open: true,
                        severity: 'error',
                        title: 'Failed to load template details'
                    });
                } finally {
                    setIsLoading(false);
                }
            };
            fetchTemplateDetails();
        }
    }, [isEditMode, id, dispatch, fetchedTemplateData]);

    const mapDataToFormFields = (data: any) => {
        if (!data) return;

        setClusterTemplateName(data?.name || '');
        setOrchestrationEngine(data?.cluster_type?.coe || '');
        setPublicAttibute(data?.cluster_type?.public === 'Yes');
        setHiddenAttibute(false); 
        setRegistryEnabled(data?.cluster_type?.registry_enabled === 'Yes');
        setTlsDisabled(data?.cluster_type?.tls_disabled === 'Yes');

        setImageID(data?.node_spec?.image_id || '');
        setKeyPairID(data?.node_spec?.keypair || '');
        setWorkerFlavor(data?.node_spec?.flavor_id || '');
        setMasterFlavor(data?.node_spec?.master_flavor_id || '');
        setVolumeDriver(data?.node_spec?.volume_driver || '');
        setStorageDrive(data?.node_spec?.docker_storage_driver || '');
        
        const volumeSizeValue = data?.node_spec?.docker_volume_size || '';
        const numericMatch = volumeSizeValue.toString().match(/(\d+)/);
        setVolumeSize(numericMatch ? Number(numericMatch[1]) : '');
        
        setInsecureRegistry(data?.node_spec?.insecure_registry === '-' ? '' : data?.node_spec?.insecure_registry || '');

        setNetworkDriver(data?.network?.network_driver || '');
        setHttpProxy(data?.network?.http_proxy === '-' ? '' : data?.network?.http_proxy || '');
        setHttpsProxy(data?.network?.https_proxy === '-' ? '' : data?.network?.https_proxy || '');
        setNoProxyValue(data?.network?.no_proxy === '-' ? '' : data?.network?.no_proxy || '');
        setExternalNetworkID(data?.network?.external_network_id || 'Magnum-Test');
        setFixedNetwork(data?.network?.fixed_network || '');
        setFixedSubnet(data?.network?.fixed_subnet || '');
        setDnsName(data?.network?.dns);
        setMasterLB(data?.network?.master_lb_enabled === 'Yes');
        setFloatingIP(data?.network?.floating_ip_enabled === 'Yes');

        if (data?.labels && typeof data.labels === 'object') {
            const labelArray: Array<{ key: string; value: string }> = [];
            Object.entries(data.labels).forEach(([key, value]) => {
                if (key && value !== undefined && value !== null) {
                    labelArray.push({ 
                        key, 
                        value: String(value) 
                    });
                }
            });
            setLabels(labelArray);
        }

        if (data?.name && data?.cluster_type?.coe && data?.node_spec?.image_id) {
            setStepOneValid(true);
        }
        if (data?.network?.external_network_id) {
            setStepTwoValid(true);
        }

        setSteps([
            { 
                label: 'Specification', 
                isError: !(data?.name && data?.cluster_type?.coe && data?.node_spec?.image_id), 
                completed: !!(data?.name && data?.cluster_type?.coe && data?.node_spec?.image_id) 
            },
            { 
                label: 'Topology', 
                isError: !data?.network?.external_network_id, 
                completed: !!data?.network?.external_network_id 
            }
        ]);
    };

    useEffect(() => {
        if (clusterTemplateChoicesStatus === 'idle') {
            dispatch(fetchClusterTemplatesChoices({ refresh: true }));
        }
    }, [clusterTemplateChoicesStatus, dispatch]);

    useEffect(() => {
        if (clusterTemplateChoicesList?.data) {
            setCoeOptions(clusterTemplateChoicesList.data.coe.map((t: any) => ({ label: t.label, value: t.value })));
            setVolumeDriverOptions(clusterTemplateChoicesList.data.volume_driver.map((t: any) => ({ label: t.label, value: t.value })));
            setStorageDriveOptions(clusterTemplateChoicesList.data.docker_storage_driver.map((t: any) => ({ label: t.label, value: t.value })));
            setNetworkDriverOptions(clusterTemplateChoicesList.data.network_driver.map((t: any) => ({ label: t.label, value: t.value })));
        }
    }, [clusterTemplateChoicesList]);

    useEffect(() => {
        if (clusterImageListStatus === 'idle') dispatch(fetchClusterImageList({ refresh: true }));
    }, [clusterImageListStatus, dispatch]);

    useEffect(() => {
        if (clusterImageList?.data) {
            setClusterImageOptions(clusterImageList.data.map((ci: any) => ({ label: ci.name, value: ci.id })));
        }
    }, [clusterImageList]);

    useEffect(() => {
        if (keyPairStatus === 'idle') dispatch(fetchKeyPairList({ refresh: true }));
    }, [keyPairStatus, dispatch]);

    useEffect(() => {
        if (keyPairList?.data) {
            setKeypairOptions(keyPairList.data.map((kp: any) => ({ label: kp.name, value: kp.name })));
        }
    }, [keyPairList]);

    useEffect(() => {
        if (fixedNetworkListStatus === 'idle') {
            if (typeof fetchNetworkList === 'function') {
                dispatch(fetchNetworkList({ refresh: false }));
            } else {
                console.warn('fetchNetworkList is not available from remote ecp-network');
            }
        }
    }, [fixedNetworkListStatus, dispatch]);

    useEffect(() => {
        if (fixedNetworkList?.data) {
            setExternalNetworkOptions(fixedNetworkList.data.filter((n: any) => n?.external?.toUpperCase() === 'YES').map((m: any) => ({ label: m.name, value: m.id })));
            setFixedNetworkOptions(fixedNetworkList.data.filter((n: any) => n?.shared?.toUpperCase() === 'YES').map((m: any) => ({ label: m.name, value: m.id })));
        }
    }, [fixedNetworkList]);

    const flavorList = useSelector((state: RootState) => state.flavorReducer.items);
    const flavorListStatus = useSelector((state: RootState) => state.flavorReducer.status);

    useEffect(() => {
        if (flavorListStatus === 'idle') {
            dispatch(fetchFlavorList({ refresh: false }));
        }
    }, [flavorListStatus, dispatch]);

    useEffect(() => {
        const items = flavorList?.data || flavorList || [];
        if (items) {
            setMasterFlavorOptions((items || []).map((a: any) => ({ label: a.name, value: a.name })));
            setWorkerFlavorOptions((items || []).map((a: any) => ({ label: a.name, value: a.name })));
        }
    }, [flavorList]);

    useEffect(() => {
        if (fixedNetwork) {
            dispatch(fetchSubnetList(String(fixedNetwork)));
        }
    }, [fixedNetwork, dispatch]);

    useEffect(() => {
        if (fixedSubnetList?.data) {
            dispatch(resetSubnetList());
            setFixedSubnetOptions(fixedSubnetList.data.map((s: any) => ({ label: s.name, value: s.id })));
        }
    }, [fixedSubnetList]);

    const navigate = useNavigate();
    const breadcrumbList = useSelector((state: RootState) => state.breadcrumbList ?? [
        { name: 'Container Infra', path: 'infra' }, 
        { name: 'Cluster Templates', path: 'cluster-templates' }, 
        { name: isEditMode ? 'Edit' : 'Create', path: 'create-cluster-template' }
    ]);

   const onCancel = () => {
    setCancelDialogOpen(true);
    // Don't reset here - only when user confirms
};

const onCancelConfirm = () => { 
    console.log("checkdialog");
    
    // Reset the appropriate action based on mode
    if (isEditMode) {
        dispatch(resetUpdateClusterTemplate());
    } else {
        dispatch(resetCreateClusterTemplate());
    }
    
    setCancelDialogOpen(false); 
    skipAutoSaveRef.current = true;
    
    // Clear unsaved changes status when cancelling
    if (activeTabId) {
        dispatch(setUnsavedChanges({
            tabId: activeTabId,
            hasUnsavedChanges: false
        }));
    }
    
    // Clear form data from store
    dispatch(resetUnsavedClusterTemplateFormInfo());
    
    // Reset all form state to initial values
    resetFormToInitialState();
    console.log("check its happening")
    navigate('/infra/cluster-templates'); 
};

// Add this helper function to reset all form state
const resetFormToInitialState = () => {
    setClusterTemplateName('');
    setOrchestrationEngine('');
    setPublicAttibute(false);
    setHiddenAttibute(false);
    setRegistryEnabled(false);
    setTlsDisabled(false);
    setImageID('');
    setKeyPairID('');
    setMasterFlavor('');
    setWorkerFlavor('');
    setVolumeDriver('');
    setStorageDrive('');
    setVolumeSize('');
    setInsecureRegistry('');
    setNetworkDriver('');
    setHttpProxy('');
    setHttpsProxy('');
    setNoProxyValue('');
    setExternalNetworkID('');
    setFixedNetwork('');
    setFixedSubnet('');
    setDnsName('');
    setMasterLB(false);
    setFloatingIP(false);
    setLabels([]);
    setActiveStep(0);
    setStepOneValid(false);
    setStepTwoValid(false);
    setSteps([
        { label: 'Specification', isError: false, completed: false },
        { label: 'Topology', isError: false, completed: false }
    ]);

    // Clear any validation dialogs
    setShowValidationConfirm(false);
    setValidationMessages([]);
    setNextStepOnConfirm(false);
};
    const onCancelDismiss = () => setCancelDialogOpen(false);
    const onBack = () => {
        setSteps([
            { label: 'Specification', isError: !stepOneValid, completed: stepOneValid },
            { label: 'Topology', isError: !stepTwoValid, completed: stepTwoValid }
        ])
        setActiveStep((s) => Math.max(0, s - 1));
    }

    // Function to handle proceeding to next step (extracted logic)
    const proceedToNextStep = () => {
        setSteps([
            { label: 'Specification', isError: !stepOneValid, completed: stepOneValid },
            { label: 'Topology', isError: !stepTwoValid, completed: stepTwoValid }
        ])
        setActiveStep((s) => Math.min(1, s + 1));
    };

    const onNext = () => {
        const missingFields: string[] = [];

        if (activeStep === 0) {
            // Step 1 validation - Specification
            if (!clusterTemplateName) {
                missingFields.push('Cluster Template Name');
            }
            if (!orchestrationEngine) {
                missingFields.push('Container Orchestration Engine');
            }
            if (!imageID) {
                missingFields.push('ImageID');
            }
            if (!storageDrive) {
                missingFields.push('Docker Storage Drive');
            }

            if (missingFields.length > 0) {
                setValidationMessages(missingFields);
                setShowValidationConfirm(true);
                setNextStepOnConfirm(true);

                // Update step error state
                setSteps([
                    { label: 'Specification', isError: true, completed: false },
                    { label: 'Topology', isError: !stepTwoValid, completed: stepTwoValid }
                ]);
                return;
            }
        }

        // If validation passed, proceed to next step
        proceedToNextStep();
    }

    const onSubmit = () => {
        let labelsStr = '';
        labels.forEach((l, index) => {
            if(index === 0) {
                labelsStr += l.key + '=' + l.value;
            } else {
                labelsStr += ',' + l.key + '=' + l.value;
            }
        });
        
        const payload = {
            "name": clusterTemplateName,
            "coe": orchestrationEngine,
            "public": publicAttibute,
            "hidden": hiddenAttibute,
            "registry_enabled": registryEnabled,
            "tls_disabled": tlsDisabled,
            "image_id": imageID,
            "flavor_id": workerFlavor,
            "keypair_id": keyPairID,
            "master_flavor_id": masterFlavor,
            "volume_driver": volumeDriver,
            "docker_storage_driver": storageDrive,
             ...(volumeSize !== '' && {
                "docker_volume_size": volumeSize,
            }),
            // "docker_volume_size": volumeSize,
            "insecure_registry": insecureRegistry,
            "network_driver": networkDriver,
            "http_proxy": httpProxy,
            "https_proxy": httpsProxy,
            "no_proxy": noProxyValue,
            "external_network_id": externalNetworkID,
            "fixed_network": fixedNetwork,
            "fixed_subnet": fixedSubnet,
            "dns_nameserver": dnsName,
            "master_lb_enabled": masterLB,
            "floating_ip_enabled": floatingIP,
            "labels": labelsStr
        };

        if (isEditMode && id) {
            dispatch(updateClusterTemplate({ 
                templateId: id, 
                payload 
            })).then(() => {
                // After successful update, mark that there are no unsaved changes
                if (activeTabId) {
                    dispatch(setUnsavedChanges({
                        tabId: activeTabId,
                        hasUnsavedChanges: false
                    }));
                }
            });
        } else {
            dispatch(createClusterTemplate(payload)).then(() => {
                // After successful creation, mark that there are no unsaved changes
                if (activeTabId) {
                    dispatch(setUnsavedChanges({
                        tabId: activeTabId,
                        hasUnsavedChanges: false
                    }));
                }
            });
        }
    };

    useEffect(() => {
        if (clusterTemplateName !== '' && orchestrationEngine !== '' && imageID !== '') {
            setStepOneValid(true);
            setSteps((prev)=>{
            return prev.map((el)=>el.label==='Specification' ?  {...el, isError: false, completed: stepOneValid }:el);
            })
        }
    }, [clusterTemplateName, orchestrationEngine, imageID]);

    useEffect(() => {
        if (externalNetworkID !== '') {
            setStepTwoValid(true);
            setSteps((prev)=>{
            return prev.map((el)=>el.label==='Topology' ?  {...el, isError: false, completed: stepTwoValid }:el);
            })
        }
    }, [externalNetworkID]);

    useEffect(() => {
        if (createClusterTemplateStatus === 'loading' || updateClusterTemplateStatus === 'loading') {
            setLoadingOperation(isEditMode ? 'Updating template...' : 'Creating template...');
        } else if (createClusterTemplateStatus === 'succeeded') {
            if (createClusterTemplateResponse?.status?.code === 200 || createClusterTemplateResponse?.status?.code === 201 || createClusterTemplateResponse?.status?.code === 202) {
                
                // Clear unsaved changes status
                if (activeTabId) {
                    dispatch(setUnsavedChanges({
                        tabId: activeTabId,
                        hasUnsavedChanges: false
                    }));
                }
                
                dispatch(resetCreateClusterTemplate());
                skipAutoSaveRef.current = true;
                setTimeout(() => {
                  dispatch(resetUnsavedClusterTemplateFormInfo());
                }, 1000);
                navigate('/infra/cluster-templates', {
                    state: { successMsg: 'Cluster Template created successfully.' }
                });
            } else {
                const errorMsg = createClusterTemplateError?.error?.details || createClusterTemplateError?.message || 'Unknown error';
                setSnackbarProps({ open: true, severity: 'error', title: `Failed to create Cluster Template: ${errorMsg}` });
                setTimeout(() => {
                    setSnackbarProps({ open: false, severity: '', title: '' });
                }, 60000);
                dispatch(resetCreateClusterTemplate());
            }
            setLoadingOperation('');
        } else if (createClusterTemplateStatus === 'failed') {
            const errorMsg = createClusterTemplateError?.error?.details || createClusterTemplateError?.message || 'Unknown error';
            setSnackbarProps({ open: true, severity: 'error', title: `Failed to create Cluster Template: ${errorMsg}` });
            setTimeout(() => {
                setSnackbarProps({ open: false, severity: '', title: '' });
            }, 60000);
            dispatch(resetCreateClusterTemplate());
            setLoadingOperation('');
        }
        
        if (updateClusterTemplateStatus === 'succeeded') {
            if (updateClusterTemplateResponse?.status?.code === 200 || 
updateClusterTemplateResponse?.status?.code === 201 || 
updateClusterTemplateResponse?.status?.code === 202) {
                setSnackbarProps({ open: true, severity: 'success', title: 'Cluster Template updated successfully.' });
                
                // Clear unsaved changes status
                if (activeTabId) {
                    dispatch(setUnsavedChanges({
                        tabId: activeTabId,
                        hasUnsavedChanges: false
                    }));
                }
                
                dispatch(resetUpdateClusterTemplate());
                skipAutoSaveRef.current = true;
                // Show success message for 3 seconds, then navigate and refresh
                setTimeout(() => {
                    dispatch(resetUnsavedClusterTemplateFormInfo());
                   
                    navigate('/infra/cluster-templates');
                }, 3000);
                setTimeout(() => {
                  dispatch(resetUnsavedClusterTemplateFormInfo());
                }, 1000);
                navigate('/infra/cluster-templates', {
                    state: { successMsg: 'Cluster Template updated successfully.' }
                });
            } else {
                const errorMsg = updateClusterTemplateResponse?.error?.details || updateClusterTemplateResponse?.message || 'Unknown error';
                setSnackbarProps({ open: true, severity: 'error', title: `Failed to update Cluster Template: ${errorMsg}` });
                setTimeout(() => {
                    setSnackbarProps({ open: false, severity: '', title: '' });
                }, 60000);
                dispatch(resetUpdateClusterTemplate());
            }
            setLoadingOperation('');
        } else if (updateClusterTemplateStatus === 'failed') {
            const errorMsg = updateClusterTemplateResponse?.error?.details || updateClusterTemplateResponse?.message || 'Unknown error';
            setSnackbarProps({ open: true, severity: 'error', title: `Failed to update Cluster Template: ${errorMsg}` });
            setTimeout(() => {
                setSnackbarProps({ open: false, severity: '', title: '' });
            }, 60000);
            dispatch(resetUpdateClusterTemplate());
            setLoadingOperation('');
        }
    }, [
        createClusterTemplateStatus, 
        createClusterTemplateResponse, 
        createClusterTemplateError,
        updateClusterTemplateStatus,
        updateClusterTemplateResponse,
        isEditMode,
        dispatch,
        navigate,
        activeTabId
    ]);

    const headerActions = [
        { id: 'cancel', 
            label: 'Cancel',
             onClick: onCancel,
             variant: 'outlined' ,
             color:"error",
            width:'auto',},
        (activeStep === 1) ? { 
            id: 'back', 
            label: 'Back', 
            iconName: 'ArrowBackIos', 
            iconPosition: 'before' as const, 
            onClick: onBack, 
            variant: 'outlined' ,
            width:'auto',
        } : { 
            id: 'next', 
            label: 'Next', 
            iconName: 'ArrowForwardIos', 
            iconPosition: 'after' as const, 
            onClick: onNext, 
            variant: 'outlined',
           width:'auto',
        },
        { 
            id: 'submit', 
            label: isEditMode ? 'Update Cluster Template' : 'Create Cluster Template', 
            iconName: isEditMode ? 'Save' : 'add-circle-outline', 
            iconPosition: 'before' as const, 
            onClick: onSubmit, 
            variant: 'contained', 
            disabled: !(stepOneValid && stepTwoValid) ,
            width:'auto',
        },
    ].filter(Boolean) as any;

    const getTemplateName = () => {
        const MAX_NAME_LENGTH = 30; 
        
        if (isEditMode) {
            let templateName = '';
            
            if (fetchedTemplateData?.name) {
                templateName = fetchedTemplateData.name;
            }
            
            if (templateName) {
                const displayName = templateName.length > MAX_NAME_LENGTH
                    ? templateName.substring(0, MAX_NAME_LENGTH) + '...'
                    : templateName;
                return `Edit - ${displayName}`;
            }
            return 'Edit Cluster Template';
        }
        return 'Create Cluster Template';
    };

    const onLabelsSelect = (info: MetadataSelectionInfo[]) => {
        setLabels(info);
    };
    
    useEffect(() => {
        if (fetchedTemplateData?.labels) {
            const initialLabels = Object.entries(fetchedTemplateData.labels).map(([key, value]) => ({
                key: key,
                value: value as string,
                isSelect: false
            }));
            setLabels(initialLabels);
        }
    }, [fetchedTemplateData]);

    //value persistence on tab change
    useEffect(() => {
        const payload = {
            ...clusterTempFormData,
            activeStep,
            steps,
            stepOneValid,
            stepTwoValid
        };
        latestRef.current = payload;
    }, [clusterTempFormData, activeStep, steps,stepOneValid,stepTwoValid]);

    useEffect(() => {
        if (unsavedFormInfo) {
            setClusterTemplateName(unsavedFormInfo?.clusterTemplateName);
            setOrchestrationEngine(unsavedFormInfo.orchestrationEngine);
            setPublicAttibute(unsavedFormInfo.setPublicAttibute);
            setHiddenAttibute(unsavedFormInfo.hiddenAttibute);
            setRegistryEnabled(unsavedFormInfo.registryEnabled);
            setTlsDisabled(unsavedFormInfo.tlsDisabled);
            setImageID(unsavedFormInfo.imageID);
            setWorkerFlavor(unsavedFormInfo.workerFlavor);
            setKeyPairID(unsavedFormInfo.keyPairID);
            setMasterFlavor(unsavedFormInfo.masterFlavor);
            setVolumeDriver(unsavedFormInfo.volumeDriver);
            setStorageDrive(unsavedFormInfo.storageDrive);
            setVolumeSize(unsavedFormInfo.volumeSize);
            setInsecureRegistry(unsavedFormInfo.insecureRegistry);
            setNetworkDriver(unsavedFormInfo.networkDriver);
            setHttpProxy(unsavedFormInfo.httpProxy);
            setHttpsProxy(unsavedFormInfo.httpsProxy);
            setNoProxyValue(unsavedFormInfo.noProxyValue);
            setExternalNetworkID(unsavedFormInfo.externalNetworkID);
            setFixedNetwork(unsavedFormInfo.fixedNetwork);
            setFixedSubnet(unsavedFormInfo.fixedSubnet);
            setDnsName(unsavedFormInfo.dnsName);
            setMasterLB(unsavedFormInfo.masterLB);
            setFloatingIP(unsavedFormInfo.floatingIP);
            setLabels(unsavedFormInfo.labels);

            setActiveStep(unsavedFormInfo?.activeStep);
            setSteps(unsavedFormInfo?.steps);
            setStepOneValid(unsavedFormInfo?.stepOneValid);
            setStepTwoValid(unsavedFormInfo?.stepTwoValid);
        }
        return () => {
            if (skipAutoSaveRef.current) {
                return;
            }
            dispatch(setUnsavedClusterTemplateFormInfo(latestRef.current));
        };
    }, []);

    return (
        <>
            {snackbarProps.open && (
                <ECPSnackbar 
                    open={true} 
                    autoHideDuration={60000}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                >
                    <ECPAlert 
                        severity={snackbarProps.severity === "success" ? 'success' : 'error'}
                        variant="filled"
                        title={snackbarProps.title}
                        showCloseButton={false}
                    />
                </ECPSnackbar>
            )}
            
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={isLoading || createClusterTemplateStatus === 'loading' || updateClusterTemplateStatus === 'loading' || loadingOperation !== ''}
            />
            
            <ECPGrid container size={14} rowSpacing={0}>
                <ECPPageHeader
                    breadcrumbList={breadcrumbList}
                    pageHeadingName={getTemplateName()}
                    onNavigate={(path: string) => {
                        const isValueChanged = clusterTemplateName || orchestrationEngine || publicAttibute || hiddenAttibute || registryEnabled || tlsDisabled || imageID || workerFlavor || keyPairID ||
                            masterFlavor || volumeDriver || storageDrive || volumeSize || insecureRegistry || networkDriver || httpProxy || httpsProxy || noProxyValue || externalNetworkID || fixedNetwork ||
                            fixedSubnet || dnsName || masterLB || floatingIP || labels.length >= 1;
                        if(isValueChanged){
                            onCancel();
                        }
                        else{
                            skipAutoSaveRef.current = true;
                            setTimeout(() => {
                                dispatch(resetUnsavedClusterTemplateFormInfo());
                            }, 1000);
                            navigate(path);
                        }                       
                    }}
                    actions={headerActions}
                />
                <ECPPageStepper
                    steps={steps}
                    activeStep={activeStep}
                    onStepClick={handleStepClick}
                />
                {/* create cluster block */}
                <ECPGrid size={12}>
                    {activeStep === 0 && (
                        <ECPGrid container columns={12} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                            sx={{ paddingTop: '24px' }}>
                            <ECPGrid container component="form" size={8} columns={8} offset={2} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
                                <ECPGrid size={4}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Basic Information*</h6>
                                    <ECPTextField
                                        fullWidth={true} 
                                        placeholder='Name of the cluster'
                                        label="Cluster Template Name"
                                        required
                                        variant="outlined"
                                        value={clusterTemplateName}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { 
                                            setClusterTemplateName(e.target.value); 
                                        }}
                                    />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ alignContent: 'flex-end' }}>
                                    <ECPTextField 
                                        select
                                        fullWidth={true} 
                                        required
                                        label="Container Orchestration Engine"
                                        variant='outlined'
                                        value={orchestrationEngine}
                                        onChange={(e: any) => setOrchestrationEngine(e.target.value)}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select COE</em>
                                        </ECPMenuItem>
                                        {coeOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={8}>
                                    <ECPStack direction={'row'} sx={{ marginBottom: '32px' }}>
                                        <ECPCheckbox
                                            label="Public"
                                            checked={publicAttibute}
                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setPublicAttibute(checked)}
                                        />
                                        <ECPCheckbox
                                            label="Hidden"
                                            checked={hiddenAttibute}
                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setHiddenAttibute(checked)}
                                        />
                                        <ECPCheckbox
                                            label="Registry Enabled"
                                            checked={registryEnabled}
                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setRegistryEnabled(checked)}
                                        />
                                        <ECPCheckbox
                                            label="TLS Disabled"
                                            checked={tlsDisabled}
                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setTlsDisabled(checked)}
                                        />
                                    </ECPStack>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Node Specification*</h6>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        label="ImageID"
                                        variant='outlined'
                                        value={imageID}
                                        onChange={(e: any) => setImageID(e.target.value)}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Image</em>
                                        </ECPMenuItem>
                                        {clusterImageOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ alignContent: 'flex-end' }}>
                                    <ECPTextField 
                                        select
                                        label="Key pair" 
                                        fullWidth={true}
                                        value={keyPairID}
                                        variant='outlined'
                                        onChange={(e: any) => setKeyPairID(e.target.value)}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Keypair</em>
                                        </ECPMenuItem>
                                        {keypairOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        variant='outlined'
                                        label="Flavor"
                                        value={workerFlavor}
                                        onChange={(e: any) => { setWorkerFlavor(e.target.value); }}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Choose the flavor for the node</em>
                                        </ECPMenuItem>
                                        {workerFlavorOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        variant='outlined'
                                        label="Master Flavor"
                                        value={masterFlavor}
                                        onChange={(e: any) => { setMasterFlavor(e.target.value); }}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Choose the flavor for the Master node</em>
                                        </ECPMenuItem>
                                        {masterFlavorOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        label="Volume driver" 
                                        fullWidth={true}
                                        value={volumeDriver}
                                        variant='outlined'
                                        onChange={(e: any) => setVolumeDriver(e.target.value)}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Volume Driver</em>
                                        </ECPMenuItem>
                                        {volumeDriverOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        label="Docker Storage Drive" 
                                        fullWidth={true}
                                        value={storageDrive}
                                        variant='outlined' 
                                        required
                                        onChange={(e: any) => setStorageDrive(e.target.value)}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Storage Drive</em>
                                        </ECPMenuItem>
                                        {storageDriveOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPTextField
                                        fullWidth={true}
                                        label="Docker Volume Size"
                                        variant="outlined"
                                        type="number"
                                        inputProps={{ min: 0 }}
                                        value={volumeSize}
                                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                            if (e.key === '-') {
                                            e.preventDefault();
                                            }
                                        }}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => { 
                                             const value = e.target.value;
                                            if (value === '' || Number(value) >= 0) {
                                            setVolumeSize(e.target.value === '' ? '' : Number(e.target.value)); 
                                            }
                                        }}
                                    />
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPTextField
                                        fullWidth={true}
                                        label="Insecure Registry"
                                        variant="outlined"
                                        value={insecureRegistry}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { 
                                            setInsecureRegistry(e.target.value); 
                                        }}
                                    />
                                </ECPGrid>
                            </ECPGrid>
                            {/* help button block */}<div style={{display:"none"}}>
                            <ECPGrid size={2} container sx={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                <ECPButton variant="outlined" label="HELP" size="medium" iconName='HelpOutline' />
                            </ECPGrid>
                            </div>
                        </ECPGrid>
                    )}

                    {activeStep === 1 && (
                        <ECPGrid container columns={12} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                            sx={{ paddingTop: '24px' }}>
                            <ECPGrid container component="form" size={8} columns={8} offset={2} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
                                <ECPGrid size={4}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Network*</h6>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        label="Network Driver"
                                        variant='outlined'
                                        value={networkDriver}
                                        onChange={(e: any) => { setNetworkDriver(e.target.value); }}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Network Driver</em>
                                        </ECPMenuItem>
                                        {networkDriverOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>

                                <ECPGrid size={4} sx={{ alignContent: 'flex-end' }}>
                                    <ECPTextField
                                        fullWidth={true}
                                        label="HTTP proxy" 
                                        placeholder='The http_proxy address to use for nodes in cluster'
                                        variant="outlined"
                                        value={httpProxy}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { 
                                            setHttpProxy(e.target.value); 
                                        }}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPTextField
                                        fullWidth={true}
                                        label="HTTPS proxy" 
                                        placeholder='The https_proxy address to use for nodes in cluster'
                                        variant="outlined"
                                        value={httpsProxy}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { 
                                            setHttpsProxy(e.target.value); 
                                        }}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPTextField
                                        fullWidth={true}
                                        label="No proxy" 
                                        placeholder='The no_proxy address to use for nodes in cluster'
                                        variant="outlined"
                                        value={noProxyValue}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { 
                                            setNoProxyValue(e.target.value); 
                                        }}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        label="External Network ID"
                                        variant='outlined' 
                                        required
                                        value={externalNetworkID}
                                        onChange={(e: any) => { setExternalNetworkID(e.target.value); }}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select External Network</em>
                                        </ECPMenuItem>
                                        {externalNetworkOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        label="Fixed Network"
                                        variant='outlined'
                                        value={fixedNetwork}
                                        onChange={(e: any) => { 
                                            setFixedNetwork(e.target.value); 
                                            setFixedSubnet('');
                                        }}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Fixed Network</em>
                                        </ECPMenuItem>
                                        {fixedNetworkOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPTextField 
                                        select
                                        fullWidth={true}
                                        label="Fixed Subnet"
                                        variant='outlined'
                                        value={fixedSubnet}
                                        disabled={!fixedNetwork}
                                        onChange={(e: any) => { setFixedSubnet(e.target.value); }}
                                    >
                                        <ECPMenuItem value="">
                                            <em>Select Fixed Subnet</em>
                                        </ECPMenuItem>
                                        {fixedSubnetOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPTextField
                                        fullWidth={true}
                                        label="DNS" 
                                        placeholder='The DNS nameserver to use for this cluster template'
                                        variant="outlined"
                                        value={dnsName}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { 
                                            setDnsName(e.target.value); 
                                        }}
                                    />
                                </ECPGrid>

                                <ECPGrid size={8}>
                                    <ECPStack direction={'row'} sx={{ marginBottom: '32px' }}>
                                        <ECPCheckbox
                                            label="Master LB"
                                            checked={masterLB}
                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setMasterLB(checked)}
                                        />
                                        <ECPCheckbox
                                            label="Floating IP"
                                            checked={floatingIP}
                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setFloatingIP(checked)}
                                        />
                                    </ECPStack>
                                </ECPGrid>
                                <ECPGrid size={8} sx={{ marginBottom: '32px' }}>
                                    <ECPMetadataSelection
                                        heading="Labels"
                                        onMetadataSelect={onLabelsSelect}
                                        metadataList={labels}
                                    />
                                </ECPGrid>
                                
                            </ECPGrid>
                            {/* help button block */}<div style={{display:"none"}}> 
                            <ECPGrid size={2} container sx={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                <ECPButton variant="outlined" label="HELP" size="medium" iconName='HelpOutline' />
                            </ECPGrid>
                            </div>
                        </ECPGrid>
                    )}
                </ECPGrid>
            </ECPGrid>
            
            {/* Cancel Confirmation Dialog - Using reusable component */}
            <UnsavedChangesDialog
                open={cancelDialogOpen}
                onConfirm={onCancelConfirm}
                onCancel={onCancelDismiss}
                title="Leave This Page?"
                message="You're In The Middle Of A Process. If You Go Back Now, Your Progress Will Be Lost."
                confirmLabel="LEAVE"
                cancelLabel="STAY HERE"
            />

            {/* Validation Confirmation Dialog */}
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
                    // '& .MuiDialogActions-root': {
                    //     padding: "0 20px 20px 0"
                    // }
                }}
                actions={
                    <>
                        <ECPButton
                            onClick={() => {
                                setShowValidationConfirm(false);
                                setValidationMessages([]);

                                if (nextStepOnConfirm) {
                                    // Proceed to next step using extracted function
                                    proceedToNextStep();
                                    setNextStepOnConfirm(false);
                                }
                            }}
                            label='YES'
                            variant='contained'
                            sx={{
                                width:"auto",
                                // backgroundColor: '#0081A7 !important', 
                                // color: '#f5f5f5', 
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
                                // backgroundColor: 'white !important', 
                                // color: '#003560', 
                                // fontWeight: '500 !important', 
                                // fontSize: '0.937rem !important', 
                                // padding: '0.5rem 1rem !important'
                            }}
                        />
                    </>
                }
            />
        </>
    )
}

export default CreateClusterTemplate;