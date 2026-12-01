// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './cluster-list.scss';
import { store } from 'ecp-store/store';
import {
    ECPTable,
    ECPTableSearch,
    ECPBackdrop,
    ECPBreadcrumb,
    ECPGrid,
    ECPDivider,
    ECPMiniDashboard,
    ECPSplitButtonV2,
    ECPMuiIcon,
    ECPDialog,
    ECPBox,
    ECPButton,
    ECPTextField,
    ECPTypography,
    ECPSelect,
    ECPAlert,
    ECPFormControlLabel,
    ECPCheckbox
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
    fetchClusterList,
    fetchClusterDetails,
    deleteClusterById,
    bulkDeleteClusters,
    upgradeCluster,
    resizeCluster,
    resetDeleteClusterById,
    resetBulkDeleteClusters,
    resetUpgradeCluster,
    resetResizeCluster,
    fetchClusterCertificate,
    resetCertificate,
    signCertificate,
    resetSignCertificate,
    // resetClusterList,
    resetClusterDetails,
    getClusterConfig,
    resetGetClusterConfig
} from '../../../slices/cluster-list-slice';
import {
    fetchClusterTemplateList,
} from '../../../slices/cluster-template-slice';
import { sortTableData, Utils } from "ecp-utils-lib";

interface ClusterRow {
    id: string;
    name: string;
    status: string;
    master_count: string;
    node_count: string;
    keypair: string;
    cluster_template: string;
    api_address: string;
    master_addresses: string;
    node_addresses: string;
}

interface DashboardItem {
    label: string;
    value: string | number;
    className?: string;
    showDivider?: boolean;
    dividerClassName?: string;
}

interface DashboardAction {
    label: string;
    onClick: () => void;
    variant?: 'contained' | 'outlined' | 'text';
    className?: string;
    size?: 'small' | 'medium' | 'large';
    icon?: string | React.ReactNode;
    iconPosition?: 'start' | 'end';
}

interface TemplateOption {
    value: string;
    label: string;
}

type DialogType = 'delete' | 'bulkDelete' | 'upgrade' | 'resize' | 'certificate' | 'signCertificate' | null;

const ClusterList = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [rows, updateRows] = useState<ClusterRow[]>([]);
    const [allRows, setAllRows] = useState<ClusterRow[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState<string>('');
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
    const [searchFilters, setSearchFilters] = useState<any>({});
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
    const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
    const [dialogOpen, setDialogOpen] = useState<DialogType>(null);
    const [selectedCluster, setSelectedCluster] = useState<any>(null);
    const [confirmText, setConfirmText] = useState('');
    const [upgradeData, setUpgradeData] = useState({
        cluster_template: '',
        rolling_upgrade: false,
        max_batch_size: 1,
        pause_time: 30
    });
    const [resizeData, setResizeData] = useState({
        node_count: '',
        node_delta: ''
    });
    const [certificateData, setCertificateData] = useState<any>(null);
    const [signCertificateData, setSignCertificateData] = useState({
        csr: '',
        file: null as File | null,
        fileName: ''
    });
    const [templateOptions, setTemplateOptions] = useState<TemplateOption[]>([]);
    const [isReadingFile, setIsReadingFile] = useState(false);

    type RootState = ReturnType<typeof store.getState>;
    const userDetails = useSelector((state: RootState) => state.loginReducer?.items);
    const clusterList = useSelector((state: RootState) => state.clusterListReducer.items);
    const status = useSelector((state: RootState) => state.clusterListReducer.status);
    const clusterError = useSelector((state: RootState) => state.clusterListReducer.error);
    const expandedRowDetails = useSelector((state: RootState) => state.clusterListReducer.details);
    const detailsStatus = useSelector((state: RootState) => state.clusterListReducer.detailsStatus);

    const clusterTemplates = useSelector((state: RootState) => state.clusterTemplateListReducer.items);
    const clusterTemplatesStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.status);
    const clusterTemplatesError = useSelector((state: RootState) => state.clusterTemplateListReducer.error);

    const deleteClusterByIdStatus = useSelector((state: RootState) => state.clusterListReducer.deleteClusterByIdStatus);
    const deleteClusterByIdData = useSelector((state: RootState) => state.clusterListReducer.deleteClusterByIdData);

    const bulkDeleteClustersStatus = useSelector((state: RootState) => state.clusterListReducer.bulkDeleteClustersStatus);
    const bulkDeleteClustersData = useSelector((state: RootState) => state.clusterListReducer.bulkDeleteClustersData);

    const upgradeClusterStatus = useSelector((state: RootState) => state.clusterListReducer.upgradeClusterStatus);
    const upgradeClusterData = useSelector((state: RootState) => state.clusterListReducer.upgradeClusterData);

    const resizeClusterStatus = useSelector((state: RootState) => state.clusterListReducer.resizeClusterStatus);
    const resizeClusterData = useSelector((state: RootState) => state.clusterListReducer.resizeClusterData);

    const certificateStatus = useSelector((state: RootState) => state.clusterListReducer.certificateStatus);
    const certificateDataRedux = useSelector((state: RootState) => state.clusterListReducer.certificateData);

    const signCertificateStatus = useSelector((state: RootState) => state.clusterListReducer.signCertificateStatus);
    const signCertificateDatas = useSelector((state: RootState) => state.clusterListReducer.signCertificateData);

    const getClusterConfigStatus = useSelector((state: RootState) => state.clusterListReducer.getClusterConfigStatus);

    const [alertMessage, setAlertMessage] = useState('');
    const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('info');

    const magnumPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.magnumPermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'magnum');
    const permissionList = magnumPermissionList ? magnumPermissionList : userPermissionData;

    const isCreateCluster = permissionList?.allowed_rules_grouped?.cluster?.includes("create");
    const isDeleteCluster = permissionList?.allowed_rules_grouped?.cluster?.includes("delete");
    const isDetail = permissionList?.allowed_rules_grouped?.cluster?.includes("get");
    const isClusterList = permissionList?.allowed_rules_grouped?.cluster?.includes("get_all");
    const isResizeCluster = permissionList?.allowed_rules_grouped?.cluster?.includes("resize");
    const isUpgradeCluster = permissionList?.allowed_rules_grouped?.cluster?.includes("upgrade");
    const isSignCertificate = permissionList?.allowed_rules_grouped?.certificate?.includes("create");
    const isShowCertificate = permissionList?.allowed_rules_grouped?.certificate?.includes("get");

    const isMoreOptionsEnabled = isUpgradeCluster || isDeleteCluster || isSignCertificate || isResizeCluster;
    const isSplitBtnEnable = isShowCertificate || isMoreOptionsEnabled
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

    const loadingStatus =
        status === 'loading' ||
        detailsStatus === 'loading' ||
        clusterTemplatesStatus === 'loading' ||
        upgradeClusterStatus === 'loading' ||
        resizeClusterStatus === 'loading' ||
        certificateStatus === 'loading' ||
        getClusterConfigStatus === 'loading' ||
        signCertificateStatus === 'loading';

    useEffect(() => {
        dispatch(resetClusterDetails());
    }, []);

    useEffect(() => {
        if (!loadingStatus) {
            window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
        }
    }, [loadingStatus]);

    useEffect(() => {
        if (clusterTemplatesStatus === 'idle') {
            dispatch(fetchClusterTemplateList({
                page: 1,
                per_page: 100,
                sort: 'name:asc'
            }));
        }
    }, [clusterTemplatesStatus, dispatch]);

    useEffect(() => {
        if (clusterTemplatesStatus === 'succeeded' && clusterTemplates?.data) {
            const options = clusterTemplates.data.map((template: any) => ({
                value: template.id,
                label: template.name
            }));
            setTemplateOptions(options);
        }
    }, [clusterTemplatesStatus, clusterTemplates]);

    const columns: any[] = [
        {
            id: 'name',
            type: 'link',
            disablePadding: true,
            label: 'Names',
            isLink: isDetail,
        },
        {
            id: 'id',
            type: 'text',
            disablePadding: false,
            label: 'ID',
        },
        {
            id: 'status',
            type: 'text',
            disablePadding: false,
            label: 'Status',
        },
        ...(isCaracal ? [{
            id: 'health_status',
            type: 'text',
            disablePadding: false,
            label: 'Health Status',
        }]:[]),
        {
            id: 'master_count',
            type: 'text',
            disablePadding: false,
            label: 'Master Count',
        },
        {
            id: 'node_count',
            type: 'text',
            disablePadding: false,
            label: 'Node Count',
        },
        {
            id: 'keypair',
            type: 'text',
            disablePadding: false,
            label: 'Keypair',
        },
        ...(isSplitBtnEnable ? [{
            id: "actionButton",
            label: "Action",
            type: "actionButton",
            isLink: false,
            disablePadding: false,
            textalign: "center",
        },] : []),

    ];

    const getActionSelectType = (rowData: any) => [
    
        {
                id: "getClusterConfig",
                label: "Get Cluster Config",
                isDisabled: false,
                onClick: () => handleGetClusterConfig(rowData),
            },

        ...(isSignCertificate ? [
            {
                id: "signCertificate",
                label: "Sign Certificate",
                isDisabled: false,
                onClick: () => handleOpenDialog('signCertificate', rowData),
            },
        ] : []),

        ...(isResizeCluster ? [
            {
                id: "resize",
                label: "Resize Cluster",
                isDisabled: false,
                onClick: () => handleOpenDialog('resize', rowData),
            },] : []),

        ...(isUpgradeCluster ? [
            {
                id: "upgrade",
                label: "Rolling Cluster Upgrade",
                isDisabled: false,
                onClick: () => handleOpenDialog('upgrade', rowData),
            },] : []),

        ...(isDeleteCluster ? [
            {
                id: "delete",
                label: "Delete Cluster",
                isDisabled: false,
                icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
                itemListColor: "#d32f2f",
                onClick: () => handleOpenDialog('delete', rowData),
            },
        ] : []),

    ];

    const expandableFields: { label: string; value: string }[] = [
        { label: 'Cluster Template', value: 'cluster_template_id' },
        { label: 'API Address', value: 'api_address' },
        { label: 'Master Address', value: 'master_addresses' },
        { label: 'Node Address', value: 'node_addresses' },
    ];

    const requestParam = {
        page: pageNumber,
        per_page: rowsPerPage,
        sort: `${orderBy}:${order}`,
        refresh: false
    }

    useEffect(() => {
        return () => {
            dispatch(resetDeleteClusterById());
            dispatch(resetBulkDeleteClusters());
            dispatch(resetUpgradeCluster());
            dispatch(resetResizeCluster());
            dispatch(resetCertificate());
            dispatch(resetSignCertificate());
        };
    }, []);

    useEffect(() => {
        const timers: NodeJS.Timeout[] = [];

        if (status === 'failed' && clusterError) {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
        }

        if (clusterTemplatesStatus === 'failed' && clusterTemplatesError) {
            setAlertMessage(getErrorMessage(clusterTemplatesError));
            setAlertSeverity('error');
            
        }

        if (deleteClusterByIdStatus === 'succeeded' && deleteClusterByIdData) {
            setAlertMessage(`Cluster delete request raised successfully`);
            setAlertSeverity('success');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetDeleteClusterById());
                }, 5000)
            );
        } else if (deleteClusterByIdStatus === 'failed') {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
            timers.push(
                setTimeout(() => {
                   
                    dispatch(resetDeleteClusterById());
                }, 60000)
            );
        }

        if (bulkDeleteClustersStatus === 'succeeded' && bulkDeleteClustersData) {
            setAlertMessage(`$cluster(s) deleted successfully`);
            setAlertSeverity('success');
            setSelectedRows(new Set());
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetBulkDeleteClusters());
                }, 5000)
            );
        } else if (bulkDeleteClustersStatus === 'failed') {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetBulkDeleteClusters());
                }, 60000)
            );
        }

        if (upgradeClusterStatus === 'succeeded' && upgradeClusterData) {
            setAlertMessage(`Cluster "${selectedCluster?.name || ''}" upgrade initiated`);
            setAlertSeverity('success');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetUpgradeCluster());
                }, 5000)
            );
        } else if (upgradeClusterStatus === 'failed') {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetUpgradeCluster());
                }, 60000)
            );
        }

        if (resizeClusterStatus === 'succeeded' && resizeClusterData) {
            setAlertMessage(`Cluster "${selectedCluster?.name || ''}" resize initiated`);
            setAlertSeverity('success');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetResizeCluster());
                }, 5000)
            );
        } else if (resizeClusterStatus === 'failed') {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetResizeCluster());
                }, 60000)
            );
        }

        if (certificateStatus === 'succeeded' && certificateDataRedux) {
            setAlertMessage('Certificate fetched successfully');
            setAlertSeverity('success');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetCertificate());
                }, 5000)
            );
        } else if (certificateStatus === 'failed') {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
            // Auto-close certificate dialog on error
            if (dialogOpen === 'certificate') {
                handleCloseDialog();
            }
            timers.push(
                setTimeout(() => {
                   
                    dispatch(resetCertificate());
                }, 60000)
            );
        }

        if (signCertificateStatus === 'succeeded' && signCertificateDatas) {
            setAlertMessage(`Certificate signed successfully for cluster "${selectedCluster?.name || ''}"`);
            setAlertSeverity('success');
            timers.push(
                setTimeout(() => {
                   
                    dispatch(resetSignCertificate())
                }, 5000)
            );
        } else if (signCertificateStatus === 'failed') {
            setAlertMessage(getErrorMessage(clusterError));
            setAlertSeverity('error');
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetSignCertificate())
                }, 60000)
            );
        }

        if(getClusterConfigStatus === 'succeeded'){
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetGetClusterConfig())
                }, 5000)
            );
        }else if(getClusterConfigStatus === 'failed'){
            timers.push(
                setTimeout(() => {
                    
                    dispatch(resetGetClusterConfig())
                }, 60000)
            );
        }

        if (dialogOpen !== 'certificate') {
            setCertificateData(null);
        }

        if (dialogOpen !== 'signCertificate') {
            setSignCertificateData({
                csr: '',
                file: null,
                fileName: ''
            });
        }

        return () => {
            timers.forEach(clearTimeout);
        };
    }, [
        status,
        clusterError,
        clusterTemplatesStatus,
        clusterTemplatesError,
        deleteClusterByIdStatus,
        deleteClusterByIdData,
        bulkDeleteClustersStatus,
        bulkDeleteClustersData,
        upgradeClusterStatus,
        upgradeClusterData,
        resizeClusterStatus,
        resizeClusterData,
        certificateStatus,
        certificateDataRedux,
        signCertificateStatus,
        signCertificateDatas,
        selectedRows.size,
        selectedCluster,
        dialogOpen,
        dispatch
    ]);


    const handleDirectCertificateDownload = async (rowData: any) => {
        if (!rowData || !rowData.id) {
            setAlertMessage('Invalid cluster data');
            setAlertSeverity('error');
            return;
        }

        try {
            const result = await dispatch(fetchClusterCertificate(rowData.id)).unwrap();

            let pemContent = '';

            // Extract PEM content from certificateData
            if (typeof result === 'string') {
                pemContent = result;
            } else if (result.certificate) {
                pemContent = result.certificate;
            } else if (result.pem) {
                pemContent = result.pem;
            } else {
                // If we can't find the PEM content, stringify the whole object
                pemContent = JSON.stringify(result, null, 2);
            }

            const blob = new Blob([pemContent], {
                type: 'application/x-pem-file'
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `certificate-${rowData.name || rowData.id || 'cluster'}.pem`;
            document.body.appendChild(a);
            a.click();

            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 100);

            setAlertMessage('Certificate downloaded successfully');
            setAlertSeverity('success');
        } catch (err: any) {
            console.error('Failed to fetch certificate:', err);
            setAlertMessage(getErrorMessage(err) || 'Failed to download certificate');
            setAlertSeverity('error');
        }
    };

    const handleGetClusterConfig = async (rowData: any) => {
      if (!rowData?.id) {
        setAlertMessage("Invalid cluster data");
        setAlertSeverity("error");
        return;
      }

      try {
        const result = await dispatch(
          getClusterConfig(rowData.id)
        ).unwrap();

        let configContent = "";

        if (typeof result === "string") {
          configContent = result;
        } else {
          configContent = JSON.stringify(result, null, 2);
        }

        const blob = new Blob([configContent], {
          type: "text/plain",
        });

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;

        a.download = `${rowData.name || rowData.id || "cluster"}_config.txt`;

        document.body.appendChild(a);
        a.click();

        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);

        setAlertMessage(
          "Cluster config downloaded successfully"
        );
        setAlertSeverity("success");
      } catch (err: any) {
        setAlertMessage(
          getErrorMessage(err) ||
            "Failed to download cluster config"
        );
        setAlertSeverity("error");
      }
    };

    useEffect(() => {
        if (status === 'idle' && isClusterList) {
            dispatch(fetchClusterList(requestParam));
        }
    }, [status]);

    useEffect(() => {
        if (status === 'succeeded' && clusterList?.data) {
            const tempClusters = clusterList.data.map((cluster: any) => ({
                id: cluster?.id,
                name: cluster?.name || '-',
                status: cluster?.status,
                health_status: cluster?.health_status,
                master_count: cluster?.master_count?.toString() || '0',
                node_count: cluster?.node_count?.toString() || '0',
                keypair: cluster?.keypair || '-',
                cluster_template: cluster?.cluster_template,
                api_address: cluster?.api_address,
                master_addresses: cluster?.master_addresses,
                node_addresses: cluster?.node_addresses,
                actionButton: (
                    <ECPSplitButtonV2
                        label="SHOW CERTIFICATE"
                        actions={getActionSelectType({
                            id: cluster?.id,
                            name: cluster?.name || '-',
                            node_count: cluster?.node_count?.toString() || '0'
                        })}
                        onMainBtnClick={() => handleDirectCertificateDownload({
                            id: cluster?.id,
                            name: cluster?.name || '-',
                            node_count: cluster?.node_count?.toString() || '0'
                        })}
                        mainBtnDisabled={!isShowCertificate}
                        moreActionDisabled={!isMoreOptionsEnabled}
                        disabled={!isSplitBtnEnable}
                    />
                ),

            }));
            setAllRows(tempClusters);
            updateRows(tempClusters);
        } else if (status === "failed") {
            setAlertMessage(getErrorMessage(clusterError));
            //dispatch(resetClusterList());
        }
    }, [status, clusterList]);

    useEffect(() => {
        if (allRows.length === 0) return;

        let filteredRows = [...allRows];

        Object.keys(searchFilters).forEach(columnId => {
            const searchValue = searchFilters[columnId]?.toString().toLowerCase();

            if (searchValue && searchValue.trim() !== '') {
                filteredRows = filteredRows.filter(row => {
                    const cellValue = row[columnId as keyof ClusterRow]?.toString().toLowerCase() || '';
                    return cellValue.includes(searchValue);
                });
            }
        });

        if (sortConfig) {
            filteredRows = sortRows(filteredRows, sortConfig.key, sortConfig.direction);
        }

        updateRows(filteredRows);
    }, [searchFilters, allRows, sortConfig]);

    useEffect(() => {
        if (dialogOpen === 'certificate' && selectedCluster && selectedCluster.id) {
            const fetchCertificate = async () => {
                try {
                    const result = await dispatch(fetchClusterCertificate(selectedCluster.id)).unwrap();
                    setCertificateData(result);
                } catch (err) {
                    console.error('Failed to fetch certificate:', err);
                }
            };
            fetchCertificate();
        }
    }, [dialogOpen, selectedCluster, dispatch]);

    const sortRows = (rowsToSort: ClusterRow[], sortKey: string, direction: 'asc' | 'desc'): ClusterRow[] => {
        return [...rowsToSort].sort((a, b) => {
            const aValue = a[sortKey as keyof ClusterRow];
            const bValue = b[sortKey as keyof ClusterRow];

            if (sortKey === 'master_count' || sortKey === 'node_count') {
                const aNum = parseInt(aValue as string) || 0;
                const bNum = parseInt(bValue as string) || 0;
                return direction === 'asc' ? aNum - bNum : bNum - aNum;
            }

            const aStr = String(aValue || '').toLowerCase();
            const bStr = String(bValue || '').toLowerCase();

            if (aStr < bStr) return direction === 'asc' ? -1 : 1;
            if (aStr > bStr) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const handleCloseDialog = () => {
        setDialogOpen(null);
        setSelectedCluster(null);
        setConfirmText('');
        setCertificateData(null);
        setSignCertificateData({
            csr: '',
            file: null,
            fileName: ''
        });
        setIsReadingFile(false);
    };

    const handleConfirmDelete = async () => {
        if (confirmText !== 'DELETE') {
            setAlertMessage('Please type DELETE in capital letters to confirm');
            setAlertSeverity('error');
            return;
        }

        try {
            if (dialogOpen === 'delete' && selectedCluster && selectedCluster.id) {
                await dispatch(deleteClusterById(selectedCluster.id)).unwrap();
                dispatch(fetchClusterList(requestParam));
            } else if (dialogOpen === 'bulkDelete' && selectedRows.size > 0) {
                const clusterIds = Array.from(selectedRows);
                await dispatch(bulkDeleteClusters(clusterIds)).unwrap();
                setSelectedRows(new Set());
                dispatch(fetchClusterList(requestParam));
            }
        } catch (err: any) {
            console.error('Delete failed:', err);
            setAlertMessage(getErrorMessage(err));
            setAlertSeverity('error');
        } finally {
            handleCloseDialog();
        }
    };

    const handleConfirmUpgrade = async () => {
        if (!upgradeData.cluster_template) {
            setAlertMessage('Please select a cluster template');
            setAlertSeverity('error');
            return;
        }

        if (upgradeData.rolling_upgrade && (!upgradeData.max_batch_size || !upgradeData.pause_time)) {
            setAlertMessage('Please enter max batch size and pause time when rolling upgrade is enabled');
            setAlertSeverity('error');
            return;
        }

        try {
            if (selectedCluster && selectedCluster.id) {
                const payload: any = {
                    cluster_template: upgradeData.cluster_template
                };

                if (upgradeData.rolling_upgrade) {
                    payload.max_batch_size = upgradeData.max_batch_size;
                    payload.pause_time = upgradeData.pause_time;
                }

                await dispatch(upgradeCluster({
                    clusterId: selectedCluster.id,
                    payload
                })).unwrap();

                dispatch(fetchClusterList(requestParam));
            }
        } catch (err: any) {
            console.error('Upgrade failed:', err);
            setAlertMessage(getErrorMessage(err));
            setAlertSeverity('error');
        } finally {
            handleCloseDialog();
        }
    };

    const handleConfirmResize = async () => {
        if (!resizeData.node_count && !resizeData.node_delta) {
            setAlertMessage('Please enter either node count or node delta');
            setAlertSeverity('error');
            return;
        }

        try {
            if (selectedCluster && selectedCluster.id) {
                const payload: any = {};
                if (resizeData.node_count) payload.node_count = parseInt(resizeData.node_count);
                if (resizeData.node_delta) payload.node_delta = parseInt(resizeData.node_delta);

                await dispatch(resizeCluster({
                    clusterId: selectedCluster.id,
                    payload
                })).unwrap();

                dispatch(fetchClusterList(requestParam));
            }
        } catch (err: any) {
            console.error('Resize failed:', err);
            setAlertMessage(getErrorMessage(err));
            setAlertSeverity('error');
        } finally {
            handleCloseDialog();
        }
    };

    const handleConfirmSignCertificate = async () => {
        if (!signCertificateData.csr && !signCertificateData.file) {
            setAlertMessage('Please provide either CSR text or upload a file');
            setAlertSeverity('error');
            return;
        }

        try {
            if (selectedCluster && selectedCluster.id) {
                let payload: any;

                payload = { csr: signCertificateData.csr };

                await dispatch(signCertificate({
                    clusterId: selectedCluster.id,
                    payload
                })).unwrap();

                dispatch(fetchClusterList(requestParam));
            }
        } catch (err: any) {
            console.error('Sign certificate failed:', err);
            setAlertMessage(getErrorMessage(err));
            setAlertSeverity('error');
        } finally {
            handleCloseDialog();
        }
    };


    const handleMainButtonClick = (rowData: any) => {
        handleDirectCertificateDownload(rowData);
    };
    const handleCopyCertificate = () => {
        if (certificateData) {
            const certificateText = JSON.stringify(certificateData, null, 2);
            navigator.clipboard.writeText(certificateText)
                .then(() => {
                    setAlertMessage('Certificate copied to clipboard');
                    setAlertSeverity('success');
                })
                .catch(err => {
                    console.error('Failed to copy certificate:', err);
                    setAlertMessage('Failed to copy certificate to clipboard');
                    setAlertSeverity('error');
                });
        }
    };

    const readFileAsText = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                resolve(event.target?.result as string);
            };
            reader.onerror = (error) => {
                reject(new Error(`File read failed: ${error}`));
            };
            reader.readAsText(file);
        });
    };

    const extractCsrFromFile = async (file: File): Promise<string> => {
        try {
            const text = await readFileAsText(file);

            let csrContent = text.trim();

            const beginMarker = csrContent.indexOf('-----BEGIN CERTIFICATE REQUEST-----');
            const endMarker = csrContent.indexOf('-----END CERTIFICATE REQUEST-----');

            if (beginMarker !== -1 && endMarker !== -1) {
                csrContent = csrContent.substring(beginMarker, endMarker + '-----END CERTIFICATE REQUEST-----'.length);
            } else {
                const alternativeMarkers = [
                    '-----BEGIN NEW CERTIFICATE REQUEST-----',
                    '-----BEGIN CSR-----',
                    'MII'
                ];

                for (const marker of alternativeMarkers) {
                    if (csrContent.includes(marker)) {
                        break;
                    }
                }
            }

            return csrContent;
        } catch (error) {
            console.error('Error reading file:', error);
            throw new Error('Failed to read file content');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        if (file) {
            const allowedTypes = ['.pem', '.csr', '.txt', '.crt', 'application/x-pem-file', 'text/plain'];
            const fileExtension = file.name.split('.').pop()?.toLowerCase();

            if (!allowedTypes.includes(`.${fileExtension}`) && !allowedTypes.includes(file.type)) {
                setAlertMessage('Please upload a valid CSR file (.pem, .csr, .txt, or .crt)');
                setAlertSeverity('error');
                return;
            }

            if (file.size > 10 * 1024) {
                setAlertMessage('File size should be less than 10KB');
                setAlertSeverity('error');
                return;
            }

            setIsReadingFile(true);

            try {
                const csrText = await extractCsrFromFile(file);

                setSignCertificateData({
                    csr: csrText,
                    file,
                    fileName: file.name
                });
                setAlertMessage(`CSR content extracted from ${file.name}`);
                setAlertSeverity('success');
            } catch (err: any) {
                console.error('Error processing file:', err);
                setAlertMessage(`Failed to read file: ${err.message}`);
                setAlertSeverity('error');
                setSignCertificateData({
                    ...signCertificateData,
                    file,
                    fileName: file.name
                });
            } finally {
                setIsReadingFile(false);
            }
        }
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
            const allRowIds = rows.map(row => row.id);
            setSelectedRows(new Set(allRowIds));
        } else {
            setSelectedRows(new Set());
        }
    };

    const doRefresh = () => {
        setAlertMessage('');
        setSearchFilters({});
        setSortConfig(null);
        setSelectedRows(new Set());
        dispatch(fetchClusterList({ refresh: true }));
    };

    const doDelete = (selectedRowIds: string[]) => {
        if (selectedRowIds && selectedRowIds.length > 0) {
            setSelectedRows(new Set(selectedRowIds));
            handleOpenDialog('bulkDelete');
        } else {
            setAlertMessage('Please select at least one cluster to delete');
            setAlertSeverity('error');
        }
    };

    const handleOpenDialog = (type: DialogType, row?: any) => {
        if (type === 'bulkDelete') {
            setDialogOpen(type);
            setConfirmText('');
            setCertificateData(null);
            setSignCertificateData({
                csr: '',
                file: null,
                fileName: ''
            });
            setIsReadingFile(false);
            return;
        }

        if (row && row.id) {
            setSelectedCluster(row);
        } else {
            console.error('Row data is missing or invalid:', row);
            return;
        }

        setDialogOpen(type);
        setConfirmText('');
        setCertificateData(null);
        setSignCertificateData({
            csr: '',
            file: null,
            fileName: ''
        });
        setIsReadingFile(false);

        if (type === 'upgrade' && row) {
            setUpgradeData({
                cluster_template: '',
                rolling_upgrade: false,
                max_batch_size: 1,
                pause_time: 30
            });
        } else if (type === 'resize' && row) {
            setResizeData({
                node_count: row.node_count || '',
                node_delta: ''
            });
        }
    };

    const handleRowExpand = async (rowId: string | number) => {
        const id = String(rowId);
        setExpandedRowId(null);
        setExpandedRowId(id);
        try {
            await dispatch(fetchClusterDetails(id)).unwrap();
        } catch (err) {
            console.error("Error fetching details:", err);
        }
    };

    const doClickCellLink = (rowInfo: any) => {
        if (rowInfo && rowInfo.id) {
            navigate(`/infra/clusters/details/${rowInfo.id}`, {
                state: {
                    clusterName: rowInfo.name,
                    clusterDetails: expandedRowDetails?.data?.record?.id === rowInfo.id ? expandedRowDetails : null
                }
            });
        }
    };

    const doSorting = (orderBy: string, order: 'asc' | 'desc') => {
        setSortConfig({ key: orderBy, direction: order });
    };

    const handleSortingAndPagination = (
      orderBy: string,
      order: string,
      pageNumber: number,
      rowsPerPage: string
    ) => {
      const currentRowsPerPage = Number(rowsPerPage);
      const currentPage = Number(pageNumber);

      setRowsPerPage(currentRowsPerPage);
      setPageNumber(currentPage);

      if (orderBy) {
        const sorted = sortRows(allRows,orderBy,order as "asc" | "desc");
        const start = (currentPage - 1) * currentRowsPerPage;
        const end = start + currentRowsPerPage;
        updateRows(sorted.slice(start, end));
        setAllRows(sorted);
      }
    };

    const getSearchDetail = (data: any) => {
        const extractedObj = data?.reduce((acc: any, curr: any) => {
            if (curr.value && curr.value.trim() !== '') {
                acc[curr.column] = curr.value;
            } else {
                delete acc[curr.column];
            }
            return acc;
        }, {} as Record<string, string>);
        setSearchFilters(extractedObj);
    };

    const totalClusters = allRows.length;
    const totalNodes = allRows.reduce((sum, cluster) =>
        sum + parseInt(cluster.master_count || '0') + parseInt(cluster.node_count || '0'), 0);
    const activeClusters = allRows.filter(cluster =>
        cluster.status === 'CREATE_COMPLETE' || cluster.status === 'ACTIVE')?.length || 0;
    const errorClusters = allRows.filter(cluster =>
        cluster.status === 'CREATE_FAILED' || cluster.status === 'ERROR')?.length || 0;

    const dashboardItems: DashboardItem[] = [
        {
            label: 'Total Clusters',
            value: totalClusters,
            className: "dashboard-font-value"
        },
        {
            label: 'Total Nodes',
            value: totalNodes,
            className: "dashboard-font-value",
            showDivider: false,
            dividerClassName: "dashboard-divider"
        },
        {
            label: 'Active Clusters',
            value: activeClusters,
            className: "dashboard-font-value",
            showDivider: true,
            dividerClassName: "dashboard-divider1"
        },
        {
            label: 'Error Clusters',
            value: errorClusters,
            className: "dashboard-font-value",
            dividerClassName: "dashboard-divider2",
            showDivider: true,
        }
    ];

    const dashboardActions: DashboardAction[] = [
        ...(isCreateCluster ? [
            {
                label: 'Create Cluster',
                onClick: () => { void navigate('/infra/clusters/create'); },
                variant: 'contained',
                className: 'btn btn-Launch',
                size: 'medium',
                icon: 'add-circle-outline',
                iconPosition: 'start'
            }
        ] : []),

    ];

    const getErrorMessage = (errorData: any): string => {
        if (!errorData) return '';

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

    const renderDeleteDialog = () => (
        <ECPDialog
            open={dialogOpen === 'delete'}
            onClose={handleCloseDialog}
            title={`Delete Cluster "${selectedCluster?.name}"`}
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
                        You are about to delete cluster <b>"{selectedCluster?.name}"</b>.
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
                        disabled={deleteClusterByIdStatus === 'loading'}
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
                        disabled={deleteClusterByIdStatus === 'loading' || confirmText !== 'DELETE'}
                        loading={deleteClusterByIdStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );
    console.log(deleteClusterByIdStatus, "deleteClusterByIdStatus")
    const renderBulkDeleteDialog = () => (
        <ECPDialog
            open={dialogOpen === 'bulkDelete'}
            onClose={handleCloseDialog}
            title={`Delete ${selectedRows.size} Cluster(s)`}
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
                        You are about to delete {selectedRows.size} selected cluster(s).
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
                        disabled={bulkDeleteClustersStatus === 'loading'}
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
                        disabled={bulkDeleteClustersStatus === 'loading' || confirmText !== 'DELETE'}
                        loading={bulkDeleteClustersStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );

    const renderUpgradeDialog = () => (
        <ECPDialog
            open={dialogOpen === 'upgrade'}
            onClose={handleCloseDialog}
            title={`Upgrade Cluster "${selectedCluster?.name}"`}
            sx={{
                '& .MuiPaper-root': {
                    width: '500px',
                    maxWidth: '90vw',
                    borderRadius: '8px',
                    pb: '6px',
                },
            }}
            body={
                <ECPBox display="flex" flexDirection="column" gap={2}>
                    <ECPTypography variant="body2" color="text.secondary">
                        Upgrade cluster <b>"{selectedCluster?.name}"</b> to a new template.
                    </ECPTypography>
                    <ECPBox>
                        <ECPSelect
                            label="Cluster Template"
                            value={upgradeData.cluster_template}
                            onChange={(e: any) => setUpgradeData({ ...upgradeData, cluster_template: e.target.value })}
                            options={templateOptions}
                            size="small"

                            disabled={clusterTemplatesStatus === 'loading'}
                            loading={clusterTemplatesStatus === 'loading'}
                        />
                    </ECPBox>
                    <ECPBox display="flex" flexDirection="column" gap={2}>
                        <ECPBox display="flex" gap={2}>
                            <ECPTextField
                                label="Max Batch Size"
                                type="number"
                                value={upgradeData.max_batch_size}
                                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                        if (e.key === '-') {
                                        e.preventDefault();
                                        }
                                    }}
                                onChange={(e: any) => setUpgradeData({ ...upgradeData, max_batch_size: parseInt(e.target.value) || 1 })}
                                size="small"
                                fullWidth
                                inputProps={{ min: 1 }}
                            />
                        </ECPBox>
                        <ECPTypography variant="caption" color="text.secondary">
                            Max batch size and pause time are required when rolling upgrade is enabled
                        </ECPTypography>
                    </ECPBox>

                    {clusterTemplatesStatus === 'loading' && (
                        <ECPTypography variant="body2" color="text.secondary">
                            Loading cluster templates...
                        </ECPTypography>
                    )}
                </ECPBox>
            }
            actions={
                <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
                    <ECPButton
                        onClick={handleCloseDialog}
                        sx={{
                            width:"auto",
                            // backgroundColor: 'white',
                            // color: '#003560',
                            // fontWeight: '500',
                            // fontSize: '0.8rem',
                            // padding: '4px 10px',
                        }}
                        label="Cancel"
                        variant="outlined"
                        disabled={upgradeClusterStatus === 'loading' || clusterTemplatesStatus === 'loading'}
                    />
                    <ECPButton
                        label="Upgrade"
                        onClick={handleConfirmUpgrade}
                        sx={{
                            width:"auto",
                            // fontWeight: '500',
                            // fontSize: '0.8rem',
                            // padding: '4px 10px',
                            // backgroundColor: '#0081a7'
                        }}
                        disabled={upgradeClusterStatus === 'loading' || !upgradeData.cluster_template || clusterTemplatesStatus === 'loading'}
                        loading={upgradeClusterStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );

    const renderResizeDialog = () => (
        <ECPDialog
            open={dialogOpen === 'resize'}
            onClose={handleCloseDialog}
            title={`Resize Cluster "${selectedCluster?.name}"`}
            sx={{
                '& .MuiPaper-root': {
                    width: '500px',
                    maxWidth: '90vw',
                    borderRadius: '8px',
                    pb: '6px',
                },
            }}
            body={
                <ECPBox display="flex" flexDirection="column" gap={2}>
                    <ECPTypography variant="body2" color="text.secondary">
                        Resize cluster <b>"{selectedCluster?.name}"</b>. Current node count: {selectedCluster?.node_count}
                    </ECPTypography>

                    <ECPTextField
                        label="New Node Count"
                        type="number"
                        value={resizeData.node_count}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                            if (e.key === '-') {
                            e.preventDefault();
                            }
                        }}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                const value = e.target.value;

                                if (value === '' || Number(value) >= 1) {
                                    setResizeData({
                                        ...resizeData,
                                        node_count: value
                                    });
                                }
                            }}
                        size="small"
                        fullWidth
                        helperText="Set absolute number of nodes"
                        inputProps={{ min: 1 }}
                    />


                </ECPBox>
            }
            actions={
                <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
                    <ECPButton
                        onClick={handleCloseDialog}
                        sx={{
                            width:"auto",
                            // backgroundColor: 'white',
                            // color: '#003560',
                            // fontWeight: '500',
                            // fontSize: '0.8rem',
                            // padding: '4px 10px',
                        }}
                        label="Cancel"
                        variant="outlined"
                        disabled={resizeClusterStatus === 'loading'}
                    />
                    <ECPButton
                        label="Resize"
                        onClick={handleConfirmResize}
                        sx={{
                            width:"auto",
                            // fontWeight: '500',
                            // fontSize: '0.8rem',
                            // padding: '4px 10px',
                            // backgroundColor: '#0081a7'
                        }}
                        disabled={resizeClusterStatus === 'loading' || (!resizeData.node_count && !resizeData.node_delta)}
                        loading={resizeClusterStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );


    const renderSignCertificateDialog = () => (
        <ECPDialog
            open={dialogOpen === 'signCertificate'}
            onClose={handleCloseDialog}
            title={`Sign Certificate for "${selectedCluster?.name}"`}
            sx={{
                '& .MuiPaper-root': {
                    width: '500px',
                    maxWidth: '90vw',
                    height: "25rem",
                    borderRadius: '8px',
                    pb: '6px',
                },
            }}
            body={
                <ECPBox display="flex" flexDirection="column" gap={2}>
                    <ECPTypography variant="body2" color="text.secondary">
                        Sign certificate for cluster <b>"{selectedCluster?.name}"</b>. Provide either CSR text or upload a file.
                    </ECPTypography>

                    <ECPTextField
                        label="CSR Text"
                        value={signCertificateData.csr}
                        onChange={(e: any) => {
                            setSignCertificateData({ ...signCertificateData, csr: e.target.value });
                        }}
                        multiline
                        rows={4}
                        fullWidth
                        size="small"
                        placeholder="Paste your CSR text here..."
                        helperText="Enter the Certificate Signing Request text"
                        disabled={isReadingFile}
                    />

                    <ECPTypography variant="body2" color="text.secondary" align="center">
                        OR
                    </ECPTypography>

                    <ECPBox display="flex" flexDirection="column" gap={1}>
                        <ECPButton
                            label="Upload CSR File"
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Upload" />}
                            fullWidth
                            disabled={isReadingFile}
                            onClick={() => {
                                const input = document.getElementById('csr-file-upload-input');
                                if (input) (input as HTMLInputElement).click();
                            }}
                        />

                        <input
                            id="csr-file-upload-input"
                            type="file"
                            accept=".pem,.csr,.txt,.crt"
                            onChange={handleFileUpload}
                            disabled={isReadingFile}
                            style={{ display: 'none' }}
                        />

                        {isReadingFile && (
                            <ECPTypography variant="caption" color="text.secondary">
                                Reading file content...
                            </ECPTypography>
                        )}

                        {signCertificateData.fileName && !isReadingFile && (
                            <ECPTypography variant="caption" color="text.secondary">
                                Selected file: {signCertificateData.fileName}
                            </ECPTypography>
                        )}

                        <ECPTypography variant="caption" color="text.secondary">
                            Accepted formats: .pem, .csr, .txt, .crt (max 10KB).
                            CSR content will be automatically extracted and displayed above.
                        </ECPTypography>
                    </ECPBox>
                </ECPBox>
            }
            actions={
                <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
                    <ECPButton
                        onClick={handleCloseDialog}
                        sx={{
                            width:"auto",
                            // backgroundColor: 'white',
                            // color: '#003560',
                            // fontWeight: '500',
                            // fontSize: '0.8rem',
                            // padding: '4px 10px',
                        }}
                        label="Cancel"
                        variant="outlined"
                        disabled={signCertificateStatus === 'loading' || isReadingFile}
                    />
                    <ECPButton
                        label="Sign Certificate"
                        //color="primary"
                        onClick={handleConfirmSignCertificate}
                        sx={{
                            width:"auto",
                            // fontWeight: '500',
                            // fontSize: '0.8rem',
                            // padding: '4px 10px',
                            // backgroundColor: '#0081a7'
                        }}
                        disabled={signCertificateStatus === 'loading' || isReadingFile || (!signCertificateData.csr && !signCertificateData.file)}
                        loading={signCertificateStatus === 'loading'}
                    />
                </ECPBox>
            }
        />
    );

    // if (status === 'failed') return <div>Error: {clusterError}</div>;

    return (
        <>
            <ECPGrid size={12}>
                <ECPBreadcrumb
                    pathname='/Container-Infra/clusters'
                    onNavigate={(path: any) => navigate(path)}
                />
                <ECPDivider variant="fullWidth" />
            </ECPGrid>

            {alertMessage && (
                <ECPGrid size={5}>
                    <ECPAlert
                        severity={alertSeverity}
                        message={alertMessage}
                        
                        onClose={() => setAlertMessage("")}
                    />
                </ECPGrid>
            )}

            <ECPGrid size={12}>
                <ECPMiniDashboard
                    titleTranslationKey=""
                    title="Cluster Dashboard"
                    items={dashboardItems}
                    dashboardSize={isCreateCluster ? 11 : 9}
                    actions={dashboardActions}
                />
            </ECPGrid>

            <ECPGrid size={12}>
                {isClusterList &&
                    <ECPTableSearch
                        columns={columns.filter(col => col.id !== 'actionButton' && col.id !== 'select' && col.type !== 'actionButton')}
                        data={rows}
                        label='Columns'
                        allowEmpty={false}
                        onFilter={getSearchDetail}
                        isAPISearch={false}
                    />}
            </ECPGrid>

            <ECPGrid size={12}>
                <ECPBackdrop open={loadingStatus} />
                {isClusterList &&
                    <ECPTable
                        columns={columns}
                        rows={rows}
                        expandableFields={expandableFields}
                        expandedDetails={(() => {
                            if (detailsStatus === 'succeeded' && expandedRowDetails && expandedRowId) {
                                const formatValue = (value: any): string => {
                                    if (value === "-") return "None";
                                    if (value === null || value === undefined) return "-";
                                    return String(value);
                                };

                                return {
                                    [expandedRowId]: {
                                        data: [{
                                            cluster_template_id: formatValue(expandedRowDetails?.data?.cluster_template?.id),
                                            api_address: formatValue(expandedRowDetails?.data?.nodes?.api_address),
                                            master_addresses: formatValue(expandedRowDetails?.data?.nodes?.master_addresses),
                                            node_addresses: formatValue(expandedRowDetails?.data?.nodes?.node_addresses)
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
                        showDeleteButton={false}
                        showActionButton={true}
                        showExpandableRow={isDetail}
                        doRefresh={doRefresh}
                        doDelete={doDelete}
                        doClickCellLink={doClickCellLink}
                        showCheckBox={false}
                        actionType="action"
                        rowBtnLabel="ACTION"
                        doPaginationAndSorting={handleSortingAndPagination}
                        pageNumber={pageNumber}
                        perPage={rowsPerPage}
                        totalItem={rows.length}
                        pageSize={Utils?.constants?.pageSize}
                        showPagination={true}
                        rowsPerPageOptions={[10, 25, 50, 100]}
                    />
                }
            </ECPGrid>

            {renderDeleteDialog()}
            {renderBulkDeleteDialog()}
            {renderUpgradeDialog()}
            {renderResizeDialog()}
            {renderSignCertificateDialog()}
        </>
    )
});

export default ClusterList;