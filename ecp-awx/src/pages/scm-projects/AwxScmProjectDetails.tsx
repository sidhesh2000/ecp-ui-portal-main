// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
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
  ECPTypography
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchAwxScmProjectDetails } from "../../slices/awx-scm-projects-slice";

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

export default function AwxScmProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const projectId = id;

  type RootState = ReturnType<typeof store.getState>;

  const projectDetails = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.projectDetails
  );
  const detailsLoading = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.projectDetailsStatus === "loading"
  );
  const scmError = useSelector((state: RootState) => state?.awxScmProjectsReducer?.error);

  const [mainTab, setMainTab] = useState<number>(0);
  const [subTab, setSubTab] = useState<number>(0);

  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);

  // Success/info auto-dismiss after 5s, errors after 60s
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
    if (scmError) {
      showAlert(typeof scmError === "string" ? scmError : JSON.stringify(scmError), "error");
    }
  }, [scmError]);

  useEffect(() => {
    if (!projectId) return;
    dispatch(fetchAwxScmProjectDetails(Number(projectId)));
  }, [dispatch, projectId]);

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const projectName = projectDetails?.name || "details";

  const mainTabs = ["OVERVIEW"];

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Project Name", projectDetails?.name || "-"],
            ["Project ID", String(projectDetails?.id || projectId || "-")],
            ["Description", projectDetails?.description || "-"],
            ["SCM Type", projectDetails?.scm_type || "-"],
            ["SCM URL", projectDetails?.scm_url || "-"],
            ["Branch", projectDetails?.scm_branch || "-"],
            ["Refspec", projectDetails?.scm_refspec || "-"],
            ["Status", projectDetails?.status || "-"],
            ["Revision", projectDetails?.scm_revision || "-"],
            ["Organization", projectDetails?.organization_name || "-"],
            ["Clean", yesNo(projectDetails?.scm_clean)],
            ["Delete on Update", yesNo(projectDetails?.scm_delete_on_update)],
            ["Update on Launch", yesNo(projectDetails?.scm_update_on_launch)],
            ["Allow Branch Override", yesNo(projectDetails?.allow_override)],
            ["Created", formatDate(projectDetails?.created)],
            ["Modified", formatDate(projectDetails?.modified)],
          ]}
          columns={8}
        />
      ),
    },
  ];

  return (
    <>
      <ECPBackdrop statusText="Loading..." open={detailsLoading} />

      {alert.message && (
        <ECPGrid size={12} sx={{ p: 2 }}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/IAC/scm-projects/${projectName}`}
              onNavigate={() => navigate("/iac/scm-projects")}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section */}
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
          {/* Main vertical tabs */}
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

          {/* Content area */}
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: "100%" }}>
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: "stretch", height: "100%" }}>
                {/* Sub tabs */}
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

                {/* Sub tab content */}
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
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
}