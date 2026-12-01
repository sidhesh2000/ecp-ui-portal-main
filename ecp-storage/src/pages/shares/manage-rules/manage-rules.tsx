import {
    ECPTableSearch,
    ECPBreadcrumb,
    ECPDivider,
    ECPGrid,
    ECPAccordian,
    ECPTable,
    ECPBackdrop,
    ECPAlert,
    ConfirmDeleteModalModal,
    TypeDeleteModal,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AddManageRulesForm from "../add-manage-rules-form/add-manage-rules-form";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import {
    addRules, fetchShareRules, deleteRule,
    resetAddRulesStatus, resetDeleteRulesStatus
} from "../../../slices/shares-action-slice";

export interface RuleDataType {
    access_type: string;
    access_level: string;
    access_to: string;
}

const ManageRules = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { id: shareId } = useParams<{ id: string }>();
    const location = useLocation();
    const isDisable = location?.state?.isDisable || false;
    type RootState = ReturnType<typeof store.getState>;
    const storeData = useSelector((state: RootState) => state.sharesActionReducer);
    const rulesData = storeData?.rulesItems;

    const [rows, updateRows] = useState<RuleDataType[]>([]);
    const [loadingOperation, setLoadingOperation] = useState('');
    const [allTableData, setAllTableData] = useState<RuleDataType[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [expand, setExpand] = useState(false);

    // Modal state variables like volume-snapshots
    const [openModal, setOpenModal] = useState<boolean>(false);
    const [dialogType, setDialogType] = useState<string>("");
    const [deleteType, setDeleteType] = useState<string>("");
    const [selectedShareData, setSelectedShareData] = useState<any>(null);


    const [shareData, setShareData] = useState(
        {
            access_type: '',
            access_level: '',
            access_to: '',
        });

    type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
    const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: null,
    });

    // Show success/error Status notification alert like volume-snapshots
    const showAlert = useCallback(
        (message: string, type: AlertType) => {
            setAlert({ message, type });
        },
        [alert]
    );

    // Modal handlers like volume-snapshots  
    const handleDialogeModalOpen = (type: string) => {
        if (!type) return;
        setDialogType(type);
        setOpenModal(true);
        if (type === "singleDelete") {
            setDeleteType("delete_type");
        }
    };

    const handleDialogeModalClose = () => {
        setOpenModal(false);
        setSelectedShareData(null);
    };

    // Loading status calculation like volume-snapshots
    const loadingStatus = storeData?.rulesStatus === 'loading' ||
        storeData?.addRulesStatus === 'loading' ||
        storeData?.deleteRuleStatus === 'loading' ||
        loadingOperation !== '';

    // Auto-clear alert after 5 seconds like volume-snapshots
     useEffect(() => {
   let timer: ReturnType<typeof setTimeout>;
   if (!loadingStatus && alert.message) {
     if (alert.type === "success") {
       timer = setTimeout(() => {
         setAlert({ message: "", type: null });
       }, 5000);
     } else if (alert.type === "error") {
       timer = setTimeout(() => {
         setAlert({ message: "", type: null });
       }, 60000);
     }
   }
   return () => {
     if (timer) {
       clearTimeout(timer);
     }
   };
 }, [loadingStatus, alert.message]);

    const columns: any[] = [
        {
            id: "access_type",
            type: "text",
            disablePadding: false,
            label: "Access Type",
        },
        {
            id: "access_to",
            type: "text",
            disablePadding: false,
            label: "Access To",
        },
        {
            id: "access_level",
            type: "text",
            disablePadding: false,
            label: "Access Level",
        },

        {
            id: "status",
            type: "text",
            disablePadding: false,
            label: "Status",
        },
        {
            id: "access_key",
            type: "text",
            disablePadding: false,
            label: "Access Key",
        },
        {
            id: "created_at",
            type: "text",
            disablePadding: false,
            label: "Created At",
        },
        {
            id: "updated_at",
            type: "text",
            disablePadding: false,
            label: "Updated At",
        },
        {
            id: "action",
            label: "Action",
            type: "action",
            isLink: false,
            disablePadding: true,
            textalign: "center",
            isDeleteButton: true
        },

    ];


    useEffect(() => {
        if (shareId && storeData?.rulesStatus === "idle")
            dispatch(fetchShareRules(shareId));
    }, [storeData?.rulesStatus, shareId]);


    useEffect(() => {
        if (storeData?.rulesStatus === "succeeded" && shareId) {
            const formattedRows: RuleDataType[] = rulesData?.data?.map((item: any) => {
                return {
                    id: item?.rule_id || item?.id,
                    rule_id: item?.rule_id || item?.id,
                    access_type: item?.access_type || '-',
                    access_to: item?.access_to || '-',
                    access_level: item?.access_level || '-',
                    status: item?.state || item?.status || 'active',
                    access_key: item?.access_key || '-',
                    created_at: item?.created_at || '-',
                    updated_at: item?.updated_at || '-',
                };
            });

            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage);

            setAllTableData(formattedRows);
            updateRows(formattedRows?.slice(start, end));
        } else {
            // Handle empty state
            setAllTableData([]);
            updateRows([]);
        }
    }, [rulesData, pageNumber, rowsPerPage, storeData?.rulesStatus]);

    useEffect(() => {
        const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
        const end = start + rowsPerPage;
        updateRows(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage]);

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
            if (orderBy === 'metadata') {
                orderBy = 'metadataForSorting';
            }
            const sorted = sortTableData(allTableData, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            updateRows(paginated);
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
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        updateRows(paginated);
    }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

    const doRefresh = () => {
        if (shareId)
            dispatch(fetchShareRules(shareId));
    };

    const handleCancel = () => {
        setShareData({
            access_type: '',
            access_level: '',
            access_to: '',
        });
        setExpand(false);
    }
    const handleHelp = () => {
        console.log('Help')
    }

    useEffect(() => {
        if (storeData?.addRulesStatus === 'succeeded' && shareId) {
            setLoadingOperation('');
            dispatch(fetchShareRules(shareId));
            setTimeout(() => {
                showAlert(storeData?.addRulesItems?.status?.message || 'Rules created successfully', "success");
            }, 2000);
            handleCancel();
            dispatch(resetAddRulesStatus());
        } else if (storeData?.addRulesStatus === 'failed') {
            setLoadingOperation('');
            showAlert(storeData?.addRulesError?.error?.details || 'Failed to create rules', "error");
            setTimeout(() => {
                dispatch(resetAddRulesStatus());
            }, 2000);
        }
    }, [storeData?.addRulesStatus])



    useEffect(() => {
        if (storeData?.deleteRuleStatus === 'succeeded' && shareId) {
            setLoadingOperation('');
            dispatch(fetchShareRules(shareId));
            dispatch(resetDeleteRulesStatus());
        } else if (storeData?.deleteRuleStatus === 'failed') {
            setLoadingOperation('');
            showAlert(storeData?.deleteRuleError?.error?.details || 'Failed to delete rule', "error");
            setTimeout(() => {
                dispatch(resetDeleteRulesStatus());
            }, 2000);
        }
    }, [storeData?.deleteRuleStatus])

    const handleCreate = () => {
        const obj = {
            ...shareData,
        };
        setLoadingOperation('Working...');
        dispatch(addRules({ shareId: shareId as string, rulesData: obj }));
        try {
            // API call success will be handled by useEffect
        }
        catch (err) {
            const errorMessage = "Invalid request.";
            showAlert(storeData?.addRulesItems?.message || errorMessage, 'error');
        }
    }


    //single delete
    const handleSingleDelete = async () => {
        if (!selectedShareData || !shareId) return;
        try {
            if (selectedShareData) {
                const res = await dispatch(deleteRule({ shareId, ruleId: selectedShareData?.rule_id || selectedShareData?.id })).unwrap();
                showAlert(`${res?.status?.message || 'deleted successfully'}`, "success");
            }
        } catch (err: any) {
            showAlert(
                err?.status?.code
                    ? `${err?.status?.code} : ${err?.error?.details}`
                    : "Unable to delete rule",
                "error"
            );
        } finally {
            handleDialogeModalClose();
            setSelectedShareData(null);
        }
    };





    //single row delete handler (for individual delete buttons)
    const doRowAction = (rowData: any) => {
        setSelectedShareData(rowData);
        handleDialogeModalOpen("singleDelete");
    };

    //scroll to top 
    useEffect(() => {
        if (!loadingStatus) {
            window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"))
        }
    }, [loadingStatus]);

    // if (storeData?.rulesStatus === "failed") return <div>Error: {storeData?.error}</div>;


    return (
        <>
            <ECPGrid size={12}>
                <ECPBreadcrumb
                    pathname="/storage/alpha-file-storage/shares/manage rules"
                    onNavigate={(path: any) => navigate(path)}
                />
                <ECPDivider variant="fullWidth" />
            </ECPGrid>

            {alert?.message && (
                <ECPGrid size={5}>
                    <ECPAlert
                        severity={alert?.type || "info"}
                        message={alert?.message}
                        showCloseButton={false}
                    />
                </ECPGrid>
            )}

            <ECPGrid size={12}>
                <ECPAccordian
                    title={"Add Rules"}
                    leftIcon="add"
                    expanded={expand ?? false}
                    handleExpand={() => setExpand && setExpand((prev: boolean) => !prev)}
                >
                    <AddManageRulesForm
                        mode="create"
                        // expanded={expand ?? false}
                        onCancel={() => { handleCancel() }}
                        onHelp={() => { handleHelp() }}
                        shareData={shareData}
                        setShareData={setShareData}
                        onCreate={handleCreate}
                        isDisable={isDisable}
                    />
                </ECPAccordian>
            </ECPGrid>

            <ECPGrid size={12}>
                <ECPTableSearch
                    columns={columns.filter(
                        (col) =>
                            col.id !== "action" &&
                            col.id !== "select" &&
                            col.type !== "action" &&
                            col.id !== 'metadata'
                    )}
                    data={rows}
                    label="Columns"
                    allowEmpty={false}
                    onFilter={getSearchDetail}
                />
            </ECPGrid>

            <ECPGrid size={12}>
                <ECPBackdrop
                    statusText={loadingOperation || 'Loading...'}
                    open={loadingStatus}
                />
                <ECPTable
                    columns={columns}
                    rows={rows}
                    showRefreshButton={!isDisable}
                    showActionButton={false}
                    showCheckBox={false}
                    actionType="delete"
                    showRowDeleteButton={!isDisable}
                    rowBtnLabel="DELETE"
                    doRefresh={isDisable ? undefined : doRefresh}
                    doRowAction={doRowAction}
                    doPaginationAndSorting={handleSortingAndPagination}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : rulesData?.length || 0}
                    pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}
                />
            </ECPGrid>

            {/* delete modal for single delete only */}
            <TypeDeleteModal
                isOpen={
                    dialogType === "singleDelete" &&
                    deleteType === "delete_type" &&
                    openModal
                }
                deleteItem={selectedShareData?.name || selectedShareData?.access_type}
                handleModalClose={handleDialogeModalClose}
                handleModalOpen={setDeleteType}
            />
            <ConfirmDeleteModalModal
                isOpen={
                    dialogType === "singleDelete" &&
                    deleteType === "delete_confirm" &&
                    openModal
                }
                handleDelete={handleSingleDelete}
                handleModalClose={handleDialogeModalClose}
            />
        </>
    );
});

export default ManageRules;
