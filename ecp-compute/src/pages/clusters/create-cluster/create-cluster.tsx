import React, { useEffect, useState, useMemo, useRef } from 'react';
import { ECPPageHeader, ECPGrid, ECPPageStepper,ECPDialog, ECPTextField, ECPCheckbox, ECPButton, ECPStack, ECPDonutChart, ECPMenuItem, ECPDynamicTabs, ECPDynamicTab, ECPBox, ECPAlert, ECPSnackbar, ECPMetadataSelection ,ECPBackdrop, UnsavedChangesDialog } from "ecp-design-system";
import { useNavigate, useLocation } from "react-router-dom";
import './create-cluster.scss';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchClusterTemplateDetails, fetchClusterTemplateList, resetTemplateClusterDetails } from '../../../slices/cluster-template-slice';
import { fetchKeyPairList } from '../../../slices/key-pair-list-slice';
import { createCluster, fetchClusterList, resetCreateCluster, resetUnsavedClusterFormInfo, setUnsavedClusterFormInfo , fetchClusterSummary } from '../../../slices/cluster-list-slice';
import { fetchNetworkList, fetchSubnetList, resetSubnetList } from 'ecp-store/neutron-slice';
import { fetchAvailabilityZones } from '../../../slices/availability-zones-slice';
import { fetchFlavorList } from '../../../slices/flavor-slice';
import { registerTab, setUnsavedChanges } from "ecp-store/unsaved-changes-slice";
import type { MetadataSelectionInfo } from '../../images/type/types';

const CreateCluster = () => {
 const dispatch = useDispatch();
 const navigate = useNavigate();
 const location = useLocation();

    const [steps, setSteps] = useState<Array<{ label: string, isError: boolean, completed: boolean }>>([
        { label: 'Cluster Setup', isError: false, completed: false },
        { label: 'Network & Control', isError: false, completed: false }
    ]);

    const [stepOneValid, setStepOneValid] = useState<boolean>(false);
    const [stepTwoValid, setStepTwoValid] = useState<boolean>(false);

    const [activeStep, setActiveStep] = useState<number>(0);
    const [subTab, setSubTab] = useState<number>(0);

    //state management for step1- tab1
    const [clusterName, setClusterName] = useState<string>('');
    const [clusterTemplateId, setClusterTemplateId] = useState<string | number | ''>('');
    const [availabilityZone, setAvailabilityZone] = useState<string | number | ''>('');
    const [keyPair, setKeyPair] = useState<string | number | ''>('');

    //state management for step1- tab2
    const [masterCount, setMasterCount] = useState<number | ''>('');
    const [masterFlavor, setMasterFlavor] = useState<string | number | ''>('');
    const [workerCount, setWorkerCount] = useState<number | ''>('');
    const [workerFlavor, setWorkerFlavor] = useState<string | number | ''>('');
    const [autoScale, setAutoScale] = useState<boolean>(false);
    const [minWorkers, setMinWorkers] = useState<number | ''>('');
    const [maxWorkers, setMaxWorkers] = useState<number | ''>('');

    // Dropdown options (populated from API)
    const [templateOptions, setTemplateOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [availabilityOptions, setAvailabilityOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [keypairOptions, setKeypairOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [networkOptions, setNetworkOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [subnetOptions, setSubnetOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [masterFlavorOptions, setMasterFlavorOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [workerFlavorOptions, setWorkerFlavorOptions] = useState<Array<{ label: string; value: any }>>([]);

    // Network & Control state
    const [network, setNetwork] = useState<string | any>('');
    const [subnet, setSubnet] = useState<string | ''>('');
    const [clusterApiAccess, setClusterApiAccess] = useState<string | number | ''>('');
    const [ingressController, setIngressController] = useState<string | number | ''>('');
    const [autoHeal, setAutoHeal] = useState<boolean>(false);
    const [loadBalancerMasterNodes, setLoadBalancerMasterNodes] = useState<boolean>(false);

    const [labels, setLabels] = useState<MetadataSelectionInfo[]>([]);

    const [cancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
    const [snackbarProps, setSnackbarProps] = useState<{ open: boolean; severity: string; title: string }>({ open: false, severity: '', title: '' });
    
    // Validation confirmation dialog states
    const [showValidationConfirm, setShowValidationConfirm] = useState(false);
    const [nextStepOnConfirm, setNextStepOnConfirm] = useState(false);
    const [validationMessages, setValidationMessages] = useState<string[]>([]);

    const [isMasterLbEnabled, setIsMasterLbEnabled] = useState<boolean>(true);

    // true once the cluster has been created and we're only waiting for the redirect to the list page
    const [createSucceeded, setCreateSucceeded] = useState<boolean>(false);

    const clusterApiOptions = [
        { label: 'Accessible on the public internet', value: 'public' },
        { label: 'Accessible on internal network', value: 'internal' }
    ];

    const ingressOptions = [
        { label: 'None', value: 'none' },
        { label: 'Ingress Controller A', value: 'ing-a' }
    ];
    

//tab switch data persistance states
    const latestRef = useRef({});
    const skipAutoSaveRef = useRef(false);
    
    // Get current tab ID from tab manager
    const activeTabId = useSelector((state: ReturnType<typeof store.getState>) => 
        state.tabManagerReducer?.activeTabId
    );

 const onMetadataSelect = (info: MetadataSelectionInfo[]) => {
    setLabels(info);
  };
  // --Removed the onClick functionality from the stepper as per the requirement.--
    // const handleStepClick = (index: number) => setActiveStep(index);

   
    type RootState = ReturnType<typeof store.getState>;

    const createClusterResponse = useSelector((state: RootState) => state.clusterListReducer.createClusterData);
    const createClusterStatus = useSelector((state: RootState) => state.clusterListReducer.createClusterStatus);
    const createClusterError = useSelector((state: RootState) => state.clusterListReducer.error);
    const unsavedFormInfo = useSelector((state: RootState) => state.clusterListReducer.unsavedFormInfo);

    const clusterTemplateList = useSelector((state: RootState) => state.clusterTemplateListReducer.items);
    const clusterTemplateStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.status);

    const keyPairList = useSelector((state: RootState) => state.keyPairListReducer.items);
    const keyPairStatus = useSelector((state: RootState) => state.keyPairListReducer.status);
    const clusterListStatus = useSelector((state: RootState) => state.clusterListReducer.status);

    const networkList = useSelector((state: RootState) => state.neutronSliceReducer.items);
    const networkListStatus = useSelector((state: RootState) => state.neutronSliceReducer.status);

    const subnetsList = useSelector((state: RootState) => state.neutronSliceReducer?.subnetItems);

const clusterSummary = useSelector((state: RootState) => state.clusterListReducer.clusterSummary);
const clusterSummaryStatus = useSelector((state: RootState) => state.clusterListReducer.clusterSummaryStatus);

const clusterDetails = useSelector((state: RootState) => state.clusterTemplateListReducer.details);
const clusterStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.detailsStatus);

const userDetails = useSelector((state: RootState) => state.loginReducer?.items);

useEffect(() => {
  if (userDetails?.openstack_version) {
    localStorage.setItem(
      "openstack_version",
      userDetails.openstack_version
    );
  }
}, [userDetails]);
const openstackVersion =
  userDetails?.openstack_version ??
  localStorage.getItem("openstack_version");

const isCaracal = openstackVersion?.toLowerCase() === 'caracal';

// Register this tab for unsaved changes tracking
// In CreateCluster component - FIX THIS:
const resetFormToInitialState = () => {
    // Step 1 - Tab 1 (Details)
    setClusterName('');
    setClusterTemplateId('');
    setAvailabilityZone('');
    setKeyPair('');
    
    // Step 1 - Tab 2 (Size)
    setMasterCount('');
    setMasterFlavor('');
    setWorkerCount('');
    setWorkerFlavor('');
    setAutoScale(false);
    setMinWorkers('');
    setMaxWorkers('');
    
    // Step 2 (Network & Control)
    setNetwork('');
    setSubnet('');
    setClusterApiAccess('');
    setIngressController('');
    setAutoHeal(false);
    setLoadBalancerMasterNodes(false);
    
    // Labels
    setLabels([]);
    
    // Step and tab state
    setActiveStep(0);
    setSubTab(0);
    setStepOneValid(false);
    setStepTwoValid(false);
    setSteps([
        { label: 'Cluster Setup', isError: false, completed: false },
        { label: 'Network & Control', isError: false, completed: false }
    ]);
    
    // Clear any validation dialogs
    setShowValidationConfirm(false);
    setValidationMessages([]);
    setNextStepOnConfirm(false);
};
useEffect(() => {
    if (activeTabId) {
        dispatch(registerTab({
            tabId: activeTabId,
            url: location.pathname,
            tabName: 'Create Cluster',
            cleanupAction: () => {
                console.log('Cleaning up create cluster form');
                resetFormToInitialState()
                dispatch(resetUnsavedClusterFormInfo());
                dispatch(resetTemplateClusterDetails());
            }
        }));
    }
// Add this helper function inside your CreateCluster component

    // IMPORTANT: Remove unregisterTab from here!
    return () => {
        // DO NOT UNREGISTER HERE
        console.log('CreateCluster component unmounting, but keeping tab data:', activeTabId);
    };
}, [activeTabId, dispatch, location.pathname]);
// Function to check if form has unsaved changes
const hasUnsavedChanges = useMemo(() => {
    const hasBasicChanges = 
        clusterName !== '' ||
        clusterTemplateId !== '' ||
        availabilityZone !== '' ||
        keyPair !== '' ||
        masterCount !== '' ||
        masterFlavor !== '' ||
        workerCount !== '' ||
        workerFlavor !== '' ||
        network !== '' ||
        subnet !== '' ||
        autoScale ||
        autoHeal ||
        labels.length > 0;

    const hasAutoScaleChanges = autoScale && (minWorkers !== '' || maxWorkers !== '');
    
    return hasBasicChanges || hasAutoScaleChanges;
}, [
    clusterName, clusterTemplateId, availabilityZone, keyPair,
    masterCount, masterFlavor, workerCount, workerFlavor,
    network, subnet, autoScale, minWorkers, maxWorkers, autoHeal, labels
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

useEffect(() => {
    if (clusterSummaryStatus === 'idle') {
        dispatch(fetchClusterSummary());
    }
}, [clusterSummaryStatus, dispatch]);

const donutChartData = useMemo(() => {
    if (!clusterSummary?.data) {
        return [
            { value: 0, name: 'current usage', color: '#C7E8B4' },
            { value: 0, name: 'Added', color: '#F7B5B5' },
            { value: 20, name: 'Remaining', color: '#D9D9D9' }
        ];
    }

    const totalClusters = clusterSummary.data.total_clusters || 0;
    const quotaLimit = clusterSummary.data.quota_clusters_limit || 20;
    const remaining = Math.max(0, quotaLimit - totalClusters);
    
    // For the "Added" value, you might want to track newly created clusters in this session
    // For now, we'll set it to 0 or you can calculate based on your needs
    const addedInSession = 1; // You can track this based on create operations

    return [
        { value: totalClusters, name: 'current usage', color: '#C7E8B4' },
        { value: addedInSession, name: 'Added', color: '#F7B5B5' },
        { value: remaining, name: 'Remaining', color: '#D9D9D9' }
    ];
}, [clusterSummary]);

// Update the chart heading dynamically
const chartHeading = useMemo(() => {
    const quotaLimit = clusterSummary?.data?.quota_clusters_limit || 20;
    return `Total Clusters (${quotaLimit} Max)`;
}, [clusterSummary]);

  
    
    // Fetch Cluster Templates
    useEffect(() => {
        if (clusterTemplateStatus === 'idle') dispatch(fetchClusterTemplateList({ refresh: true }));
    }, [clusterTemplateStatus, dispatch]);

    useEffect(() => {
        if (clusterTemplateList?.data) {
            const opts = clusterTemplateList.data.map((t: any) => ({ label: t.name || t.cluster_name || t.id, value: t.id }));
            setTemplateOptions(opts);
        }
    }, [clusterTemplateList]);

    // Fetch Key Pairs
    useEffect(() => {
        if (keyPairStatus === 'idle') dispatch(fetchKeyPairList({ refresh: true }));
    }, [keyPairStatus, dispatch]);

    useEffect(() => {
        if (keyPairList?.data) {
            setKeypairOptions(keyPairList.data.map((kp: any) => ({ label: kp.name, value: kp.name })));
        }
    }, [keyPairList]);

    // Fetch Cluster list
    useEffect(() => {
        if (clusterListStatus === 'idle') dispatch(fetchClusterList({ refresh: true }));
    }, [clusterListStatus, dispatch]);

    // Fetch Networks
    useEffect(() => {
        if (networkListStatus === 'idle') {
            if (typeof fetchNetworkList === 'function') {
                dispatch(fetchNetworkList({ refresh: false }));
            } else {
                console.warn('fetchNetworkList is not available from remote ecp-network');
            }
        }
    }, [networkListStatus, dispatch]);

    useEffect(() => {
        if (networkList?.data) {
            // Ensure we're mapping correctly - value should be the ID, label should be the name
            setNetworkOptions(networkList.data.map((n: any) => ({ 
                label: n.name || n.id, 
                value: n.id 
            })));
        }
    }, [networkList]);

    // Fetch Availability zones via Redux slice
    const availabilityZonesList = useSelector((state: RootState) => state.availabilityZonesReducer.items);
    const availabilityZonesStatus = useSelector((state: RootState) => state.availabilityZonesReducer.status);

    useEffect(() => {
        if (availabilityZonesStatus === 'idle') {
            dispatch(fetchAvailabilityZones({ refresh: false }));
        }
    }, [availabilityZonesStatus, dispatch]);

    useEffect(() => {
        const items = availabilityZonesList?.data || availabilityZonesList || [];
        if (items) {
            setAvailabilityOptions((items || []).map((a: any) => ({ label: a.name, value: a.name })));
        }
    }, [availabilityZonesList]);

    // Fetch flavors via Redux slice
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

    // Fetch subnets when network changes
    useEffect(() => {
        if (network) {
            dispatch(resetSubnetList());
            dispatch(fetchSubnetList(String(network)));
        }
    }, [network, dispatch]);

    useEffect(() => {
        if (subnetsList?.data) {
            setSubnetOptions(subnetsList.data.map((s: any) => ({ label: s.name, value: s.id })));
        }
    }, [subnetsList]);

    // Compute selected template object from the template list
    const selectedTemplate = useMemo(() => {
        const items = clusterTemplateList?.data || [];
        if (!clusterTemplateId) return null;
        return items.find((t: any) => t.id === clusterTemplateId || t.id === String(clusterTemplateId)) || null;
    }, [clusterTemplateList, clusterTemplateId]);

    // When a template is selected, pre-fill a few fields where sensible
    useEffect(() => {
        if (!selectedTemplate) return;
        // Pre-fill Key Pair if available
        if (selectedTemplate.keypair) setKeyPair(selectedTemplate.keypair);
        // Try to pre-fill API access (public/internal) if present
        if ((selectedTemplate as any).api_access) {
            setClusterApiAccess((selectedTemplate as any).api_access);
        } else if (selectedTemplate.public === true || selectedTemplate.public === 'true' || selectedTemplate.labels?.public === 'true' || selectedTemplate.labels?.public === true) {
            setClusterApiAccess('public');
        }
    }, [selectedTemplate]);

    // Get breadcrumbList from store (pages should provide breadcrumbList state)
    const breadcrumbList = useSelector((state: RootState) => state.breadcrumbList ?? [{ name: 'Container Infra', path: 'infra' }, { name: 'Cluster', path: 'clusters' }, { name: 'Create', path: 'create-cluster' }]);

    const onCancel = () => setCancelDialogOpen(true);
    const onCancelConfirm = () => { 
        setCancelDialogOpen(false); 
        skipAutoSaveRef.current = true;
        // Clear unsaved changes status when cancelling
        if (activeTabId) {
            dispatch(setUnsavedChanges({
                tabId: activeTabId,
                hasUnsavedChanges: false
            }));
        }
        resetFormToInitialState()
        setTimeout(() => {
            dispatch(resetUnsavedClusterFormInfo());
             dispatch(resetTemplateClusterDetails());
        }, 1000);
        navigate('/infra/clusters'); 
    };
    const onCancelDismiss = () => setCancelDialogOpen(false);
    const onBack = () => {
        setSteps([
            { label: 'Cluster Setup', isError: !stepOneValid, completed: stepOneValid },
            { label: 'Network & Control', isError: !stepTwoValid, completed: stepTwoValid }
        ])
        setActiveStep((s) => Math.max(0, s - 1));
    }
    const onNext = () => {
        // Validation logic similar to launch instance
        let validationFailed = false;
        const missingFields: string[] = [];

        if (activeStep === 0) {
            // Step 1 validation - Cluster Setup
            if (clusterName === '') {
                missingFields.push('Cluster Name');
            }
            if (clusterTemplateId === '') {
                missingFields.push('Cluster Template');
            }
            if (availabilityZone === '') {
                missingFields.push('Availability Zone');
            }
            if (keyPair === '') {
                missingFields.push('Key Pair');
            }
            if (masterCount === '') {
                missingFields.push('Master Count');
            }
            if (masterFlavor === '') {
                missingFields.push('Master Flavor');
            }
            if (workerCount === '') {
                missingFields.push('Worker Count');
            }
            if (workerFlavor === '') {
                missingFields.push('Worker Flavor');
            }

            // Auto-scale validation
            if (autoScale) {
                if (minWorkers === '') {
                    missingFields.push('Minimum Workers');
                }
                if (maxWorkers === '') {
                    missingFields.push('Maximum Workers');
                }
                if (minWorkers !== '' && maxWorkers !== '' && Number(maxWorkers) <= Number(minWorkers)) {
                    missingFields.push('Maximum Workers (must be greater than minimum)');
                }
            }

            validationFailed = missingFields.length > 0;

            if (validationFailed) {
                setValidationMessages(missingFields);
                setShowValidationConfirm(true);
                setNextStepOnConfirm(true);
                
                // Update step error state
                setSteps([
                    { label: 'Cluster Setup', isError: true, completed: false },
                    { label: 'Network & Control', isError: !stepTwoValid, completed: stepTwoValid }
                ]);
                return;
            }
        }

        // If validation passed, proceed to next step
        proceedToNextStep();
    };

    // Function to handle proceeding to next step (extracted logic)
    const proceedToNextStep = () => {
        setSteps([
            { label: 'Cluster Setup', isError: !stepOneValid, completed: stepOneValid },
            { label: 'Network & Control', isError: !stepTwoValid, completed: stepTwoValid }
        ]);
        setActiveStep((s) => Math.min(1, s + 1));
    };

    const onCreate = () => {
        // logic to form label string from labels
        let createClusterPayload = {
            "name": clusterName,
            "cluster_template_id": clusterTemplateId,
            "master_count": masterCount,
            "node_count": workerCount,
            "keypair": keyPair,
            "flavor_id": workerFlavor,
            "master_flavor_id": masterFlavor,
            "fixed_network": network,
            "fixed_subnet": subnet,
            ...(isCaracal && {"master_lb_enabled": loadBalancerMasterNodes} ),
            "labels": {
                "availability_zone": availabilityZone,
                "auto_scaling_enabled": String(autoScale),
                "min_node_count": String(minWorkers),
                "max_node_count": String(maxWorkers),
                "auto_healing_enabled": String(autoHeal),
                ...Object.fromEntries(labels.map(l => [l.key, l.value]))
            }
        }
        dispatch(createCluster(createClusterPayload)).then(() => {
            // After successful creation, mark that there are no unsaved changes
            if (activeTabId) {
                dispatch(setUnsavedChanges({
                    tabId: activeTabId,
                    hasUnsavedChanges: false
                }));
            }
        });
    };

    useEffect(() => {

        // Basic field validation
        const basicFieldsValid = clusterName !== '' && clusterTemplateId !== '' && availabilityZone !== '' && keyPair !== ''
            && masterCount !== '' && masterFlavor !== '' && workerCount !== '' && workerFlavor !== '';
        
        // Auto-scale validation
        let autoScaleValid = true;
        if (autoScale) {
            const minWorkersNum = Number(minWorkers);
            const maxWorkersNum = Number(maxWorkers);
            autoScaleValid = minWorkers !== '' && maxWorkers !== '' && 
                           minWorkersNum > 0 && maxWorkersNum > 0 && 
                           maxWorkersNum > minWorkersNum;
        }
        
        const isStepOneValid = basicFieldsValid && autoScaleValid;
        
        if (isStepOneValid) {
        setStepOneValid(true);
        setSteps((prev)=>{
            return prev.map((el)=>el.label==='Cluster Setup' ?  { label: 'Cluster Setup', isError: false, completed: stepOneValid }:el);
        })
        
        } else {
            setStepOneValid(false);
            setSteps((prev)=>{
            return prev.map((el)=>el.label==='Cluster Setup' ?  { label: 'Cluster Setup', isError: true, completed: false }:el);
        });
        }

    }, [clusterName, clusterTemplateId, availabilityZone, keyPair, masterCount, masterFlavor, workerCount, workerFlavor, autoScale, maxWorkers, minWorkers, stepOneValid, stepTwoValid]);
    
    useEffect(() => {
        if (network !== '' && subnet !== '') {
            setStepTwoValid(true);
            setSteps([
                { label: 'Cluster Setup', isError: !stepOneValid, completed: stepOneValid },
                { label: 'Network & Control', isError: false, completed: stepTwoValid }
            ])
        }

    }, [network, subnet]);

    useEffect(() => {
        if (createClusterStatus === 'idle') {
           //  setLoadingOperation('Loading...');
        } else if (createClusterStatus === 'succeeded') {
            // code to open snackbar on successful operation
            if (createClusterResponse?.status.code == 200 || createClusterResponse?.status.code == 201 || createClusterResponse?.status.code == 202) {
                // keep the stepper frozen and Create disabled until we have redirected
                setCreateSucceeded(true);
                setSnackbarProps({ open: true, severity: 'success', title: 'Cluster created successfully.' });
                
                // Clear unsaved changes status
                if (activeTabId) {
                    dispatch(setUnsavedChanges({
                        tabId: activeTabId,
                        hasUnsavedChanges: false
                    }));
                }
                
                dispatch(resetCreateCluster());
                dispatch(resetTemplateClusterDetails());
                skipAutoSaveRef.current = true;
                 // Show success message for 3 seconds, then navigate and refresh
                setTimeout(() => {
                dispatch(resetUnsavedClusterFormInfo());
                    dispatch(fetchClusterList({ refresh: true })); // Refresh cluster list
                    navigate('/infra/clusters');
                }, 1000);
            } else {
                setSnackbarProps({ open: true, severity: 'error', title: 'Failed to create Cluster: ' + createClusterError?.error?.details });
                setTimeout(() => {
                    setSnackbarProps({ open: false, severity: '', title: '' });
                }, 60000);
                dispatch(resetCreateCluster());
                
            }
        } else if (createClusterStatus === 'failed') {
            setSnackbarProps({ open: true, severity: 'error', title: 'Failed to create Cluster: ' + createClusterError?.error?.details });
            setTimeout(() => {
                setSnackbarProps({ open: false, severity: '', title: '' });
            }, 60000);
            dispatch(resetCreateCluster());
        }
    }, [createClusterStatus, activeTabId, dispatch]);

    // Create has been submitted (request in flight, or created and waiting for the redirect):
    // keep the stepper from showing errors and block a second submit until we leave the page.
    const isSubmitting = createClusterStatus === 'loading' || createSucceeded;
    const stepperSteps = useMemo(
        () => (isSubmitting ? steps.map((s) => ({ ...s, isError: false })) : steps),
        [steps, isSubmitting]
    );

    const headerActions = [
        { id: 'cancel', label: 'Cancel', onClick: onCancel, variant: 'outlined' ,color:"error", width:'auto',},
        (activeStep === 1) ? { id: 'back', label: 'Back', iconName: 'ArrowBackIos', iconPosition: 'before' as const, onClick: onBack, variant: 'outlined',width:'auto', } : { id: 'next', label: 'Next', iconName: 'ArrowForwardIos', iconPosition: 'after' as const, onClick: onNext, variant: 'outlined',width:'auto', },
        { id: 'create', label: 'Create Cluster', iconName: 'add-circle-outline', iconPosition: 'before' as const, onClick: onCreate, variant: 'contained', width:'auto', disabled: !(stepOneValid && stepTwoValid) || isSubmitting },
    ].filter(Boolean) as any;


    // value persistence on tab change
      useEffect(() => {
        const savedFormInfo = {
          clusterName,
          clusterTemplateId,
          masterCount,
          workerCount,
          keyPair,
          workerFlavor,
          masterFlavor,
          network,
          subnet,
          availabilityZone,
          autoScale,
          minWorkers,
          maxWorkers,
          autoHeal,
          labels,
          activeStep,
          steps,
          subTab,
        };
        latestRef.current = savedFormInfo;
      }, [
        clusterName,
        clusterTemplateId,
        masterCount,
        workerCount,
        keyPair,
        workerFlavor,
        masterFlavor,
        network,
        subnet,
        availabilityZone,
        autoScale,
        minWorkers,
        maxWorkers,
        autoHeal,
        labels,
        activeStep,
        steps,
        subTab,
      ]);
    
      useEffect(() => {
        if (unsavedFormInfo) {
          setClusterName(unsavedFormInfo?.clusterName);
          setClusterTemplateId(unsavedFormInfo?.clusterTemplateId);
          setAvailabilityZone(unsavedFormInfo?.availabilityZone);
          setKeyPair(unsavedFormInfo?.keyPair);
          setMasterCount(unsavedFormInfo?.masterCount);
          setMasterFlavor(unsavedFormInfo?.masterFlavor);
          setWorkerCount(unsavedFormInfo?.workerCount);
          setWorkerFlavor(unsavedFormInfo?.workerFlavor);
          setAutoScale(unsavedFormInfo?.autoScale);
          setMinWorkers(unsavedFormInfo?.minWorkers);
          setMaxWorkers(unsavedFormInfo?.maxWorkers);

          setNetwork(unsavedFormInfo?.network);
          setSubnet(unsavedFormInfo?.subnet);
          setAutoHeal(unsavedFormInfo?.autoHeal);
          setLabels(unsavedFormInfo?.labels);

          setActiveStep(unsavedFormInfo?.activeStep);
          setSteps(unsavedFormInfo?.steps);
          setSubTab(unsavedFormInfo?.subTab);
        }
        return () => {
          if (skipAutoSaveRef.current) {
            return;
          }
          dispatch(setUnsavedClusterFormInfo(latestRef.current));
        };
      }, []);
   
const handleClusterTemplateChange = (e: any) => {
    const selectedId = e.target.value;

    setClusterTemplateId(selectedId);

    const selectedTemplate = clusterTemplateList?.data?.find(
        (template: any) => template.id === selectedId
    );
    setIsMasterLbEnabled(selectedTemplate?.master_lb_enabled);

    setKeyPair(selectedTemplate?.keypair || '');
    dispatch(fetchClusterTemplateDetails(selectedId))
};


    useEffect(() => {
        // resetTemplateClusterDetails() (called after create / cancel) empties clusterDetails.
        // There is nothing to apply in that case, and falling through used to clear masterCount,
        // which flipped the "Cluster Setup" step to error right before the redirect.
        if (!clusterDetails?.data) return;

        const masterLbEnabled =
        clusterDetails?.data?.network?.master_lb_enabled;


        if (clusterDetails?.data?.node_spec) {
            setMasterFlavor(
                clusterDetails.data.node_spec.master_flavor_id || ''
            );

            setWorkerFlavor(
                clusterDetails.data.node_spec.flavor_id || ''
            );
        }
        

        if (masterLbEnabled === 'No') {
            setMasterCount(1);
        }else{
            setMasterCount("");
        }

        
    }, [clusterDetails]);

    

    return (
        <>
            {snackbarProps.open && (
                <ECPSnackbar 
                    open={true} 
                    autoHideDuration={60000}
                    anchorOrigin={{vertical:'bottom', horizontal:'center'}}
                >
                    <ECPAlert 
                        severity={snackbarProps.severity == "success" ? 'success' : 'error'}
                        variant="filled"
                        title={snackbarProps.title}
                        showCloseButton={false}
                    />
                </ECPSnackbar>
            )}
            <ECPBackdrop
                // statusText={loadingOperation || 'Loading...'}
                open={createClusterStatus === 'loading'|| clusterStatus ===  'loading'}
            />
            <ECPGrid container size={12} rowSpacing={0}>
                <ECPPageHeader
                    breadcrumbList={breadcrumbList}
                    pageHeadingName='Create Cluster'
                    onNavigate={(path: string) => {
                        const isValueChanged = clusterName || clusterTemplateId || masterCount || workerCount ||keyPair ||
                            workerFlavor || masterFlavor || network || subnet || availabilityZone || autoScale || minWorkers || maxWorkers || autoHeal || labels.length >= 1;
                            if (isValueChanged) {
                              onCancel();
                            } else {
                              skipAutoSaveRef.current = true;
                              setTimeout(() => {
                                dispatch(resetUnsavedClusterFormInfo());
                              }, 1000);
                              navigate(path);
                            }
                     } }
                    actions={headerActions}
                />
                <ECPPageStepper
                    steps={stepperSteps}
                    activeStep={activeStep}
                    // onStepClick={handleStepClick}
                />
                {/* create cluster block */}
                <ECPGrid size={12}>
                    {activeStep === 0 && (
                        <ECPGrid container columns={12}
                            columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                            sx={{
                                alignItems: "stretch", backgroundColor: "#f5f5f5",
                                marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
                                paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
                                width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
                                marginTop: '4px',
                                minHeight: "calc(100vh - 205px)",
                                overflow: "hidden",
                            }}>
                            {/* vertical tab block */}
                            <ECPGrid size={2} sx={{
                                borderRight: 1,
                                minHeight: "100%",
                                borderColor: "divider",
                                boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
                                paddingTop: '20px',
                            }}>
                                <ECPDynamicTabs
                                    orientation="vertical"
                                    value={subTab}
                                    className="dataText-tab"
                                    onChange={(_, v) => setSubTab(v as number)}
                                    aria-label="Cluster detail tabs"
                                    sx={{ borderRight: 1, borderColor: 'divider', minHeight: '200px' }}
                                >
                                    <ECPDynamicTab label="Details*" />
                                    <ECPDynamicTab label="Size*" />
                                </ECPDynamicTabs>
                            </ECPGrid>
                            {/* vertical tab panel block */}
                            <ECPGrid size={10} sx={{ minHeight: "100%", }}>
                                <ECPGrid container columns={10}
                                    columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                                    sx={{
                                        backgroundColor: "#ffffff",
                                        minHeight: "100%",
                                        paddingTop: '20px',
                                        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
                                        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
                                    }}>
                                    {subTab === 0 && (
                                        <>
                                            <ECPGrid container size={6}>
                                                <ECPStack className="form_cluster" component="form" 
                                                sx={{
                                                        width: "100%",

                                                        "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderColor: "#0081A7 !important",
                                                        },

                                                        "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderColor: "#0081A7 !important",
                                                        },

                                                        "& .MuiInputLabel-root.Mui-focused": {
                                                        color: "#0081A7 !important",
                                                        },
                                                    }}>
                                                    <ECPTextField
                                                        fullWidth={true} placeholder='Name of the cluster'
                                                        label="Cluster Name"
                                                        required
                                                        variant="outlined"
                                                        value={clusterName}
                                                        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setClusterName(e.target.value); }}
                                                    />

                                                    <ECPTextField select
                                                        variant='outlined'
                                                        fullWidth={true}
                                                        label="Cluster Template"
                                                        required
                                                        value={clusterTemplateId}
                                                        onChange={handleClusterTemplateChange}>
                                                        <ECPMenuItem key="default-template" value="">Choose a Cluster Template</ECPMenuItem>
                                                        {templateOptions.map((option) => (
                                                            <ECPMenuItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </ECPMenuItem>
                                                        ))}
                                                    </ECPTextField>
                                                    {clusterTemplateId && (
                                                        <ECPBox sx={{ padding: '24px', marginBottom: '24px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                                                            <h6 style={{
                                                                fontFamily: 'Poppins',
                                                                fontWeight: 500,
                                                                fontStyle: 'Medium',
                                                                fontSize: '20px',
                                                                lineHeight: '100%',
                                                                letterSpacing: '0.15%',
                                                                marginTop: '0px',
                                                                marginBottom: '24px'
                                                            }}>Cluster Template Details</h6>
                                                            <ECPBox style={{
                                                                fontFamily: 'Poppins',
                                                                fontWeight: 400,
                                                                fontStyle: 'Regular',
                                                                fontSize: '14px',
                                                                lineHeight: '150%',
                                                                letterSpacing: '0.25%'
                                                            }}>
                                                                <ECPStack width={'100%'}>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '##262626' }}>Name:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.name ?? 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>ID:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.id ?? 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>COE:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.coe ?? selectedTemplate?.cluster_distro ?? 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>Image ID:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.image_id ?? (selectedTemplate?.labels?.kube_tag ?? 'N/A')}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>Keypair:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.keypair ?? 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>Docker Volume Size:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.labels?.boot_volume_size ?? selectedTemplate?.labels?.docker_volume_size ?? 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>Public:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{(selectedTemplate?.public !== undefined) ? String(selectedTemplate?.public) : (selectedTemplate?.labels?.public ?? 'N/A')}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>Registry Enabled:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.registry_enabled !== undefined ? String(selectedTemplate?.registry_enabled) : 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>TLS Disabled:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.labels?.tls_disabled !== undefined ? String(selectedTemplate?.labels?.tls_disabled) : 'N/A'}</span></ECPBox>
                                                                    <ECPBox style={{ height: '20px' }}><strong style={{ color: '#262626' }}>API Server Port:</strong>&nbsp;<span style={{ color: '#8C8C8C' }}>{selectedTemplate?.labels?.api_server_port ?? selectedTemplate?.api_server_port ?? 'N/A'}</span></ECPBox>
                                                                </ECPStack>
                                                            </ECPBox>
                                                        </ECPBox>
                                                    )}
                                                    <ECPTextField select
                                                        variant='outlined'
                                                        fullWidth={true}
                                                        label="Availability Zone" required
                                                        value={availabilityZone}
                                                        onChange={(e: any) => { setAvailabilityZone(e.target.value); }}>
                                                        <ECPMenuItem key="default-az" value="">Choose an Availabilty Zone</ECPMenuItem>
                                                        {availabilityOptions.map((option) => (
                                                            <ECPMenuItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </ECPMenuItem>
                                                        ))}
                                                    </ECPTextField>
                                                    <ECPTextField select
                                                        variant='outlined'
                                                        fullWidth={true}
                                                        label="Key Pair" required
                                                        value={keyPair}
                                                        onChange={(e: any) => { setKeyPair(e.target.value); }}>
                                                        <ECPMenuItem key="default-keypair" value="" >Choose a Keypair</ECPMenuItem>
                                                        {keypairOptions.map((option) => (
                                                            <ECPMenuItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </ECPMenuItem>
                                                        ))}
                                                    </ECPTextField>
                                                </ECPStack>
                                            </ECPGrid>
                                            {/* donut chart block */}
                                            <ECPGrid size={3} container sx={{ alignItems: 'flex-start', justifyContent: 'center', marginBottom: '32px' }}>
                                                <ECPDonutChart
                                                    chartHeading={chartHeading}
                                                    outerWidth={'220px'}
                                                    innerWidth={'180px'}
                                                    dataArray={donutChartData}
                                                />
                                            </ECPGrid>
                                            {/* help button block */}
                                            <div style={{display:"none"}}>
                                            <ECPGrid size={1} container sx={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                                <ECPButton variant="outlined" label="HELP" size="medium" iconName='HelpOutline' />
                                            </ECPGrid>
                                            </div>
                                        </>
                                    )}
                                    {subTab === 1 && (
                                        <>
                                            <ECPGrid component="form" 
                                            className="form_cluster" 
                                            container size={8} 
                                            columns={8} 
                                            columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                                            rowSpacing={0}
                                            alignItems="flex-start"
                                            sx={{
                                                        //width: "100%",
                                                        alignContent: "flex-start",


                                                        "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderColor: "#0081A7 !important",
                                                        },

                                                        "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderColor: "#0081A7 !important",
                                                        },

                                                        "& .MuiInputLabel-root.Mui-focused": {
                                                        color: "#0081A7 !important",
                                                        },
                                                    }}>
                                                <ECPGrid size={8}>
                                                    <h6 style={{
                                                        margin: '0 0 12px 0',
                                                          fontWeight: 500, 
                                                          fontSize: '20px',
                                                           lineHeight: '100%', 
                                                           letterSpacing: '0.15%' }}>Master Nodes</h6>
                                                    </ECPGrid>
                                                    <ECPGrid size={4}>
                                                    <ECPTextField
                                                        fullWidth={true} 
                                                        required
                                                        label="Number of Master Nodes" 
                                                         inputProps={{ min: 0 }}
                                                        variant="outlined"
                                                        type="number"
                                                        value={masterCount}
                                                        className="textFiled_helperTxt"
                                                        disabled={!isMasterLbEnabled}
                                                        helperText="Recommended: odd master nodes (3, 5, 7) for quorum and to prevent control plane split-brain."
                                                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                            if (e.key === '-') {
                                                            e.preventDefault();
                                                            }
                                                        }}
                                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                            const value = e.target.value;

                                                            if (value === '' || Number(value) >= 0) {
                                                                setMasterCount(value === '' ? '' : Number(value));
                                                            }
                                                        }}
                                                    />
                                                    </ECPGrid>
                                                    
                                                    <ECPGrid size={4}>
                                                    <ECPTextField select
                                                        fullWidth={true}
                                                        variant='outlined' required
                                                        label="Flavor of Master Nodes"
                                                        value={masterFlavor}
                                                        onChange={(e: any) => { setMasterFlavor(e.target.value); }}
                                                    >   <ECPMenuItem key="default-master-flavour" value="">Choose a master flavor</ECPMenuItem>
                                                        {masterFlavorOptions.map((option) => (
                                                            <ECPMenuItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </ECPMenuItem>
                                                        ))}
                                                    </ECPTextField>
                                                </ECPGrid>
                                                {
                                                    !isMasterLbEnabled && 
                                                    <ECPGrid size={8}>
                                                        <ECPAlert
                                                              severity="info"
                                                              message="The selected Cluster Template does not support multiple master nodes."
                                                              showCloseButton={false}
                                                            />
                                                    </ECPGrid>
                                                }
                                                
                                                <ECPGrid size={8}>
                                                    <h6 style={{ 
                                                        margin: '24px 0 12px 0',
                                                          fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Worker Nodes</h6>
                                                   </ECPGrid>
                                                   <ECPGrid size={4}>
                                                    <ECPTextField
                                                        fullWidth={true} required
                                                        label="Number of Worker Nodes"
                                                        inputProps={{ min: 0 }}
                                                        variant="outlined"
                                                        type="number"
                                                        value={workerCount}
                                                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                            if (e.key === '-') {
                                                            e.preventDefault();
                                                            }
                                                        }}
                                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                            const value = e.target.value;

                                                            if (value === '' || Number(value) >= 0) {
                                                                setWorkerCount(value === '' ? '' : Number(value));
                                                            }
                                                        }}
                                                    />
                            </ECPGrid>
                            <ECPGrid size={4}>
                                                    <ECPTextField select
                                                        fullWidth={true} required
                                                        label="Flavor of Worker Nodes"
                                                        variant='outlined'
                                                        value={workerFlavor}
                                                        onChange={(e: any) => { setWorkerFlavor(e.target.value); }}
                                                    >   <ECPMenuItem key="default-worker-flavour" value="">Choose a worker flavor</ECPMenuItem>
                                                        {workerFlavorOptions.map((option) => (
                                                            <ECPMenuItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </ECPMenuItem>
                                                        ))}
                                                    </ECPTextField>
                                                </ECPGrid>
                                                <ECPGrid size={8}>
                                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Auto Scaling</h6>
                                                    <ECPBox sx={{ width: '100%', marginBottom: '16px' }}>
                                                        <ECPCheckbox
                                                            label="Auto-Scale Worker Nodes"
                                                            checked={autoScale}
                                                            onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setAutoScale(checked)}
                                                        />
                                                    </ECPBox>
                                                </ECPGrid>

                                                {autoScale && (
                                                    <>
                                                        <ECPGrid size={4}>
                                                            <ECPTextField
                                                                fullWidth={true} required={autoScale}
                                                                label="Minimum Number of Worker Nodes"
                                                                variant="outlined"
                                                                type="number"
                                                                value={minWorkers}
                                                                // error={autoScale && minWorkers !== '' && Number(minWorkers) <= 0}
                                                                error={
                                                                    autoScale &&
                                                                    (
                                                                        (minWorkers !== '' && Number(minWorkers) <= 0) ||
                                                                        (workerCount !== '' &&
                                                                         minWorkers !== '' &&
                                                                         Number(minWorkers) < Number(workerCount))
                                                                    )
                                                                }
                                                                // helperText={autoScale && minWorkers !== '' && Number(minWorkers) <= 0 ? "Minimum workers mustbe greater than 0" : ""}
                                                                helperText={
                                                                    autoScale && minWorkers !== ''
                                                                        ? Number(minWorkers) <= 0
                                                                            ? "Minimum workers must be greater than 0"
                                                                            : (workerCount !== '' &&
                                                                               Number(minWorkers) < Number(workerCount))
                                                                                ? "Minimum Worker Nodes cannot be less than Worker Nodes"
                                                                                : ""
                                                                        : ""
                                                                }
                                                                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                                    if (e.key === '-') {
                                                                    e.preventDefault();
                                                                    }
                                                                }}
                                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                                    const value =e.target.value;
                                                                     if (value === '' || Number(value) >= 0) {
                                                                    setMinWorkers(value === '' ? '' : Number(value));
                                                                     }
                                                                }}    
                                                            />

                                                        </ECPGrid>
                                                        <ECPGrid size={4}>
                                                            <ECPTextField
                                                                fullWidth={true} required={autoScale}
                                                                label="Maximum Number of Worker Nodes"
                                                                variant="outlined"
                                                                type="number"
                                                                error={autoScale && maxWorkers !== '' && minWorkers !== '' && Number(maxWorkers) <= Number(minWorkers)}
                                                                helperText={autoScale && maxWorkers !== '' && minWorkers !== '' && Number(maxWorkers) <= Number(minWorkers) ? "Maximum workers must be greater than minimum workers" : ""}
                                                                value={maxWorkers}
                                                                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                                        if (e.key === '-') {
                                                                        e.preventDefault();
                                                                        }
                                                                    }}
                                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                                    const value = e.target.value;
                                                                     if (value === '' || Number(value) >= 0) {
                                                                    setMaxWorkers(value === '' ? '' : Number(e.target.value));
                                                                 }
                                                                 }}
                                                            />
                                                        </ECPGrid>
                                                    </>
                                                )}
                                            </ECPGrid>
                                            {/* help button block */}
                                            <div style={{display:"none"}}>
                                            <ECPGrid size={2} container sx={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                                <ECPButton variant="outlined" label="HELP" size="medium" iconName='HelpOutline' />
                                            </ECPGrid>
                                            </div>
                                        </>
                                    )}
                                </ECPGrid>
                            </ECPGrid>
                        </ECPGrid >
                    )}

                    {activeStep === 1 && (
                        <ECPGrid container columns={12} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                            sx={{ paddingTop: '24px' }}>
                            <ECPGrid container component="form" className="form_cluster" sx={{
                                                        width: "100%",

                                                        "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderColor: "#0081A7 !important",
                                                        },

                                                        "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderColor: "#0081A7 !important",
                                                        },

                                                        "& .MuiInputLabel-root.Mui-focused": {
                                                        color: "#0081A7 !important",
                                                        },
                                                    }}size={10} columns={10} offset={2} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
                                {
                                    isCaracal &&  <ECPGrid size={8} sx={{marginBottom:"16px"}}>
                                    <ECPCheckbox
                                        label="Enable Load Balancer for Master Nodes"
                                        checked={loadBalancerMasterNodes}
                                        onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setLoadBalancerMasterNodes(checked)}
                                    />
                                </ECPGrid> 
                                }
                                                       
                                <ECPGrid size={4}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Network*</h6>
                                    <ECPTextField select
                                        fullWidth={true} required
                                        label="Use an Existing Network"
                                        variant='outlined'
                                        value={network}
                                        onChange={(e: any) => { 
                                            setNetwork(e.target.value); 
                                            setSubnet(''); 
                                        }}>
                                        {networkOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ alignContent: 'flex-end' }}>
                                    <ECPTextField select
                                        fullWidth={true} required
                                        label="Use an Existing Subnet"
                                        variant='outlined'
                                        value={subnet}
                                        disabled={network == ''}
                                        onChange={(e: any) => setSubnet(e.target.value)}
                                    >
                                        {subnetOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Network Access Control</h6>
                                    <ECPTextField select
                                        fullWidth={true}
                                        label="Cluster API"
                                        variant='outlined'
                                        value={clusterApiAccess}
                                        onChange={(e: any) => setClusterApiAccess(e.target.value)}
                                    >
                                        {clusterApiOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Ingress</h6>
                                    <ECPTextField select
                                        label="Ingress" fullWidth={true}
                                        value={ingressController}
                                        variant='outlined'
                                        onChange={(e: any) => setIngressController(e.target.value)}
                                    >
                                        {ingressOptions.map((option) => (
                                            <ECPMenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </ECPMenuItem>
                                        ))}
                                    </ECPTextField>
                                </ECPGrid>
                                 {clusterApiAccess == 'public' && (
                                    <>
                                        <ECPGrid size={6}><ECPAlert sx={{ background: '#FFFACE', color: '#7A6001', marginRight: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' }, marginBottom: '16px' }} severity="warning" showCloseButton={false} title='It Is Generally Not Recommended To Give Public Access.' /></ECPGrid>
                                        <ECPGrid size={2}></ECPGrid>
                                    </>
 
                                )}
 
                                <ECPGrid size={8}>
                                    <h6 style={{ marginTop: '0px', marginBottom: '16px', fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Auto Healing</h6>
                                    <ECPCheckbox
                                        label="Automatically Repair Unhealthy Nodes"
                                        checked={autoHeal}
                                        onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setAutoHeal(checked)}
                                    />
                                </ECPGrid>
      
                                <ECPGrid size={8} sx={{ marginBottom: '32px',marginTop: '32px' }}>
                                     <h6 style={{ marginTop: '0px',marginBottom:"16px", fontWeight: 500, fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%' }}>Labels</h6>
                                    <ECPMetadataSelection
                                            onMetadataSelect={onMetadataSelect}
                                            metadataList={labels}
                                          />
                                </ECPGrid>
                            </ECPGrid>
                            {/* help button block */}
                            <div style={{display:"none"}}>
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

export default CreateCluster;