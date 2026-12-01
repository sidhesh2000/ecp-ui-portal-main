
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from 'react';
import { store } from 'ecp-store/store';
import {
  ECPBreadcrumb, ECPTable, ECPBackdrop, ECPTableSearch, ECPDivider, ECPGrid, ECPAlert, ECPButton, ECPTypography, ECPDialog, ECPTextField, ECPSplitButtonV2, TypeDeleteModal, ConfirmDeleteModalModal,
  ECPMuiIcon
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import {
  fetchShareGroupSnapshotList,
  detailsShareGroupSnapshotList,
  singleDeleteShareGroupSnapshot,
  editShareGroupSnapshot,
  bulkDeleteShareGroupSnapshot
} from '../../../slices/share-group-snapshot-list';
import type { ModalType, ShareGroupSnapshotType } from "../Type/types";

type RootState = ReturnType<typeof store.getState>;

export default function ShareGroupSnapshotListing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  //Share Listing
  const shareGroupSnapshotListDetails = useSelector((state: RootState) => state.shareGroupSnapshotReducer?.items?.data);

  // Track which row is expanded
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Get Share details from Redux
  const detailsState = useSelector((state: RootState) => state.shareGroupSnapshotReducer?.details);

  // Format for ECPTable expandedDetails - proper structure
  const expandedRowDetails = useMemo(() => {

    if (!expandedRowId || !detailsState?.[expandedRowId]) {
      return {};
    }

    const detailData = detailsState[expandedRowId]?.data;

    if (!detailData) {
      return {};
    }

    // Format the API response for ECPTable
    const formattedData = {
      [expandedRowId]: {
        data: [{
          id: detailData.id || '-',
          name: detailData.name || '-',
          description: detailData.description || '-',
          status: detailData.status || '-',
          share_group_id: detailData.share_group_id || '-',
          share_group_name: detailData.share_group_name || '-',
          created_at: detailData.created_at || '-'
        }]
      }
    };

    return formattedData;
  }, [expandedRowId, detailsState]);


  const shareGroupSnapshotListStatus = useSelector(

    (state: RootState) => state?.shareGroupSnapshotReducer?.status
  );
  const singleDeleteStatus = useSelector(
    (state: RootState) => state?.shareGroupSnapshotReducer?.singleShareGroupSnapshotDeleteStatus
  );

  const bulkDeleteStatus = useSelector(
    (state: RootState) => state?.shareGroupSnapshotReducer?.bulkShareGroupSnapshotDeleteStatus
  );

  const editStatus = useSelector(
    (state: RootState) => state?.shareGroupSnapshotReducer?.editStatus
  );

  const [shareGroupSnapshotRows, setShareGroupSnapshotRows] = useState<any[]>([]);

  //Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data

  // Edit dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [rowToEdit, setRowToEdit] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');


  //To Delete handle logic
  const [selectedRowIdData, setSelectedRowIdData] = useState<ShareGroupSnapshotType | null>(null);
  const [bulkDelete, setBulkDelete] = useState<string[]>([]);

  //Modal logic
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

    const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
    const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
    const permissionList= manilaPermissionList ? manilaPermissionList : userPermissionData;

 
    const isExpandable=permissionList?.allowed_rules_grouped?.share_group_snapshot?.includes("get");
    const isShareGroupListsnapshot=permissionList?.allowed_rules_grouped?.share_group_snapshot?.includes("get_all");
    const isUpdateShareGroupsnapshot=permissionList?.allowed_rules_grouped?.share_group_snapshot?.includes("update");
    const isDeleteShareGroupsnapshot=permissionList?.allowed_rules_grouped?.share_group_snapshot?.includes("delete");
  
    const isMainActionButton=permissionList?.allowed_rules_grouped?.share_group?.includes("create");


    const isMoreOptionsEnabled = isUpdateShareGroupsnapshot || isDeleteShareGroupsnapshot;
    const isSplitBtnEnable= isMainActionButton || isMoreOptionsEnabled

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
      label: 'Name',
    },
    {
      id: 'description',
      type: 'text',
      disablePadding: false,
      label: 'Description',
    },
    {
      id: 'status',
      type: 'text',
      disablePadding: false,
      label: 'Status',
    },
    {
      id: 'source_share_group_id',
      type: 'text',
      disablePadding: false,
      label: 'Share Group',
      isLink: true,
      link: '/storage/alpha-file-storage/share-group'
    },
    {
      id: 'created_at',
      type: 'text',
      disablePadding: false,
      label: 'Created At',
    },
     ...(isSplitBtnEnable ? [{
    
      id: "actionButton",
      type: "actionButton",
      disablePadding: false,
      label: "Actions",
    }]:[]),
  ];

  const fields: { label: string; value: string }[] = [
    { label: 'ID', value: 'id' },
    { label: 'Name', value: 'name' },
    { label: 'Description', value: 'description' },
    { label: 'Status', value: 'status' },
    { label: 'Share Group ID', value: 'share_group_id' },
    { label: 'Share Group Name', value: 'share_group_name' },
    { label: 'Created At', value: 'created_at' },
  ];

  const requestParam = {
    refresh: true
  }

  //Fetch share group snapshot list
  useEffect(() => {
    if (shareGroupSnapshotListStatus === "idle") {
      dispatch(fetchShareGroupSnapshotList(requestParam));
    } else if (shareGroupSnapshotListStatus === "succeeded" && shareGroupSnapshotListDetails &&  isShareGroupListsnapshot ) {
      const formattedRows = shareGroupSnapshotListDetails?.map((item: any) => ({
        id: String(item.id),
        name: item?.name || '-',
        description: item?.description || '-',
        status: item?.status,
        share_group_name: item?.share_group_name || '-',
        source_share_group_id: item?.source_share_group_id,
        created_at: item?.created_at,
        actionButton: (
          <ECPSplitButtonV2
            label="CREATE SHARE GROUP"
            actions={getActionSelectType(item)}
            onMainBtnClick={() => handleShareGroupSnapshotAction("create_share_group", item)}
            onSecondBtnClick={() => {
              setSelectedRowIdData(item);
            }}
            mainBtnDisabled={!isMainActionButton}
            moreActionDisabled={!isMoreOptionsEnabled}
            disabled={!isSplitBtnEnable}
          />
        ),
      }));

      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage)

      setAllTableData(formattedRows)
      setShareGroupSnapshotRows(formattedRows?.slice(start, end));
    }
  }, [shareGroupSnapshotListStatus, shareGroupSnapshotListDetails, dispatch])

  //Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    setShareGroupSnapshotRows(allTableData?.slice(start, end));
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
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      setShareGroupSnapshotRows(paginated);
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
    setShareGroupSnapshotRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  //Show success/error Status notification alert
  const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setAlert({ message, type });    
  }

  // Common function to handle share group snapshot actions
  const handleShareGroupSnapshotAction = (actionId: string, snapshotData?: any) => {
    console.log(`Share Group Snapshot action triggered: ${actionId}`, snapshotData);

    switch (actionId) {
      case "create_share_group":
        // Navigate to ShareGroupList with parameters to auto-expand accordion and pre-populate form
        navigate('/storage/alpha-file-storage/share-group', {
          state: {
            openCreateForm: true,
            sourceSnapshot: {
              id: snapshotData?.id,
              name: snapshotData?.name,
              share_group_id: snapshotData?.source_share_group_id,
              share_group_name: snapshotData?.share_group_name
            }
          }
        });
        break;
      case "update":
        console.log("Update Share Group Snapshot function triggered");
        setRowToEdit(snapshotData);
        setEditName(snapshotData?.name || '');
        setEditDescription(snapshotData?.description || '');
        setEditDialogOpen(true);
        break;
      case "delete_share_group_snapshot":
        console.log("Delete Share Group Snapshot function triggered");

        break;
      default:
        console.log("Unknown action triggered:", actionId);
    }
  };

  const getActionSelectType = (snapshotData: any) => [
    ...( isUpdateShareGroupsnapshot ? [{
      id: "action1",
      label: "Update",
      isDisabled: false,
      onClick: () => {
        setRowToEdit(snapshotData);
        setEditName(snapshotData?.name || '');
        setEditDescription(snapshotData?.description || '');
        setEditDialogOpen(true);
      },
    },]:[]),
    
    ...(isDeleteShareGroupsnapshot ? [{
      id: "action2",
      label: "Delete Share Group Snapshot",
      isDisabled: false,
      itemListColor: "#d32f2f",
      icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
      onClick: () => {
        setSelectedRowIdData(snapshotData);
        handleDialogeModalOpen("singleDelete");
      },
    },]:[]),
    
  ]

  //SetExpand for share group snapshot Details
  const handleRowExpand = async (rowId: string | number) => {
    const snapshot_id = String(rowId);

    // Toggle expansion - if same row clicked, collapse it
    if (expandedRowId === snapshot_id) {
      setExpandedRowId(null);
      return;
    }

    try {
      const resultAction = await dispatch(detailsShareGroupSnapshotList(snapshot_id));

      if (detailsShareGroupSnapshotList.fulfilled.match(resultAction)) {
        // Set expanded row ID after successful API call
        setExpandedRowId(snapshot_id);
      } else {
        showAlert("Failed to load share group snapshot details.", "error");
      }
    } catch (err) {
      showAlert("Unexpected error loading details.", "error");
    }
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    let finalPath = columnInfo.link;

    //  Volume Snapshot Details page.
    if (columnInfo.id === "source_share_group_id") {
      navigate(
        `/storage/alpha-file-storage/share-group/${rowInfo?.source_share_group_id}`,
        {
          state: { name: rowInfo?.name },
        })
      return;
    }

    // Default fallback
    navigate(`${finalPath}/${rowInfo?.id}`);
  };

  const doRefresh = () => {
    dispatch(fetchShareGroupSnapshotList(requestParam));
  };

  // Function to reset table state and force complete re-render
  const resetTableState = () => {
    // Reset page to 1 if current page might be empty after deletion
    const totalPages = Math.ceil((filteredData?.length || shareGroupSnapshotListDetails?.length || 0) / rowsPerPage);
    if (pageNumber > totalPages && totalPages > 0) {
      setPageNumber(1);
    }

  };

  // Reset status on unmount
  // useEffect(() => {
  //   return () => {
  //     dispatch(resetShareGroupSnapshotList());
  //   };
  // }, [dispatch]);

  //Delete Modal Logic
  const handleDialogeModalOpen = (type: ModalType) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete" || type === "bulkDelete") {
      setDeleteType("delete_type")
    }
  };
  const handleDialogeModalClose = () => {
    setOpenModal(false);
  };

  //multi table delete handler
  const doDelete = (selectedRowIds: readonly any[]) => {
    if (!selectedRowIds.length) {
      showAlert("No snapshots selected", "warning");
      return;
    }

    const ids = selectedRowIds.map(String);

    setBulkDelete(ids);
    handleDialogeModalOpen("bulkDelete");
  };



  //singel delete
  const handleSingleDelete = async () => {
    if (!selectedRowIdData) return;
    try {
      if (selectedRowIdData) {
        const res = await dispatch(singleDeleteShareGroupSnapshot(selectedRowIdData?.id)).unwrap();
        // Single refresh after short delay to ensure server processing
        setTimeout(async () => {
          await dispatch(fetchShareGroupSnapshotList(requestParam));
        }, 500);


        showAlert(`${selectedRowIdData.name} ${res?.status?.message || 'deleted successfully'}`, "success");
      }

    } catch (err: any) {
      let errorMessage = "Unable to delete";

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


  //Delete Bulk row
  const handleBulkDelete = async () => {
    try {
      const payload = { ids: bulkDelete };
      // Store count before clearing bulkDelete array
      const deletedCount = bulkDelete.length;
      console.log("ShareGroupSnapCountDelete", deletedCount)
      const res = await dispatch(bulkDeleteShareGroupSnapshot(payload)).unwrap();

      // Additional refresh after a short delay to catch any delayed status updates
      setTimeout(async () => {
        await dispatch(fetchShareGroupSnapshotList(requestParam));
      }, 500);

      // Handle different response codes
      if (res?.status?.code === 207) {
        // Partial success - some failed
        showAlert(`Bulk delete completed with some failures: ${res?.status?.message}`, "warning");
      } else {
        // Complete success
        showAlert(` ${res?.status?.message || 'snapshots deleted successfully'}`, "success");
      }



    } catch (err: any) {
      console.error('Bulk delete error:', err);

      let errorMessage = "Unable to delete snapshots";

      if (err?.error?.details) {
        errorMessage = err.error.details;
      } else if (err?.error?.message) {
        errorMessage = err.error.message;
      } else if (err?.status?.message) {
        errorMessage = err.status.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }

      showAlert(errorMessage, "error");
    } finally {
      handleDialogeModalClose();
      setBulkDelete([]);
      // Reset table state immediately to clear cached data
      resetTableState();
    }
  };

  // Edit functions
  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setRowToEdit(null);
    setEditName('');
    setEditDescription('');
  };

  const confirmEditShareGroupSnapshot = async () => {
    if (!rowToEdit || !editName.trim()) return;

    try {
      const resultAction = await dispatch(editShareGroupSnapshot({
        id: rowToEdit.id,
        name: editName.trim(),
        description: editDescription.trim()
      }));

      if (editShareGroupSnapshot.fulfilled.match(resultAction)) {
        // Refresh the list to get updated data
        dispatch(fetchShareGroupSnapshotList(requestParam));
        showAlert("Share group snapshot updated successfully!", "success");
      } else {
        // Handle error message properly to avoid React rendering issues
        let errorMessage = "Failed to update share group snapshot.";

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
      {/* Header */}
      <ECPGrid size={12}>
        <ECPGrid size={12}>
          <ECPBreadcrumb
            pathname='/storage/alpha-file-storage/share-group-snapshots'
            onNavigate={(path: any) => navigate(path)} />
          <ECPDivider variant="fullWidth" />
        </ECPGrid>

        {/* Alert */}
        {alert.message && (
          <ECPGrid size={5} className="alert-grid">
            <ECPAlert severity={alert.type || "info"} message={alert.message} />
          </ECPGrid>
        )}

        {/* Table Search */}
        <ECPGrid size={12}>
          { isShareGroupListsnapshot && (
          <div style={{ marginTop: '1rem' }}>
            <ECPTableSearch
              columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action' && col.id !== 'actionButton')}
              data={shareGroupSnapshotRows}
              label='Columns'
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          </div>
          )
}
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPBackdrop open={shareGroupSnapshotListStatus === 'loading' || singleDeleteStatus === 'loading' || bulkDeleteStatus === 'loading' || editStatus === 'loading'} />
          { isShareGroupListsnapshot && (
          <ECPTable
            key={`table-${shareGroupSnapshotListDetails?.length || 0}`}
            columns={columns}
            rows={shareGroupSnapshotRows}
            expandableFields={fields}
            expandedDetails={expandedRowDetails}
            showDeleteButton={false}
            onRowExpand={handleRowExpand}
            showRefreshButton
            doClickCellLink={doClickCellLink}
            showCheckBox={false}
            showExpandableRow={isExpandable}
            doRefresh={doRefresh}
            doDelete={doDelete}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={filteredData?.length > 0 ? filteredData?.length : shareGroupSnapshotListDetails?.length}
            pageSize={Utils?.constants?.pageSize}
          />
               )
}
        </ECPGrid>
      </ECPGrid>

      {/* Edit Dialog */}
      <ECPDialog
        open={editDialogOpen}
        title='Edit Share Group Snapshot'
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
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1.8rem",
              padding: "0px 20px"
            }}
          >
            <ECPTypography className="edit-dialog-text">
              From Here You Can Modify Name and Description of Share Group Snapshot
            </ECPTypography>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                gap: "1rem",
              }}
            >
              <ECPTextField
                variant="outlined"
                label="Snapshot Name"
                value={editName}
                ishelpertext={false}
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
              onClick={confirmEditShareGroupSnapshot}
              disabled={!editName.trim() || editStatus === 'loading'}
              sx={{
                width:"auto",
                background: "#0081a7",
              }}
            />
          </>
        }
      />


      {/* Delete Dialog with single and Multi */}
      {/* delete lev 1*/}
      <TypeDeleteModal
        isOpen={
          (dialogType === "singleDelete" || dialogType === "bulkDelete") &&
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={
          dialogType === "singleDelete"
            ? selectedRowIdData?.name
            : bulkDelete.length
        }
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDeleteType}
      />
      {/* delete lev 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          (dialogType === "singleDelete" || dialogType === "bulkDelete") &&
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={
          dialogType === "singleDelete" ? handleSingleDelete : handleBulkDelete
        }
        handleModalClose={handleDialogeModalClose}
      />
    </>
  );
}
