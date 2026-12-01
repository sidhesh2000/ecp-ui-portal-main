// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
  ECPSelect,
} from "ecp-design-system";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import EditJobTemplateModal from "../modals/EditJobTemplateModal";
import {
  fetchAwxJobTemplatesList,
  createAwxJobTemplate,
  deleteAwxJobTemplate,
  launchAwxJobTemplate,
  resetJobTemplatesPageStatus,
} from "../../slices/awx-job-templates-slice";
import { fetchAwxProjectOrganization, fetchAwxInventoriesList } from "../../slices/awx-inventory-slice";
import { fetchAwxCredentialsList } from "../../slices/awx-credential-slice";
import { fetchAwxScmProjectsList, fetchAwxScmPlaybooks } from "../../slices/awx-scm-projects-slice";

const CONFIRM_KEYWORD = "DELETE";
const MAX_STATUS_BOXES = 10;

const EMPTY_FORM = {
  name: "",
  description: "",
  job_type: "run",
  inventory_id: "",
  project_id: "",
  playbook: "",
  machine_credential_id: "",
  forks: "0",
  limit: "",
  verbosity: "0",
  job_tags: "",
  skip_tags: "",
  timeout: "0",
  become_enabled: false,
  diff_mode: false,
  extra_vars: {},
};

const JOB_TYPE_OPTIONS = [
  { label: "Run", value: "run" },
  { label: "Check", value: "check" },
];

const VERBOSITY_OPTIONS = [
  { label: "0 (Normal)", value: "0" },
  { label: "1 (Verbose)", value: "1" },
  { label: "2 (More Verbose)", value: "2" },
  { label: "3 (Debug)", value: "3" },
  { label: "4 (Connection Debug)", value: "4" },
  { label: "5 (WinRM Debug)", value: "5" },
];

const buildPayload = (form: typeof EMPTY_FORM) => {
  const payload: any = {
    name: form.name.trim(),
    description: form.description.trim(),
    job_type: form.job_type,
    playbook: form.playbook.trim(),
    forks: Number(form.forks) || 0,
    limit: form.limit.trim(),
    verbosity: Number(form.verbosity) || 0,
    job_tags: form.job_tags.trim(),
    skip_tags: form.skip_tags.trim(),
    timeout: Number(form.timeout) || 0,
    become_enabled: form.become_enabled,
    diff_mode: form.diff_mode,
    extra_vars: form.extra_vars,
  };
  if (String(form.inventory_id).trim() !== "") {
    payload.inventory_id = Number(form.inventory_id);
  }
  if (String(form.project_id).trim() !== "") {
    payload.project_id = Number(form.project_id);
  }
  if (String(form.machine_credential_id).trim() !== "") {
    payload.machine_credential_id = Number(form.machine_credential_id);
  }
  return payload;
};

// launch response shape varies, so check every likely spot for the new job id
const extractJobId = (p: any) =>
  p?.data?.[0]?.job ?? p?.data?.[0]?.id ?? p?.data?.job ?? p?.data?.id ?? p?.job ?? p?.id;

// green = successful, red = failed/error, amber = anything else (running, canceled...)
const statusBoxColor = (status: any) => {
  const s = String(status || "").toLowerCase();
  if (s === "successful") return "#5CB85C";
  if (s === "failed" || s === "error") return "#D9534F";
  return "#E8A33D";
};

// UTC from the API -> viewer's local time; running jobs have no finished time yet
const formatFinished = (iso: any) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "—";

// 10 small boxes beside the template name. Renders nothing when there are no recent jobs.
// Hovering a box shows a tooltip with Job ID, Status and Finished.
const RecentJobBoxes = ({ jobs, onOpen }: any) => {
  const [tip, setTip] = useState<{ x: number; y: number; job: any } | null>(null);

  if (!Array.isArray(jobs) || jobs.length === 0) return null;
  const shown = jobs.slice(0, MAX_STATUS_BOXES);
  const slots = Array.from({ length: MAX_STATUS_BOXES }, (_, i) => shown[i] || null);

  const showTip = (e: any, job: any) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ x: r.left + r.width / 2, y: r.top, job });
  };

  return (
    <ECPBox
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        paddingLeft: "1rem",
        paddingRight: "3rem",
      }}
    >
      {slots.map((job: any, i: number) => (
        <ECPBox
          key={job?.id ?? `empty-${i}`}
          onMouseEnter={job ? (e: any) => showTip(e, job) : undefined}
          onMouseLeave={job ? () => setTip(null) : undefined}
          onClick={
            job
              ? (e: any) => {
                  e.stopPropagation();
                  setTip(null);
                  onOpen(job.id);
                }
              : undefined
          }
          sx={{
            width: 18,
            height: 18,
            boxSizing: "border-box",
            border: "1px solid #D8D8D8",
            borderRadius: "2px",
            background: job
              ? `linear-gradient(to bottom, ${statusBoxColor(job.status)} 50%, #F2F2F2 50%)`
              : "#F2F2F2",
            cursor: job ? "pointer" : "default",
            "&:hover": job ? { borderColor: "#888" } : {},
          }}
        />
      ))}

      {tip &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: "fixed",
              left: tip.x,
              top: tip.y,
              transform: "translate(-50%, calc(-100% - 8px))",
              background: "#1F2937",
              color: "#fff",
              padding: "8px 10px",
              borderRadius: 6,
              fontSize: 12,
              lineHeight: 1.6,
              whiteSpace: "nowrap",
              pointerEvents: "none",
              zIndex: 20000,
              boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            }}
          >
            <div>
              <span style={{ color: "#9CA3AF" }}>Job ID:</span> {tip.job.id}
            </div>
            <div>
              <span style={{ color: "#9CA3AF" }}>Status:</span> {tip.job.status}
            </div>
            <div>
              <span style={{ color: "#9CA3AF" }}>Finished:</span> {formatFinished(tip.job.finished)}
            </div>
          </div>,
          document.body
        )}
    </ECPBox>
  );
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

export default function AwxJobTemplatesList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const jobTemplates = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.items?.jobTemplatesList || []
  );
  const totalJobTemplates = useSelector(
    (state: RootState) =>
      state?.awxJobTemplatesReducer?.items?.totalJobTemplates || jobTemplates.length
  );
  const loadingStatus = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.jobTemplatesListStatus === "loading"
  );
  const jobTemplatesListStatus = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.jobTemplatesListStatus
  );
  const createStatus = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.createJobTemplateStatus
  );
  const deleteStatus = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.deleteJobTemplateStatus
  );
  const patchLoading = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.patchJobTemplateStatus === "loading"
  );
  const apiError = useSelector((state: RootState) => state?.awxJobTemplatesReducer?.error);
  const projectOrg = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.projectOrganization
  );
  const selectedProject = useSelector(
    (state: RootState) => state?.loginReducer?.items?.selected_project
  );
  const inventories = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.inventoriesList || []
  );
  const inventoriesStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.inventoriesListStatus
  );
  const credentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialsList || []
  );
  const credentialsStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialsListStatus
  );
  const scmProjects = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.scmProjectsList || []
  );
  const scmProjectsStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.scmProjectsListStatus
  );
  const playbooks = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.playbooks || []
  );
  const playbooksLoading = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.playbooksStatus === "loading"
  );

  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | "warning" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);
  const mountedRef = useRef<boolean>(true);

  const [expand, setExpand] = useState<boolean>(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  const [editingTemplate, setEditingTemplate] = useState<any | null>(null);
  const [deletingTemplate, setDeletingTemplate] = useState<any | null>(null);
  const [launchingTemplateId, setLaunchingTemplateId] = useState<number | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState<string>("");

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

  // Name is a text column: the cell renders its own link (styled like the Inventories link)
  // next to the status boxes, so hovering/clicking a box never touches the name link.
  const columns = [
    { id: "name", label: "Template Name", type: "text", disablePadding: false },
    { id: "description", label: "Description", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false },
  ];

  const loadData = () => {
    if (jobTemplatesListStatus === "idle") {
      dispatch(fetchAwxJobTemplatesList({ page: 1, page_size: 25 }));
      dispatch(fetchAwxProjectOrganization());
    }
  };

  const doRefresh = () => {
    dispatch(fetchAwxJobTemplatesList({ page: 1, page_size: 25 }));
    dispatch(fetchAwxProjectOrganization());
  };

  useEffect(() => {
    loadData();
  }, [dispatch, jobTemplatesListStatus]);

  useEffect(() => {
    // Load dropdown data when component mounts (only once)
    if (inventoriesStatus === "idle") {
      dispatch(fetchAwxInventoriesList({ page: 1, page_size: 25 }));
    }
    if (credentialsStatus === "idle") {
      dispatch(fetchAwxCredentialsList({ page: 1, page_size: 25 }));
    }
    if (scmProjectsStatus === "idle") {
      dispatch(fetchAwxScmProjectsList({ page: 1, page_size: 25 }));
    }
  }, [dispatch, inventoriesStatus, credentialsStatus, scmProjectsStatus]);

  useEffect(() => {
    // Fetch playbooks when a project is selected
    if (form.project_id) {
      dispatch(fetchAwxScmPlaybooks(Number(form.project_id)));
    }
  }, [dispatch, form.project_id]);

  // Launch: starts the job, then redirects to the job history details page
  const handleLaunch = async (item: any) => {
    if (!item?.id || launchingTemplateId !== null) return;
    setLaunchingTemplateId(item.id);
    try {
      const res: any = await dispatch(launchAwxJobTemplate(Number(item.id)));
      if (res?.error) {
        const errorMsg =
          typeof res.payload === "string"
            ? res.payload
            : res.payload?.message || res.error?.message || "Failed to launch job template";
        throw new Error(errorMsg);
      }
      const jobId = extractJobId(res.payload);
      if (jobId) {
        navigate(`/iac/job-history/${jobId}`);
      } else {
        showAlert(`Job template ${item.name} launched, but the job id was not returned`, "warning");
      }
    } catch (err: any) {
      showAlert(err?.message || "Failed to launch job template", "error");
    } finally {
      if (mountedRef.current) setLaunchingTemplateId(null);
      dispatch(resetJobTemplatesPageStatus());
    }
  };

  useEffect(() => {
    if (Array.isArray(jobTemplates)) {
      const formattedRows = jobTemplates.map((item) => {
        return {
          id: item.id,
          // name link + the 10 status boxes are siblings in the same cell
          name: (
            <ECPBox sx={{ display: "flex", alignItems: "center" }}>
              <ECPBox
                component="button"
                type="button"
                onClick={(e: any) => {
                  e.stopPropagation();
                  navigate(`/iac/job-templates/${item.id}`);
                }}
                sx={{
                  p: 0,
                  m: 0,
                  border: 0,
                  background: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: "0.875rem",
                  lineHeight: 1.43,
                  letterSpacing: "0.01071em",
                  textAlign: "left",
                  color: "#0076CE",
                  "&:hover": { color: "#005B88", textDecoration: "underline" },
                }}
              >
                {item.name}
              </ECPBox>
              <RecentJobBoxes
                jobs={item.recent_jobs}
                onOpen={(jobId: number) => navigate(`/iac/job-history/${jobId}`)}
              />
            </ECPBox>
          ),
          rawName: item.name,
          description: item.description || "-",
          actionButton: (
            <ECPSplitButtonV2
              label={launchingTemplateId === item.id ? "Launching..." : "Launch"}
              actions={[
                {
                  id: "details",
                  label: "View Details",
                  onClick: () => navigate(`/iac/job-templates/${item.id}`),
                },
                {
                  id: "edit",
                  label: "Edit",
                  onClick: () => setEditingTemplate(item),
                },
                {
                  id: "delete",
                  label: "Delete",
                  itemListColor: "#D81C35",
                  onClick: () => {
                    setDeletingTemplate(item);
                    setConfirmDeleteText("");
                  },
                },
              ]}
              labelColor="black"
              onMainBtnClick={() => handleLaunch(item)}
              disabled={launchingTemplateId !== null}
            />
          ),
        };
      });

      setAllTableData(formattedRows);
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setTableData(formattedRows.slice(start, end));
    } else {
      setAllTableData([]);
      setTableData([]);
    }
  }, [jobTemplates, pageNumber, rowsPerPage, navigate, launchingTemplateId]);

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

  const handleToggleAccordion = () => setExpand((prev) => !prev);

  const isFormValid =
    form.name.trim() !== "" &&
    form.inventory_id &&
    form.project_id &&
    form.playbook.trim() !== "";

  const handleCreate = async () => {
    if (!isFormValid) return;
    try {
      const res: any = await dispatch(createAwxJobTemplate(buildPayload(form)));
      if (res?.error) {
        const errorMsg =
          typeof res.payload === "string"
            ? res.payload
            : res.payload?.message || res.error?.message || "Failed to create job template";
        throw new Error(errorMsg);
      }
      showAlert("Job template created successfully", "success");
      setForm({ ...EMPTY_FORM });
      setExpand(false);
      doRefresh();
    } catch (err: any) {
      showAlert(err?.message || "Failed to create job template", "error");
    } finally {
      dispatch(resetJobTemplatesPageStatus());
    }
  };

  const handleCancelCreate = () => {
    setForm({ ...EMPTY_FORM });
    setExpand(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTemplate || confirmDeleteText !== CONFIRM_KEYWORD) return;
    try {
      const res: any = await dispatch(deleteAwxJobTemplate(deletingTemplate.id));
      if (res?.error) {
        const errorMsg =
          typeof res.payload === "string"
            ? res.payload
            : res.payload?.message || res.error?.message || "Failed to delete job template";
        throw new Error(errorMsg);
      }
      showAlert("Job template deleted successfully", "success");
      setDeletingTemplate(null);
      doRefresh();
    } catch (err: any) {
      showAlert(err?.message || "Failed to delete job template", "error");
    } finally {
      dispatch(resetJobTemplatesPageStatus());
    }
  };

  return (
    <ECPBox sx={{ width: "100%" }}>
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;Job Templates
          </ECPTypography>
        </ECPBox>
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {alert.message && (
        <ECPGrid size={12} sx={{ my: 1 }}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      <ECPGrid style={{ paddingTop: "0.5rem", paddingBottom: "1rem" }} size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={handleToggleAccordion}
          title="Create Job Template"
          leftIcon="AddCircleOutline"
        >
          <ECPGrid container spacing={1.5} sx={{ padding: "10px 8px" }}>
            <ECPGrid size={3}>
              <ECPTextField
                label="Template Name *"
                placeholder="Enter template name"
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
                placeholder="Enter description"
                variant="outlined"
                size="small"
                fullWidth
                value={form.description}
                onChange={(e: any) => updateField("description", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Job Type"
                value={form.job_type}
                onChange={(e: any) => updateField("job_type", e.target.value)}
                options={JOB_TYPE_OPTIONS}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Inventory"
                value={form.inventory_id}
                onChange={(e: any) => updateField("inventory_id", e.target.value)}
                options={inventories.map((inv: any) => ({
                  label: inv.name,
                  value: String(inv.id),
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Project"
                value={form.project_id}
                onChange={(e: any) => {
                  updateField("project_id", e.target.value);
                  // Reset playbook when project changes
                  updateField("playbook", "");
                }}
                options={scmProjects.map((proj: any) => ({
                  label: proj.name,
                  value: String(proj.id),
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Playbook"
                value={form.playbook}
                onChange={(e: any) => updateField("playbook", e.target.value)}
                options={playbooks.map((playbook: any) => ({
                  label: playbook.name,
                  value: playbook.name,
                }))}
                size="small"
                fullWidth
                disabled={!form.project_id || playbooksLoading}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Machine Credential"
                value={form.machine_credential_id}
                onChange={(e: any) => updateField("machine_credential_id", e.target.value)}
                options={credentials.map((cred: any) => ({
                  label: cred.name,
                  value: String(cred.id),
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Forks"
                placeholder="0"
                variant="outlined"
                size="small"
                fullWidth
                value={form.forks}
                onChange={(e: any) => updateField("forks", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Limit"
                placeholder="Enter limit"
                variant="outlined"
                size="small"
                fullWidth
                value={form.limit}
                onChange={(e: any) => updateField("limit", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Verbosity"
                value={form.verbosity}
                onChange={(e: any) => updateField("verbosity", e.target.value)}
                options={VERBOSITY_OPTIONS}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Job Tags"
                placeholder="Enter job tags"
                variant="outlined"
                size="small"
                fullWidth
                value={form.job_tags}
                onChange={(e: any) => updateField("job_tags", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Skip Tags"
                placeholder="Enter skip tags"
                variant="outlined"
                size="small"
                fullWidth
                value={form.skip_tags}
                onChange={(e: any) => updateField("skip_tags", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Timeout"
                placeholder="0"
                variant="outlined"
                size="small"
                fullWidth
                value={form.timeout}
                onChange={(e: any) => updateField("timeout", e.target.value)}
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

            <ECPGrid size={3}>
              <CheckField
                label="Become Enabled"
                helper="Run with privilege escalation"
                checked={form.become_enabled}
                onChange={(v: boolean) => updateField("become_enabled", v)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <CheckField
                label="Diff Mode"
                helper="Show differences in files"
                checked={form.diff_mode}
                onChange={(v: boolean) => updateField("diff_mode", v)}
              />
            </ECPGrid>

            <ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A" }}>
                <b>Please note:</b> IAC job templates are project-scoped and shared by members of
                the authenticated Keystone project.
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

      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter((col) => col.id !== "actionButton")}
          data={tableData}
          label="Column"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      {/* ECPTable ignores column widths, so shrink the first column (name + 10 boxes) to its content here */}
      <ECPGrid
        size={12}
        sx={{ "& tr > :first-child": { width: "1%", whiteSpace: "nowrap" } }}
      >
        <ECPBackdrop open={loadingStatus || deleteStatus === "loading" || patchLoading} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton={false}
          doRefresh={doRefresh}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0
              ? filteredData?.length
              : allTableData?.length || totalJobTemplates
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {editingTemplate && (
        <EditJobTemplateModal
          open={Boolean(editingTemplate)}
          template={editingTemplate}
          onClose={() => setEditingTemplate(null)}
          onSuccess={() => {
            showAlert("Job template updated successfully", "success");
            setEditingTemplate(null);
            doRefresh();
          }}
        />
      )}

      {deletingTemplate && (
        <ECPDialog
          open={Boolean(deletingTemplate)}
          title="Delete Job Template"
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
          onClose={() => setDeletingTemplate(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              <ECPTypography sx={{ mb: 2, fontSize: "14px" }}>
                Are you sure you want to delete job template <b>{deletingTemplate.name}</b>? This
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
                  onClick={() => setDeletingTemplate(null)}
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