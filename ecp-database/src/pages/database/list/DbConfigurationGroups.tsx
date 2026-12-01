// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPAutocomplete,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPMiniDashboard,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import type { DashboardItem } from "ecp-design-system";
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
  createConfigGroup,
  deleteConfigGroup,
  fetchConfigGroupList,
  resetConfigGroupPageStatus,
  updateConfigGroup,
  duplicateConfigGroup,
} from "../../../slices/config-group-slice";
import { fetchDatastoreList } from "../../../slices/data-store-slice";
import { parseTroveError } from "../../../utils/error-handler";
import type {
  AlertType,
  ConfigGroupDataType,
  DialogType,
  RootState,
} from "../type/config-group-types";

const CONFIRM_KEYWORD = "DELETE";

export default function DbConfigurationGroupsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ----- Selectors -----
  const configGroupResponse = useSelector(
    (state: RootState) => state.configGroupReducer?.items
  );
  const configGroupList = configGroupResponse?.data;
  const configGroupListStatus = useSelector(
    (state: RootState) => state.configGroupReducer?.listStatus
  );
  const createConfigGroupStatus = useSelector(
    (state: RootState) => state.configGroupReducer?.createStatus
  );
  const deleteConfigGroupStatus = useSelector(
    (state: RootState) => state.configGroupReducer?.deleteStatus
  );
  const updateConfigGroupStatus = useSelector(
    (state: RootState) => state.configGroupReducer?.updateStatus
  );
  const duplicateConfigGroupStatus = useSelector(
    (state: RootState) => state.configGroupReducer?.duplicateStatus
  );

  const datastoreList = useSelector(
    (state: RootState) => state.datastoreReducer?.items?.datastoreList?.data
  );
  const datastoreListStatus = useSelector(
    (state: RootState) => state.datastoreReducer?.status?.datastoreListStatus
  );

  const loadingStatus =
    configGroupListStatus === "loading" ||
    createConfigGroupStatus === "loading" ||
    deleteConfigGroupStatus === "loading" ||
    updateConfigGroupStatus === "loading" ||
    duplicateConfigGroupStatus === "loading" ||
    datastoreListStatus === "loading";

  // ----- Table state -----
  const [allTableData, setAllTableData] = useState<ConfigGroupDataType[]>([]);
  const [tableData, setTableData] = useState<ConfigGroupDataType[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<ConfigGroupDataType[]>([]);
  const [loadingOperation, setLoadingOperation] = useState('');

  // ----- Dialog state -----
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmText, setConfirmText] = useState<string>("");

  // ----- Create form state -----
  const [expand, setExpand] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [selectedDatastore, setSelectedDatastore] = useState<any>(null);

  // ----- Update form state -----
  const [updateName, setUpdateName] = useState<string>("");
  const [updateDescription, setUpdateDescription] = useState<string>("");
  const [selectedConfigGroupId, setSelectedConfigGroupId] = useState<string>("");

  // ----- Duplicate form state -----
  const [duplicateName, setDuplicateName] = useState<string>("");
  const [duplicateDescription, setDuplicateDescription] = useState<string>("");
  const [selectedDuplicateConfigGroupId, setSelectedDuplicateConfigGroupId] = useState<string>("");
  const [sourceConfigGroupName, setSourceConfigGroupName] = useState<string>("");

  // ----- Datastore options -----
  const datastoreOptions = datastoreList?.flatMap((ds: any) =>
    ds.versions.map((version: any) => ({
      label: `${ds.type} ${version.name}`,
      value: version.id,
      datastore_id: ds.id,
      datastore_version_id: version.id,
    }))
  ) ?? [];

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
      case "update":
        setDialogType("");
        setSelectedConfigGroupId("");
        setUpdateName("");
        setUpdateDescription("");
        break;
      case "duplicate":
        setDialogType("");
        setSelectedDuplicateConfigGroupId("");
        setDuplicateName("");
        setDuplicateDescription("");
        setSourceConfigGroupName("");
        break;
      default:
        setDialogType("");
        break;
    }
  };

  // ----- Navigation handler for link column -----
  const handleClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`/${columnInfo.link}/${rowInfo.id}`);
  };

  // ----- Row-level delete handler (used by the per-row split button's Delete action) -----
  const handleDeleteRow = (row: any) => {
    handleDialogeModalOpen("deleteSingle", [row?.id]);
  };

  // ----- Row-level update handler (used by the per-row split button's Edit action) -----
  const handleUpdateRow = (row: any) => {
    setSelectedConfigGroupId(row?.id);
    setUpdateName(row?.name || row?.configGroupName || "");
    setUpdateDescription(row?.description || "");
    handleDialogeModalOpen("update", [row?.id]);
  };

  // ----- Row-level duplicate handler (used by the per-row split button's Duplicate action) -----
  const handleDuplicateRow = (row: any) => {
    setSelectedDuplicateConfigGroupId(row?.id);
    setSourceConfigGroupName(row?.configGroupName || row?.name || "");
    setDuplicateName("");
    setDuplicateDescription("");
    handleDialogeModalOpen("duplicate", [row?.id]);
  };

  // ----- Columns -----
  const columns: any[] = [
    {
      id: "configGroupName",
      type: "link",
      disablePadding: true,
      label: "Configuration Group Name",
      isLink: true,
      link: "database/config-groups",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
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
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    },
  ];

  // ----- Alert -----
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

  // ----- Fetch datastore list on accordion open -----
  useEffect(() => {
    if (expand && datastoreListStatus === "idle") {
      dispatch(fetchDatastoreList());
    }
  }, [expand, datastoreListStatus, dispatch]);

  // ----- Fetch config group list (only if idle) -----
  useEffect(() => {
    if (configGroupListStatus === "idle") {
      dispatch(fetchConfigGroupList({ refresh: false }));
    }
  }, [configGroupListStatus, dispatch]);

  // ----- Clear the manual "loadingOperation" flag once the list fetch settles -----
 // ----- Clear the manual "loadingOperation" flag once the list fetch settles -----
useEffect(() => {
  if (
    loadingOperation &&
    (configGroupListStatus === "succeeded" || configGroupListStatus === "failed" ||
     createConfigGroupStatus === "succeeded" || createConfigGroupStatus === "failed" ||
     deleteConfigGroupStatus === "succeeded" || deleteConfigGroupStatus === "failed" ||
     updateConfigGroupStatus === "succeeded" || updateConfigGroupStatus === "failed" ||
     duplicateConfigGroupStatus === "succeeded" || duplicateConfigGroupStatus === "failed")
  ) {
    setLoadingOperation('');
  }
}, [configGroupListStatus, createConfigGroupStatus, deleteConfigGroupStatus, updateConfigGroupStatus, duplicateConfigGroupStatus, loadingOperation]);

  // ----- Map data when list succeeds -----
  useEffect(() => {
    if (configGroupListStatus === "succeeded" && configGroupList) {
      const formattedRows = configGroupList.map((item: any) => ({
        id: item?.id,
        name: item?.configuration_group_name || "",
        configGroupName: item?.configuration_group_name || "",
        description: item?.description || "",
        dataStore: item?.datastore || "",
        dataStoreVersion: item?.datastore_version || "",
        actionButton: (
          <ECPSplitButtonV2
            label="EDIT"
            actions={[
              {
                id: "duplicate",
                label: "Duplicate",
                isDisabled: false,
                onClick: () =>
                  handleDuplicateRow({
                    id: item?.id,
                    name: item?.configuration_group_name || "",
                    description: item?.description || "",
                  }),
              },
              {
                id: "delete",
                label: "Delete",
                isDisabled: false,
                itemListColor: "#D81C35",
                onClick: () =>
                  handleDeleteRow({
                    id: item?.id,
                    configGroupName: item?.configuration_group_name || "",
                  }),
              },
            ]}
            labelColor="black"
            onMainBtnClick={() =>
              handleUpdateRow({
                id: item?.id,
                name: item?.configuration_group_name || "",
                description: item?.description || "",
              })
            }
          />
        ),
      }));

      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;

      setAllTableData(formattedRows);
      setTableData(formattedRows.slice(start, end));
    }
  }, [configGroupListStatus, configGroupList, pageNumber, rowsPerPage]);

  // ----- Apply client-side filters -----
  useEffect(() => {
    if (allTableData.length > 0 || activeFilters.length > 0) {
      const filtered = applyClientSideFilters(allTableData, activeFilters);
      setFilteredData(filtered);
      const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
      setTableData(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // ----- Sorting & Pagination -----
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
      setAllTableData(sorted);
    }
  };

  // ----- Client search -----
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

  // ----- Refresh -----
 // ----- Refresh -----
const refreshList = async () => {
  setLoadingOperation('Loading...');
  try {
    await dispatch(fetchConfigGroupList({ refresh: true })).unwrap();
    setPageNumber(1);
    setActiveFilters([]);
  } catch (err: any) {
    showAlert(
      err?.status?.code
        ? `${err?.status?.code} : ${err?.status?.message}`
        : "Unable to refresh",
      "error"
    );
  } finally {
    setLoadingOperation('');
  }
};

  // ----- Create -----
  const resetCreateForm = () => {
    setName("");
    setDescription("");
    setSelectedDatastore(null);
  };

  const handleCancelCreate = () => {
    resetCreateForm();
    setExpand(false);
  };

  const handleCreate = async () => {
    if (!name || !selectedDatastore) return;

    try {
      const response: any = await dispatch(
        createConfigGroup({
          name,
          description,
          datastore_type: selectedDatastore.datastore_type || selectedDatastore.type || selectedDatastore.label?.split(" ")[0] || "mysql",
          datastore_version: selectedDatastore.datastore_version || selectedDatastore.name || selectedDatastore.label?.split(" ")[1] || "5.7",
          datastore_id: selectedDatastore.datastore_id,
          datastore_version_id: selectedDatastore.datastore_version_id,
        })
      );
      if (response?.error) throw response.payload || response.error;
      showAlert("Configuration Group created successfully", "success");
      resetCreateForm();
      setExpand(false);
      refreshList();
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to create Configuration Group",
        "error"
      );
    } finally {
      dispatch(resetConfigGroupPageStatus());
    }
  };

  // ----- Delete -----
  const doDelete = (selectedRows: string[]) => {
    handleDialogeModalOpen("deleteBulk", selectedRows);
  };

  const handleConfirmDelete = async () => {
    if (confirmText !== CONFIRM_KEYWORD) return;
    const isBulk = dialogType === "deleteBulk";
    try {
      const response: any = await dispatch(deleteConfigGroup({ ids: selectedIds }));
      if (response?.error) throw response.payload || response.error;
      showAlert(
        isBulk
          ? "Configuration Groups deleted successfully"
          : "Configuration Group deleted successfully",
        "success"
      );
      handleDialogeModalClose(isBulk ? "deleteBulk" : "deleteSingle");
      refreshList();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Unable to delete Configuration Group"), "error");
    } finally {
      dispatch(resetConfigGroupPageStatus());
    }
  };

  const handleConfirmUpdate = async () => {
    if (!updateName.trim()) {
      showAlert("Name is required", "error");
      return;
    }
    try {
      const response: any = await dispatch(
        updateConfigGroup({
          configuration_id: selectedConfigGroupId,
          name: updateName,
          description: updateDescription,
        })
      );
      if (response?.error) throw response.payload || response.error;
      showAlert("Configuration Group updated successfully", "success");
      handleDialogeModalClose("update");
      refreshList();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Unable to update Configuration Group"), "error");
    } finally {
      dispatch(resetConfigGroupPageStatus());
    }
  };

  const handleConfirmDuplicate = async () => {
    if (!duplicateName.trim()) {
      showAlert("Name is required", "error");
      return;
    }
    try {
      const response: any = await dispatch(
        duplicateConfigGroup({
          configuration_id: selectedDuplicateConfigGroupId,
          name: duplicateName,
          description: duplicateDescription,
        })
      );
      if (response?.error) throw response.payload || response.error;
      showAlert("Configuration Group duplicated successfully", "success");
      handleDialogeModalClose("duplicate");
      refreshList();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Unable to duplicate Configuration Group"), "error");
    } finally {
      dispatch(resetConfigGroupPageStatus());
    }
  };

  // ----- Scroll to top after loading -----
  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  // ----- Mini Dashboard configuration (like NetworkList) -----
  const dashboardItems: DashboardItem[] = [
    {
      label: "Total Configuration Groups",
      value: configGroupResponse?.meta?.total || 0,
      className: "dashboard-font-value"
    },
    // Add more items if available (e.g., active, error counts)
  ];

  const calculateDashboardSize = () => {
    const titleColumns = 1;
    const itemColumns = dashboardItems.length * 2;
    return titleColumns + itemColumns;
  };

  // ----- Render -----
  return (
    <>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/database/config-groups"
          onNavigate={(path: string) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {!loadingStatus && alert.message && (
        <ECPGrid size={5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Mini Dashboard */}
      

      {/* Create Accordion */}
      <ECPGrid size={12} style={{ paddingTop: "1rem", paddingBottom: "1rem" }}>
        <ECPAccordian
          expanded={expand}
          handleExpand={() => setExpand((prev) => !prev)}
          title="Create DB Configuration Group"
          leftIcon="AddCircleOutline"
        >
          <ECPGrid container spacing={2} sx={{ padding: "20px 4px" }}>
            <ECPGrid size={4}>
              <ECPTextField
                label="Name *"
                placeholder="Configuration group name"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(event: any) => setName(event.target.value)}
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
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPAutocomplete
                label="Datastore *"
                placeholder="Select datastore type and version"
                size="small"
                fullWidth
                loading={datastoreListStatus === "loading"}
                options={datastoreOptions}
                value={selectedDatastore}
                onChange={(_event: any, newValue: any) =>
                  setSelectedDatastore(newValue)
                }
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
                  <ECPTextField {...params} label="Datastore" placeholder="Datastore" />
                )}
              />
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
                  variant="contained"
                  label="CREATE"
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
                  disabled={
                    !name ||
                    !selectedDatastore ||
                    createConfigGroupStatus === "loading"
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

      {/* Table Search */}
      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter(
            (col) => col.id !== "actionButton" && col.type !== "actionButton"
          )}
          data={tableData}
          label="Columns"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      {/* Table with Backdrop */}
      <ECPGrid size={12}>
        <ECPBackdrop
          statusText={loadingOperation || 'Loading...'}
          open={loadingStatus || loadingOperation !== ''}
        />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton
          doRefresh={() => {
            showAlert("", null);
            refreshList();
          }}
          doDelete={doDelete}
          doPaginationAndSorting={handleSortingAndPagination}
          doClickCellLink={handleClickCellLink}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0 ? filteredData?.length : allTableData?.length
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Delete Confirmation Dialog */}
      <ECPDialog
        open={
          (dialogType === "deleteSingle" || dialogType === "deleteBulk") &&
          openModal
        }
        onClose={() => handleDialogeModalClose(dialogType)}
        title={
          dialogType === "deleteBulk"
            ? "Delete Configuration Groups"
            : "Delete Configuration Group"
        }
        body={ <ECPBox sx={{ padding: "10px 4px" }}>
          <ECPTypography sx={{ marginBottom: "12px" }}>
            {dialogType === "deleteBulk"
              ? `This will permanently delete ${selectedIds.length} configuration groups. This action cannot be undone.`
              : "This will permanently delete this configuration group. This action cannot be undone."}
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
                confirmText !== CONFIRM_KEYWORD ||
                deleteConfigGroupStatus === "loading"
              }
              onClick={handleConfirmDelete}
            />
            <ECPButton
              variant="outlined"
              label="CANCEL"
              onClick={() => handleDialogeModalClose(dialogType)}
              sx={{
                backgroundColor: 'white',
                color: '#003560',
                fontWeight: '500',
                fontSize: '0.8rem',
                padding: '4px 10px',
              }}
            />
          </ECPBox>
        </ECPBox>}
      />

      {/* Update Configuration Group Dialog */}
      <ECPDialog
        open={dialogType === "update" && openModal}
        onClose={() => handleDialogeModalClose("update")}
        title="Update Configuration Group"
        body={
          <ECPBox sx={{ padding: "16px" }}>
            <ECPGrid container spacing={2}>
              <ECPGrid size={12}>
                <ECPTextField
                  label="Name *"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={updateName}
                  onChange={(event: any) => setUpdateName(event.target.value)}
                />
              </ECPGrid>
              <ECPGrid size={12}>
                <ECPTextField
                  label="Description"
                  variant="outlined"
                  size="small"
                  fullWidth
                  multiline
                  rows={3}
                  value={updateDescription}
                  onChange={(event: any) => setUpdateDescription(event.target.value)}
                />
              </ECPGrid>
            </ECPGrid>
            <ECPBox
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <ECPButton
                variant="outlined"
                label="CANCEL"
                onClick={() => handleDialogeModalClose("update")}
                sx={{
                  backgroundColor: 'white',
                  color: '#003560',
                  fontWeight: '500',
                  fontSize: '0.8rem',
                  padding: '4px 10px',
                }}
              />
              <ECPButton
                variant="contained"
                label="UPDATE"
                disabled={!updateName.trim() || updateConfigGroupStatus === "loading"}
                onClick={handleConfirmUpdate}
                sx={{
                  backgroundColor: "#0081A7",
                  color: "white",
                  fontWeight: "500",
                  fontSize: "0.8rem",
                  padding: "6px 16px",
                }}
              />
            </ECPBox>
          </ECPBox>
        }
      />

      {/* Duplicate Configuration Group Dialog */}
      <ECPDialog
        open={dialogType === "duplicate" && openModal}
        onClose={() => handleDialogeModalClose("duplicate")}
        title="Duplicate Configuration Group"
        body={
          <ECPBox sx={{ padding: "16px" }}>
            <ECPTypography sx={{ marginBottom: "12px", color: "#666" }}>
              You are duplicating <b>{sourceConfigGroupName}</b>
            </ECPTypography>
            <ECPGrid container spacing={2}>
              <ECPGrid size={12}>
                <ECPTextField
                  label="Name *"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={duplicateName}
                  onChange={(event: any) => setDuplicateName(event.target.value)}
                />
              </ECPGrid>
              <ECPGrid size={12}>
                <ECPTextField
                  label="Description"
                  variant="outlined"
                  size="small"
                  fullWidth
                  multiline
                  rows={3}
                  value={duplicateDescription}
                  onChange={(event: any) => setDuplicateDescription(event.target.value)}
                />
              </ECPGrid>
            </ECPGrid>
            <ECPBox
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <ECPButton
                variant="outlined"
                label="CANCEL"
                onClick={() => handleDialogeModalClose("duplicate")}
                sx={{
                  backgroundColor: 'white',
                  color: '#003560',
                  fontWeight: '500',
                  fontSize: '0.8rem',
                  padding: '4px 10px',
                }}
              />
              <ECPButton
                variant="contained"
                label="DUPLICATE"
                disabled={!duplicateName.trim() || duplicateConfigGroupStatus === "loading"}
                onClick={handleConfirmDuplicate}
                sx={{
                  backgroundColor: "#0081A7",
                  color: "white",
                  fontWeight: "500",
                  fontSize: "0.8rem",
                  padding: "6px 16px",
                }}
              />
            </ECPBox>
          </ECPBox>
        }
      />
    </>
  );
}