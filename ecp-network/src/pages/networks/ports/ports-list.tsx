
import { useEffect, useState } from 'react';
import { ECPTable, ECPGrid, ECPTableSearch, ECPSplitButtonV2, ECPBackdrop, ECPAlert, ECPMuiIcon, ECPDialog, ECPButton, ECPTypography, ECPTextField, ECPBox } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { fetchPortsList, resetPortsList, createPort, fetchSecurityGroupList, deletePort, deletePortBulk, editPort, resetCreateStatus, resetEditStatus, resetDeleteStatus } from '../../../slices/ports-list-slice';
import { fetchPortDetails, resetNetworkPortDetail } from '../../../slices/network-port-details-slice';
import { fetchSubnetsList } from '../../../slices/subnets-list-slice';
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import './ports-list.scss';
import { useNavigate } from 'react-router-dom';
import CreatePortForm from './create-port-form';

type Props = {
  networkId: string;
  interfacePortId: string | null
}
const PortList = ({ networkId, interfacePortId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  type RootState = ReturnType<typeof store.getState>;
  const storeData = useSelector((state: RootState) => state?.networkPortsReducer);
  const subnetStoreData = useSelector((state: RootState) => state.networkSubnetsReducer);
  const portDetailsData = useSelector((state: RootState) => state.networkPortDetailsReducer);
  const [allTableData, setAllTableData] = useState<any>([]);
  const [portsList, setPortsList] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [selectedItem, setSelectedItem] = useState<any>(null); //row Clicked
  const [selectedPorts, setSelectedPorts] = useState<string[]>([]); // For checkbox selection
  const [editMode, setEditMode] = useState<'create' | 'edit'>('create');
  const [editingPortId, setEditingPortId] = useState<string | null>(null);
  // State for accordion expansion
  const [expand, setExpand] = useState(false);
  const [openDeleteConfirmation, setOpenDeleteConfirmation] = useState(false);
  const [openFinalDeleteConfirmation, setOpenFinalDeleteConfirmation] = useState(false);
  const [openBulkDeleteConfirmation, setOpenBulkDeleteConfirmation] = useState(false);
  const [openFinalBulkDeleteConfirmation, setOpenFinalBulkDeleteConfirmation] = useState(false);
  const [loadingOperation, setLoadingOperation] = useState('');
  const [hasDeleteOperationStarted, setHasDeleteOperationStarted] = useState(false);
  const [hasBulkDeleteOperationStarted, setHasBulkDeleteOperationStarted] = useState(false);
  const [securityGroups, setSecurityGroups] = useState<any[]>([]);
  const [subnetsList, setSubnetsList] = useState<any[]>([]);
  const [originalSecurityGroups, setOriginalSecurityGroups] = useState<string[]>([]);
  const [value, setValue] = useState("")
  const [isInterfacePortActive, setIsInterfacePortActive] = useState(!!interfacePortId);
  const [portData, setPortData] = useState(
    {
      network_id: "",
      name: "",
      admin_state_up: true,
      ip_mode: "unspecified",
      subnet_id: "",
      fixed_ip: "",
      mac_address: "",
      port_security_enabled: true,
      //vnic_type: "",
      security_groups: []
    });

  //permission-checklist
  const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
  const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;


  const isCreatePort = permissionList?.allowed_rules?.includes("create_port");
  const isUpdatePort = permissionList?.allowed_rules?.includes("update_port");
  const isDeletePort = permissionList?.allowed_rules?.includes("delete_port");

  // Button enable/disable flags
  const isSplitBtnEnable = isUpdatePort || isDeletePort;
  const isMoreActionTableBtnDisable = isDeletePort;

  type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });

  const columns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('network.ports.name'),
      isLink: true,
      link: '/network/networks/ports/details'

    },
    {
      id: 'fixed_ips',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.ports.fixedIps'),
    },
    {
      id: 'mac_address',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.ports.macAddress'),
    },
    {
      id: 'attached_device',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('network.ports.attachedDevice'),
    },
    {
      id: 'status',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.ports.status'),
    },
    {
      id: 'admin_state',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('network.ports.adminState'),
    },
    {
      id: 'actionButton',
      label: 'Action',
      type: 'actionButton',
      isLink: false,
      disablePadding: true,
      textalign: 'center'
    }
  ];



  // Reset delete status on component mount to prevent stale success alerts
  useEffect(() => {
    dispatch(resetDeleteStatus());
    dispatch(resetNetworkPortDetail());
  }, []); // Run only once on mount

  useEffect(() => {
    if (interfacePortId) {
      doRowAction({ id: interfacePortId }, { id: 'interfacePortId', label: 'EDIT PORT' });
    }
  }, [interfacePortId])

  useEffect(() => {
    if (storeData?.status === 'idle') {
      setLoadingOperation('Loading...');
      dispatch(fetchPortsList({ networkId }));
    }
    else if (storeData?.status === 'succeeded') {
      setLoadingOperation(''); // Clear loading operation when succeeded
      const dataList = storeData?.items?.data?.map((list: any) => {
        return {
          id: list?.id,
          name: list?.name,
          fixed_ips: list?.fixed_ips,
          ip_version: list?.ip_version,
          mac_address: list?.mac_address,
          attached_device: list?.attached_device,
          status: list?.status,
          admin_state: list?.admin_state,
          actionButton:
            <ECPSplitButtonV2
              label="EDIT PORT"
              onMainBtnClick={() => {
                doRowAction(list, { id: 'Edit', label: 'EDIT PORT' });
              }}
              onSecondBtnClick={() => {
                // No action needed for second button click
              }}
              // actions={rowActionItems}
              actions={getRowActionItems(list)}
              startIcon
              mainBtnDisabled={!isUpdatePort}
              moreActionDisabled={!isMoreActionTableBtnDisable}
              disabled={!isSplitBtnEnable}
            />
        }
      });
      setAllTableData(dataList);
      // Set initial page data
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setPortsList(dataList.slice(start, end));
    }
    else if (storeData?.status === 'failed') {
      setLoadingOperation(''); // Clear loading operation when failed
    }
  }, [networkId, storeData?.status, storeData?.items?.data]); // Depend on networkId, status, and storeData 

  useEffect(() => {
    // Only handle the success/failed states, not the automatic trigger
    if (storeData?.securityStatus === 'succeeded') {
      setLoadingOperation(''); // Clear loading operation when succeeded            
      const dataList = storeData?.securityItems?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.security_group_id,
        }
      });
      setSecurityGroups(dataList || []);
    }
    else if (storeData?.securityStatus === 'failed') {
      setLoadingOperation(''); // Clear loading operation when failed
    }
  }, [storeData?.securityStatus]);

  // Fetch security groups when accordion is expanded
  useEffect(() => {
    const shouldExpand = (interfacePortId && isInterfacePortActive) || expand;
    if (shouldExpand && storeData?.securityStatus === 'idle') {
      setLoadingOperation('Loading...');
      dispatch(fetchSecurityGroupList());
    }
  }, [expand, interfacePortId, isInterfacePortActive, storeData?.securityStatus, dispatch]);

  useEffect(() => {
    const shouldExpand = (interfacePortId && isInterfacePortActive) || expand;
    if (shouldExpand && subnetStoreData?.status === 'idle') {
      setLoadingOperation('Loading...');
      dispatch(fetchSubnetsList({ networkId }));
    }
    else if (subnetStoreData?.status === 'succeeded') {
      setLoadingOperation(''); // Clear loading operation when succeeded            
      const dataList = subnetStoreData?.items?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.id,
          network_address: list?.network_address,
        }
      });
      setSubnetsList(dataList || []);
    }
    else if (subnetStoreData?.status === 'failed') {
      setLoadingOperation(''); // Clear loading operation when failed
    }
  }, [expand, interfacePortId, isInterfacePortActive, subnetStoreData?.status, networkId, dispatch]);


  // Handle page number change
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setPortsList(allTableData.slice(start, end));
  }, [pageNumber, rowsPerPage, allTableData]);

  //Sorting and Pagination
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
      const paginated = sorted.slice(start, end);
      setPortsList(paginated);
      return setAllTableData(sorted);
    }
  };

  //Client search
  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      // Clear all filters
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    // Convert search data to filter format
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(), // Unique ID
      column: item.column,
      value: item.value
    }));
    // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
    setActiveFilters(newFilters);
    setPageNumber(1);
  }

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setPortsList(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo?.id}`, { state: { name: rowInfo?.name } });
  }

  const doRefresh = () => {
    setLoadingOperation('Loading...');
    dispatch(resetPortsList());
    dispatch(fetchPortsList({ networkId }));
  }

  // Row action items for the menu
  // const rowActionItems = [
  //   { id: 'Delete', label: 'Delete Port', 
  //     isDisabled: false,
  //     itemListColor: "#d32f2f",
  //     icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
  //     //onClick was not there I added for refefrence and future change and added Color
  //    onClick: () => doRowAction(list, { id: 'Delete', label: 'DELETE PORT' })
  //     },
  // ];

  // Generate actions separately for every row
  const getRowActionItems = (row: any) => [
    {
      id: 'Delete',
      label: 'Delete Port',
      isDisabled: !isDeletePort,
      itemListColor: '#d32f2f',
      icon: (
        <ECPMuiIcon
          iconName="Delete"
          sx={{ color: '#d32f2f' }}
        />
      ),
      onClick: () => {
        doRowAction(row, {
          id: 'Delete',
          label: 'DELETE PORT',
        });
      },
    },
  ];

  const doRowAction = (selectedItem: any, action: any) => {
    setSelectedItem(selectedItem)
    try {
      if (action?.id === 'Edit' || action?.id === 'interfacePortId') {
        setEditMode('edit');
        setEditingPortId(selectedItem?.id);
        setExpand(true); // Expand accordion when entering edit mode
        dispatch(fetchPortDetails({ PortId: selectedItem?.id }));
        return;
      }
      if (action.id === 'Delete') {
        // Use setTimeout to ensure menu closes before opening dialog
        setTimeout(() => {
          setOpenDeleteConfirmation(true);
        }, 100);
        return;
      }

    }
    catch (err: any) {
      console.error(err?.message, 'err msg')
    }
  }

  //Show success/error Status notification alert
  const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setAlert({ message, type });
    const timer = type === 'success' ? 5000 : type === 'error' ? 60000 : 60000;
    setTimeout(() => {
      setAlert({ message: '', type: undefined });
    }, timer);
  }

  useEffect(() => {
    if (storeData?.createStatus === 'succeeded') {
      dispatch(fetchPortsList({ networkId }));
      showAlert('Port created successfully', "success");
      handleCancel();
      // Reset status to prevent re-triggering on page refresh
      dispatch(resetCreateStatus());
    } else if (storeData?.createStatus === 'failed') {
      showAlert(` ${storeData?.createError?.error?.details || 'Unknown error'}`, "error");
      setLoadingOperation('');
      // Reset status after showing error
      dispatch(resetCreateStatus());
    }
  }, [storeData?.createStatus])

  useEffect(() => {
    if (storeData?.editStatus === 'succeeded') {
      dispatch(fetchPortsList({ networkId }));
      showAlert('Port updated successfully', "success");
      handleCancel();
      // Reset status to prevent re-triggering on page refresh
      dispatch(resetEditStatus());
    } else if (storeData?.editStatus === 'failed') {
      showAlert(`Failed to update port: ${storeData?.editError || 'Unknown error'}`, "error");
      setLoadingOperation('');
      // Reset status after showing error
      dispatch(resetEditStatus());
    }
  }, [storeData?.editStatus])

  useEffect(() => {
    if (storeData?.deleteStatus === 'succeeded' && hasDeleteOperationStarted) {
      dispatch(fetchPortsList({ networkId }));
      showAlert(`Port deleted successfully`, "success");
      setLoadingOperation('');
      setHasDeleteOperationStarted(false); // Reset flag
      // Reset status to prevent re-triggering on page refresh
      dispatch(resetDeleteStatus());
    }
    setExpand(false)
    setPortData(
      {
        network_id: "",
        name: "",
        admin_state_up: true,
        ip_mode: "unspecified",
        subnet_id: "",
        fixed_ip: "",
        mac_address: "",
        port_security_enabled: true,
        security_groups: []
      });
  }, [storeData?.deleteStatus, hasDeleteOperationStarted])

  useEffect(() => {
    if (storeData?.deleteStatusBulk === 'succeeded' && hasBulkDeleteOperationStarted) {
      dispatch(fetchPortsList({ networkId }));
      showAlert(`${selectedPorts.length} port(s) deleted successfully`, "success");
      setSelectedPorts([]);
      setLoadingOperation('');
      setHasBulkDeleteOperationStarted(false); // Reset flag
      dispatch(resetDeleteStatus()); // This resets both single and bulk delete status
    } else if (storeData?.deleteStatusBulk === 'failed' && hasBulkDeleteOperationStarted) {
      const errorMessage = storeData?.deleteErrorBulk?.message || storeData?.deleteErrorBulk || 'Unknown error occurred';
      showAlert(`Failed to delete ports: ${errorMessage}`, "error");
      setLoadingOperation('');
      setHasBulkDeleteOperationStarted(false); // Reset flag
      dispatch(resetDeleteStatus());
    }
    setExpand(false)
    setPortData(
      {
        network_id: "",
        name: "",
        admin_state_up: true,
        ip_mode: "unspecified",
        subnet_id: "",
        fixed_ip: "",
        mac_address: "",
        port_security_enabled: true,
        security_groups: []
      });
  }, [storeData?.deleteStatusBulk, hasBulkDeleteOperationStarted])

  // Handle port details fetch for edit mode
  useEffect(() => {
    if (portDetailsData?.status === 'loading' && editMode === 'edit') {
      setLoadingOperation('Working...');
    } else if (portDetailsData?.status === 'succeeded' && portDetailsData?.items && editMode === 'edit') {
      const portDetail = portDetailsData.items.data || portDetailsData.items;
      // Process security groups properly - extract IDs from fetchPortDetails response
      const processedSecurityGroupsIds = portDetail?.security_groups
        ? portDetail.security_groups.map((sg: any) => {
          // Handle both object format {name: "default", id: "123"} and string format (ID)
          if (typeof sg === 'object' && sg !== null) {
            // If security group has a name field, find matching security group by label
            if (sg.name) {
              const matchingSecurityGroup = securityGroups.find(secGroup => secGroup.label === sg.name);
              if (matchingSecurityGroup) {
                return String(matchingSecurityGroup.value); // Return the value (ID) from the matching security group
              }
              return String(sg.name); // Fallback to name if not found
            }
            // Try other possible ID field names if no name field
            return String(sg.id || sg.security_group_id || sg.value || sg.uuid || '');
          }
          // If it's already a string, return it
          return String(sg || '');
        }).filter((sg: string) => sg && sg.trim() !== '' && sg !== 'null' && sg !== 'undefined')
        : [];
      // Map API response to form structure - use IDs for both form and comparison
      setPortData(prevData => ({
        ...prevData,
        name: portDetail?.name || "",
        admin_state_up: portDetail?.admin_state === "UP" ? true : false,
        // vnic_type: portDetail?.vnic_type,
        port_security_enabled: ((portDetail?.port_security_enabled as any) === 'True' || (portDetail?.port_security_enabled as any) === true) ? true : false, // Use boolean value
        mac_address: portDetail?.mac_address,
        security_groups: processedSecurityGroupsIds // Use IDs for form compatibility
      }));
      // Store original security groups as IDs for comparison logic
      const originalSGs = JSON.parse(JSON.stringify(processedSecurityGroupsIds)); // Deep copy IDs
      setOriginalSecurityGroups(originalSGs);
      setLoadingOperation(''); // Clear loading when success
    } else if (portDetailsData?.status === 'failed') {
      setLoadingOperation(''); // Clear loading when failed
    }
  }, [portDetailsData?.status, editMode, securityGroups])

  const handleCreate = () => {
    if (editMode === 'edit' && editingPortId) {
      // Current security groups are already IDs, no conversion needed
      const currentSGsConverted = (portData?.security_groups || [])
        .filter((sg: string) => sg && sg.trim() && sg !== '')
        .map((sgId: string) => {
          return sgId; // Already IDs, no conversion needed
        });

      const originalSGs: string[] = (originalSecurityGroups || [])
        .filter((sg: string) => sg && sg.trim() && sg !== '');

      // Normalize arrays by trimming and removing duplicates
      const normalizedCurrent = [...new Set(currentSGsConverted.map(sg => sg.trim()))];
      const normalizedOriginal = [...new Set(originalSGs.map(sg => sg.trim()))];

      // Calculate differences - both arrays now contain IDs
      const add_sg = normalizedCurrent.filter((sg: string) => {
        return !normalizedOriginal.includes(sg);
      });

      const remove_sg = normalizedOriginal.filter((sg: string) => {
        return !normalizedCurrent.includes(sg);
      });

      // Convert port_security_enabled to boolean for proper comparison
      const portSecurityEnabled = (() => {
        const value = portData?.port_security_enabled;
        if (typeof value === 'boolean') {
          return value;
        }
        if (typeof value === 'string') {
          return (value as string).toLowerCase() === 'true';
        }
        return true; // Default to true if undefined
      })();

      // If port_security_enabled is false, force both arrays to empty
      const finalAddSg = !portSecurityEnabled ? [] : add_sg;
      const finalRemoveSg = !portSecurityEnabled ? [] : remove_sg;

      // FINAL VALIDATION: Ensure no existing groups are in finalAddSg
      const duplicatesInFinalAdd = finalAddSg.filter(sg => normalizedOriginal.includes(sg));
      if (duplicatesInFinalAdd.length > 0) {
        // Remove duplicates as a safety measure
        const cleanedAddSg = finalAddSg.filter(sg => !normalizedOriginal.includes(sg));

        const editObj = {
          name: portData?.name,
          add_sg: cleanedAddSg, // Use cleaned version
          remove_sg: finalRemoveSg,
          admin_state_up: portData?.admin_state_up,
          // vnic_type: portData?.vnic_type,
          port_security_enabled: portSecurityEnabled,
          portId: editingPortId
        };
        setLoadingOperation('Working...');
        dispatch(editPort(editObj as any));
      } else {
        const editObj = {
          name: portData?.name, // Only editable field
          add_sg: finalAddSg,
          remove_sg: finalRemoveSg,
          admin_state_up: portData?.admin_state_up,
          // vnic_type: portData?.vnic_type,
          port_security_enabled: portSecurityEnabled, // Use boolean value
          portId: editingPortId
        };
        setLoadingOperation('Working...');
        dispatch(editPort(editObj as any));
      }
    } else {
      // For create mode, use all fields including security_groups
      const obj = {
        ...portData,
        network_id: networkId,
        security_groups: portData?.security_groups
      };

      setLoadingOperation('Working...');
      dispatch(createPort(obj as any));
    }

    try {
      // API call success will be handled by useEffect
    } catch (err) {
      handleCancel();
      const errorMessage = editMode === 'edit'
        ? "Error updating port."
        : "Error creating port.";
      showAlert(storeData?.createdItems?.message || errorMessage, 'error');
    }
  }

  const handleCancel = () => {
    setPortData({
      network_id: networkId,
      name: "",
      admin_state_up: true,
      ip_mode: "unspecified",
      subnet_id: "",
      fixed_ip: "",
      mac_address: "",
      port_security_enabled: true,
      // vnic_type: "",
      security_groups: []
    });
    setEditMode('create');
    setEditingPortId(null);
    setOriginalSecurityGroups([]);
    setExpand(false); // Collapse accordion when canceling
    setIsInterfacePortActive(false); // Deactivate interface port behavior
  }

  const handleHelp = () => {
    console.log('Help')
    // Help functionality can be implemented here
  }

  const handleDeleteConfirmation = () => {
    setOpenDeleteConfirmation(false);
    setOpenFinalDeleteConfirmation(true);
    setValue('')
  }

  const handleFinalDelete = () => {
    setHasDeleteOperationStarted(true); // Set flag before delete operation
    dispatch(deletePort({ portId: selectedItem?.id }));
    setOpenFinalDeleteConfirmation(false);
    setSelectedItem(null);
    //showAlert(`Port ${selectedItem?.name} deleted successfully`, "success");
  }

  const closeDeleteDialogs = () => {
    setOpenDeleteConfirmation(false);
    setOpenFinalDeleteConfirmation(false);
    setSelectedItem(null);
    setValue('')
  }

  const handleBulkDelete = (selectedIds: readonly number[]) => {
    if (!selectedIds || selectedIds.length === 0) {
      showAlert('Please select at least one port to delete', 'warning');
      return;
    }

    // Convert selected IDs to port IDs and store them
    const selectedPortIds = selectedIds.map(id => {
      const port = portsList.find(p => p.id === id);
      return port?.id;
    }).filter(Boolean);

    setSelectedPorts(selectedPortIds);
    setOpenBulkDeleteConfirmation(true);
  }
  const handleBulkDeleteConfirmation = () => {
    setOpenBulkDeleteConfirmation(false);
    setOpenFinalBulkDeleteConfirmation(true);
  }

  const handleFinalBulkDelete = () => {
    setHasBulkDeleteOperationStarted(true); // Set flag before bulk delete operation
    setLoadingOperation('Working...');
    const payload = { portId: selectedPorts };
    dispatch(deletePortBulk(payload));
    setOpenFinalBulkDeleteConfirmation(false);
    setValue('')
  }

  const closeBulkDeleteDialogs = () => {
    setOpenBulkDeleteConfirmation(false);
    setOpenFinalBulkDeleteConfirmation(false);
    setValue('')
  }

  return (
    <>
      <ECPGrid size={12}>
        <ECPBox className='portlist-container'>
          {/* Rows Actions Menu */}
          {/* Alert */}
          {alert.message && (
            <ECPGrid size={5} >
              <ECPAlert severity={alert.type || "info"} message={alert.message} showCloseButton={false} />
            </ECPGrid>
          )}

          {/* Create PORT WIP  */}
          {isCreatePort &&
            <CreatePortForm
              mode={editMode}
              portData={portData}
              setPortData={setPortData}
              onCreate={handleCreate}
              securityGroupsData={securityGroups}
              subnetsListData={subnetsList}
              existingPortsData={allTableData} // Pass existing ports for duplicate validation in create mode
              onCancel={() => { handleCancel() }}
              onHelp={() => { handleHelp() }}
              readOnly={editMode === 'edit'}
              expand={interfacePortId && isInterfacePortActive ? true : expand}
              setExpand={setExpand}
              key={`${editMode}-${editingPortId}`} // Force re-render when mode changes         
            />
          }
          <ECPGrid size={12} className="table-search-grid">
            <ECPTableSearch
              columns={columns.filter(col => col.id !== 'actionButton' && col.id !== 'select' && col.type !== 'action')}
              data={portsList}
              label='Columns'
              allowEmpty={false}
              onFilter={(item: any) => getSearchDetail(item)}
            />
          </ECPGrid>
          <ECPGrid size={12} className="table-grid">
            <ECPBackdrop
              statusText={loadingOperation || 'Loading...'}
              open={storeData?.status === 'loading' || portDetailsData?.status === 'loading' || loadingOperation !== '' ? true : false}
            />
            <ECPTable
              columns={columns}
              rows={portsList}
              showCheckBox={true}
              showRefreshButton={true}
              showDeleteButton={isMoreActionTableBtnDisable}
              showActionButton={true}
              actionType="action"
              deleteButtonLabel="DELETE PORTS"
              doPaginationAndSorting={handleSortingAndPagination}
              doRefresh={doRefresh}
              doClickCellLink={doClickCellLink}
              doDelete={handleBulkDelete}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={filteredData?.length > 0 ? filteredData?.length : storeData?.items?.data?.length}
              pageSize={Utils?.constants?.pageSize}
            />
          </ECPGrid>

          {/* Delete Confirmation Dialog */}

          <ECPDialog
            open={openDeleteConfirmation}
            title='Delete Port Confirmation'
            className='delete-confirmation-dialog'

            body={
              <>

                <div className="portsdelete-dialog-content">
                  <ECPTypography className="delete-dialog-text">
                    You are about to delete  “<strong> {selectedItem?.name}</strong>”.
                  </ECPTypography>

                  <ECPTypography className="delete-dialog-text">
                    This action is permanent and cannot be undone.
                  </ECPTypography>

                  <ECPTypography className="delete-dialog-text">
                    To confirm deletion, type <strong className="danger-text">DELETE</strong> (case-sensitive) in the text box below.
                  </ECPTypography>
                </div>
                <div className="portsdelete-dialog-input">
                  <ECPTextField className="dialog-text-field" variant='outlined' value={value} onChange={(e: any) => setValue(e.target.value)} placeholder='DELETE' />
                </div>
              </>
            }
            actions={
              <>
                <ECPButton onClick={closeDeleteDialogs}
                  className='cancel-button'
                  label='CANCEL'
                  sx={{ width: "auto" }}
                  variant='outlined' />

                <ECPButton 
                label='CONTINUE'
                  //className={`continue-button ${value !== "DELETE" ? 'disabled' : 'enabled'}`}
                  disabled={value !== "DELETE"}
                  sx={{ width: "auto" }}
                  onClick={handleDeleteConfirmation} />
              </>
            }
          />
          <ECPDialog
            open={openFinalDeleteConfirmation}
            className='Delete-dialog'
            title='Final Delete Confirmation '
            sx={{
              m: 0,
              '& .MuiPaper-root': {
                width: '30.08vw',
              },
            }}

            body={
              <>
                <div style={{
                  padding: '1.25rem 1.5rem', height: '34.8%',
                  gap: '1rem', display: 'flex', flexDirection: 'column'

                }}>
                  <ECPTypography className="delete-dialog-text">
                    Are you sure you want to permanently delete this item ?
                  </ECPTypography>

                  <ECPTypography className="delete-dialog-text">
                    This action cannot be undone later.
                  </ECPTypography>
                </div>
              </>
            }
            actions={
              <>
                <ECPButton onClick={closeDeleteDialogs}
                  className='cancel-button'
                  sx={{
                    width: "auto",
                    backgroundColor: 'white !important',
                    color: '#003560',
                    fontWeight: '500 !important',
                    fontSize: '0.8rem !important',
                    padding: '0.5rem 1rem !important'

                  }} label='CANCEL'
                  variant='outlined'
                />

                <ECPButton label='DELETE'
                  onClick={handleFinalDelete}
                  className='delete-button'
                  sx={{ width: "auto" }}
                />

              </>
            }
          />

          {/* Bulk Delete Confirmation Dialogs */}
          <ECPDialog
            open={openBulkDeleteConfirmation}
            title='Bulk Delete Confirmation'
            className='bulk-delete-confirmation-dialog'

            body={
              <>
                <div className="portsdelete-dialog-content">
                  <ECPTypography className="delete-dialog-text">
                    You are about to delete <strong> {selectedPorts?.length} </strong> ports.
                  </ECPTypography>
                  <ECPTypography className="delete-dialog-text">
                    This action is permanent and cannot be undone.
                  </ECPTypography>
                  <ECPTypography className="delete-dialog-text">
                    To confirm deletion, type <strong className="danger-text">DELETE</strong> (case-sensitive) in the text box below.
                  </ECPTypography>
                </div>
                <div className="portsdelete-dialog-input">
                  <ECPTextField className="dialog-text-field" variant='outlined' value={value} onChange={(e: any) => setValue(e.target.value)} placeholder='DELETE' />
                </div>
              </>
            }
            actions={
              <>
                <ECPButton onClick={closeBulkDeleteDialogs} 
                className='cancel-button' 
                label='CANCEL'
                sx={{width:"auto"}}
                variant='outlined' />
                
                <ECPButton label='CONTINUE' 
                className={`continue-button ${value !== "DELETE" ? 'disabled' : 'enabled'}`} 
                disabled={value !== "DELETE"}
                sx={{width:"auto"}}
                onClick={handleBulkDeleteConfirmation} />
              </>
            }
          />
          <ECPDialog
            open={openFinalBulkDeleteConfirmation}
            className='final-delete-dialog'
            title='Final Bulk Delete Confirmation'
            body={
              <>
                <div className="portsfinal-delete-dialog-content">
                  <ECPTypography className="delete-dialog-text">
                    Are you sure you want to permanently delete <strong>{selectedPorts.length}</strong> selected port(s)?
                  </ECPTypography>
                  <ECPTypography className="delete-dialog-text">
                    This action cannot be undone later.
                  </ECPTypography>
                </div>
              </>
            }
            actions={
              <>
                <ECPButton onClick={closeBulkDeleteDialogs} 
                className='final-cancel-button' 
                label='CANCEL' variant='outlined'
                sx={{width: "auto"}} />

                <ECPButton 
                  label='DELETE'
                  onClick={handleFinalBulkDelete}
                  className='delete-button' 
                  sx={{width:"auto"}} />
              </>
            }
          />
        </ECPBox>
      </ECPGrid>
    </>
  )

}

export default PortList;