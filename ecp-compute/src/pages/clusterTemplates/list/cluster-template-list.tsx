import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './cluster-template-list.scss';
import { store } from 'ecp-store/store';
import { 
    ECPTable, 
    ECPTableSearch, 
    ECPBackdrop, 
    ECPBreadcrumb, 
    ECPGrid, 
    ECPDivider, 
    ECPSplitButtonV2,
    ECPMuiIcon,
    ECPDialog,
    ECPBox,
    ECPButton,
    ECPTextField,
    ECPTypography,
    ECPAlert
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { 
    fetchClusterTemplateList,  
    fetchClusterTemplateDetails,
    deleteBulkClusterTemplates,
    deleteClusterTemplateById,
    resetDeleteBulkClusterTemplates,
    resetDeleteClusterTemplateById,
    resetTemplateClusterDetails,
} from '../../../slices/cluster-template-slice';
import { Utils } from "ecp-utils-lib";

interface TemplateRow {
    id: string;
    name: string;
    coe: string;
    network_driver: string;
    image_id: string;
    keypair: string;
    registry_enabled: boolean;
    labels_count: number;
    kube_version: string;
}

type DialogType = 'delete' | 'bulkDelete' | null;

const applyClientSidePagination = (data: any[], page: number, rowsPerPage: number) => {
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return data.slice(start, end);
};

const applyClientSideSorting = (data: any[], orderBy: string, order: 'asc' | 'desc') => {
    return [...data].sort((a, b) => {
        const aValue = a[orderBy];
        const bValue = b[orderBy];
        if (typeof aValue === 'number' && typeof bValue === 'number') {
            return order === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        if (typeof aValue === 'boolean' && typeof bValue === 'boolean') {
            return order === 'asc' ? (aValue === bValue ? 0 : aValue ? 1 : -1) : (aValue === bValue ? 0 : aValue ? -1 : 1);
        }
        
        const aStr = String(aValue || '').toLowerCase();
        const bStr = String(bValue || '').toLowerCase();
        
        if (aStr < bStr) return order === 'asc' ? -1 : 1;
        if (aStr > bStr) return order === 'asc' ? 1 : -1;
        return 0;
    });
};

const applyClientSideFilters = (data: any[], filters: Record<string, string>) => {
    if (!filters || Object.keys(filters).length === 0) return data;
    
    return data.filter(row => {
        return Object.keys(filters).every(columnId => {
            const filterValue = filters[columnId]?.toString().toLowerCase().trim();
            if (!filterValue) return true;
            
            const cellValue = row[columnId]?.toString().toLowerCase() || '';
            return cellValue.includes(filterValue);
        });
    });
};

const ClusterTemplateList = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [allRows, setAllRows] = useState<TemplateRow[]>([]);
    const [displayRows, setDisplayRows] = useState<TemplateRow[]>([]);
    const [filteredRows, setFilteredRows] = useState<TemplateRow[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [orderBy, setOrderBy] = useState<string>('');
    const [order, setOrder] = useState<'asc' | 'desc'>('desc');
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
    const [searchFilters, setSearchFilters] = useState<Record<string, string>>({});
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
    const [dialogOpen, setDialogOpen] = useState<DialogType>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
    const [confirmText, setConfirmText] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');

    type RootState = ReturnType<typeof store.getState>;
    const templateList = useSelector((state: RootState) => state.clusterTemplateListReducer.items);
    const status = useSelector((state: RootState) => state.clusterTemplateListReducer.status);
    const error = useSelector((state: RootState) => state.clusterTemplateListReducer.error);
    const expandedRowDetails = useSelector((state: RootState) => state.clusterTemplateListReducer.details);
    const detailsStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.detailsStatus);
    
    const deleteBulkClusterTemplatesStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.deleteBulkClusterTemplatesStatus);
    const deleteBulkClusterTemplatesData = useSelector((state: RootState) => state.clusterTemplateListReducer.deleteBulkClusterTemplatesData);
    
    const deleteClusterTemplateByIdStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.deleteClusterTemplateByIdStatus);
    const deleteClusterTemplateByIdData = useSelector((state: RootState) => state.clusterTemplateListReducer.deleteClusterTemplateByIdData);

    const loadingStatus = 
        status === 'loading' ||
        detailsStatus === 'loading' ||
        deleteBulkClusterTemplatesStatus === 'loading' ||
        deleteClusterTemplateByIdStatus === 'loading';

    const magnumPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.magnumPermissionList);
    const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='magnum');
    const permissionList= magnumPermissionList ? magnumPermissionList : userPermissionData;

    const isCreateClusterTemplate=permissionList?.allowed_rules_grouped?.clustertemplate?.includes("create");
    const isDeleteClusterTemplate=permissionList?.allowed_rules_grouped?.clustertemplate?.includes("delete"); 
    const isDetail=permissionList?.allowed_rules_grouped?.clustertemplate?.includes("detail");
    const isClusterTemplateList=permissionList?.allowed_rules_grouped?.clustertemplate?.includes("get_all");
    const isUpdateClusterTemplate=permissionList?.allowed_rules_grouped?.clustertemplate?.includes("update");

    const isCreateCluster=permissionList?.allowed_rules_grouped?.cluster?.includes("create");

    const isMoreOptionsEnabled = isUpdateClusterTemplate || isDeleteClusterTemplate;
    const isSplitBtnEnable= isCreateCluster || isMoreOptionsEnabled

    const columns: any[] = [
        {
            id: 'name',
            type: 'link',
            disablePadding: true,
            label: 'Name',
            isLink: isDetail,
        },
        {
            id: 'id',
            type: 'text',
            disablePadding: false,
            label: 'ID',
        },
        {
            id: 'coe',
            type: 'text',
            disablePadding: false,
            label: 'COE',
        },
        {
            id: 'network_driver',
            type: 'text',
            disablePadding: false,
            label: 'Network Driver',
        },
        {
            id: 'keypair',
            type: 'text',
            disablePadding: false,
            label: 'Keypair',
            formatValue: (value: string) => value || 'None'
        },
        ...(isSplitBtnEnable ? [{
            id: "actionButton",
            label: "Action",
            type: "actionButton",
            isLink: false,
            disablePadding: false,
            textalign: "center",
        }]:[]),
        
    ];

    const getActionSelectType = (rowData: any) => [
        ...(isUpdateClusterTemplate ? [
        {
            id: "edit",
            label: "Update",
            isDisabled: false,
            //icon: <ECPMuiIcon iconName="Edit" sx={{ color: "#1976d2" }} />,
            onClick: () => handleEditTemplate(rowData),
        },
        ]:[]),     
        ...(isDeleteClusterTemplate ? [
        {
            id: "delete",
            label: "Delete Template",
            isDisabled: false,
            icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
            itemListColor: "#d32f2f",
            onClick: () => handleOpenDialog('delete', rowData),
        },
        ]:[]),
 
    ];

    const expandableFields: { label: string; value: string }[] = [
        { label: 'Kubernetes Version', value: 'kube_version' },
        { label: 'Labels Count', value: 'labels_count' },
        { label: 'Auto Healing', value: 'auto_healing' },
        { label: 'Auto Scaling', value: 'auto_scaling' },
        { label: 'Boot Volume Size', value: 'boot_volume_size' },
        { label: 'Boot Volume Type', value: 'boot_volume_type' },
        { label: 'Availability Zone', value: 'availability_zone' },
    ];

// Show success/error Status notification alert
  const showAlert = useCallback(
    (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
      setAlertMessage(message);
    setAlertSeverity(type);
    },
    [alertMessage,alertSeverity]
  );


  useEffect(()=>{
    dispatch(resetTemplateClusterDetails())
  },[])
  
    useEffect(() => {
        return () => {
            dispatch(resetDeleteBulkClusterTemplates());
            dispatch(resetDeleteClusterTemplateById());
        }
    }, [dispatch]);

    useEffect(() => {
        if (status === 'idle' && isClusterTemplateList) {
            dispatch(fetchClusterTemplateList({ refresh: false }));
        }
    }, [status, dispatch]);

    // Handle API responses and errors
    useEffect(() => {
        // Handle general errors
        if (status === 'failed' && error) {
            const errorMsg = getErrorMessage(error);
            showAlert(`Failed to load templates: ${errorMsg}`,'error');
        }

        // Handle delete by ID success/error
        if (deleteClusterTemplateByIdStatus === 'succeeded' && deleteClusterTemplateByIdData) {
            showAlert(`Template "${selectedTemplate?.name || ''}" deleted successfully`,'success');

            // Reset immediately and refresh list
            dispatch(resetDeleteClusterTemplateById());

            // Clear selected template to prevent re-triggering
                setSelectedTemplate(null);
         
            // Refresh the list
            dispatch(fetchClusterTemplateList({ refresh: true }));

        } else if (deleteClusterTemplateByIdStatus === 'failed') {
            const errorMsg = getErrorMessage(error);
            showAlert(`Failed to delete template: ${errorMsg}`,'error');
            dispatch(resetDeleteClusterTemplateById());
        }

        // Handle bulk delete success/error
        if (deleteBulkClusterTemplatesStatus === 'succeeded' && deleteBulkClusterTemplatesData) {
            showAlert(`${selectedRows.size} template(s) deleted successfully`,'success');
            setSelectedRows(new Set());
            dispatch(resetDeleteBulkClusterTemplates());
            // Refresh the list
            dispatch(fetchClusterTemplateList({ refresh: true }));
        } else if (deleteBulkClusterTemplatesStatus === 'failed') {
            const errorMsg = getErrorMessage(error);
            showAlert(`Failed to delete templates: ${errorMsg}`,'error');
            dispatch(resetDeleteBulkClusterTemplates());
        }

    }, [
        status,
        error,
        deleteClusterTemplateByIdStatus,
        deleteClusterTemplateByIdData,
        deleteBulkClusterTemplatesStatus,
        deleteBulkClusterTemplatesData,
        selectedRows.size,
        selectedTemplate,
        dispatch
    ]);

    // Process data when API call succeeds
    useEffect(() => {
        if (status === 'succeeded' && templateList?.data) {
            const tempTemplates = templateList.data.map((template: any) => {
                const kubeTag = template?.labels?.kube_tag;
                let kubeVersion = '-';
                if (kubeTag) {
                    const versionMatch = kubeTag.match(/v(\d+\.\d+\.\d+)/);
                    if (versionMatch) {
                        kubeVersion = versionMatch[1];
                    }
                }
                
                return {
                    id: template?.id,
                    name: template?.name || '-',
                    coe: template?.coe || '-',
                    network_driver: template?.network_driver || '-',
                    image_id: template?.image_id || '-',
                    keypair: template?.keypair,
                    registry_enabled: template?.registry_enabled || false,
                    labels_count: Object.keys(template?.labels || {}).length,
                    kube_version: kubeVersion,
                    auto_healing: template?.labels?.auto_healing_enabled === "True" ? 'Enabled' : 'Disabled',
                    auto_scaling: template?.labels?.auto_scaling_enabled === "True" ? 'Enabled' : 'Disabled',
                    boot_volume_size: template?.labels?.boot_volume_size || '-',
                    boot_volume_type: template?.labels?.boot_volume_type || '-',
                    availability_zone: template?.labels?.availability_zone || '-',
                    actionButton: (
                        <ECPSplitButtonV2
                            label="CREATE CLUSTER"
                            actions={getActionSelectType({
                                id: template?.id,
                                name: template?.name || '-',
                                coe: template?.coe || '-',
                                network_driver: template?.network_driver || '-',
                                image_id: template?.image_id || '-',
                                keypair: template?.keypair,
                                registry_enabled: template?.registry_enabled || false,
                                labels: template?.labels || {}
                            })}
                            onMainBtnClick={() => {
                                // Default action when main button is clicked
                                navigate(`/infra/clusters/create`, { 
                                    state: { 
                                        templateName: template?.name,
                                    } 
                                });
                            }}
                            mainBtnDisabled={!isCreateCluster}
                            moreActionDisabled={!isMoreOptionsEnabled}
                            disabled={!isSplitBtnEnable}
                        />
                    ),
                };
            });
            
            setAllRows(tempTemplates);
            setFilteredRows(tempTemplates);
        }
    }, [status, templateList, navigate]);

    // Apply filtering, sorting, and pagination whenever dependencies change
    useEffect(() => {
        if (filteredRows.length === 0) {
            setDisplayRows([]);
            return;
        }

        // Step 1: Apply sorting
        let processedRows = [...filteredRows];
        if (orderBy) {
            processedRows = applyClientSideSorting(processedRows, orderBy, order);
        }

        // Step 2: Apply pagination
        const paginatedRows = applyClientSidePagination(processedRows, pageNumber, rowsPerPage);
        setDisplayRows(paginatedRows);
    }, [filteredRows, orderBy, order, pageNumber, rowsPerPage]);

    // Apply search filters
    useEffect(() => {
        if (allRows.length === 0) {
            setFilteredRows([]);
            return;
        }

        const filtered = applyClientSideFilters(allRows, searchFilters);
        setFilteredRows(filtered);
        setPageNumber(1); // Reset to first page when filtering
    }, [allRows, searchFilters]);

    const getErrorMessage = (errorData: any): string => {
        if (!errorData) return 'Unknown error';
        
        if (typeof errorData === 'string') return errorData;
        
        if (errorData.message) return errorData.message;
        
        if (errorData.error?.details) {
            const details = errorData.error.details;
            if (Array.isArray(details) && details.length > 0) {
                return details.map((d: any) => d.msg || d.message).join(', ');
            }
            return errorData.error.details;
        }
        
        if (errorData.status?.message) return errorData.status.message;
        
        if (errorData.error) return String(errorData.error);
        
        return 'An error occurred';
    };

    const handleOpenDialog = (type: DialogType, template?: any) => {
        if (type === 'bulkDelete') {
            setDialogOpen(type);
            setConfirmText('');
            return;
        }
        
        if (template && template.id) {
            setSelectedTemplate(template);
        } else {
            console.error('Template data is missing or invalid:', template);
            return;
        }
        
        setDialogOpen(type);
        setConfirmText('');
    };

    const handleCloseDialog = () => {
        setDialogOpen(null);
        setSelectedTemplate(null);
        setConfirmText('');

        // Reset delete states to prevent stale status
        dispatch(resetDeleteClusterTemplateById());
        dispatch(resetDeleteBulkClusterTemplates());
    };

    const handleConfirmDelete = async () => {
        if (confirmText !== 'DELETE') {
            setAlertMessage('Please type DELETE in capital letters to confirm');
            setAlertSeverity('error');
            return;
        }

        try {
            if (dialogOpen === 'delete' && selectedTemplate && selectedTemplate.id) {
                await dispatch(deleteClusterTemplateById(selectedTemplate.id));
            } else if (dialogOpen === 'bulkDelete' && selectedRows.size > 0) {
                const templateIds = Array.from(selectedRows);
                await dispatch(deleteBulkClusterTemplates(templateIds)).unwrap();
            }
        } catch (err: any) {
            console.error('Delete failed:', err);
            setAlertMessage(`Delete failed: ${getErrorMessage(err)}`);
            setAlertSeverity('error');
        } finally {
            handleCloseDialog();
        }
    };

    const handleEditTemplate = async (template: any) => {
          navigate(`/infra/cluster-templates/edit/${template.id}`, { 
                    state: { 
                        mode: 'edit'
                    } 
                });
    };

    const handleRowSelection = (rowId: string, isSelected: boolean) => {
        const newSelected = new Set(selectedRows);
        if (isSelected) {
            newSelected.add(rowId);
        } else {
            newSelected.delete(rowId);
        }
        setSelectedRows(newSelected);
    };

    const handleSelectAll = (isSelected: boolean) => {
        if (isSelected) {
            const allRowIds = displayRows.map(row => row.id);
            setSelectedRows(new Set(allRowIds));
        } else {
            setSelectedRows(new Set());
        }
    };

    // Navigation handlers
    const doClickCellLink = (rowInfo: any) => {
        navigate(`/infra/cluster-templates/details/${rowInfo?.id}`, { 
            state: { 
                templateName: rowInfo?.name,
            } 
        });
    };

    // Action handlers
    const doRefresh = () => {
        setSearchFilters({});
        setOrderBy('');
        setOrder('desc');
        setPageNumber(1);
        setSelectedRows(new Set());
        setAlertMessage('');
        dispatch(fetchClusterTemplateList({ refresh: true }));
    };

    const doDelete = (selectedRowIds: any) => {
        if (selectedRowIds && selectedRowIds.length > 0) {
            setSelectedRows(new Set(selectedRowIds));
            handleOpenDialog('bulkDelete');
        } else {
            setAlertMessage('Please select at least one template to delete');
            setAlertSeverity('error');
        }
    };

    const doRowAction = (rowInfo: any, action: any) => {
        switch(action.id) {
            case 'edit':
                handleEditTemplate(rowInfo);
                break;
            case 'delete':
                handleOpenDialog('delete', rowInfo);
                break;
        }
    };

    // Handle pagination and sorting from ECPTable
    const handlePaginationAndSorting = (
        orderBy: string, 
        order: 'asc' | 'desc', 
        pageNumber: number, 
        rowsPerPage: string
    ) => {
        setOrderBy(orderBy);
        setOrder(order);
        setPageNumber(pageNumber);
        setRowsPerPage(Number(rowsPerPage));
    };

    // Handle search
    const getSearchDetail = (data: any) => {
        const extractedObj = data?.reduce((acc: any, curr: any) => {
            if (curr.value && curr.value.trim() !== '') {
                acc[curr.column] = curr.value;
            }
            return acc;
        }, {} as Record<string, string>);

        setSearchFilters(extractedObj || {});
    };

    const handleRowExpand = async (rowId: string | number) => {
        const id = String(rowId);
        setExpandedRowId(id);
        try {
            await dispatch(fetchClusterTemplateDetails(id));
        } catch (err) {
            console.error("Error fetching template details:", err);
        }
    };

    const renderDeleteDialog = () => (
        <ECPDialog
            open={dialogOpen === 'delete'}
            onClose={handleCloseDialog}
            title={`Delete Template "${selectedTemplate?.name}"`}
            sx={{
                '& .MuiPaper-root': {
                    width: '444px',
                    maxWidth: '90vw',
                    borderRadius: '8px',
                    pb: '6px',
                },
            }}
            body={
                <ECPBox display="flex" flexDirection="column" gap={1.25}>
                    <ECPTypography variant="body2" color="text.secondary">
                        You are about to delete template <b>"{selectedTemplate?.name}"</b>. 
                        This action cannot be undone.
                    </ECPTypography>
                    <ECPTypography variant="body2">
                        To confirm, please type{' '}
                        <ECPTypography component="span" color="error">
                            DELETE
                        </ECPTypography>{' '}
                        in the box below.
                    </ECPTypography>
                    <ECPTextField
                        name="delete-confirm-text"
                        value={confirmText}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            setConfirmText(e.target.value?.trim());
                        }}
                        variant="outlined"
                        fullWidth
                        size="small"
                        placeholder="Type DELETE to confirm"
                        autoComplete="off"
                        onPaste={(e: React.ClipboardEvent<HTMLInputElement>) => e.preventDefault()}
                    />
                </ECPBox>
            }
            actions={
                <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
                    <ECPButton
                        onClick={handleCloseDialog}
                        sx={{
                            width:"auto",
                            backgroundColor: 'white',
                            color: '#003560',
                            fontWeight: '500',
                            fontSize: '0.8rem',
                            padding: '4px 10px',
                        }}
                        label="Cancel"
                        variant="outlined"
                        disabled={deleteClusterTemplateByIdStatus === 'loading'}
                    />
                    <ECPButton
                        label="Delete"
                        color="error"
                        onClick={handleConfirmDelete}
                        sx={{
                            width:"auto",
                            fontWeight: '500',
                            fontSize: '0.8rem',
                            padding: '4px 10px',
                        }}
                        disabled={deleteClusterTemplateByIdStatus === 'loading' || confirmText !== 'DELETE'}
                        loading={deleteClusterTemplateByIdStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );

    const renderBulkDeleteDialog = () => (
        <ECPDialog
            open={dialogOpen === 'bulkDelete'}
            onClose={handleCloseDialog}
            title={`Delete ${selectedRows.size} Template(s)`}
            sx={{
                '& .MuiPaper-root': {
                    width: '444px',
                    maxWidth: '90vw',
                    borderRadius: '8px',
                    pb: '6px',
                },
            }}
            body={
                <ECPBox display="flex" flexDirection="column" gap={1.25}>
                    <ECPTypography variant="body2" color="text.secondary">
                        You are about to delete {selectedRows.size} selected template(s). 
                        This action cannot be undone.
                    </ECPTypography>
                    <ECPTypography variant="body2">
                        To confirm, please type{' '}
                        <ECPTypography component="span" color="error">
                            DELETE
                        </ECPTypography>{' '}
                        in the box below.
                    </ECPTypography>
                    <ECPTextField
                        name="bulk-delete-confirm-text"
                        value={confirmText}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            setConfirmText(e.target.value?.trim());
                        }}
                        variant="outlined"
                        fullWidth
                        size="small"
                        placeholder="Type DELETE to confirm"
                        autoComplete="off"
                        onPaste={(e: React.ClipboardEvent<HTMLInputElement>) => e.preventDefault()}
                    />
                </ECPBox>
            }
            actions={
                <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
                    <ECPButton
                        onClick={handleCloseDialog}
                        sx={{
                            backgroundColor: 'white',
                            color: '#003560',
                            fontWeight: '500',
                            fontSize: '0.8rem',
                            padding: '4px 10px',
                        }}
                        label="Cancel"
                        variant="outlined"
                        disabled={deleteBulkClusterTemplatesStatus === 'loading'}
                    />
                    <ECPButton
                        label="Delete All"
                        color="error"
                        onClick={handleConfirmDelete}
                        sx={{
                            fontWeight: '500',
                            fontSize: '0.8rem',
                            padding: '4px 10px',
                        }}
                        disabled={deleteBulkClusterTemplatesStatus === 'loading' || confirmText !== 'DELETE'}
                        loading={deleteBulkClusterTemplatesStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );
    // if (status === 'failed') return <div>Error: {getErrorMessage(error)}</div>;
   
    return (
        <>
            <ECPGrid size={12}>
                <ECPBreadcrumb
                    pathname='/Container-Infra/cluster-templates'
                    onNavigate={(path: any) => navigate(path)} 
                />
                <ECPDivider variant="fullWidth" />
            </ECPGrid>

            {alertMessage && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={alertSeverity}
                        message={alertMessage}
                        
                    />
                </ECPGrid>
            )}

            <ECPGrid 
                container 
                style={{width:"100%"}}
                justifyContent="space-between" 
                alignItems="center"
            >
                 {isClusterTemplateList && 
                <ECPGrid size={8}> 
                    
                    <ECPTableSearch
                        columns={columns.filter(col => col.id !== 'actionButton' && col.id !== 'select' && col.type !== 'actionButton')}
                        data={displayRows}
                        label='Columns'
                        allowEmpty={false}
                        onFilter={getSearchDetail}
                        isAPISearch={false}
                    />
                </ECPGrid>
}

                <ECPGrid size={4} sx={{ display: 'flex', justifyContent: 'flex-end' }}> 
                    {isCreateClusterTemplate && 
                    <ECPButton
                        iconName='AddCircleOutline'
                        label="CREATE CLUSTER TEMPLATE"
                        onClick={() => navigate('/infra/cluster-templates/create')}
                        sx={{
                            width:"15rem",
                            fontSize: '0.8rem',
                            background: '#0081A7',
                            gap: '0.5rem',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            '& .MuiSvgIcon-root': {
                                width: '1.25rem',
                                height: '1.25rem'
                            },
                            '&:hover': {
                                background: '#006b87'
                            }
                        }}
                    />
}
                </ECPGrid>
            </ECPGrid>
            
            <ECPGrid size={12}>
                <ECPBackdrop open={loadingStatus} />
                {isClusterTemplateList && 
                <ECPTable
                    columns={columns}
                    rows={displayRows}
                    expandableFields={expandableFields}
                    expandedDetails={(() => {
                        if (detailsStatus === 'succeeded' && expandedRowDetails && expandedRowId) {
                            const templateData = expandedRowDetails?.data?.record;
                            const formatValue = (value: any): string => {
                                if (value === null || value === undefined) return "-";
                                return String(value);
                            };
                            
                            const kubeTag = templateData?.labels?.kube_tag;
                            let kubeVersion = '-';
                            if (kubeTag) {
                                const versionMatch = kubeTag.match(/v(\d+\.\d+\.\d+)/);
                                if (versionMatch) {
                                    kubeVersion = versionMatch[1];
                                }
                            }
                            
                            return {
                                [expandedRowId]: {
                                    data: [{
                                        kube_version: formatValue(kubeVersion),
                                        labels_count: formatValue(Object.keys(templateData?.labels || {}).length),
                                        auto_healing: templateData?.labels?.auto_healing_enabled === "True" ? 'Enabled' : 'Disabled',
                                        auto_scaling: templateData?.labels?.auto_scaling_enabled === "True" ? 'Enabled' : 'Disabled',
                                        boot_volume_size: formatValue(templateData?.labels?.boot_volume_size),
                                        boot_volume_type: formatValue(templateData?.labels?.boot_volume_type),
                                        availability_zone: formatValue(templateData?.labels?.availability_zone),
                                    }]
                                }
                            };
                        }
                        return {};
                    })()}
                    onRowExpand={handleRowExpand}
                    onRowSelect={handleRowSelection}
                    onSelectAll={handleSelectAll}
                    selectedRows={selectedRows}
                    showRefreshButton={true}
                    showActionButton={true}
                    showExpandableRow={isDetail}
                    doRefresh={doRefresh}
                    doDelete={doDelete}
                    doRowAction={doRowAction}
                    doClickCellLink={doClickCellLink}
                    actionType="action"
                    rowBtnLabel="ACTION"
                    doPaginationAndSorting={handlePaginationAndSorting}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredRows.length}
                    pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}
                    showPagination={true}
                    rowsPerPageOptions={[10, 25, 50, 100]}
                />
}
            </ECPGrid>

            {renderDeleteDialog()}
            {renderBulkDeleteDialog()}
        </>
    );
});

export default ClusterTemplateList;