// @ts-nocheck
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { store } from 'ecp-store/store';
import {
  Autocomplete,
} from "@mui/material";
import {
  ECPTable,
  ECPTableSearch,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  ECPAccordian,
  ECPBox,
  ECPChip,
  ECPButton,
  ECPTextField,
  ECPSelect,
  ECPPasswordInput,
  ECPTypography,
  ECPSplitButtonV2,
  ECPMenu,
  ECPMenuItem,
  ECPMuiIcon,
  ECPAlert,
  TypeDeleteModal,
   ConfirmDeleteModalModal,
   ECPDialog
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { 
  fetchShareNetworks,
  fetchShareGroups,
  clearSelectedShareGroup
} from '../../../slices/share-network-slice';
import { 
  fetchShareGroupTypes
} from '../../../slices/share-group-types-slice';
import {
  fetchShareTypes,
  fetchAvailabilityZones,
  fetchShareTypesByGroupType
} from '../../../slices/share-types-slice';
import {
  createShareGroup,
  resetCreateShareGroup,
  clearCreateShareGroupErrors
} from '../../../slices/share-group-create-slice';
import {
  fetchShareGroupSnapshotList
} from '../../../slices/share-group-snapshot-list';
import {
singleDeleteShareGroups,resetDeleteShareGroup,
updateShareGroup,
resetUpdateShareGroup,
clearUpdateErrors
}from '../../../slices/share-group-delete-slice';
import {
  createShareGroupSnapshot,
  resetCreateShareGroupSnapshot,
  clearCreateShareGroupSnapshotErrors
} from '../../../slices/create-share-group-snap-slice';
import type {  ShareGroupType } from "../slices/share-network-slice";
import { Utils, sortTableData, applyClientSideFilters, applyPagination, } from "ecp-utils-lib";
import './ShareGroupList.scss';

const ShareGroupList = React.memo(() => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [rows, updateRows] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  //const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isAccordionExpanded, setIsAccordionExpanded] = useState<boolean>(false);
  const [formKey, setFormKey] = useState<number>(0); // Key to force form re-render
  const [isCreating, setIsCreating] = useState<boolean>(false); // Track if we're actively creating



// Create snapshot dialog states
  const [createSnapshotDialogOpen, setCreateSnapshotDialogOpen] = useState(false);
  const [createSnapshotInput, setCreateSnapshotInput] = useState({
    name: "",
    description: "",
    share_group_id: ""
  });
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState<boolean>(false);



    // Edit dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [rowToEdit, setRowToEdit] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

   //To Delete handle logic
  const [selectedRowIdData, setSelectedRowIdData] = useState<ShareGroupType | null>(null);
    

    //Modal logic
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  // Alert state management
  type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
  type ModalType = 'singleDelete' | string;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });

  //  selectors for share networks
  type RootState = ReturnType<typeof store.getState>;
  const shareNetworksData = useSelector((state: RootState) => state.ShareNetworkReducer?.items || []);
  const shareNetworksStatus = useSelector((state: RootState) => state.ShareNetworkReducer?.status || 'idle');
  const shareNetworksError = useSelector((state: RootState) => state.ShareNetworkReducer?.error || null);

  //  selectors for share group types
  const shareGroupTypesData = useSelector((state: RootState) => state.shareGroupTypesReducer?.items || []);
  const shareGroupTypesStatus = useSelector((state: RootState) => state.shareGroupTypesReducer?.status || 'idle');
  const shareGroupTypesError = useSelector((state: RootState) => state.shareGroupTypesReducer?.error || null);

  //  selectors for share group creation
  const createStatus = useSelector((state: RootState) => state.shareGroupCreateReducer?.createStatus || 'idle');
  const createError = useSelector((state: RootState) => state.shareGroupCreateReducer?.createError || null);
  const createdShareGroup = useSelector((state: RootState) => state.shareGroupCreateReducer?.createdShareGroup || null);

  //  selectors for share types
  const shareTypesData = useSelector((state: RootState) => state.shareTypesReducer?.items || []);
  const shareTypesStatus = useSelector((state: RootState) => state.shareTypesReducer?.status || 'idle');
  const shareTypesError = useSelector((state: RootState) => state.shareTypesReducer?.error || null);

  //  selectors for share types by group type
  const shareTypesByGroupTypeData = useSelector((state: RootState) => state.shareTypesReducer?.shareTypesByGroupType || []);
  const shareTypesByGroupTypeStatus = useSelector((state: RootState) => state.shareTypesReducer?.shareTypesByGroupTypeStatus || 'idle');
  const shareTypesByGroupTypeError = useSelector((state: RootState) => state.shareTypesReducer?.shareTypesByGroupTypeError || null);

  //  selectors for share group snapshots
  const shareGroupSnapshotsData = useSelector((state: RootState) => state.shareGroupSnapshotReducer?.items?.data || []);
  const shareGroupSnapshotsStatus = useSelector((state: RootState) => state.shareGroupSnapshotReducer?.status || 'idle');
  const shareGroupSnapshotsError = useSelector((state: RootState) => state.shareGroupSnapshotReducer?.error || null);

  //  selectors for availability zones
  const availabilityZonesData = useSelector((state: RootState) => state.shareTypesReducer?.availabilityZones || []);
  const availabilityZonesStatus = useSelector((state: RootState) => state.shareTypesReducer?.availabilityZonesStatus || 'idle');
  const availabilityZonesError = useSelector((state: RootState) => state.shareTypesReducer?.availabilityZonesError || null);

  //  selectors for share groups list
  const shareGroupsData = useSelector((state: RootState) => state.ShareNetworkReducer?.shareGroups || []);
  const meta = useSelector((state: RootState) => state.ShareNetworkReducer?.shareGroupsMeta || null);
  const status = useSelector((state: RootState) => state.ShareNetworkReducer?.shareGroupsStatus || 'idle');
  const error = useSelector((state: RootState) => state.ShareNetworkReducer?.shareGroupsError || null);


   const editStatus = useSelector(
      (state: RootState) => state?.shareGroupDeleteReducer?.editStatus
    );

     const singleDeleteStatus = useSelector(
    (state: RootState) => state?.shareGroupDeleteReducer?.singleDeleteStatus || 'idle'
  );


      // Selectors for create share group snapshot
  const createSnapshotStatus = useSelector((state: RootState) => state.shareGroupSnapshotCreateReducer?.createStatus || 'idle');
  const createSnapshotError = useSelector((state: RootState) => state.shareGroupSnapshotCreateReducer?.createError || null);
  const createdShareGroupSnapshot = useSelector((state: RootState) => state.shareGroupSnapshotCreateReducer?.createdShareGroupSnapshot || null);
  
  // Share Group form state
  const [createInput, setCreateInput] = useState({
    name: "",
    description: "",
    shareNetworkId: "",
    availabilityZone: "",
    source_type: "empty", // Set default to 'empty'
    shareGroupType: "",
    shareTypes: [] as string[], // Changed to array for multi-select
    shareGroupSnapshot: ""
  });

  // Segmentation ID state for network selection
  const [segmentationId, setSegmentationId] = useState<string>("");


  // Form validation
  const {
    name,
    description,
    shareNetworkId,
    availabilityZone,
    source_type,
    shareGroupType,
    shareTypes,
    shareGroupSnapshot
  } = createInput;
  
  const isDisabled = !name || 
    (source_type === 'empty' && (!shareNetworkId || !availabilityZone || !shareGroupType)) ||
    (source_type === 'snapshot' && !shareGroupSnapshot) ||
    createStatus === 'loading';
  const isLoading = createStatus === 'loading';

    // Create snapshot form validation
  const isCreateSnapshotDisabled = !createSnapshotInput.name  || createSnapshotStatus === 'loading';
  const isCreateSnapshotLoading = createSnapshotStatus === 'loading';


  // Form options - using API data 
  const shareNetworkOptions = useMemo(() => {
    
    if (!shareNetworksData || shareNetworksData.length === 0) {
      return [];
    }
    
    const options = shareNetworksData.map((network: any) => {
      const option = {
        value: network.share_network_id || network.id,
        label: network.name || network.share_network_id || network.id,
        segmentation_id: network.segmentation_id
      };
      
      return option;
    });
    
    return options;
  }, [shareNetworksData, shareNetworksStatus]);

  const availabilityZoneOptions = useMemo(() => {
    
    // If we have data from API, use it
    if (availabilityZonesData && availabilityZonesData.length > 0) {
      return availabilityZonesData.map((zone: any) => ({
        value: zone.name,
        label: zone.name
      }));
    }
    
    // Fallback to hardcoded values if API failed or no data
    if (availabilityZonesStatus === 'failed' || availabilityZonesStatus === 'idle') {
      return [
        { value: "nova", label: "Nova" },
        { value: "zone-1", label: "Zone 1" },
        { value: "zone-2", label: "Zone 2" },
      ];
    }
    
    // If loading, return empty array
    return [];
  }, [availabilityZonesData, availabilityZonesStatus, availabilityZonesError]);

    const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
    const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
    const permissionList= manilaPermissionList ? manilaPermissionList : userPermissionData;

    const isCreateShareGroup=permissionList?.allowed_rules_grouped?.share_group?.includes("create");
    const isExpandable=permissionList?.allowed_rules_grouped?.share_group?.includes("get");
    const isShareGroupList=permissionList?.allowed_rules_grouped?.share_group?.includes("get_all");
    const isUpdateShareGroup=permissionList?.allowed_rules_grouped?.share_group?.includes("update");
    const isDeleteShareGroup=permissionList?.allowed_rules_grouped?.share_group?.includes("delete");
    const isMainActionButton=permissionList?.allowed_rules_grouped?.share_group_snapshot?.includes("create");
    

    const isMoreOptionsEnabled = isUpdateShareGroup || isDeleteShareGroup;
    const isSplitBtnEnable= isMainActionButton || isMoreOptionsEnabled

useEffect(()=>{
  dispatch(clearSelectedShareGroup());
},[])

  const shareGroupTypeOptions = useMemo(() => {
  return shareGroupTypesData.map((type: any) => ({
    value: type.id,        // MUST be UUID
    label: type.name
  }));
}, [shareGroupTypesData]);
  
  // Share Types options - use share types by group type when available
  const shareTypesOptions = useMemo(() => {
    let options: { value: string; label: string }[] = [];
    
    // Use share types by group type if we have them and a group type is selected
    if (createInput.shareGroupType && shareTypesByGroupTypeData.length > 0) {
      options = shareTypesByGroupTypeData
        .filter((type: any) => type && type.id)
        .map((type: any) => ({
          value: type.id,
          label: type.name || type.id
        }));
    } else {
      // Fallback to general share types
      options = shareTypesData
        .filter((type: any) => type && type.id)
        .map((type: any) => ({
          value: type.id,
          label: type.name || type.id
        }));
    }
    
    // Remove duplicates by creating a Map and converting back to array
    const uniqueOptions = Array.from(
      new Map(options.map((option) => [option.value, option])).values()
    );
    
    return uniqueOptions;
  }, [shareTypesByGroupTypeData, shareTypesData, createInput.shareGroupType]);

  // Share Group Snapshot options - API
  const shareGroupSnapshotOptions = useMemo(() => {
    //const baseOptions = [{ value: "", label: "Choose a snapshot" }];
    
    if (shareGroupSnapshotsData && shareGroupSnapshotsData.length > 0) {
      // Create API options and check for duplicates
      const apiOptions = shareGroupSnapshotsData
        .filter((snapshot: any) => snapshot && snapshot.id) // Filter out invalid entries
        .map((snapshot: any) => ({
          value: snapshot.id,
          label: snapshot.name
        }));
      
      // Check for duplicate IDs
      const uniqueIds = new Set();
      const duplicates: string[] = [];
      apiOptions.forEach((option: any) => {
        if (uniqueIds.has(option.value)) {
          duplicates.push(option.value);
        } else {
          uniqueIds.add(option.value);
        }
      });
      
      if (duplicates.length > 0) {
        console.warn('Duplicate snapshot IDs found:', duplicates);
      }
      
      // Remove duplicates by creating a Map and converting back to array
      const uniqueApiOptions = Array.from(
        new Map(apiOptions.map((option: any) => [option.value, option])).values()
      );
      
      return [ ...uniqueApiOptions];
    }
    
    // Fallback options if no API data (with unique IDs)
    const fallbackOptions = [
      { value: "snap-fallback-001", label: "Snapshot 1 - share-group-snap-1" },
      { value: "snap-fallback-002", label: "Snapshot 2 - share-group-snap-2" },
      { value: "snap-fallback-003", label: "Snapshot 3 - share-group-snap-3" }
    ];
    
    return [ ...fallbackOptions];
  }, [shareGroupSnapshotsData]);

  
  const shareGroupSourceTypeOptions = useMemo(() => [
    { label: "No Source, Empty Share Group", value: "empty" },
    { label: "Snapshot", value: "snapshot" }
  ], []);

    // Share Group options for snapshot creation
  const shareGroupOptions = useMemo(() => {
    if (!shareGroupsData || shareGroupsData.length === 0) {
      return [];
    }
    
    return shareGroupsData.map((group: any) => ({
      value: group?.share_group_id || group?.id || '',
      label: group?.name || group?.share_group_id || group?.id || 'Unnamed Group'
    }));
  }, [shareGroupsData]);

  // Show success/error Status notification alert
  const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setAlert({ message, type });    
  };

  // Helper function to clear all form fields
  const clearForm = () => {
    setCreateInput({
      name: "",
      description: "",
      shareNetworkId: "",
      availabilityZone: "",
      source_type: "empty",
      shareGroupType: "",
      shareTypes: [],
      shareGroupSnapshot: ""
    });
    setSegmentationId(""); 
    setIsAccordionExpanded(false); 
    dispatch(resetCreateShareGroup());
    dispatch(clearCreateShareGroupErrors());
    setFormKey(prev => prev + 1); // Reset form validation state
  };

   // Helper function to clear create snapshot form
  const clearCreateSnapshotForm = () => {
    setCreateSnapshotInput({
      name: "",
      description: "",
      share_group_id: ""
    });
    setCreateSnapshotDialogOpen(false);
    dispatch(resetCreateShareGroupSnapshot());
    dispatch(clearCreateShareGroupSnapshotErrors());
  };

  // Form handlers
  const handleChange =
    (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement> | any) => {
      const newValue = e.target.value;
      
      setCreateInput((prev) => {
        const updated = { ...prev, [key]: newValue };
        
        // If source_type changes, reset conditional fields
        if (key === 'source_type') {
          if (newValue === 'empty') {
            updated.shareGroupSnapshot = '';
          } else if (newValue === 'snapshot') {
            updated.shareNetworkId = '';
            updated.availabilityZone = '';
            updated.shareGroupType = '';
            updated.shareTypes = [];
            setSegmentationId(''); // Clear segmentation ID
            // Fetch share group snapshots when switching to snapshot mode
            fetchShareGroupSnapshotsData();
          }
        }
        
        // If shareNetworkId changes, update segmentation ID
        if (key === 'shareNetworkId') {
          const selectedNetwork = shareNetworkOptions.find(option => option.value === newValue);
          const segId = selectedNetwork?.segmentation_id || '';
          setSegmentationId(segId);
        }
        
        // If shareGroupType changes, reset shareTypes and fetch new share types
        if (key === 'shareGroupType') {
          updated.shareTypes = [];
          // Fetch share types for the selected group type
          if (newValue) {
            fetchShareTypesByGroupTypeData(newValue);
          }
        }
        
        return updated;
      });
    };

  // Handle multi-select for share types
  const handleShareTypesChange = (event: any) => {
    const value = event.target.value;
    setCreateInput((prev) => ({
      ...prev,
      shareTypes: typeof value === 'string' ? value.split(',') : value,
    }));
  };

  // Handle create snapshot form changes
  const handleCreateSnapshotChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement> | any) => {
    const newValue = e.target.value;
    setCreateSnapshotInput((prev) => ({
      ...prev,
      [key]: newValue
    }));
  };

  // Handle create snapshot dialog open/close
  const handleOpenCreateSnapshotDialog = () => {
    setCreateSnapshotDialogOpen(true);
  };

  const handleCloseCreateSnapshotDialog = () => {
    setCreateSnapshotDialogOpen(false);
    setCreateSnapshotInput({
      name: "",
      description: "",
      share_group_id: ""
    });
  };


   //Delete Modal Logic open
      const handleDialogeModalOpen = (type:ModalType) => {
        if (!type) return;
        setDialogType(type);
        setOpenModal(true);
        if(type==="singleDelete"){
          setDeleteType("delete_type")
        }    
      };

      //Close modal
      const handleDialogeModalClose = () => {
        setOpenModal(false);
      };


      //singel delete
        const handleSingleDelete = async () => {
        if (!selectedRowIdData) return;
        try {
          // Reset any previous delete errors
          dispatch(resetDeleteShareGroup());
          
          // Use share_group_id as primary, fallback to id
          const deleteId = selectedRowIdData.share_group_id || selectedRowIdData.id;
          
          if (!deleteId) {
            console.error('No valid ID found for deletion');
            return;
          }
          
          const resultAction = await dispatch(singleDeleteShareGroups(deleteId));
         
          
          if (singleDeleteShareGroups.fulfilled.match(resultAction)) {
            const response = resultAction.payload;
            
            // Refresh the list after successful deletion (for server sync)

            setTimeout(() => {
              dispatch(fetchShareGroups({ refresh: true }));
            }, 500);
            
            const successMessage = response?.data?.status?.message || 
                                   response?.status?.message || 
                                   'Share group deleted successfully';
            
            showAlert(`${selectedRowIdData.name} ${successMessage}`, "success");
          }
          
          if (singleDeleteShareGroups.rejected.match(resultAction)) {
            const payload = resultAction.payload as any;
            
            let errorMessage = "Unable to delete share group";
            
            if (payload?.status?.code) {
              errorMessage = `${payload.status.code}: ${payload.error?.details || payload.error?.message || 'Delete failed'}`;
            } else if (payload?.message) {
              errorMessage = payload.message;
            } else if (typeof payload === 'string') {
              errorMessage = payload;
            } else if (payload?.error) {
              errorMessage = typeof payload.error === 'string' ? payload.error : JSON.stringify(payload.error);
            }
            
            showAlert(errorMessage, "error");
          }
          
        } catch (err: any) {
          let errorMessage = "Unable to delete share group";
          
          if (err?.status?.code) {
            errorMessage = `${err.status.code}: ${err.error?.details || err.error?.message || 'Delete failed'}`;
          } else if (err?.message) {
            errorMessage = err.message;
          } else if (typeof err === 'string') {
            errorMessage = err;
          }
          
          showAlert(errorMessage, "error");
        } finally {
          handleDialogeModalClose();
          setSelectedRowIdData(null);
        }
      };

  //Create
  const handleCreate = async () => {
    if (isDisabled) return;

    try {
      // Set creation flag to track active creation attempt
      setIsCreating(true);
      
      // Clear any previous errors
      dispatch(clearCreateShareGroupErrors());

      // Prepare payload matching the API schema
      const payload = {
        name: createInput.name,
        description: createInput.description || "",
        source_type: createInput.source_type === 'snapshot' ? 'snapshot' : 'empty' as const,
        ...(createInput.source_type === 'empty' ? {
          availability_zone: createInput.availabilityZone,
          share_group_type_id: createInput.shareGroupType,
          share_type_ids: createInput.shareTypes,
          share_network_id: createInput.shareNetworkId
        } : {
          share_group_snapshot_id: createInput.shareGroupSnapshot
        })
      };
      
      // Additional validation for snapshot mode
      if (createInput.source_type === 'snapshot' && !createInput.shareGroupSnapshot) {
        showAlert("Please select a share group snapshot", "error");
        setIsCreating(false);
        return;
      }
      
      // Additional validation for empty mode
      if (createInput.source_type === 'empty') {
        const missingFields = [];
        if (!createInput.availabilityZone) missingFields.push('Availability Zone');
        if (!createInput.shareGroupType) missingFields.push('Share Group Type');
        if (!createInput.shareNetworkId) missingFields.push('Share Network');
        
        if (missingFields.length > 0) {
          showAlert(`Please fill in the following required fields: ${missingFields.join(', ')}`, "error");
          setIsCreating(false);
          return;
        }
        
        // Check if share network ID looks valid
        if (createInput.shareNetworkId && !createInput.shareNetworkId.includes('sn-') && createInput.shareNetworkId.length < 10) {
          console.warn("Share Network ID might be invalid:", createInput.shareNetworkId);
        }
      }
      
      
       // Dispatch the create action
      const resultAction = await dispatch(createShareGroup(payload));
      
      // Check if API call succeeded 
      if (createShareGroup.fulfilled.match(resultAction)) {

         // Reset creation flag on success
        setIsCreating(false);
        
        // Create the new share group object for the table
        const newShareGroup = {
          id: resultAction?.payload?.data?.id || Date.now().toString(),
          share_group_id: resultAction?.payload?.data?.id || Date.now().toString(),
          name: resultAction?.payload?.data?.name || createInput.name,
          description: resultAction?.payload?.data?.description || createInput.description,
          status: resultAction?.payload?.data?.status || 'creating',
          availability_zone: resultAction?.payload?.data?.availability_zone || createInput.availabilityZone,
          share_network: resultAction?.payload?.data?.share_network_name || 'Unknown',
          share_network_id: resultAction?.payload?.data?.share_network_id || createInput.shareNetworkId,
          source_share_group_snapshot: resultAction?.payload?.data?.share_group_snapshot_id || '-',
          created_at: resultAction?.payload?.data?.created_at || new Date().toISOString(),
          updated_at: resultAction?.payload?.data?.created_at || new Date().toISOString()
        };
        
        // Simple refresh 
        dispatch(fetchShareGroups({refresh: true }));
        
        // Clear form and close accordion
        clearForm();
        
        showAlert(resultAction?.payload?.status?.message || "Share group created successfully!", "success");
        
        // Scroll to top to show the new item
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Check if creation failed 
      if (createShareGroup.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;
        let backendMessage = "Failed to create share group.";
        
        // Safely extract error message, ensuring it's always a string
        if (payload?.error?.details) {
          backendMessage = typeof payload.error.details === 'string' 
            ? payload.error.details 
            : JSON.stringify(payload.error.details);
        } else if (payload?.details) {
          backendMessage = typeof payload.details === 'string' 
            ? payload.details 
            : JSON.stringify(payload.details);
        } else if (payload?.status?.message) {
          backendMessage = typeof payload.status.message === 'string' 
            ? payload.status.message 
            : JSON.stringify(payload.status.message);
        } else if (payload && typeof payload === 'string') {
          backendMessage = payload;
        } else if (payload) {
          // Convert any object to string to prevent React rendering errors
          backendMessage = JSON.stringify(payload);
        }
        showAlert(backendMessage, "error");
        clearForm(); 
        setIsCreating(false); 
        return;
      }

      // If we get here, the action was neither fulfilled nor rejected
      showAlert("Unexpected response from server.", "error");
      clearForm(); 
      setIsCreating(false); 
    } catch (error: any) {
      showAlert(error?.message || "Error creating share group.", "error");
      clearForm(); 
      setIsCreating(false); 
    }
  };

  const handleCancel = () => {
    clearForm(); 
  };

  // Handle accordion expand/collapse
  const handleAccordionToggle = () => {
    setIsAccordionExpanded((prev) => {
      console.log('Setting accordion expanded to:', !prev);
      return !prev;
    });
  };

  const formatShareGroupsData = useMemo(() => {
    if (!shareGroupsData || shareGroupsData.length === 0) return [];
    return shareGroupsData.map((group: any, index: number) => ({
      id: group?.id || group?.share_group_id || `group-${index}`,
      share_group_id: group?.share_group_id || group?.id || '',
      name: group?.name || '',
      description: group?.description || 'N/A',
      status: group?.status || 'N/A',
      availability_zone: group?.availability_zone || 'N/A',
      share_network: group?.share_network || 'N/A',
      share_network_id: group?.share_network_id || 'N/A',
      source_share_group_snapshot: group?.source_share_group_snapshot || '-',
      created_at: group?.created_at || 'N/A',
      updated_at: group?.updated_at || 'N/A'
    }));
  }, [shareGroupsData]);

  const columns = useMemo(() => [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: 'Name',
      isLink: true,
      link: '/storage/alpha-file-storage/share-groups/details'
    },
    {
      id: 'status',
      type: 'text',
      disablePadding: false,
      label: 'Status',
      
    },
    {
      id: 'availability_zone',
      type: 'text',
      disablePadding: false,
      label: 'Availability Zone'
    },
    {
      id: 'share_network_id',
      type: 'text',
      disablePadding: false,
      label: 'Share Network',
      isLink: true,
      
    },
    {
      id: 'source_share_group_snapshot',
      type: 'text',
      disablePadding: false,
      label: 'Source Snapshot'
    },
    ...(isSplitBtnEnable ? [{
      id: 'actionButton',
      label: 'Action',
      type: 'actionButton',
      isLink: false,
      disablePadding: true,
      textalign: 'center'
    }]:[]),
    
  ], []);

  const expandableFields = useMemo(() => [
    { label: 'ID', value: 'id' }
  ], []);

  // Request param with refresh
  const requestParam = {
    refresh: true
  };

  // Fetch share networks for dropdown 
  const fetchShareNetworksData = async () => {
    try {
      if (shareNetworksStatus === 'idle') {
        dispatch(fetchShareNetworks({ refresh: false }));
      }
    } catch (err: any) {
      console.error('Failed to fetch share networks:', err);
    }
  };

  // Fetch share group types for dropdown
  const fetchShareGroupTypesData = async () => {
    try {

      // Always fetch if idle or failed
      if (shareGroupTypesStatus === 'idle' || shareGroupTypesStatus === 'failed') {
        dispatch(fetchShareGroupTypes({ refresh: true }));
      }
    } catch (err: any) {
      console.error('Failed to fetch share group types:', err);
    }
  };

  // Fetch share types for dropdown
  const fetchShareTypesData = async () => {
    try {
      if (shareTypesStatus === 'idle' || shareTypesStatus === 'failed') {
        dispatch(fetchShareTypes({ refresh: true }));
      }
    } catch (err: any) {
      console.error('Failed to fetch share types:', err);
    }
  };

  // Fetch share types by group type for dropdown
  const fetchShareTypesByGroupTypeData = async (shareGroupTypeId: string) => {
    try {
      if (shareGroupTypeId) {
        await dispatch(fetchShareTypesByGroupType({ 
          shareGroupTypeId, 
          refresh: true 
        }));
      }
    } catch (err: any) {
      console.error('Failed to fetch share types by group type:', err);
    }
  };

  // Fetch availability zones for dropdown
  const fetchAvailabilityZonesData = async () => {
    try {
      if (availabilityZonesStatus === 'idle' || availabilityZonesStatus === 'failed') {
        dispatch(fetchAvailabilityZones({ refresh: true }));
      }
    } catch (err: any) {
      console.error('Failed to fetch availability zones:', err);
    }
  };

  // Fetch share group snapshots for dropdown
  const fetchShareGroupSnapshotsData = async () => {
    try {
      if (shareGroupSnapshotsStatus === 'idle' || shareGroupSnapshotsStatus === 'failed') {
        dispatch(fetchShareGroupSnapshotList({ refresh: true }));
      }
    } catch (err: any) { 
      console.error('Failed to fetch share group snapshots:', err);
    }
  };

  // All data fetching functions simplified
  
  const handleShareGroupAction = (actionId: string, group?: any) => {
    setSelectedItem(group)
    console.log(group,"group in v2actionbtn function")
    switch (actionId) {      
      case "update":
        setRowToEdit(group.share_group_id || group.id);
        setEditName(group?.name || '');
        setEditDescription(group?.description || '');
        setEditDialogOpen(true);
        break;
      case "create-snapshot":
        setCreateSnapshotInput({
          share_group_id: group.id ||  group.share_group_id || '',
          name: '',
          description: ''
        });
        setCreateSnapshotDialogOpen(true);
        break;
      case "delete":
        setSelectedRowIdData(group);
        handleDialogeModalOpen("singleDelete");
        break;
      default:  
    }
  };

  useEffect(() => {
    // Clear any stale creation errors on mount
    dispatch(clearCreateShareGroupErrors());
    dispatch(resetCreateShareGroup());
    dispatch(resetDeleteShareGroup());
    dispatch(resetUpdateShareGroup());
    dispatch(resetCreateShareGroupSnapshot());
    
    // Fetch dropdown data
    fetchShareNetworksData(); 
    fetchShareGroupTypesData();
    fetchShareTypesData();
    fetchAvailabilityZonesData();
    fetchShareGroupSnapshotsData();
    
    
    // Simple data fetching
    if (status === "idle") {
      dispatch(fetchShareGroups());
    } else if (status === "succeeded" && shareGroupsData) {
      const formattedRows = shareGroupsData.map((group: any, index: number) => {
             // Determine source type and create conditional action button
      const sourceType = group.source_share_group_snapshot && group.source_share_group_snapshot !== '-' ? 'snapshot' : 'empty';
        
        return {
          id: group?.id || group?.share_group_id || `group-${index}`,
          share_group_id: group?.share_group_id || group?.id || '',
          name: group?.name || '',
          description: group?.description || 'N/A',
          status: group?.status || 'N/A',
          availability_zone: group?.availability_zone || 'N/A',
          share_network: group?.share_network || 'N/A',
          share_network_id: group?.share_network_id || 'N/A',
          source_share_group_snapshot: group?.source_share_group_snapshot || '-',
          created_at: group?.created_at || 'N/A',
          updated_at: group?.updated_at || 'N/A',
          actionButton: <ECPSplitButtonV2
//          sx={{ 
//           width: "156px",
          
//  '& .MuiButton-root': {
//     whiteSpace: "normal",
//     lineHeight: "1.2",
//   }

//           }}
          label={sourceType === 'snapshot' ? "CREATE SHARE GROUP SNAPSHOT" : "UPDATE"}
          actions={getRowActionItems(sourceType,group)}
          onMainBtnClick={()=>{
            const actionId = sourceType === 'snapshot' ? 'create-snapshot' : 'update';
            handleShareGroupAction(actionId,group)
          }}
          mainBtnDisabled={!isMainActionButton}
          moreActionDisabled={!isMoreOptionsEnabled}
          disabled={!isSplitBtnEnable}
        />

        };
      });
      
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(formattedRows);
      updateRows(formattedRows.slice(start, end));
    }
  }, [status, shareGroupsData, dispatch, pageNumber, rowsPerPage]);

  // Simple pagination 
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData.slice(start, end));
  }, [pageNumber, rowsPerPage, allTableData]);

  // Handle navigation from share group snapshot - auto-expand accordion and pre-populate form
  useEffect(() => {
    const navigationState = location.state as any;
    if (navigationState?.openCreateForm) {
      // Auto-expand the accordion
      setIsAccordionExpanded(true);
      
      // Pre-populate form if snapshot data is provided
      if (navigationState.sourceSnapshot) {
        const snapshot = navigationState.sourceSnapshot;
        setCreateInput(prev => ({
          ...prev,
          name: `share-group-from-${snapshot.name || 'snapshot'}`,
          description: `Share group created from snapshot: ${snapshot.name || snapshot.id}`,
          source_type: "snapshot",
          shareGroupSnapshot: snapshot.id || ""
        }));
        
        showAlert(`Form opened to create share group from snapshot: ${snapshot.name}`, "info");
      }
      
      // Clear the navigation state to prevent re-triggering
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);


  // Handle creation errors
  useEffect(() => {
    // Only show error alerts if we're actively creating (not stale errors from previous sessions)
    if (createStatus === 'failed' && createError && isCreating) {
      // Ensure createError is always a string before showing alert
      const errorMessage = typeof createError === 'string' 
        ? createError 
        : JSON.stringify(createError);
      showAlert(errorMessage, "error");
      setIsCreating(false); // Reset creation flag
    }
    
    // Reset creation flag on success
    if (createStatus === 'succeeded' && isCreating) {
      setIsCreating(false);
    }
  }, [createStatus, createError, isCreating]);



  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  const handleRowExpand = (rowId: string | number) => {
    const id = String(rowId);
    setExpandedRowId(id === expandedRowId ? null : id);
  };

  const getExpandedDetails = () => {
    if (expandedRowId) {
      const rowData = allTableData.find(row => row.id === expandedRowId);
      if (rowData) {
        const formatValue = (value: any): string => {
          if (value === "-") return "None";
          if (value === null || value === undefined) return "-";
          return String(value);
        };

        return {
          [expandedRowId]: {
            data: [{
              id: formatValue(rowData.id),
              description: formatValue(rowData.description)
            }]
          }
        };
      }
    }
    return {};
  };


   
      // Function to get conditional row action items based on source type
  const getRowActionItems = (sourceType, group) => {
    if (sourceType === 'snapshot' || sourceType !== 'empty') {
      // For snapshot-created share groups
      return [
        ...(isUpdateShareGroup ? [
           { 
           id: 'update',
           label: 'Update',
           onClick: () => handleShareGroupAction("update", group),
           }]:[]),
        ...(isDeleteShareGroup ? [
          {
          id: "delete",
          label: "Delete Share Group",
          isDisabled: false,
          itemListColor: "#d32f2f",
          icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
          onClick: () => handleShareGroupAction("delete", group),
          }
        ]:[]),
        
      ];
    } else {
      // For empty-created share groups
      return [
        ...(isDeleteShareGroup ? [
                  {
          id: "delete",
          label: "Delete Share Group",
          isDisabled: false,
          itemListColor: "#d32f2f",
          icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
          onClick: () => handleShareGroupAction("delete", group),
        }
        ] : []),

      ];
    }
  };

 
  const doRefresh = () => {
    // Simple refresh
    dispatch(fetchShareGroups({ refresh: true }));
    setActiveFilters([]);
    setPageNumber(1);
    setExpandedRowId(null);
  };

 const doClickCellLink = (rowInfo: any, columnInfo: any, event?: React.MouseEvent) => {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  
  if (columnInfo.id === 'share_network_id') {
    navigate(`/storage/alpha-file-storage/share-network/${rowInfo.share_network_id}`, {
      state: {
        name: rowInfo.share_network,
        networkData: {
          id: rowInfo.share_network_id,
          name: rowInfo.share_network,
        }
      }
    });
  } else if (columnInfo.id === 'name') {
    navigate(`/storage/alpha-file-storage/share-group/${rowInfo.id}`, {
      state: {
        name: rowInfo.name,
        groupData: {
          id: rowInfo.id,
          name: rowInfo.name,
          status: rowInfo.status,
          availability_zone: rowInfo.availability_zone,
          share_network: rowInfo.share_network,
          share_network_id: rowInfo.share_network_id,
          source_share_group_snapshot: rowInfo.source_share_group_snapshot,
          description: rowInfo.description
        }
      }
    });
  }
};

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      updateRows(sorted.slice(start, end));
      setAllTableData(sorted);
    }
  };

  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }

    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value
    }));

    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const totalItems =
    filteredData.length > 0 ? filteredData.length : allTableData.length;


// Create confirm snapshot
  const handleCreateSnapshot = async () => {
    if (isCreateSnapshotDisabled) return;

    try {
      setIsCreatingSnapshot(true);
      
      // Clear any previous errors
      dispatch(clearCreateShareGroupSnapshotErrors());

      // Prepare payload
      const payload = {
        name: createSnapshotInput.name,
        description: createSnapshotInput.description || "",
        share_group_id: createSnapshotInput.share_group_id
      };
      
      const resultAction = await dispatch(createShareGroupSnapshot(payload));
      
      if (createShareGroupSnapshot.fulfilled.match(resultAction)) {
        const response = resultAction.payload;
        showAlert(`Share group snapshot "${payload.name}" created successfully`, "success");
        
        // Clear form and close accordion
        clearCreateSnapshotForm();
        
        // Optionally refresh the share groups list
        setTimeout(() => {
          dispatch(fetchShareGroups({ refresh: true }));
        }, 500);
        
      } else if (createShareGroupSnapshot.rejected.match(resultAction)) {
        const error = resultAction.payload || "Failed to create share group snapshot";
        const errorMessage = typeof error === 'string' ? error : JSON.stringify(error);
        showAlert(errorMessage, "error");
      }
    } catch (error: any) {
      showAlert(error?.message || "Error creating share group snapshot.", "error");
    } finally {
      setIsCreatingSnapshot(false);
    }
  };

  const handleCancelCreateSnapshot = () => {
    clearCreateSnapshotForm();
  };



  // Edit functions
  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setRowToEdit(null);
    setEditName('');
    setEditDescription('');
  };


//Confirm Edit
  const confirmEditShareGroup = async () => {
      if (!rowToEdit || !editName.trim()) return;
  
      try {
        const resultAction = await dispatch(updateShareGroup({
          id: rowToEdit,
          name: editName.trim(),
          description: editDescription.trim()
        }));
  
        if (updateShareGroup.fulfilled.match(resultAction)) {
          // Refresh the list to get updated data
          dispatch(fetchShareGroups(requestParam));
          showAlert("Share group updated successfully!", "success");
        } else {
          // Handle error message properly to avoid React rendering issues
          let errorMessage = "Failed to update share group.";
          
          if (typeof resultAction.payload === 'string') {
            errorMessage = resultAction.payload;
          } else if (resultAction.payload && typeof resultAction.payload === 'object') {
            errorMessage = resultAction.payload.detail || 
                          resultAction.payload.message || 
                          errorMessage;
          }
          
          showAlert(errorMessage, "error");
        }
      } catch (err: any) {
        const errorMessage = typeof err.message === 'string' ? err.message : "Update failed";
        showAlert(errorMessage, "error");
      } finally {
        handleCloseEditDialog();
      }
    };







  return (
    <>
    
      
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname='/storage/alpha-file-storage/share-groups'
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert Display  */}
      {alert.message && (
        <ECPGrid size={5} className="alert-grid">
          <ECPAlert severity={alert.type || "info"} message={alert.message} />
        </ECPGrid>
      )}

{isCreateShareGroup && 
      <ECPGrid size={12}>
       
        <ECPAccordian 
          title="Create Share Group" 
          leftIcon="add"
          expanded={isAccordionExpanded}
          handleExpand={handleAccordionToggle}
        >
          <ECPBox className="create-shareGroup-form-container" 
           sx={{ padding: '1rem 2rem 1rem 2rem' }}
          >
           

            {/* Form body */}
            <ECPGrid
              container
              rowSpacing={1}
              columnSpacing={3}
              className="create-shareGroup-form-body"
            >
              {/* Left column */}
              <ECPGrid size={6}>
                <ECPTextField
                  key={`name-field-${formKey}`}
                  variant="outlined"
                  required
                  label="Share Group Name"
                  id="share-group-name"
                  fullWidth
                  size="small"
                  value={createInput.name}
                  onChange={handleChange("name")}
                  ishelpertext={true}
                  sx={{ 
                    mb: 0,
                    '& .MuiInputLabel-root': {
                      backgroundColor: 'white',
                      paddingX: '4px'
                    }
                  }}
                />
                
                <ECPBox sx={{ mt: '0.9rem' }}>
                  <ECPSelect
                    options={shareGroupSourceTypeOptions}
                    label="Source Type"
                    id="source-type-select"
                    fullWidth
                    size="small"
                    variant="outlined" 
                    value={createInput.source_type}
                    onChange={handleChange("source_type")}                
                    MenuProps={{
                      PaperProps: {
                        style: {
                          maxHeight: 240,
                        },
                      },
                    }}
                  />
                </ECPBox>

                {/* Only show these fields when source_type is 'empty' */}
                {createInput.source_type === 'empty' && (
                  <>
                    <ECPBox sx={{ mt: '1.8rem' }} >
                      <ECPSelect
                        options={availabilityZoneOptions}
                        label="Availability Zone"
                        id="availability-zone"
                        variant="outlined"
                        required
                        fullWidth
                        size="small"
                        value={createInput.availabilityZone}
                        onChange={handleChange("availabilityZone")}                 
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: 240,
                            },
                          },
                        }}
                      />
                    </ECPBox>
                  </>
                )}

                {/* Only show Share Group Snapshot when source_type is 'snapshot' */}
                {createInput.source_type === 'snapshot' && (
                  <ECPBox sx={{ mt: '1.8rem' }}>
                    <ECPSelect
                      options={shareGroupSnapshotOptions}
                      label="Share Group Snapshot"
                      variant="outlined"
                      id="share-group-snapshot"
                      required
                      fullWidth
                      size="small"
                      value={createInput.shareGroupSnapshot}
                      onChange={handleChange("shareGroupSnapshot")}
                      MenuProps={{
                        PaperProps: {
                          style: {
                            maxHeight: 240,
                          },
                        },
                      }}
                    />
                  </ECPBox>
                )}
              </ECPGrid>

              {/* Right column */}
              <ECPGrid size={6} className="create-shareGroup-right-fields">
                <ECPTextField
                  label="Description"
                  id="share-group-description"
                  variant="outlined"
                  fullWidth
                  size="medium"
                  multiline
                  rows={6}
                  ishelpertext={false}
                  value={createInput.description}
                  onChange={handleChange("description")}
                />
              </ECPGrid>

              {/* Always visible when source_type is empty */}
              {createInput.source_type === 'empty' && (
                <ECPGrid size={6}>
                  <ECPBox>
                    <ECPSelect
                      options={shareGroupTypeOptions}
                      label="Share Group Type"
                      id="share-group-type"
                      required
                      variant="outlined"
                      fullWidth
                      size="small"
                      value={createInput.shareGroupType}
                      onChange={handleChange("shareGroupType")}             
                      // MenuProps={{
                      //   PaperProps: {
                      //     style: {
                      //       maxHeight: 240,
                      //     },
                      //   },
                      // }}
                    />
                  </ECPBox>
                </ECPGrid>
              )}

              {/* Share Types - Only visible when Share Group Type is selected */}
              {createInput.source_type === 'empty' && createInput.shareGroupType && (
                <ECPGrid size={6}>
                  <ECPBox>
                    <Autocomplete
                      multiple
                      options={shareTypesOptions}
                      getOptionLabel={(option) => option.label}
                      value={shareTypesOptions.filter(option => 
                        createInput.shareTypes.includes(option.value)
                      )}
                      onChange={(_, newValue) => {
                        const selectedValues = newValue?.map(item => item.value) || [];
                        setCreateInput(prev => ({
                          ...prev,
                          shareTypes: selectedValues
                        }));
                      }}
                      renderInput={(params) => (
                        <ECPTextField
                          {...params}
                          label="Share Types (Multiple Selection)"
                          fullWidth
                          size="small"
                          variant="outlined"
                          ishelpertext={false}
                          helperText=""
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value?.map((option, index) => (
                          <ECPChip
                            {...getTagProps({ index })}
                            key={option.value}
                            label={option.label}
                            size="small"
                          />
                        ))
                      }
                    />
                  </ECPBox>
                </ECPGrid>
              )}

              {/* Share Network - Dynamic positioning */}
              {createInput.source_type === 'empty' && (
                <ECPGrid size={createInput.shareGroupType ? 6 : 6}>
                  <ECPBox>
                    <ECPSelect
                      options={shareNetworkOptions}
                      label="Share Network"
                      variant="outlined"
                      id="share-network-id"
                      required
                      fullWidth
                      size="small"
                      value={createInput.shareNetworkId}
                      onChange={handleChange("shareNetworkId")}                   
                      // MenuProps={{
                      //   PaperProps: {
                      //     style: {
                      //       maxHeight: 240,
                      //     },
                      //   },
                      // }}
                    />
                  </ECPBox>
                </ECPGrid>
              )}

              {/* Segmentation ID alert - Dynamic positioning */}
              {createInput.shareNetworkId && 
               createInput.source_type === 'empty' &&
               (segmentationId === '-' || segmentationId === '' || !segmentationId) && (
                <ECPGrid size={createInput.shareGroupType ? 6 : 12}>
                  <ECPBox>
                    <ECPAlert
                      severity="info"
                      message="Ensure segmentation ID is set by platform team before using this network."
                      showCloseButton={false}
                    />
                  </ECPBox>
                </ECPGrid>
              )}
            </ECPGrid>

             {/* Footer */}
             <ECPGrid size={12} style={{marginTop:"32px"}}>
              <ECPBox className="create-shareGroup-firstRow-btns" sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <ECPBox className="create-shareGroup-btn-wrapper" sx={{ display: 'flex', gap: '1rem' }}>
                  <ECPButton
                    variant="contained"
                    label={isLoading ? "CREATING..." : "CREATE"}
                    className="create-btn"
                    onClick={handleCreate}
                    disabled={isDisabled}
                    sx={{
                      backgroundColor: '#0081A7',
                      width: "11.875rem", 
                      height:"2.625rem",
                      '&:hover': {
                        backgroundColor: '#006d91'
                      },
                      '&:active': {
                        backgroundColor: '#0081A7'
                      },
                      '&.Mui-disabled': {
                        backgroundColor: 'rgba(0, 0, 0, 0.12)',
                        color:'#fff',
                      }
                    }}
                  />

                  <ECPButton
                    variant="outlined"
                    color="info"
                    label="CANCEL"
                    className="cancel-btn"
                    onClick={handleCancel}
                    sx={{
                      width: "11.875rem", 
                      height:"2.625rem",
                    }}
                  />
                  <div style={{display:"none"}}>
                      <ECPButton
                                    variant="outlined"
                                    color="info"
                                    label="HELP"
                                    iconName="HelpOutline"
                                    className="help-btn"
                                  />
                  </div>
                
                </ECPBox>
              </ECPBox>
            </ECPGrid>
          </ECPBox>
        </ECPAccordian>
      </ECPGrid>
}
      <ECPGrid size={12}>
        { isShareGroupList && 
        <ECPTableSearch
          columns={columns.filter(col => col.id !== 'actionButton' && col.id !== 'select' && col.type !== 'actionButton')}
          data={rows}
          label='Columns'
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
}
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop open={
            isLoading || 
            isCreateSnapshotLoading || 
            editStatus === 'loading' || 
            singleDeleteStatus === 'loading' ||
            status === 'loading'
          }  />
          {
       isShareGroupList && 
        <ECPTable
          columns={columns}
          rows={rows}
          onRowExpand={handleRowExpand}
          showDeleteButton={false}
          showRefreshButton={true}
          showMoreActionButton={false}
          doRefresh={doRefresh}
         // doRowAction={doRowAction}
          doClickCellLink={doClickCellLink}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={totalItems}
          pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}
          showCheckBox={false}
          actionType="action"
          rowBtnLabel="ACTION"
          expandedDetails={getExpandedDetails()}
          expandableFields={expandableFields}
          showExpandableRow={isExpandable}
        />
          }
      </ECPGrid>



    {/* Create Share Group Snapshot Dialog */}
      <ECPDialog
        open={createSnapshotDialogOpen}
        title='Create Share Group Snapshot'
        className='ECP-dialog'
        sx={{
          "& .MuiDialog-paper": {
            width: "40vw",
            maxWidth: "40vw",
          },
          "& .MuiDialogTitle-root .MuiTypography-root": {
            fontWeight: 500,
            fontSize: "1.25rem",
          },
        }}
        body={
          <div className="create-shareGrpSnap-from-snap-titleText">
            <ECPTypography className="create-snapshot-dialog-text">
              Please, choose a name for the new share group 
              snapshot, that will be created from 
              "{createSnapshotInput.share_group_id}" share group.
            </ECPTypography>
            <div className="create-snapshot-dialog-field">

              <ECPTextField
                variant="outlined"
                label="Name"
                value={createSnapshotInput.name}
                ishelpertext={false}
                onChange={handleCreateSnapshotChange('name')}
                className="snapshot-create-textfield"
                sx={{
                  width: "100% !important",
                  "& .MuiInputBase-root": {
                    width: "100% !important",
                  },
                }}
              />
              
              <ECPTextField
                variant="outlined"
                label="Description"
                value={createSnapshotInput.description}
                onChange={handleCreateSnapshotChange('description')}
                multiline
                rows={3}
                className="snapshot-create-textfield"
                ishelpertext={false}
                sx={{
                  width: "100% !important",
                  "& .MuiInputBase-root": {
                    width: "100% !important",
                  },
                }}
              />
            </div>
          </div>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseCreateSnapshotDialog}
              className="cancel-button"
              label="CANCEL"
              variant="outlined"
              sx={{
                color: "#003560",
                borderColor: "#00356080",
              }}
            />

            <ECPButton
              label={isCreateSnapshotLoading ? "CREATING..." : "CREATE SNAPSHOT"}
              className="create-snapshot-button"
              onClick={handleCreateSnapshot}
              disabled={isCreateSnapshotDisabled}
              sx={{
                background: "#0081a7",
              }}
            />
          </>
        }
      />

    {/* Edit Dialog */}
      <ECPDialog
        open={editDialogOpen}
        title='Edit Share Group'
        className='ECP-dialog'
        sx={{
          "& .MuiDialog-paper": {
            width: "30vw",
            maxWidth: "30vw",
          },
          "& .MuiDialogTitle-root .MuiTypography-root": {
            fontWeight: 500,
            fontSize: "1.25rem",
          },
        }}
        body={
          <div className="edit-dialog-txtWrap">
            <ECPTypography className="edit-dialog-text">
              From Here You Can Modify Name and Description of Share Group
            </ECPTypography>
            <div className="edit-dialog-fields">
              <ECPTextField
                variant="outlined"
                label="Share Group Name"
                required
                value={editName}
                ishelpertext={true}
                onChange={(e: any) => setEditName(e.target.value)}
                className="share-edit-textfield"
                sx={{
                  width: "100% !important",
                  "& .MuiInputBase-root": {
                    width: "100% !important",
                  },
                }}
              />
              <ECPTextField
                variant="outlined"
                label="Description"
                value={editDescription}
                onChange={(e: any) => setEditDescription(e.target.value)}
                multiline
                rows={3}
                className="share-edit-textfield"
                ishelpertext={false}
                sx={{
                  width: "100% !important",
                  "& .MuiInputBase-root": {
                    width: "100% !important",
                  },
                }}
              />
            </div>
          </div>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseEditDialog}
              className="cancel-button"
              label="CANCEL"
              variant="outlined"
              sx={{
                width:"auto",
                color: "#003560",
                borderColor: "#00356080",
              }}
            />

            <ECPButton
              label="UPDATE"
              className="update-button"
              onClick={confirmEditShareGroup}
              disabled={!editName.trim() || editStatus === 'loading'}
              sx={{
                width:"auto",
                background: "#0081a7",
              }}
            />
          </>
        }
      />




      {/* delete lev 1*/}
      <TypeDeleteModal
        isOpen={
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={
          selectedRowIdData?.name
        }
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDeleteType}
      />
      {/* delete lev 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={
          handleSingleDelete 
        }
        handleModalClose={handleDialogeModalClose}
      />
    </>
  );
});

export default ShareGroupList;