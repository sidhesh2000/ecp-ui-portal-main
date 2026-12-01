// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck


import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef, useCallback } from 'react'; // Added useRef
import './group-snapshot.scss';
import { store } from 'ecp-store/store';
import {
    ECPBox,
    ECPBreadcrumb,
    ECPTable,
    ECPTableSearch,
    ECPGrid,
    ECPBackdrop,
    ECPDivider,
    ECPAlert,
    ECPDialog,
    ECPTypography,
    ECPButton,
    ECPSplitButtonV2,
    ECPMuiIcon
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
    fetchGroupSnapshotList,
    // resetGroupSnapshotList,
    deleteGroupSnapshot,
    resetDeleteGroupSnapshot,
    resetGroupSnapshotDetails
} from "../../slices/group-snapshot-slice";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import CreateGroupSnapshotDialog from './create-group-snapshot-dialog';

export default function GroupSnapshots() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const timeoutRef = useRef<NodeJS.Timeout | null>(null); // Ref to store timeout ID

    type RootState = ReturnType<typeof store.getState>;

    const groupSnapshotListData = useSelector((state: RootState) =>
        state.groupSnapshotReducer.items?.data);

    const groupSnapshotStatus = useSelector(
        (state: RootState) => state?.groupSnapshotReducer.status
    );
    const groupSnapshotError = useSelector((state: RootState) => state.groupSnapshotReducer.error);

    const deleteStatus = useSelector(
        (state: RootState) => state.groupSnapshotReducer.deleteStatus
    );
    const deleteError = useSelector(
        (state: RootState) => state.groupSnapshotReducer.deleteError
    );

    //permission-checklist
    const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
    const permissionList = volumePermissionList ? volumePermissionList : userPermissionData;

    const isGroupSnapshotList = permissionList?.allowed_rules_grouped?.group?.includes("get_all_group_snapshots");
    const isGroupSnapshotDetails = permissionList?.allowed_rules_grouped?.group?.includes("get_group_snapshot");
    const isVolumeGroupCreate = permissionList?.allowed_rules_grouped?.group?.includes("create");
    const isGroupSnapshotDelete = permissionList?.allowed_rules_grouped?.group?.includes("delete_group_snapshot");

    const isEcpSplitBtnEnable = isVolumeGroupCreate || isGroupSnapshotDelete;

    const [tableRows, setTableRows] = useState<any[]>([]);
    const [allTableData, setAllTableData] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [filteredData, setFilteredData] = useState<any[]>([]);
    const [activeFilters, setActiveFilters] = useState([]);

    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    // Delete state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedSnapshot, setSelectedSnapshot] = useState<any>(null);

    // Success message
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState(''); // Added separate error state

    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotName'),
            isLink: isGroupSnapshotDetails,
            link: '/storage/alpha-block-storage/group-snapshot/details'
        },
        {
            id: 'description',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotDesc'),
        },
        {
            id: 'status',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotStatus'),
        },
        {
            id: 'group',
            type: 'text',
            disablePadding: false,
            label: 'Volume Group',
            // label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotGroupSnapName'),
            isLink: true,
        },
        ...(isEcpSplitBtnEnable ? [{
            id: "actionButton",
            label: "Action",
            type: "actionButton",
            isLink: false,
            disablePadding: false,
            textalign: "center",
        }] : [])
    ];

    const actionSelectType = (rowData: any) => isGroupSnapshotDelete ? [
        {
            id: "action2",
            label: "Delete Snapshot",
            isDisabled: false,
            itemListColor: "#d32f2f",
            icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
            onClick: () => handleAction("action2", rowData),
        }
    ] : [];
    type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
    const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: null,
    });

    // const showAlert = useCallback(
    //     (message: string, type: AlertType) => {
    //         setAlert({ message, type });
    //     }, []);

    
    useEffect(() => {
        if (groupSnapshotStatus === "idle" && isGroupSnapshotList) {
            dispatch(fetchGroupSnapshotList({ refresh: false }));
        } else if (groupSnapshotStatus === "succeeded" && groupSnapshotListData) {
            const formattedRows = groupSnapshotListData?.map((item: any) => ({
                id: item?.id,
                name: item?.name,
                description: item?.description || '-',
                status: item?.status,
                // group: item?.group || '-',
                group: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <ECPTypography
                            variant="body2"
                            sx={{
                                cursor: "pointer",
                                userSelect: "text",
                                WebkitUserSelect: "text",
                                MozUserSelect: "text",
                                msUserSelect: "text"
                            }}
                            onClick={() => {
                                // Check if text is selected - if so, don't navigate
                                const selection = window.getSelection();
                                if (selection && selection.toString().length > 0) {
                                    return;
                                }
                                navigate(`/storage/alpha-block-storage/volume-groups/details/${item?.group_id}`, {
                                    state: { volumeName: item?.group },
                                });

                            }}
                        >
                            {item?.group || '-'}
                        </ECPTypography>
                    </div>
                ),
                actionButton: (
                    <ECPSplitButtonV2
                        label="CREATE GROUP"
                        actions={actionSelectType(item)}
                        onMainBtnClick={() => handleAction("create_group", item)}
                        mainBtnDisabled={!isVolumeGroupCreate}
                        moreActionDisabled={!isGroupSnapshotDelete}
                        disabled={!isEcpSplitBtnEnable}
                    />
                ),
            }));

            const start = (pageNumber - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            setAllTableData(formattedRows)
            setTableRows(formattedRows?.slice(start, end));
        } else if (groupSnapshotStatus === "failed") {
            const errMsg = typeof error === 'string'
                ? groupSnapshotError
                : groupSnapshotError?.details || groupSnapshotError?.message || groupSnapshotError?.error ||
                (typeof groupSnapshotError?.data === 'string' ? groupSnapshotError.data : 'Something went wrong');
            setErrorMessage(errMsg?.details);
            // dispatch(resetGroupSnapshotList());
        }

    }, [groupSnapshotStatus, groupSnapshotListData, dispatch])

    useEffect(() => {
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        setTableRows(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage]);

    // Function to clear messages after timeout
    const clearMessages = () => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    };

    useEffect(() => {
        dispatch(resetGroupSnapshotDetails());
    }, [])

    // Function to set message with auto-clear
    const setMessageWithTimeout = (type: 'success' | 'error', message: string) => {
        clearMessages(); // Clear any existing timeout

        if (type === 'success') {
            setSuccessMessage(message);
            setErrorMessage('');
        } else {
            setErrorMessage(message);
            setSuccessMessage('');
        }

        // Set timeout to clear messages after 10 seconds (10000 milliseconds)
        timeoutRef.current = setTimeout(() => {
            setSuccessMessage('');
            setErrorMessage('');
            timeoutRef.current = null;
        }, 10000);
    };

    const getComputeItem = (rowInfo: any) => {
        console.log("ComputeItemDetails", rowInfo)
    }

    const doClickCellLink = (rowInfo: any, columnInfo: any) => {
        if (!columnInfo.isLink || !columnInfo.link) return;
        navigate(`${columnInfo.link}/${rowInfo?.id}`, { state: { snapshotId: rowInfo?.id } })
    };

    useEffect(() => {
        return () => {
            // dispatch(resetGroupSnapshotList());
            clearMessages(); // Clear timeout on component unmount
        };
    }, [dispatch]);

    const doRefresh = () => {
        dispatch(fetchGroupSnapshotList({ refresh: true }));
    }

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
            setTableRows(paginated);
            return setAllTableData(sorted);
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
    }

    useEffect(() => {
        const filtered = applyClientSideFilters(allTableData, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setTableRows(paginated);
    }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

    const handleAction = (actionId: string, rowData?: any) => {
        switch (actionId) {
            case "create_group":
                setSelectedSnapshot(rowData);
                setCreateDialogOpen(true);
                break;
            case "action2":
                setSelectedSnapshot(rowData);
                setDeleteDialogOpen(true);
                break;
            default:
                console.log("Unknown action triggered:", actionId);
        }
    };

    // Dialog handlers
    const handleCreateGroupClick = (rowInfo?: any) => {
        setSelectedSnapshot(rowInfo);
        setCreateDialogOpen(true);
    };

    const handleDeleteSnapshotClick = (rowInfo: any) => {
        setSelectedSnapshot(rowInfo);
        setDeleteDialogOpen(true);
    };

    const handleDialogClose = () => {
        setCreateDialogOpen(false);
        setSelectedSnapshot(null);
    };

    const handleCreateSuccess = () => {
        setMessageWithTimeout('success', 'Group created successfully from snapshot!');
        // Refresh the table data after successful creation
        dispatch(fetchGroupSnapshotList({ refresh: true }));
        handleDialogClose();
    };

    const handleDeleteSnapshot = async () => {
        if (!selectedSnapshot) return;

        try {
            await dispatch(deleteGroupSnapshot({
                group_snapshot_id: selectedSnapshot.id
            })).unwrap();

            setMessageWithTimeout('success', `Snapshot "${selectedSnapshot.name}" deleted successfully!`);
            setDeleteDialogOpen(false);
            setSelectedSnapshot(null);

            // Refresh the list
            setTimeout(() => {
                dispatch(fetchGroupSnapshotList({ refresh: true }));
            }, 1000);

        } catch (error) {
            console.error('Failed to delete snapshot:', error);
            setMessageWithTimeout('error', `Delete failed: ${String(error)}`);
        }
    };

    const handleDeleteDialogClose = () => {
        setDeleteDialogOpen(false);
        setSelectedSnapshot(null);
        dispatch(resetDeleteGroupSnapshot());
    };

    // Clear messages when component unmounts
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    // Get available groups for the dialog (you might need to fetch this from an API)
    const availableGroups = groupSnapshotListData?.map((snapshot: any) => ({
        id: snapshot.id,
        name: snapshot.name
    })) || [];

    // if (groupSnapshotStatus === 'failed') return <div>Error: {groupSnapshotError}</div>;

    return (
        <ECPBox className="group-snapshot-listing-container">
            <ECPGrid size={12}>
                <div style={{ backgroundColor: "white" }}>
                    <ECPBreadcrumb
                        pathname='/storage/alpha-block-storage/Group Snapshot'
                        onNavigate={(path: any) => navigate(path)} />
                </div>
            </ECPGrid>
            <ECPDivider variant="fullWidth" />
            <ECPBackdrop open={groupSnapshotStatus === 'loading'} />

            {/* Success and Error Messages */}
            {successMessage && (
                <ECPGrid size={5}>
                    <ECPAlert
                        severity="success"
                        message={successMessage}
                    />
                </ECPGrid>
            )}

            {errorMessage && (
                <ECPGrid size={5}>
                    <ECPAlert
                        severity="error"
                        message={errorMessage}
                    />
                </ECPGrid>
            )}

            <ECPGrid size={12} style={{ marginTop: "16px" }}>
                {isGroupSnapshotList &&
                    <ECPTableSearch
                        columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' &&
                            col.type !== 'action' && col.id !== 'actionButton')}
                        data={tableRows}
                        label='Columns'
                        allowEmpty={false}
                        onFilter={getSearchDetail}
                    />
                }
            </ECPGrid>

            <ECPGrid size={12} style={{ marginTop: "1%" }}>
                {isGroupSnapshotList &&
                    <ECPTable
                        columns={columns}
                        rows={tableRows}
                        showRefreshButton
                        showActionButton={true}
                        showCheckBox={false}
                        doRefresh={doRefresh}
                        showDeleteButton={false}
                        // deleteButtonLabel="DELETE SNAPSHOT"
                        getRowData={getComputeItem}
                        doClickCellLink={isGroupSnapshotDetails ? doClickCellLink : undefined}
                        doPaginationAndSorting={handleSortingAndPagination}
                        pageNumber={pageNumber}
                        perPage={rowsPerPage}
                        totalItem={filteredData?.length > 0 ? filteredData?.length : groupSnapshotListData?.length}
                        pageSize={Utils?.constants?.pageSize}
                    />
                }
            </ECPGrid>

            {/* Create Group Snapshot Dialog */}
            {createDialogOpen && (
                <CreateGroupSnapshotDialog
                    open={createDialogOpen}
                    onClose={handleDialogClose}
                    onSuccess={handleCreateSuccess}
                    snapshotId={selectedSnapshot?.id}
                    snapshotName={selectedSnapshot?.name}
                    availableGroups={availableGroups}
                />
            )}

            {/* Delete Confirmation Dialog */}
            {deleteDialogOpen && (
                <ECPBox>
                    <ECPBackdrop open={deleteStatus === 'loading'} />
                    <ECPDialog
                        open={deleteDialogOpen}
                        onClose={handleDeleteDialogClose}
                        title="Delete Snapshot"
                        sx={{
                            '& .MuiPaper-root': {
                                width: '500px',
                                maxWidth: '90vw',
                                borderRadius: '8px',
                            },
                        }}
                        body={
                            <>
                                <ECPBox >
                                    {deleteStatus === 'loading' ? (
                                        <ECPBackdrop />
                                    ) : deleteError ? (
                                        <ECPAlert severity="error" sx={{ mb: 2 }}>
                                            {String(deleteError)}
                                        </ECPAlert>
                                    ) : (
                                        <>
                                            <ECPTypography sx={{ fontSize: "1rem", mb: 2 }}>
                                                Are you sure you want to delete the snapshot "{selectedSnapshot?.name}"?
                                            </ECPTypography>
                                            <ECPTypography sx={{ fontSize: "0.875rem", color: "#666" }}>
                                                This action cannot be undone. All data in this snapshot will be permanently deleted.
                                            </ECPTypography>
                                        </>
                                    )}
                                </ECPBox>
                            </>
                        }
                        actions={
                            <>
                                <ECPButton
                                    onClick={handleDeleteDialogClose}
                                    className="cancel-button"
                                    sx={{
                                        width:"auto",
                                        backgroundColor: "white !important",
                                        color: "#003560",
                                        fontWeight: 500,
                                        fontSize: "0.8rem",
                                        padding: "0.4rem 1rem",
                                        border: '1px solid #003560',
                                        '&:hover': {
                                            backgroundColor: '#f5f5f5 !important',
                                            borderColor: '#002244',
                                        },
                                    }}
                                    label="CANCEL"
                                    variant="outlined"
                                    disabled={deleteStatus === 'loading'}
                                />

                                <ECPButton
                                    label={deleteStatus === 'loading' ? "DELETING..." : "DELETE"}
                                    onClick={handleDeleteSnapshot}
                                    disabled={deleteStatus === 'loading'}
                                    sx={{
                                        width:"auto",
                                        background: deleteStatus === 'loading' ? '#6c757d' : '#d32f2f',
                                        color: "#fff",
                                        fontWeight: 600,
                                        fontSize: "0.8rem",
                                        padding: "0.4rem 1rem",
                                        '&:hover': {
                                            background: deleteStatus === 'loading' ? '#6c757d' : '#c62828',
                                        },
                                        '&:disabled': {
                                            background: '#e0e0e0',
                                            color: '#9e9e9e',
                                        },
                                    }}
                                />
                            </>
                        }
                    />
                </ECPBox>
            )}
        </ECPBox>
    );
}