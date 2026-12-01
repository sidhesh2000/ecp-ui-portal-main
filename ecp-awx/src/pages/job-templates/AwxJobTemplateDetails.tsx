// @ts-nocheck
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  DetailTabPanel,
  ECPTypography,
  ECPIcon,
  ECPTable,
  ECPTableSearch,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchAwxJobTemplateDetails, fetchAwxJobTemplateJobs } from "../../slices/awx-job-templates-slice";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";

const yesNo = (value: any) => (value ? "Yes" : "No");
const formatDate = (value: any) => (value ? new Date(value).toLocaleString() : "-");

function TabPanel(props: { children?: React.ReactNode; index: number; value: number }) {
  const { children, value, index, ...other } = props;
  return (
    <div
      style={{ height: "100%" }}
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <ECPBox sx={{ height: "100%", overflowY: "auto" }}>{children}</ECPBox>
      )}
    </div>
  );
}

function primaryTabProps(index: number) {
  return {
    id: `tab-${index}`,
    "aria-controls": `tabpanel-${index}`,
  };
}

export default function AwxJobTemplateDetails() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const templateId = id;

  type RootState = ReturnType<typeof store.getState>;

  const templateDetails = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.items?.templateDetails
  );
  const detailsLoading = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.templateDetailsStatus === "loading"
  );
  const templateJobs = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.items?.templateJobs || []
  );
  const templateJobsLoading = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.templateJobsStatus === "loading"
  );
  const totalTemplateJobs = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.items?.totalTemplateJobs || 0
  );
  const jobError = useSelector((state: RootState) => state?.awxJobTemplatesReducer?.error);

  const loadData = () => {
    if (!templateId) return;
    dispatch(fetchAwxJobTemplateDetails(Number(templateId)));
    dispatch(fetchAwxJobTemplateJobs({ template_id: Number(templateId) }));
  };

  const [mainTab, setMainTab] = useState<number>(0);
  const [subTab, setSubTab] = useState<number>(0);

  // Job Status table: search / sort / pagination state
  const [jobFilters, setJobFilters] = useState<any[]>([]);
  const [jobSort, setJobSort] = useState<{ orderBy: string; order: string }>({
    orderBy: "",
    order: "asc",
  });
  const [jobPage, setJobPage] = useState<number>(1);
  const [jobRowsPerPage, setJobRowsPerPage] = useState<number>(10);

  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);

  const showAlert = (message: string, type: "success" | "error" | "info" = "info") => {
    if (alertTimer.current) clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(
      () => setAlert({ message: "", type: undefined }),
      type === "error" ? 60000 : 5000
    );
  };

  useEffect(() => {
    return () => {
      if (alertTimer.current) clearTimeout(alertTimer.current);
    };
  }, []);

  useEffect(() => {
    if (jobError) {
      showAlert(typeof jobError === "string" ? jobError : JSON.stringify(jobError), "error");
    }
  }, [jobError]);

  useEffect(() => {
    loadData();
  }, [dispatch, templateId]);

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const templateName = templateDetails?.name || "details";

  const mainTabs = ["OVERVIEW", `JOB STATUS (${totalTemplateJobs})`];

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => (
        <ECPGrid sx={{ paddingLeft: "16px", paddingRight: "16px" }}>
          <ECPGrid container justifyContent="flex-end" sx={{ mb: 1, pr: 2 }}>
            <div style={{ cursor: "pointer" }} onClick={loadData}>
              <ECPIcon iconName="refresh" />
            </div>
          </ECPGrid>
          <DetailTabPanel
            rows={[
              ["Template Name", templateDetails?.name || "-"],
              ["Template ID", String(templateDetails?.id || templateId || "-")],
              ["Description", templateDetails?.description || "-"],
              ["Job Type", templateDetails?.job_type || "-"],
              ["Inventory ID", String(templateDetails?.inventory_id || "-")],
              ["Project ID", String(templateDetails?.project_id || "-")],
              ["Playbook", templateDetails?.playbook || "-"],
              ["Machine Credential ID", String(templateDetails?.machine_credential_id || "-")],
              ["Forks", String(templateDetails?.forks || 0)],
              ["Limit", templateDetails?.limit || "-"],
              ["Verbosity", String(templateDetails?.verbosity || 0)],
              ["Job Tags", templateDetails?.job_tags || "-"],
              ["Skip Tags", templateDetails?.skip_tags || "-"],
              ["Timeout", String(templateDetails?.timeout || 0)],
              ["Become Enabled", yesNo(templateDetails?.become_enabled)],
              ["Diff Mode", yesNo(templateDetails?.diff_mode)],
              ["Status", templateDetails?.status || "-"],
              ["Organization", String(templateDetails?.organization || "-")],
              ["Created", formatDate(templateDetails?.created)],
              ["Modified", formatDate(templateDetails?.modified)],
            ]}
            columns={8}
          />
        </ECPGrid>
      ),
    },
  ];

  // Job Status Table Columns
  const jobColumns = [
    { id: "name", label: "Name", type: "text", disablePadding: false },
    { id: "status", label: "Status", type: "text", disablePadding: false },
    { id: "job_type", label: "Job Type", type: "text", disablePadding: false },
    { id: "launch_type", label: "Launch Type", type: "text", disablePadding: false },
    { id: "elapsed", label: "Elapsed (s)", type: "text", disablePadding: false },
  ];

  const jobRows = useMemo(
    () =>
      (Array.isArray(templateJobs) ? templateJobs : []).map((job: any) => ({
        id: job.id,
        name: job.name || "-",
        status: job.status || "-",
        job_type: job.job_type || "-",
        launch_type: job.launch_type || "-",
        elapsed: job.elapsed || "-",
      })),
    [templateJobs]
  );

  // search -> sort -> paginate (all derived, so nothing gets out of sync)
  const filteredJobRows = useMemo(
    () => applyClientSideFilters(jobRows, jobFilters),
    [jobRows, jobFilters]
  );

  const visibleJobRows = useMemo(() => {
    const sorted = jobSort.orderBy
      ? sortTableData(filteredJobRows, jobSort.order, jobSort.orderBy)
      : filteredJobRows;
    return applyPagination(sorted, jobPage, jobRowsPerPage);
  }, [filteredJobRows, jobSort, jobPage, jobRowsPerPage]);

  const handleJobSearch = (data: any) => {
    if (!data || data.length === 0) {
      setJobFilters([]);
      setJobPage(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setJobFilters(newFilters);
    setJobPage(1);
  };

  const handleJobSortingAndPagination = (
    orderBy: string,
    order: string,
    newPageNumber: number,
    newRowsPerPage: string
  ) => {
    setJobSort({ orderBy, order });
    setJobRowsPerPage(Number(newRowsPerPage));
    setJobPage(Number(newPageNumber));
  };

  return (
    <>
      <ECPBackdrop statusText="Loading..." open={detailsLoading || templateJobsLoading} />

      {alert.message && (
        <ECPGrid size={12} sx={{ p: 2 }}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/IAC/job-templates/${templateName}`}
              onNavigate={() => navigate("/iac/job-templates")}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      <ECPGrid
        size={12}
        sx={{
          alignItems: "stretch",
          backgroundColor: "#f5f5f5",
          marginLeft: { laptop: "-16px", desktop: "-24px", monitorL: "-24px", monitorXL: "-32px" },
          paddingLeft: { laptop: "16px", desktop: "24px", monitorL: "24px", monitorXL: "32px" },
          width: {
            laptop: "calc(100% + 16px)",
            desktop: "calc(100% + 24px)",
            monitorL: "calc(100% + 24px)",
            monitorXL: "calc(100% + 32px)",
          },
          marginTop: { laptop: "-16px", desktop: "-16px", monitorL: "-24px", monitorXL: "-24px" },
          height: "calc(100vh - 205px)",
          overflow: "hidden",
          fontFamily: "poppins",
        }}
      >
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid
            size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" },
            }}
          >
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical"
              sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <ECPDynamicTab
                  key={index}
                  label={label}
                  {...primaryTabProps(index)}
                  sx={{
                    justifyContent: "flex-start",
                    alignItems: "stretch",
                    marginBottom: "4px",
                    borderRadius: "4px 0 0 4px",
                    textTransform: "none",
                    textAlign: "left",
                  }}
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: "100%" }}>
            {/* OVERVIEW: sub tabs + content */}
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: "stretch", height: "100%" }}>
                <ECPGrid
                  size={2}
                  sx={{
                    borderRight: 1,
                    height: "100%",
                    borderColor: "divider",
                    paddingTop: {
                      laptop: "16px",
                      desktop: "16px",
                      monitorL: "24px",
                      monitorXL: "24px",
                    },
                  }}
                >
                  <ECPDynamicTabs
                    value={subTab}
                    onChange={handleSubChange}
                    orientation="vertical"
                    sx={{ height: "100%", alignItems: "space-around" }}
                  >
                    {subTabConfig.map((tab, index) => (
                      <ECPDynamicTab
                        key={index}
                        label={tab.label}
                        sx={{
                          alignItems: "stretch",
                          justifyContent: "flex-start",
                          marginBottom: "4px",
                          borderRadius: "4px 0 0 4px",
                          textTransform: "none",
                          textAlign: "left",
                        }}
                      />
                    ))}
                  </ECPDynamicTabs>
                </ECPGrid>

                <ECPGrid
                  size={8}
                  sx={{
                    paddingTop: {
                      laptop: "16px",
                      desktop: "16px",
                      monitorL: "24px",
                      monitorXL: "24px",
                    },
                  }}
                >
                  {subTabConfig.map((tab, index) => (
                    <TabPanel value={subTab} index={index} key={index}>
                      {tab.render()}
                    </TabPanel>
                  ))}
                </ECPGrid>
              </ECPGrid>
            </TabPanel>

            {/* JOB STATUS Tab */}
            <TabPanel value={mainTab} index={1}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPGrid size={12}>
                  <ECPTableSearch
                    columns={jobColumns}
                    data={jobRows}
                    label="Column"
                    allowEmpty={false}
                    onFilter={handleJobSearch}
                  />
                </ECPGrid>

                <ECPTable
                  columns={jobColumns}
                  rows={visibleJobRows}
                  showRefreshButton
                  doRefresh={loadData}
                  showActionButton={false}
                  doPaginationAndSorting={handleJobSortingAndPagination}
                  pageNumber={jobPage}
                  perPage={jobRowsPerPage}
                  totalItem={filteredJobRows.length}
                  pageSize={Utils?.constants?.pageSize}
                />
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
}