// @ts-nocheck
import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPChip,
  ECPIcon,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPMiniDashboard,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTypography,
} from "ecp-design-system";
import type { DashboardItem } from "ecp-design-system";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  fetchAwxJobsList,
  fetchAwxJobStdout,
  fetchAwxJobEvents,
  cancelAwxJob,
  relaunchAwxJob,
  deleteAwxJob,
  resetJobHistoryPageStatus,
} from "../../slices/awx-job-history-slice";

const DIALOG_SX = {
  "& .MuiDialog-paper": {
    width: "min(760px, 92vw)",
    maxWidth: "92vw",
    maxHeight: "70vh",
    borderRadius: "12px",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
};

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

const statusColor = (status) => {
  switch ((status || "").toLowerCase()) {
    case "success":
    case "completed":
    case "successful":
      return "success";
    case "running":
    case "in_progress":
    case "pending":
      return "info";
    case "failed":
    case "error":
      return "error";
    case "warning":
    case "canceled":
      return "warning";
    default:
      return "default";
  }
};

// Status groups used for the summary mini dashboard
const SUCCESS_STATUSES = ["successful", "success", "completed"];
const FAILED_STATUSES = ["failed", "error"];
const RUNNING_STATUSES = ["running", "in_progress", "pending", "waiting"];

// Dialog header: title + job chip + status chip on the left, refresh + close on the right
const DialogHeader = ({ title, job, onRefresh, onClose }) => (
  <ECPBox
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 2,
      width: "100%",
    }}
  >
    <ECPBox
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        flexWrap: "wrap",
        minWidth: 0,
      }}
    >
      <ECPTypography sx={{ fontSize: "16px", fontWeight: 600, whiteSpace: "nowrap" }}>
        {title}
      </ECPTypography>
      <ECPChip
        label={job?.name}
        size="small"
        color="default"
        variant="outlined"
        sx={{ fontWeight: 500 }}
      />
      {job?.status && (
        <ECPChip
          label={job.status}
          size="small"
          color={statusColor(job.status)}
          sx={{
            textTransform: "capitalize",
            fontWeight: 600,
            letterSpacing: "0.02em",
          }}
        />
      )}
    </ECPBox>

    <ECPBox sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
      <div style={{ cursor: "pointer" }} onClick={onRefresh}>
        <ECPIcon iconName="refresh" />
      </div>
      <div style={{ cursor: "pointer" }} onClick={onClose}>
        <ECPIcon iconName="close" />
      </div>
    </ECPBox>
  </ECPBox>
);

export default function AwxJobHistoryList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const jobs = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.items?.jobsList || []
  );
  const totalJobs = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.items?.totalJobs || jobs.length
  );
  const jobStdout = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.items?.jobStdout
  );
  const jobEvents = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.items?.jobEvents || []
  );
  const loadingStatus = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.jobsListStatus === "loading"
  );
  const jobsListStatus = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.jobsListStatus
  );
  const stdoutLoading = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.jobStdoutStatus === "loading"
  );
  const eventsLoading = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.jobEventsStatus === "loading"
  );
  const cancelStatus = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.cancelJobStatus
  );
  const relaunchStatus = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.relaunchJobStatus
  );
  const apiError = useSelector((state: RootState) => state?.awxJobHistoryReducer?.error);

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

  const [cancellingJobId, setCancellingJobId] = useState<number | null>(null);
  const [relaunchingJobId, setRelaunchingJobId] = useState<number | null>(null);
  const [deletingJob, setDeletingJob] = useState<any | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState("");
  const [stdoutJob, setStdoutJob] = useState<any | null>(null);
  const [eventsJob, setEventsJob] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  // ---------- Mini dashboard ----------
  // Counts are derived from the loaded jobs (not the filtered table rows),
  // so they stay stable while the user searches/sorts the table.
  const jobCounts = useMemo(() => {
    const list = Array.isArray(jobs) ? jobs : [];
    const count = (set: string[]) =>
      list.filter((j) => set.includes((j?.status || "").toLowerCase())).length;

    const success = count(SUCCESS_STATUSES);
    const failed = count(FAILED_STATUSES);
    const running = count(RUNNING_STATUSES);

    return {
      total: totalJobs,
      success,
      failed,
      running,
      others: Math.max(list.length - success - failed - running, 0), // canceled, etc.
    };
  }, [jobs, totalJobs]);

  const dashboardItems: DashboardItem[] = [
    {
      label: "Total Jobs",
      value: jobCounts.total,
      className: "dashboard-font-value",
    },
    {
      label: "Successful",
      value: jobCounts.success,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider",
    },
    {
      label: "Failed",
      value: jobCounts.failed,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider1",
    },
    {
      label: "Running",
      value: jobCounts.running,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider2",
    },
    ...(jobCounts.others > 0
      ? [
          {
            label: "Others",
            value: jobCounts.others,
            className: "dashboard-font-value",
            showDivider: true,
            dividerClassName: "dashboard-divider3",
          },
        ]
      : []),
  ];

  // title column + (value + label) columns per item
  const dashboardSize = 1 + dashboardItems.length * 2;
  // ------------------------------------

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

  const columns = [
    { id: "name", label: "Job Name", type: "link", disablePadding: false, isLink: true, link: "/iac/job-history" },
    { id: "job_kind", label: "Job Kind", type: "text", disablePadding: false },
    { id: "status", label: "Status", type: "text", disablePadding: false },
    { id: "job_type", label: "Job Type", type: "text", disablePadding: false },
    { id: "project_name", label: "Project", type: "text", disablePadding: false },
    { id: "inventory_name", label: "Inventory", type: "text", disablePadding: false },
    { id: "started", label: "Started", type: "text", disablePadding: false },
    { id: "finished", label: "Finished", type: "text", disablePadding: false },
    { id: "elapsed", label: "Elapsed (s)", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false },
  ];

  const handleClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo.id}`);
  };

  const eventColumns = [
    { id: "event", label: "Event", type: "text", disablePadding: false },
    { id: "host_name", label: "Host", type: "text", disablePadding: false },
    { id: "task", label: "Task", type: "text", disablePadding: false },
    { id: "counter", label: "Counter", type: "text", disablePadding: false },
    { id: "stdout", label: "Output", type: "text", disablePadding: false },
  ];

  const loadData = () => {
    if (jobsListStatus === "idle") {
      dispatch(fetchAwxJobsList({ page: 1, page_size: 25 }));
    }
  };

  const doRefresh = () => {
    dispatch(fetchAwxJobsList({ page: 1, page_size: 25 }));
  };

  useEffect(() => {
    loadData();
  }, [dispatch, jobsListStatus]);

  const loadStdout = (jobId: number) => dispatch(fetchAwxJobStdout(Number(jobId)));
  const loadEvents = (jobId: number) => dispatch(fetchAwxJobEvents({ job_id: Number(jobId) }));

  const openStdout = (item: any) => {
    setStdoutJob(item);
    loadStdout(item.id);
  };

  const openEvents = (item: any) => {
    setEventsJob(item);
    loadEvents(item.id);
  };

  const handleCancel = async (item: any) => {
    if (!item?.id || cancellingJobId !== null) return;
    setCancellingJobId(item.id);
    try {
      const res: any = await dispatch(cancelAwxJob(Number(item.id)));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to cancel job";
        throw new Error(errorMsg);
      }
      showAlert(`Job ${item.name} cancelled successfully`, "success");
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to cancel job", "error");
    } finally {
      if (mountedRef.current) setCancellingJobId(null);
      dispatch(resetJobHistoryPageStatus());
    }
  };

  const handleRelaunch = async (item: any) => {
    if (!item?.id || relaunchingJobId !== null) return;
    setRelaunchingJobId(item.id);
    try {
      const res: any = await dispatch(relaunchAwxJob(Number(item.id)));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to relaunch job";
        throw new Error(errorMsg);
      }
      showAlert(`Job ${item.name} relaunched successfully`, "success");
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to relaunch job", "error");
    } finally {
      if (mountedRef.current) setRelaunchingJobId(null);
      dispatch(resetJobHistoryPageStatus());
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingJob || confirmDeleteText !== "DELETE") return;
    try {
      const res: any = await dispatch(
        deleteAwxJob({
          job_id: Number(deletingJob.id),
          job_kind: deletingJob.job_kind || "playbook",
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to delete job";
        throw new Error(errorMsg);
      }
      showAlert("Job deleted successfully", "success");
      setDeletingJob(null);
      setConfirmDeleteText("");
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to delete job", "error");
    } finally {
      dispatch(resetJobHistoryPageStatus());
    }
  };

  useEffect(() => {
    if (Array.isArray(jobs)) {
      const formattedRows = jobs.map((item) => ({
        id: item.id,
        name: item.name,
        rawName: item.name,
        job_kind: item.job_kind || "-",
        status: (
          <ECPChip
            label={item.status || "-"}
            size="small"
            color={statusColor(item.status)}
            sx={{
              textTransform: "capitalize",
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          />
        ),
        rawStatus: item.status,
        job_type: item.job_type || "-",
        project_name: item.project_name || item.summary_fields?.project?.name || "-",
        inventory_name: item.inventory_name || item.summary_fields?.inventory?.name || "-",
        started: item.started ? new Date(item.started).toLocaleString() : "-",
        finished: item.finished ? new Date(item.finished).toLocaleString() : "-",
        elapsed: item.elapsed ? item.elapsed.toFixed(2) : "-",
        actionButton: relaunchingJobId === item.id ? (
          <ECPSplitButtonV2
            label="Cancel"
            actions={[
              {
                id: "stdout",
                label: "View Stdout",
                onClick: () => openStdout(item),
              },
              {
                id: "delete",
                label: "Delete",
                itemListColor: "#D81C35",
                onClick: () => setDeletingJob(item),
              },
            ]}
            labelColor="#D81C35"
            onMainBtnClick={() => handleCancel(item)}
          />
        ) : (
          <ECPSplitButtonV2
            label="Relaunch"
            actions={[
              {
                id: "stdout",
                label: "View Stdout",
                onClick: () => openStdout(item),
              },
              {
                id: "delete",
                label: "Delete",
                itemListColor: "#D81C35",
                onClick: () => setDeletingJob(item),
              },
            ]}
            labelColor="black"
            onMainBtnClick={() => handleRelaunch(item)}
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
  }, [jobs, pageNumber, rowsPerPage, navigate, cancellingJobId, relaunchingJobId, deletingJob]);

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
      const sortKey = orderBy === "name" ? "rawName" : orderBy === "status" ? "rawStatus" : orderBy;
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
      column: item.column === "name" ? "rawName" : item.column === "status" ? "rawStatus" : item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const eventRows = jobEvents.map((evt, idx) => ({
    id: idx,
    event: evt.event_display || evt.event,
    host_name: evt.host_name || "-",
    task: evt.task || "-",
    counter: evt.counter,
    stdout: evt.stdout || "-",
  }));

  const handleCopy = () => {
        navigator.clipboard?.writeText(jobStdout?.stdout || "")
            .then(() => {
                setCopied(true);

                setTimeout(() => {
                    setCopied(false);
                }, 2000);
            });
    };

  return (
    <ECPBox sx={{ width: "100%" }}>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;Job History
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

      {/* Mini Dashboard */}
      <ECPGrid sx={{paddingTop:"0.6rem",paddingBottom:"0.6rem"}}size={12}>
        <ECPMiniDashboard
          titleTranslationKey="Job Summary"
          items={dashboardItems}
          dashboardSize={dashboardSize}
        />
      </ECPGrid>

      {/* Searching */}
      <ECPGrid sx={{ marginTop: "0.5rem" }} size={12}>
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
        <ECPBackdrop
          open={loadingStatus || cancelStatus === "loading"}
        />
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
              : allTableData?.length || totalJobs
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* View Stdout Dialog */}
      {stdoutJob && (
        <ECPDialog
          sx={DIALOG_SX}
          open={Boolean(stdoutJob)}
          hideCloseButton
          title={
            <DialogHeader
              title="Job Stdout"
              job={stdoutJob}
              onRefresh={() => loadStdout(stdoutJob.id)}
              onClose={() => setStdoutJob(null)}
            />
          }
          onClose={() => setStdoutJob(null)}
          body={
            <ECPBox
              sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}
            >
              <ECPBox sx={{ flex: 1, overflowY: "auto", px: 3, pt: 1, pb: 3 }}>
                {stdoutLoading ? (
                  <ECPTypography sx={{ fontSize: "14px", color: "#666" }}>
                    Loading stdout...
                  </ECPTypography>
                ) : (
                  <ECPBox>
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
                        // label="COPY"
                        // onClick={() => navigator.clipboard?.writeText(jobStdout?.stdout || "")}

                        label={copied ? "COPIED" : "COPY"}
                         onClick={handleCopy}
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
                        {jobStdout?.stdout || "No output available"}
                      </pre>
                    </ECPBox>
                  </ECPBox>
                )}
              </ECPBox>
            </ECPBox>
          }
        />
      )}

      {/* View Events Dialog */}
      {eventsJob && (
        <ECPDialog
          sx={DIALOG_SX}
          open={Boolean(eventsJob)}
          hideCloseButton
          title={
            <DialogHeader
              title="Job Events"
              job={eventsJob}
              onRefresh={() => loadEvents(eventsJob.id)}
              onClose={() => setEventsJob(null)}
            />
          }
          onClose={() => setEventsJob(null)}
          body={
            <ECPBox
              sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}
            >
              <ECPBox sx={{ flex: 1, overflowY: "auto", px: 3, pt: 1, pb: 3 }}>
                {eventsLoading ? (
                  <ECPTypography sx={{ fontSize: "14px", color: "#666" }}>
                    Loading events...
                  </ECPTypography>
                ) : (
                  <ECPBox>
                    <SectionLabel>Events</SectionLabel>
                    <ECPTable
                      columns={eventColumns}
                      rows={eventRows}
                      showActionButton={false}
                      pageNumber={1}
                      perPage={10}
                      totalItem={eventRows.length}
                      pageSize={Utils?.constants?.pageSize}
                    />
                  </ECPBox>
                )}
              </ECPBox>
            </ECPBox>
          }
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deletingJob && (
        <ECPDialog
          sx={DIALOG_SX}
          open={Boolean(deletingJob)}
          hideCloseButton
          title="Delete Job"
          onClose={() => {
            setDeletingJob(null);
            setConfirmDeleteText("");
          }}
          body={
            <ECPBox sx={{ px: 3, pt: 1, pb: 3 }}>
              <ECPAlert severity="warning" sx={{ mb: 2 }}>
                This action cannot be undone.
              </ECPAlert>
              <ECPTypography sx={{ fontSize: "14px", mb: 2 }}>
                Are you sure you want to delete job <strong>{deletingJob.name}</strong>?
              </ECPTypography>
              <ECPTypography sx={{ fontSize: "14px", mb: 2 }}>
                Type <strong>DELETE</strong> to confirm:
              </ECPTypography>
              <ECPBox sx={{ mb: 2 }}>
                <input
                  type="text"
                  value={confirmDeleteText}
                  onChange={(e) => setConfirmDeleteText(e.target.value)}
                  placeholder="DELETE"
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #E4E4E7",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                />
              </ECPBox>
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                <ECPButton
                  variant="outlined"
                  label="Cancel"
                  onClick={() => {
                    setDeletingJob(null);
                    setConfirmDeleteText("");
                  }}
                />
                <ECPButton
                  variant="contained"
                  label="Delete"
                  disabled={confirmDeleteText !== "DELETE"}
                  onClick={handleDeleteConfirm}
                  sx={{
                    backgroundColor: "#D81C35",
                    "&:hover": { backgroundColor: "#B5172E" },
                    "&:disabled": { backgroundColor: "#E4E4E7" },
                  }}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}
    </ECPBox>
  );
}