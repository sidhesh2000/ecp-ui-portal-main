import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { store } from "ecp-store/store";
import {
  ECPBreadcrumb,
  ECPTable,
  ECPBackdrop,
  ECPTableSearch,
  ECPDivider,
  ECPGrid,
  ECPButton,
  ECPTypography,
  ECPDialog,
  ECPTextField,
  ECPSplitButtonV2,
  ECPMuiIcon,
  ECPAlert,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchShareSnapshotList,
  detailsShareSnapshot,
} from "../../../slices/share-snapshot-list";
import {
  editShareSnapshot,
  deleteShareSnapshot,
  deleteShareSnapshotBulk,
  resetShareSnapshotBulkDelete,
  resetEditShareSnapshot,
  resetDeleteShareSnapshot,
} from "../../../slices/share-snapshot-actions-slice";
import "./share-snapshot.scss";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";

type RootState = ReturnType<typeof store.getState>;

export default function ShareSnapshotListing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const shareSnapshotList = useSelector(
    (state: RootState) => state.shareSnapshotReducer.items?.data
  );
  const expandedRowDetails = useSelector((state: RootState) => {
    const details = state.shareSnapshotReducer.details;
    // Return the core data from the details
    return details.core?.core || null;
  });

  const shareSnapshotListStatus = useSelector(
    (state: RootState) => state?.shareSnapshotReducer.status
  );

  const [keyRows, setKeyRows] = useState<any[]>([]);
  //Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [selectedRow, setSelectedRow] = useState<any>(null);

  // const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<any>(null);
  const [deleteConfirmationDialog, setDeleteConfirmationDialog] =
    useState(false);
  const [finalDeleteDialog, setFinalDeleteDialog] = useState(false);
  const [deleteInputValue, setDeleteInputValue] = useState("");

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [rowToEdit, setRowToEdit] = useState<any>(null);
  const [editSnapshotName, setEditSnapshotName] = useState("");
  const [editSnapshotDescription, setEditSnapshotDescription] = useState("");

  const [alert, setAlert] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "success" | "error" | "warning" | "info"
  >("info");

  // Bulk delete selectors
  const bulkDeleteStatus = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.bulkDeleteStatus || "idle"
  );

  const bulkDeleteStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.bulkDeletedItems?.status?.message
  );
  const bulkDeleteError = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.bulkDeleteError?.error?.details ||
      null
  );

  // Edit operation selectors
  const editStatus = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.editStatus || "idle"
  );

  const editStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.editItems?.status?.message
  );
  const editError = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.editError?.error?.details || null
  );

  // Delete operation selectors
  const deleteStatus = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.deleteStatus || "idle"
  );

  const deleteStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.deleteItems?.status?.message
  );
  const deleteError = useSelector(
    (state: RootState) =>
      state?.shareSnapshotActionsReducer?.deleteError?.error?.details || null
  );

      const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
      const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
      const permissionList= manilaPermissionList ? manilaPermissionList : userPermissionData;
  
      const isCreateShare=permissionList?.allowed_rules_grouped?.share?.includes("create");
    
      const isExpandable=permissionList?.allowed_rules_grouped?.share_snapshot?.includes("get_snapshot");
      const isDeleteShareSnapshot= permissionList?.allowed_rules_grouped?.share_snapshot?.includes("force_delete");
      const isShareNetworkList=permissionList?.allowed_rules_grouped?.share_snapshot?.includes("get_all_snapshots");

        
      const isMainActionButton=permissionList?.allowed_rules_grouped?.share_snapshot?.includes("manage_snapshot"); 
      
      const isMoreOptionsEnabled =isDeleteShareSnapshot || isCreateShare;
      const isSplitBtnEnable= isMainActionButton || isMoreOptionsEnabled

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "size",
      type: "text",
      disablePadding: false,
      label: "Size",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "source",
      type: "text",
      isLink: true,
      disablePadding: false,
      label: "Source",
      link: "/storage/overview/details",
    },
    ...(isSplitBtnEnable ? [{
      id: "actionButton",
      type: "actionButton",
      disablePadding: false,
      label: "Actions",
    }]:[]),
  ];

  // Fields for expandable row details
  const fields: { label: string; value: string }[] = [
    { label: "ID", value: "id" },
    { label: "Created", value: "created_at" },
  ];

  const requestParam = {
    refresh: false,
  };

  //Fetch share snapshot list
  useEffect(() => {
    if (shareSnapshotListStatus === "idle") {
      dispatch(fetchShareSnapshotList(requestParam));
    } else if (shareSnapshotListStatus === "succeeded" && shareSnapshotList) {
      const formattedRows = shareSnapshotList?.map((item: any) => ({
        id: item?.id,
        name: item?.name,
        description: item?.description,
        size: item?.size,
        status: item?.status,
        source: item?.source_share,
        share_id: item?.share_id,
        actionButton: (
          <ECPSplitButtonV2
            label="EDIT SHARE SNAPSHOT"
            actions={getActionSelectType(item)}
            onMainBtnClick={() => handleSnapshotAction("edit", item)}
            mainBtnDisabled={!isMainActionButton}
            moreActionDisabled={!isMoreOptionsEnabled}
            disabled={!isSplitBtnEnable}
          />
        ),
      }));

      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage);

      setAllTableData(formattedRows);
      setKeyRows(formattedRows?.slice(start, end));
    }
  }, [
    shareSnapshotListStatus,
    shareSnapshotList,
    dispatch,
    pageNumber,
    rowsPerPage,
  ]);

  //Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    setKeyRows(allTableData?.slice(start, end));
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
      setKeyRows(paginated);
      return setAllTableData(sorted);
    }
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    let finalPath = columnInfo.link;

    //  Volume Snapshot Details page
    if (columnInfo.id === "source") {
      navigate(
        `/storage/alpha-file-storage/shares/details/${rowInfo?.share_id}`,
        {
          state: { name: rowInfo?.name },
        }
      );
      return;
    }

    // Default fallback
    navigate(`${finalPath}/${rowInfo?.id}`);
  };

  //Client search
  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    // Convert search data to filter format
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(), // Unique ID
      column: item.column,
      value: item.value,
    }));

    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setKeyRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // Common function to handle snapshot actions
  const handleSnapshotAction = (actionId: string, snapshotData?: any) => {
    console.log(`Snapshot action triggered: ${actionId}`, snapshotData);
    setSelectedRow(snapshotData);

    switch (actionId) {
      case "edit":
        setRowToEdit(snapshotData);
        console.log(rowToEdit, "rowToEdit");
        setEditSnapshotName(snapshotData?.name || "");
        setEditSnapshotDescription(snapshotData?.description || "");
        setEditDialogOpen(true);
        break;
      case "create_share":
        //Navigate to Shares with params to create with auto-Expand Accordion
        navigate(`/storage/alpha-file-storage/shares`, {
          state: {
            openCreateForm: true,
            sourceSnapshot: {
              id: snapshotData?.id,
              name: snapshotData?.name,
              share_id: snapshotData?.share_id,
              source: snapshotData?.source
            }
          },
        });
        break;
      case "delete_snapshot_share":
        setRowToDelete(snapshotData);
        setDeleteInputValue("");
        setDeleteConfirmationDialog(true);
        break;
      default:
        console.log("Unknown action triggered:", actionId);
    }
  };

  // Define menu actions for split button
  const getActionSelectType = (snapshotData: any) => [
    ...(isCreateShare ? [
    {
      id: "create_share",
      label: "Create Share",
      isDisabled: false,
      onClick: () => handleSnapshotAction("create_share", snapshotData),
    },]:[]
  ),
...(isDeleteShareSnapshot ? [ {
      id: "delete_snapshot_share",
      label: "Delete Snapshot Share",
      isDisabled: false,
      itemListColor: "#d32f2f",
      icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
      onClick: () =>
        handleSnapshotAction("delete_snapshot_share", snapshotData),
    },]:[]),   
  ];

  //Row expand to show details
  const handleRowExpand = async (rowId: string | number) => {
    const id = String(rowId);
    try {
      const resultAction = await dispatch(detailsShareSnapshot(id));

      if (detailsShareSnapshot.fulfilled.match(resultAction)) {
        // Successfully loaded details
        return;
      } else {
        console.log("Failed to load snapshot details.", "error");
      }
    } catch (err) {
      console.log("Unexpected error loading details.", "error");
    }
  };

  const doRefresh = () => {
    const requestParam = {
      refresh: true,
    };
    dispatch(fetchShareSnapshotList(requestParam));
  };

  //Delete row
  const DeleteShareSnapshot = async () => {
    if (!rowToDelete) return;

    const deleteObjectData = {
      snapshot_id: rowToDelete?.id,
    };

    dispatch(deleteShareSnapshot(deleteObjectData));
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(false);
    setDeleteInputValue("");
    setRowToDelete(null);
  };

  const handleCloseAllDeleteDialogs = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(false);
    setDeleteInputValue("");
    setRowToDelete(null);
  };

  const handleContinueDelete = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(true);
  };

  // Edit dialog functions
  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setRowToEdit(null);
    setEditSnapshotName("");
    setEditSnapshotDescription("");
  };

  const handleUpdateSnapshot = () => {
    const obj = {
      snapshot_id: selectedRow?.id,
      name: editSnapshotName,
      description: editSnapshotDescription,
    };

    dispatch(editShareSnapshot(obj));
    handleCloseEditDialog();
  };

  // Bulk delete state variables
  const [selectedShareSnapshots, setSelectedShareSnapshots] = useState<
    string[]
  >([]);
  const [openBulkDeleteConfirmation, setOpenBulkDeleteConfirmation] =
    useState(false);
  const [openFinalBulkDeleteConfirmation, setOpenFinalBulkDeleteConfirmation] =
    useState(false);
  const [hasBulkDeleteOperationStarted, setHasBulkDeleteOperationStarted] =
    useState(false);
  const [loadingOperation, setLoadingOperation] = useState<string>("");
  console.log(loadingOperation);
  const [bulkDeleteInputValue, setBulkDeleteInputValue] = useState("");

  // BULK Delete Api Call Status Handling
  useEffect(() => {
    if (bulkDeleteStatus === "succeeded" && hasBulkDeleteOperationStarted) {
      console.log(
        `${selectedShareSnapshots.length} share snapshot(s) deleted successfully`
      );
      setAlertSeverity("success");
      setAlert(true);
      setAlertMessage(
        bulkDeleteStatusMessage ?? `share snapshot(s) deleted successfully`
      );
      setTimeout(() => {
        setAlert(false);
        dispatch(resetShareSnapshotBulkDelete());
      }, 5000);
      setSelectedShareSnapshots([]);
      setLoadingOperation("");
      setHasBulkDeleteOperationStarted(false);
      doRefresh(); // Refresh the list
    } else if (bulkDeleteStatus === "failed" && hasBulkDeleteOperationStarted) {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(bulkDeleteError ?? `Failed to delete share snapshots`);
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetShareSnapshotBulkDelete());
      }, 5000);
      setLoadingOperation("");
      setHasBulkDeleteOperationStarted(false);
    }
  }, [
    bulkDeleteStatus,
    hasBulkDeleteOperationStarted,
    selectedShareSnapshots.length,
  ]);

  // Handle edit status changes
  useEffect(() => {
    if (editStatus === "succeeded") {
      setAlertSeverity("success");
      setAlert(true);
      setAlertMessage(editStatusMessage ?? "Share network edited successfully");
      setTimeout(() => {
        setAlert(false);
        dispatch(resetEditShareSnapshot());
      }, 5000);
      doRefresh(); // Refresh the list
      // You might want to show success notification here
    } else if (editStatus === "failed") {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(editError ?? `Failed to edit share network`);
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetEditShareSnapshot());
      }, 5000);

      // You might want to show error notification here
    }
  }, [editStatus, editError]);

  // Handle delete status changes
  useEffect(() => {
    if (deleteStatus === "succeeded") {
      // setAlertSeverity("success");
      // setAlert(true);
      setAlertMessage(
        deleteStatusMessage ?? "Share network deleted successfully"
      );
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetDeleteShareSnapshot());
      }, 5000);
      doRefresh(); // Refresh the list
    } else if (deleteStatus === "failed") {
      setAlertSeverity("error");
      // setAlert(true);
      setAlertMessage(deleteError ?? `Failed to delete share network`);
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetDeleteShareSnapshot());
      }, 5000);

      // You might want to show error notification here
    }
  }, [deleteStatus, deleteError]);

  const handleBulkDelete = (selectedIds: readonly number[]) => {
    if (!selectedIds || selectedIds.length === 0) {
      console.log("Please select at least one share snapshot to delete");
      return;
    }

    // Convert selected IDs to share snapshot IDs and store them
    const selectedShareSnapshotIds = selectedIds
      .map((id) => {
        const shareSnapshot = allTableData.find((sn: any) => sn.id === id);
        return shareSnapshot?.id;
      })
      .filter(Boolean);

    setSelectedShareSnapshots(selectedShareSnapshotIds);
    setOpenBulkDeleteConfirmation(true);
  };

  const handleBulkDeleteConfirmation = () => {
    setOpenBulkDeleteConfirmation(false);
    setOpenFinalBulkDeleteConfirmation(true);
  };

  const handleFinalBulkDelete = () => {
    setHasBulkDeleteOperationStarted(true); // Set flag before bulk delete operation
    setLoadingOperation("Working...");
    const payload = { shareSnapshotIds: selectedShareSnapshots };
    dispatch(deleteShareSnapshotBulk(payload));
    setOpenFinalBulkDeleteConfirmation(false);
    setBulkDeleteInputValue("");
  };

  const closeBulkDeleteDialogs = () => {
    setOpenBulkDeleteConfirmation(false);
    setOpenFinalBulkDeleteConfirmation(false);
    setBulkDeleteInputValue("");
  };
  return (
    <>
      {shareSnapshotListStatus === "loading" ||
      bulkDeleteStatus === "loading" ||
      editStatus === "loading" ||
      deleteStatus === "loading" ? (
        <ECPGrid size={12}>
          <ECPBackdrop
            statusText={
              shareSnapshotListStatus === "loading"
                ? "Loading"
                : bulkDeleteStatus === "loading"
                ? "Working"
                : editStatus === "loading"
                ? "Working"
                : deleteStatus === "loading"
                ? "Working"
                : "Loading"
            }
            open={
              shareSnapshotListStatus === "loading" ||
              bulkDeleteStatus === "loading" ||
              editStatus === "loading" ||
              deleteStatus === "loading"
                ? true
                : false
            }
          />
        </ECPGrid>
      ) : null}
      {/* Header */}
      <ECPGrid size={12}>
        <ECPGrid size={12}>
          <ECPBreadcrumb
            pathname="/storage/alpha-file-storage/share-snapshots"
            onNavigate={(path: any) => navigate(path)}
          />
          <ECPDivider variant="fullWidth" />
        </ECPGrid>

        {/* Alert */}
        {alert && (
          <ECPGrid size={6}>
            <ECPAlert style={{ marginTop: "16px" }}
              severity={alertSeverity}
              message={alertMessage}
            />
          </ECPGrid>
        )}

        {/* Table Search */}
        <ECPGrid size={12}>
             {isShareNetworkList && 
          <div style={{ marginTop: "1rem" }}>
            <ECPTableSearch
              columns={columns.filter(
                (col) =>
                  col.id !== "actionButton" &&
                  col.id !== "select" &&
                  col.type !== "actionButton"
              )}
              data={keyRows}
              label="Columns"
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          </div> }
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPBackdrop open={shareSnapshotListStatus === "loading"} />
          {isShareNetworkList && 
          <ECPTable
            columns={columns}
            rows={keyRows}
            expandableFields={fields}
            expandedDetails={expandedRowDetails}
            showDeleteButton={false}
            onRowExpand={handleRowExpand}
            showRefreshButton={true}
            showCheckBox={false}
            showExpandableRow={isExpandable}
            doRefresh={doRefresh}
            doDelete={handleBulkDelete}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={
              filteredData?.length > 0
                ? filteredData?.length
                : shareSnapshotList?.length
            }
            pageSize={Utils?.constants?.pageSize}
          />
          }
        </ECPGrid>
      </ECPGrid>

      {/* Confrimation Dialog for Delete */}
      <ECPDialog
        open={deleteConfirmationDialog}
        title="Delete Confirmation"
        className="ECP-dialog"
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
          <>
            <div className="delete-dialog-content">
              <ECPTypography className="delete-dialog-text">
                You are about to delete the <strong>"{rowToDelete?.name}"</strong>.
              </ECPTypography>
              <ECPTypography className="delete-dialog-text">This action is permanent and cannot be undone.</ECPTypography>
              <ECPTypography className="delete-dialog-text">
                To confirm deletion, type{" "}
                <ECPTypography component="span" color="error">DELETE</ECPTypography>{" "}
                 (case-sensitive) in the text box below.
              </ECPTypography>
            </div>

            <div className="delete-dialog-input">
              <ECPTextField
                variant="outlined"
                value={deleteInputValue}
                onChange={(e: any) => setDeleteInputValue(e.target.value)}
                placeholder="Type DELETE to confirm"
                className="delete-textfield"
                ishelpertext={false}
                sx={{
                  width: "100%",
                  "& .MuiInputBase-root": {
                    width: "100%",
                  },
                }}
              />
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseAllDeleteDialogs}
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
              label="CONTINUE"
              className="continue-button"
              onClick={handleContinueDelete}
              disabled={deleteInputValue !== "DELETE"}
              sx={{width:"auto"}}
            />
          </>
        }
      />

      <ECPDialog
        open={finalDeleteDialog}
        className="Delete-dialog"
        title="Final Delete Confirmation"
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
          <>
            <div className="final-delete-content">
              <ECPTypography className="delete-dialog-text">
                Are you sure you want to permanently delete this item ?
              </ECPTypography>

              <ECPTypography className="delete-dialog-text">
                This action cannot be undone.
              </ECPTypography>
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseAllDeleteDialogs}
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
              label="DELETE"
              onClick={DeleteShareSnapshot}
              className="delete-button"
              sx={{width:"auto"}}
            />
          </>
        }
      />

      {/* EDIT Share Snapshot Dialog */}
      <ECPDialog
        open={editDialogOpen}
        title="Update Share Snapshot"
        className="share-edit-dialog"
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
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1.8rem",
            }}
          >
            <ECPTypography className="edit-dialog-text">
              From Here You Can Modify Name and Description of Snapshot
            </ECPTypography>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
              }}
            >
              <ECPTextField
                variant="outlined"
                label="Snapshot Name"
                value={editSnapshotName}
                ishelpertext={true}
                onChange={(e: any) => setEditSnapshotName(e.target.value)}
                className="share-edit-textfield"
                sx={{
                  width: "100% !important",
                  height: "100% !important",
                  "& .MuiInputBase-root": {
                    width: "100% !important",
                    height: "100% !important",
                  },
                }}
              />
              <ECPTextField
                variant="outlined"
                label="Description"
                value={editSnapshotDescription}
                onChange={(e: any) =>
                  setEditSnapshotDescription(e.target.value)
                }
                multiline
                rows={3}
                className="share-edit-textfield"
                ishelpertext={false}
                sx={{
                  width: "100% !important",
                  height: "100% !important",
                  "& .MuiInputBase-root": {
                    width: "100% !important",
                    height: "100% !important",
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
              //className="cancel-button"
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
              //className="update-button"
              onClick={handleUpdateSnapshot}
              disabled={!editSnapshotName.trim()}
              sx={{
                width:"auto",
                background: "#0081a7",
              }}
            />
          </>
        }
      />

      {/* Bulk Delete Confirmation Dialogs */}
      <ECPDialog
        open={openBulkDeleteConfirmation}
        title="Bulk Delete Confirmation"
        className="sharesnapshot-bulk-delete-confirmation-dialog"
        body={
          <>
            <div className="sharesnapshot-delete-dialog-content">         
              <ECPTypography className="delete-dialog-text">
                   You are about to delete <strong> {selectedShareSnapshots?.length} </strong> share Snapshots.
              </ECPTypography>
               <ECPTypography className="delete-dialog-text">
                This action is permanent and cannot be undone.
              </ECPTypography>
              <ECPTypography className="delete-dialog-text">
                 To confirm deletion, type <strong className="danger-text">DELETE</strong> (case-sensitive) in the text box below.
              </ECPTypography>
            </div>
            <div className="delete-dialog-input">
              <ECPTextField
                className="dialog-text-field"
                variant="outlined"
                value={bulkDeleteInputValue}
                ishelpertext={false}
                onChange={(e: any) => setBulkDeleteInputValue(e.target.value)}
                placeholder="DELETE"
              />
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={closeBulkDeleteDialogs}
              className="cancel-button"
              label="CANCEL"
              variant="outlined"
              sx={{width:"auto"}}
            />
            <ECPButton
              label="CONTINUE"
              className={`continue-button ${
                bulkDeleteInputValue !== "DELETE" ? "disabled" : "enabled"
              }`}
              disabled={bulkDeleteInputValue !== "DELETE"}
              onClick={handleBulkDeleteConfirmation}
              sx={{width:"auto"}}
            />
          </>
        }
      />
      <ECPDialog
        open={openFinalBulkDeleteConfirmation}
        className="sharesnapshot-final-delete-dialog"
        title="Final Bulk Delete Confirmation"
        body={
          <>
            <div className="final-delete-dialog-content">
               <ECPTypography className="delete-dialog-text">
                      Are you sure you want to permanently delete <strong>{selectedShareSnapshots.length}</strong> selected share snapshot(s)?
                  </ECPTypography>
                  <ECPTypography className="delete-dialog-text">
                       This action cannot be undone later.
                  </ECPTypography>
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={closeBulkDeleteDialogs}
              className="final-cancel-button"
              label="CANCEL"
              variant="outlined"
              sx={{width:"auto"}}
            />
            <ECPButton
              label="DELETE"
              onClick={handleFinalBulkDelete}
              className="delete-button"
              sx={{width:"auto"}}
            />
          </>
        }
      />
    </>
  );
}
