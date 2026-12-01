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
  createBackupStrategy,
  deleteBackupStrategy,
  fetchBackupStrategiesList,
  resetBackupStrategiesPageStatus,
} from "../../../slices/backup-strategies-slice";
import { fetchDbInstanceList } from "../../../slices/db-instance-slice";
import { parseTroveError } from "../../../utils/error-handler";
import type { AlertType, DialogType, RootState } from "../type/db-backup-types";

const CONFIRM_KEYWORD = "DELETE";

export default function BackupStrategiesList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ----- Selectors -----
  const backupStrategiesListResponse = useSelector(
    (state: RootState) => state.backupStrategiesReducer?.items?.backupStrategiesList
  );
  const backupStrategiesList = backupStrategiesListResponse?.data || (Array.isArray(backupStrategiesListResponse) ? backupStrategiesListResponse : null);
  const backupStrategiesListStatus = useSelector(
    (state: RootState) => state.backupStrategiesReducer?.status?.backupStrategiesListStatus
  );
  const createBackupStrategyStatus = useSelector(
    (state: RootState) => state.backupStrategiesReducer?.status?.createBackupStrategyStatus
  );
  const deleteBackupStrategyStatus = useSelector(
    (state: RootState) => state.backupStrategiesReducer?.status?.deleteBackupStrategyStatus
  );

  const instanceListResponse = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.instanceList
  );
  const instanceList = instanceListResponse?.data || (Array.isArray(instanceListResponse) ? instanceListResponse : null);
  const instanceListStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.instanceListStatus
  );

  const loadingStatus =
    backupStrategiesListStatus === "loading" ||
    createBackupStrategyStatus === "loading" ||
    deleteBackupStrategyStatus === "loading" ||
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

  // ----- Create form state -----
  const [expand, setExpand] = useState<boolean>(false);
  const [selectedInstance, setSelectedInstance] = useState<any>(null);
  const [swiftContainerName, setSwiftContainerName] = useState<string>("");

  // ----- Dropdown options -----
  const instanceOptions =
    instanceList?.map((inst: any) => ({
      label: inst?.instance_name || inst?.name || inst?.id,
      value: inst?.id,
    })) ?? [];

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

  // Columns
  const columns: any[] = [
    {
      id: "instance_id",
      type: "text",
      disablePadding: true,
      label: "Instance ID",
    },
    {
      id: "backend",
      type: "text",
      disablePadding: false,
      label: "Backend",
    },
    {
      id: "swift_container",
      type: "text",
      disablePadding: false,
      label: "Swift Container",
    },
    {
      id: "project",
      type: "text",
      disablePadding: false,
      label: "Project",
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

  // Fetch backup strategies list
  const getBackupStrategiesList = async () => {
    try {
      if (backupStrategiesListStatus === "idle") {
        dispatch(fetchBackupStrategiesList({ refresh: false }));
      } else if (backupStrategiesListStatus === "succeeded" && backupStrategiesList) {
        const formattedRows = backupStrategiesList?.map((item: any) => ({
          id: item?.instance_id,
          instance_id: item?.instance_id || "-",
          backend: item?.backend || "-",
          swift_container: item?.swift_container || "-",
          project: item?.project || "-",
          actionButton: (
            <ECPSplitButtonV2
              label="Delete"
              actions={[]}
              labelColor="#D81C35"
              onMainBtnClick={() => handleDialogeModalOpen("deleteSingle", [item?.instance_id])}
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
          : "Unable to fetch Backup Strategies List",
        "error"
      );
    }
  };

  useEffect(() => {
    getBackupStrategiesList();
  }, [backupStrategiesListStatus, backupStrategiesList, dispatch]);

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
      await dispatch(fetchBackupStrategiesList(requestParam));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to refresh",
        "error"
      );
    }
  };

  // Create backup strategy
  const resetCreateForm = () => {
    setSelectedInstance(null);
    setSwiftContainerName("");
  };

  const handleCancelCreate = () => {
    resetCreateForm();
    setExpand(false);
  };

  const handleCreate = async () => {
    if (!selectedInstance || !swiftContainerName) return;

    try {
      const response: any = await dispatch(
        createBackupStrategy({
          instance_id: selectedInstance.value,
          swift_container_name: swiftContainerName,
        })
      );
      if (response?.error) throw response.payload || response.error;
      showAlert("Backup strategy created successfully", "success");
      resetCreateForm();
      setExpand(false);
      handleRefresh();
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to create Backup Strategy",
        "error"
      );
    } finally {
      dispatch(resetBackupStrategiesPageStatus());
    }
  };

  // Multi delete
  const doDelete = (selectedRows: string[]) => {
    handleDialogeModalOpen("deleteBulk", selectedRows);
  };

  // Delete backup strategy(s)
  const handleConfirmDelete = async () => {
    if (confirmText !== CONFIRM_KEYWORD) return;
    const isBulk = dialogType === "deleteBulk";

    try {
      const deletePromises = selectedIds.map((id) =>
        dispatch(deleteBackupStrategy({ instance_id: id }))
      );
      await Promise.all(deletePromises);
      showAlert(
        isBulk ? "Backup strategies deleted successfully" : "Backup strategy deleted successfully",
        "success"
      );
      handleDialogeModalClose(isBulk ? "deleteBulk" : "deleteSingle");
      handleRefresh();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Unable to delete Backup Strategy"), "error");
    } finally {
      dispatch(resetBackupStrategiesPageStatus());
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
          pathname="/database/backup-strategies"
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

      {/* Accordion - Create backup strategy form */}
      <ECPGrid style={{ paddingTop: "0.5rem", paddingBottom: "1rem" }} size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={() => setExpand((prev) => !prev)}
          title="Create Backup Strategy"
          leftIcon="AddCircleOutline"
        >
          <ECPGrid container spacing={2} sx={{ padding: "20px 4px" }}>
            <ECPGrid size={6}>
              <ECPAutocomplete
                label="Database Instance *"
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
                  <ECPTextField {...params} label="Database Instance *" placeholder="Select database instance" />
                )}
              />
            </ECPGrid>
            <ECPGrid size={6}>
              <ECPTextField
                label="Swift Container Name *"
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
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A" }}>
                <b>Please note:</b> A backup strategy defines the storage location for backups of a database instance. Select the instance you want to back up and specify the object store container where the backup files will be stored.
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
                    },
                  }}
                  variant="contained"
                  label="CREATE"
                  disabled={
                    !selectedInstance || !swiftContainerName || createBackupStrategyStatus === "loading"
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

      {/* Backup Strategies Listing Table */}
      <ECPGrid size={12}>
        <ECPBackdrop open={loadingStatus} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton={true}
          
         
          doRefresh={handleRefresh}
          doDelete={doDelete}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0 ? filteredData?.length : backupStrategiesList?.length || allTableData?.length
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
          dialogType === "deleteBulk" ? "Delete Backup Strategies" : "Delete Backup Strategy"
        }
        body={<ECPBox sx={{ padding: "10px 4px" }}>
          <ECPTypography sx={{ marginBottom: "12px" }}>
            {dialogType === "deleteBulk"
              ? `This will permanently delete ${selectedIds.length} backup strategies. This action cannot be undone.`
              : "This will permanently delete this backup strategy. This action cannot be undone."}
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
                confirmText !== CONFIRM_KEYWORD || deleteBackupStrategyStatus === "loading"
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
    </>
  );
}
