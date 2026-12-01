// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPAutocomplete,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
  ECPButton,
  ECPDialog,
  ECPMuiIcon,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createBackup,
  deleteBackup,
  fetchBackupList,
  restoreBackup,
  resetBackupPageStatus,
} from "../../../slices/db-backup-slice";
import { fetchDbInstanceList } from "../../../slices/db-instance-slice";
import { parseTroveError } from "../../../utils/error-handler";
import type { AlertType, DialogType, RootState } from "../type/db-backup-types";
import RestoreBackupModal from "../modals/RestoreBackupModal";

const CONFIRM_KEYWORD = "DELETE";

export default function DbBackupsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ----- Selectors -----
  const backupListResponse = useSelector(
    (state: RootState) => state.dbBackupReducer?.items?.backupList
  );
  const backupList = backupListResponse?.data || (Array.isArray(backupListResponse) ? backupListResponse : null);
  const backupListStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.backupListStatus
  );
  const createBackupStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.createBackupStatus
  );
  const deleteBackupStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.deleteBackupStatus
  );
  const restoreBackupStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.restoreBackupStatus
  );

  const instanceListResponse = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.instanceList
  );
  const instanceList = instanceListResponse?.data || (Array.isArray(instanceListResponse) ? instanceListResponse : null);
  const instanceListStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.instanceListStatus
  );

  const loadingStatus =
    backupListStatus === "loading" ||
    createBackupStatus === "loading" ||
    deleteBackupStatus === "loading" ||
    restoreBackupStatus === "loading" ||
    instanceListStatus === "loading";

  // ----- Table state -----
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // ----- Dialog state -----
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmText, setConfirmText] = useState<string>("");

  // ----- Restore Dialog State -----
  const [restoreModalOpen, setRestoreModalOpen] = useState<boolean>(false);
  const [selectedBackupForRestore, setSelectedBackupForRestore] = useState<any>(null);
  const [restoredInstanceName, setRestoredInstanceName] = useState<string>("");

  // ----- Create form state -----
  const [expand, setExpand] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [selectedInstance, setSelectedInstance] = useState<any>(null);
  const [selectedParentBackup, setSelectedParentBackup] = useState<any>(null);
  const [swiftContainerName, setSwiftContainerName] = useState<string>("");

  // ----- Dropdown options -----
  const instanceOptions =
    instanceList?.map((inst: any) => ({
      label: inst?.instance_name || inst?.name || inst?.id,
      value: inst?.id,
    })) ?? [];

  const parentBackupOptions =
    backupList?.map((b: any) => ({
      label: b?.name,
      value: b?.id,
    })) ??
    allTableData?.map((row: any) => ({
      label: row?.name,
      value: row?.id,
    })) ??
    [];

  // ----- Dialog handlers -----
  const handleDialogeModalOpen = (type?: DialogType, ids?: string[]) => {
    if (!type) return;
    setOpenModal(true);
    setDialogType(type);
    if (ids) setSelectedIds(ids);
  };

  const handleDialogeModalClose = (type: string) => {
    setOpenModal(false);
    switch (type) {
      case "deleteSingle":
      case "deleteBulk":
        setDialogType("");
        setSelectedIds([]);
        setConfirmText("");
        break;
      default:
        setDialogType("");
        break;
    }
  };

  // Navigation handler for link column
  const handleClickCellLink = (rowInfo: any, _columnInfo: any) => {
    navigate(`/database/database-backups/${rowInfo.id}`);
  };

  // Columns
  const columns: any[] = [
    {
      id: "name",
      type: "link",
      disablePadding: true,
      label: "Names",
      isLink: true,
      link: "database/database-backups",
    },
    {
      id: "dataStore",
      type: "text",
      disablePadding: false,
      label: "Data Store",
    },
    {
      id: "dataStoreVersion",
      type: "text",
      disablePadding: false,
      label: "Data Store Version",
    },
    {
      id: "created",
      type: "text",
      disablePadding: false,
      label: "Created",
    },
    {
      id: "database",
      type: "text",
      disablePadding: false,
      label: "Database",
    },
    {
      id: "incremental",
      type: "text",
      disablePadding: false,
      label: "Incremental",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    },
  ];

  // Alert
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    [alert]
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (!loadingStatus && alert.message) {
      if (alert.type === "success") {
        timer = setTimeout(() => setAlert({ message: "", type: null }), 5000);
      } else if (alert.type === "error") {
        timer = setTimeout(() => setAlert({ message: "", type: null }), 60000);
      }
    }
    return () => clearTimeout(timer);
  }, [loadingStatus, alert.message]);

  // Fetch instance list on accordion open or component mount
  useEffect(() => {
    if (instanceListStatus === "idle") {
      dispatch(fetchDbInstanceList({ refresh: false }));
    }
  }, [instanceListStatus, dispatch]);

  const requestParam = {
    refresh: true,
  };

  // Fetch backups list
  const getBackupList = async () => {
    try {
      if (backupListStatus === "idle") {
        dispatch(fetchBackupList({ refresh: false }));
      } else if (backupListStatus === "succeeded" && backupList) {
        const formattedRows = backupList?.map((item: any) => ({
          id: item?.id,
          name: item?.name,
          dataStore: item?.datastore || item?.datastore_type || "-",
          dataStoreVersion: item?.datastore_version || "-",
          created:  item?.created
  ? item?.created : "-",
          database: item?.database_name || "-",
          incremental: item?.parent_id || item?.incremental ? "Yes" : "No",
          status: item?.status || "COMPLETED",
          actionButton: (
            <ECPSplitButtonV2
              label="Restore Backup"
              actions={[
                {
                  id: "delete",
                  label: "Delete",
                  isDisabled: false,
                  itemListColor: "#D81C35",
                  onClick: () => handleDialogeModalOpen("deleteSingle", [item?.id]),
                },
              ]}
              labelColor="black"
              onMainBtnClick={() => {
                setSelectedBackupForRestore(item);
                setRestoredInstanceName(`${item?.name}-restored`);
                setRestoreModalOpen(true);
              }}
            />
          ),
        }));
        setAllTableData(formattedRows);
        const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
        const end = Number(start) + Number(rowsPerPage);
        setTableData(formattedRows?.slice(start, end));
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to fetch Backups List",
        "error"
      );
    }
  };

  useEffect(() => {
    getBackupList();
  }, [backupListStatus, backupList, dispatch]);

  // Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setTableData(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  // Sorting and Pagination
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
      setTableData(paginated);
      return setAllTableData(sorted);
    }
  };

  // Client search
  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  // Filtering
  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= rowsPerPage) {
      setTableData(filtered);
      setPageNumber(1);
    } else {
      setTableData(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // Refresh
  const handleRefresh = async () => {
    try {
      await dispatch(fetchBackupList(requestParam));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to refresh",
        "error"
      );
    }
  };

  // Create backup
  const resetCreateForm = () => {
    setName("");
    setDescription("");
    setSelectedInstance(null);
    setSelectedParentBackup(null);
    setSwiftContainerName("");
  };

  const handleCancelCreate = () => {
    resetCreateForm();
    setExpand(false);
  };

  const handleCreate = async () => {
    if (!name || !selectedInstance) return;

    try {
      const response: any = await dispatch(
        createBackup({
          name,
          instance_id: selectedInstance.value,
          description,
          parent_id: selectedParentBackup?.value,
          swift_container_name: swiftContainerName,
        })
      );
      if (response?.error) throw response.payload || response.error;
      showAlert("Backup created successfully", "success");
      resetCreateForm();
      setExpand(false);
      handleRefresh();
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to create Backup",
        "error"
      );
    } finally {
      dispatch(resetBackupPageStatus());
    }
  };

  // Handle Restore Backup from Modal
  const handleConfirmRestore = async () => {
    if (!selectedBackupForRestore?.id) return;
    try {
      const res: any = await dispatch(
        restoreBackup({
          backup_id: selectedBackupForRestore.id,
          instance_name:
            restoredInstanceName || `${selectedBackupForRestore.name}-restored`,
          flavor_id: selectedBackupForRestore?.flavor_id,
          datastore_id: selectedBackupForRestore?.datastore_id,
          datastore_version_id: selectedBackupForRestore?.datastore_version_id,
          volume_size: selectedBackupForRestore?.volume_size,
          network_id: selectedBackupForRestore?.network_id,
        })
      );
      if (res?.error) throw res.payload || res.error;
      showAlert("Backup restore initiated successfully", "success");
      setRestoreModalOpen(false);
      handleRefresh();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Failed to restore backup"), "error");
    } finally {
      dispatch(resetBackupPageStatus());
    }
  };

  // Multi delete
  const doDelete = (selectedRows: string[]) => {
    handleDialogeModalOpen("deleteBulk", selectedRows);
  };

  // Delete backup(s)
  const handleConfirmDelete = async () => {
    if (confirmText !== CONFIRM_KEYWORD) return;
    const isBulk = dialogType === "deleteBulk";

    try {
      const response: any = await dispatch(deleteBackup({ ids: selectedIds }));
      if (response?.error) throw response.payload || response.error;
      showAlert(
        isBulk ? "Backups deleted successfully" : "Backup deleted successfully",
        "success"
      );
      handleDialogeModalClose(isBulk ? "deleteBulk" : "deleteSingle");
      handleRefresh();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Unable to delete Backup"), "error");
    } finally {
      dispatch(resetBackupPageStatus());
    }
  };

  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  return (
    <>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/database/backups"
          onNavigate={(path: string) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Accordion - Create backup form */}
      <ECPGrid style={{ paddingTop: "0.5rem", paddingBottom: "1rem" }} size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={() => setExpand((prev) => !prev)}
          title="Create DB Backup"
          leftIcon="AddCircleOutline"
        >
          <ECPGrid container spacing={2} sx={{ padding: "20px 4px" }}>
            <ECPGrid size={4}>
              <ECPTextField
                label="Name *"
                placeholder="Name"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(event: any) => setName(event.target.value)}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPAutocomplete
                label="Database instance *"
                placeholder="Select database instance"
                size="small"
                fullWidth
                loading={instanceListStatus === "loading"}
                options={instanceOptions}
                value={selectedInstance}
                onChange={(_event: any, newValue: any) => setSelectedInstance(newValue)}
                textFieldProps={{
                  fullWidth: true,
                  sx: {
                    "& .MuiAutocomplete-inputRoot": {
                      minHeight: "40px",
                      padding: "4px 12px",
                    },
                  },
                }}
                renderOption={(props: any, option: any) => (
                  <li {...props} title={option?.label || ""}>
                    <ECPBox className="datastore-option">
                      <ECPTypography variant="body2">{option?.label}</ECPTypography>
                    </ECPBox>
                  </li>
                )}
                renderInput={(params: any) => (
                  <ECPTextField {...params} label="Database instance *" placeholder="Select database instance" />
                )}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPTextField
                label="Description"
                placeholder="Description"
                variant="outlined"
                size="small"
                fullWidth
                value={description}
                onChange={(event: any) => setDescription(event.target.value)}
                InputLabelProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="InfoOutlined" sx={{ fontSize: "16px" }} />
                  ),
                }}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPAutocomplete
                label="Parent Backup"
                placeholder="Select parent backup"
                size="small"
                fullWidth
                options={parentBackupOptions}
                value={selectedParentBackup}
                onChange={(_event: any, newValue: any) => setSelectedParentBackup(newValue)}
                textFieldProps={{
                  fullWidth: true,
                  sx: {
                    "& .MuiAutocomplete-inputRoot": {
                      minHeight: "40px",
                      padding: "4px 12px",
                    },
                  },
                }}
                renderOption={(props: any, option: any) => (
                  <li {...props} title={option?.label || ""}>
                    <ECPBox className="datastore-option">
                      <ECPTypography variant="body2">{option?.label}</ECPTypography>
                    </ECPBox>
                  </li>
                )}
                renderInput={(params: any) => (
                  <ECPTextField {...params} label="Parent Backup" placeholder="Select parent backup" />
                )}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPTextField
                label="Swift Container Name"
                placeholder="Swift container name"
                variant="outlined"
                size="small"
                fullWidth
                value={swiftContainerName}
                onChange={(event: any) => setSwiftContainerName(event.target.value)}
                InputLabelProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="InfoOutlined" sx={{ fontSize: "16px" }} />
                  ),
                }}
              />
            </ECPGrid>
 <ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A", marginTop: "0.25rem" }}>
                <b>Please note:</b> The object-storage container used to store database backups.
              </ECPTypography>
            </ECPGrid>
            <ECPGrid size={12}>
              <ECPBox
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  marginTop: "10px",
                }}
              >
                <ECPButton
                 sx={{
                fontSize: "0.8rem",
                background: "#0081A7",
                gap: "0.5rem",
                color: "white",
                padding: "6px 32px",
                borderRadius: "4px",
                "& .MuiSvgIcon-root": {
                  width: "1.25rem",
                  height: "1.25rem",
                }}}
                  variant="contained"
                  label="CREATE"
                  disabled={
                    !name || !selectedInstance || createBackupStatus === "loading"
                  }
                  onClick={handleCreate}
                />
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={handleCancelCreate}
                />
              </ECPBox>
            </ECPGrid>
          </ECPGrid>
        </ECPAccordian>
      </ECPGrid>

      {/* Searching */}
      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter(
            (col) => col.id !== "actionButton" && col.type !== "actionButton"
          )}
          data={tableData}
          label="Column"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      {/* Backups Listing Table */}
      <ECPGrid size={12}>
        <ECPBackdrop open={loadingStatus} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton={true}
          doRefresh={handleRefresh}
          doDelete={doDelete}
          doClickCellLink={handleClickCellLink}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0 ? filteredData?.length : backupList?.length || allTableData?.length
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Delete confirmation modal */}
      <ECPDialog
        open={
          (dialogType === "deleteSingle" || dialogType === "deleteBulk") &&
          openModal
        }
        onClose={() => handleDialogeModalClose(dialogType)}
        title={
          dialogType === "deleteBulk" ? "Delete Backups" : "Delete Backup"
        }
        body={ <ECPBox sx={{ padding: "10px 4px" }}>
          <ECPTypography sx={{ marginBottom: "12px" }}>
            {dialogType === "deleteBulk"
              ? `This will permanently delete ${selectedIds.length} backups. This action cannot be undone.`
              : "This will permanently delete this backup. This action cannot be undone."}
          </ECPTypography>
          <ECPTypography sx={{ marginBottom: "8px", fontSize: "13px", color: "#6B6B6B" }}>
            Type <b>{CONFIRM_KEYWORD}</b> to confirm.
          </ECPTypography>
          <ECPTextField
            variant="outlined"
            size="small"
            fullWidth
            value={confirmText}
            onChange={(event: any) => setConfirmText(event.target.value)}
          />
         
          <ECPBox
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <ECPButton
              variant="contained"
              sx={{ backgroundColor: "#D81C35" }}
              label="DELETE"
              disabled={
                confirmText !== CONFIRM_KEYWORD || deleteBackupStatus === "loading"
              }
              onClick={handleConfirmDelete}
            />
            <ECPButton
              variant="outlined"
              label="CANCEL"
              onClick={() => handleDialogeModalClose(dialogType)}
            />
          </ECPBox>
        </ECPBox>}
      >
       
      </ECPDialog>

      {/* Restore Backup Modal */}
      <RestoreBackupModal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        backup={selectedBackupForRestore}
        onSuccess={handleRefresh}
      />
    </>
  );
}