// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPBackdrop,
  ECPChip,
  ECPBox,
  ECPBreadcrumb,
  ECPIcon,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPSelect,
  ECPTypography,
  DetailTabPanel,
} from "ecp-design-system";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import EditScmProjectModal from "../modals/EditScmProjectModal";
import {
  fetchAwxScmProjectsList,
  createAwxScmProject,
  deleteAwxScmProject,
  fetchAwxScmPlaybooks,
  syncAwxScmProject,
  fetchAwxScmSyncStatus,
  fetchAwxScmSyncStdout,
  resetScmProjectsPageStatus,
} from "../../slices/awx-scm-projects-slice";
import { fetchAwxProjectOrganization } from "../../slices/awx-inventory-slice";
import { fetchAwxCredentialsList } from "../../slices/awx-credential-slice";

const CONFIRM_KEYWORD = "DELETE";
const SYNC_POLL_INTERVAL_MS = 2000;
const SYNC_MAX_POLLS = 15;
const SYNC_TERMINAL_STATUSES = ["successful", "failed", "error", "canceled"];

const EMPTY_FORM = {
  name: "",
  description: "",
  scm_url: "",
  scm_branch: "",
  scm_refspec: "",
  scm_credential_id: "",
  scm_clean: false,
  scm_delete_on_update: false,
  scm_update_on_launch: false,
  allow_override: false,
};

const yesNo = (value: any) => (value ? "Yes" : "No");
const formatDate = (value: any) => (value ? new Date(value).toLocaleString() : "-");

// Builds the POST /awx/projects payload from the form state
const buildPayload = (form: typeof EMPTY_FORM) => {
  const payload: any = {
    name: form.name.trim(),
    description: form.description.trim(),
    scm_url: form.scm_url.trim(),
    scm_branch: form.scm_branch.trim(),
    scm_refspec: form.scm_refspec.trim(),
    scm_clean: form.scm_clean,
    scm_delete_on_update: form.scm_delete_on_update,
    scm_update_on_launch: form.scm_update_on_launch,
    allow_override: form.allow_override,
  };
  if (String(form.scm_credential_id).trim() !== "") {
    payload.scm_credential_id = Number(form.scm_credential_id);
  }
  return payload;
};

// Playbook API returns: { data: [{ name: "script.yaml" }], status, error }
// Accepts a bare array or { data: [...] }, and string or { name } items
const normalizePlaybooks = (raw: any): { id: number; name: string }[] => {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
  return list.map((item: any, index: number) => ({
    id: index,
    name: typeof item === "string" ? item : item?.name || "-",
  }));
};

const CheckField = ({ label, helper, checked, onChange }: any) => (
  <label
    style={{
      display: "flex",
      alignItems: "flex-start",
      gap: 8,
      fontSize: 13,
      color: "#1A1A1A",
      cursor: "pointer",
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{ marginTop: 3 }}
    />
    <span>
      <b>{label}</b>
      <br />
      <span style={{ color: "#666" }}>{helper}</span>
    </span>
  </label>
);

export default function AwxScmProjectsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const scmProjects = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.scmProjectsList || []
  );
  const totalScmProjects = useSelector(
    (state: RootState) =>
      state?.awxScmProjectsReducer?.items?.totalScmProjects || scmProjects.length
  );
  const playbooks = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.playbooks
  );
  const syncStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.syncStatus
  );
  const syncStdout = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.syncStdout
  );
  const loadingStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.scmProjectsListStatus === "loading"
  );
  const scmProjectsListStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.scmProjectsListStatus
  );
  const playbooksLoading = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.playbooksStatus === "loading"
  );
  const createStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.createScmProjectStatus
  );
  const deleteStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.deleteScmProjectStatus
  );
  const patchLoading = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.patchScmProjectStatus === "loading"
  );
  const apiError = useSelector((state: RootState) => state?.awxScmProjectsReducer?.error);
  const projectOrg = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.projectOrganization
  );
  const selectedProject = useSelector(
    (state: RootState) => state?.loginReducer?.items?.selected_project
  );
  const credentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialsList || []
  );

  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // Alert state
  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | "warning" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);
  const mountedRef = useRef<boolean>(true);

  // Create form state (Accordion)
  const [expand, setExpand] = useState<boolean>(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  // Row action state
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [deletingProject, setDeletingProject] = useState<any | null>(null);
  const [playbooksProject, setPlaybooksProject] = useState<any | null>(null);
  const [syncStatusProject, setSyncStatusProject] = useState<any | null>(null);
  const [syncingProjectId, setSyncingProjectId] = useState<number | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState<string>("");

  // Success/info auto-dismiss after 5s, errors after 60s
  const showAlert = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "info"
  ) => {
    if (alertTimer.current) clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(
      () => setAlert({ message: "", type: undefined }),
      type === "error" ? 60000 : 5000
    );
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (alertTimer.current) clearTimeout(alertTimer.current);
    };
  }, []);

  useEffect(() => {
    if (apiError) {
      showAlert(typeof apiError === "string" ? apiError : JSON.stringify(apiError), "error");
    }
  }, [apiError]);

  const updateField = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // Helper: map status → ECPChip color
  const statusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "success":
      case "completed":
      case "synced":
        return "success";
      case "running":
      case "in_progress":
      case "syncing":
        return "info";
      case "failed":
      case "error":
        return "error";
      case "warning":
        return "warning";
      default:
        return "default";
    }
  };

  // Helper: small uppercase section label
  const SectionLabel = ({ children }) => (
    <ECPTypography
      sx={{
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "#8A8A8A",
        mb: 1,
      }}
    >
      {children}
    </ECPTypography>
  );

  // Helper: fixed-size icon wrapper (ECPIcon only accepts iconName)
  const IconSm = ({ iconName }) => (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 16,
        height: 16,
        fontSize: 16,
        lineHeight: 1,
      }}
    >
      <ECPIcon iconName={iconName} />
    </span>
  );

  const columns = [
    { id: "name", label: "Project Name", type: "link", disablePadding: false, isLink: true, link: "/iac/scm-projects" },
    { id: "description", label: "Description", type: "text", disablePadding: false },
    { id: "scm_url", label: "SCM URL", type: "text", disablePadding: false },
    { id: "scm_branch", label: "Branch", type: "text", disablePadding: false },
    { id: "status", label: "Status", type: "text", disablePadding: false },
    { id: "modified", label: "Updated", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false },
  ];

  const handleClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo.id}`);
  };

  const playbookColumns = [
    { id: "name", label: "Playbook Name", type: "text", disablePadding: false },
  ];

  const loadData = () => {
    if (scmProjectsListStatus === "idle") {
      dispatch(fetchAwxScmProjectsList({ page: 1, page_size: 25 }));
      dispatch(fetchAwxProjectOrganization());
      dispatch(fetchAwxCredentialsList({ page: 1, page_size: 100 }));
    }
  };

  const doRefresh = () => {
    dispatch(fetchAwxScmProjectsList({ page: 1, page_size: 25 }));
    dispatch(fetchAwxProjectOrganization());
    dispatch(fetchAwxCredentialsList({ page: 1, page_size: 100 }));
  };

  useEffect(() => {
    loadData();
  }, [dispatch, scmProjectsListStatus]);

  // Credential options: the user sees the name, the form stores the id
  const credentialOptions = (Array.isArray(credentials) ? credentials : []).map(
    (cred: any) => ({
      label: cred.display_name || cred.name,
      value: String(cred.id),
    })
  );

  // ---------- Row actions ----------

  const openPlaybooks = (item: any) => {
    setPlaybooksProject(item);
    dispatch(fetchAwxScmPlaybooks(Number(item.id)));
  };

  const loadSyncInfo = (projectId: number) => {
    dispatch(fetchAwxScmSyncStatus({ scm_project_id: Number(projectId) }));
    dispatch(fetchAwxScmSyncStdout({ scm_project_id: Number(projectId) }));
  };

  const openSyncStatus = (item: any) => {
    setSyncStatusProject(item);
    loadSyncInfo(item.id);
  };

  // Polls the sync status until the update reaches a terminal state
  const pollSyncStatus = async (projectId: number, updateId: number | null) => {
    for (let attempt = 0; attempt < SYNC_MAX_POLLS; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, SYNC_POLL_INTERVAL_MS));
      if (!mountedRef.current) return null;
      const statusRes: any = await dispatch(
        fetchAwxScmSyncStatus({ scm_project_id: Number(projectId), update_id: updateId })
      );
      if (statusRes?.error) {
        throw new Error(
          statusRes.payload || statusRes.error.message || "Failed to fetch sync status"
        );
      }
      const st = statusRes.payload;
      if (
        st &&
        (st.complete || st.failed || st.successful || SYNC_TERMINAL_STATUSES.includes(st.status))
      ) {
        return st;
      }
    }
    return null;
  };

  const handleSync = async (item: any) => {
    if (!item?.id || syncingProjectId !== null) return;
    setSyncingProjectId(item.id);
    try {
      const res: any = await dispatch(syncAwxScmProject(Number(item.id)));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to trigger synchronization";
        throw new Error(errorMsg);
      }
      const updateId = res.payload?.update_id ?? res.payload?.data?.[0]?.update_id ?? null;
      const jobId = res.payload?.job_id ?? res.payload?.data?.[0]?.job_id ?? res.payload?.id ?? null;

      showAlert(`Synchronization initiated for ${item.name}`, "info");

      const st = await pollSyncStatus(item.id, updateId);
      if (!mountedRef.current) return;

      if (!st) {
        showAlert(
          `Synchronization of ${item.name} is still running. Use "View Sync Status" for progress.`,
          "info"
        );
      } else if (st.failed || st.status === "failed" || st.status === "error") {
        showAlert(`Synchronization of ${item.name} ${st.status || "failed"}`, "error");
      } else {
        const elapsed = st.elapsed ? ` in ${st.elapsed}s` : "";
        showAlert(
          `Synchronization of ${item.name} ${st.status || "successful"}${elapsed}`,
          "success"
        );
        // Redirect to job history details on successful sync
        if (jobId) {
          navigate(`/iac/job-history/${jobId}`);
        } else if (updateId) {
          // If no job_id, try using update_id as fallback
          navigate(`/iac/job-history/${updateId}`);
        }
      }

      dispatch(fetchAwxScmSyncStdout({ scm_project_id: Number(item.id), update_id: updateId }));
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to trigger synchronization", "error");
    } finally {
      if (mountedRef.current) setSyncingProjectId(null);
      dispatch(resetScmProjectsPageStatus());
    }
  };

  // ---------- Table rows ----------

  useEffect(() => {
    if (Array.isArray(scmProjects)) {
      const formattedRows = scmProjects.map((item) => ({
        id: item.id,
        name: item.name,
        rawName: item.name,
        description: item.description || "-",
        scm_url: item.scm_url || "-",
        scm_branch: item.scm_branch || "-",
        status: item.status || "-",
        modified: item.modified ? new Date(item.modified).toLocaleDateString() : "-",
        actionButton: (
          <ECPSplitButtonV2
            label={syncingProjectId === item.id ? "Syncing..." : "Sync"}
            actions={[
              {
                id: "details",
                label: "View Details",
                onClick: () => navigate(`/iac/scm-projects/${item.id}`),
              },
              {
                id: "playbooks",
                label: "View Playbooks",
                onClick: () => openPlaybooks(item),
              },
              {
                id: "sync-status",
                label: "View Sync Status",
                onClick: () => openSyncStatus(item),
              },
              {
                id: "edit",
                label: "Edit",
                onClick: () => setEditingProject(item),
              },
              {
                id: "delete",
                label: "Delete",
                itemListColor: "#D81C35",
                onClick: () => {
                  setDeletingProject(item);
                  setConfirmDeleteText("");
                },
              },
            ]}
            labelColor="black"
            onMainBtnClick={() => handleSync(item)}
            disabled={syncingProjectId !== null}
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
  }, [scmProjects, pageNumber, rowsPerPage, navigate, syncingProjectId]);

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
      // The name column holds a React element, so sort on the raw string
      const sortKey = orderBy === "name" ? "rawName" : orderBy;
      const sorted = sortTableData(allTableData, order, sortKey);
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

  // Accordion toggle
  const handleToggleAccordion = () => setExpand((prev) => !prev);

  const isFormValid = form.name.trim() !== "" && form.scm_url.trim() !== "";

  // Create Project Handler
  const handleCreate = async () => {
    if (!isFormValid) return;
    try {
      const res: any = await dispatch(createAwxScmProject(buildPayload(form)));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create SCM project";
        throw new Error(errorMsg);
      }
      showAlert("SCM project created successfully", "success");
      setForm({ ...EMPTY_FORM });
      setExpand(false);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to create SCM project", "error");
    } finally {
      dispatch(resetScmProjectsPageStatus());
    }
  };

  const handleCancelCreate = () => {
    setForm({ ...EMPTY_FORM });
    setExpand(false);
  };

  // Delete Project Handler
  const handleDeleteConfirm = async () => {
    if (!deletingProject || confirmDeleteText !== CONFIRM_KEYWORD) return;
    try {
      const res: any = await dispatch(deleteAwxScmProject(deletingProject.id));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to delete SCM project";
        throw new Error(errorMsg);
      }
      showAlert("SCM project deleted successfully", "success");
      setDeletingProject(null);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to delete SCM project", "error");
    } finally {
      dispatch(resetScmProjectsPageStatus());
    }
  };

  // ---------- Dialog data ----------

  const playbookRows = normalizePlaybooks(playbooks);

  // Ignore sync data left in the store from a different project
  const matchesProject = (data: any, project: any) =>
    data && project && (data.project_id == null || String(data.project_id) === String(project.id));

  const currentSyncStatus = matchesProject(syncStatus, syncStatusProject) ? syncStatus : null;
  const currentSyncStdout = matchesProject(syncStdout, syncStatusProject) ? syncStdout : null;

  const syncRows = currentSyncStatus
    ? [
        ["Status", currentSyncStatus.status || "-"],
        ["Update ID", String(currentSyncStatus.update_id ?? "-")],
        ["Failed", yesNo(currentSyncStatus.failed)],
        ["Started", formatDate(currentSyncStatus.started)],
        ["Finished", formatDate(currentSyncStatus.finished)],
        ["Revision", currentSyncStatus.scm_revision || "-"],
      ]
    : [];

  return (
    <ECPBox sx={{ width: "100%" }}>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;SCM Projects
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

      {/* Accordion - Create SCM Project */}
      <ECPGrid style={{ paddingTop: "0.5rem", paddingBottom: "1rem" }} size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={handleToggleAccordion}
          title="Create SCM Project"
          leftIcon="AddCircleOutline"
        >
          {/* 12-column grid: size={3} = 4 inputs per row */}
          <ECPGrid container spacing={2} sx={{ padding: "20px 4px" }}>
            {/* Row 1 */}
            <ECPGrid size={3}>
              <ECPTextField
                label="Project Name *"
                placeholder="Enter unique project name"
                variant="outlined"
                size="small"
                fullWidth
                value={form.name}
                onChange={(e: any) => updateField("name", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Description"
                placeholder="Enter project description"
                variant="outlined"
                size="small"
                fullWidth
                value={form.description}
                onChange={(e: any) => updateField("description", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="SCM URL *"
                placeholder="https://github.com/org/repo.git"
                variant="outlined"
                size="small"
                fullWidth
                value={form.scm_url}
                onChange={(e: any) => updateField("scm_url", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="SCM Branch"
                placeholder="main"
                variant="outlined"
                size="small"
                fullWidth
                value={form.scm_branch}
                onChange={(e: any) => updateField("scm_branch", e.target.value)}
              />
            </ECPGrid>

            {/* Row 2 */}
            <ECPGrid size={3}>
              <ECPTextField
                label="SCM Refspec"
                placeholder="Optional refspec"
                variant="outlined"
                size="small"
                fullWidth
                value={form.scm_refspec}
                onChange={(e: any) => updateField("scm_refspec", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="SCM Credential"
                placeholder="Select credential (optional)"
                options={credentialOptions}
                value={form.scm_credential_id}
                onSelect={(value: any) => updateField("scm_credential_id", value)}
                allowEmpty
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Project"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={selectedProject?.name || "-"}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Organization"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={projectOrg?.awx_organization_name || "-"}
              />
            </ECPGrid>

            {/* Row 3: checkboxes */}
            <ECPGrid size={3}>
              <CheckField
                label="Clean"
                helper="Remove local modifications before each update"
                checked={form.scm_clean}
                onChange={(v: boolean) => updateField("scm_clean", v)}
              />
            </ECPGrid>
            <ECPGrid size={3}>
              <CheckField
                label="Delete on update"
                helper="Delete the local repository before each update"
                checked={form.scm_delete_on_update}
                onChange={(v: boolean) => updateField("scm_delete_on_update", v)}
              />
            </ECPGrid>
            <ECPGrid size={3}>
              <CheckField
                label="Update on launch"
                helper="Refresh the project before every job that uses it"
                checked={form.scm_update_on_launch}
                onChange={(v: boolean) => updateField("scm_update_on_launch", v)}
              />
            </ECPGrid>
            <ECPGrid size={3}>
              <CheckField
                label="Allow branch override"
                helper="Let job templates use a different branch or revision"
                checked={form.allow_override}
                onChange={(v: boolean) => updateField("allow_override", v)}
              />
            </ECPGrid>

            <ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A" }}>
                <b>Please note:</b> IAC SCM projects are project-scoped and shared by members of
                the authenticated Keystone project. The IAC organization is resolved automatically
                by the backend.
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
                  disabled={!isFormValid || createStatus === "loading"}
                  onClick={handleCreate}
                />
                <ECPButton variant="outlined" label="CANCEL" onClick={handleCancelCreate} />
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
        <ECPBackdrop open={loadingStatus || deleteStatus === "loading" || patchLoading} />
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
            filteredData?.length > 0
              ? filteredData?.length
              : allTableData?.length || totalScmProjects
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Edit Modal */}
      {editingProject && (
        <EditScmProjectModal
          open={Boolean(editingProject)}
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onSuccess={() => {
            showAlert("SCM project updated successfully", "success");
            setEditingProject(null);
            loadData();
          }}
        />
      )}

      {/* View Playbooks Dialog */}
      {playbooksProject && (
        <ECPDialog
          open={Boolean(playbooksProject)}
          title={`Playbooks - ${playbooksProject.name}`}
          onClose={() => setPlaybooksProject(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              {playbooksLoading ? (
                <ECPTypography sx={{ fontSize: "14px", color: "#666" }}>
                  Loading playbooks...
                </ECPTypography>
              ) : (
                <ECPTable
                  columns={playbookColumns}
                  rows={playbookRows}
                  showRefreshButton
                  doRefresh={() => dispatch(fetchAwxScmPlaybooks(Number(playbooksProject.id)))}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={playbookRows.length}
                  pageSize={Utils?.constants?.pageSize}
                />
              )}
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                <ECPButton
                  variant="outlined"
                  label="CLOSE"
                  onClick={() => setPlaybooksProject(null)}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}

      {/* View Sync Status Dialog */}
      {syncStatusProject && (
        <ECPDialog
          sx={{
            "& .MuiDialog-paper": {
              width: "min(760px, 92vw)",
              maxWidth: "92vw",
              maxHeight: "70vh",
              borderRadius: "12px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          }}
          open={Boolean(syncStatusProject)}
          hideCloseButton // see note below
          title={
            <ECPBox
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                width: "100%",
              }}
            >
              {/* Left: title + chips */}
              <ECPBox
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  flexWrap: "wrap",
                  minWidth: 0,
                }}
              >
                <ECPTypography
                  sx={{ fontSize: "16px", fontWeight: 600, whiteSpace: "nowrap" }}
                >
                  Sync Status
                </ECPTypography>
                <ECPChip
                  label={syncStatusProject.name}
                  size="small"
                  color="default"
                  variant="outlined"
                  sx={{ fontWeight: 500 }}
                />
                {currentSyncStatus?.status && (
                  <ECPChip
                    label={currentSyncStatus.status}
                    size="small"
                    color={statusColor(currentSyncStatus.status)}
                    sx={{
                      textTransform: "capitalize",
                      fontWeight: 600,
                      letterSpacing: "0.02em",
                    }}
                  />
                )}
              </ECPBox>

              {/* Right: header actions */}
              <ECPBox
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{ cursor: "pointer" }}
                  onClick={() => loadSyncInfo(syncStatusProject.id)}
                >
                  <ECPIcon iconName="refresh" />
                </div>{" "}
                <div
                  style={{ cursor: "pointer" }}
                  onClick={() => setSyncStatusProject(null)}
                >
                  {" "}
                  <ECPIcon iconName="close" />
                </div>
              </ECPBox>
            </ECPBox>
          }
          onClose={() => setSyncStatusProject(null)}
          body={
            <ECPBox
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                minHeight: 0,
              }}
            >
              {/* ---- Scrollable content ---- */}
              <ECPBox sx={{ flex: 1, overflowY: "auto", px: 3, pt: 1, pb: 3 }}>
                {currentSyncStatus ? (
                  <>
                    <SectionLabel>Details</SectionLabel>
                    <DetailTabPanel rows={syncRows} columns={8} />
                  </>
                ) : (
                  <ECPBox
                    sx={{
                      mb: 2,
                      p: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      border: "1px solid #90CAF9",
                      borderRadius: "8px",
                      backgroundColor: "#E3F2FD",
                      color: "#0D47A1",
                    }}
                  >
                    <ECPTypography sx={{ fontSize: "14px", fontWeight: 500 }}>
                      No sync information available. Use Sync to start a synchronization.
                    </ECPTypography>
                  </ECPBox>
                )}

                {currentSyncStdout && (
                  <ECPBox sx={{ mt: 3 }}>
                    <ECPBox
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <SectionLabel>Output</SectionLabel>
                      <ECPButton
                        variant="text"
                        icon={<IconSm iconName="copy" />}
                        label="COPY"
                        onClick={() =>
                          navigator.clipboard?.writeText(
                            currentSyncStdout.stdout || ""
                          )
                        }
                      />
                    </ECPBox>
                    <ECPBox
                      sx={{
                        p: 2,
                        border: "1px solid #E4E4E7",
                        borderRadius: "8px",
                        backgroundColor: "#FAFAFA",
                        fontFamily:
                          'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      }}
                    >
                      <pre
                        style={{
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word",
                          fontSize: "12px",
                          lineHeight: 1.5,
                          margin: 0,
                          color: "#333",
                        }}
                      >
                        {currentSyncStdout.stdout || "No output available"}
                      </pre>
                    </ECPBox>
                  </ECPBox>
                )}
              </ECPBox>
            </ECPBox>
          }
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deletingProject && (
        <ECPDialog
          open={Boolean(deletingProject)}
          title="Delete SCM Project"
          sx={{
            "& .MuiDialog-paper": {
              width: "min(760px, 92vw)",
              maxWidth: "70vw",
              maxHeight: "70vh",
              borderRadius: "12px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          }}
          onClose={() => setDeletingProject(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              <ECPTypography sx={{ mb: 2, fontSize: "14px" }}>
                Are you sure you want to delete SCM project <b>{deletingProject.name}</b>? This
                action cannot be undone.
              </ECPTypography>
              <ECPTypography sx={{ mb: 1, fontSize: "13px", color: "#666" }}>
                Type <b>{CONFIRM_KEYWORD}</b> to confirm deletion:
              </ECPTypography>
              <ECPTextField
                fullWidth
                size="small"
                value={confirmDeleteText}
                onChange={(e: any) => setConfirmDeleteText(e.target.value)}
                placeholder={`Type ${CONFIRM_KEYWORD}`}
              />
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={() => setDeletingProject(null)}
                />
                <ECPButton
                  variant="contained"
                  label={deleteStatus === "loading" ? "DELETING..." : "DELETE"}
                  disabled={confirmDeleteText !== CONFIRM_KEYWORD || deleteStatus === "loading"}
                  sx={{
                    backgroundColor: "#D81C35",
                    color: "#fff",
                    "&:hover": { backgroundColor: "#b31327" },
                  }}
                  onClick={handleDeleteConfirm}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}
    </ECPBox>
  );
}