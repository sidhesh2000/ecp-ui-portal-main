// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  fetchAwxInventoriesList,
  createAwxInventory,
  fetchAwxProjectOrganization,
  patchAwxInventory,
  deleteAwxInventory,
  resetInventoryPageStatus,
} from "../../slices/awx-inventory-slice";

export default function AwxInventoriesList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const inventories = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.inventoriesList || []
  );
  const totalItems = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.totalInventories || inventories.length
  );
  const loadingStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.inventoriesListStatus === "loading"
  );
  const inventoriesListStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.inventoriesListStatus
  );
  const createStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.createInventoryStatus
  );
  const patchStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.patchInventoryStatus
  );
  const deleteStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.deleteInventoryStatus
  );
  const projectOrg = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.projectOrganization
  );
  const apiError = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.error
  );

  const selectedProject = useSelector(
    (state: RootState) => state?.loginReducer?.items?.selected_project
  );

  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // Alert state
  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | "info" | "warning" | undefined }>({
    message: "",
    type: undefined,
  });

  // Create form state (Accordion)
  const [expand, setExpand] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  // Edit and Delete state
  const [editingInventory, setEditingInventory] = useState<any>(null);
  const [editName, setEditName] = useState<string>("");
  const [editDescription, setEditDescription] = useState<string>("");
  const [deletingInventory, setDeletingInventory] = useState<any>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState<string>("");

  const showAlert = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "info"
  ) => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: "", type: undefined }), 6000);
  };

  const handleToggleAccordion = () => {
    setExpand((prev) => !prev);
  };

  const handleEditInventory = (inventory: any) => {
    setEditingInventory(inventory);
    setEditName(inventory.name);
    setEditDescription(inventory.description || "");
  };

  const handleSaveEdit = async () => {
    if (!editingInventory || !editName.trim()) {
      showAlert("Inventory name is required", "error");
      return;
    }
    try {
      const res = await dispatch(
        patchAwxInventory({
          inventoryId: editingInventory.id,
          payload: { name: editName, description: editDescription },
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to update inventory";
        throw new Error(errorMsg);
      }
      showAlert("Inventory updated successfully", "success");
      setEditingInventory(null);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to update inventory", "error");
    } finally {
      dispatch(resetInventoryPageStatus());
    }
  };

  const handleDeleteInventory = (inventory: any) => {
    setDeletingInventory(inventory);
    setConfirmDeleteText("");
  };

  const handleConfirmDelete = async () => {
    if (!deletingInventory || confirmDeleteText !== "DELETE") return;
    try {
      const res = await dispatch(deleteAwxInventory(deletingInventory.id));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to delete inventory";
        throw new Error(errorMsg);
      }
      showAlert("Inventory deleted successfully", "success");
      setDeletingInventory(null);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to delete inventory", "error");
    } finally {
      dispatch(resetInventoryPageStatus());
    }
  };

  useEffect(() => {
    if (apiError) {
      showAlert(typeof apiError === "string" ? apiError : JSON.stringify(apiError), "error");
    }
  }, [apiError]);

  const columns = [
    { id: "name", label: "Inventory Name", type: "link", disablePadding: false, isLink: true, link: "/iac/inventories" },
    { id: "description", label: "Description", type: "text", disablePadding: false },
    { id: "organization_name", label: "Organization", type: "text", disablePadding: false },
    { id: "total_hosts", label: "Hosts", type: "text", disablePadding: false },
    { id: "sources_count", label: "Sources", type: "text", disablePadding: false },
    { id: "modified", label: "Updated", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false },
  ];

  const handleClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo.id}`);
  };

  const loadData = () => {
    if (inventoriesListStatus === "idle") {
      dispatch(fetchAwxInventoriesList({ page: pageNumber, page_size: 25 }));
      dispatch(fetchAwxProjectOrganization());
    }
  };

  const doRefresh = () => {
    dispatch(fetchAwxInventoriesList({ page: pageNumber, page_size: 25 }));
    dispatch(fetchAwxProjectOrganization());
  };

  useEffect(() => {
    loadData();
  }, [dispatch, inventoriesListStatus, pageNumber]);

  useEffect(() => {
    if (Array.isArray(inventories)) {
      const formattedRows = inventories.map((item) => ({
        id: item.id,
        name: item.name,
        rawName: item.name,
        description: item.description || "-",
        organization_name: item.organization_name || (projectOrg?.awx_organization_name || "-"),
        total_hosts: item.total_hosts ?? 0,
        sources_count: item.sources_count ?? (item.has_inventory_sources ? 1 : 0),
        modified: item.modified ? new Date(item.modified).toLocaleDateString() : "-",
        actionButton: (
          <ECPSplitButtonV2
            label="View Details"
            actions={[
              {
                id: "edit",
                label: "Edit",
                onClick: () => handleEditInventory(item),
              },
              {
                id: "delete",
                label: "Delete",
                itemListColor: "#D81C35",
                onClick: () => handleDeleteInventory(item),
              },
            ]}
            labelColor="black"
            onMainBtnClick={() => navigate(`/iac/inventories/${item.id}`)}
          />
        ),
      }));

      setAllTableData(formattedRows);
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setTableData(formattedRows.slice(start, end));
    } else {
      setAllTableData([]);
      setTableData([]);
    }
  }, [inventories, projectOrg, pageNumber, rowsPerPage, navigate]);

  // Client-side filtering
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

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    newPageNumber: number,
    newRowsPerPage: string
  ) => {
    setRowsPerPage(Number(newRowsPerPage));
    setPageNumber(Number(newPageNumber));
    if (orderBy || activeFilters.length > 0) {
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (newPageNumber - 1) * Number(newRowsPerPage);
      const end = start + Number(newRowsPerPage);
      setTableData(sorted.slice(start, end));
      setAllTableData(sorted);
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
      column: item.column === "name" ? "rawName" : item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  // Create Inventory Handler
  const handleCreate = async () => {
    if (!name.trim()) return;

    try {
      const res = await dispatch(
        createAwxInventory({
          name: name.trim(),
          description: description.trim(),
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create inventory";
        throw new Error(errorMsg);
      }
      showAlert("Inventory created successfully", "success");
      setName("");
      setDescription("");
      setExpand(false);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to create inventory", "error");
    } finally {
      dispatch(resetInventoryPageStatus());
    }
  };

  const handleCancelCreate = () => {
    setName("");
    setDescription("");
    setExpand(false);
  };

  return (
    <ECPBox sx={{ width: "100%" }}>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;Inventories
          </ECPTypography>
        </ECPBox>
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={12} sx={{ my: 1 }}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Accordion - Create Inventory */}
      <ECPGrid style={{ paddingTop: "0.5rem", paddingBottom: "1rem" }} size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={handleToggleAccordion}
          title="Create Inventory"
          leftIcon="AddCircleOutline"
        >
          <ECPGrid container spacing={2} sx={{ padding: "20px 4px" }}>
            <ECPGrid size={6}>
              <ECPTextField
                label="Inventory Name *"
                placeholder="Enter unique inventory name"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={6}>
              <ECPTextField
                label="Description"
                placeholder="Enter inventory description (optional)"
                variant="outlined"
                size="small"
                fullWidth
                value={description}
                onChange={(e: any) => setDescription(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={6}>
              <ECPTextField
                label="Project"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={selectedProject?.name || "-"}
              />
            </ECPGrid>

            <ECPGrid size={6}>
              <ECPTextField
                label="Organization"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={projectOrg?.awx_organization_name || "-"}
              />
            </ECPGrid>

            <ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A" }}>
                <b>Please note:</b> IAC inventories are project-scoped and shared by members of the authenticated Keystone project.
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
                    padding: "6px 12px",
                    borderRadius: "4px",
                    "&:hover": { background: "#006b87" },
                  }}
                  variant="contained"
                  label={createStatus === "loading" ? "CREATING..." : "CREATE"}
                  disabled={!name.trim() || createStatus === "loading"}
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
          columns={columns.filter((col) => col.id !== "actionButton")}
          data={tableData}
          label="Column"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      {/* Table */}
      <ECPGrid size={12}>
        <ECPBackdrop open={loadingStatus} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton={false}
          doRefresh={doRefresh}
          doPaginationAndSorting={handleSortingAndPagination}
          doClickCellLink={handleClickCellLink}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0 ? filteredData?.length : allTableData?.length || totalItems
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Edit Inventory Dialog */}
      {editingInventory && (
        <ECPDialog
          open={Boolean(editingInventory)}
          title="Edit Inventory"
          onClose={() => setEditingInventory(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Inventory Name *"
                    placeholder="Enter inventory name"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={editName}
                    onChange={(e: any) => setEditName(e.target.value)}
                  />
                </ECPGrid>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Description"
                    placeholder="Enter inventory description (optional)"
                    variant="outlined"
                    size="small"
                    fullWidth
                    multiline
                    rows={3}
                    value={editDescription}
                    onChange={(e: any) => setEditDescription(e.target.value)}
                  />
                </ECPGrid>
              </ECPGrid>
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={() => setEditingInventory(null)}
                />
                <ECPButton
                  variant="contained"
                  label={patchStatus === "loading" ? "SAVING..." : "SAVE"}
                  disabled={!editName.trim() || patchStatus === "loading"}
                  sx={{
                    backgroundColor: "#0081A7",
                    color: "#fff",
                    "&:hover": { backgroundColor: "#006b87" },
                  }}
                  onClick={handleSaveEdit}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}

      {/* Delete Inventory Confirmation Dialog */}
      {deletingInventory && (
        <ECPDialog
          open={Boolean(deletingInventory)}
          title="Delete Inventory"
          onClose={() => setDeletingInventory(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              <ECPTypography sx={{ mb: 2, fontSize: "14px" }}>
                Are you sure you want to delete inventory <b>"{deletingInventory.name}"</b>? This action cannot be undone.
              </ECPTypography>
              <ECPTypography sx={{ mb: 1, fontSize: "13px", color: "#666" }}>
                Type <b>DELETE</b> to confirm deletion:
              </ECPTypography>
              <ECPTextField
                fullWidth
                size="small"
                value={confirmDeleteText}
                onChange={(e: any) => setConfirmDeleteText(e.target.value)}
                placeholder="Type DELETE"
              />
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={() => setDeletingInventory(null)}
                />
                <ECPButton
                  variant="contained"
                  label={deleteStatus === "loading" ? "DELETING..." : "DELETE"}
                  disabled={confirmDeleteText !== "DELETE" || deleteStatus === "loading"}
                  sx={{
                    backgroundColor: "#D81C35",
                    color: "#fff",
                    "&:hover": { backgroundColor: "#b31327" },
                  }}
                  onClick={handleConfirmDelete}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}
    </ECPBox>
  );
}